//! AGUI compiler: JSON UI spec -> diagnostics + compiled artifact.
//!
//! Pure and deterministic: no network, no clock, no AI. Same input + same registry manifest = same artifact.
//! Pipeline (v0): parse -> resolve (registry) -> validate -> lower (flat node table, defaults inlined) -> emit.
//! Every pass collects diagnostics and keeps going, so an agent sees all errors in one round.
mod core_box;
use agui_registry::{Allow, Component, Manifest, PropSchema, RegistryProvider};
use agui_types::{ArtNode, Artifact, Diagnostic, Pins, ARTIFACT_VERSION, SPEC_VERSION};
use serde_json::{json, Map, Value};
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, HashMap, HashSet};

pub const COMPILER_VERSION: &str = env!("CARGO_PKG_VERSION");
const MAX_DEPTH: usize = 64;
const MAX_NODES: usize = 100_000;

const KINDS: &[&str] = &["element", "text", "component", "fragment", "each"];
const ELEMENT_TAGS: &[&str] = &[
    "div", "section", "article", "header", "footer", "main", "nav", "aside", "span", "p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "a",
    "img", "button", "label", "table", "thead", "tbody", "tr", "th", "td", "strong", "em", "code", "pre", "hr", "br", "blockquote", "del",
];
const ACTIONS: &[&str] = &["state.set", "state.update", "nav.go", "resource.refetch", "mutation.run", "list.append", "list.remove", "list.set", "list.replace", "list.clear", "set.add", "set.remove", "set.toggle", "set.replace", "set.clear", "theme.toggle"];
const SET_ACTIONS: &[(&str, &[&str])] = &[
    ("set.add", &["target", "value"]),
    ("set.remove", &["target", "value"]),
    ("set.toggle", &["target", "value"]),
    ("set.replace", &["target", "value", "separator"]),
    ("set.clear", &["target"]),
];
const LIST_ACTIONS: &[(&str, &[&str])] = &[
    ("list.append", &["target", "value"]),
    ("list.remove", &["target", "index", "where"]),
    ("list.set", &["target", "index", "where", "field", "value"]),
    ("list.replace", &["target", "value"]),
    ("list.clear", &["target"]),
];
const UPDATE_OPS: &[&str] = &["inc", "dec", "toggle"];

/// Parameter kinds an action can take. This table is the spec for action parameters.
#[derive(Clone, Copy, PartialEq)]
enum P {
    /// name of a declared state
    Target,
    /// literal, {"bind":"state.x"}, or {"bind":"event.<field>"}
    Value,
    /// one of UPDATE_OPS
    Op,
    Number,
    Url,
    /// name of a declared resource
    Resource,
    /// name of a declared mutation
    Mutation,
}
struct ActionDef {
    name: &'static str,
    params: &'static [(&'static str, P, bool)],
}
const ACTION_DEFS: &[ActionDef] = &[
    ActionDef { name: "state.set", params: &[("target", P::Target, true), ("value", P::Value, true)] },
    ActionDef { name: "state.update", params: &[("target", P::Target, true), ("op", P::Op, true), ("by", P::Number, false)] },
    ActionDef { name: "nav.go", params: &[("to", P::Url, true)] },
    ActionDef { name: "resource.refetch", params: &[("resource", P::Resource, true)] },
    ActionDef { name: "mutation.run", params: &[("mutation", P::Mutation, true)] },
    // switch the page between the dark and the light theme; the host keeps the choice
    ActionDef { name: "theme.toggle", params: &[] },
];

/// A manifest event's payload as field -> type. A field is "string", "number", "boolean", "string[]", "number[]", or an object
/// `{"fields": {"name": "string", ...}}`, listed as "object" with its fields as "f.name".
fn payload_types(p: Option<&Value>) -> HashMap<String, String> {
    let mut out = HashMap::new();
    for (k, t) in p.and_then(|p| p.as_object()).into_iter().flatten() {
        match t {
            Value::String(t) => {
                out.insert(k.clone(), t.clone());
            }
            Value::Object(o) => {
                out.insert(k.clone(), "object".to_string());
                for (f, ft) in o.get("fields").and_then(|f| f.as_object()).into_iter().flatten() {
                    out.insert(format!("{k}.{f}"), ft.as_str().unwrap_or("string").to_string());
                }
            }
            _ => {}
        }
    }
    out
}

/// Events on plain elements and the payload fields they carry.
fn element_events() -> Vec<(String, Vec<String>)> {
    vec![("press".into(), vec![]), ("change".into(), vec!["value".into()]), ("submit".into(), vec![])]
}
const URL_PROPS: &[&str] = &["href", "src"];
/// Parts of the names that props, item fields and state fields use for an address (`primaryHref`, `image`, `avatar`, `sources[].url`).
/// Only the host policy reads them, and only for a value that is an address on another server, so a text in a prop named `icon` is never refused.
const ADDRESS_NAMES: &[&str] = &["href", "src", "url", "uri", "link", "image", "img", "picture", "photo", "avatar", "poster", "logo", "icon", "video", "audio"];

/// The components every registry gets from the language itself, as manifest JSON (`{"components": {...}}`). A prompt for an AI lists them
/// next to the registry's own.
pub fn core_components() -> Value {
    json!({"components": {"Box": core_box::box_definition()}})
}
pub use agui_types::attrs::{is_data_or_aria, style_problem, ELEMENT_ATTRS};

/// Static type of an operand in an expression.
#[derive(Clone, Copy, PartialEq, Debug)]
enum Ty {
    Str,
    Num,
    Bool,
    /// an array state: only allowed as `each.of` and as the argument of `length`
    List,
    /// not known statically (event payload fields)
    Any,
}

/// Type of the items of an array state.
#[derive(Clone, Debug)]
enum ItemTy {
    Scalar(Ty),
    Object(BTreeMap<String, Ty>),
}
/// The `each` a node is inside of: the name its item is bound to and the item type.
#[derive(Clone)]
struct Scope {
    name: String,
    item: ItemTy,
    /// the item's full shape (see `norm_shape`), for nested fields: `link.owner.name`
    shape: Option<Value>,
}

/// Deepest nesting of a state: an object in a list in an object in a list.
const MAX_SHAPE_DEPTH: usize = 4;

/// A state's shape, normalized: "string" | "number" | "boolean" | {"type": "array", "items": shape} | {"type": "object", "fields": {name: shape}}.
/// Accepted input for a field or an item: a scalar name, `{"type": "array", "items": ...}`, `{"type": "object", "fields": {...}}`, and for
/// items also the short `{"fields": {...}}`.
fn norm_shape(v: &Value, depth: usize) -> Result<Value, String> {
    if depth > MAX_SHAPE_DEPTH {
        return Err(format!("nested more than {MAX_SHAPE_DEPTH} levels"));
    }
    match v {
        Value::String(t) if matches!(t.as_str(), "string" | "number" | "boolean") => Ok(v.clone()),
        Value::String(t) if t == "array" => Err("a list needs its items: {\"type\": \"array\", \"items\": \"string\"}".into()),
        Value::String(t) if t == "object" => Err("an object needs its fields: {\"type\": \"object\", \"fields\": {\"name\": \"string\"}}".into()),
        Value::Object(o) if o.get("type").and_then(|t| t.as_str()) == Some("array") => {
            let items = o.get("items").ok_or("a list needs 'items'")?;
            Ok(json!({"type": "array", "items": norm_shape(items, depth + 1)?}))
        }
        Value::Object(o) if o.get("type").and_then(|t| t.as_str()).is_none_or(|t| t == "object") && o.contains_key("fields") => {
            let f = o.get("fields").and_then(|f| f.as_object()).filter(|f| !f.is_empty()).ok_or("'fields' must name at least one field")?;
            let mut m = serde_json::Map::new();
            for (k, ft) in f {
                m.insert(k.clone(), norm_shape(ft, depth + 1).map_err(|e| format!("field '{k}': {e}"))?);
            }
            Ok(json!({"type": "object", "fields": m}))
        }
        _ => Err("use \"string\", \"number\", \"boolean\", {\"type\": \"array\", \"items\": ...} or {\"type\": \"object\", \"fields\": {...}}".into()),
    }
}
fn shape_kind(s: &Value) -> &str {
    s.as_str().unwrap_or_else(|| s.get("type").and_then(|t| t.as_str()).unwrap_or("object"))
}
fn shape_ty(s: &Value) -> Ty {
    match shape_kind(s) {
        "array" => Ty::List,
        "object" => Ty::Any,
        k => Ty::from_decl(k),
    }
}
/// Where a value does not fit a shape: (pointer suffix, message).
fn shape_problems(s: &Value, v: &Value, at: &str, out: &mut Vec<(String, String)>) {
    match shape_kind(s) {
        "array" => match v.as_array() {
            None => out.push((at.into(), "must be a list".into())),
            Some(a) => {
                for (i, x) in a.iter().enumerate() {
                    shape_problems(&s["items"], x, &format!("{at}/{i}"), out);
                }
            }
        },
        "object" => match v.as_object() {
            None => out.push((at.into(), "must be an object".into())),
            Some(o) => {
                let fields = s["fields"].as_object().cloned().unwrap_or_default();
                for (k, fs) in &fields {
                    match o.get(k) {
                        None => out.push((at.into(), format!("is missing field '{k}'"))),
                        Some(x) => shape_problems(fs, x, &format!("{at}/{}", esc(k)), out),
                    }
                }
                for k in o.keys() {
                    if !fields.contains_key(k) {
                        out.push((format!("{at}/{}", esc(k)), format!("'{k}' is not a field here (fields: {})", fields.keys().cloned().collect::<Vec<_>>().join(", "))));
                    }
                }
            }
        },
        t => {
            if !json_type_ok(t, v) {
                out.push((at.into(), format!("must be a {t}")));
            }
        }
    }
}
/// Follows field names into an object shape. Err: (how many segments matched, the fields available there).
fn resolve_shape<'a>(s: &'a Value, segs: &[&str]) -> Result<&'a Value, (usize, Vec<String>)> {
    let mut cur = s;
    for (i, seg) in segs.iter().enumerate() {
        let fields = cur.get("fields").and_then(|f| f.as_object());
        match fields.and_then(|f| f.get(*seg)) {
            Some(n) => cur = n,
            None => return Err((i, fields.map(|f| f.keys().cloned().collect()).unwrap_or_default())),
        }
    }
    Ok(cur)
}
/// Whether a state shape fits a manifest `items` spec (spec 1.2), deeply. Problems are short sentences.
fn prop_fit(state: &Value, spec: &Value, at: &str, out: &mut Vec<String>) {
    let here = |m: String| if at.is_empty() { m } else { format!("{at}: {m}") };
    match spec {
        Value::String(want) => {
            let got = shape_kind(state);
            if !(want == "scalar" && matches!(got, "string" | "number" | "boolean")) && want != got {
                out.push(here(format!("it is {}, the prop needs {want}", if got == "object" { "objects" } else { got })));
            }
        }
        Value::Object(o) => {
            if shape_kind(state) != "object" {
                out.push(here(format!("it is {}, the prop needs objects", shape_kind(state))));
                return;
            }
            let fields = state["fields"].as_object().cloned().unwrap_or_default();
            if let Some(vt) = o.get("values").and_then(|v| v.as_str()) {
                for (k, f) in &fields {
                    let got = shape_kind(f);
                    if !(vt == "scalar" && matches!(got, "string" | "number" | "boolean")) && got != vt {
                        out.push(here(format!("field '{k}' is {got}, the prop needs {vt}")));
                    }
                }
            } else if let Some(want) = o.get("fields").and_then(|f| f.as_object()) {
                for (k, f) in want {
                    let required = f.get("required").and_then(|r| r.as_bool()).unwrap_or(false);
                    let sub = if at.is_empty() { k.clone() } else { format!("{at}.{k}") };
                    match (fields.get(k), f.get("type").and_then(|t| t.as_str())) {
                        (None, _) if required => out.push(here(format!("field '{k}' is missing (the prop needs it)"))),
                        (None, _) => {}
                        (Some(got), Some(t @ ("string" | "number" | "boolean"))) if shape_kind(got) != t => out.push(here(format!("field '{k}' is {}, the prop needs {t}", shape_kind(got)))),
                        (Some(got), Some("array")) => match (shape_kind(got), f.get("items")) {
                            ("array", Some(items)) => prop_fit(&got["items"], items, &sub, out),
                            ("array", None) => {}
                            (g, _) => out.push(here(format!("field '{k}' is {g}, the prop needs a list"))),
                        },
                        (Some(got), Some("object")) => prop_fit(got, f, &sub, out),
                        _ => {}
                    }
                }
            }
        }
        _ => {}
    }
}
impl Ty {
    fn name(self) -> &'static str {
        match self {
            Ty::Str => "string",
            Ty::Num => "number",
            Ty::Bool => "boolean",
            Ty::List => "list",
            Ty::Any => "any",
        }
    }
    fn from_decl(s: &str) -> Ty {
        match s {
            "string" => Ty::Str,
            "number" => Ty::Num,
            "boolean" => Ty::Bool,
            "array" => Ty::List,
            _ => Ty::Any,
        }
    }
    fn fits(self, actual: Ty) -> bool {
        self == Ty::Any || actual == Ty::Any || self == actual
    }
}

/// Where an `event.<field>` binding may appear.
#[derive(Clone, Copy)]
enum Ev<'a> {
    /// not inside an event handler: event bindings are not allowed
    None,
    /// inside a handler for an event we could not resolve (already reported): do not pile on
    Unknown,
    Fields(&'a [String]),
}

const MAX_EXPR_DEPTH: usize = 16;
/// Expression functions: name, min args, max args (None = unbounded), expected type of every argument (None = any), result type.
const FUNCS: &[(&str, usize, Option<usize>, Option<Ty>, Ty)] = &[
    ("eq", 2, Some(2), None, Ty::Bool),
    ("neq", 2, Some(2), None, Ty::Bool),
    ("gt", 2, Some(2), Some(Ty::Num), Ty::Bool),
    ("gte", 2, Some(2), Some(Ty::Num), Ty::Bool),
    ("lt", 2, Some(2), Some(Ty::Num), Ty::Bool),
    ("lte", 2, Some(2), Some(Ty::Num), Ty::Bool),
    ("not", 1, Some(1), Some(Ty::Bool), Ty::Bool),
    ("and", 2, None, Some(Ty::Bool), Ty::Bool),
    ("or", 2, None, Some(Ty::Bool), Ty::Bool),
    ("add", 2, None, Some(Ty::Num), Ty::Num),
    ("sub", 2, Some(2), Some(Ty::Num), Ty::Num),
    ("mul", 2, None, Some(Ty::Num), Ty::Num),
    ("min", 2, None, Some(Ty::Num), Ty::Num),
    ("max", 2, None, Some(Ty::Num), Ty::Num),
    ("concat", 2, None, None, Ty::Str),
    ("length", 1, Some(1), None, Ty::Num),
    ("has", 2, Some(2), None, Ty::Bool),
    ("if", 3, Some(3), None, Ty::Any),
    // dates as text, "2026-12-22" or "2026-12-22T09:30": an empty or unreadable date makes both false
    ("before", 2, Some(2), Some(Ty::Str), Ty::Bool),
    ("after", 2, Some(2), Some(Ty::Str), Ty::Bool),
    // the whole text against a pattern written literally (like a form field's pattern)
    ("matches", 2, Some(2), Some(Ty::Str), Ty::Bool),
];

/// The longest pattern `matches` accepts.
const MAX_PATTERN: usize = 200;


pub struct CompileResult {
    pub diagnostics: Vec<Diagnostic>,
    pub artifact: Option<Artifact>,
}

impl CompileResult {
    /// The report `agui check --json` prints and the wasm compiler returns: one object an agent or a page can read.
    /// `registry` is {id, version, hash}. With `artifact` the compiled artifact is included (only when there are no errors).
    pub fn report(&self, registry: Value, artifact: bool, strip: bool) -> Value {
        let errors = self.diagnostics.iter().filter(|d| d.is_error()).count();
        let mut r = json!({
            "ok": errors == 0,
            "errors": errors,
            "warnings": self.diagnostics.len() - errors,
            "specVersion": SPEC_VERSION,
            "registry": registry,
            "diagnostics": self.diagnostics,
        });
        if let (true, Some(a), 0) = (artifact, &self.artifact, errors) {
            let mut a = a.clone();
            if strip {
                a.strip();
            }
            r["artifact"] = serde_json::to_value(&a).unwrap_or(Value::Null);
        }
        r
    }
}

/// What the host decides, not the document (the document is the untrusted part).
#[derive(Debug, Clone, Default)]
pub struct CompileOptions {
    /// When not empty, every address on another server written in the document (resources, `nav.go`, links, pictures, state) must point at one of these hosts.
    /// An entry is a host (`api.example.com`) or all subdomains of one (`*.example.com`, not `example.com` itself). Empty: any host, as before.
    pub allowed_hosts: Vec<String>,
    /// No address on another server at all: the document may only use relative links, `#anchors`, `mailto:` and `tel:`. Wins over `allowed_hosts`.
    pub deny_external: bool,
}

pub fn compile(src: &str, registry: &dyn RegistryProvider) -> CompileResult {
    compile_with(src, registry, &CompileOptions::default())
}

pub fn compile_with(src: &str, registry: &dyn RegistryProvider, options: &CompileOptions) -> CompileResult {
    let parsed: Result<Value, serde_json::Error> = serde_json::from_str(src);
    // A document may define components of its own (`components`): composites used only inside this document. They are added to a copy of
    // the registry, so the rest of the compiler treats them like any composite. Problems with the definitions are reported below.
    let mut local_problems: Vec<(String, String, String)> = vec![];
    let merged: Option<Manifest> = match &parsed {
        Ok(doc) => local_components(doc, registry.manifest(), &mut local_problems),
        Err(_) => None,
    };
    let mut cx = Ctx::new(merged.as_ref().unwrap_or_else(|| registry.manifest()));
    cx.deny_external = options.deny_external;
    cx.allowed_hosts = options.allowed_hosts.iter().map(|h| host_entry(h)).filter(|h| !h.is_empty()).collect();
    // a list whose entries are all unreadable is still a list: it must not turn into "any host"
    cx.deny_external |= cx.allowed_hosts.is_empty() && !options.allowed_hosts.is_empty();
    for (code, msg, ptr) in local_problems {
        cx.err(&code, msg, ptr);
    }

    let doc: Value = match parsed {
        Ok(v) => v,
        Err(e) => {
            cx.err_hint("UI1001", format!("Invalid JSON: {e}"), "", json!({"line": e.line(), "column": e.column()}));
            return cx.finish();
        }
    };
    let Some(obj) = doc.as_object() else {
        cx.err("UI1002", "Document must be a JSON object", "");
        return cx.finish();
    };
    match obj.get("specVersion").and_then(|v| v.as_str()) {
        Some(SPEC_VERSION) => {}
        other => cx.err_hint(
            "UI1003",
            format!("Unsupported or missing specVersion: {}", other.unwrap_or("(missing)")),
            "/specVersion",
            json!({"allowed": [SPEC_VERSION]}),
        ),
    }
    cx.check_fields(obj, "", &["specVersion", "state", "resources", "mutations", "components", "root", "meta", "$schema"]);
    if let Some(state) = obj.get("state") {
        cx.declare_state(state);
    }
    if let Some(res) = obj.get("resources") {
        match res.as_object() {
            Some(m) => {
                for (k, v) in m {
                    cx.resources.insert(k.clone());
                    cx.resource_decl.insert(k.clone(), v.clone());
                }
                for (k, v) in m {
                    cx.check_resource(k, v);
                }
            }
            None => cx.err("UI1012", "'resources' must be an object of declarations", "/resources"),
        }
    }
    if let Some(res) = obj.get("mutations") {
        match res.as_object() {
            Some(m) => {
                for (k, v) in m {
                    cx.mutations.insert(k.clone());
                    cx.mutation_decl.insert(k.clone(), v.clone());
                }
                for (k, v) in m {
                    cx.check_mutation(k, v);
                }
            }
            None => cx.err("UI1012", "'mutations' must be an object of declarations", "/mutations"),
        }
    }
    match obj.get("root") {
        Some(root) => cx.walk(root, "/root", None, 0),
        None => cx.err("UI1004", "Document is missing 'root'", ""),
    }
    cx.check_secret_urls();
    if let Some(image) = obj.get("meta").and_then(|m| m.get("image")).and_then(|i| i.as_str()).filter(|i| outside_host(i).is_some_and(|h| !h.is_empty())) {
        cx.check_host("meta.image", image, "/meta/image");
    }
    cx.check_state_hosts(&doc);
    cx.warn_unread_state();
    cx.warn_unwritten_state();
    cx.finish()
}

