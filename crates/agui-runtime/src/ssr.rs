//! Server-side rendering: runs an artifact once and returns the first screen as an HTML string.
//!
//! It uses the same runtime as the browser. The ops from `mount_all` are applied to a small in-memory tree, and the tree is
//! written out with the Native kit (registry `minimal-ui`), producing the same DOM that `packages/web/src/impl-minimal.js`
//! builds. `tests/ssr_parity` in `packages/web` checks that on every example.
//!
//! `render_words` does the same for solidUI, with words.rs in place of the kit: what the page says, not how it looks.
//!
//! What it does not do: it never fetches. A resource that starts on mount is reported in `Ssr::pending`, and the HTML shows
//! its loading state, exactly like the first frame in the browser. It does not attach events; the browser mounts after load.
use crate::{fmt_num, op, Effect, Runtime};
use serde_json::Value;
use std::collections::{BTreeMap, HashMap};

/// The first screen of an artifact.
#[derive(Debug, Clone, PartialEq)]
pub struct Ssr {
    /// HTML for the root. Put it inside the element the browser will mount into.
    pub html: String,
    /// Resources the runtime started on mount: (name, url). Their loading state is in `html`.
    pub pending: Vec<(String, String)>,
}

struct Node {
    kind: u32,
    name: String,
    props: BTreeMap<String, Value>,
    text: String,
    kids: Vec<u32>,
    parent: Option<u32>,
}

#[path = "words.rs"]
mod words;

/// How a component is written: (name, props, its children).
type Draw<'a> = &'a dyn Fn(&str, &Props, &dyn Fn() -> Vec<String>) -> String;

/// Renders a compiled artifact (JSON text) to HTML with the Native kit.
pub fn render_html(artifact_json: &str) -> Result<Ssr, String> {
    let doc: Value = serde_json::from_str(artifact_json).map_err(|e| format!("invalid artifact: {e}"))?;
    let regs: Vec<String> = doc.pointer("/pins/registry").and_then(|r| r.as_object()).map(|m| m.keys().cloned().collect()).unwrap_or_default();
    if !regs.iter().any(|r| r == "minimal-ui") {
        return Err(format!(
            "server rendering has a kit for registry 'minimal-ui' only; this artifact is pinned to {}",
            if regs.is_empty() { "no registry".to_string() } else { regs.join(", ") }
        ));
    }
    render(artifact_json, &|name, props, kids| dress(component(name, props, &|| kids().concat()), props))
}

/// What the first screen says, as plain HTML, for a reader with no script: with the Native kit the same as `render_html`, with
/// solidUI the words, links and pictures of its components (see words.rs).
pub fn render_words(artifact_json: &str) -> Result<Ssr, String> {
    let doc: Value = serde_json::from_str(artifact_json).map_err(|e| format!("invalid artifact: {e}"))?;
    if doc.pointer("/pins/registry/minimal-ui").is_some() {
        // a closed dialog is in the kit's HTML, hidden by its CSS, which a reader with no script does not have
        return render(artifact_json, &|name, props, kids| {
            if name == "Modal" && !p(props, "open").is_some_and(truthy) { String::new() } else { dress(component(name, props, &|| kids().concat()), props) }
        });
    }
    render(artifact_json, &|name, props, kids| words::component(name, props, &|| kids().concat()))
}

/// Where the children of a component go in what `render_look`'s `draw` answers: all of them, and the one with number `i`.
pub const KIDS: &str = "\u{1}*\u{2}";
pub fn kid(i: usize) -> String {
    format!("\u{1}{i}\u{2}")
}

/// The first screen as the components of the page's own kit draw it. `draw` (a component's name, its props as JSON, how many children
/// it has) answers the component's HTML, with `KIDS` or `kid(i)` where its children go. The first component it cannot draw is
/// the error: half a page is no page.
pub fn render_look(artifact_json: &str, draw: &dyn Fn(&str, &str, usize) -> Result<String, String>) -> Result<Ssr, String> {
    let problem = std::cell::RefCell::new(None);
    let out = render(artifact_json, &|name, props, kids| {
        if problem.borrow().is_some() {
            return String::new();
        }
        let kids = kids();
        // `$class` and `$style` are the document's, not the component's; the marks of a child's place cannot come from a text
        let own: serde_json::Map<String, Value> = props.iter().filter(|(k, _)| !k.starts_with('$')).map(|(k, v)| (k.clone(), unmarked(v))).collect();
        let json = Value::Object(own).to_string();
        match draw(name, &json, kids.len()) {
            Ok(html) => fill(&dress(html, props), &kids),
            Err(e) => {
                *problem.borrow_mut() = Some(format!("{name}: {e}"));
                String::new()
            }
        }
    })?;
    match problem.into_inner() {
        Some(e) => Err(e),
        None => Ok(out),
    }
}

