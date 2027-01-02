//! AGUI runtime core: takes a compiled artifact and drives a UI through a command buffer.
//!
//! Pure Rust, no DOM and no framework. The host (a browser page, later native) applies the ops it gets back.
//! Model: state is a set of typed values. Every place the UI reads state (a prop, a text, a `visible` condition) is a
//! *site* with a compiled expression and a dependency list. A state write marks its sites dirty; `flush` recomputes only
//! those, compares with the last value and emits an op only for what changed. Nothing is diffed or re-rendered wholesale.
//!
//! Ops are u32 words (see `op`). Strings are interned: `take_strings` returns the ones the host has not seen yet.
use agui_types::Artifact;
use read::{Art, Json};
use serde_json::Value;
use std::collections::BTreeMap;
use std::rc::Rc;

#[cfg(feature = "wasm")]
mod wasm;

#[cfg(feature = "layout")]
pub mod layout;
mod read;
pub mod ssr;

/// Op codes of the command buffer. Layouts (u32 words after the code):
/// CREATE id kind(0 component,1 element,2 text) nameStr | SET_PROP id nameStr tag a b | SET_TEXT id tag a b
/// INSERT parent id before (u32::MAX = root / append) | REMOVE id | LISTEN id eventStr
/// A value is `tag a b`: 0 null, 1 bool(a), 2 number(a = low bits, b = high bits of the f64), 3 string(a = string id), 4 json(a = string id).
pub mod op {
    pub const CREATE: u32 = 1;
    pub const SET_PROP: u32 = 2;
    pub const SET_TEXT: u32 = 3;
    pub const INSERT: u32 = 4;
    pub const REMOVE: u32 = 5;
    pub const LISTEN: u32 = 6;
    pub const NONE: u32 = u32::MAX;
}

/// The hash of the runtime's tables of names (FNV-1a over 4 bytes at a time): short words, looked up thousands of times while a page opens.
#[derive(Default, Clone, Copy)]
struct NameHash(u64);
impl std::hash::Hasher for NameHash {
    fn write(&mut self, bytes: &[u8]) {
        for c in bytes.chunks(4) {
            let mut w = [0; 4];
            w[..c.len()].copy_from_slice(c);
            self.0 = (self.0 ^ u32::from_le_bytes(w) as u64).wrapping_mul(0x100_0000_01b3);
        }
    }
    fn finish(&self) -> u64 {
        // the table takes its slot from the low bits and a tag from the high ones: mix them
        (self.0 ^ (self.0 >> 32)).wrapping_mul(0x9e37_79b9_7f4a_7c15)
    }
}
type HashMap<K, V> = std::collections::HashMap<K, V, std::hash::BuildHasherDefault<NameHash>>;

#[derive(Debug, Clone, PartialEq)]
pub enum Val {
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    /// arrays and objects (typed array props such as Table rows): constant, passed to the host as JSON text
    Json(String),
    /// the items of an array state
    List(Vec<Value>),
}

impl Val {
    fn from_json(v: &Value) -> Val {
        match v {
            Value::Null => Val::Null,
            Value::Bool(b) => Val::Bool(*b),
            Value::Number(n) => Val::Num(n.as_f64().unwrap_or(f64::NAN)),
            Value::String(s) => Val::Str(s.clone()),
            other => Val::Json(other.to_string()),
        }
    }
    fn of(v: &Json) -> Val {
        match v {
            Json::Str(s) => Val::Str(s.0.to_string()),
            other => Val::from_json(&other.to_value()),
        }
    }
    /// The value as JSON, for a request body.
    fn to_json(&self) -> Value {
        match self {
            Val::Null => Value::Null,
            Val::Bool(b) => Value::Bool(*b),
            Val::Num(n) => serde_json::Number::from_f64(*n).map(Value::Number).unwrap_or(Value::Null),
            Val::Str(s) => Value::String(s.clone()),
            Val::Json(j) => serde_json::from_str(j).unwrap_or(Value::Null),
            Val::List(l) => Value::Array(l.clone()),
        }
    }
    fn truthy(&self) -> bool {
        match self {
            Val::Null => false,
            Val::Bool(b) => *b,
            Val::Num(n) => *n != 0.0 && !n.is_nan(),
            Val::Str(s) => !s.is_empty(),
            Val::Json(_) => true,
            Val::List(l) => !l.is_empty(),
        }
    }
    fn num(&self) -> f64 {
        match self {
            Val::Num(n) => *n,
            Val::Bool(b) => *b as u8 as f64,
            Val::Str(s) => s.trim().parse().unwrap_or(f64::NAN),
            Val::Null => 0.0,
            Val::Json(_) | Val::List(_) => f64::NAN,
        }
    }
    fn text(&self) -> String {
        match self {
            Val::Null => String::new(),
            Val::Bool(b) => b.to_string(),
            Val::Num(n) => fmt_num(*n),
            Val::Str(s) | Val::Json(s) => s.clone(),
            Val::List(l) => Value::Array(l.clone()).to_string(),
        }
    }
}

/// Whole numbers stay integers so that a value that went through JSON compares equal to one computed here.
fn num_json(n: f64) -> Value {
    if n.fract() == 0.0 && n.abs() < 9e15 {
        Value::Number((n as i64).into())
    } else {
        serde_json::Number::from_f64(n).map(Value::Number).unwrap_or(Value::Null)
    }
}