struct Ctx<'a> {
    reg: &'a Manifest,
    diags: Vec<Diagnostic>,
    nodes: Vec<ArtNode>,
    keys: HashMap<String, String>,
    state: HashSet<String>,
    state_types: HashMap<String, String>,
    /// object states: the fields of each, in order, with their types
    object_fields: HashMap<String, Vec<(String, String)>>,
    /// state -> its full shape (`norm_shape`) for array and object states: nested fields are read and checked through it
    shapes: HashMap<String, Value>,
    /// the items shape of the list a list action is changing (for nested fields in `value`)
    cur_item_shape: Option<Value>,
    /// the last binding checked reached a nested object (it cannot be shown as a value)
    last_bind_object: bool,
    state_read: HashSet<String>,
    state_written: HashSet<String>,
    state_decl: BTreeMap<String, Value>,
    resources: HashSet<String>,
    resource_decl: BTreeMap<String, Value>,
    mutations: HashSet<String>,
    mutation_decl: BTreeMap<String, Value>,
    /// "Resource" or "Mutation": names what a url or target message is about
    owner: &'static str,
    limit_reported: bool,
    state_items: HashMap<String, ItemTy>,
    /// array states that were declared as `set` (same storage, no duplicates, changed by set.* actions)
    set_states: HashSet<String>,
    scope: Option<Scope>,
    /// set right before the one operand that may be an array state (`each.of`, the argument of `length`)
    allow_list: bool,
    /// payload field -> type for the handler being checked ("string", "number", "boolean", "string[]", "number[]", "object"; "f.sub" for a field of an object)
    ev_types: HashMap<String, String>,
    /// the same per event of the component being checked, set before `check_on`
    ev_types_by_event: HashMap<String, HashMap<String, String>>,
    /// type of the `value` parameter of the action currently being checked
    value_ty: Ty,
    allowed_hosts: Vec<String>,
    deny_external: bool,
    /// some link or picture takes its address from state: with a host policy, the addresses written in state count too
    dynamic_address: bool,
    /// the values its actions put in state, as they are where a component is used: (parameter, value, pointer)
    action_values: Vec<(String, Value, String)>,
    /// states bound to a password field: what the user types there must never end up in a url
    secret_states: HashSet<String>,
    /// (resource, state, pointer) for every `{state}` placeholder in a resource url
    url_uses: Vec<(String, String, String)>,
    /// the composite instances being expanded, innermost last: (the instance node, its pointer). A `slot` in a template is filled from the last one.
    slots: Vec<(Map<String, Value>, String)>,
}

impl<'a> Ctx<'a> {
    fn new(reg: &'a Manifest) -> Self {
        Ctx { reg, diags: vec![], nodes: vec![], keys: HashMap::new(),
            state: HashSet::new(),
            state_types: HashMap::new(),
            object_fields: HashMap::new(),
            shapes: HashMap::new(),
            cur_item_shape: None,
            last_bind_object: false,
            state_read: HashSet::new(),
            state_written: HashSet::new(),
            state_decl: BTreeMap::new(),
            resources: HashSet::new(),
            resource_decl: BTreeMap::new(),
            mutations: HashSet::new(),
            mutation_decl: BTreeMap::new(),
            owner: "Resource",
            limit_reported: false,
            state_items: HashMap::new(),
            set_states: HashSet::new(),
            scope: None,
            allow_list: false,
            ev_types: HashMap::new(),
            ev_types_by_event: HashMap::new(),
            value_ty: Ty::Any,
            allowed_hosts: vec![],
            deny_external: false,
            dynamic_address: false,
            action_values: vec![],
            secret_states: HashSet::new(),
            url_uses: vec![],
            slots: vec![],
        }
    }

    fn err(&mut self, code: &str, msg: impl Into<String>, ptr: impl Into<String>) {
        self.diags.push(Diagnostic::error(code, msg, ptr));
    }
    fn err_hint(&mut self, code: &str, msg: impl Into<String>, ptr: impl Into<String>, hint: Value) {
        self.diags.push(Diagnostic::error(code, msg, ptr).with_hint(hint));
    }

    fn finish(self) -> CompileResult {
        let failed = self.diags.iter().any(|d| d.is_error());
        let artifact = if failed {
            None
        } else {
            let mut registry = BTreeMap::new();
            registry.insert(self.reg.id.clone(), self.reg.pin());
            let pins = Pins { spec: SPEC_VERSION.into(), compiler: COMPILER_VERSION.into(), registry };
            let body = serde_json::to_vec(&json!({"pins": &pins, "state": &self.state_decl, "resources": &self.resource_decl, "nodes": &self.nodes})).unwrap();
            // a document without mutations keeps the hash it always had
            let body = if self.mutation_decl.is_empty() { body } else { serde_json::to_vec(&json!({"pins": &pins, "state": &self.state_decl, "resources": &self.resource_decl, "mutations": &self.mutation_decl, "nodes": &self.nodes})).unwrap() };
            let content_hash = format!("sha256:{:x}", Sha256::digest(&body));
            Some(Artifact {
                artifact_version: ARTIFACT_VERSION.into(),
                pins,
                state: self.state_decl,
                resources: self.resource_decl,
                mutations: self.mutation_decl,
                nodes: self.nodes,
                content_hash,
            })
        };
        CompileResult { diagnostics: self.diags, artifact }
    }

    fn walk(&mut self, v: &Value, ptr: &str, parent: Option<usize>, depth: usize) {
        if depth > MAX_DEPTH {
            if !self.limit_reported {
                self.limit_reported = true;
                self.err("UI4001", format!("Tree is deeper than {MAX_DEPTH} levels"), ptr);
            }
            return;
        }
        if self.nodes.len() >= MAX_NODES {
            if !self.limit_reported {
                self.limit_reported = true;
                self.err("UI4002", format!("More than {MAX_NODES} nodes"), ptr);
            }
            return;
        }
        let Some(obj) = v.as_object() else {
            self.err("UI1005", "Node must be an object", ptr);
            return;
        };
        let Some(kind) = obj.get("kind").and_then(|k| k.as_str()) else {
            self.err_hint("UI1006", "Node is missing string field 'kind'", ptr, json!({"allowed": KINDS}));
            return;
        };
        match kind {
            "text" => self.check_fields(obj, ptr, &["kind", "key", "visible", "value"]),
            "element" => self.check_fields(obj, ptr, &["kind", "key", "visible", "tag", "props", "on", "children"]),
            "component" => self.check_fields(obj, ptr, &["kind", "key", "visible", "name", "props", "on", "children"]),
            "each" => self.check_fields(obj, ptr, &["kind", "key", "of", "as", "children"]),
            "slot" => self.check_fields(obj, ptr, &["kind"]),
            "fragment" => {
                if obj.contains_key("visible") {
                    self.err_hint("UI1013", "A fragment has no element of its own, so it cannot have 'visible'", format!("{ptr}/visible"), json!({"fix": "put 'visible' on each child, or wrap them in a Stack/div and put it there"}));
                }
                self.check_fields(obj, ptr, &["kind", "key", "visible", "children"]);
            }
            _ => {}
        }
        match kind {
            "text" => self.text(obj, ptr, parent),
            "element" => self.element(obj, ptr, parent, depth),
            "component" => self.component(obj, ptr, parent, depth),
            "fragment" => self.children(obj, ptr, parent, depth),
            "each" => self.each(obj, ptr, parent, depth),
            "slot" => match self.slots.pop() {
                // where a composite's template puts the children the document gave the instance: validated at their own pointers.
                // While they are walked this instance is off the stack, so a `slot` inside them belongs to the instance outside it.
                Some((inst, inst_ptr)) => {
                    self.children(&inst, &inst_ptr, parent, depth);
                    self.slots.push((inst, inst_ptr));
                }
                None => self.err_hint("UI2012", "'slot' only exists inside a composite component's template", ptr, json!({"allowed": KINDS})),
            },
            other => {
                let mut hint = json!({"allowed": KINDS});
                if let Some(s) = closest(other, KINDS.iter().copied()) {
                    hint["didYouMean"] = json!(s);
                }
                self.err_hint("UI1009", format!("Unknown node kind '{other}'"), format!("{ptr}/kind"), hint);
            }
        }
    }

    /// `each`: repeats its children once per item of an array state. Item fields are read with `{"bind": "<as>.<field>"}`
    /// and the position with `{"bind": "index"}`. One level only: an `each` inside an `each` is rejected.
    fn each(&mut self, obj: &Map<String, Value>, ptr: &str, parent: Option<usize>, depth: usize) {
        let mut scope = None;
        if self.scope.is_some() {
            self.err_hint("UI3017", "An 'each' inside another 'each' is not supported", ptr, json!({"fix": "flatten the data into one array, or put the inner list in its own component"}));
        }
        let name = match obj.get("as") {
            None => "item".to_string(),
            Some(Value::String(a)) if is_ident(a) && !["state", "event", "index"].contains(&a.as_str()) => a.clone(),
            Some(_) => {
                self.err_hint("UI3017", "'as' must be a name made of letters, digits and _ (not state, event or index)", format!("{ptr}/as"), json!({"example": "todo"}));
                "item".to_string()
            }
        };
        let mut of = Value::Null;
        match obj.get("of") {
            Some(v) if is_binding(v) => {
                self.allow_list = true;
                let t = self.check_operand(v, &format!("{ptr}/of"), Ev::None, 0);
                self.allow_list = false;
                if t == Ty::List {
                    let head = v["bind"].as_str().unwrap_or("").trim_start_matches("state.").split('.').next().unwrap_or("");
                    if self.set_states.contains(head) {
                        self.err_hint("UI3017", format!("'{head}' is a set: 'each' repeats an array state"), format!("{ptr}/of"), json!({"use": "has(set, value) to test membership, length(set) to count"}));
                    }
                    if let Some(item) = self.state_items.get(head) {
                        let shape = self.shapes.get(head).and_then(|s| s.get("items")).cloned();
                        scope = Some(Scope { name: name.clone(), item: item.clone(), shape });
                    }
                } else if t != Ty::Any {
                    self.err_hint("UI3017", format!("'of' must bind an array state, but this is a {}", t.name()), format!("{ptr}/of"), json!({"example": {"bind": "state.todos"}}));
                }
                of = v.clone();
            }
            _ => self.err_hint("UI3017", "'each' needs 'of': {\"bind\": \"state.<array>\"}", format!("{ptr}/of"), json!({"example": {"bind": "state.todos"}})),
        }
        match obj.get("children") {
            Some(Value::Array(c)) if !c.is_empty() => {}
            _ => self.err("UI3017", "'each' needs a non-empty 'children' array: the template repeated per item", format!("{ptr}/children")),
        }
        let mut props = BTreeMap::new();
        props.insert("of".to_string(), of);
        props.insert("as".to_string(), json!(name));
        let idx = self.push(obj, ptr, parent, "each", None, props, BTreeMap::new(), None);
        let outer = self.scope.take();
        self.scope = scope.or_else(|| Some(Scope { name, item: ItemTy::Scalar(Ty::Any), shape: None }));
        self.children(obj, ptr, Some(idx), depth);
        self.scope = outer;
    }

    fn children(&mut self, obj: &Map<String, Value>, ptr: &str, parent: Option<usize>, depth: usize) {
        match obj.get("children") {
            None => {}
            Some(Value::Array(items)) => {
                for (i, ch) in items.iter().enumerate() {
                    self.walk(ch, &format!("{ptr}/children/{i}"), parent, depth + 1);
                }
            }
            Some(_) => self.err("UI1010", "'children' must be an array", format!("{ptr}/children")),
        }
    }

    /// Registers a node: assigns/validates its key and appends it to the flat table.
    fn push(
        &mut self,
        obj: &Map<String, Value>,
        ptr: &str,
        parent: Option<usize>,
        kind: &str,
        name: Option<String>,
        props: BTreeMap<String, Value>,
        on: BTreeMap<String, Value>,
        text: Option<Value>,
    ) -> usize {
        let key = match obj.get("key") {
            Some(Value::String(k)) => k.clone(),
            Some(_) => {
                self.err("UI1011", "'key' must be a string", format!("{ptr}/key"));
                format!("@{ptr}")
            }
            None => format!("@{ptr}"),
        };
        if let Some(first) = self.keys.get(&key).cloned() {
            self.err_hint("UI3001", format!("Duplicate key '{key}'"), format!("{ptr}/key"), json!({"firstSeenAt": first}));
        } else {
            self.keys.insert(key.clone(), ptr.to_string());
        }
        let visible = obj.get("visible").map(|v| {
            self.check_visible(v, &format!("{ptr}/visible"));
            v.clone()
        });
        self.nodes.push(ArtNode { key, kind: kind.into(), name, parent, props, on, text, visible, source: ptr.to_string() });
        self.nodes.len() - 1
    }

    fn text(&mut self, obj: &Map<String, Value>, ptr: &str, parent: Option<usize>) {
        let value = match obj.get("value") {
            Some(v @ Value::String(_)) => Some(v.clone()),
            Some(v) if is_binding(v) || is_expr(v) => {
                self.check_operand(v, &format!("{ptr}/value"), Ev::None, 0);
                Some(v.clone())
            }
            _ => {
                self.err("UI1007", "Text 'value' must be a string, {\"bind\": \"state.x\"} or an expression {\"fn\": ..., \"args\": [...]}", format!("{ptr}/value"));
                None
            }
        };
        self.push(obj, ptr, parent, "text", None, BTreeMap::new(), BTreeMap::new(), value);
    }

    fn element(&mut self, obj: &Map<String, Value>, ptr: &str, parent: Option<usize>, depth: usize) {
        let tag = match obj.get("tag").and_then(|t| t.as_str()) {
            Some(t) => t.to_string(),
            None => {
                self.err("UI1008", "Element is missing string field 'tag'", ptr);
                String::new()
            }
        };
        if !tag.is_empty() && !ELEMENT_TAGS.contains(&tag.as_str()) {
            let mut hint = json!({"allowed": ELEMENT_TAGS});
            if let Some(s) = closest(&tag, ELEMENT_TAGS.iter().copied()) {
                hint["didYouMean"] = json!(s);
            }
            self.err_hint("UI2002", format!("Tag '{tag}' is not allowed"), format!("{ptr}/tag"), hint);
        }
        let mut props = BTreeMap::new();
        if let Some(p) = obj.get("props") {
            match p.as_object() {
                Some(m) => {
                    for (name, val) in m {
                        let pp = format!("{ptr}/props/{}", esc(name));
                        if name.len() > 2 && name.starts_with("on") {
                            self.err_hint(
                                "UI4003",
                                format!("Event handler prop '{name}' is not allowed"),
                                pp.clone(),
                                json!({"use": "the 'on' field with allowlisted actions"}),
                            );
                        }
                        let lower = name.to_ascii_lowercase();
                        if !(name.len() > 2 && lower.starts_with("on")) && !ELEMENT_ATTRS.contains(&name.as_str()) && !is_data_or_aria(&lower) {
                            let mut hint = json!({"allowed": ELEMENT_ATTRS, "also": ["data-*", "aria-*"]});
                            if let Some(c) = closest(name, ELEMENT_ATTRS.iter().copied()) {
                                hint["didYouMean"] = json!(c);
                            }
                            self.err_hint("UI2014", format!("Attribute '{name}' is not allowed on an element"), pp.clone(), hint);
                        }
                        if name == "style" {
                            self.check_style(val, &pp);
                        }
                        if name == "class" {
                            self.check_classes(val, &pp);
                        }
                        self.check_prop_value(name, val, &pp);
                        props.insert(name.clone(), val.clone());
                    }
                }
                None => self.err("UI1012", "'props' must be an object", format!("{ptr}/props")),
            }
        }
        let on = self.check_on(obj, ptr, element_events());
        let idx = self.push(obj, ptr, parent, "element", Some(tag), props, on, None);
        self.children(obj, ptr, Some(idx), depth);
    }

    /// `style`: a literal string of plain declarations.
    fn check_style(&mut self, val: &Value, pp: &str) {
        match val.as_str() {
            Some(css) => {
                if let Some(why) = style_problem(css) {
                    self.err_hint("UI2015", format!("This style is not allowed: {why}"), pp.to_string(), json!({"use": "plain declarations such as background: #dc2626; padding: 8px, or a class from the registry"}));
                }
            }
            None => self.err_hint("UI2015", "A style must be a literal string: it cannot be a binding or an expression, so it can be checked", pp.to_string(), json!({"use": "a string of declarations, or the class attribute"})),
        }
    }

    /// `class` or `style` on a component: the same rules as on an element, and always a literal string.
    fn check_look(&mut self, pname: &str, val: &Value, pp: &str) -> bool {
        let before = self.diags.len();
        if pname == "style" {
            self.check_style(val, pp);
        } else if val.is_string() {
            self.check_classes(val, pp);
        } else {
            self.err_hint("UI2016", "A class on a component must be a literal string", pp.to_string(), json!({"use": "a string of class names; to change the look with state, use `visible` on two components"}));
        }
        self.diags.len() == before
    }

    /// `class` on an element, when the registry lists its classes: a literal string whose every name is one of them. A class the host has
    /// no CSS for does nothing, silently, so it is an error here with the closest real name.
    fn check_classes(&mut self, val: &Value, pp: &str) {
        let allowed = &self.reg.styles.classes;
        if allowed.is_empty() {
            return;
        }
        let Some(text) = val.as_str() else {
            self.err_hint("UI2016", "A class must be a literal string: it cannot be a binding, so each class name can be checked", pp.to_string(), json!({"use": "a string of class names from the registry"}));
            return;
        };
        let mut seen: Vec<&str> = Vec::new();
        for name in text.split_whitespace() {
            if seen.contains(&name) || allowed.iter().any(|c| c == name) {
                seen.push(name);
                continue;
            }
            seen.push(name);
            let mut hint = json!({"registryClasses": allowed.len(), "use": "a class name the registry lists, or the style attribute"});
            if let Some(c) = closest(name, allowed.iter().map(|s| s.as_str())) {
                hint["didYouMean"] = json!(c);
            }
            self.err_hint("UI2016", format!("Class '{name}' is not in the registry, so the page has no CSS for it and it would do nothing"), pp.to_string(), hint);
        }
    }