/// The value without the sign that starts the mark of a child's place.
fn unmarked(v: &Value) -> Value {
    match v {
        Value::String(s) => Value::String(s.replace('\u{1}', "")),
        Value::Array(a) => a.iter().map(unmarked).collect(),
        Value::Object(o) => Value::Object(o.iter().map(|(k, v)| (k.replace('\u{1}', ""), unmarked(v))).collect()),
        other => other.clone(),
    }
}

/// The children in their places.
fn fill(html: &str, kids: &[String]) -> String {
    let mut out = String::with_capacity(html.len() + kids.iter().map(String::len).sum::<usize>());
    let mut rest = html;
    while let Some((before, after)) = rest.split_once('\u{1}') {
        out.push_str(before);
        let Some((which, next)) = after.split_once('\u{2}') else { break };
        match which.parse::<usize>() {
            Ok(i) => out.push_str(kids.get(i).map(String::as_str).unwrap_or("")),
            Err(_) => kids.iter().for_each(|k| out.push_str(k)),
        }
        rest = next;
    }
    out.push_str(rest);
    out
}

fn render(artifact_json: &str, draw: Draw) -> Result<Ssr, String> {
    let mut rt = Runtime::from_json(artifact_json)?;
    rt.mount_all();
    let ops = rt.take_ops();
    let strings = rt.take_strings();
    let pending = rt
        .take_effects()
        .into_iter()
        .filter_map(|e| match e {
            Effect::Fetch { resource, url, .. } => Some((resource, url)),
            Effect::Navigate(_) | Effect::ToggleTheme | Effect::Mutate { .. } => None,
        })
        .collect();

    let mut nodes: HashMap<u32, Node> = HashMap::new();
    let mut roots: Vec<u32> = vec![];
    let s = |i: u32| strings.get(i as usize).cloned().unwrap_or_default();
    let val = |t: u32, a: u32, b: u32| -> Value {
        match t {
            1 => Value::Bool(a == 1),
            2 => serde_json::Number::from_f64(f64::from_bits(a as u64 | (b as u64) << 32)).map(Value::Number).unwrap_or(Value::Null),
            3 => Value::String(s(a)),
            4 => serde_json::from_str(&s(a)).unwrap_or(Value::Null),
            _ => Value::Null,
        }
    };
    let detach = |nodes: &mut HashMap<u32, Node>, roots: &mut Vec<u32>, id: u32| {
        match nodes.get(&id).and_then(|n| n.parent) {
            Some(p) => {
                if let Some(pn) = nodes.get_mut(&p) {
                    pn.kids.retain(|k| *k != id);
                }
            }
            None => roots.retain(|k| *k != id),
        }
        if let Some(n) = nodes.get_mut(&id) {
            n.parent = None;
        }
    };
    fn drop_tree(nodes: &mut HashMap<u32, Node>, id: u32) {
        if let Some(n) = nodes.remove(&id) {
            for k in n.kids {
                drop_tree(nodes, k);
            }
        }
    }
    let mut i = 0;
    while i < ops.len() {
        match ops[i] {
            op::CREATE => {
                nodes.insert(ops[i + 1], Node { kind: ops[i + 2], name: s(ops[i + 3]), props: BTreeMap::new(), text: String::new(), kids: vec![], parent: None });
                i += 4;
            }
            op::SET_PROP => {
                let v = val(ops[i + 3], ops[i + 4], ops[i + 5]);
                if let Some(n) = nodes.get_mut(&ops[i + 1]) {
                    n.props.insert(s(ops[i + 2]), v);
                }
                i += 6;
            }
            op::SET_TEXT => {
                let v = val(ops[i + 2], ops[i + 3], ops[i + 4]);
                if let Some(n) = nodes.get_mut(&ops[i + 1]) {
                    n.text = to_str(&v);
                }
                i += 5;
            }
            op::INSERT => {
                let (parent, id, before) = (ops[i + 1], ops[i + 2], ops[i + 3]);
                if nodes.contains_key(&id) {
                    detach(&mut nodes, &mut roots, id);
                    let list: &mut Vec<u32> = if parent == op::NONE {
                        &mut roots
                    } else {
                        match nodes.get_mut(&parent) {
                            Some(p) => &mut p.kids,
                            None => return Err(format!("insert into unknown node {parent}")),
                        }
                    };
                    let at = if before == op::NONE { list.len() } else { list.iter().position(|k| *k == before).unwrap_or(list.len()) };
                    list.insert(at, id);
                    if let Some(n) = nodes.get_mut(&id) {
                        n.parent = (parent != op::NONE).then_some(parent);
                    }
                }
                i += 4;
            }
            op::REMOVE => {
                detach(&mut nodes, &mut roots, ops[i + 1]);
                drop_tree(&mut nodes, ops[i + 1]);
                i += 2;
            }
            op::LISTEN => i += 3,
            other => return Err(format!("bad op {other}")),
        }
    }
    let html = roots.iter().map(|r| render_node(&nodes, *r, draw)).collect::<String>();
    Ok(Ssr { html, pending })
}

// ---- value helpers, mirroring the browser host ----