/// Numbers print like JavaScript's String(n) for the cases that matter here (integers without ".0").
fn fmt_num(n: f64) -> String {
    if n.fract() == 0.0 && n.abs() < 1e21 {
        format!("{}", n as i64)
    } else {
        format!("{n}")
    }
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum Func {
    Eq, Neq, Gt, Gte, Lt, Lte, Not, And, Or, Add, Sub, Mul, Min, Max, Concat, Length, Has, If, Before, After,
}

fn func(name: &str) -> Option<Func> {
    Some(match name {
        "eq" => Func::Eq, "neq" => Func::Neq, "gt" => Func::Gt, "gte" => Func::Gte, "lt" => Func::Lt, "lte" => Func::Lte,
        "not" => Func::Not, "and" => Func::And, "or" => Func::Or, "add" => Func::Add, "sub" => Func::Sub, "mul" => Func::Mul,
        "min" => Func::Min, "max" => Func::Max, "concat" => Func::Concat, "length" => Func::Length, "has" => Func::Has, "if" => Func::If,
        "before" => Func::Before, "after" => Func::After,
        _ => return None,
    })
}

#[derive(Debug, Clone)]
enum Expr {
    Lit(Val),
    State(usize),
    Event(String),
    /// a field of the item of the enclosing `each` (empty path: the item itself, for plain-value items)
    Item(Vec<String>),
    /// position of the item in the enclosing `each`
    Index,
    /// one field of an object state: `state.user.name`
    StateField(usize, String),
    Call(Func, Vec<Expr>),
    /// `matches`: the whole text against a pattern (compiled once, anchored at both ends)
    #[cfg(feature = "matches")]
    Matches(Box<Expr>, regex_lite::Regex),
}

impl Expr {
    fn deps(&self, out: &mut Vec<usize>) {
        match self {
            Expr::State(i) | Expr::StateField(i, _) => {
                if !out.contains(i) {
                    out.push(*i)
                }
            }
            Expr::Call(_, a) => a.iter().for_each(|e| e.deps(out)),
            #[cfg(feature = "matches")]
            Expr::Matches(e, _) => e.deps(out),
            _ => {}
        }
    }
    fn uses_item(&self) -> bool {
        match self {
            Expr::Item(_) | Expr::Index => true,
            Expr::Call(_, a) => a.iter().any(|e| e.uses_item()),
            #[cfg(feature = "matches")]
            Expr::Matches(e, _) => e.uses_item(),
            _ => false,
        }
    }
}

/// Type of the items of an array state, as declared.
#[derive(Debug, Clone)]
enum ItemTy {
    Scalar(String),
    Object(Vec<(String, String)>),
}

enum ListVal {
    Scalar(Expr),
    Object(Vec<(String, Expr)>),
}

enum Action {
    Set { target: usize, value: Expr },
    Update { target: usize, op: String, by: f64 },
    /// state.set / state.update on one field of an object state (`target: "user.name"`); `ty` is the field's type
    SetField { target: usize, field: String, ty: String, value: Expr },
    UpdateField { target: usize, field: String, op: String, by: f64 },
    Nav(String),
    /// theme.toggle: the host switches between the dark and the light theme
    Theme,
    Refetch(String),
    /// start the named mutation (index into `muts`)
    Run(String),
    Append { target: usize, value: ListVal },
    Remove { target: usize, at: At },
    SetItem { target: usize, at: At, field: Option<String>, value: Expr },
    Clear { target: usize },
    /// set.add / set.remove / set.toggle: `value` is one scalar of the set's item type
    SetOp { target: usize, op: SetOpKind, value: Expr },
    /// set.replace: the whole set from one text split at `sep` (a table's `keys`); each member once, in order
    SetReplace { target: usize, value: Expr, sep: String },
    /// list.replace: a list of plain values from an event's list (or a literal list), each converted to the item type
    ListReplace { target: usize, value: Expr },
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum SetOpKind {
    Add,
    Remove,
    Toggle,
}

/// Which item a list action means: a position, or the first item whose fields all equal the given values.
#[derive(Debug, Clone)]
enum At {
    Index(Expr),
    Where(Vec<(String, Expr)>),
}

#[derive(Clone, Copy, PartialEq)]
enum SiteKind {
    Prop(usize),
    Text,
    Visible,
    /// the array of an `each`: a change re-syncs the instances
    Each,
}

/// A live reactive site: one expression of one live node.
struct Site {
    node: usize,
    /// static node and prototype this site was made from
    src: usize,
    pi: usize,
    kind: SiteKind,
    last: Option<Val>,
    dirty: bool,
    dead: bool,
}

/// What a static node declares about one site; every live node made from it gets a `Site`.
struct Proto {
    kind: SiteKind,
    expr: Expr,
    deps: Vec<usize>,
    uses_item: bool,
}

#[derive(Clone, Copy, PartialEq)]
enum Kind {
    Component,
    Element,
    Text,
    Each,
}

/// A node of the compiled artifact. Names are shared: a page with 1,000 `Text` nodes holds the word once.
struct Stat {
    kind: Kind,
    name: Option<Rc<str>>,
    parent: Option<usize>,
    kids: Vec<usize>,
    prop_names: Vec<Rc<str>>,
    protos: Vec<Proto>,
    /// the handlers, in the order of the events' names
    on: Vec<(Rc<str>, Vec<Action>)>,
    /// the `each` this node is a template of (directly or deeper)
    template_of: Option<usize>,
    depth: u32,
}

struct Scope {
    item: Value,
    index: usize,
}

/// One item's copy of an `each` template.
struct Inst {
    scope: usize,
    roots: Vec<usize>,
    nodes: Vec<usize>,
}

/// A node that exists at runtime. Artifact nodes have id == their index; copies of template nodes get higher ids.
struct NodeRt {
    src: usize,
    parent: Option<usize>,
    kids: Vec<usize>,
    scope: Option<usize>,
    depth: u32,
    mounted: bool,
    alive: bool,
    sites: Vec<usize>,
    visible_site: Option<usize>,
    insts: Vec<Inst>,
}

/// What the runtime needs the host to do (the runtime itself never touches the network or the address bar).
#[derive(Debug, Clone, PartialEq)]
pub enum Effect {
    Navigate(String),
    /// Switch the page between the dark and the light theme (theme.toggle); the host keeps the choice.
    ToggleTheme,
    /// GET `url`, then call `resource_result(resource, id, ok, body)`. A newer request for the same resource makes older answers stale.
    /// `fresh` is true when the document asked for new data (`resource.refetch`): a host with a cache goes to the network. When
    /// it is false (the page opened), a host may answer from its cache first; it may answer the same `id` again with newer data.
    Fetch { resource: String, url: String, id: u32, fresh: bool },
    /// Send `method` `url` with the JSON text `body`, then call `mutation_result(mutation, id, ok, text)`. Only one request per mutation is in flight.
    Mutate { mutation: String, method: String, url: String, body: String, id: u32 },
}

/// A resource url is literal text and `{state}` placeholders (spec 1.5), filled in when the request starts.
enum UrlPart {
    Lit(String),
    State(usize),
}

fn parse_url(url: &str, state_idx: &HashMap<String, usize>, resource: &str) -> Result<Vec<UrlPart>, String> {
    let mut parts = vec![];
    let mut rest = url;
    while let Some(i) = rest.find('{') {
        let j = rest[i..].find('}').ok_or_else(|| format!("resource '{resource}': unclosed '{{' in url"))? + i;
        if i > 0 {
            parts.push(UrlPart::Lit(rest[..i].to_string()));
        }
        let name = &rest[i + 1..j];
        parts.push(UrlPart::State(*state_idx.get(name).ok_or_else(|| format!("resource '{resource}': url names unknown state '{name}'"))?));
        rest = &rest[j + 1..];
    }
    if !rest.is_empty() {
        parts.push(UrlPart::Lit(rest.to_string()));
    }
    Ok(parts)
}

/// Percent-encode a value for a url: everything except A-Z a-z 0-9 - . _ ~ becomes %XX per UTF-8 byte.
fn encode_component(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for b in s.bytes() {
        if b.is_ascii_alphanumeric() || matches!(b, b'-' | b'.' | b'_' | b'~') {
            out.push(b as char);
        } else {
            out.push_str(&format!("%{b:02X}"));
        }
    }
    out
}

struct Res {
    name: String,
    url: Vec<UrlPart>,
    /// where each part of the answer goes: (state, path in the JSON)
    targets: Vec<(usize, Vec<String>)>,
    loading: Option<usize>,
    error: Option<usize>,
    auto: bool,
    /// id of the latest request; answers with another id are dropped
    req: u32,
    /// `mergeBy`: the key field of the rows. The answer is merged with what the user changed while it was loading, instead of replacing it
    merge_by: Option<String>,
    /// for `mergeBy`: the list as the server last gave it (after the merge), or as it was when the first request started.
    /// What differs from it now is the user's own change, kept across later requests too (a refetch while loading loses nothing).
    snapshot: Option<Vec<Value>>,
}

/// Rows of a list of objects, merged by `key`: `answer` is the server's list, `snap` the list when the request started, `local` the list now.
/// A row the user changed or removed while loading stays that way; a row the user added stays (after the answer's rows) unless the answer
/// has the same key; everything else comes from the answer, in its order.
fn merge_rows(key: &str, answer: &[Value], snap: &[Value], local: &[Value]) -> Vec<Value> {
    let k = |v: &Value| v.get(key).map(|x| x.to_string());
    let find = |list: &[Value], id: &Option<String>| list.iter().find(|r| id.is_some() && &k(r) == id).cloned();
    let mut out = vec![];
    for row in answer {
        let id = k(row);
        match (find(snap, &id), find(local, &id)) {
            (Some(_), None) => {}                                     // removed while loading
            (Some(was), Some(now)) if was != now => out.push(now),    // changed while loading
            _ => out.push(row.clone()),
        }
    }
    let answer_ids: Vec<Option<String>> = answer.iter().map(k).collect();
    for row in local {
        let id = k(row);
        if find(snap, &id).is_none() && !answer_ids.contains(&id) {
            out.push(row.clone()); // added while loading
        }
    }
    out
}

/// A mutation: a resource that a user event starts, with a method and a JSON body, and actions that run after a success.
struct Mutation {
    name: String,
    method: String,
    url: Vec<UrlPart>,
    /// JSON key to where its value comes from
    body: Vec<(String, BodySrc)>,
    targets: Vec<(usize, Vec<String>)>,
    loading: Option<usize>,
    error: Option<usize>,
    then: Vec<Action>,
    /// id of the request in flight; a second run is ignored while it is set
    inflight: Option<u32>,
    req: u32,
}
enum BodySrc {
    State(usize),
    Lit(Value),
}

pub struct Runtime {
    /// the states as declared, in the order of their numbers
    state_decl: BTreeMap<String, Value>,
    muts: Vec<Mutation>,
    stat: Vec<Stat>,
    roots: Vec<usize>,
    state: Vec<Val>,
    state_ty: Vec<String>,
    state_items: Vec<Option<ItemTy>>,
    sites: Vec<Site>,
    free_sites: Vec<usize>,
    dead_sites: usize,
    by_state: Vec<Vec<usize>>,
    nodes: Vec<NodeRt>,
    free_nodes: Vec<usize>,
    scopes: Vec<Option<Scope>>,
    free_scopes: Vec<usize>,
    dirty: Vec<usize>,
    ops: Vec<u32>,
    strings: Vec<String>,
    string_ids: HashMap<String, u32>,
    sent_strings: usize,
    /// string slots that carry array/object values (tag 4): handed out per flush and taken back at the next `take_ops`, so a big array that changes often does not pile up
    json_live: Vec<u32>,
    json_prev: Vec<u32>,
    json_free: Vec<u32>,
    /// (id, new text) for slots that were reused: the host overwrites its copy before applying the ops
    reused: Vec<(u32, String)>,
    effects: Vec<Effect>,
    res: Vec<Res>,
    /// ops emitted since creation, for tests and benchmarks
    pub ops_total: usize,
}

impl Runtime {
    pub fn from_json(src: &str) -> Result<Runtime, String> {
        Runtime::open(serde_json::from_str(src).map_err(|e| format!("invalid artifact: {e}"))?)
    }

    pub fn new(art: Artifact) -> Result<Runtime, String> {
        Runtime::from_json(&serde_json::to_string(&art).map_err(|e| e.to_string())?)
    }

    fn open(art: Art) -> Result<Runtime, String> {
        let mut state_idx: HashMap<String, usize> = HashMap::default();
        let (mut state, mut state_ty, mut state_items) = (vec![], vec![], vec![]);
        for (name, d) in &art.state {
            let ty = d.get("type").and_then(|t| t.as_str()).unwrap_or("string").to_string();
            let init = match (d.get("initial"), ty.as_str()) {
                (Some(Value::Array(a)), "array" | "set") => Val::List(a.clone()),
                (None, "array" | "set") => Val::List(vec![]),
                (init, "object") => {
                    let mut m = serde_json::Map::new();
                    for (f, t) in d.get("fields").and_then(|f| f.as_object()).into_iter().flatten() {
                        let given = init.and_then(|o| o.get(f)).cloned();
                        m.insert(f.clone(), given.unwrap_or_else(|| default_of(t)));
                    }
                    Val::Json(Value::Object(m).to_string())
                }
                (Some(v), _) => Val::from_json(v),
                (None, "number") => Val::Num(0.0),
                (None, "boolean") => Val::Bool(false),
                (None, _) => Val::Str(String::new()),
            };
            state_items.push(if ty == "array" || ty == "set" {
                Some(item_ty(d.get("items"))?)
            } else if ty == "object" {
                Some(item_ty(Some(&serde_json::json!({"fields": d.get("fields").cloned().unwrap_or(Value::Null)})))?)
            } else {
                None
            });
            state_idx.insert(name.clone(), state.len());
            state.push(init);
            state_ty.push(ty);
        }
        let mut names: HashMap<String, Rc<str>> = HashMap::default();
        let mut share = |s: &str| -> Rc<str> {
            if let Some(r) = names.get(s) {
                return r.clone();
            }
            let r: Rc<str> = s.into();
            names.insert(s.to_string(), r.clone());
            r
        };
        let n = art.nodes.len();
        let mut stat: Vec<Stat> = Vec::with_capacity(n);
        let mut roots = vec![];
        for (i, node) in art.nodes.iter().enumerate() {
            let (template_of, depth) = match node.parent {
                Some(p) if p < i => (if stat[p].kind == Kind::Each { Some(p) } else { stat[p].template_of }, stat[p].depth + 1),
                Some(p) => return Err(format!("node {i} has parent {p}, which must come before it")),
                None => (None, 0),
            };
            let sn = template_of.map(|e| art.nodes[e].props.get("as").and_then(|a| a.as_str()).unwrap_or("item"));
            let kind = match &*node.kind.0 {
                "component" => Kind::Component,
                "element" => Kind::Element,
                "each" => Kind::Each,
                _ => Kind::Text,
            };
            let mut protos = vec![];
            let mut proto = |kind: SiteKind, v: &Json| -> Result<(), String> {
                let expr = compile(v, &state_idx, sn)?;
                let mut deps = vec![];
                expr.deps(&mut deps);
                protos.push(Proto { kind, uses_item: expr.uses_item(), expr, deps });
                Ok(())
            };
            if let Some(v) = &node.visible {
                if !matches!(v, Json::Bool(true)) {
                    proto(SiteKind::Visible, v)?;
                }
            }
            if &*node.kind.0 == "text" {
                if let Some(t) = &node.text {
                    proto(SiteKind::Text, t)?;
                }
            }
            if kind == Kind::Each {
                proto(SiteKind::Each, node.props.get("of").ok_or("each without 'of'")?)?;
            } else {
                for (k, (_, v)) in node.props.iter().enumerate() {
                    proto(SiteKind::Prop(k), v)?;
                }
            }
            let mut on = vec![];
            for (ev, list) in node.on.iter() {
                let acts = list.as_list().ok_or("`on` handlers must be arrays")?;
                on.push((share(ev), acts.iter().map(|a| compile_action(a, &state_idx, &state_items, sn)).collect::<Result<_, _>>()?));
            }
            let prop_names = if kind == Kind::Each { vec![] } else { node.props.iter().map(|(k, _)| share(k)).collect() };
            stat.push(Stat { kind, name: node.name.as_ref().map(|n| share(&n.0)), parent: node.parent, kids: vec![], prop_names, protos, on, template_of, depth });
            match node.parent {
                Some(p) => stat[p].kids.push(i),
                None => roots.push(i),
            }
        }
        let mut rt = Runtime {
            by_state: vec![vec![]; state.len()], state, state_ty, state_items, sites: vec![], free_sites: vec![], dead_sites: 0,
            nodes: Vec::with_capacity(n), free_nodes: vec![], scopes: vec![], free_scopes: vec![], dirty: vec![], ops: vec![],
            strings: vec![], string_ids: HashMap::default(), sent_strings: 0, json_live: vec![], json_prev: vec![], json_free: vec![], reused: vec![], effects: vec![], res: vec![], muts: vec![], ops_total: 0, roots, stat, state_decl: art.state,
        };
        for (name, d) in &art.resources {
            let st = |f: &str| -> Result<Option<usize>, String> {
                match d.get(f).and_then(|v| v.as_str()) {
                    None => Ok(None),
                    Some(t) => state_idx.get(t).copied().map(Some).ok_or_else(|| format!("resource '{name}': unknown state '{t}'")),
                }
            };
            let split = |p: &str| -> Vec<String> { p.split('.').filter(|x| !x.is_empty()).map(String::from).collect() };
            let mut targets = vec![];
            if let Some(m) = d.get("fields").and_then(|f| f.as_object()) {
                for (state, path) in m {
                    let i = state_idx.get(state).copied().ok_or_else(|| format!("resource '{name}': unknown state '{state}'"))?;
                    targets.push((i, split(path.as_str().unwrap_or(""))));
                }
            } else {
                let into = st("into")?.ok_or_else(|| format!("resource '{name}' has no 'into' or 'fields'"))?;
                targets.push((into, d.get("path").and_then(|v| v.as_str()).map(split).unwrap_or_default()));
            }
            rt.res.push(Res {
                name: name.clone(),
                url: parse_url(d.get("url").and_then(|v| v.as_str()).ok_or_else(|| format!("resource '{name}' has no 'url'"))?, &state_idx, name)?,
                targets,
                loading: st("loading")?,
                error: st("error")?,
                auto: d.get("auto").and_then(|v| v.as_bool()).unwrap_or(true),
                req: 0,
                merge_by: d.get("mergeBy").and_then(|v| v.as_str()).map(String::from),
                snapshot: None,
            });
        }
        for (name, d) in &art.mutations {
            let st = |f: &str| -> Result<Option<usize>, String> {
                match d.get(f).and_then(|v| v.as_str()) {
                    None => Ok(None),
                    Some(t) => state_idx.get(t).copied().map(Some).ok_or_else(|| format!("mutation '{name}': unknown state '{t}'")),
                }
            };
            let split = |p: &str| -> Vec<String> { p.split('.').filter(|x| !x.is_empty()).map(String::from).collect() };
            let mut targets = vec![];
            if let Some(m) = d.get("fields").and_then(|f| f.as_object()) {
                for (state, path) in m {
                    let i = state_idx.get(state).copied().ok_or_else(|| format!("mutation '{name}': unknown state '{state}'"))?;
                    targets.push((i, split(path.as_str().unwrap_or(""))));
                }
            } else if let Some(into) = st("into")? {
                targets.push((into, d.get("path").and_then(|v| v.as_str()).map(split).unwrap_or_default()));
            }
            let mut body = vec![];
            if let Some(m) = d.get("body").and_then(|b| b.as_object()) {
                for (k, v) in m {
                    let src = match v {
                        Value::String(t) => BodySrc::State(state_idx.get(t).copied().ok_or_else(|| format!("mutation '{name}': unknown state '{t}'"))?),
                        other => BodySrc::Lit(other.get("literal").cloned().unwrap_or(Value::Null)),
                    };
                    body.push((k.clone(), src));
                }
            }
            let mut then = vec![];
            for a in d.get("then").and_then(|t| t.as_array()).map(|v| v.as_slice()).unwrap_or(&[]) {
                then.push(compile_action(&Json::of(a), &state_idx, &rt.state_items, None)?);
            }
            rt.muts.push(Mutation {
                name: name.clone(),
                method: d.get("method").and_then(|v| v.as_str()).unwrap_or("POST").to_string(),
                url: parse_url(d.get("url").and_then(|v| v.as_str()).ok_or_else(|| format!("mutation '{name}' has no 'url'"))?, &state_idx, name)?,
                body,
                targets,
                loading: st("loading")?,
                error: st("error")?,
                then,
                inflight: None,
                req: 0,
            });
        }
        // artifact nodes: ids 0..n. Template nodes are placeholders (never mounted); everything else gets live sites now.
        for i in 0..n {
            let (parent, depth, template) = (rt.stat[i].parent, rt.stat[i].depth, rt.stat[i].template_of.is_some());
            // a template keeps its list of children: every copy is made from it
            let kids = if template || rt.stat[i].kind == Kind::Each { rt.stat[i].kids.clone() } else { std::mem::take(&mut rt.stat[i].kids) };
            rt.nodes.push(NodeRt { src: i, parent, kids, scope: None, depth, mounted: false, alive: true, sites: vec![], visible_site: None, insts: vec![] });
            if !template {
                rt.make_sites(i);
            }
        }
        Ok(rt)
    }

    /// Creates the live sites of node `id` from its static node's prototypes.
    fn make_sites(&mut self, id: usize) {
        let src = self.nodes[id].src;
        for pi in 0..self.stat[src].protos.len() {
            let kind = self.stat[src].protos[pi].kind;
            let site = Site { node: id, src, pi, kind, last: None, dirty: false, dead: false };
            let sid = match self.free_sites.pop() {
                Some(f) => {
                    self.sites[f] = site;
                    f
                }
                None => {
                    self.sites.push(site);
                    self.sites.len() - 1
                }
            };
            for &d in &self.stat[src].protos[pi].deps {
                self.by_state[d].push(sid);
            }
            self.nodes[id].sites.push(sid);
            if kind == SiteKind::Visible {
                self.nodes[id].visible_site = Some(sid);
            }
        }
    }

    // ---- evaluation ----
    fn eval(&self, e: &Expr, payload: &Value, scope: Option<usize>) -> Val {
        match e {
            Expr::Lit(v) => v.clone(),
            Expr::State(i) => self.state[*i].clone(),
            Expr::StateField(i, f) => match &self.state[*i] {
                // state.site.owner.name: through nested objects
                Val::Json(j) => serde_json::from_str::<Value>(j)
                    .ok()
                    .and_then(|o| f.split('.').try_fold(o, |cur, seg| cur.get(seg).cloned()))
                    .map(|v| Val::from_json(&v))
                    .unwrap_or(Val::Null),
                _ => Val::Null,
            },
            Expr::Event(f) => {
                // `event.file.name`: a field of an object the event carries
                let mut cur = payload;
                for seg in f.split('.') {
                    match cur.get(seg) {
                        Some(v) => cur = v,
                        None => return Val::Null,
                    }
                }
                Val::from_json(cur)
            }
            Expr::Index => scope.and_then(|s| self.scopes[s].as_ref()).map(|s| Val::Num(s.index as f64)).unwrap_or(Val::Null),
            Expr::Item(path) => {
                let Some(sc) = scope.and_then(|s| self.scopes[s].as_ref()) else { return Val::Null };
                let mut cur = &sc.item;
                for seg in path {
                    match cur.get(seg) {
                        Some(v) => cur = v,
                        None => return Val::Null,
                    }
                }
                Val::from_json(cur)
            }
            #[cfg(feature = "matches")]
            Expr::Matches(e, re) => Val::Bool(re.is_match(&self.eval(e, payload, scope).text())),
            Expr::Call(Func::If, a) => {
                if self.eval(&a[0], payload, scope).truthy() { self.eval(&a[1], payload, scope) } else { self.eval(&a[2], payload, scope) }
            }
            Expr::Call(f, a) => {
                let v: Vec<Val> = a.iter().map(|x| self.eval(x, payload, scope)).collect();
                match f {
                    Func::Eq => Val::Bool(v[0] == v[1]),
                    Func::Neq => Val::Bool(v[0] != v[1]),
                    Func::Gt => Val::Bool(v[0].num() > v[1].num()),
                    Func::Gte => Val::Bool(v[0].num() >= v[1].num()),
                    Func::Lt => Val::Bool(v[0].num() < v[1].num()),
                    Func::Lte => Val::Bool(v[0].num() <= v[1].num()),
                    Func::Not => Val::Bool(!v[0].truthy()),
                    Func::And => Val::Bool(v.iter().all(|x| x.truthy())),
                    Func::Or => Val::Bool(v.iter().any(|x| x.truthy())),
                    Func::Add => Val::Num(v.iter().map(|x| x.num()).sum()),
                    Func::Sub => Val::Num(v[0].num() - v[1].num()),
                    Func::Mul => Val::Num(v.iter().map(|x| x.num()).product()),
                    Func::Min => Val::Num(v.iter().map(|x| x.num()).fold(f64::INFINITY, f64::min)),
                    Func::Max => Val::Num(v.iter().map(|x| x.num()).fold(f64::NEG_INFINITY, f64::max)),
                    Func::Concat => Val::Str(v.iter().map(|x| x.text()).collect()),
                    Func::Length => match &v[0] {
                        Val::List(l) => Val::Num(l.len() as f64),
                        Val::Json(j) if j.starts_with('[') => Val::Num(serde_json::from_str::<Vec<Value>>(j).map(|a| a.len()).unwrap_or(0) as f64),
                        other => Val::Num(other.text().chars().count() as f64),
                    },
                    Func::Before | Func::After => match (agui_types::date_key(&v[0].text()), agui_types::date_key(&v[1].text())) {
                        (Some(a), Some(b)) => Val::Bool(if matches!(f, Func::Before) { a < b } else { a > b }),
                        _ => Val::Bool(false),
                    },
                    Func::Has => match &v[0] {
                        Val::List(l) => Val::Bool(l.iter().any(|x| Val::from_json(x) == v[1])),
                        _ => Val::Bool(false),
                    },
                    Func::If => unreachable!(),
                }
            }
        }
    }

    fn site_value(&self, s: usize) -> Val {
        let site = &self.sites[s];
        self.eval(&self.stat[site.src].protos[site.pi].expr, &Value::Null, self.nodes[site.node].scope)
    }

    // ---- ops ----
    fn intern(&mut self, s: &str) -> u32 {
        if let Some(&i) = self.string_ids.get(s) {
            return i;
        }
        let i = self.strings.len() as u32;
        self.strings.push(s.to_string());
        self.string_ids.insert(s.to_string(), i);
        i
    }
    /// A string slot for one array/object value. It is valid until the host has applied the ops that name it.
    fn json_slot(&mut self, text: String) -> u32 {
        let id = match self.json_free.pop() {
            Some(id) => {
                self.strings[id as usize] = text.clone();
                // a slot that was never sent yet is still covered by take_strings; a sent one needs its text replaced on the host
                if (id as usize) < self.sent_strings {
                    self.reused.push((id, text));
                }
                id
            }
            None => {
                self.strings.push(text);
                (self.strings.len() - 1) as u32
            }
        };
        self.json_live.push(id);
        id
    }
    fn push_val(&mut self, v: &Val) {
        match v {
            Val::Null => self.ops.extend([0, 0, 0]),
            Val::Bool(b) => self.ops.extend([1, *b as u32, 0]),
            Val::Num(n) => {
                let bits = n.to_bits();
                self.ops.extend([2, bits as u32, (bits >> 32) as u32])
            }
            Val::Str(s) => {
                let id = self.intern(s);
                self.ops.extend([3, id, 0])
            }
            Val::Json(_) | Val::List(_) => {
                let t = match v { Val::Json(s) => s.clone(), other => other.text() };
                let id = self.json_slot(t);
                self.ops.extend([4, id, 0])
            }
        }
    }

    fn emit_site(&mut self, site: usize, v: &Val) {
        let (node, kind, src) = (self.sites[site].node, self.sites[site].kind, self.sites[site].src);
        match kind {
            SiteKind::Prop(k) => {
                let name = self.stat[src].prop_names[k].clone();
                let nid = self.intern(&name);
                self.ops.extend([op::SET_PROP, node as u32, nid]);
                self.push_val(v);
            }
            SiteKind::Text => {
                // text nodes always show text, never "null"
                let shown = Val::Str(v.text());
                self.ops.extend([op::SET_TEXT, node as u32]);
                self.push_val(&shown);
            }
            SiteKind::Visible | SiteKind::Each => {}
        }
    }

    fn is_each(&self, n: usize) -> bool {
        self.stat[self.nodes[n].src].kind == Kind::Each
    }

    /// The children of a DOM parent in order, with every `each` replaced by the roots of its instances.
    fn dom_children(&self, parent: Option<usize>) -> Vec<usize> {
        let base = match parent {
            Some(p) => &self.nodes[p].kids,
            None => &self.roots,
        };
        let mut out = vec![];
        for &k in base {
            if self.is_each(k) {
                for inst in &self.nodes[k].insts {
                    out.extend(inst.roots.iter().copied());
                }
            } else {
                out.push(k);
            }
        }
        out
    }

    fn next_mounted_sibling(&self, n: usize) -> u32 {
        let sibs = self.dom_children(self.nodes[n].parent);
        let pos = sibs.iter().position(|&s| s == n).unwrap_or(0);
        sibs[pos + 1..].iter().find(|&&s| self.nodes[s].mounted).map(|&s| s as u32).unwrap_or(op::NONE)
    }

    /// First mounted DOM node after the instances of `each` `e` (where new instances are inserted before).
    fn after_each(&self, e: usize) -> u32 {
        let base = match self.nodes[e].parent {
            Some(p) => &self.nodes[p].kids,
            None => &self.roots,
        };
        let pos = base.iter().position(|&s| s == e).unwrap_or(0);
        for &k in &base[pos + 1..] {
            if self.is_each(k) {
                if let Some(r) = self.nodes[k].insts.iter().flat_map(|i| i.roots.iter()).find(|&&r| self.nodes[r].mounted) {
                    return *r as u32;
                }
            } else if self.nodes[k].mounted {
                return k as u32;
            }
        }
        op::NONE
    }

    /// Creates the node and everything under it (children whose `visible` is false are skipped), then attaches it.
    fn mount(&mut self, n: usize, before: u32) {
        self.mount_tree(n);
        let parent = self.nodes[n].parent.map(|p| p as u32).unwrap_or(op::NONE);
        self.ops.extend([op::INSERT, parent, n as u32, before]);
    }

    fn mount_tree(&mut self, n: usize) {
        self.nodes[n].mounted = true;
        let src = self.nodes[n].src;
        let (kind, name) = match self.stat[src].kind {
            Kind::Component => (0, self.stat[src].name.clone()),
            Kind::Element => (1, self.stat[src].name.clone()),
            _ => (2, None),
        };
        let nid = self.intern(name.as_deref().unwrap_or(""));
        self.ops.extend([op::CREATE, n as u32, kind, nid]);
        for si in 0..self.nodes[n].sites.len() {
            let s = self.nodes[n].sites[si];
            if self.sites[s].kind == SiteKind::Visible {
                continue;
            }
            let v = self.site_value(s);
            self.emit_site(s, &v);
            self.sites[s].last = Some(v);
            self.sites[s].dirty = false;
        }
        for i in 0..self.stat[src].on.len() {
            let ev = self.stat[src].on[i].0.clone();
            let eid = self.intern(&ev);
            self.ops.extend([op::LISTEN, n as u32, eid]);
        }
        for c in self.nodes[n].kids.clone() {
            self.mount_child(c, Some(n));
        }
    }

    /// Mounts child `c` into DOM parent `parent` (appended; used while the parent is being built).
    fn mount_child(&mut self, c: usize, parent: Option<usize>) {
        if self.is_each(c) {
            self.mount_each(c, op::NONE);
        } else if self.child_visible(c) {
            self.mount_tree(c);
            self.ops.extend([op::INSERT, parent.map(|p| p as u32).unwrap_or(op::NONE), c as u32, op::NONE]);
        }
    }

    /// Mounts a root of an `each` copy unless its own `visible` is false.
    fn mount_root(&mut self, r: usize, parent: u32, before: u32) {
        if self.child_visible(r) {
            self.mount_tree(r);
            self.ops.extend([op::INSERT, parent, r as u32, before]);
        }
    }

    fn child_visible(&mut self, c: usize) -> bool {
        match self.nodes[c].visible_site {
            None => true,
            Some(s) => {
                let v = self.site_value(s).truthy();
                self.sites[s].last = Some(Val::Bool(v));
                self.sites[s].dirty = false;
                v
            }
        }
    }

    fn unmount(&mut self, n: usize) {
        self.ops.extend([op::REMOVE, n as u32]);
        self.forget(n);
    }

    /// Marks a subtree unmounted (no ops: the host drops it with its root). Instances of an `each` inside are destroyed.
    fn forget(&mut self, n: usize) {
        self.nodes[n].mounted = false;
        if self.is_each(n) {
            for inst in std::mem::take(&mut self.nodes[n].insts) {
                self.destroy_inst(inst);
            }
            return;
        }
        for c in self.nodes[n].kids.clone() {
            if self.nodes[c].mounted || self.is_each(c) {
                self.forget(c);
            }
        }
    }

    // ---- each ----
    fn items_of(&self, e: usize) -> Vec<Value> {
        let src = self.nodes[e].src;
        match self.eval(&self.stat[src].protos[0].expr, &Value::Null, None) {
            Val::List(l) => l,
            _ => vec![],
        }
    }

    fn alloc_node(&mut self, node: NodeRt) -> usize {
        match self.free_nodes.pop() {
            Some(i) => {
                self.nodes[i] = node;
                i
            }
            None => {
                self.nodes.push(node);
                self.nodes.len() - 1
            }
        }
    }

    /// Copies the template of `e` for one item. Nothing is mounted yet.
    fn instantiate(&mut self, e: usize, index: usize, item: &Value) -> Inst {
        let scope = Scope { item: item.clone(), index };
        let sc = match self.free_scopes.pop() {
            Some(i) => {
                self.scopes[i] = Some(scope);
                i
            }
            None => {
                self.scopes.push(Some(scope));
                self.scopes.len() - 1
            }
        };
        let mut inst = Inst { scope: sc, roots: vec![], nodes: vec![] };
        let parent = self.nodes[e].parent;
        let depth = self.nodes[e].depth;
        for t in self.stat[self.nodes[e].src].kids.clone() {
            let id = self.clone_template(t, parent, sc, depth, &mut inst.nodes);
            inst.roots.push(id);
        }
        inst
    }

    fn clone_template(&mut self, t: usize, parent: Option<usize>, scope: usize, depth: u32, all: &mut Vec<usize>) -> usize {
        let id = self.alloc_node(NodeRt { src: t, parent, kids: vec![], scope: Some(scope), depth, mounted: false, alive: true, sites: vec![], visible_site: None, insts: vec![] });
        all.push(id);
        self.make_sites(id);
        for k in self.stat[t].kids.clone() {
            let c = self.clone_template(k, Some(id), scope, depth + 1, all);
            self.nodes[id].kids.push(c);
        }
        id
    }

    fn destroy_inst(&mut self, inst: Inst) {
        for id in inst.nodes {
            for s in std::mem::take(&mut self.nodes[id].sites) {
                self.sites[s].dead = true;
                self.dead_sites += 1;
            }
            self.nodes[id].mounted = false;
            self.nodes[id].alive = false;
            self.nodes[id].kids.clear();
            self.free_nodes.push(id);
        }
        self.scopes[inst.scope] = None;
        self.free_scopes.push(inst.scope);
    }

    /// Builds all instances of `e` and attaches them before `before`.
    fn mount_each(&mut self, e: usize, before: u32) {
        self.nodes[e].mounted = true;
        let parent = self.nodes[e].parent.map(|p| p as u32).unwrap_or(op::NONE);
        for (i, item) in self.items_of(e).iter().enumerate() {
            let inst = self.instantiate(e, i, item);
            for &r in &inst.roots {
                self.mount_root(r, parent, before);
            }
            self.nodes[e].insts.push(inst);
        }
        let site = self.nodes[e].sites.first().copied();
        if let Some(s) = site {
            self.sites[s].dirty = false;
        }
    }

    /// The array of `e` changed: fix the instances by position. Existing ones get their item updated, extra ones are
    /// removed from the end, missing ones are added at the end.
    fn sync_each(&mut self, e: usize) {
        let items = self.items_of(e);
        let have = self.nodes[e].insts.len();
        for i in 0..have.min(items.len()) {
            let sc = self.nodes[e].insts[i].scope;
            if self.scopes[sc].as_ref().map(|s| s.item != items[i]).unwrap_or(false) {
                self.scopes[sc].as_mut().unwrap().item = items[i].clone();
                for id in self.nodes[e].insts[i].nodes.clone() {
                    for s in self.nodes[id].sites.clone() {
                        let site = &self.sites[s];
                        if self.stat[site.src].protos[site.pi].uses_item && !site.dirty {
                            self.sites[s].dirty = true;
                            self.dirty.push(s);
                        }
                    }
                }
            }
        }
        while self.nodes[e].insts.len() > items.len() {
            let inst = self.nodes[e].insts.pop().unwrap();
            for &r in &inst.roots {
                self.ops.extend([op::REMOVE, r as u32]);
            }
            self.destroy_inst(inst);
        }
        if items.len() > have {
            let before = self.after_each(e);
            let parent = self.nodes[e].parent.map(|p| p as u32).unwrap_or(op::NONE);
            for (i, item) in items.iter().enumerate().skip(have) {
                let inst = self.instantiate(e, i, item);
                for &r in &inst.roots {
                    self.mount_root(r, parent, before);
                }
                self.nodes[e].insts.push(inst);
            }
        }
    }

    // ---- public API ----
    /// Builds the initial UI. Returns the ops to apply (use `take_ops`).
    pub fn mount_all(&mut self) {
        // auto resources start before the first render, so the first frame already shows loading = true
        for r in 0..self.res.len() {
            if self.res[r].auto {
                self.start(r, false);
            }
        }
        for r in self.roots.clone() {
            self.mount_child(r, None);
        }
    }

    /// Recomputes the sites that depend on changed state and emits ops for what really changed.
    pub fn flush(&mut self) {
        let mut rounds = 0;
        while !self.dirty.is_empty() && rounds < 16 {
            rounds += 1;
            let mut pending = std::mem::take(&mut self.dirty);
            // parents before children, so a node that disappears is not updated first
            pending.sort_unstable_by_key(|&s| (self.nodes[self.sites[s].node].depth, self.sites[s].node, s));
            pending.dedup();
            for s in pending {
                self.process_site(s);
            }
        }
        if self.dead_sites > 256 && self.dead_sites * 2 > self.sites.len() {
            self.compact();
        }
    }

    fn process_site(&mut self, s: usize) {
        if self.sites[s].dead {
            return;
        }
        self.sites[s].dirty = false;
        let (n, kind) = (self.sites[s].node, self.sites[s].kind);
        if kind == SiteKind::Each {
            if self.nodes[n].mounted {
                self.sync_each(n);
            }
            return;
        }
        if !self.nodes[n].mounted && kind != SiteKind::Visible {
            return;
        }
        let v = self.site_value(s);
        if self.sites[s].last.as_ref() == Some(&v) {
            return;
        }
        self.sites[s].last = Some(v.clone());
        if kind == SiteKind::Visible {
            let parent_up = match self.nodes[n].parent {
                Some(p) => self.nodes[p].mounted,
                None => true,
            };
            if !parent_up {
                return;
            }
            match (v.truthy(), self.nodes[n].mounted) {
                (true, false) => {
                    let before = self.next_mounted_sibling(n);
                    self.mount(n, before);
                }
                (false, true) => self.unmount(n),
                _ => {}
            }
        } else {
            self.emit_site(s, &v);
        }
    }

    /// Drops dead sites from the state index and makes their slots reusable.
    fn compact(&mut self) {
        let sites = &self.sites;
        for list in &mut self.by_state {
            list.retain(|&s| !sites[s].dead);
        }
        for (i, s) in self.sites.iter().enumerate() {
            if s.dead {
                self.free_sites.push(i);
            }
        }
        self.dead_sites = 0;
        // dead slots stay marked `dead` until reused, so stale ids in `dirty` are ignored
    }

    fn write(&mut self, target: usize, v: Val) {
        if self.state[target] == v {
            return;
        }
        self.state[target] = v;
        for s in self.by_state[target].clone() {
            if !self.sites[s].dirty && !self.sites[s].dead {
                self.sites[s].dirty = true;
                self.dirty.push(s);
            }
        }
    }

    fn start(&mut self, r: usize, fresh: bool) {
        self.res[r].req += 1;
        if self.res[r].merge_by.is_some() && self.res[r].snapshot.is_none() {
            let into = self.res[r].targets[0].0;
            self.res[r].snapshot = Some(match &self.state[into] {
                Val::List(l) => l.clone(),
                _ => vec![],
            });
        }
        if let Some(l) = self.res[r].loading {
            self.write(l, Val::Bool(true));
        }
        if let Some(e) = self.res[r].error {
            self.write(e, Val::Str(String::new()));
        }
        let url: String = self.res[r]
            .url
            .iter()
            .map(|p| match p {
                UrlPart::Lit(s) => s.clone(),
                UrlPart::State(i) => encode_component(&self.state[*i].text()),
            })
            .collect();
        let (resource, id) = (self.res[r].name.clone(), self.res[r].req);
        self.effects.push(Effect::Fetch { resource, url, id, fresh });
    }

    /// Starts a mutation unless one is already in flight (a double click sends one request).
    fn start_mutation(&mut self, m: usize) {
        if self.muts[m].inflight.is_some() {
            return;
        }
        self.muts[m].req += 1;
        let id = self.muts[m].req;
        self.muts[m].inflight = Some(id);
        if let Some(l) = self.muts[m].loading {
            self.write(l, Val::Bool(true));
        }
        if let Some(e) = self.muts[m].error {
            self.write(e, Val::Str(String::new()));
        }
        let url: String = self.muts[m]
            .url
            .iter()
            .map(|p| match p {
                UrlPart::Lit(s) => s.clone(),
                UrlPart::State(i) => encode_component(&self.state[*i].text()),
            })
            .collect();
        let mut body = serde_json::Map::new();
        for (k, src) in &self.muts[m].body {
            let v = match src {
                BodySrc::State(i) => self.state[*i].to_json(),
                BodySrc::Lit(v) => v.clone(),
            };
            body.insert(k.clone(), v);
        }
        let body = if body.is_empty() { String::new() } else { Value::Object(body).to_string() };
        let (mutation, method) = (self.muts[m].name.clone(), self.muts[m].method.clone());
        self.effects.push(Effect::Mutate { mutation, method, url, body, id });
    }

    /// The host's answer to a `Mutate`. `ok` false means the request failed or the status was not 2xx; `text` is then the error message or the
    /// response body (a JSON `message` or `error` field is shown, otherwise the text). On success the answer is stored and `then` runs.
    pub fn mutation_result(&mut self, mutation: &str, id: u32, ok: bool, text: &str) {
        let Some(m) = self.muts.iter().position(|m| m.name == mutation) else { return };
        if self.muts[m].inflight != Some(id) {
            return;
        }
        self.muts[m].inflight = None;
        let targets = self.muts[m].targets.clone();
        let outcome: Result<Vec<(usize, Val)>, String> = if !ok {
            Err(server_message(text))
        } else if targets.is_empty() {
            Ok(vec![])
        } else {
            self.extract_targets(&targets, text)
        };
        if let Some(l) = self.muts[m].loading {
            self.write(l, Val::Bool(false));
        }
        let error = self.muts[m].error;
        match outcome {
            Ok(values) => {
                for (state, v) in values {
                    self.write(state, v);
                }
                if let Some(e) = error {
                    self.write(e, Val::Str(String::new()));
                }
                let then = std::mem::take(&mut self.muts[m].then);
                for a in &then {
                    self.run_action(a, &Value::Null, None);
                }
                self.muts[m].then = then;
            }
            Err(msg) => {
                if let Some(e) = error {
                    self.write(e, Val::Str(msg));
                }
            }
        }
        self.flush();
    }

    /// The host's answer to a `Fetch`. `ok` false means the request failed; `body` is then the error message to show.
    /// On success `body` is the JSON text: the value at `path` is converted to the target state's type and written.
    pub fn resource_result(&mut self, resource: &str, id: u32, ok: bool, body: &str) {
        let Some(r) = self.res.iter().position(|r| r.name == resource) else { return };
        if self.res[r].req != id {
            return; // a newer request is in flight: this answer is stale
        }
        let outcome = if ok { self.extract(r, body) } else { Err(body.to_string()) };
        if let Some(l) = self.res[r].loading {
            self.write(l, Val::Bool(false));
        }
        let error = self.res[r].error;
        match outcome {
            Ok(values) => {
                // all or nothing: a conversion error in any field wrote nothing above
                for (state, v) in values {
                    let v = match (&self.res[r].merge_by, v, &self.state[state]) {
                        (Some(key), Val::List(answer), Val::List(local)) => {
                            let merged = merge_rows(key, &answer, self.res[r].snapshot.as_deref().unwrap_or(&[]), local);
                            self.res[r].snapshot = Some(merged.clone());
                            Val::List(merged)
                        }
                        (_, v, _) => v,
                    };
                    self.write(state, v);
                }
                if let Some(e) = error {
                    self.write(e, Val::Str(String::new()));
                }
            }
            Err(msg) => {
                if let Some(e) = error {
                    self.write(e, Val::Str(msg));
                }
            }
        }
        self.flush();
    }

    /// Why this answer cannot be used for the resource, when it cannot (`resource_result` says it only in the resource's error state).
    pub fn answer_problem(&self, resource: &str, body: &str) -> Option<String> {
        let r = self.res.iter().position(|r| r.name == resource)?;
        self.extract(r, body).err()
    }

    /// Reads every target out of the answer. Nothing is written unless all of them convert.
    fn extract(&self, r: usize, body: &str) -> Result<Vec<(usize, Val)>, String> {
        self.extract_targets(&self.res[r].targets, body)
    }

    fn extract_targets(&self, targets: &[(usize, Vec<String>)], body: &str) -> Result<Vec<(usize, Val)>, String> {
        let whole: Value = serde_json::from_str(body).map_err(|_| "response is not JSON".to_string())?;
        let many = targets.len() > 1;
        let mut out = vec![];
        for (into, path) in targets {
            let v = self.extract_one(*into, path, &whole).map_err(|e| if many { format!("{}: {e}", self.state_decl.keys().nth(*into).cloned().unwrap_or_default()) } else { e })?;
            out.push((*into, v));
        }
        Ok(out)
    }

    fn extract_one(&self, into: usize, path: &[String], whole: &Value) -> Result<Val, String> {
        let mut cur: Value = whole.clone();
        for seg in path {
            cur = match &cur {
                Value::Object(m) => m.get(seg).cloned(),
                Value::Array(a) => seg.parse::<usize>().ok().and_then(|i| a.get(i).cloned()),
                _ => None,
            }
            .ok_or_else(|| format!("'{}' not found in response", path.join(".")))?;
        }
        if let Some(it) = &self.state_items[into] {
            let Value::Array(list) = &cur else { return Err(format!("expected an array in the response, got {}", kind_of(&cur))) };
            let mut out = Vec::with_capacity(list.len());
            for (i, item) in list.iter().enumerate() {
                out.push(strict_item(it, item).map_err(|e| format!("item {i}: {e}"))?);
            }
            return Ok(Val::List(out));
        }
        match (self.state_ty[into].as_str(), &cur) {
            ("string", Value::String(_) | Value::Number(_) | Value::Bool(_)) => Ok(Val::Str(Val::from_json(&cur).text())),
            ("number", Value::Number(n)) => Ok(Val::Num(n.as_f64().unwrap_or(f64::NAN))),
            ("boolean", Value::Bool(b)) => Ok(Val::Bool(*b)),
            (ty, other) => Err(format!("expected a {ty} in the response, got {}", kind_of(other))),
        }
    }

    /// Runs the actions of `event` on `node` with the event payload (JSON object text), then flushes.
    /// Each action sees the writes of the ones before it: state is written immediately, only the UI work is batched.
    pub fn dispatch(&mut self, node: usize, event: &str, payload: &str) {
        if !self.nodes.get(node).map(|n| n.alive && n.mounted).unwrap_or(false) {
            return; // a late event for a node that is gone
        }
        let payload: Value = serde_json::from_str(payload).unwrap_or(Value::Null);
        let (src, scope) = (self.nodes[node].src, self.nodes[node].scope);
        let Some(at) = self.stat[src].on.iter().position(|(e, _)| **e == *event) else { return };
        let acts = std::mem::take(&mut self.stat[src].on[at].1);
        for a in &acts {
            self.run_action(a, &payload, scope);
        }
        self.stat[src].on[at].1 = acts;
        self.flush();
    }

    /// Replaces one field of an object state; the other fields stay.
    /// Writes one field of an object state; `field` may go through nested objects (`owner.name`). The other fields stay.
    fn write_field(&mut self, target: usize, field: &str, value: Value) {
        let mut obj: Value = match &self.state[target] {
            Val::Json(j) => serde_json::from_str(j).unwrap_or(Value::Object(Default::default())),
            _ => Value::Object(Default::default()),
        };
        let segs: Vec<&str> = field.split('.').collect();
        let mut cur = &mut obj;
        for seg in &segs[..segs.len() - 1] {
            if !cur.get(*seg).is_some_and(|v| v.is_object()) {
                if let Some(m) = cur.as_object_mut() {
                    m.insert(seg.to_string(), Value::Object(Default::default()));
                }
            }
            cur = cur.get_mut(*seg).unwrap();
        }
        if let Some(m) = cur.as_object_mut() {
            m.insert(segs[segs.len() - 1].to_string(), value);
        }
        self.write(target, Val::Json(obj.to_string()));
    }

    fn run_action(&mut self, a: &Action, payload: &Value, scope: Option<usize>) {
        match a {
            Action::Set { target, value } => {
                let v = self.eval(value, payload, scope);
                if self.state_ty[*target] == "object" {
                    // a whole object from an event: only the declared fields, each converted to its type
                    let (Some(ItemTy::Object(fields)), Val::Json(j)) = (self.state_items[*target].clone(), &v) else { return };
                    let src: Value = serde_json::from_str(j).unwrap_or(Value::Null);
                    let mut m = serde_json::Map::new();
                    for (f, t) in fields {
                        m.insert(f.clone(), coerce(&t, &src.get(&f).map(Val::from_json).unwrap_or(Val::Null)));
                    }
                    self.write(*target, Val::Json(Value::Object(m).to_string()));
                    return;
                }
                self.write(*target, v);
            }
            Action::Update { target, op, by } => {
                let cur = self.state[*target].clone();
                let next = match op.as_str() {
                    "inc" => Val::Num(cur.num() + by),
                    "dec" => Val::Num(cur.num() - by),
                    _ => Val::Bool(!cur.truthy()),
                };
                self.write(*target, next);
            }
            Action::SetField { target, field, ty, value } => {
                let v = self.eval(value, payload, scope);
                self.write_field(*target, field, coerce(ty, &v));
            }
            Action::UpdateField { target, field, op, by } => {
                let cur = match &self.state[*target] {
                    Val::Json(j) => serde_json::from_str::<Value>(j)
                        .ok()
                        .and_then(|o| field.split('.').try_fold(o, |c, seg| c.get(seg).cloned()))
                        .map(|v| Val::from_json(&v))
                        .unwrap_or(Val::Null),
                    _ => Val::Null,
                };
                let next = match op.as_str() {
                    "inc" => num_json(cur.num() + by),
                    "dec" => num_json(cur.num() - by),
                    _ => Value::Bool(!cur.truthy()),
                };
                self.write_field(*target, field, next);
            }
            Action::Nav(to) => self.effects.push(Effect::Navigate(to.clone())),
            Action::Theme => self.effects.push(Effect::ToggleTheme),
            Action::Run(name) => {
                if let Some(m) = self.muts.iter().position(|m| &m.name == name) {
                    self.start_mutation(m);
                }
            }
            Action::Refetch(name) => {
                if let Some(r) = self.res.iter().position(|r| &r.name == name) {
                    self.start(r, true);
                }
            }
            Action::Append { target, value } => {
                let Some(it) = self.state_items[*target].clone() else { return };
                let item = match (&it, value) {
                    (ItemTy::Scalar(t), ListVal::Scalar(e)) => coerce(t, &self.eval(e, payload, scope)),
                    (ItemTy::Object(fields), ListVal::Object(vals)) => {
                        let mut m = serde_json::Map::new();
                        for (f, t) in fields {
                            let v = vals.iter().find(|(k, _)| k == f).map(|(_, e)| self.eval(e, payload, scope)).unwrap_or(Val::Null);
                            m.insert(f.clone(), coerce(t, &v));
                        }
                        Value::Object(m)
                    }
                    _ => return,
                };
                let mut list = self.list(*target);
                list.push(item);
                self.write(*target, Val::List(list));
            }
            Action::Remove { target, at } => {
                let mut list = self.list(*target);
                if let Some(i) = self.locate(at, payload, scope, &list) {
                    list.remove(i);
                    self.write(*target, Val::List(list));
                }
            }
            Action::SetItem { target, at, field, value } => {
                let Some(it) = self.state_items[*target].clone() else { return };
                let mut list = self.list(*target);
                let Some(i) = self.locate(at, payload, scope, &list) else { return };
                let v = self.eval(value, payload, scope);
                match (&it, field) {
                    (ItemTy::Scalar(t), _) => list[i] = coerce(t, &v),
                    (ItemTy::Object(fields), Some(f)) => {
                        let Some((_, t)) = fields.iter().find(|(k, _)| k == f) else { return };
                        if let Some(o) = list[i].as_object_mut() {
                            o.insert(f.clone(), coerce(t, &v));
                        }
                    }
                    _ => return,
                }
                self.write(*target, Val::List(list));
            }
            Action::Clear { target } => self.write(*target, Val::List(vec![])),
            Action::ListReplace { target, value } => {
                let Some(ItemTy::Scalar(t)) = self.state_items[*target].clone() else { return };
                let items: Vec<Value> = match self.eval(value, payload, scope) {
                    Val::List(l) => l,
                    Val::Json(j) => serde_json::from_str::<Vec<Value>>(&j).unwrap_or_default(),
                    _ => return,
                };
                let list = items.iter().map(|x| coerce(&t, &Val::from_json(x))).collect();
                self.write(*target, Val::List(list));
            }
            Action::SetReplace { target, value, sep } => {
                let Some(ItemTy::Scalar(t)) = self.state_items[*target].clone() else { return };
                let parts: Vec<String> = match self.eval(value, payload, scope) {
                    // an event's list (string[] / number[]) is taken as it is
                    Val::List(l) => l.iter().map(|x| Val::from_json(x).text()).collect(),
                    Val::Json(j) if j.starts_with('[') => serde_json::from_str::<Vec<Value>>(&j).unwrap_or_default().iter().map(|x| Val::from_json(x).text()).collect(),
                    other => other.text().split(sep.as_str()).map(String::from).collect(),
                };
                let mut list: Vec<Value> = vec![];
                for part in parts.iter().map(|p| p.trim()).filter(|p| !p.is_empty()) {
                    if t == "number" && !part.parse::<f64>().is_ok_and(f64::is_finite) {
                        continue;
                    }
                    let item = coerce(&t, &Val::Str(part.to_string()));
                    if !list.iter().any(|x| Val::from_json(x) == Val::from_json(&item)) {
                        list.push(item);
                    }
                }
                self.write(*target, Val::List(list));
            }
            Action::SetOp { target, op, value } => {
                let Some(ItemTy::Scalar(t)) = self.state_items[*target].clone() else { return };
                let v = self.eval(value, payload, scope);
                let item = coerce(&t, &v);
                let mut list = self.list(*target);
                let pos = list.iter().position(|x| Val::from_json(x) == Val::from_json(&item));
                match (op, pos) {
                    (SetOpKind::Add, None) | (SetOpKind::Toggle, None) => list.push(item),
                    (SetOpKind::Remove, Some(i)) | (SetOpKind::Toggle, Some(i)) => {
                        list.remove(i);
                    }
                    _ => return,
                }
                self.write(*target, Val::List(list));
            }
        }
    }

    fn list(&self, state: usize) -> Vec<Value> {
        match &self.state[state] {
            Val::List(l) => l.clone(),
            _ => vec![],
        }
    }

    /// The position an action means. An index that is not a whole number inside the list, or a `where` nothing matches, is ignored.
    fn locate(&self, at: &At, payload: &Value, scope: Option<usize>, list: &[Value]) -> Option<usize> {
        match at {
            At::Index(e) => self.index(e, payload, scope, list.len()),
            At::Where(conds) => {
                let want: Vec<(&String, Val)> = conds.iter().map(|(k, e)| (k, self.eval(e, payload, scope))).collect();
                list.iter().position(|item| want.iter().all(|(k, v)| item.get(k.as_str()).map(Val::from_json).as_ref() == Some(v)))
            }
        }
    }

    /// An index that is not a whole number inside the list is ignored.
    fn index(&self, e: &Expr, payload: &Value, scope: Option<usize>, len: usize) -> Option<usize> {
        let n = self.eval(e, payload, scope).num();
        (n.fract() == 0.0 && n >= 0.0 && (n as usize) < len).then_some(n as usize)
    }

    pub fn take_ops(&mut self) -> Vec<u32> {
        self.ops_total += self.ops.len();
        // the array texts of the flush before this one were applied by the host long ago: free them. This flush's stay until the next call
        // (the host reads them through take_strings after this).
        for id in std::mem::replace(&mut self.json_prev, std::mem::take(&mut self.json_live)) {
            self.strings[id as usize] = String::new();
            self.json_free.push(id);
        }
        std::mem::take(&mut self.ops)
    }
    /// Strings interned since the last call (ids continue where the previous batch ended).
    pub fn take_strings(&mut self) -> Vec<String> {
        let out = self.strings[self.sent_strings..].to_vec();
        self.sent_strings = self.strings.len();
        out
    }
    /// Slots whose text was replaced since the last call: the host sets `strings[id] = text` before applying the ops.
    pub fn take_reused(&mut self) -> Vec<(u32, String)> {
        std::mem::take(&mut self.reused)
    }
    pub fn take_effects(&mut self) -> Vec<Effect> {
        std::mem::take(&mut self.effects)
    }
    pub fn state_value(&self, name: &str) -> Option<Val> {
        let i = self.state_decl.keys().position(|k| k == name)?;
        self.state.get(i).cloned()
    }
    /// The current value of a state as JSON (a host reads it, for example to keep a shared state when it shows another page).
    pub fn state_json(&self, name: &str) -> Option<Value> {
        self.state_value(name).map(|v| v.to_json())
    }
    /// Who reads which state, for the developer tools' reactivity graph: one entry per live reactive site and state it depends
    /// on: the state's name, the live node, the artifact node it was made from, what it drives (a prop's name, "text",
    /// "visible" or "each") and whether the node is on screen.
    pub fn debug_reads(&self) -> Value {
        let names: Vec<&String> = self.state_decl.keys().collect();
        let mut out = vec![];
        for (sid, site) in self.sites.iter().enumerate() {
            if site.dead || !self.nodes.get(site.node).is_some_and(|n| n.alive) {
                continue;
            }
            let what = match site.kind {
                SiteKind::Prop(k) => self.stat[site.src].prop_names.get(k).map_or("", |n| n),
                SiteKind::Text => "text",
                SiteKind::Visible => "visible",
                SiteKind::Each => "each",
            };
            for &d in &self.stat[site.src].protos[site.pi].deps {
                out.push(serde_json::json!({ "state": names.get(d), "node": site.node, "src": site.src, "what": what, "shown": self.nodes[site.node].mounted, "site": sid }));
            }
        }
        Value::Array(out)
    }
    /// The artifact node a live node was made from (the screen editor finds its source pointer from it); None for no live node.
    pub fn debug_src(&self, id: usize) -> Option<usize> {
        self.nodes.get(id).filter(|n| n.alive).map(|n| n.src)
    }
    /// Sets a state from outside the document (the developer tools): the value must be of the state's type, as for a resource
    /// answer (an object is fitted to its fields). What shows the state updates; take the ops after.
    pub fn set_state_json(&mut self, name: &str, json: &str) -> Result<(), String> {
        let i = self.state_decl.keys().position(|k| k == name).ok_or_else(|| format!("there is no state '{name}'"))?;
        let v: Value = serde_json::from_str(json).map_err(|e| format!("not JSON: {e}"))?;
        let val = if self.state_ty[i] == "object" {
            let fields = self.state_decl.values().nth(i).and_then(|d| d.get("fields")).cloned().unwrap_or(Value::Null);
            match &v {
                Value::Object(_) => Val::Json(coerce_shape(&serde_json::json!({ "type": "object", "fields": fields }), &v).to_string()),
                other => return Err(format!("'{name}' is an object, not {}", kind_of(other))),
            }
        } else {
            self.extract_one(i, &[], &v).map_err(|e| e.replace(" in the response", ""))?
        };
        self.write(i, val);
        self.flush();
        Ok(())
    }
}

fn kind_of(v: &Value) -> &'static str {
    match v {
        Value::Null => "null",
        Value::Bool(_) => "a boolean",
        Value::Number(_) => "a number",
        Value::String(_) => "a string",
        Value::Array(_) => "an array",
        Value::Object(_) => "an object",
    }
}

fn item_ty(v: Option<&Value>) -> Result<ItemTy, String> {
    match v {
        Some(Value::String(t)) => Ok(ItemTy::Scalar(t.clone())),
        Some(Value::Object(o)) => {
            let f = o.get("fields").and_then(|f| f.as_object()).ok_or("array 'items' needs fields")?;
            // a nested field keeps its declaration as JSON text ({"type":"array",...}): coerce and strict_scalar read it
            Ok(ItemTy::Object(f.iter().map(|(k, t)| (k.clone(), t.as_str().map(String::from).unwrap_or_else(|| t.to_string()))).collect()))
        }
        _ => Err("array state without 'items'".into()),
    }
}

/// Converts a value to the declared type for storing in an array (never fails: events carry loosely typed payloads).
fn coerce(ty: &str, v: &Val) -> Value {
    if ty.starts_with('{') {
        let shape: Value = serde_json::from_str(ty).unwrap_or(Value::Null);
        return coerce_shape(&shape, &v.to_json());
    }
    match ty {
        // NaN and infinity (from text like "abc" or "1e400") become 0: a number list never holds null
        "number" => num_json(if v.num().is_finite() { v.num() } else { 0.0 }),
        "boolean" => Value::Bool(v.truthy()),
        _ => Value::String(v.text()),
    }
}

/// A nested field's declaration: "string" | {"type":"array","items":X} | {"type":"object","fields":{..}} | {"fields":{..}} (items).
fn shape_kind(s: &Value) -> &str {
    s.as_str().unwrap_or_else(|| s.get("type").and_then(|t| t.as_str()).unwrap_or("object"))
}
/// The empty value of a shape: "", 0, false, [] or an object of empty fields.
fn default_of(s: &Value) -> Value {
    match shape_kind(s) {
        "number" => Value::from(0),
        "boolean" => Value::Bool(false),
        "array" => Value::Array(vec![]),
        "object" => Value::Object(s["fields"].as_object().into_iter().flatten().map(|(k, f)| (k.clone(), default_of(f))).collect()),
        _ => Value::String(String::new()),
    }
}
/// Loose conversion to a nested shape (user and event values): only declared fields, each converted; a missing one gets its empty value.
fn coerce_shape(s: &Value, v: &Value) -> Value {
    match shape_kind(s) {
        "array" => Value::Array(v.as_array().into_iter().flatten().map(|x| coerce_shape(&s["items"], x)).collect()),
        "object" => Value::Object(
            s["fields"].as_object().into_iter().flatten().map(|(k, f)| (k.clone(), v.get(k).map(|x| coerce_shape(f, x)).unwrap_or_else(|| default_of(f)))).collect(),
        ),
        t => coerce(t, &Val::from_json(v)),
    }
}
/// Strict conversion to a nested shape (server answers): every declared field must be there with the right type.
fn strict_shape(s: &Value, v: &Value) -> Result<Value, String> {
    match shape_kind(s) {
        "array" => {
            let a = v.as_array().ok_or_else(|| format!("expected a list, got {}", kind_of(v)))?;
            a.iter().enumerate().map(|(i, x)| strict_shape(&s["items"], x).map_err(|e| format!("item {i}: {e}"))).collect::<Result<Vec<_>, _>>().map(Value::Array)
        }
        "object" => {
            let o = v.as_object().ok_or_else(|| format!("expected an object, got {}", kind_of(v)))?;
            let mut m = serde_json::Map::new();
            for (k, f) in s["fields"].as_object().into_iter().flatten() {
                let x = o.get(k).ok_or_else(|| format!("missing '{k}'"))?;
                m.insert(k.clone(), strict_shape(f, x).map_err(|e| format!("'{k}': {e}"))?);
            }
            Ok(Value::Object(m))
        }
        t => strict_scalar(t, v),
    }
}

/// Converts one item of a server answer: strict about numbers and booleans, text accepts any scalar.
fn strict_scalar(ty: &str, v: &Value) -> Result<Value, String> {
    if ty.starts_with('{') {
        let shape: Value = serde_json::from_str(ty).unwrap_or(Value::Null);
        return strict_shape(&shape, v);
    }
    match (ty, v) {
        ("string", Value::String(_)) => Ok(v.clone()),
        ("string", Value::Number(_) | Value::Bool(_)) => Ok(Value::String(Val::from_json(v).text())),
        ("number", Value::Number(n)) => Ok(num_json(n.as_f64().unwrap_or(f64::NAN))),
        ("boolean", Value::Bool(_)) => Ok(v.clone()),
        _ => Err(format!("expected a {ty}, got {}", kind_of(v))),
    }
}

fn strict_item(it: &ItemTy, v: &Value) -> Result<Value, String> {
    match it {
        ItemTy::Scalar(t) => strict_scalar(t, v),
        ItemTy::Object(fields) => {
            let o = v.as_object().ok_or_else(|| format!("expected an object, got {}", kind_of(v)))?;
            let mut m = serde_json::Map::new();
            for (f, t) in fields {
                let fv = o.get(f).ok_or_else(|| format!("missing '{f}'"))?;
                m.insert(f.clone(), strict_scalar(t, fv).map_err(|e| format!("'{f}': {e}"))?);
            }
            Ok(Value::Object(m))
        }
    }
}

fn compile(v: &Json, st: &HashMap<String, usize>, scope: Option<&str>) -> Result<Expr, String> {
    if let Some(path) = v.get("bind").and_then(|b| b.as_str()) {
        let mut parts = path.split('.');
        let head = parts.next();
        if let (Some(h), Some(sc)) = (head, scope) {
            if path == "index" {
                return Ok(Expr::Index);
            }
            if h == sc {
                return Ok(Expr::Item(parts.map(String::from).collect()));
            }
        }
        return match head {
            Some("state") => {
                let h = parts.next().unwrap_or("");
                let i = *st.get(h).ok_or_else(|| format!("unknown state '{h}'"))?;
                let rest: Vec<&str> = parts.collect();
                Ok(if rest.is_empty() { Expr::State(i) } else { Expr::StateField(i, rest.join(".")) })
            }
            Some("event") => Ok(Expr::Event(parts.collect::<Vec<_>>().join("."))),
            _ => Err(format!("bad binding '{path}'")),
        };
    }
    if let Some(name) = v.get("fn").and_then(|f| f.as_str()) {
        #[cfg(not(feature = "matches"))]
        if name == "matches" {
            return Err("this page uses matches, which needs the full runtime (pkg-esm/full/agui_runtime_bg.wasm)".into());
        }
        #[cfg(feature = "matches")]
        if name == "matches" {
            let args = v.get("args").and_then(|a| a.as_list()).filter(|a| a.len() == 2).ok_or("matches needs 2 args")?;
            let pat = args[1].as_str().ok_or("the pattern of matches must be text")?;
            let re = regex_lite::Regex::new(&format!("^(?:{pat})$")).map_err(|e| format!("bad pattern: {e}"))?;
            return Ok(Expr::Matches(Box::new(compile(&args[0], st, scope)?), re));
        }
        let f = func(name).ok_or_else(|| format!("unknown function '{name}'"))?;
        let args = v.get("args").and_then(|a| a.as_list()).ok_or("expression without args")?;
        return Ok(Expr::Call(f, args.iter().map(|a| compile(a, st, scope)).collect::<Result<_, _>>()?));
    }
    Ok(Expr::Lit(Val::of(v)))
}

/// The text to show for a failed request: a JSON `message` or `error` field of the answer, else the text itself (cut to 200 characters).
fn server_message(text: &str) -> String {
    if let Ok(Value::Object(m)) = serde_json::from_str::<Value>(text) {
        for k in ["message", "error"] {
            if let Some(Value::String(s)) = m.get(k) {
                return s.chars().take(200).collect();
            }
        }
    }
    let t = text.trim();
    if t.is_empty() { "request failed".to_string() } else { t.chars().take(200).collect() }
}

fn compile_action(a: &Json, st: &HashMap<String, usize>, items: &[Option<ItemTy>], scope: Option<&str>) -> Result<Action, String> {
    let name = a.get("action").and_then(|x| x.as_str()).ok_or("action without a name")?;
    // `target` is a state name, or `state.field` for one field of an object state
    let target_full = || -> Result<(usize, Option<String>), String> {
        let t = a.get("target").and_then(|x| x.as_str()).ok_or("action without target")?;
        let (head, field) = match t.split_once('.') {
            Some((h, f)) => (h, Some(f.to_string())),
            None => (t, None),
        };
        st.get(head).copied().map(|i| (i, field)).ok_or_else(|| format!("unknown state '{head}'"))
    };
    let target = || -> Result<usize, String> { Ok(target_full()?.0) };
    let expr = |k: &str| -> Result<Expr, String> { compile(a.get(k).ok_or_else(|| format!("{name} without {k}"))?, st, scope) };
    let at = || -> Result<At, String> {
        match a.get("where") {
            Some(w) => {
                let m = w.as_obj().ok_or("where must be an object")?;
                Ok(At::Where(m.iter().map(|(k, v)| Ok((k.to_string(), compile(v, st, scope)?))).collect::<Result<_, String>>()?))
            }
            None => Ok(At::Index(expr("index")?)),
        }
    };
    Ok(match name {
        "state.set" | "state.update" if target_full()?.1.is_some() => {
            let (t, field) = target_full()?;
            let field = field.unwrap();
            let ty = match &items[t] {
                Some(ItemTy::Object(fields)) => {
                    // owner.name: the first field's declaration, then down through nested objects
                    let mut segs = field.split('.');
                    let first = segs.next().unwrap_or("");
                    let top = fields.iter().find(|(f, _)| f == first).map(|(_, ty)| ty.clone()).ok_or_else(|| format!("state has no field '{field}'"))?;
                    let rest: Vec<&str> = segs.collect();
                    if rest.is_empty() {
                        top
                    } else {
                        let mut cur: Value = serde_json::from_str(&top).map_err(|_| format!("'{first}' is not an object"))?;
                        for seg in rest {
                            cur = cur["fields"].get(seg).cloned().ok_or_else(|| format!("state has no field '{field}'"))?;
                        }
                        cur.as_str().map(String::from).unwrap_or_else(|| cur.to_string())
                    }
                }
                _ => return Err(format!("'{field}': this state is not an object")),
            };
            if name == "state.set" {
                Action::SetField { target: t, field, ty, value: expr("value")? }
            } else {
                Action::UpdateField { target: t, field, op: a.get("op").and_then(|x| x.as_str()).unwrap_or("inc").to_string(), by: a.get("by").and_then(|x| x.as_f64()).unwrap_or(1.0) }
            }
        }
        "state.set" => Action::Set { target: target()?, value: expr("value")? },
        "state.update" => Action::Update {
            target: target()?,
            op: a.get("op").and_then(|x| x.as_str()).unwrap_or("inc").to_string(),
            by: a.get("by").and_then(|x| x.as_f64()).unwrap_or(1.0),
        },
        "nav.go" => Action::Nav(a.get("to").and_then(|x| x.as_str()).unwrap_or("").to_string()),
        "theme.toggle" => Action::Theme,
        "mutation.run" => Action::Run(a.get("mutation").and_then(|x| x.as_str()).unwrap_or("").to_string()),
        "resource.refetch" => Action::Refetch(a.get("resource").and_then(|x| x.as_str()).unwrap_or("").to_string()),
        "list.append" => {
            let t = target()?;
            let v = a.get("value").ok_or("list.append without value")?;
            let value = match items[t] {
                Some(ItemTy::Object(_)) if v.as_obj().is_some() && v.get("bind").is_none() && v.get("fn").is_none() => {
                    ListVal::Object(v.as_obj().unwrap().iter().map(|(k, x)| Ok((k.to_string(), compile(x, st, scope)?))).collect::<Result<_, String>>()?)
                }
                _ => ListVal::Scalar(compile(v, st, scope)?),
            };
            Action::Append { target: t, value }
        }
        "list.remove" => Action::Remove { target: target()?, at: at()? },
        "list.set" => Action::SetItem { target: target()?, at: at()?, field: a.get("field").and_then(|f| f.as_str()).map(String::from), value: expr("value")? },
        "list.clear" | "set.clear" => Action::Clear { target: target()? },
        "set.add" | "set.remove" | "set.toggle" => Action::SetOp {
            target: target()?,
            op: match name { "set.add" => SetOpKind::Add, "set.remove" => SetOpKind::Remove, _ => SetOpKind::Toggle },
            value: expr("value")?,
        },
        "list.replace" => Action::ListReplace { target: target()?, value: expr("value")? },
        "set.replace" => Action::SetReplace { target: target()?, value: expr("value")?, sep: a.get("separator").and_then(|x| x.as_str()).unwrap_or(",").to_string() },
        other => return Err(format!("unknown action '{other}'")),
    })
}

#[cfg(test)]
mod tests;