    fn component(&mut self, obj: &Map<String, Value>, ptr: &str, parent: Option<usize>, depth: usize) {
        let Some(name) = obj.get("name").and_then(|n| n.as_str()).map(String::from) else {
            self.err("UI1008", "Component is missing string field 'name'", ptr);
            self.children(obj, ptr, parent, depth);
            return;
        };
        let reg = self.reg;
        // `Box` is built into the language: used only when the registry has no Box of its own
        let core_box = name == "Box" && !reg.components.contains_key("Box");
        let found = if core_box { Some(core_box::box_component()) } else { reg.components.get(&name) };
        let Some(comp) = found else {
            let mut hint = json!({"available": reg.components.keys().collect::<Vec<_>>()});
            if let Some(s) = closest(&name, reg.components.keys().map(|k| k.as_str())) {
                hint["didYouMean"] = json!(s);
            }
            // words people use for a component: every component that lists this word is offered, none is picked for you
            let word = name.trim().to_ascii_lowercase();
            let meant: Vec<&str> = reg
                .components
                .iter()
                .filter(|(_, c)| c.deprecated.is_none() && c.synonyms.iter().any(|w| w.trim().to_ascii_lowercase() == word))
                .map(|(k, _)| k.as_str())
                .collect();
            let mut msg = format!("Component '{name}' is not in registry '{}'", reg.id);
            if !meant.is_empty() {
                hint["synonymFor"] = json!(meant);
                msg.push_str(&format!(". '{name}' is another word for: {}. Pick the one that fits", meant.join(", ")));
            }
            self.err_hint("UI2001", msg, format!("{ptr}/name"), hint);
            self.children(obj, ptr, parent, depth);
            return;
        };

        if let Some(why) = &comp.deprecated {
            self.diags.push(Diagnostic::warning("UI2017", format!("Component '{name}' is deprecated: {why}"), format!("{ptr}/name")));
        }
        let errors_before = self.diags.iter().filter(|d| d.is_error()).count();
        let props = self.check_component_props(comp, &name, obj, ptr);
        let mut events: Vec<(String, Vec<String>)> = vec![];
        self.ev_types_by_event.clear();
        for (k, v) in &comp.events {
            let types = payload_types(v.get("payload"));
            let mut names: Vec<String> = types.keys().cloned().collect();
            names.sort();
            events.push((k.clone(), names));
            self.ev_types_by_event.insert(k.clone(), types);
        }
        let on = self.check_on(obj, ptr, events);
        self.ev_types_by_event.clear();
        self.check_children_rule(comp, &name, obj, ptr);
        if core_box {
            // a Box is a macro too: its props are tokens and checked colours, so they must be written literally
            if let Some(m) = obj.get("props").and_then(|p| p.as_object()) {
                for (k, v) in m {
                    let pp = format!("{ptr}/props/{}", esc(k));
                    if is_binding(v) || is_expr(v) {
                        self.err_hint("UI2018", format!("Box prop '{k}' must be written literally: a Box becomes plain markup when the page is compiled, so it cannot follow state"), pp, json!({"use": "a literal value; to change the look with state, use `visible` on two Boxes"}));
                    } else if let Some(why) = core_box::value_problem(k, v) {
                        self.err("UI2018", why, pp);
                    }
                }
                for (k, role) in [("accent", "accent"), ("onAccent", "onAccent")] {
                    if m.contains_key(k) && !self.reg.hooks.contains_key(role) {
                        self.diags.push(Diagnostic::warning("UI2021", format!("Box '{k}' has no effect: the registry '{}' does not say how its components are recoloured", self.reg.id), format!("{ptr}/props/{k}")).with_hint(json!({"fix": "use background and color on plain Boxes, or a registry with hooks"})));
                    }
                }
                if m.contains_key("gradientFrom") != m.contains_key("gradientTo") || (m.contains_key("gradientVia") && !m.contains_key("gradientFrom")) {
                    self.err("UI2018", "gradientFrom and gradientTo go together", format!("{ptr}/props"));
                }
                if m.contains_key("textGradientFrom") != m.contains_key("textGradientTo") {
                    self.err("UI2018", "textGradientFrom and textGradientTo go together", format!("{ptr}/props"));
                }
                if m.contains_key("textGradientFrom") && ["background", "gradientFrom", "pattern", "backgroundImage", "placeholder"].iter().any(|k| m.contains_key(*k)) {
                    self.err("UI2018", "a text gradient needs a Box without its own fill: put textGradientFrom on a Box that holds only the text, inside the Box that has the background", format!("{ptr}/props"));
                }
            }
            if self.diags.iter().filter(|d| d.is_error()).count() > errors_before {
                return;
            }
            if self.slots.len() >= MAX_COMPOSITE_DEPTH {
                self.err("UI2013", format!("Composite components are nested more than {MAX_COMPOSITE_DEPTH} deep"), ptr);
                return;
            }
            let mut expanded = core_box::expand_box(obj, &self.reg.hooks);
            // the Box's own key and visible belong to the element it becomes (without this a Box with visible was always shown)
            if let Value::Object(root) = &mut expanded {
                for k in ["key", "visible"] {
                    if let Some(v) = obj.get(k) {
                        root.insert(k.into(), v.clone());
                    }
                }
            }
            self.slots.push((obj.clone(), ptr.to_string()));
            self.walk(&expanded, &format!("{ptr}/~Box"), parent, depth + 1);
            self.slots.pop();
            return;
        }
        if let Some(template) = &comp.template {
            // A composite is a macro: the instance was checked above like any component, and what lands in the artifact is its expansion.
            // Nothing is expanded from an instance that already has errors, so the diagnostics point at what the author wrote.
            if self.diags.iter().filter(|d| d.is_error()).count() > errors_before {
                return;
            }
            if self.slots.len() >= MAX_COMPOSITE_DEPTH {
                self.err("UI2013", format!("Composite components are nested more than {MAX_COMPOSITE_DEPTH} deep (is {name} using itself?)"), ptr);
                return;
            }
            let expanded = expand_template(template, comp, obj);
            self.slots.push((obj.clone(), ptr.to_string()));
            // a pointer of its own, so nodes of the template never share a key with the instance's children
            self.walk(&expanded, &format!("{ptr}/~{name}"), parent, depth + 1);
            self.slots.pop();
            return;
        }
        let idx = self.push(obj, ptr, parent, "component", Some(name), props, on, None);
        self.children(obj, ptr, Some(idx), depth);
    }

    fn check_component_props(&mut self, comp: &Component, name: &str, obj: &Map<String, Value>, ptr: &str) -> BTreeMap<String, Value> {
        let mut out: BTreeMap<String, Value> = BTreeMap::new();
        let given = match obj.get("props") {
            None => None,
            Some(Value::Object(m)) => Some(m),
            Some(_) => {
                self.err("UI1012", "'props' must be an object", format!("{ptr}/props"));
                None
            }
        };
        if let Some(m) = given {
            for (pname, val) in m {
                let pp = format!("{ptr}/props/{}", esc(pname));
                match comp.props.get(pname) {
                    // every component takes `class` and `style` (as an element does), for its outermost element: they reach the
                    // host as `$class` and `$style`, so a registry's own prop of that name stays its own
                    None if (pname == "class" || pname == "style") && comp.template.is_none() && name != "Box" => {
                        if self.check_look(pname, val, &pp) {
                            out.insert(format!("${pname}"), val.clone());
                        }
                    }
                    None => {
                        let mut hint = json!({"allowed": comp.props.keys().collect::<Vec<_>>()});
                        if let Some(s) = closest(pname, comp.props.keys().map(|k| k.as_str())) {
                            hint["didYouMean"] = json!(s);
                        }
                        if pname == "class" || pname == "style" {
                            hint["use"] = json!(if name == "Box" { "the Box's own props: background, color, padding, radius, border, shadow, textSize..." } else { "class or style on a part inside this component's template" });
                        }
                        // Stack used to be the vertical container: where the registry has Column, Stack means layers now
                        if name == "Stack" && self.reg.components.contains_key("Column") && !comp.props.contains_key("gap") {
                            hint["use"] = json!("Column for children one under another (Stack puts them on top of each other, in layers)");
                        }
                        self.err_hint("UI2004", format!("Prop '{pname}' is not defined on {name}"), pp, hint);
                    }
                    Some(schema) => {
                        self.check_address_prop(pname, val, schema.items.as_ref(), &pp);
                        self.check_script_address(pname, val, &pp);
                        // an array prop may take a whole array state: {"bind": "state.users"} (its items are checked against the prop's `items`)
                        if schema.ty.as_deref() == Some("set") {
                            self.check_set_prop(name, pname, schema, val, &pp);
                            out.insert(pname.clone(), val.clone());
                            continue;
                        }
                        if schema.ty.as_deref() == Some("array") {
                            if let Some(head) = whole_state_binding(val) {
                                self.check_array_prop_binding(name, pname, schema, val, head, &pp);
                                out.insert(pname.clone(), val.clone());
                                continue;
                            }
                            // a nested list: {"bind": "col.links"} inside an each, or {"bind": "state.site.links"}
                            let nested = val.get("bind").and_then(|b| b.as_str()).filter(|_| is_binding(val)).and_then(|b| self.binding_shape(b));
                            if let Some(sh) = nested.filter(|s| shape_kind(s) == "array") {
                                self.allow_list = true;
                                self.check_operand(val, &pp, Ev::None, 0);
                                self.allow_list = false;
                                if let Some(items) = &schema.items {
                                    let mut problems = vec![];
                                    prop_fit(&sh["items"], items, "", &mut problems);
                                    for p in problems {
                                        self.err_hint("UI3021", format!("{} does not fit prop '{pname}' of {name}: {p}", val["bind"].as_str().unwrap_or("")), pp.clone(), json!({"propItems": items}));
                                    }
                                }
                                out.insert(pname.clone(), val.clone());
                                continue;
                            }
                        }
                        match self.check_prop_value(pname, val, &pp) {
                            Some(t) => {
                                self.check_dynamic_prop(name, pname, schema, t, &pp);
                                self.check_enum_branches(name, pname, schema, val, &pp);
                            }
                            None => self.check_prop_type(name, pname, schema, val, &pp),
                        }
                        out.insert(pname.clone(), val.clone());
                    }
                }
            }
            // a password field: whatever state its value is bound to is secret
            // (which prop says so is the registry's business: `kind` in minimal-ui, `inputType` in solidui: any enum prop with "password" in it)
            let is_password = m.iter().any(|(k, v)| {
                v.as_str() == Some("password") && comp.props.get(k).and_then(|s| s.choices.as_ref()).is_some_and(|c| c.iter().any(|x| x.as_str() == Some("password")))
            });
            if is_password {
                if let Some(b) = m.get("value").and_then(|v| v.get("bind")).and_then(|b| b.as_str()) {
                    if let Some(st) = b.strip_prefix("state.") {
                        self.secret_states.insert(st.split('.').next().unwrap_or(st).to_string());
                    }
                }
            }
        }
        for (pname, schema) in &comp.props {
            if out.contains_key(pname) {
                continue;
            }
            if let Some(d) = &schema.default {
                out.insert(pname.clone(), d.clone());
            } else if schema.required {
                let present_but_invalid = given.map(|m| m.contains_key(pname)).unwrap_or(false);
                if !present_but_invalid {
                    self.err_hint(
                        "UI2005",
                        format!("Required prop '{pname}' is missing on {name}"),
                        format!("{ptr}/props"),
                        json!({"prop": pname, "type": schema.ty, "description": schema.description}),
                    );
                }
            }
        }
        out
    }

    /// A `set` prop (which ones are chosen: a table's selected rows, the pills that are on): a set state whose items are the prop's
    /// `items` ("string" or "number"), or a literal list of such values, each once.
    fn check_set_prop(&mut self, comp: &str, pname: &str, schema: &PropSchema, val: &Value, pp: &str) {
        let want = schema.items.as_ref().and_then(|i| i.as_str()).unwrap_or("string");
        if let Some(head) = whole_state_binding(val) {
            let t = self.check_binding(val, pp);
            if t == Ty::Any {
                return;
            }
            if !self.set_states.contains(head) {
                let hint = if self.state_types.get(head).is_some_and(|t| t == "array") {
                    json!({"fix": format!("declare '{head}' as {{\"type\": \"set\", \"items\": \"{want}\"}}: a set holds each value once"), "change": ["set.add", "set.remove", "set.toggle", "set.replace", "set.clear"]})
                } else {
                    json!({"expected": format!("a set state of {want}")})
                };
                self.err_hint("UI2006", format!("Prop '{pname}' on {comp} takes a set: bind it to a set state, '{head}' is not one"), pp, hint);
                return;
            }
            if let Some(ItemTy::Scalar(got)) = self.state_items.get(head).cloned() {
                if got.name() != want {
                    self.err_hint("UI3021", format!("Set '{head}' holds {} values, prop '{pname}' of {comp} needs {want}", got.name()), pp, json!({"expected": want}));
                }
            }
            return;
        }
        match val.as_array() {
            Some(a) => {
                let mut seen = vec![];
                for (i, el) in a.iter().enumerate() {
                    let ok = if want == "number" { el.is_number() } else { el.is_string() };
                    if !ok {
                        self.err_hint("UI2009", format!("Items of '{pname}' on {comp} must be {want} values"), format!("{pp}/{i}"), json!({"expected": want}));
                    } else if seen.contains(&el) {
                        self.err_hint("UI2009", format!("{el} is in '{pname}' twice: a set holds each value once"), format!("{pp}/{i}"), json!({}));
                    }
                    seen.push(el);
                }
            }
            None => self.err_hint("UI2006", format!("Prop '{pname}' on {comp} takes a set: a set state ({{\"bind\": \"state.picked\"}}) or a list of {want} values"), pp, json!({"expected": format!("set of {want}")})),
        }
    }

    /// `{"bind": "state.x"}` given to an array prop: x must be an array state whose items fit the prop's `items` shape (spec 1.6).
    fn check_array_prop_binding(&mut self, comp: &str, pname: &str, schema: &PropSchema, val: &Value, head: &str, pp: &str) {
        let t = self.check_binding(val, pp);
        if t == Ty::Any {
            return; // undeclared state: UI3003 is already reported
        }
        if t != Ty::List {
            self.err_hint("UI2006", format!("Prop '{pname}' on {comp} is an array: bind it to an array state, not a {}", t.name()), pp, json!({"expected": "array state"}));
            return;
        }
        let (Some(items), Some(have)) = (&schema.items, self.state_items.get(head).cloned()) else { return };
        let mut problems: Vec<String> = vec![];
        if let Some(sh) = self.shapes.get(head).cloned() {
            // deep: a nested list in each row is compared with the prop's nested items too
            prop_fit(&sh["items"], items, "", &mut problems);
            let show = |t: &ItemTy| match t {
                ItemTy::Scalar(t) => t.name().to_string(),
                ItemTy::Object(f) => format!("object with {}", f.keys().cloned().collect::<Vec<_>>().join(", ")),
            };
            for p in problems {
                self.err_hint("UI3021", format!("State '{head}' does not fit prop '{pname}' of {comp}: {p}"), pp, json!({"state": head, "stateItems": show(&have), "propItems": items}));
            }
            return;
        }
        let show = |t: &ItemTy| match t {
            ItemTy::Scalar(t) => t.name().to_string(),
            ItemTy::Object(f) => format!("object with {}", f.iter().map(|(k, t)| format!("{k}: {}", t.name())).collect::<Vec<_>>().join(", ")),
        };
        match (items, &have) {
            (Value::String(want), ItemTy::Scalar(got)) => {
                if want != "scalar" && want != got.name() {
                    problems.push(format!("its items are {}, the prop needs {want}", got.name()));
                }
            }
            (Value::String(want), ItemTy::Object(_)) => problems.push(format!("its items are objects, the prop needs {want}")),
            (Value::Object(_), ItemTy::Scalar(got)) => problems.push(format!("its items are {}, the prop needs objects", got.name())),
            (Value::Object(spec), ItemTy::Object(fields)) => {
                if let Some(vt) = spec.get("values").and_then(|v| v.as_str()) {
                    for (k, ty) in fields {
                        if vt != "scalar" && ty.name() != vt {
                            problems.push(format!("field '{k}' is {}, the prop needs {vt}", ty.name()));
                        }
                    }
                } else if let Some(want) = spec.get("fields").and_then(|f| f.as_object()) {
                    for (k, f) in want {
                        let required = f.get("required").and_then(|r| r.as_bool()).unwrap_or(false);
                        match (fields.get(k), f.get("type").and_then(|t| t.as_str())) {
                            (None, _) if required => problems.push(format!("field '{k}' is missing (the prop needs it)")),
                            (Some(got), Some(t @ ("string" | "number" | "boolean"))) if got.name() != t => problems.push(format!("field '{k}' is {}, the prop needs {t}", got.name())),
                            _ => {}
                        }
                    }
                }
            }
            _ => {}
        }
        for p in problems {
            self.err_hint("UI3021", format!("State '{head}' does not fit prop '{pname}' of {comp}: {p}"), pp, json!({"state": head, "stateItems": show(&have), "propItems": items}));
        }
    }

    fn check_prop_type(&mut self, comp: &str, pname: &str, schema: &PropSchema, val: &Value, pp: &str) {
        if let Some(ty) = &schema.ty {
            let ok = match ty.as_str() {
                "string" => val.is_string(),
                "number" => val.is_number(),
                "boolean" => val.is_boolean(),
                "object" => val.is_object(),
                "array" => val.is_array(),
                _ => true,
            };
            if !ok {
                self.err_hint("UI2006", format!("Prop '{pname}' on {comp} must be {ty}"), pp, json!({"expected": ty}));
                return;
            }
            if let (Some(items), Some(arr)) = (&schema.items, val.as_array()) {
                for (i, el) in arr.iter().enumerate() {
                    self.check_item(comp, pname, items, el, &format!("{pp}/{i}"));
                }
            }
        }
        if let Some(choices) = &schema.choices {
            if !choices.contains(val) {
                let mut hint = json!({"allowed": choices});
                if let Some(s) = val.as_str() {
                    let names: Vec<&str> = choices.iter().filter_map(|c| c.as_str()).collect();
                    if let Some(c) = closest(s, names.into_iter()) {
                        hint["didYouMean"] = json!(c);
                    }
                }
                self.err_hint("UI2006", format!("Prop '{pname}' on {comp} has a value that is not allowed"), pp, hint);
            }
        }
    }