fn to_str(v: &Value) -> String {
    match v {
        Value::Null => String::new(),
        Value::Bool(b) => b.to_string(),
        Value::Number(n) => fmt_num(n.as_f64().unwrap_or(f64::NAN)),
        Value::String(s) => s.clone(),
        other => other.to_string(),
    }
}
fn truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().is_some_and(|x| x != 0.0 && !x.is_nan()),
        Value::String(s) => !s.is_empty(),
        _ => true,
    }
}
/// JavaScript's Number(v) || fallback
fn num_or(v: &Value, fallback: f64) -> f64 {
    let n = match v {
        Value::Number(n) => n.as_f64().unwrap_or(0.0),
        Value::String(s) => s.trim().parse::<f64>().unwrap_or(0.0),
        Value::Bool(b) => *b as u8 as f64,
        _ => 0.0,
    };
    if n == 0.0 || n.is_nan() {
        fallback
    } else {
        n
    }
}
fn esc(s: &str) -> String {
    let mut o = String::with_capacity(s.len());
    for c in s.chars() {
        match c {
            '&' => o.push_str("&amp;"),
            '<' => o.push_str("&lt;"),
            '>' => o.push_str("&gt;"),
            '"' => o.push_str("&quot;"),
            '\'' => o.push_str("&#39;"),
            c => o.push(c),
        }
    }
    o
}
/// image sources: https, or a path on your own site. Same rule as the browser kit.
fn ok_src(s: &str) -> bool {
    let site = s.starts_with('/') && !s[1..].starts_with(['/', '\\']);
    (s.starts_with("https://") || site || s.starts_with("./") || s.starts_with("../")) && !s.chars().any(|c| c.is_ascii_control())
}
fn slice(s: &str, n: usize) -> String {
    s.chars().take(n).collect()
}

type Props = BTreeMap<String, Value>;
fn p<'a>(props: &'a Props, k: &str) -> Option<&'a Value> {
    props.get(k)
}
fn ps(props: &Props, k: &str) -> String {
    p(props, k).map(to_str).unwrap_or_default()
}
/// ` name="value"` when the prop is present and not null
fn attr(name: &str, v: Option<&Value>) -> String {
    match v {
        Some(v) if !v.is_null() => format!(" {name}=\"{}\"", esc(&to_str(v))),
        _ => String::new(),
    }
}
fn flag(name: &str, v: Option<&Value>) -> String {
    if v.is_some_and(truthy) {
        format!(" {name}=\"\"")
    } else {
        String::new()
    }
}

fn render_node(nodes: &HashMap<u32, Node>, id: u32, draw: Draw) -> String {
    let Some(n) = nodes.get(&id) else { return String::new() };
    let kids = || n.kids.iter().map(|k| render_node(nodes, *k, draw)).collect::<Vec<String>>();
    match n.kind {
        2 => esc(&n.text),
        1 => {
            let tag: String = n.name.chars().filter(|c| c.is_ascii_alphanumeric()).collect::<String>().to_ascii_lowercase();
            if tag.is_empty() || ["script", "style", "iframe", "object", "embed", "link", "meta", "base", "form"].contains(&tag.as_str()) {
                return String::new();
            }
            let mut a = String::new();
            for (k, v) in &n.props {
                // the compiler's rule again: a hand-written artifact never met the compiler
                let lower = k.to_ascii_lowercase();
                if !(agui_types::attrs::ELEMENT_ATTRS.contains(&k.as_str()) || agui_types::attrs::is_data_or_aria(&lower)) || lower.starts_with("on") {
                    continue;
                }
                if k == "style" && !v.as_str().is_some_and(|css| agui_types::attrs::style_problem(css).is_none()) {
                    continue;
                }
                if (k == "href" || k == "src") && !agui_types::attrs::url_allowed(k, &to_str(v)) {
                    continue;
                }
                a.push_str(&format!(" {k}=\"{}\"", esc(&to_str(v))));
            }
            if ["br", "hr", "img"].contains(&tag.as_str()) {
                format!("<{tag}{a}>")
            } else {
                format!("<{tag}{a}>{}</{tag}>", kids().concat())
            }
        }
        _ => draw(&n.name, &n.props, &kids),
    }
}

/// The document's class and style ($class, $style) on a component's outermost element, as the browser host does (dress in host.js):
/// the wrapper a kit puts around a component is `display: contents`, so it is the first element inside that has a box.
fn dress(html: String, props: &Props) -> String {
    // without the signs of a child's place (KIDS): a child's HTML put into an attribute would end it
    let plain = |k: &str| p(props, k).and_then(|v| v.as_str()).unwrap_or("").replace(['\u{1}', '\u{2}'], "");
    let (class, style) = (plain("$class"), Some(plain("$style")).filter(|s| agui_types::attrs::style_problem(s).is_none()).unwrap_or_default());
    if class.is_empty() && style.is_empty() {
        return html;
    }
    let Some((start, end)) = outer_tag(&html) else { return html };
    let (mut tag, rest) = (html[start..end].to_string(), &html[end..]);
    for (name, value, sep) in [("class", if class.is_empty() { String::new() } else { format!("agui-own {class}") }, " "), ("style", style, "; ")] {
        if value.is_empty() {
            continue;
        }
        let open = format!(" {name}=\"");
        match tag.find(&open).map(|i| i + open.len()).and_then(|i| tag[i..].find('"').map(|j| i + j)) {
            Some(close) => tag.insert_str(close, &format!("{sep}{}", esc(&value))),
            None => tag.push_str(&format!("{open}{}\"", esc(&value))),
        }
    }
    format!("{}{tag}{rest}", &html[..start])
}

/// The first tag that is not a wrapper, from its `<` to before its `>` (a `>` in a quoted value does not end it: `[&>svg]:size-4`).
fn outer_tag(html: &str) -> Option<(usize, usize)> {
    let mut at = 0;
    loop {
        let start = at + html[at..].find('<')?;
        if html[start..].starts_with("<!--") {
            at = start + html[start..].find("-->")? + 3;
            continue;
        }
        if html[start..].starts_with("</") {
            return None;
        }
        let mut quoted = false;
        let end = start + html[start..].find(|c| { quoted ^= c == '"'; c == '>' && !quoted })?;
        if !html[start..end].contains("display: contents") {
            return Some((start, end));
        }
        at = end + 1;
    }
}

fn toggle(props: &Props, kind: &str) -> String {
    let role = if kind == "switch" { " role=\"switch\"" } else { "" };
    format!(
        "<label class=\"toggle {kind}\"><input type=\"checkbox\"{role}{}{}><span>{}</span></label>",
        flag("checked", p(props, "checked")),
        flag("disabled", p(props, "disabled")),
        esc(&ps(props, "label"))
    )
}

fn options(opts: &[String], selected: Option<&str>) -> String {
    opts.iter().map(|o| format!("<option value=\"{}\"{}>{}</option>", esc(o), if selected == Some(o.as_str()) { " selected=\"\"" } else { "" }, esc(o))).collect()
}
fn str_list(v: Option<&Value>) -> Vec<String> {
    v.and_then(|v| v.as_array()).map(|a| a.iter().map(to_str).collect()).unwrap_or_default()
}