    /// Validates one element of an array prop against the manifest's `items` shape (spec 1.2). Elements are literals only.
    fn check_item(&mut self, comp: &str, pname: &str, items: &Value, el: &Value, ip: &str) {
        if is_binding(el) || is_expr(el) {
            self.err_hint("UI2009", format!("Items of '{pname}' on {comp} must be plain values, not bindings or expressions"), ip, json!({"note": "array contents are fixed in the document"}));
            return;
        }
        // scalar items: "string" | "number" | "boolean" | "scalar"
        if let Some(t) = items.as_str() {
            let ok = match t {
                "scalar" => el.is_string() || el.is_number() || el.is_boolean(),
                other => json_type_ok(other, el),
            };
            if !ok {
                self.err_hint("UI2009", format!("Each item of '{pname}' on {comp} must be a {t}"), ip, json!({"expected": t}));
            }
            return;
        }
        let Some(spec) = items.as_object() else { return };
        let Some(obj) = el.as_object() else {
            self.err_hint("UI2009", format!("Each item of '{pname}' on {comp} must be an object"), ip, json!({"expected": "object"}));
            return;
        };
        if let Some(vt) = spec.get("values").and_then(|v| v.as_str()) {
            // open map: any keys, scalar values of one type
            for (k, v) in obj {
                let ok = match vt {
                    "scalar" => v.is_string() || v.is_number() || v.is_boolean(),
                    other => json_type_ok(other, v),
                };
                if !ok {
                    self.err_hint("UI2009", format!("Value of '{k}' in an item of '{pname}' must be a {vt}"), format!("{ip}/{}", esc(k)), json!({"expected": vt}));
                }
            }
            return;
        }
        let Some(fields) = spec.get("fields").and_then(|f| f.as_object()) else { return };
        let allowed: Vec<&str> = fields.keys().map(|k| k.as_str()).collect();
        for (k, v) in obj {
            match fields.get(k) {
                None => {
                    let mut hint = json!({"allowed": allowed});
                    if let Some(s) = closest(k, allowed.iter().copied()) {
                        hint["didYouMean"] = json!(s);
                    }
                    self.err_hint("UI2010", format!("Unknown field '{k}' in an item of '{pname}' on {comp}"), format!("{ip}/{}", esc(k)), hint);
                }
                Some(f) => {
                    let fp = format!("{ip}/{}", esc(k));
                    if is_binding(v) || is_expr(v) {
                        self.err("UI2009", format!("Field '{k}' must be a plain value"), fp);
                        continue;
                    }
                    if let Some(t) = f.get("type").and_then(|t| t.as_str()) {
                        if !json_type_ok(t, v) {
                            self.err_hint("UI2009", format!("Field '{k}' in an item of '{pname}' must be a {t}"), fp.clone(), json!({"expected": t}));
                            continue;
                        }
                    }
                    if let Some(ch) = f.get("enum").and_then(|e| e.as_array()) {
                        if !ch.contains(v) {
                            self.err_hint("UI2009", format!("Field '{k}' has a value that is not allowed"), fp.clone(), json!({"allowed": ch}));
                        }
                    }
                    // a field that is itself a list (Footer columns[].links[]): its elements follow the field's own `items` shape
                    if let (Some(inner), Some(list)) = (f.get("items"), v.as_array()) {
                        let nested = format!("{pname}.{k}");
                        for (i, el) in list.iter().enumerate() {
                            self.check_item(comp, &nested, inner, el, &format!("{fp}/{i}"));
                        }
                    }
                }
            }
        }
        for (k, f) in fields {
            if f.get("required").and_then(|r| r.as_bool()).unwrap_or(false) && !obj.contains_key(k) {
                self.err_hint("UI2011", format!("Item of '{pname}' on {comp} is missing required field '{k}'"), ip, json!({"field": k, "type": f.get("type")}));
            }
        }
    }

    /// Checks shared by element props and component props: bindings and URL schemes.
    /// Returns the static type when the value is a binding or an expression (None for plain literals).
    fn check_prop_value(&mut self, name: &str, val: &Value, pp: &str) -> Option<Ty> {
        if is_binding(val) || is_expr(val) {
            if URL_PROPS.contains(&name) {
                self.check_address_prop(name, val, None, pp);
            }
            return Some(self.check_operand(val, pp, Ev::None, 0));
        }
        if URL_PROPS.contains(&name) {
            if let Some(s) = val.as_str() {
                if !url_ok(s) {
                    self.err_hint("UI4004", format!("URL in '{name}' is not allowed"), pp, json!({"allowedSchemes": ["https:", "mailto:", "tel:", "/relative", "#anchor"]}));
                } else {
                    self.check_host(name, s, pp);
                }
            }
        }
        None
    }

    /// A binding or expression used as a prop value must produce the type the prop declares.
    fn check_dynamic_prop(&mut self, comp: &str, pname: &str, schema: &PropSchema, t: Ty, pp: &str) {
        let Some(decl) = &schema.ty else { return };
        let expected = match decl.as_str() {
            // text-like props can show any scalar
            "string" => return,
            "number" | "boolean" => Ty::from_decl(decl),
            _ => {
                // the operand already reported why it is not usable (UI3016, UI3004...): one diagnostic per prop is enough
                if self.diags.iter().any(|d| d.pointer.starts_with(pp)) {
                    return;
                }
                self.err_hint("UI2006", format!("Prop '{pname}' on {comp} is {decl} and cannot be bound to a value"), pp, json!({"expected": decl}));
                return;
            }
        };
        if !expected.fits(t) {
            self.err_hint("UI3011", format!("Prop '{pname}' on {comp} needs a {} but this produces a {}", expected.name(), t.name()), pp, json!({"expected": expected.name(), "got": t.name()}));
        }
    }

    /// An `if` that picks between literals for an enum prop: every literal branch must be an allowed value.
    fn check_enum_branches(&mut self, comp: &str, pname: &str, schema: &PropSchema, v: &Value, pp: &str) {
        let Some(choices) = &schema.choices else { return };
        if v.get("fn").and_then(|f| f.as_str()) != Some("if") {
            return;
        }
        let Some(args) = v.get("args").and_then(|a| a.as_array()) else { return };
        for i in 1..3 {
            let Some(b) = args.get(i) else { continue };
            let bp = format!("{pp}/args/{i}");
            if is_expr(b) {
                self.check_enum_branches(comp, pname, schema, b, &bp);
            } else if !is_binding(b) && !choices.contains(b) {
                let mut hint = json!({"allowed": choices});
                if let Some(c) = b.as_str().and_then(|x| closest(x, choices.iter().filter_map(|c| c.as_str()))) {
                    hint["didYouMean"] = json!(c);
                }
                self.err_hint("UI2006", format!("Prop '{pname}' on {comp}: this branch gives a value that is not allowed"), bp, hint);
            }
        }
    }

    /// `visible`: a boolean literal, or a binding/expression that produces a boolean.
    fn check_visible(&mut self, v: &Value, ptr: &str) {
        if v.is_boolean() {
            return;
        }
        if is_binding(v) || is_expr(v) {
            let t = self.check_operand(v, ptr, Ev::None, 0);
            if !Ty::Bool.fits(t) {
                self.err_hint("UI3011", format!("'visible' needs a boolean but this produces a {}", t.name()), ptr, json!({"expected": "boolean", "got": t.name(), "example": {"fn": "gt", "args": [{"bind": "state.count"}, 0]}}));
            }
            return;
        }
        self.err_hint("UI3011", "'visible' must be true/false, a {\"bind\": ...} or an expression", ptr, json!({"example": {"fn": "not", "args": [{"bind": "state.open"}]}}));
    }

    /// Rejects fields a node or the document does not define, so a misspelled key is never silently ignored.
    fn check_fields(&mut self, obj: &Map<String, Value>, ptr: &str, allowed: &[&str]) {
        for k in obj.keys() {
            if !allowed.contains(&k.as_str()) {
                let mut hint = json!({"allowed": allowed});
                if let Some(s) = closest(k, allowed.iter().copied()) {
                    hint["didYouMean"] = json!(s);
                }
                self.err_hint("UI1014", format!("Unknown field '{k}'"), format!("{ptr}/{}", esc(k)), hint);
            }
        }
    }

    /// One operand of an expression, a prop, a visible condition or an action value: literal, binding or expression.
    fn check_operand(&mut self, v: &Value, ptr: &str, ev: Ev, depth: usize) -> Ty {
        if is_binding(v) {
            let path = v.get("bind").and_then(|b| b.as_str()).unwrap_or("");
            if let Some(field) = path.strip_prefix("event.") {
                return match ev {
                    // plain fields stay loose (text typed into a field may go into a number state: the runtime converts it);
                    // a field of an event's object is typed, and lists and objects are checked
                    Ev::Fields(p) if p.iter().any(|f| f == field) => match self.ev_types.get(field).map(|t| t.as_str()) {
                        Some("string") if field.contains('.') => Ty::Str,
                        Some("number") if field.contains('.') => Ty::Num,
                        Some("boolean") if field.contains('.') => Ty::Bool,
                        Some("string[]" | "number[]") => {
                            if !std::mem::take(&mut self.allow_list) {
                                self.err_hint("UI3016", format!("event.{field} is a list: it cannot be shown or compared directly"), ptr, json!({"use": ["set.replace or list.replace to keep it in state", "{\"fn\": \"length\", \"args\": [{\"bind\": \"event.FIELD\"}]}".replace("FIELD", field)]}));
                                return Ty::Any;
                            }
                            Ty::List
                        }
                        Some("object") => {
                            if !std::mem::take(&mut self.allow_list) {
                                self.err_hint("UI3016", format!("event.{field} is an object: read one of its fields, event.{field}.<field>"), ptr, json!({"fields": self.ev_types.keys().filter_map(|k| k.strip_prefix(&format!("{field}."))).collect::<Vec<_>>()}));
                                return Ty::Any;
                            }
                            Ty::Any
                        }
                        _ => Ty::Any,
                    },
                    Ev::Fields(p) => {
                        self.err_hint("UI3007", format!("This event does not carry '{field}'"), ptr, json!({"available": p, "note": "event.<field> reads the payload of the event this handler is attached to"}));
                        Ty::Any
                    }
                    Ev::Unknown => Ty::Any,
                    Ev::None => {
                        self.err_hint("UI3007", "event.<field> can only be used in an action value inside an 'on' handler", ptr, json!({"use": "state.<name> to read state"}));
                        Ty::Any
                    }
                };
            }
            let allow = std::mem::take(&mut self.allow_list);
            let t = self.check_binding(v, ptr);
            if std::mem::take(&mut self.last_bind_object) && !allow {
                self.err_hint("UI3016", "This is an object: it cannot be shown or compared directly", ptr, json!({"use": "one of its fields, like .name"}));
                return Ty::Any;
            }
            if t == Ty::List && !allow {
                self.err_hint("UI3016", "An array state cannot be shown or compared directly", ptr, json!({"use": ["each (to repeat children per item)", "{\"fn\": \"length\", \"args\": [{\"bind\": \"state.<array>\"}]} (to count)"]}));
                return Ty::Any;
            }
            return t;
        }
        if is_expr(v) {
            return self.check_expr(v, ptr, ev, depth + 1);
        }
        match v {
            Value::String(_) => Ty::Str,
            Value::Number(_) => Ty::Num,
            Value::Bool(_) => Ty::Bool,
            _ => {
                self.err("UI3011", "An operand must be a string, number, boolean, {\"bind\": ...} or {\"fn\": ...}", ptr);
                Ty::Any
            }
        }
    }

    fn check_expr(&mut self, v: &Value, ptr: &str, ev: Ev, depth: usize) -> Ty {
        let Some(m) = v.as_object() else { return Ty::Any };
        if depth > MAX_EXPR_DEPTH {
            self.err("UI4005", format!("Expression is nested deeper than {MAX_EXPR_DEPTH} levels"), ptr);
            return Ty::Any;
        }
        for k in m.keys() {
            if k != "fn" && k != "args" {
                self.err_hint("UI3013", format!("Unknown field '{k}' in an expression"), format!("{ptr}/{}", esc(k)), json!({"allowed": ["fn", "args"]}));
            }
        }
        let Some(name) = m.get("fn").and_then(|f| f.as_str()) else {
            self.err("UI3013", "'fn' must be a string function name", format!("{ptr}/fn"));
            return Ty::Any;
        };
        let args: &[Value] = match m.get("args") {
            Some(Value::Array(a)) => a,
            _ => {
                self.err_hint("UI3013", "An expression needs 'args': an array of operands", format!("{ptr}/args"), json!({"example": {"fn": name, "args": [1, 2]}}));
                &[]
            }
        };
        let is_length = name == "length";
        let tys: Vec<Ty> = args
            .iter()
            .enumerate()
            .map(|(i, a)| {
                self.allow_list = (is_length || (name == "has" && i == 0)) && is_binding(a);
                let t = self.check_operand(a, &format!("{ptr}/args/{i}"), ev, depth);
                self.allow_list = false;
                t
            })
            .collect();
        let Some(&(_, min, max, want, ret)) = FUNCS.iter().find(|f| f.0 == name) else {
            let names: Vec<&str> = FUNCS.iter().map(|f| f.0).collect();
            let mut hint = json!({"allowed": names});
            if let Some(s) = closest(name, names.iter().copied()) {
                hint["didYouMean"] = json!(s);
            }
            self.err_hint("UI3012", format!("Unknown function '{name}'"), format!("{ptr}/fn"), hint);
            return Ty::Any;
        };
        if m.get("args").map(|a| a.is_array()).unwrap_or(false) && (args.len() < min || max.map(|mx| args.len() > mx).unwrap_or(false)) {
            let want_n = match max {
                Some(mx) if mx == min => format!("exactly {min}"),
                Some(mx) => format!("{min} to {mx}"),
                None => format!("at least {min}"),
            };
            self.err_hint("UI3013", format!("'{name}' takes {want_n} argument(s), got {}", args.len()), format!("{ptr}/args"), json!({"min": min, "max": max}));
        }
        if let Some(w) = want {
            for (i, t) in tys.iter().enumerate() {
                if !w.fits(*t) {
                    self.err_hint("UI3011", format!("Argument {i} of '{name}' must be a {}, got a {}", w.name(), t.name()), format!("{ptr}/args/{i}"), json!({"expected": w.name(), "got": t.name()}));
                }
            }
        }
        match name {
            "before" | "after" => {
                for (i, a) in args.iter().enumerate() {
                    if let Some(t) = a.as_str() {
                        if agui_types::date_key(t).is_none() {
                            self.err_hint("UI3011", format!("'{t}' is not a date: write it as \"YYYY-MM-DD\" or \"YYYY-MM-DDTHH:MM\""), format!("{ptr}/args/{i}"), json!({"example": "2026-12-31"}));
                        }
                    }
                }
            }
            "matches" if args.len() == 2 => match args[1].as_str() {
                None => self.err_hint("UI3011", "The pattern of 'matches' must be written literally as text", format!("{ptr}/args/1"), json!({"example": {"fn": "matches", "args": [{"bind": "state.code"}, "[A-Z]{3}-[0-9]{4}"]}})),
                Some(p) if p.len() > MAX_PATTERN => self.err_hint("UI3011", format!("The pattern is longer than {MAX_PATTERN} characters"), format!("{ptr}/args/1"), json!({})),
                Some(p) => {
                    if let Err(e) = regex_lite::Regex::new(p) {
                        let why = e.to_string().lines().last().unwrap_or("").trim().to_string();
                        self.err_hint("UI3011", format!("'{p}' is not a valid pattern: {why}"), format!("{ptr}/args/1"), json!({"note": "the whole text must match, like a form field's pattern; use \\d for a digit, [A-Z] for a capital"}));
                    }
                }
            },
            "has" if tys.len() == 2 => {
                let head = args[0].get("bind").and_then(|b| b.as_str()).and_then(|b| b.strip_prefix("state.")).unwrap_or("");
                if !self.set_states.contains(head) {
                    self.err_hint("UI3011", "'has' needs a set state as its first argument", format!("{ptr}/args/0"), json!({"example": {"fn": "has", "args": [{"bind": "state.picked"}, "a"]}}));
                } else if let Some(ItemTy::Scalar(it)) = self.state_items.get(head).cloned() {
                    if !it.fits(tys[1]) {
                        self.err_hint("UI3011", format!("Set '{head}' holds {} values but this is a {}", it.name(), tys[1].name()), format!("{ptr}/args/1"), json!({"expected": it.name()}));
                    }
                }
            }
            "length" if tys.len() == 1 && !(Ty::Str.fits(tys[0]) || tys[0] == Ty::List) => {
                self.err_hint("UI3011", format!("'length' counts a string or an array, got a {}", tys[0].name()), format!("{ptr}/args/0"), json!({"expected": "string or array"}));
            }
            "eq" | "neq" if tys.len() == 2 && !tys[0].fits(tys[1]) => {
                self.err_hint("UI3011", format!("'{name}' compares a {} with a {}", tys[0].name(), tys[1].name()), ptr, json!({"note": "both sides must have the same type"}));
            }
            "if" if tys.len() == 3 => {
                if !Ty::Bool.fits(tys[0]) {
                    self.err_hint("UI3011", format!("The condition of 'if' must be a boolean, got a {}", tys[0].name()), format!("{ptr}/args/0"), json!({"expected": "boolean"}));
                }
                if !tys[1].fits(tys[2]) {
                    self.err_hint("UI3011", format!("'if' branches have different types: {} and {}", tys[1].name(), tys[2].name()), ptr, json!({"note": "both branches must produce the same type"}));
                    return Ty::Any;
                }
                return if tys[1] == Ty::Any { tys[2] } else { tys[1] };
            }
            _ => {}
        }
        ret
    }

    fn check_binding(&mut self, v: &Value, ptr: &str) -> Ty {
        let Some(m) = v.as_object() else { return Ty::Any };
        if m.len() != 1 {
            self.err("UI3004", "A binding must be exactly {\"bind\": \"state.name\"}", ptr);
            return Ty::Any;
        }
        let Some(path) = m.get("bind").and_then(|b| b.as_str()) else {
            self.err("UI3004", "'bind' must be a string path like \"state.count\"", ptr);
            return Ty::Any;
        };
        if let Some(sc) = self.scope.clone() {
            let head = path.split('.').next().unwrap_or("");
            if path == "index" {
                return Ty::Num;
            }
            if head == sc.name {
                return self.check_item_binding(path, &sc, ptr);
            }
        }
        let Some(rest) = path.strip_prefix("state.") else {
            let mut hint = json!({"example": "state.count"});
            if let Some(sc) = &self.scope {
                hint["insideEach"] = json!([sc.name, "index"]);
            }
            self.err_hint("UI3003", format!("Binding '{path}' must start with 'state.'"), ptr, hint);
            return Ty::Any;
        };
        let head = rest.split('.').next().unwrap_or("");
        self.state_read.insert(head.to_string());
        if !self.state.contains(head) {
            let mut sorted: Vec<&String> = self.state.iter().collect();
            sorted.sort();
            let mut hint = json!({"declared": sorted});
            if let Some(s) = closest(head, self.state.iter().map(|s| s.as_str())) {
                hint["didYouMean"] = json!(format!("state.{s}"));
            }
            self.err_hint("UI3003", format!("Binding '{path}' refers to undeclared state '{head}'"), ptr, hint);
            return Ty::Any;
        }
        self.last_bind_object = false;
        let segs: Vec<&str> = rest.split('.').skip(1).collect();
        if let Some(sh) = self.shapes.get(head).filter(|s| shape_kind(s) == "object" && !segs.is_empty()).cloned() {
            // state.site.owner.name: through nested objects
            return match resolve_shape(&sh, &segs) {
                Ok(n) => self.shape_read(n),
                Err((i, avail)) => {
                    let base = std::iter::once(head).chain(segs[..i].iter().copied()).collect::<Vec<_>>().join(".");
                    let mut hint = json!({"fields": avail});
                    if let Some(sug) = closest(segs[i], avail.iter().map(|a| a.as_str())) {
                        hint["didYouMean"] = json!(format!("state.{base}.{sug}"));
                    }
                    if avail.is_empty() {
                        self.err_hint("UI3003", format!("'state.{base}' is not an object: it has no field '{}'", segs[i]), ptr, json!({}));
                    } else {
                        self.err_hint("UI3003", format!("State '{base}' has no field '{}'", segs[i]), ptr, hint);
                    }
                    Ty::Any
                }
            };
        }
        if let Some(field) = rest.split('.').nth(1) {
            if rest.split('.').count() > 2 {
                self.err("UI3003", format!("Binding '{path}': only one level is supported, state.{head}.{field}"), ptr);
                return Ty::Any;
            }
            match self.object_fields.get(head).cloned() {
                Some(fields) => match fields.iter().find(|(f, _)| f == field) {
                    Some((_, t)) => return Ty::from_decl(t),
                    None => {
                        let mut hint = json!({"fields": fields.iter().map(|(f, _)| f).collect::<Vec<_>>()});
                        if let Some(s) = closest(field, fields.iter().map(|(f, _)| f.as_str())) {
                            hint["didYouMean"] = json!(format!("state.{head}.{s}"));
                        }
                        self.err_hint("UI3003", format!("State '{head}' has no field '{field}'"), ptr, hint);
                        return Ty::Any;
                    }
                },
                None => {
                    if self.state_types.get(head).map(|t| t != "object").unwrap_or(false) {
                        self.err_hint("UI3003", format!("State '{head}' is a {}, not an object: it has no field '{field}'", self.state_types[head]), ptr, json!({"fix": "declare it with type \"object\" and fields"}));
                    }
                    return Ty::Any;
                }
            }
        }
        self.state_types.get(head).map(|t| Ty::from_decl(t)).unwrap_or(Ty::Any)
    }