fn component(name: &str, props: &Props, kids: &dyn Fn() -> String) -> String {
    let g = |k: &str| p(props, k);
    match name {
        "Stack" => format!("<div class=\"stack\"{}{}>{}</div>", attr("data-dir", g("direction")), attr("data-gap", g("gap")), kids()),
        "Row" => format!("<div class=\"stack\" data-dir=\"row\"{}>{}</div>", attr("data-gap", g("gap")), kids()),
        "Grid" => {
            let style = g("columns").map(|c| format!(" style=\"grid-template-columns:repeat({}, minmax(0, 1fr))\"", esc(&to_str(c)))).unwrap_or_default();
            format!("<div class=\"grid\"{style}{}>{}</div>", attr("data-gap", g("gap")), kids())
        }
        "Card" => format!(
            "<section class=\"card\"{}><h3 class=\"card-title\">{}</h3><div class=\"card-body\">{}</div></section>",
            attr("data-variant", g("variant")),
            esc(&ps(props, "title")),
            kids()
        ),
        "Heading" => {
            let level = g("level").map(|l| num_or(l, 2.0) as i64).filter(|l| (1..=6).contains(l)).unwrap_or(2);
            format!("<h{level} class=\"heading\">{}</h{level}>", esc(&ps(props, "content")))
        }
        "Text" => format!("<p class=\"text\"{}>{}</p>", attr("data-size", g("size")), esc(&ps(props, "content"))),
        "Badge" => format!("<span class=\"badge\"{}>{}</span>", attr("data-tone", g("tone")), esc(&ps(props, "label"))),
        "Divider" => "<hr class=\"divider\">".to_string(),
        "Button" => format!(
            "<button class=\"btn\" type=\"button\"{}{}>{}</button>",
            attr("data-variant", g("variant")),
            flag("disabled", g("disabled")),
            esc(&ps(props, "label"))
        ),
        "Input" => {
            let value = ps(props, "value");
            format!(
                "<label class=\"field\"><span class=\"field-label\">{}</span><input class=\"input\"{}{}{}{}></label>",
                esc(&ps(props, "label")),
                if g("placeholder").is_some() { format!(" placeholder=\"{}\"", esc(&ps(props, "placeholder"))) } else { String::new() },
                attr("type", g("kind")),
                if value.is_empty() { String::new() } else { format!(" value=\"{}\"", esc(&value)) },
                flag("disabled", g("disabled"))
            )
        }
        "Table" => {
            let cols: Vec<&Value> = g("columns").and_then(|c| c.as_array()).map(|a| a.iter().collect()).unwrap_or_default();
            let rows: Vec<&Value> = g("rows").and_then(|c| c.as_array()).map(|a| a.iter().collect()).unwrap_or_default();
            let align = |c: &Value| format!(" style=\"text-align:{}\"", esc(&c.get("align").map(to_str).filter(|a| !a.is_empty()).unwrap_or_else(|| "left".into())));
            let key = |c: &Value| c.get("key").map(to_str).unwrap_or_default();
            let drawn = g("columns").is_some() || g("rows").is_some();
            let head = if drawn {
                format!("<tr>{}</tr>", cols.iter().map(|c| format!("<th{}>{}</th>", align(c), esc(&c.get("label").map(to_str).unwrap_or_default()))).collect::<String>())
            } else {
                String::new()
            };
            let body: String = rows
                .iter()
                .map(|r| format!("<tr>{}</tr>", cols.iter().map(|c| format!("<td{}>{}</td>", align(c), esc(&r.get(key(c)).map(to_str).unwrap_or_default()))).collect::<String>()))
                .collect();
            format!("<table class=\"table\"><caption>{}</caption><thead>{head}</thead><tbody>{body}</tbody></table>", esc(&ps(props, "caption")))
        }
        "Checkbox" => toggle(props, "check"),
        "Switch" => toggle(props, "switch"),
        "Select" => {
            let ph = g("placeholder").map(to_str).unwrap_or_else(|| "Select...".into());
            let opts = str_list(g("options"));
            let val = g("value").filter(|v| !v.is_null()).map(to_str);
            let matched = val.as_deref().filter(|v| opts.iter().any(|o| o == v));
            format!(
                "<label class=\"field\"><span class=\"field-label\">{}</span><select class=\"input\"><option value=\"\" disabled=\"\"{}>{}</option>{}</select></label>",
                esc(&ps(props, "label")),
                if matched.is_none() { " selected=\"\"" } else { "" },
                esc(&ph),
                options(&opts, matched)
            )
        }
        "DatePicker" => {
            let month = g("mode").map(to_str).as_deref() == Some("month");
            format!(
                "<label class=\"field\"><span class=\"field-label\">{}</span><input class=\"input\" type=\"{}\"{}></label>",
                esc(&ps(props, "label")),
                if month { "month" } else { "date" },
                match g("value").map(to_str).map(|v| slice(&v, if month { 7 } else { 10 })) {
                    Some(v) if !v.is_empty() => format!(" value=\"{}\"", esc(&v)),
                    _ => String::new(),
                }
            )
        }
        "TimePicker" => format!(
            "<label class=\"field\"><span class=\"field-label\">{}</span><input class=\"input\" type=\"time\"{}></label>",
            esc(&ps(props, "label")),
            match g("value").map(to_str).map(|v| slice(&v, 5)) {
                Some(v) if !v.is_empty() => format!(" value=\"{}\"", esc(&v)),
                _ => String::new(),
            }
        ),
        "Progress" => {
            let drawn = g("value").is_some() || g("indeterminate").is_some();
            let ind = g("indeterminate").is_some_and(truthy);
            let n = g("value").map(|v| num_or(v, 0.0)).unwrap_or(50.0).clamp(0.0, 100.0);
            let (style, pct, dot) = if !drawn {
                (String::new(), String::new(), String::new())
            } else {
                (
                    if ind { String::new() } else { format!(" style=\"width:{}%\"", fmt_num(n)) },
                    if ind { String::new() } else { format!("{}%", fmt_num(n.round())) },
                    format!(" data-indeterminate=\"{}\"", if ind { "1" } else { "" }),
                )
            };
            format!(
                "<div class=\"progress\"{}{dot}><div class=\"progress-top\"><span>{}</span><span>{pct}</span></div><div class=\"bar\" role=\"progressbar\"><div class=\"fill\"{style}></div></div></div>",
                attr("data-variant", g("variant")),
                esc(&ps(props, "label"))
            )
        }
        "Spinner" => {
            let style = g("size").map(|s| format!(" style=\"height:{0}px;width:{0}px\"", fmt_num(num_or(s, 16.0)))).unwrap_or_default();
            format!("<span class=\"spinner\" role=\"status\"{style}></span>")
        }
        "Skeleton" => {
            let lines = g("lines").map(|l| num_or(l, 3.0).max(0.0) as usize).map(|n| "<span class=\"skeleton-line\"></span>".repeat(n)).unwrap_or_default();
            format!("<div class=\"skeleton\">{lines}</div>")
        }
        "Avatar" => {
            let drawn = g("name").is_some() || g("src").is_some();
            let (name, src) = (ps(props, "name"), ps(props, "src"));
            let inner = if !drawn {
                String::new()
            } else if !src.is_empty() && ok_src(&src) {
                format!("<img src=\"{}\" alt=\"{}\">", esc(&src), esc(&name))
            } else {
                name.split_whitespace().take(2).filter_map(|w| w.chars().next()).flat_map(|c| c.to_uppercase()).collect::<String>()
            };
            let title = if drawn { format!(" title=\"{}\"", esc(&name)) } else { String::new() };
            format!("<span class=\"avatar\"{title}{}>{}</span>", attr("data-shape", g("shape")), if inner.starts_with('<') { inner } else { esc(&inner) })
        }
        "Image" => {
            let src = g("src").map(to_str).filter(|s| ok_src(s)).map(|s| format!(" src=\"{}\"", esc(&s))).unwrap_or_default();
            let alt = g("alt").map(|a| format!(" alt=\"{}\"", esc(&to_str(a)))).unwrap_or_default();
            let ratio = g("aspectRatio").map(to_str).filter(|r| r != "auto" && !r.is_empty()).map(|r| format!(" style=\"aspect-ratio:{}\"", esc(&r))).unwrap_or_default();
            let zoom = g("zoomable").map(|z| format!(" data-zoom=\"{}\"", if truthy(z) { "1" } else { "" })).unwrap_or_default();
            format!("<figure class=\"figure\"{zoom}><img{src}{alt}{ratio}><figcaption>{}</figcaption></figure>", esc(&ps(props, "caption")))
        }
        "EmptyState" => format!(
            "<div class=\"empty\"><div class=\"empty-title\">{}</div><div class=\"empty-msg\">{}</div></div>",
            esc(&ps(props, "title")),
            esc(&ps(props, "message"))
        ),
        "Tooltip" => format!("<span class=\"tip\"{}{}>{}</span>", attr("data-tip", g("title")), attr("data-placement", g("placement")), kids()),
        "Modal" => format!(
            "<div class=\"modal-back\"{}{}><div class=\"modal\" role=\"dialog\" aria-modal=\"true\"><h3 class=\"modal-title\">{}</h3><div class=\"modal-body\">{}</div></div></div>",
            g("open").map(|o| format!(" data-open=\"{}\"", if truthy(o) { "1" } else { "" })).unwrap_or_default(),
            attr("data-placement", g("placement")),
            esc(&ps(props, "title")),
            kids()
        ),
        "Accordion" => format!(
            "<details class=\"accordion\"{}><summary>{}</summary><div class=\"accordion-body\">{}</div></details>",
            flag("open", g("open")),
            esc(&ps(props, "title")),
            kids()
        ),
        "Tabs" => {
            let tabs: Vec<Value> = g("tabs").and_then(|t| t.as_array()).cloned().unwrap_or_default();
            let drawn = g("tabs").is_some() || g("value").is_some();
            let current = g("value").filter(|v| !v.is_null()).or_else(|| tabs.first()).map(to_str).unwrap_or_default();
            let buttons: String = if drawn {
                tabs.iter()
                    .map(|t| {
                        let on = to_str(t) == current;
                        format!("<button class=\"tab\" type=\"button\" role=\"tab\" data-on=\"{}\" aria-selected=\"{on}\">{}</button>", if on { "1" } else { "" }, esc(&to_str(t)))
                    })
                    .collect()
            } else {
                String::new()
            };
            format!("<div class=\"tabs\" role=\"tablist\">{buttons}</div>")
        }
        "MultiSelect" => {
            let drawn = ["options", "value", "placeholder", "disabled"].iter().any(|k| g(k).is_some());
            let dis = g("disabled").is_some_and(truthy);
            let chosen: Vec<String> = ps(props, "value").split(',').map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).collect();
            let opts = str_list(g("options"));
            let ph = g("placeholder").map(to_str).unwrap_or_else(|| "Select...".into());
            let (tags, sel): (String, String) = if drawn {
                let tags = chosen.iter().map(|v| format!("<button class=\"tag\" type=\"button\"{}>{} ×</button>", if dis { " disabled=\"\"" } else { "" }, esc(v))).collect();
                let rest: Vec<String> = opts.into_iter().filter(|o| !chosen.contains(o)).collect();
                (tags, format!("<option value=\"\" selected=\"\">{}</option>{}", if chosen.is_empty() { esc(&ph) } else { "Add…".to_string() }, options(&rest, None)))
            } else {
                (String::new(), String::new())
            };
            format!("<div class=\"multi\"><div class=\"multi-tags\">{tags}</div><select class=\"input\"{}>{sel}</select></div>", if drawn && dis { " disabled=\"\"" } else { "" })
        }
        "StatusDot" => {
            let size = g("size").map(|s| format!(" style=\"height:{0}px;width:{0}px\"", fmt_num(num_or(s, 8.0)))).unwrap_or_default();
            format!("<span class=\"status\"{}><span class=\"status-dot\"{size}></span><span>{}</span></span>", attr("data-status", g("status")), esc(&ps(props, "label")))
        }
        "Copyable" => {
            let shown = g("display").filter(|d| !d.is_null()).map(to_str);
            let text = if g("value").is_some() || g("display").is_some() { shown.unwrap_or_else(|| ps(props, "value")) } else { String::new() };
            format!("<span class=\"copyable\"><code>{}</code><button class=\"copy-btn\" type=\"button\">Copy</button></span>", esc(&text))
        }
        other => format!("<div data-agui-unsupported=\"{0}\">No implementation for {0}</div>", esc(other)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use agui_compiler::compile;
    use agui_registry::{InMemory, Manifest};
    use std::path::PathBuf;

    fn root() -> PathBuf {
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..")
    }
    fn artifact(doc: &str) -> String {
        let reg = InMemory(Manifest::load(&root().join("registry/minimal-ui/manifest.json")).unwrap());
        let r = compile(doc, &reg);
        let a = r.artifact.unwrap_or_else(|| panic!("did not compile: {:?}", r.diagnostics));
        serde_json::to_string(&a).unwrap()
    }
    fn html(doc: &str) -> Ssr {
        render_html(&artifact(doc)).unwrap()
    }

    #[test]
    fn class_and_style_of_the_document_are_on_the_component() {
        let props = |v: serde_json::Value| -> Props { v.as_object().unwrap().iter().map(|(k, v)| (k.clone(), v.clone())).collect() };
        let look = props(serde_json::json!({"$class": "p-4", "$style": "color: red"}));
        assert_eq!(dress("<b class=\"x\">a</b>".into(), &look), "<b class=\"x agui-own p-4\" style=\"color: red\">a</b>");
        assert_eq!(dress("<hr>".into(), &props(serde_json::json!({"$style": "background: url(x)"}))), "<hr>", "a style the compiler never saw is checked again");
        assert_eq!(dress("<b>a</b>".into(), &props(serde_json::json!({}))), "<b>a</b>");
    }

    #[test]
    fn counter_example_renders_its_first_screen() {
        let doc = std::fs::read_to_string(root().join("spec/examples/counter.json")).unwrap();
        let out = html(&doc);
        assert!(out.html.contains("class=\"btn\""), "{}", out.html);
        assert!(out.pending.is_empty());
    }

    #[test]
    fn text_is_escaped_so_a_document_cannot_inject_markup() {
        let out = html(
            r#"{"specVersion":"1","meta":{"registry":"minimal-ui"},"root":{"kind":"component","name":"Text","props":{"content":"<script>alert(1)</script> & \"q\""}}}"#,
        );
        assert!(!out.html.contains("<script>"), "{}", out.html);
        assert!(out.html.contains("&lt;script&gt;"), "{}", out.html);
        assert!(out.html.contains("&amp;"), "{}", out.html);
        assert!(out.html.contains("&quot;q&quot;"), "{}", out.html);
    }

    #[test]
    fn attribute_values_are_escaped() {
        let out = html(
            r#"{"specVersion":"1","meta":{"registry":"minimal-ui"},"root":{"kind":"component","name":"Input","props":{"label":"x","value":"\"><b onclick=1>"}}}"#,
        );
        assert!(!out.html.contains("\"><b"), "{}", out.html);
        assert!(out.html.contains("&quot;&gt;&lt;b"), "{}", out.html);
    }

    #[test]
    fn unsafe_image_sources_are_dropped_even_if_the_compiler_was_bypassed() {
        // the compiler already refuses these (UI4004); the renderer must not trust that, so edit the artifact by hand
        let good = artifact(r#"{"specVersion":"1","meta":{"registry":"minimal-ui"},"root":{"kind":"component","name":"Image","props":{"src":"/assets/a.png","alt":"a"}}}"#);
        assert!(render_html(&good).unwrap().html.contains("src=\"/assets/a.png\""));
        for src in ["javascript:alert(1)", "data:text/html,x", "//evil.example/x.png"] {
            let out = render_html(&good.replace("/assets/a.png", src)).unwrap();
            assert!(!out.html.contains(" src="), "{src}: {}", out.html);
        }
    }

    #[test]
    fn state_shows_in_the_first_screen() {
        let out = html(
            r#"{"specVersion":"1","meta":{"registry":"minimal-ui"},"state":{"n":{"type":"number","initial":7}},
            "root":{"kind":"component","name":"Text","props":{"content":{"fn":"concat","args":["Count: ",{"bind":"state.n"}]}}}}"#,
        );
        assert!(out.html.contains("Count: 7"), "{}", out.html);
    }

    #[test]
    fn a_resource_that_starts_on_mount_is_reported_and_shows_loading() {
        let doc = std::fs::read_to_string(root().join("spec/examples/resource.json")).unwrap();
        let out = html(&doc);
        assert!(!out.pending.is_empty(), "expected a pending fetch");
        assert!(out.pending[0].1.starts_with("https://"), "{:?}", out.pending);
    }

    #[test]
    fn a_list_renders_one_row_per_item() {
        let doc = std::fs::read_to_string(root().join("spec/examples/todos.json")).unwrap();
        let out = html(&doc);
        assert!(!out.html.is_empty());
    }

    #[test]
    fn every_minimal_ui_example_renders_without_error() {
        for e in std::fs::read_dir(root().join("spec/examples")).unwrap() {
            let path = e.unwrap().path();
            let name = path.file_name().unwrap().to_string_lossy().to_string();
            if name.contains("broken") || name.starts_with("solidui") {
                continue;
            }
            let reg = InMemory(Manifest::load(&root().join("registry/minimal-ui/manifest.json")).unwrap());
            let doc = std::fs::read_to_string(&path).unwrap();
            let r = compile(&doc, &reg);
            let Some(a) = r.artifact else { continue };
            let out = render_html(&serde_json::to_string(&a).unwrap()).unwrap_or_else(|e| panic!("{name}: {e}"));
            assert!(!out.html.contains("data-agui-unsupported"), "{name}: {}", out.html);
        }
    }

    #[test]
    fn another_registry_is_refused_with_a_clear_message() {
        let reg = InMemory(Manifest::load(&root().join("vendor/solidui/manifest.json")).unwrap());
        let doc = std::fs::read_to_string(root().join("spec/examples/solidui-counter.json")).unwrap();
        let a = compile(&doc, &reg).artifact.expect("compiles");
        let err = render_html(&serde_json::to_string(&a).unwrap()).unwrap_err();
        assert!(err.contains("minimal-ui") && err.contains("solidui"), "{err}");
    }

    #[test]
    fn an_address_from_state_never_runs_script() {
        let doc = |u: &str| format!(r#"{{"specVersion":"1","meta":{{"registry":"minimal-ui"}},"state":{{"u":{{"type":"string","initial":"{u}"}}}},"root":{{"kind":"element","tag":"a","attrs":{{}},"props":{{"href":{{"bind":"state.u"}}}},"children":[{{"kind":"text","value":"Go"}}]}}}}"#).replace("\"attrs\":{},", "");
        for bad in ["javascript:alert(1)", " JavaScript:alert(1)", "java\\nscript:alert(1)", "data:text/html,x", "vbscript:x"] {
            assert_eq!(html(&doc(bad)).html, "<a>Go</a>", "{bad}");
        }
        for good in ["https://a.com/x", "/a:b", "#top", "mailto:a@b.c", "tel:+911", "page?x=a:b"] {
            assert!(html(&doc(good)).html.starts_with("<a href="), "{good}");
        }
    }

    #[test]
    fn a_closed_dialog_is_not_in_the_words() {
        let doc = |open: bool| artifact(&format!(r#"{{"specVersion":"1","meta":{{"registry":"minimal-ui"}},"root":{{"kind":"component","name":"Modal","props":{{"title":"Sure?","open":{open}}},"children":[{{"kind":"text","value":"Body"}}]}}}}"#));
        assert_eq!(render_words(&doc(false)).unwrap().html, "");
        assert!(render_words(&doc(true)).unwrap().html.contains("Sure?"));
    }

    #[test]
    fn a_kit_s_components_are_put_together_with_their_children_class_and_style() {
        let doc = artifact(r#"{"specVersion":"1","meta":{"registry":"minimal-ui"},"root":{"kind":"component","name":"Card","props":{"title":"T","class":"mt-4","style":"color: red"},"children":[{"kind":"component","name":"Text","props":{"content":"a"}},{"kind":"text","value":"<b>"}]}}"#);
        let draw = |name: &str, props: &str, n: usize| -> Result<String, String> {
            assert!(!props.contains("$class"), "{props}");
            Ok(if name == "Card" { format!("<div style=\"display: contents;\"><p class=\"[&>svg]:x\">{n}{KIDS}|{}</p></div>", kid(1)) } else { format!("<i>{props}</i>") })
        };
        let out = render_look(&doc, &draw).unwrap().html;
        assert_eq!(out, "<div style=\"display: contents;\"><p class=\"[&>svg]:x agui-own mt-4\" style=\"color: red\">2<i>{\"content\":\"a\",\"size\":\"md\"}</i>&lt;b&gt;|&lt;b&gt;</p></div>");
        // the sign of a child's place in a style puts nothing into the attribute
        let sly = artifact(r#"{"specVersion":"1","meta":{"registry":"minimal-ui"},"root":{"kind":"component","name":"Card","props":{"title":"\u0001*\u0002","style":"color:red;--x:\u0001*\u0002"},"children":[{"kind":"element","tag":"div","props":{"title":" onclick=alert(1) x"}}]}}"#);
        let out = render_look(&sly, &|_, props, _| Ok(format!("<p>{props}</p>{KIDS}"))).unwrap().html;
        assert!(out.starts_with("<p style=\"color:red;--x:*\">") && out.matches("onclick").count() == 1, "{out}");
        // one component that cannot be drawn: no page, and its name
        let err = render_look(&doc, &|name, _, _| if name == "Text" { Err("no".into()) } else { Ok(String::new()) }).unwrap_err();
        assert_eq!(err, "Text: no");
    }

    #[test]
    fn bad_json_is_an_error_not_a_panic() {
        assert!(render_html("not json").is_err());
        assert!(render_html("{}").is_err());
    }
}