    /// The type a binding gets from the shape it reaches. A nested object is marked (it is not a value to show).
    fn shape_read(&mut self, n: &Value) -> Ty {
        self.last_bind_object = shape_kind(n) == "object";
        shape_ty(n)
    }

    /// The shape a binding reaches, without reporting anything (for props that take a nested list).
    fn binding_shape(&self, path: &str) -> Option<Value> {
        let segs: Vec<&str> = path.split('.').collect();
        if let Some(sc) = &self.scope {
            if segs[0] == sc.name {
                return resolve_shape(sc.shape.as_ref()?, &segs[1..]).ok().cloned();
            }
        }
        let rest = segs.strip_prefix(&["state"])?;
        let sh = self.shapes.get(*rest.first()?)?;
        if rest.len() == 1 {
            return Some(sh.clone());
        }
        resolve_shape(sh, &rest[1..]).ok().cloned()
    }

    /// `{"bind": "todo"}` (scalar items) or `{"bind": "todo.title"}` (object items) inside an `each`.
    fn check_item_binding(&mut self, path: &str, sc: &Scope, ptr: &str) -> Ty {
        let rest = path.strip_prefix(sc.name.as_str()).unwrap_or("");
        let field = rest.strip_prefix('.');
        self.last_bind_object = false;
        if let (Some(f), Some(sh)) = (field, &sc.shape) {
            if shape_kind(sh) == "object" {
                // link.owner.name: through nested objects of the item
                let segs: Vec<&str> = f.split('.').collect();
                return match resolve_shape(sh, &segs) {
                    Ok(n) => self.shape_read(n),
                    Err((i, avail)) => {
                        let base = std::iter::once(sc.name.as_str()).chain(segs[..i].iter().copied()).collect::<Vec<_>>().join(".");
                        let mut hint = json!({"allowed": avail});
                        if let Some(sug) = closest(segs[i], avail.iter().map(|a| a.as_str())) {
                            hint["didYouMean"] = json!(format!("{base}.{sug}"));
                        }
                        self.err_hint("UI3018", format!("'{base}' has no field '{}'", segs[i]), ptr, hint);
                        Ty::Any
                    }
                };
            }
        }
        match (&sc.item, field) {
            (ItemTy::Scalar(t), None) if rest.is_empty() => *t,
            (ItemTy::Scalar(_), _) => {
                self.err_hint("UI3018", format!("Items of this array are plain values: bind '{}' without a field", sc.name), ptr, json!({"use": sc.name}));
                Ty::Any
            }
            (ItemTy::Object(fields), Some(f)) => match fields.get(f) {
                Some(t) => *t,
                None => {
                    let names: Vec<&String> = fields.keys().collect();
                    let mut hint = json!({"allowed": names});
                    if let Some(sug) = closest(f, fields.keys().map(|k| k.as_str())) {
                        hint["didYouMean"] = json!(format!("{}.{sug}", sc.name));
                    }
                    self.err_hint("UI3018", format!("Items have no field '{f}'"), ptr, hint);
                    Ty::Any
                }
            },
            (ItemTy::Object(fields), None) => {
                let names: Vec<&String> = fields.keys().collect();
                self.err_hint("UI3018", format!("'{}' is an object: bind one of its fields, like {}.<field>", sc.name, sc.name), ptr, json!({"allowed": names}));
                Ty::Any
            }
        }
    }

    fn has_host_policy(&self) -> bool {
        self.deny_external || !self.allowed_hosts.is_empty()
    }

    /// UI4006: with a host policy, an address on another server must point at an allowed host. Addresses of this site, `#`, `mailto:` and
    /// `tel:` have no host. A resource with a placeholder in the host is already UI3019.
    fn check_host(&mut self, what: &str, url: &str, ptr: &str) {
        if !self.has_host_policy() {
            return;
        }
        let Some(host) = outside_host(url) else { return };
        let allowed = !self.deny_external && host_listed(&host, &self.allowed_hosts);
        // the same address can be reached twice (a template used twice, a prop and its item): one message for each place
        if !allowed && !self.diags.iter().any(|d| d.code == "UI4006" && d.pointer == ptr) {
            let list = self.allowed_hosts.clone();
            let fix = if self.deny_external { "use an address of this site, like /photo.jpg or /about".to_string() } else { format!("use an address of this site or an allowed host. If the page's owner wants '{host}', it goes in allowHosts in agui.json (or --allow-host {host})") };
            self.err_hint("UI4006", format!("{what}: host '{host}' is not allowed here"), ptr, json!({"allowedHosts": list, "fix": fix}));
        }
    }

    /// The host policy for a component's own props, whatever they are called: `primaryHref`, `image`, `links[].href`, `sources[].url`.
    /// An address that comes from state is remembered, and the addresses written in state are then checked by `check_state_hosts`.
    fn check_address_prop(&mut self, name: &str, val: &Value, items: Option<&Value>, ptr: &str) {
        if !self.has_host_policy() {
            return;
        }
        if is_binding(val) || is_expr(val) {
            // a whole list from state: its items may have an address (Breadcrumb items[].href, AISources sources[].url)
            if is_address_name(name) || items.is_some_and(has_address_field) {
                self.dynamic_address = true;
                self.check_addresses(name, val, ptr, true);
            }
            return;
        }
        self.check_addresses(name, val, ptr, false);
    }

    /// Every text inside `v` that sits under an address name (or every text, with `all`).
    fn check_addresses(&mut self, name: &str, v: &Value, ptr: &str, all: bool) {
        match v {
            Value::String(s) if all || is_address_name(name) => self.check_host(name, s, ptr),
            Value::Array(a) => a.iter().enumerate().for_each(|(i, x)| self.check_addresses(name, x, &format!("{ptr}/{i}"), all)),
            Value::Object(m) => m.iter().for_each(|(k, x)| self.check_addresses(k, x, &format!("{ptr}/{}", esc(k)), all)),
            _ => {}
        }
    }

    /// UI4004: an address that is a script is refused in every prop and list item that takes an address, with or without a host policy.
    fn check_script_address(&mut self, name: &str, v: &Value, ptr: &str) {
        match v {
            // href and src have their own, stricter check
            Value::String(s) if is_address_name(name) && !URL_PROPS.contains(&name) && is_script(s) => {
                self.err_hint("UI4004", format!("URL in '{name}' is not allowed"), ptr, json!({"allowedSchemes": ["https:", "mailto:", "tel:", "/relative", "#anchor"]}));
            }
            Value::Array(a) => a.iter().enumerate().for_each(|(i, x)| match x {
                // a field called href inside a list item has no other check
                Value::Object(m) => m.iter().for_each(|(k, f)| {
                    let fp = format!("{ptr}/{i}/{}", esc(k));
                    match f {
                        Value::String(s) if is_address_name(k) && is_script(s) => {
                            self.err_hint("UI4004", format!("URL in '{k}' is not allowed"), fp, json!({"allowedSchemes": ["https:", "mailto:", "tel:", "/relative", "#anchor"]}));
                        }
                        Value::Array(_) => self.check_script_address(k, f, &fp),
                        _ => {}
                    }
                }),
                _ => self.check_script_address(name, x, &format!("{ptr}/{i}")),
            }),
            _ => {}
        }
    }

    /// The host policy for what the document itself puts in state, when a link or a picture reads its address from state: the first values,
    /// and the values its actions set. What arrives while the page runs (a server's answer, what a person types) is not known here.
    fn check_state_hosts(&mut self, doc: &Value) {
        if !self.has_host_policy() || !self.dynamic_address {
            return;
        }
        for (name, decl) in doc.get("state").and_then(|s| s.as_object()).into_iter().flatten() {
            if let Some(v) = decl.get("initial") {
                self.check_addresses(name, v, &format!("/state/{}/initial", esc(name)), true);
            }
        }
        for (name, v, ptr) in std::mem::take(&mut self.action_values) {
            self.check_addresses(&name, &v, &ptr, true);
        }
    }

    /// UI3020: a url placeholder may not carry a secret. A state is secret when it is bound to a password field, or when its name says so.
    /// (The name rule is a net with holes: it catches `password`, not `p`. The bind rule is the one to rely on.)
    fn check_secret_urls(&mut self) {
        let uses = std::mem::take(&mut self.url_uses);
        for (res, state, ptr) in uses {
            let lower = state.to_ascii_lowercase();
            let by_name = ["password", "passwd", "secret", "token", "cookie", "cvv", "ssn"].iter().any(|w| lower.contains(w));
            if by_name || self.secret_states.contains(&state) {
                let why = if self.secret_states.contains(&state) { "is bound to a password field" } else { "is named like a secret" };
                self.err_hint(
                    "UI3020",
                    format!("Resource '{res}' url sends state '{state}', which {why}: a url is logged and can be seen by anyone on the way"),
                    ptr,
                    json!({"fix": "do not put secrets in a url; send them in the body of a mutation (POST) instead, or leave this state out"}),
                );
            }
        }
    }

    /// A state that is never bound to anything cannot change what the user sees (the "toggle that does nothing" case).
    fn warn_unread_state(&mut self) {
        let mut names: Vec<String> = self.state.iter().filter(|n| !self.state_read.contains(*n)).cloned().collect();
        names.sort();
        for n in names {
            self.diags.push(
                Diagnostic::warning("UI3009", format!("State '{n}' is declared but never shown: changing it has no visible effect"), format!("/state/{}", esc(&n)))
                    .with_hint(json!({"fix": "bind it with {\"bind\": \"state.<name>\"} in a prop or text value, or remove it"})),
            );
        }
    }

    /// A state that no action ever changes stays at its initial value for the whole session.
    fn warn_unwritten_state(&mut self) {
        let mut names: Vec<String> = self.state.iter().filter(|n| self.state_read.contains(*n) && !self.state_written.contains(*n)).cloned().collect();
        names.sort();
        for n in names {
            self.diags.push(
                Diagnostic::warning("UI3010", format!("State '{n}' is shown but no action ever changes it: it will always show its initial value"), format!("/state/{}", esc(&n)))
                    .with_hint(json!({"fix": "add a state.set or state.update action that targets it, or show a plain value instead"})),
            );
        }
    }

    fn declare_state(&mut self, state: &Value) {
        let Some(m) = state.as_object() else {
            self.err("UI1012", "'state' must be an object of declarations", "/state");
            return;
        };
        for (name, decl) in m {
            let dp = format!("/state/{}", esc(name));
            self.state.insert(name.clone());
            self.state_decl.insert(name.clone(), decl.clone());
            let ty = decl.get("type").and_then(|t| t.as_str());
            match ty {
                Some("array") => {
                    self.state_types.insert(name.clone(), "array".to_string());
                    self.declare_array(name, decl, &dp);
                }
                Some("set") => {
                    self.state_types.insert(name.clone(), "array".to_string());
                    self.set_states.insert(name.clone());
                    match decl.get("items").and_then(|i| i.as_str()) {
                        Some("string" | "number") => {
                            self.declare_array(name, decl, &dp);
                            if let Some(list) = decl.get("initial").and_then(|i| i.as_array()) {
                                for (i, it) in list.iter().enumerate() {
                                    // numbers compare by value: 1 and 1.0, 0 and -0 are the same member
                                    let same = |a: &Value, b: &Value| match (a.as_f64(), b.as_f64()) {
                                        (Some(x), Some(y)) => x == y,
                                        _ => a == b,
                                    };
                                    if list[..i].iter().any(|p| same(p, it)) {
                                        self.err_hint("UI3008", format!("Set '{name}' lists {it} twice"), format!("{dp}/initial/{i}"), json!({"note": "a set holds each value once"}));
                                    }
                                }
                            }
                        }
                        _ => self.err_hint("UI3008", format!("Set state '{name}' needs 'items': \"string\" or \"number\""), format!("{dp}/items"), json!({"example": {"type": "set", "items": "string", "initial": []}})),
                    }
                }
                Some("object") => self.declare_object(name, decl, &dp),
                Some(t @ ("string" | "number" | "boolean")) => {
                    self.state_types.insert(name.clone(), t.to_string());
                    if let Some(init) = decl.get("initial") {
                        if !json_type_ok(t, init) {
                            self.err_hint("UI3008", format!("Initial value of state '{name}' is not a {t}"), format!("{dp}/initial"), json!({"expected": t}));
                        }
                    }
                }
                _ => self.err_hint("UI3008", format!("State '{name}' needs a 'type'"), dp, json!({"allowed": ["string", "number", "boolean", "array", "set", "object"]})),
            }
        }
    }

    /// `{"type": "object", "fields": {"name": "string", "age": "number"}, "initial": {"name": "Asha"}}`: one value that holds several named fields.
    /// Read a field with `state.user.name`; change one with `state.set` and `"target": "user.name"`. A field is text, a number or yes/no.
    fn declare_object(&mut self, name: &str, decl: &Value, dp: &str) {
        self.state_types.insert(name.to_string(), "object".to_string());
        let Some(fields) = decl.get("fields").and_then(|f| f.as_object()).filter(|f| !f.is_empty()) else {
            self.err_hint("UI3008", format!("Object state '{name}' needs 'fields': the name and type of each field"), format!("{dp}/fields"), json!({"example": {"type": "object", "fields": {"name": "string", "age": "number"}}}));
            return;
        };
        let mut list = Vec::new();
        let mut shape_fields = serde_json::Map::new();
        for (f, t) in fields {
            match t.as_str() {
                Some(t @ ("string" | "number" | "boolean")) => {
                    list.push((f.clone(), t.to_string()));
                    shape_fields.insert(f.clone(), json!(t));
                }
                // a nested list or object: {"type": "array", "items": ...} / {"type": "object", "fields": {...}}
                _ if t.is_object() && norm_shape(t, 1).is_ok() => {
                    let sh = norm_shape(t, 1).unwrap();
                    list.push((f.clone(), shape_kind(&sh).to_string()));
                    shape_fields.insert(f.clone(), sh);
                }
                _ => {
                    let why = norm_shape(t, 1).err().unwrap_or_default();
                    self.err_hint("UI3008", format!("Field '{f}' of '{name}' must be \"string\", \"number\", \"boolean\", a list or an object: {why}"), format!("{dp}/fields/{}", esc(f)), json!({"allowed": ["string", "number", "boolean"]}));
                    list.push((f.clone(), "string".to_string())); // keep the name, so one mistake gives one error
                    shape_fields.insert(f.clone(), json!("string"));
                }
            }
        }
        if let Some(init) = decl.get("initial") {
            match init.as_object() {
                None => self.err_hint("UI3008", format!("Initial value of object state '{name}' must be an object"), format!("{dp}/initial"), json!({"expected": "object"})),
                Some(m) => {
                    for (k, v) in m {
                        match list.iter().find(|(f, _)| f == k) {
                            None => {
                                let mut hint = json!({"fields": list.iter().map(|(f, _)| f).collect::<Vec<_>>()});
                                if let Some(s) = closest(k, list.iter().map(|(f, _)| f.as_str())) {
                                    hint["didYouMean"] = json!(s);
                                }
                                self.err_hint("UI3008", format!("'{k}' is not a field of '{name}'"), format!("{dp}/initial/{}", esc(k)), hint);
                            }
                            Some((_, t)) if !json_type_ok(t, v) => self.err_hint("UI3008", format!("Initial '{k}' of '{name}' is not a {}", if t == "array" { "list" } else { t }), format!("{dp}/initial/{}", esc(k)), json!({"expected": t})),
                            _ => {
                                // a nested field: its whole value is checked against its shape
                                if let Some(sh) = shape_fields.get(k).filter(|s| s.is_object()) {
                                    let mut probs = vec![];
                                    shape_problems(sh, v, &format!("{dp}/initial/{}", esc(k)), &mut probs);
                                    for (at, m) in probs {
                                        self.err("UI3008", format!("Initial '{k}' of '{name}': {m}"), at);
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        self.object_fields.insert(name.to_string(), list);
        self.shapes.insert(name.to_string(), json!({"type": "object", "fields": shape_fields}));
    }

    /// `{"type": "array", "items": "string" | {"fields": {"title": "string", "done": "boolean"}}, "initial": [...]}`
    fn declare_array(&mut self, name: &str, decl: &Value, dp: &str) {
        let scalar = |t: &str| match t {
            "string" => Some(Ty::Str),
            "number" => Some(Ty::Num),
            "boolean" => Some(Ty::Bool),
            _ => None,
        };
        let items = match decl.get("items") {
            Some(Value::String(t)) => scalar(t).map(ItemTy::Scalar),
            Some(Value::Object(o)) => match o.get("fields").and_then(|f| f.as_object()) {
                Some(f) if !f.is_empty() => {
                    let mut m = BTreeMap::new();
                    for (k, v) in f {
                        match v.as_str().and_then(scalar) {
                            Some(t) => {
                                m.insert(k.clone(), t);
                            }
                            // a nested list or object in each row
                            None if v.is_object() && norm_shape(v, 2).is_ok() => {
                                m.insert(k.clone(), shape_ty(&norm_shape(v, 2).unwrap()));
                            }
                            None => self.err_hint("UI3008", format!("Field '{k}' of array state '{name}' must be string, number, boolean, a list or an object: {}", norm_shape(v, 2).err().unwrap_or_default()), format!("{dp}/items/fields/{}", esc(k)), json!({"allowed": ["string", "number", "boolean"]})),
                        }
                    }
                    Some(ItemTy::Object(m))
                }
                _ => None,
            },
            _ => None,
        };
        // the full shape, for nested fields (None when a field is invalid: that is reported above)
        let item_shape = decl.get("items").and_then(|i| norm_shape(i, 1).ok());
        let Some(items) = items else {
            self.err_hint("UI3008", format!("Array state '{name}' needs 'items'"), format!("{dp}/items"), json!({"example": ["\"items\": \"string\"", "\"items\": {\"fields\": {\"title\": \"string\", \"done\": \"boolean\"}}"]}));
            return;
        };
        if let Some(init) = decl.get("initial") {
            match init.as_array() {
                None => self.err("UI3008", format!("Initial value of array state '{name}' must be an array"), format!("{dp}/initial")),
                Some(list) => {
                    for (i, it) in list.iter().enumerate() {
                        let ip = format!("{dp}/initial/{i}");
                        match &items {
                            ItemTy::Scalar(t) => {
                                if !json_type_ok(t.name(), it) {
                                    self.err_hint("UI3008", format!("Item {i} must be a {}", t.name()), ip, json!({"expected": t.name()}));
                                }
                            }
                            ItemTy::Object(fields) => match it.as_object() {
                                None => self.err("UI3008", format!("Item {i} must be an object"), ip),
                                Some(o) => {
                                    for (k, t) in fields {
                                        match o.get(k) {
                                            None => self.err_hint("UI3008", format!("Item {i} is missing field '{k}'"), ip.clone(), json!({"fields": fields.keys().collect::<Vec<_>>()})),
                                            Some(v) if *t == Ty::List && !v.is_array() => self.err_hint("UI3008", format!("Field '{k}' of item {i} must be a list"), format!("{ip}/{}", esc(k)), json!({"expected": "list"})),
                                            Some(v) if item_shape.as_ref().is_some_and(|sh| sh["fields"][k.as_str()].is_object()) => {
                                                let mut probs = vec![];
                                                shape_problems(&item_shape.as_ref().unwrap()["fields"][k.as_str()], v, &format!("{ip}/{}", esc(k)), &mut probs);
                                                for (at, m) in probs {
                                                    self.err("UI3008", format!("Field '{k}' of item {i}: {m}"), at);
                                                }
                                            }
                                            Some(v) if !json_type_ok(t.name(), v) => self.err_hint("UI3008", format!("Field '{k}' of item {i} must be a {}", t.name()), format!("{ip}/{}", esc(k)), json!({"expected": t.name()})),
                                            _ => {}
                                        }
                                    }
                                    for k in o.keys() {
                                        if !fields.contains_key(k) {
                                            self.err_hint("UI3008", format!("Item {i} has unknown field '{k}'"), format!("{ip}/{}", esc(k)), json!({"allowed": fields.keys().collect::<Vec<_>>()}));
                                        }
                                    }
                                }
                            },
                        }
                    }
                }
            }
        }
        if let Some(sh) = item_shape {
            self.shapes.insert(name.to_string(), json!({"type": "array", "items": sh}));
        }
        self.state_items.insert(name.to_string(), items);
    }

    /// `list.append|remove|set|clear`: edits an array state. `index` is an operand (usually `{"bind": "index"}` inside an `each`).
    /// An index that is out of range is ignored at runtime.
    fn check_list_action(&mut self, name: &str, obj: &Map<String, Value>, ap: &str, payload: Option<&[String]>) {
        let allowed: Vec<&str> = LIST_ACTIONS.iter().find(|a| a.0 == name).map(|a| a.1.to_vec()).unwrap_or_default();
        for k in obj.keys() {
            if k != "action" && !allowed.contains(&k.as_str()) {
                let mut hint = json!({"allowed": allowed});
                if let Some(s) = closest(k, allowed.iter().copied()) {
                    hint["didYouMean"] = json!(s);
                }
                self.err_hint("UI3005", format!("Action '{name}' has no parameter '{k}'"), format!("{ap}/{}", esc(k)), hint);
            }
        }
        let ev = match payload {
            Some(p) => Ev::Fields(p),
            None => Ev::Unknown,
        };
        let target = obj.get("target").and_then(|t| t.as_str());
        self.cur_item_shape = target.and_then(|t| self.shapes.get(t)).and_then(|s| s.get("items")).cloned();
        let items = match target {
            None => {
                self.err_hint("UI3005", format!("Action '{name}' is missing required parameter 'target'"), ap, json!({"missing": "target"}));
                None
            }
            Some(t) if !self.state.contains(t) => {
                let mut declared: Vec<&String> = self.state_items.keys().collect();
                declared.sort();
                let mut hint = json!({"declared": declared});
                if let Some(sug) = closest(t, self.state_items.keys().map(|k| k.as_str())) {
                    hint["didYouMean"] = json!(sug);
                }
                self.err_hint("UI3006", format!("'{t}' is not declared in 'state'"), format!("{ap}/target"), hint);
                None
            }
            Some(t) if self.set_states.contains(t) => {
                self.err_hint("UI3006", format!("'{t}' is a set state: use set.add, set.remove, set.toggle or set.clear"), format!("{ap}/target"), json!({"allowed": ["set.add", "set.remove", "set.toggle", "set.clear"]}));
                None
            }
            Some(t) => {
                self.state_written.insert(t.to_string());
                match self.state_items.get(t).cloned() {
                    Some(i) => Some(i),
                    None => {
                        if let Some(ty) = self.state_types.get(t).filter(|x| *x != "array").cloned() {
                            self.err_hint("UI3006", format!("'{name}' needs an array state, but '{t}' is a {ty}"), format!("{ap}/target"), json!({"use": "state.set / state.update for non-array state"}));
                        }
                        None
                    }
                }
            }
        };
        let need = |s: &mut Self, p: &str| {
            if !obj.contains_key(p) {
                s.err_hint("UI3005", format!("Action '{name}' is missing required parameter '{p}'"), ap, json!({"missing": p, "parameters": allowed}));
            }
        };
        match name {
            "list.replace" => {
                // the whole list at once from an event's list (a table's `selected`, an upload's `files`) or a literal list of plain values
                need(self, "value");
                if matches!(items, Some(ItemTy::Object(_))) {
                    self.err_hint("UI3006", "list.replace fills a list of plain values (items \"string\" or \"number\"); a list of objects is changed with list.append, list.set and list.remove", format!("{ap}/target"), json!({}));
                }
                if let Some(v) = obj.get("value") {
                    let vp = format!("{ap}/value");
                    match v {
                        Value::Array(a) if a.iter().all(|x| x.is_string() || x.is_number() || x.is_boolean()) => {}
                        v if is_binding(v) && v.get("bind").and_then(|b| b.as_str()).is_some_and(|b| b.starts_with("event.")) => {
                            self.allow_list = true;
                            let t = self.check_operand(v, &vp, ev, 0);
                            self.allow_list = false;
                            let f = v["bind"].as_str().unwrap_or("").trim_start_matches("event.");
                            let declared = self.ev_types.get(f).cloned();
                            if t != Ty::List && (t != Ty::Any || declared.is_some_and(|d| !d.ends_with("[]"))) {
                                self.err_hint("UI3006", format!("list.replace needs a list, but event.{f} is not one"), vp, json!({"example": {"bind": "event.selected"}, "note": "text with commas goes into a set with set.replace"}));
                            }
                        }
                        _ => self.err_hint("UI3006", "list.replace takes an event's list ({\"bind\": \"event.selected\"}) or a literal list of plain values", vp, json!({"example": {"action": "list.replace", "target": "chosen", "value": {"bind": "event.selected"}}})),
                    }
                }
            }
            "list.append" => {
                need(self, "value");
                if let Some(v) = obj.get("value") {
                    self.check_list_value(v, &format!("{ap}/value"), items.as_ref(), ev, None);
                }
            }
            "list.set" => {
                self.check_item_address(name, obj, ap, items.as_ref(), ev);
                need(self, "value");
                let field = obj.get("field").and_then(|f| f.as_str());
                if let Some(ItemTy::Object(fields)) = &items {
                    match field {
                        Some(f) if !fields.contains_key(f) => {
                            let names: Vec<&String> = fields.keys().collect();
                            let mut hint = json!({"allowed": names});
                            if let Some(sug) = closest(f, fields.keys().map(|k| k.as_str())) {
                                hint["didYouMean"] = json!(sug);
                            }
                            self.err_hint("UI3018", format!("Items have no field '{f}'"), format!("{ap}/field"), hint);
                        }
                        None => self.err_hint("UI3005", "Items are objects: 'list.set' needs 'field'", ap, json!({"allowed": fields.keys().collect::<Vec<_>>()})),
                        _ => {}
                    }
                } else if field.is_some() && items.is_some() {
                    self.err("UI3005", "Items are plain values: 'list.set' takes no 'field'", format!("{ap}/field"));
                }
                if let Some(v) = obj.get("value") {
                    let want = match (&items, field) {
                        (Some(ItemTy::Object(fields)), Some(f)) => fields.get(f).copied(),
                        (Some(ItemTy::Scalar(t)), _) => Some(*t),
                        _ => None,
                    };
                    self.check_list_value(v, &format!("{ap}/value"), None, ev, want);
                }
            }
            "list.remove" => self.check_item_address(name, obj, ap, items.as_ref(), ev),
            _ => {}
        }
        if let Some(i) = obj.get("index") {
            let ip = format!("{ap}/index");
            let t = match i {
                v if is_binding(v) || is_expr(v) => self.check_operand(v, &ip, ev, 0),
                Value::Number(_) => Ty::Num,
                _ => {
                    self.err("UI3006", "'index' must be a number, {\"bind\": \"index\"} or an expression", ip.clone());
                    Ty::Any
                }
            };
            if !Ty::Num.fits(t) {
                self.err_hint("UI3011", format!("'index' needs a number but this produces a {}", t.name()), ip, json!({"expected": "number"}));
            }
        }
    }

    /// `set.add|remove|toggle|clear`: edits a set state. The value is one scalar of the set's item type.
    fn check_set_action(&mut self, name: &str, obj: &Map<String, Value>, ap: &str, payload: Option<&[String]>) {
        let allowed: Vec<&str> = SET_ACTIONS.iter().find(|a| a.0 == name).map(|a| a.1.to_vec()).unwrap_or_default();
        for k in obj.keys() {
            if k != "action" && !allowed.contains(&k.as_str()) {
                let mut hint = json!({"allowed": allowed});
                if let Some(s) = closest(k, allowed.iter().copied()) {
                    hint["didYouMean"] = json!(s);
                }
                self.err_hint("UI3005", format!("Action '{name}' has no parameter '{k}'"), format!("{ap}/{}", esc(k)), hint);
            }
        }
        let ev = match payload {
            Some(p) => Ev::Fields(p),
            None => Ev::Unknown,
        };
        let mut item_ty = None;
        match obj.get("target").and_then(|t| t.as_str()) {
            None => self.err_hint("UI3005", format!("Action '{name}' is missing required parameter 'target'"), ap, json!({"missing": "target"})),
            Some(t) if !self.state.contains(t) => {
                let mut declared: Vec<&String> = self.set_states.iter().collect();
                declared.sort();
                self.err_hint("UI3006", format!("'{t}' is not declared in 'state'"), format!("{ap}/target"), json!({"declaredSets": declared}));
            }
            Some(t) if !self.set_states.contains(t) => {
                let mut declared: Vec<&String> = self.set_states.iter().collect();
                declared.sort();
                self.err_hint("UI3006", format!("'{name}' needs a set state, but '{t}' is not one"), format!("{ap}/target"), json!({"declaredSets": declared, "use": "list.* for array states, state.set for the rest"}));
            }
            Some(t) => {
                self.state_written.insert(t.to_string());
                if let Some(ItemTy::Scalar(it)) = self.state_items.get(t) {
                    item_ty = Some(*it);
                }
            }
        }
        if let Some(sep) = obj.get("separator").filter(|_| name == "set.replace") {
            if !sep.as_str().is_some_and(|x| !x.is_empty() && x.chars().count() <= 3) {
                self.err_hint("UI3006", "separator must be 1 to 3 characters of literal text", format!("{ap}/separator"), json!({"example": ","}));
            }
        }
        if name == "set.replace" {
            // the whole selection at once, as one text of items split at the separator (a table's `keys`)
            if let Some(v) = obj.get("value") {
                let vp = format!("{ap}/value");
                if !(is_binding(v) || is_expr(v) || v.is_string()) {
                    self.err_hint("UI3006", "set.replace takes text: {\"bind\": \"event.keys\"} or a string such as \"a,b\"", vp, json!({"example": {"action": "set.replace", "target": "picked", "value": {"bind": "event.keys"}}}));
                } else if is_binding(v) || is_expr(v) {
                    // an event's list (string[] / number[]) is taken as it is; text is split at the separator
                    self.allow_list = is_binding(v);
                    self.check_operand(v, &vp, ev, 0);
                    self.allow_list = false;
                }
            } else {
                self.err_hint("UI3005", "Action 'set.replace' is missing required parameter 'value'", ap, json!({"missing": "value"}));
            }
        } else if name != "set.clear" {
            match obj.get("value") {
                None => self.err_hint("UI3005", format!("Action '{name}' is missing required parameter 'value'"), ap, json!({"missing": "value"})),
                Some(v) => {
                    let vp = format!("{ap}/value");
                    let t = match v {
                        v if is_binding(v) || is_expr(v) => self.check_operand(v, &vp, ev, 0),
                        Value::String(_) => Ty::Str,
                        Value::Number(_) => Ty::Num,
                        Value::Bool(_) => Ty::Bool,
                        _ => {
                            self.err("UI3006", "A set value must be a string, number, {\"bind\": ...} or an expression", vp);
                            return;
                        }
                    };
                    if let Some(w) = item_ty {
                        if !w.fits(t) {
                            self.err_hint("UI3006", format!("This value is a {} but the set holds {}", t.name(), w.name()), vp, json!({"expected": w.name()}));
                        }
                    }
                }
            }
        }
    }

    /// `list.set` / `list.remove` say which item they mean with exactly one of `index` (a position) or `where` (an object of field values: the first item whose fields all equal them).
    fn check_item_address(&mut self, name: &str, obj: &Map<String, Value>, ap: &str, items: Option<&ItemTy>, ev: Ev) {
        match (obj.get("index").is_some(), obj.get("where")) {
            (false, None) => self.err_hint("UI3005", format!("Action '{name}' needs 'index' or 'where' to say which item"), ap, json!({"missing": "index or where", "example": {"where": {"id": {"bind": "event.id"}}}})),
            (true, Some(_)) => self.err_hint("UI3005", format!("Action '{name}' takes 'index' or 'where', not both"), format!("{ap}/where"), json!({})),
            (_, None) => {}
            (false, Some(w)) => {
                let wp = format!("{ap}/where");
                let Some(m) = w.as_object().filter(|m| !m.is_empty() && !is_binding(w) && !is_expr(w)) else {
                    self.err_hint("UI3005", "'where' must be an object with one entry per field to match", wp, json!({"example": {"id": {"bind": "event.id"}}}));
                    return;
                };
                let Some(ItemTy::Object(fields)) = items else {
                    if items.is_some() {
                        self.err("UI3005", "'where' needs items that are objects; for plain values use 'index'", wp);
                    }
                    return;
                };
                for (k, v) in m {
                    let kp = format!("{wp}/{}", esc(k));
                    let Some(want) = fields.get(k).copied() else {
                        let mut hint = json!({"allowed": fields.keys().collect::<Vec<_>>()});
                        if let Some(sug) = closest(k, fields.keys().map(|k| k.as_str())) {
                            hint["didYouMean"] = json!(sug);
                        }
                        self.err_hint("UI3018", format!("Items have no field '{k}'"), kp, hint);
                        continue;
                    };
                    let t = match v {
                        v if is_binding(v) || is_expr(v) => self.check_operand(v, &kp, ev, 0),
                        Value::String(_) => Ty::Str,
                        Value::Number(_) => Ty::Num,
                        Value::Bool(_) => Ty::Bool,
                        _ => {
                            self.err("UI3006", "A 'where' value must be a string, number, boolean, {\"bind\": ...} or an expression", kp);
                            continue;
                        }
                    };
                    if !want.fits(t) {
                        self.err_hint("UI3006", format!("Field '{k}' is a {} but this value is a {}", want.name(), t.name()), kp, json!({"expected": want.name()}));
                    }
                }
            }
        }
    }

    /// The value of `list.append` (a plain value, or an object with every field of an object item) or of `list.set` (one field's value).
    fn check_list_value(&mut self, v: &Value, vp: &str, items: Option<&ItemTy>, ev: Ev, want: Option<Ty>) {
        let operand = |s: &mut Self, v: &Value, p: &str, want: Option<Ty>| {
            let t = match v {
                v if is_binding(v) || is_expr(v) => s.check_operand(v, p, ev, 0),
                Value::String(_) => Ty::Str,
                Value::Number(_) => Ty::Num,
                Value::Bool(_) => Ty::Bool,
                _ => {
                    s.err("UI3006", "A value must be a string, number, boolean, {\"bind\": ...} or an expression", p);
                    return;
                }
            };
            if let Some(w) = want {
                if !w.fits(t) {
                    s.err_hint("UI3006", format!("This value is a {} but a {} is needed", t.name(), w.name()), p, json!({"expected": w.name()}));
                }
            }
        };
        match items {
            Some(ItemTy::Object(fields)) => {
                let Some(o) = v.as_object().filter(|_| !is_binding(v) && !is_expr(v)) else {
                    self.err_hint("UI3006", "Items are objects: 'value' must be an object with one entry per field", vp, json!({"fields": fields.keys().collect::<Vec<_>>()}));
                    return;
                };
                let nested = self.cur_item_shape.clone();
                for (k, t) in fields {
                    let fp = format!("{vp}/{}", esc(k));
                    match (o.get(k), nested.as_ref().map(|n| &n["fields"][k.as_str()]).filter(|s| s.is_object())) {
                        (None, _) => self.err_hint("UI3006", format!("'value' is missing field '{k}'"), vp, json!({"fields": fields.keys().collect::<Vec<_>>()})),
                        // a nested list or object: a literal is checked against its shape; a binding must reach the same kind
                        (Some(fv), Some(sh)) if is_binding(fv) => {
                            self.allow_list = true;
                            self.check_operand(fv, &fp, ev, 0);
                            self.allow_list = false;
                            let got = fv["bind"].as_str().and_then(|b| self.binding_shape(b));
                            if got.as_ref().is_some_and(|g| g != sh) {
                                self.err_hint("UI3006", format!("'{k}' needs {}, this binding is a different shape", shape_kind(sh)), fp, json!({"expected": sh}));
                            }
                        }
                        (Some(fv), Some(sh)) => {
                            let mut probs = vec![];
                            shape_problems(sh, fv, &fp, &mut probs);
                            for (at, m) in probs {
                                self.err_hint("UI3006", format!("'{k}' {m}"), at, json!({"expected": sh}));
                            }
                        }
                        (Some(fv), None) => operand(self, fv, &fp, Some(*t)),
                    }
                }
                for k in o.keys() {
                    if !fields.contains_key(k) {
                        let mut hint = json!({"allowed": fields.keys().collect::<Vec<_>>()});
                        if let Some(sug) = closest(k, fields.keys().map(|x| x.as_str())) {
                            hint["didYouMean"] = json!(sug);
                        }
                        self.err_hint("UI3018", format!("Items have no field '{k}'"), format!("{vp}/{}", esc(k)), hint);
                    }
                }
            }
            Some(ItemTy::Scalar(t)) => operand(self, v, vp, Some(*t)),
            None => operand(self, v, vp, want),
        }
    }

    /// A resource is one https GET whose JSON answer lands in a declared state. It needs no code: the runtime fetches,
    /// reads `path`, converts to the state's type, and drives the optional `loading` and `error` states.
    fn check_resource(&mut self, name: &str, decl: &Value) {
        let owner = self.owner;
        let rp = format!("/{}/{}", if self.owner == "Mutation" { "mutations" } else { "resources" }, esc(name));
        let Some(obj) = decl.as_object() else {
            self.err("UI3014", format!("{owner} '{name}' must be an object"), rp);
            return;
        };
        let mutation = self.owner == "Mutation";
        self.check_fields(obj, &rp, if mutation { &["method", "url", "body", "into", "path", "fields", "loading", "error", "then"] } else { &["url", "into", "path", "fields", "loading", "error", "auto", "mergeBy", "keep", "build"] });
        match obj.get("url").and_then(|u| u.as_str()) {
            None => self.err_hint("UI3014", format!("{owner} '{name}' needs a 'url' (string)"), format!("{rp}/url"), json!({"fix": "\"url\": \"https://...\""})),
            Some(u) if !u.starts_with("https://") && !same_site(u) => self.err_hint("UI4004", format!("{owner} '{name}' url must start with https:// (another server) or / (this site, like /api/users)"), format!("{rp}/url"), json!({"allowedSchemes": ["https:", "/same-site"]})),
            Some(u) => {
                self.check_host(&format!("resource '{name}'"), u, &format!("{rp}/url"));
                self.check_url_template(name, u, &format!("{rp}/url"));
            }
        }
        if let Some(p) = obj.get("path") {
            if !p.is_string() {
                self.err("UI3014", format!("{owner} '{name}' path must be a string like \"user.name\" or \"items.0.title\""), format!("{rp}/path"));
            }
        }
        if let Some(m) = obj.get("mergeBy") {
            // rows the user adds, changes or removes while the answer loads are kept: the answer is merged by this key
            let into = obj.get("into").and_then(|i| i.as_str());
            match (m.as_str(), into) {
                (None, _) => self.err_hint("UI3014", format!("{owner} '{name}' mergeBy must be the name of the rows' key field"), format!("{rp}/mergeBy"), json!({"example": "id"})),
                (Some(_), None) => self.err_hint("UI3014", format!("{owner} '{name}': mergeBy goes with 'into' (one list of rows)"), format!("{rp}/mergeBy"), json!({"fix": "\"into\": \"rows\", \"mergeBy\": \"id\""})),
                (Some(key), Some(t)) => match self.state_items.get(t).cloned() {
                    Some(ItemTy::Object(f)) if f.contains_key(key) => {}
                    Some(ItemTy::Object(f)) => {
                        let mut hint = json!({"fields": f.keys().collect::<Vec<_>>()});
                        if let Some(sug) = closest(key, f.keys().map(|k| k.as_str())) {
                            hint["didYouMean"] = json!(sug);
                        }
                        self.err_hint("UI3014", format!("{owner} '{name}' mergeBy '{key}' is not a field of the rows of '{t}'"), format!("{rp}/mergeBy"), hint);
                    }
                    _ if self.state_types.contains_key(t) => self.err_hint("UI3014", format!("{owner} '{name}': mergeBy needs '{t}' to be a list of rows (items with fields)"), format!("{rp}/mergeBy"), json!({"note": "a list of plain values or a single value is simply replaced"})),
                    _ => {}
                },
            }
        }
        // how long an answer stays fresh in the page's cache: "30s", "5m", "1h" (default "0s": shown at once from the cache
        // when the page opens again, and fetched again behind it)
        if let Some(k) = obj.get("keep") {
            if !k.as_str().is_some_and(keep_ok) {
                self.err_hint("UI3014", format!("{owner} '{name}' keep must be a time like \"30s\", \"5m\" or \"1h\" (at most 24h)"), format!("{rp}/keep"), json!({"example": "60s"}));
            }
        }
        if let Some(a) = obj.get("auto") {
            if !a.is_boolean() {
                self.err("UI3014", format!("{owner} '{name}' auto must be true or false"), format!("{rp}/auto"));
            }
        }
        // the answer is fetched by `agui build` and written in the page: the page that is open asks for nothing
        if let Some(b) = obj.get("build").filter(|_| !mutation) {
            if !b.is_boolean() {
                self.err("UI3014", format!("{owner} '{name}' build must be true or false"), format!("{rp}/build"));
            } else if b == &json!(true) && obj.get("auto") == Some(&json!(false)) {
                self.err_hint("UI3014", format!("{owner} '{name}' has \"build\": true (fetched when the site is built) and \"auto\": false (fetched only on resource.refetch): use one"), format!("{rp}/build"), json!({"fix": "leave out auto"}));
            }
        }
        // one target (`into` + optional `path`) or several (`fields`: state -> path in the same answer)
        match (obj.contains_key("into"), obj.get("fields")) {
            (true, Some(_)) => self.err_hint("UI3014", format!("{owner} '{name}' has both 'into' and 'fields': use one"), format!("{rp}/fields"), json!({"fix": "'into' (+ 'path') for one value, 'fields' for several"})),
            (false, None) if !mutation => self.err_hint("UI3014", format!("{owner} '{name}' needs 'into' (one state) or 'fields' (several): the states that receive the data"), format!("{rp}/into"), json!({"example": ["\"into\": \"city\"", "\"fields\": {\"city\": \"city\", \"temp\": \"main.tempC\"}"]})),
            _ => {}
        }
        if let Some(f) = obj.get("fields") {
            match f.as_object() {
                Some(m) if !m.is_empty() => {
                    if obj.contains_key("path") {
                        self.err("UI3014", format!("{owner} '{name}': 'path' goes with 'into'; with 'fields' each state has its own path"), format!("{rp}/path"));
                    }
                    for (st, path) in m {
                        let fp = format!("{rp}/fields/{}", esc(st));
                        if !path.is_string() {
                            self.err("UI3014", format!("{owner} '{name}': the path for '{st}' must be a string like \"main.tempC\" (empty for the whole answer)"), fp.clone());
                        }
                        self.check_resource_target(name, "fields", st, &fp);
                    }
                }
                _ => self.err("UI3014", format!("{owner} '{name}' fields must be an object of state -> path"), format!("{rp}/fields")),
            }
        }
        // (field, required, state type it must have; None = scalar of any type)
        for (field, required, ty) in [("into", false, None), ("loading", false, Some("boolean")), ("error", false, Some("string"))] {
            let Some(v) = obj.get(field) else {
                if required {
                    self.err("UI3014", format!("{owner} '{name}' needs '{field}': the state that receives the data"), format!("{rp}/{field}"));
                }
                continue;
            };
            let Some(target) = v.as_str() else {
                self.err("UI3014", format!("{owner} '{name}' {field} must be the name of a declared state"), format!("{rp}/{field}"));
                continue;
            };
            match self.state_types.get(target).cloned() {
                None => {
                    let mut declared: Vec<&String> = self.state.iter().collect();
                    declared.sort();
                    let mut hint = json!({"declared": declared});
                    if let Some(sug) = closest(target, self.state.iter().map(|x| x.as_str())) {
                        hint["didYouMean"] = json!(sug);
                    }
                    self.err_hint("UI3015", format!("{owner} '{name}' {field} names state '{target}', which is not declared"), format!("{rp}/{field}"), hint);
                }
                Some(_) if field == "into" && self.set_states.contains(target) => {
                    self.err_hint("UI3015", format!("{owner} '{name}' cannot fill the set '{target}'"), format!("{rp}/{field}"), json!({"use": "an array state, then set.add for what the user picks"}));
                }
                Some(t) => {
                    if let Some(want) = ty {
                        if t != want {
                            self.err_hint("UI3015", format!("{owner} '{name}' {field} must be a {want} state, but '{target}' is a {t}"), format!("{rp}/{field}"), json!({"expected": want}));
                        }
                    }
                    self.state_written.insert(target.to_string());
                }
            }
        }
    }

    /// A mutation is one https POST, PUT, PATCH or DELETE that a user event starts. It sends the current values of some states as a JSON
    /// body, and its answer is stored like a resource's. `then` lists what runs after a success.
    fn check_mutation(&mut self, name: &str, decl: &Value) {
        self.owner = "Mutation";
        self.check_resource(name, decl);
        self.owner = "Resource";
        let Some(obj) = decl.as_object() else { return };
        let mp = format!("/mutations/{}", esc(name));
        match obj.get("method").and_then(|m| m.as_str()) {
            Some(m) if ["POST", "PUT", "PATCH", "DELETE"].contains(&m) => {}
            other => {
                let mut hint = json!({"allowed": ["POST", "PUT", "PATCH", "DELETE"], "note": "a GET is a resource"});
                if let Some(s) = other.and_then(|o| closest(o, ["POST", "PUT", "PATCH", "DELETE"].into_iter())) {
                    hint["didYouMean"] = json!(s);
                }
                self.err_hint("UI3030", format!("Mutation '{name}' needs a method: POST, PUT, PATCH or DELETE"), format!("{mp}/method"), hint);
            }
        }
        if let Some(b) = obj.get("body") {
            match b.as_object() {
                None => self.err_hint("UI3031", format!("Mutation '{name}' body must be an object of JSON key to state name"), format!("{mp}/body"), json!({"example": {"email": "email", "source": {"literal": "web"}}})),
                Some(m) => {
                    for (k, v) in m {
                        let bp = format!("{mp}/body/{}", esc(k));
                        match v {
                            Value::String(st) => match self.state_types.get(st.as_str()).cloned() {
                                Some(_) => {
                                    self.state_read.insert(st.clone());
                                }
                                None => {
                                    let mut declared: Vec<&String> = self.state.iter().collect();
                                    declared.sort();
                                    let mut hint = json!({"declared": declared});
                                    if let Some(sug) = closest(st, self.state.iter().map(|x| x.as_str())) {
                                        hint["didYouMean"] = json!(sug);
                                    }
                                    self.err_hint("UI3031", format!("Mutation '{name}' body '{k}' names state '{st}', which is not declared"), bp, hint);
                                }
                            },
                            Value::Object(o) if o.len() == 1 && o.contains_key("literal") && !matches!(o["literal"], Value::Null) => {}
                            _ => self.err_hint("UI3031", format!("Mutation '{name}' body '{k}' must be a state name or {{\"literal\": value}}"), bp, json!({"example": {"email": "email", "source": {"literal": "web"}}})),
                        }
                    }
                }
            }
        }
        if let Some(t) = obj.get("then") {
            match t.as_array() {
                None => self.err("UI3032", format!("Mutation '{name}' then must be a list of actions"), format!("{mp}/then")),
                Some(list) => {
                    for (i, a) in list.iter().enumerate() {
                        let ap = format!("{mp}/then/{i}");
                        let an = a.get("action").and_then(|x| x.as_str()).unwrap_or("");
                        if an == "mutation.run" {
                            self.err_hint("UI3032", format!("Mutation '{name}' then cannot start another mutation (no chains)"), format!("{ap}/action"), json!({"fix": "start the second one from its own button, or after a refetch"}));
                        } else {
                            self.check_action(a, &ap, Some(&[]));
                        }
                    }
                }
            }
        }
    }

    /// A resource target state must be declared; it counts as written.
    /// `{state}` placeholders in a resource url (spec 1.5): the value of that state, percent-encoded, at the time of the request.
    /// Allowed in the path, query and fragment only (the host stays fixed, so a document cannot be steered to another server by state).
    fn check_url_template(&mut self, name: &str, url: &str, ptr: &str) {
        let owner = self.owner;
        // https://host/path: the host may not hold a placeholder; /path (this site) has no host
        let rest = url.strip_prefix("https://").unwrap_or(url);
        let host_end = if url.starts_with("https://") { rest.find(['/', '?', '#']).unwrap_or(rest.len()) } else { 0 };
        let example = json!({"example": "https://api.example.com/search?q={query}"});
        if rest[..host_end].contains(['{', '}']) {
            self.err_hint("UI3019", format!("{owner} '{name}' url: placeholders cannot be in the host, only after it"), ptr, example.clone());
            return;
        }
        let mut chars = rest.char_indices().peekable();
        while let Some((i, c)) = chars.next() {
            match c {
                '}' => self.err_hint("UI3019", format!("{owner} '{name}' url has a '}}' without a '{{'"), ptr, example.clone()),
                '{' => {
                    let Some(len) = rest[i + 1..].find('}') else {
                        self.err_hint("UI3019", format!("{owner} '{name}' url has a '{{' that is never closed"), ptr, example.clone());
                        return;
                    };
                    let state = &rest[i + 1..i + 1 + len];
                    for _ in 0..len + 1 {
                        chars.next();
                    }
                    if !is_ident(state) {
                        self.err_hint("UI3019", format!("{owner} '{name}' url: '{{{state}}}' is not a state name"), ptr, example.clone());
                    } else if let Some(ty) = self.state_types.get(state).cloned() {
                        if ty == "array" {
                            self.err("UI3019", format!("{owner} '{name}' url: '{state}' is an array state, a placeholder needs a string, number or boolean"), ptr);
                        } else {
                            self.state_read.insert(state.to_string());
                            self.url_uses.push((name.to_string(), state.to_string(), ptr.to_string()));
                        }
                    } else {
                        let mut declared: Vec<&String> = self.state.iter().collect();
                        declared.sort();
                        let mut hint = json!({"declared": declared});
                        if let Some(sug) = closest(state, self.state.iter().map(|x| x.as_str())) {
                            hint["didYouMean"] = json!(sug);
                        }
                        self.err_hint("UI3015", format!("{owner} '{name}' url names state '{state}', which is not declared"), ptr, hint);
                    }
                }
                _ => {}
            }
        }
    }

    fn check_resource_target(&mut self, name: &str, field: &str, target: &str, ptr: &str) {
        let owner = self.owner;
        if self.state_types.contains_key(target) {
            self.state_written.insert(target.to_string());
            if self.set_states.contains(target) {
                self.err_hint("UI3015", format!("{owner} '{name}' cannot fill the set '{target}'"), ptr, json!({"use": "an array state, then set.add for what the user picks"}));
            }
            return;
        }
        let mut declared: Vec<&String> = self.state.iter().collect();
        declared.sort();
        let mut hint = json!({"declared": declared});
        if let Some(sug) = closest(target, self.state.iter().map(|x| x.as_str())) {
            hint["didYouMean"] = json!(sug);
        }
        self.err_hint("UI3015", format!("{owner} '{name}' {field} names state '{target}', which is not declared"), ptr, hint);
    }

    /// `events`: the events this node can emit and the payload fields each carries.
    fn check_on(&mut self, obj: &Map<String, Value>, ptr: &str, events: Vec<(String, Vec<String>)>) -> BTreeMap<String, Value> {
        let mut out = BTreeMap::new();
        let Some(on) = obj.get("on") else { return out };
        let Some(m) = on.as_object() else {
            self.err("UI1012", "'on' must be an object of event -> actions", format!("{ptr}/on"));
            return out;
        };
        let names: Vec<&str> = events.iter().map(|e| e.0.as_str()).collect();
        for (ev, actions) in m {
            let ep = format!("{ptr}/on/{}", esc(ev));
            let payload: Option<Vec<String>> = match events.iter().find(|e| &e.0 == ev) {
                Some(e) => Some(e.1.clone()),
                None => {
                    let mut hint = json!({"allowed": names});
                    if let Some(s) = closest(ev, names.iter().copied()) {
                        hint["didYouMean"] = json!(s);
                    }
                    self.err_hint("UI2008", format!("Event '{ev}' is not defined here"), ep.clone(), hint);
                    None
                }
            };
            self.ev_types = self.ev_types_by_event.get(ev).cloned().unwrap_or_default();
            match actions.as_array() {
                None => self.err("UI3002", "Event handlers must be an array of {\"action\": ...}", ep.clone()),
                Some(list) => {
                    for (i, a) in list.iter().enumerate() {
                        self.check_action(a, &format!("{ep}/{i}"), payload.as_deref());
                    }
                }
            }
            out.insert(ev.clone(), actions.clone());
        }
        self.ev_types.clear();
        out
    }

    fn check_action(&mut self, a: &Value, ap: &str, payload: Option<&[String]>) {
        let Some(obj) = a.as_object() else {
            self.err_hint("UI3002", "Each handler must be an object with a string 'action'", ap, json!({"allowed": ACTIONS}));
            return;
        };
        let Some(name) = obj.get("action").and_then(|x| x.as_str()) else {
            self.err_hint("UI3002", "Each handler needs a string 'action'", ap, json!({"allowed": ACTIONS}));
            return;
        };
        if self.has_host_policy() {
            for (k, v) in obj.iter().filter(|(k, _)| !["action", "target", "to"].contains(&k.as_str())) {
                self.action_values.push((k.clone(), v.clone(), format!("{ap}/{}", esc(k))));
            }
        }
        if LIST_ACTIONS.iter().any(|a| a.0 == name) {
            self.check_list_action(name, obj, ap, payload);
            return;
        }
        if SET_ACTIONS.iter().any(|a| a.0 == name) {
            self.check_set_action(name, obj, ap, payload);
            return;
        }
        let Some(def) = ACTION_DEFS.iter().find(|d| d.name == name) else {
            let mut hint = json!({"allowed": ACTIONS});
            if let Some(s) = closest(name, ACTIONS.iter().copied()) {
                hint["didYouMean"] = json!(s);
            }
            self.err_hint("UI3002", format!("Action '{name}' is not allowlisted"), format!("{ap}/action"), hint);
            return;
        };
        let allowed: Vec<&str> = def.params.iter().map(|p| p.0).collect();
        self.value_ty = Ty::Any;
        for (k, v) in obj {
            if k == "action" {
                continue;
            }
            match def.params.iter().find(|p| p.0 == k) {
                None => {
                    let mut hint = json!({"allowed": allowed});
                    if let Some(s) = closest(k, allowed.iter().copied()) {
                        hint["didYouMean"] = json!(s);
                    }
                    self.err_hint("UI3005", format!("Action '{name}' has no parameter '{k}'"), format!("{ap}/{}", esc(k)), hint);
                }
                Some((_, kind, _)) => self.check_param(name, k, *kind, v, &format!("{ap}/{}", esc(k)), payload),
            }
        }
        for (pname, _, required) in def.params {
            if *required && !obj.contains_key(*pname) {
                self.err_hint("UI3005", format!("Action '{name}' is missing required parameter '{pname}'"), ap, json!({"missing": pname, "parameters": allowed}));
            }
        }
        // cross-parameter checks against the declared state type
        if let Some(target) = obj.get("target").and_then(|t| t.as_str()) {
            self.state_written.insert(target.split('.').next().unwrap_or(target).to_string());
            let field_ty = target.split_once('.').and_then(|(h, rest)| {
                let segs: Vec<&str> = rest.split('.').collect();
                self.shapes.get(h).and_then(|sh| resolve_shape(sh, &segs).ok()).map(|n| shape_kind(n).to_string())
            });
            if target.contains('.') && field_ty.as_deref().is_some_and(|k| k == "array" || k == "object") {
                // a nested list or object is changed through its own fields; a list that changes belongs in its own array state
                self.err_hint("UI3006", format!("'{target}' is a nested {}: it cannot be changed in one step", if field_ty.as_deref() == Some("array") { "list" } else { "object" }),
                    format!("{ap}/target"), json!({"use": ["state.set on one of its text, number or yes/no fields (\"target\": \"a.b.c\")", "a list the user changes: keep it in its own array state and use list.append / list.set / list.remove"]}));
                return;
            }
            if let Some(ty) = field_ty.or_else(|| self.state_types.get(target).cloned()) {
                let from_event_object = name == "state.set"
                    && obj.get("value").and_then(|v| v.get("bind")).and_then(|b| b.as_str()).and_then(|b| b.strip_prefix("event.")).is_some_and(|f| self.ev_types.get(f).is_some_and(|t| t == "object"));
                if from_event_object && ty != "object" {
                    self.err_hint("UI3006", format!("This event value is an object, but '{target}' is a {ty}: read one field, event.<name>.<field>"), format!("{ap}/value"), json!({}));
                    return;
                }
                if ty == "object" && from_event_object {
                    // the whole object from an event's object: every field of the state must come with the same type
                    let f = obj["value"]["bind"].as_str().unwrap().strip_prefix("event.").unwrap().to_string();
                    for (name_f, t) in self.object_fields.get(target).cloned().unwrap_or_default() {
                        match self.ev_types.get(&format!("{f}.{name_f}")) {
                            Some(et) if et == &t => {}
                            Some(et) => self.err_hint("UI3006", format!("event.{f}.{name_f} is a {et} but {target}.{name_f} is a {t}"), format!("{ap}/value"), json!({"expected": t})),
                            None => self.err_hint("UI3006", format!("event.{f} has no field '{name_f}', which '{target}' needs"), format!("{ap}/value"), json!({"eventFields": self.ev_types.keys().filter_map(|k| k.strip_prefix(&format!("{f}."))).collect::<Vec<_>>()})),
                        }
                    }
                    return;
                }
                if ty == "object" && name.starts_with("state.") {
                    self.err_hint("UI3006", format!("'{target}' is an object state: change one field, for example \"target\": \"{target}.<field>\""), format!("{ap}/target"), json!({"fields": self.object_fields.get(target).map(|f| f.iter().map(|(n, _)| n.clone()).collect::<Vec<_>>()).unwrap_or_default()}));
                    return;
                }
                if ty == "array" && name.starts_with("state.") {
                    if self.set_states.contains(target) {
                        self.err_hint("UI3006", format!("'{target}' is a set state: use set.add, set.remove, set.toggle or set.clear"), format!("{ap}/target"), json!({"allowed": ["set.add", "set.remove", "set.toggle", "set.clear"]}));
                    } else {
                        self.err_hint("UI3006", format!("'{target}' is an array state: use list.append, list.remove, list.set or list.clear"), format!("{ap}/target"), json!({"allowed": ["list.append", "list.remove", "list.set", "list.clear"]}));
                    }
                    return;
                }
                match name {
                    "state.set" => {
                        if let Some(v) = obj.get("value") {
                            if is_binding(v) || is_expr(v) {
                                if !Ty::from_decl(&ty).fits(self.value_ty) {
                                    self.err_hint("UI3006", format!("state.set value produces a {} but state '{target}' is {ty}", self.value_ty.name()), format!("{ap}/value"), json!({"expected": ty}));
                                }
                            } else if !json_type_ok(&ty, v) {
                                self.err_hint("UI3006", format!("state.set value must be a {ty} to match state '{target}'"), format!("{ap}/value"), json!({"expected": ty}));
                            }
                        }
                    }
                    "state.update" => {
                        let op = obj.get("op").and_then(|o| o.as_str());
                        let want = match op {
                            Some("inc") | Some("dec") => Some("number"),
                            Some("toggle") => Some("boolean"),
                            _ => None,
                        };
                        if let Some(w) = want {
                            if ty != w {
                                self.err_hint("UI3006", format!("Operation '{}' needs a {w} state, but '{target}' is {ty}", op.unwrap()), format!("{ap}/op"), json!({"expected": w}));
                            }
                        }
                    }
                    _ => {}
                }
            }
        }
    }

    fn check_param(&mut self, action: &str, pname: &str, kind: P, v: &Value, pp: &str, payload: Option<&[String]>) {
        match kind {
            P::Target => match v.as_str() {
                Some(t) if self.state.contains(t) => {}
                // user.name, site.owner.name: a field of an object state, through nested objects
                Some(t) if t.split_once('.').is_some_and(|(h, _)| self.shapes.get(h).is_some_and(|s| shape_kind(s) == "object")) => {
                    let segs: Vec<&str> = t.split('.').collect();
                    if let Err((i, avail)) = resolve_shape(&self.shapes[segs[0]], &segs[1..]) {
                        let base = segs[..=i].join(".");
                        let mut hint = json!({"fields": avail});
                        if let Some(s) = closest(segs[i + 1], avail.iter().map(|x| x.as_str())) {
                            hint["didYouMean"] = json!(format!("{base}.{s}"));
                        }
                        if avail.is_empty() {
                            self.err_hint("UI3006", format!("'{base}' is not an object: it has no field '{}'", segs[i + 1]), pp, json!({}));
                        } else {
                            self.err_hint("UI3006", format!("State '{base}' has no field '{}'", segs[i + 1]), pp, hint);
                        }
                    }
                }
                Some(t) => {
                    let mut sorted: Vec<&String> = self.state.iter().collect();
                    sorted.sort();
                    let mut hint = json!({"declared": sorted});
                    if let Some(s) = closest(t, self.state.iter().map(|s| s.as_str())) {
                        hint["didYouMean"] = json!(s);
                    }
                    self.err_hint("UI3006", format!("'{t}' is not declared in 'state'"), pp, hint);
                }
                None => self.err("UI3006", format!("'{pname}' must be the name of a declared state"), pp),
            },
            P::Value => {
                if is_binding(v) || is_expr(v) {
                    let ev = match payload {
                        Some(p) => Ev::Fields(p),
                        None => Ev::Unknown,
                    };
                    // state.set may take a whole object from an event (checked field by field against the target)
                    let event_object = action == "state.set" && v.get("bind").and_then(|b| b.as_str()).and_then(|b| b.strip_prefix("event.")).is_some_and(|f| self.ev_types.get(f).is_some_and(|t| t == "object"));
                    self.allow_list = event_object;
                    self.value_ty = self.check_operand(v, pp, ev, 0);
                    self.allow_list = false;
                } else if v.is_object() || v.is_array() || v.is_null() {
                    self.err("UI3006", format!("'{pname}' must be a string, number, boolean or a {{\"bind\": ...}}"), pp);
                }
            }
            P::Op => match v.as_str() {
                Some(o) if UPDATE_OPS.contains(&o) => {}
                other => {
                    let mut hint = json!({"allowed": UPDATE_OPS});
                    if let Some(s) = other.and_then(|o| closest(o, UPDATE_OPS.iter().copied())) {
                        hint["didYouMean"] = json!(s);
                    }
                    self.err_hint("UI3006", format!("'{pname}' of {action} must be one of the allowed operations"), pp, hint);
                }
            },
            P::Number => {
                if !v.is_number() {
                    self.err("UI3006", format!("'{pname}' must be a number"), pp);
                }
            }
            P::Url => match v.as_str() {
                Some(s) if url_ok(s) => self.check_host(pname, s, pp),
                Some(_) => self.err_hint("UI4004", format!("URL in '{pname}' is not allowed"), pp, json!({"allowedSchemes": ["https:", "mailto:", "tel:", "/relative", "#anchor"]})),
                None => self.err("UI3006", format!("'{pname}' must be a URL string"), pp),
            },
            P::Mutation => match v.as_str() {
                Some(r) if self.mutations.contains(r) => {}
                Some(r) => {
                    let mut declared: Vec<&String> = self.mutations.iter().collect();
                    declared.sort();
                    self.err_hint("UI3006", format!("Mutation '{r}' is not declared in 'mutations'"), pp, json!({"declared": declared}));
                }
                None => self.err("UI3006", format!("'{pname}' must be the name of a declared mutation"), pp),
            },
            P::Resource => match v.as_str() {
                Some(r) if self.resources.contains(r) => {}
                Some(r) => {
                    let mut declared: Vec<&String> = self.resources.iter().collect();
                    declared.sort();
                    self.err_hint("UI3006", format!("Resource '{r}' is not declared in 'resources'"), pp, json!({"declared": declared}));
                }
                None => self.err("UI3006", format!("'{pname}' must be the name of a declared resource"), pp),
            },
        }
    }

    fn check_children_rule(&mut self, comp: &Component, name: &str, obj: &Map<String, Value>, ptr: &str) {
        let Some(Value::Array(items)) = obj.get("children") else { return };
        if items.is_empty() {
            return;
        }
        match &comp.children.allow {
            Allow::Kind(k) if k == "none" => {
                self.err_hint("UI2007", format!("{name} does not accept children"), format!("{ptr}/children"), json!({"allow": "none"}));
            }
            Allow::Names(names) => {
                for (i, ch) in items.iter().enumerate() {
                    if ch.get("kind").and_then(|k| k.as_str()) == Some("component") {
                        if let Some(cn) = ch.get("name").and_then(|n| n.as_str()) {
                            if !names.iter().any(|n| n == cn) {
                                self.err_hint(
                                    "UI2007",
                                    format!("{name} does not accept child component '{cn}'"),
                                    format!("{ptr}/children/{i}"),
                                    json!({"allow": names}),
                                );
                            }
                        }
                    }
                }
            }
            _ => {}
        }
    }
}

const MAX_COMPOSITE_DEPTH: usize = 16;

/// The tree a composite's template stands for at one use: `{"bind":"props.x"}` becomes the value the instance gave x (or x's default),
/// `{"action":"emit","event":"e"}` becomes the actions the instance gave to e, and the instance's `key` and `visible` go to the root.
/// `slot` nodes stay: the walk fills them from the instance, so errors in the children keep their own pointers.
fn expand_template(template: &Value, comp: &Component, inst: &Map<String, Value>) -> Value {
    fn go(v: &Value, comp: &Component, props: Option<&Map<String, Value>>, on: Option<&Map<String, Value>>) -> Value {
        match v {
            Value::Object(m) => {
                if m.len() == 1 {
                    if let Some(name) = m.get("bind").and_then(|b| b.as_str()).and_then(|b| b.strip_prefix("props.")) {
                        return props.and_then(|p| p.get(name)).cloned().or_else(|| comp.props.get(name).and_then(|s| s.default.clone())).unwrap_or(Value::Null);
                    }
                }
                Value::Object(m.iter().map(|(k, x)| (k.clone(), go(x, comp, props, on))).collect())
            }
            Value::Array(a) => {
                let mut out = vec![];
                for x in a {
                    let emit = (x.get("action").and_then(|a| a.as_str()) == Some("emit")).then(|| x.get("event").and_then(|e| e.as_str())).flatten();
                    match emit {
                        Some(ev) => {
                            if let Some(Value::Array(handlers)) = on.and_then(|o| o.get(ev)) {
                                out.extend(handlers.iter().cloned());
                            }
                        }
                        None => out.push(go(x, comp, props, on)),
                    }
                }
                Value::Array(out)
            }
            _ => v.clone(),
        }
    }
    // an event nobody handled leaves an empty list: drop it
    fn prune(v: &mut Value) {
        match v {
            Value::Object(m) => {
                if let Some(Value::Object(on)) = m.get_mut("on") {
                    on.retain(|_, a| !matches!(a, Value::Array(l) if l.is_empty()));
                }
                if matches!(m.get("on"), Some(Value::Object(o)) if o.is_empty()) {
                    m.remove("on");
                }
                m.values_mut().for_each(prune);
            }
            Value::Array(a) => a.iter_mut().for_each(prune),
            _ => {}
        }
    }
    let mut out = go(template, comp, inst.get("props").and_then(|p| p.as_object()), inst.get("on").and_then(|o| o.as_object()));
    prune(&mut out);
    if let Value::Object(root) = &mut out {
        if let Some(k) = inst.get("key") {
            root.insert("key".into(), k.clone());
        }
        if let Some(vis) = inst.get("visible") {
            let merged = match root.remove("visible") {
                Some(own) => json!({"fn": "and", "args": [vis, own]}),
                None => vis.clone(),
            };
            root.insert("visible".into(), merged);
        }
    }
    out
}

/// A resource's `keep`: a whole number and s, m or h, at most a day.
fn keep_ok(s: &str) -> bool {
    let (n, unit) = s.split_at(s.len().saturating_sub(1));
    let secs = match unit {
        "s" => 1,
        "m" => 60,
        "h" => 3600,
        _ => return false,
    };
    !n.is_empty() && n.len() <= 6 && n.bytes().all(|b| b.is_ascii_digit()) && n.parse::<u64>().is_ok_and(|v| v * secs <= 86_400)
}

/// `//host` and `/\host` are another server written without https, and a browser drops tabs and line breaks from an address: none of them pass.
fn url_ok(s: &str) -> bool {
    let site = s.starts_with('/') && !s[1..].starts_with(['/', '\\']);
    (s.starts_with("https://") || s.starts_with("mailto:") || s.starts_with("tel:") || site || s.starts_with('#')) && !s.chars().any(|c| c.is_ascii_control())
}

fn is_address_name(name: &str) -> bool {
    let n = name.to_ascii_lowercase();
    !n.ends_with("alt") && ADDRESS_NAMES.iter().any(|a| n.contains(a))
}

/// The server an address leads to, read the way a browser reads it, or None for an address of this site, `#x`, `mailto:` and other schemes
/// without a server. A browser ignores tabs and line breaks, takes `\` for `/`, and does not mind how many slashes follow `https:`.
fn outside_host(url: &str) -> Option<String> {
    let clean: String = url.trim_matches(|c: char| c <= ' ').chars().filter(|c| !matches!(c, '\t' | '\n' | '\r')).map(|c| if c == '\\' { '/' } else { c }).collect();
    let rest = match clean.split_once(':') {
        Some((scheme, rest)) if ["https", "http", "wss", "ws", "ftp"].iter().any(|s| scheme.eq_ignore_ascii_case(s)) => rest,
        _ if clean.starts_with("//") => &clean[..],
        _ => return None,
    };
    let rest = rest.trim_start_matches('/');
    let authority = &rest[..rest.find(['/', '?', '#']).unwrap_or(rest.len())];
    // user:pass@host:port, the host is what is after the last '@' and before the port
    let host_port = authority.rsplit('@').next().unwrap_or(authority);
    let host = without_port(host_port).to_ascii_lowercase();
    // good.example. is the same server as good.example
    let host = host.strip_suffix('.').map(String::from).unwrap_or(host);
    // no browser opens a host with a space in it: this is a sentence ("HTTP: the basics", "// TODO: fix")
    (!host.contains(' ')).then_some(host)
}

/// An address a browser would run as a script. It drops spaces and control characters at the start, and tabs and line breaks anywhere.
fn is_script(s: &str) -> bool {
    let clean: String = s.trim_start_matches(|c: char| c <= ' ').chars().filter(|c| !matches!(c, '\t' | '\n' | '\r')).collect();
    clean.split_once(':').is_some_and(|(scheme, _)| scheme.eq_ignore_ascii_case("javascript") || scheme.eq_ignore_ascii_case("vbscript"))
}

/// Do the items of an array prop (or a list inside them) have a field for an address?
fn has_address_field(items: &Value) -> bool {
    let fields = items.get("fields").and_then(|f| f.as_object());
    fields.is_some_and(|f| f.iter().any(|(k, d)| is_address_name(k) || d.get("items").is_some_and(has_address_field)))
}

fn host_listed(host: &str, list: &[String]) -> bool {
    list.iter().any(|a| match a.strip_prefix("*.") {
        Some(suffix) => host.len() > suffix.len() + 1 && host.ends_with(&format!(".{suffix}")) && host.chars().all(|c| c.is_alphanumeric() || "-._".contains(c)),
        None => *a == host,
    })
}

/// Whether an address may be used with these options, by the same rules as the addresses in a document (UI4006). With no list every
/// server may.
pub fn address_allowed(url: &str, options: &CompileOptions) -> bool {
    let Some(host) = outside_host(url) else { return true };
    let list: Vec<String> = options.allowed_hosts.iter().map(|h| host_entry(h)).filter(|h| !h.is_empty()).collect();
    !options.deny_external && (options.allowed_hosts.is_empty() || host_listed(&host, &list))
}

/// An entry of the allow list as people write it (`https://Example.com:8080/`): only its host counts.
fn host_entry(entry: &str) -> String {
    let e = entry.trim();
    let e = e.split_once("://").map_or(e, |(_, rest)| rest);
    let e = &e[..e.find('/').unwrap_or(e.len())];
    without_port(e).trim_end_matches('.').to_ascii_lowercase()
}

/// `host:8080` -> `host`, `[2001:db8::1]:8443` -> `[2001:db8::1]`: the colons inside the brackets are part of the host.
fn without_port(host_port: &str) -> &str {
    match host_port.find(']').filter(|_| host_port.starts_with('[')) {
        Some(end) => &host_port[..=end],
        None => host_port.split(':').next().unwrap_or(host_port),
    }
}

fn json_type_ok(ty: &str, v: &Value) -> bool {
    match ty {
        "string" => v.is_string(),
        "number" => v.is_number(),
        "boolean" => v.is_boolean(),
        "object" => v.is_object(),
        "array" => v.is_array(),
        _ => true,
    }
}

fn is_expr(v: &Value) -> bool {
    v.as_object().map(|m| m.contains_key("fn")).unwrap_or(false)
}

/// A url on the site that serves the page (`/api/users`): no host, so no other server is called. `//host` is another host.
fn same_site(u: &str) -> bool {
    u.starts_with('/') && !u.starts_with("//") && !u.chars().any(|c| c.is_whitespace() || c == '\\')
}

fn is_ident(s: &str) -> bool {
    let mut c = s.chars();
    matches!(c.next(), Some(f) if f.is_ascii_alphabetic()) && c.all(|x| x.is_ascii_alphanumeric() || x == '_')
}

/// `{"bind": "state.name"}` with nothing after the name: the whole state, not a field of it. Returns the state name.
fn whole_state_binding(v: &Value) -> Option<&str> {
    let m = v.as_object()?;
    if m.len() != 1 {
        return None;
    }
    let rest = m.get("bind")?.as_str()?.strip_prefix("state.")?;
    if rest.is_empty() || rest.contains('.') {
        None
    } else {
        Some(rest)
    }
}

fn is_binding(v: &Value) -> bool {
    v.as_object().map(|m| m.contains_key("bind")).unwrap_or(false)
}

/// JSON pointer escaping (RFC 6901).
fn esc(s: &str) -> String {
    s.replace('~', "~0").replace('/', "~1")
}

fn closest<'a>(target: &str, options: impl Iterator<Item = &'a str>) -> Option<&'a str> {
    let max = (target.len() / 3).max(2);
    options
        .map(|o| (levenshtein(target, o), o))
        .filter(|(d, _)| *d <= max)
        .min_by_key(|(d, _)| *d)
        .map(|(_, o)| o)
}

fn levenshtein(a: &str, b: &str) -> usize {
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    let mut prev: Vec<usize> = (0..=b.len()).collect();
    for i in 1..=a.len() {
        let mut cur = vec![i];
        for j in 1..=b.len() {
            let cost = if a[i - 1] == b[j - 1] { 0 } else { 1 };
            cur.push((prev[j] + 1).min(cur[j - 1] + 1).min(prev[j - 1] + cost));
        }
        prev = cur;
    }
    prev[b.len()]
}


/// The registry plus the components a document defines for itself. `None` when the document defines none (the registry is used as it is).
/// Each definition is a composite: `props`, optional `children` rule and `events`, and a `template` tree that may use `{"bind":"props.x"}`,
/// `{"kind":"slot"}` and `{"action":"emit"}` exactly like a registry composite. A name already in the registry (or `Box`) is refused.
fn local_components(doc: &Value, base: &Manifest, problems: &mut Vec<(String, String, String)>) -> Option<Manifest> {
    let defs = doc.get("components")?;
    let Some(map) = defs.as_object() else {
        problems.push(("UI1012".into(), "'components' must be an object: each key is a component name, each value its definition".into(), "/components".into()));
        return None;
    };
    let mut merged = base.clone();
    for (name, def) in map {
        let ptr = format!("/components/{}", name.replace('~', "~0").replace('/', "~1"));
        let valid_name = name.chars().next().is_some_and(|c| c.is_ascii_uppercase()) && name.chars().all(|c| c.is_ascii_alphanumeric());
        if !valid_name {
            problems.push(("UI2019".into(), format!("'{name}' is not a usable component name: start with a capital letter, then letters and digits only"), ptr));
            continue;
        }
        if base.components.contains_key(name) || name == "Box" {
            problems.push(("UI2019".into(), format!("'{name}' already exists in the registry: choose another name"), ptr));
            continue;
        }
        if def.get("template").is_none_or(|t| !t.is_object()) {
            problems.push(("UI2020".into(), format!("'{name}' needs a 'template': the node tree that one use of it stands for"), format!("{ptr}/template")));
            continue;
        }
        match serde_json::from_value::<Component>(def.clone()) {
            Ok(c) => {
                merged.components.insert(name.clone(), c);
            }
            Err(e) => problems.push(("UI2020".into(), format!("'{name}' is not a valid definition: {e}"), ptr)),
        }
    }
    Some(merged)
}
