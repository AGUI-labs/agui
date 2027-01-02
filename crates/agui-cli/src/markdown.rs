//! Markdown pages. Each folder of `content/` (agui.json "content") is a list of the data API: `content/blog/*.md` is answered at
//! `/api/blog`, one item for each file, read only. An item has the fields of the file's front matter (the `key: value` lines
//! between `---` at the top), `slug` (the file's name, unless the front matter gives one), `id` (the slug) and `body` (the
//! Markdown after the front matter). A page like `src/pages/blog/[slug].json` with `"pages": {"from": "/api/blog", ...}`
//! makes one page for each file, and `{"kind": "slot"}` in that page is where the body goes, as AGUI nodes: headings,
//! paragraphs, lists, links, pictures, tables, quotes and code. HTML in the Markdown is shown as text, never run.
use agui_compiler::CompileOptions;
use pulldown_cmark::{Alignment, CodeBlockKind, Event, HeadingLevel, LinkType, Options, Parser, Tag, TagEnd};
use std::collections::HashSet;
use serde_json::{json, Map, Value};
use std::path::{Path, PathBuf};

/// The largest Markdown file read.
const MAX_FILE: u64 = 2 << 20;
/// Quotes and lists inside each other deeper than this are put one level up: a page has at most 64 levels of nodes.
const MAX_DEEP: usize = 24;

/// The content folder of a project: agui.json "content", else `content`.
pub fn dir(project: &Path) -> PathBuf {
    project.join(crate::pages::config(project).get("content").and_then(Value::as_str).unwrap_or("content"))
}

/// The folder of the list `name` (`content/blog`).
fn folder(project: &Path, name: &str) -> PathBuf {
    dir(project).join(name)
}

/// True when `path` is a list of Markdown files (`/api/blog`, `/api/blog/first-post` with content/blog/ there).
pub fn serves(project: &Path, path: &str) -> bool {
    let Some(rest) = path.strip_prefix(crate::data::PREFIX).and_then(|r| r.strip_prefix('/')) else { return false };
    let name = rest.split('/').next().unwrap_or("");
    crate::data::valid_name(name) && folder(project, name).is_dir()
}

/// Answers a request for the list `name` when content/<name>/ is there; `None` when it is not.
pub fn answer(project: &Path, method: &str, name: &str, id: Option<&str>, query: &str) -> Option<crate::data::Answer> {
    let f = folder(project, name);
    if !f.is_dir() {
        return None;
    }
    let shown = crate::pages::label(project, &f);
    if !matches!(method, "GET" | "HEAD") {
        return Some(crate::data::fail("405 Method Not Allowed", format!("{shown}/ is read only: change its Markdown files")));
    }
    let rows = match items(project, name) {
        Ok(r) => r,
        Err(e) => return Some(crate::data::fail("500 Internal Server Error", e)),
    };
    Some(match id {
        None => match crate::data::query(rows, query) {
            Ok(rows) => crate::data::answer("200 OK", &Value::Array(rows)),
            Err(e) => crate::data::fail("400 Bad Request", e),
        },
        Some(id) => match rows.into_iter().find(|r| r["id"].as_str() == Some(id)) {
            Some(r) => crate::data::answer("200 OK", &r),
            None => crate::data::fail("404 Not Found", format!("no file in {shown}/ has the slug '{id}'")),
        },
    })
}

/// The Markdown files of content/<name>/, sorted by name, as items.
pub fn items(project: &Path, name: &str) -> Result<Vec<Value>, String> {
    let f = folder(project, name);
    let mut files: Vec<PathBuf> = std::fs::read_dir(&f)
        .map_err(|e| format!("cannot read {}: {e}", f.display()))?
        .flatten()
        .map(|e| e.path())
        .filter(|p| p.is_file() && p.extension().is_some_and(|x| x == "md") && !p.file_name().is_some_and(|n| n.to_string_lossy().starts_with('.')))
        .collect();
    files.sort();
    files.iter().map(|p| item(project, p)).collect()
}

/// The front matter and the Markdown of a file.
fn read(project: &Path, file: &Path) -> Result<(Map<String, Value>, String), String> {
    let shown = crate::pages::label(project, file);
    if std::fs::metadata(file).map(|m| m.len()).unwrap_or(0) > MAX_FILE {
        return Err(format!("{shown}: larger than {} MB", MAX_FILE >> 20));
    }
    let text = std::fs::read_to_string(file).map_err(|e| format!("{shown}: {e}"))?;
    front(&text).map_err(|e| format!("{shown} {e}"))
}

/// The page of a Markdown file in the pages folder (`src/pages/about.md` is `/about`): its words in the layout's component
/// `Layout` (front matter `layout: Other`, or `layout: none` for none), and `title`, `description` and `image` as its meta.
pub fn page(project: &Path, file: &Path) -> Result<Value, String> {
    page_with(project, file, None)
}

/// `page`, with the registry it is checked with when that is not agui.json's (agui check --registry, the MCP tools).
pub fn page_with(project: &Path, file: &Path, registry: Option<&str>) -> Result<Value, String> {
    let (fields, body) = read(project, file)?;
    let shown = crate::pages::label(project, file);
    let mut meta = Map::new();
    for k in ["title", "description", "image"] {
        match fields.get(k) {
            None => {}
            Some(Value::String(s)) if !s.is_empty() => {
                meta.insert(k.into(), json!(s));
            }
            Some(Value::String(_)) => {}
            Some(_) => return Err(format!("{shown}: {k} is written in the page's HTML, so write a text, like {k}: My page")),
        }
    }
    let layout = crate::pages::dir(project).join(crate::pages::LAYOUT);
    let has_layout = crate::pages::read_json_file(&layout).is_some_and(|v| v.pointer("/components/Layout").is_some()) || crate::pages::own_components(project).iter().any(|(n, _)| n == "Layout");
    let words = nodes(&body, &crate::pages::host_options(project));
    // no title in the front matter: the first heading
    if !meta.contains_key("title") {
        if let Some(h) = words["children"].as_array().into_iter().flatten().find(|n| n["tag"] == "h1") {
            let t = self::words(h["children"].as_array().map(Vec::as_slice).unwrap_or(&[]));
            if !t.trim().is_empty() {
                meta.insert("title".into(), json!(t.trim()));
            }
        }
    }
    // layout: Name must be a component: the project's own, or one of the registry's (a registry from a link is not fetched for it)
    if let Some(Value::String(name)) = fields.get("layout").filter(|l| l.as_str().is_some_and(|s| !s.is_empty() && s != "none")) {
        let mut own: Vec<String> = crate::pages::read_json_file(&layout).and_then(|v| v.get("components").and_then(Value::as_object).map(|m| m.keys().cloned().collect())).unwrap_or_default();
        own.extend(crate::pages::own_components(project).into_iter().map(|(n, _)| n));
        let in_registry = || match registry.map(String::from).or_else(|| crate::pages::registry_of(project)) {
            Some(r) if crate::source::is_url(&r) => true,
            Some(r) => agui_registry::Manifest::load(Path::new(&r)).map_or(true, |m| m.components.contains_key(name.as_str())),
            None => true,
        };
        if !own.contains(name) && !in_registry() {
            own.sort();
            own.dedup();
            let yours = if own.is_empty() { String::new() } else { format!(" Your components: {}.", own.join(", ")) };
            return Err(format!("{shown}: layout: {name} is no component.{yours} Or write layout: none"));
        }
    }
    let root = match fields.get("layout") {
        Some(Value::String(s)) if s == "none" => words,
        Some(Value::String(s)) if !s.is_empty() => json!({"kind": "component", "name": s, "children": [words]}),
        Some(Value::String(_)) | None if has_layout => json!({"kind": "component", "name": "Layout", "children": [words]}),
        None | Some(Value::String(_)) => words,
        Some(_) => return Err(format!("{shown}: layout is the name of a component, like layout: Layout, or none")),
    };
    let mut doc = json!({"specVersion": "1", "root": root});
    if !meta.is_empty() {
        doc["meta"] = Value::Object(meta);
    }
    Ok(doc)
}

fn item(project: &Path, file: &Path) -> Result<Value, String> {
    let shown = crate::pages::label(project, file);
    let (mut fields, body) = read(project, file)?;
    let stem = file.file_stem().unwrap_or_default().to_string_lossy().to_string();
    let slug = match fields.get("slug") {
        None => stem,
        Some(Value::String(s)) => s.clone(),
        Some(Value::Number(n)) => n.to_string(),
        Some(_) => return Err(format!("{shown}: slug is the page's address: write a text, like slug: my-first-post")),
    };
    fields.insert("slug".into(), json!(slug));
    fields.insert("id".into(), json!(slug));
    fields.insert("body".into(), json!(body));
    Ok(Value::Object(fields))
}

/// The front matter and the Markdown after it. The front matter is a few `key: value` lines: a text (in quotes or not), a
/// number, true or false, a list like `[a, b]` or lines of `- a` under the key.
fn front(text: &str) -> Result<(Map<String, Value>, String), String> {
    let text = text.strip_prefix('\u{feff}').unwrap_or(text);
    let mut lines = text.split_inclusive('\n');
    let first = lines.next().unwrap_or("");
    if first.trim_end() != "---" {
        return Ok((Map::new(), text.to_string()));
    }
    if !text.split_inclusive('\n').skip(1).any(|l| matches!(l.trim_end(), "---" | "...")) {
        return Err("line 1: the front matter starts with --- and has no --- that ends it".into());
    }
    let (mut out, mut rest, mut closed, mut list_of): (Map<String, Value>, usize, bool, Option<String>) = (Map::new(), first.len(), false, None);
    let mut bare_keys: Vec<String> = vec![];
    for (n, raw) in lines.enumerate() {
        rest += raw.len();
        let (line, at) = (raw.trim_end(), format!("line {}", n + 2));
        if line == "---" || line == "..." {
            closed = true;
            break;
        }
        let bare = line.trim_start();
        if bare.is_empty() || bare.starts_with('#') {
            continue;
        }
        if let Some(v) = bare.strip_prefix("- ").or(if bare == "-" { Some("") } else { None }) {
            let Some(key) = &list_of else { return Err(format!("{at}: '- ' is an item of a list: put it under a key, like tags:")) };
            out.get_mut(key).and_then(Value::as_array_mut).expect("a list").push(scalar(v.trim()));
            continue;
        }
        if line.starts_with([' ', '\t']) {
            return Err(format!("{at}: write one key: value on each line; nested values are not read"));
        }
        let Some((key, value)) = line.split_once(':').filter(|(k, _)| !k.is_empty() && k.chars().all(|c| c.is_alphanumeric() || c == '_' || c == '-')) else {
            return Err(format!("{at}: write key: value, like title: My first post"));
        };
        if out.contains_key(key) {
            return Err(format!("{at}: '{key}' is there twice"));
        }
        if key == "body" || key == "id" {
            return Err(format!("{at}: '{key}' is made by AGUI (body is the text after the front matter, id is the slug): use another name"));
        }
        let value = value.trim();
        list_of = None;
        if let Some(q) = value.chars().next().filter(|c| matches!(c, '"' | '\'')) {
            if value.len() < 2 || !value[1..].contains(q) {
                return Err(format!("{at}: the quote after {key}: is not closed"));
            }
        }
        if value.starts_with('[') && !value.contains(']') {
            return Err(format!("{at}: the list after {key}: has no ] that ends it"));
        }
        let v = if value.is_empty() {
            list_of = Some(key.to_string());
            bare_keys.push(key.to_string());
            json!([])
        } else if let Some(inner) = value.strip_prefix('[').and_then(|v| v.strip_suffix(']')) {
            Value::Array(split_list(inner).iter().map(|s| scalar(s)).collect())
        } else {
            scalar(value)
        };
        out.insert(key.to_string(), v);
    }
    if !closed {
        return Err("line 1: the front matter starts with --- and has no --- that ends it".into());
    }
    // a key with nothing after it and no list under it is an empty text
    for k in bare_keys {
        if out[&k].as_array().is_some_and(|a| a.is_empty()) {
            out[&k] = json!("");
        }
    }
    Ok((out, text[rest..].to_string()))
}

/// `a, "b, c", 'd'` -> the three values, as written.
fn split_list(s: &str) -> Vec<String> {
    let (mut out, mut now, mut quote) = (vec![], String::new(), None);
    for c in s.chars() {
        match (quote, c) {
            (Some(q), _) if c == q => {
                quote = None;
                now.push(c);
            }
            (None, '"' | '\'') => {
                quote = Some(c);
                now.push(c);
            }
            (None, ',') => out.push(std::mem::take(&mut now)),
            _ => now.push(c),
        }
    }
    out.push(now);
    out.into_iter().map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).collect()
}

fn scalar(v: &str) -> Value {
    // a comment after the value: `title: Hello # first`, `title: "Hello" # first`
    let v = match v.chars().next() {
        Some(q @ ('"' | '\'')) => v[1..].char_indices().filter(|(_, c)| *c == q).map(|(i, _)| i + 2).find(|end| v[*end..].trim_start().is_empty() || v[*end..].trim_start().starts_with('#')).map_or(v, |end| &v[..end]),
        _ => v.split(" #").next().unwrap_or(v).trim_end(),
    };
    if let Some(s) = v.strip_prefix('"').and_then(|s| s.strip_suffix('"')) {
        return serde_json::from_str::<String>(&format!("\"{s}\"")).map(Value::String).unwrap_or_else(|_| json!(s));
    }
    if let Some(s) = v.strip_prefix('\'').and_then(|s| s.strip_suffix('\'')) {
        return json!(s.replace("''", "'"));
    }
    match v {
        "true" => return json!(true),
        "false" => return json!(false),
        _ => {}
    }
    // 2027-01-02 and 007 stay texts
    let digits = v.trim_start_matches('-');
    if !digits.is_empty() && !(digits.len() > 1 && digits.starts_with('0') && !digits.starts_with("0.")) {
        if let Ok(n) = v.parse::<i64>() {
            return json!(n);
        }
        if v.contains('.') && v.chars().all(|c| c.is_ascii_digit() || c == '.' || c == '-') {
            if let Ok(f) = v.parse::<f64>() {
                return json!(f);
            }
        }
    }
    json!(v)
}

/// Replaces `{"kind": "slot"}` in a page's root with `body` as AGUI nodes (nothing when there is no body).
pub fn put_body(node: &mut Value, body: Option<&str>, hosts: &CompileOptions) {
    match node {
        Value::Object(o) if o.get("kind").and_then(Value::as_str) == Some("slot") => {
            *node = match body {
                Some(md) => nodes(md, hosts),
                None => json!({"kind": "fragment", "children": []}),
            };
        }
        Value::Object(o) => o.get_mut("children").and_then(Value::as_array_mut).into_iter().flatten().for_each(|c| put_body(c, body, hosts)),
        _ => {}
    }
}

/// Markdown as AGUI nodes, in a `div` the page's CSS styles (`[data-agui-md]`, see web.rs). A link or picture to a server that
/// `hosts` does not allow shows only its words.
pub fn nodes(md: &str, hosts: &CompileOptions) -> Value {
    let opts = Options::ENABLE_TABLES | Options::ENABLE_STRIKETHROUGH | Options::ENABLE_TASKLISTS;
    let mut stack: Vec<Frame> = vec![Frame::new("div")];
    stack[0].props.insert("data-agui-md".into(), json!(""));
    // (the page's own ids are taken)
    let (mut in_head, mut ids): (bool, HashSet<String>) = (false, ["app", "agui-note", "agui-theme"].map(String::from).into());
    let (mut aligns, mut cell): (Vec<Alignment>, usize) = (vec![], 0);
    for ev in Parser::new_ext(md, opts) {
        match ev {
            Event::Start(tag) => {
                let f = match tag {
                    Tag::Paragraph | Tag::HtmlBlock => Frame::new("p"),
                    Tag::Heading { level, .. } => Frame::new(match level {
                        HeadingLevel::H1 => "h1",
                        HeadingLevel::H2 => "h2",
                        HeadingLevel::H3 => "h3",
                        HeadingLevel::H4 => "h4",
                        HeadingLevel::H5 => "h5",
                        HeadingLevel::H6 => "h6",
                    }),
                    Tag::BlockQuote(_) => Frame::new("blockquote"),
                    Tag::CodeBlock(kind) => {
                        let mut f = Frame::new("pre");
                        if let CodeBlockKind::Fenced(lang) = kind {
                            let lang: String = lang.split_whitespace().next().unwrap_or("").chars().filter(|c| c.is_ascii_alphanumeric() || "+-_#.".contains(*c)).collect();
                            if !lang.is_empty() {
                                f.props.insert("data-lang".into(), json!(lang));
                            }
                        }
                        f
                    }
                    Tag::List(Some(start)) => {
                        let mut f = Frame::new("ol");
                        if start != 1 {
                            f.props.insert("start".into(), json!(start.to_string()));
                        }
                        f
                    }
                    Tag::List(None) => Frame::new("ul"),
                    Tag::Item => Frame::new("li"),
                    Tag::Table(a) => {
                        aligns = a;
                        Frame::new("table")
                    }
                    Tag::TableHead => {
                        in_head = true;
                        cell = 0;
                        stack.push(Frame::new("thead"));
                        Frame::new("tr")
                    }
                    Tag::TableRow => {
                        cell = 0;
                        Frame::new("tr")
                    }
                    Tag::TableCell => {
                        let mut f = Frame::new(if in_head { "th" } else { "td" });
                        let side = match aligns.get(cell) {
                            Some(Alignment::Center) => "center",
                            Some(Alignment::Right) => "right",
                            Some(Alignment::Left) => "left",
                            _ => "",
                        };
                        if !side.is_empty() {
                            f.props.insert("style".into(), json!(format!("text-align: {side}")));
                        }
                        cell += 1;
                        f
                    }
                    Tag::Emphasis => Frame::new("em"),
                    Tag::Strong => Frame::new("strong"),
                    Tag::Strikethrough => Frame::new("del"),
                    Tag::Link { link_type: LinkType::Email, dest_url, title, .. } => link("a", "href", &format!("mailto:{dest_url}"), &title, hosts),
                    Tag::Link { dest_url, title, .. } => link("a", "href", &dest_url, &title, hosts),
                    Tag::Image { dest_url, title, .. } => link("img", "src", &dest_url, &title, hosts),
                    _ => Frame::new(""),
                };
                // too deep: its words and parts go one level up
                let f = if stack.len() > MAX_DEEP && !matches!(f.tag, "tr" | "th" | "td" | "code") { Frame::new("") } else { f };
                stack.push(f);
            }
            Event::End(end) => {
                let f = stack.pop().expect("opened");
                let parent = stack.last_mut().expect("the div");
                match (end, f.tag) {
                    (TagEnd::CodeBlock, _) => {
                        let code: String = f.kids.iter().filter_map(|k| k["value"].as_str()).collect();
                        let mut c = Frame::new("code");
                        c.text(code.strip_suffix('\n').unwrap_or(&code));
                        let mut pre = Frame { kids: vec![], ..f };
                        pre.kids.push(c.node());
                        parent.kids.push(pre.node());
                    }
                    (TagEnd::Image, "img") => {
                        let mut f = f;
                        let alt = words(&f.kids);
                        f.props.insert("alt".into(), json!(alt));
                        f.kids.clear();
                        parent.kids.push(f.node());
                    }
                    (TagEnd::Heading(_), _) => {
                        let mut f = f;
                        // letters of every script stay, with their marks (नमस्ते); spaces and punctuation become one '-'
                        let base: String = words(&f.kids).to_lowercase().split(|c: char| c.is_whitespace() || c.is_ascii_punctuation() || "–—‘’“”…।·".contains(c)).filter(|w| !w.is_empty()).collect::<Vec<_>>().join("-");
                        if !base.is_empty() && !f.tag.is_empty() {
                            let id = (0..).map(|n| if n == 0 { base.clone() } else { format!("{base}-{n}") }).find(|i| !ids.contains(i)).expect("a free id");
                            ids.insert(id.clone());
                            f.props.insert("id".into(), json!(id));
                        }
                        parent.kids.push(f.node());
                    }
                    (TagEnd::TableHead, _) => {
                        in_head = false;
                        parent.kids.push(f.node());
                        let head = stack.pop().expect("thead");
                        stack.last_mut().expect("table").kids.push(head.node());
                    }
                    (TagEnd::Table, _) => {
                        let mut f = f;
                        let (head, rows): (Vec<Value>, Vec<Value>) = f.kids.drain(..).partition(|k| k["tag"] == "thead");
                        f.kids = head;
                        if !rows.is_empty() {
                            f.kids.push(json!({"kind": "element", "tag": "tbody", "children": rows}));
                        }
                        parent.kids.push(f.node());
                    }
                    // a link or picture that may not be one here, and what has no element: their words only
                    (_, "") => f.kids.into_iter().for_each(|k| parent.push(k)),
                    _ => parent.kids.push(f.node()),
                }
            }
            Event::Text(t) | Event::Html(t) | Event::InlineHtml(t) | Event::InlineMath(t) | Event::DisplayMath(t) => stack.last_mut().expect("open").text(&t),
            Event::Code(t) => {
                let mut c = Frame::new("code");
                c.text(&t);
                stack.last_mut().expect("open").kids.push(c.node());
            }
            Event::SoftBreak => stack.last_mut().expect("open").text(" "),
            Event::HardBreak => stack.last_mut().expect("open").kids.push(json!({"kind": "element", "tag": "br"})),
            Event::Rule => stack.last_mut().expect("open").kids.push(json!({"kind": "element", "tag": "hr"})),
            Event::TaskListMarker(done) => stack.last_mut().expect("open").text(if done { "☑ " } else { "☐ " }),
            Event::FootnoteReference(r) => stack.last_mut().expect("open").text(&format!("[{r}]")),
        }
    }
    while stack.len() > 1 {
        let f = stack.pop().expect("open");
        stack.last_mut().expect("the div").kids.push(f.node());
    }
    stack.pop().expect("the div").node()
}

/// An element being read: its tag ("" for none: its children go to its parent), attributes and children.
struct Frame {
    tag: &'static str,
    props: Map<String, Value>,
    kids: Vec<Value>,
}

impl Frame {
    fn new(tag: &'static str) -> Frame {
        Frame { tag, props: Map::new(), kids: vec![] }
    }

    /// Text, joined to the text before it.
    fn text(&mut self, t: &str) {
        if let Some(Value::String(s)) = self.kids.last_mut().filter(|k| k["kind"] == "text").and_then(|k| k.get_mut("value")) {
            s.push_str(t);
        } else if !t.is_empty() {
            self.kids.push(json!({"kind": "text", "value": t}));
        }
    }

    fn push(&mut self, node: Value) {
        match node["value"].as_str().filter(|_| node["kind"] == "text") {
            Some(t) => self.text(t),
            None => self.kids.push(node),
        }
    }

    fn node(self) -> Value {
        if self.tag.is_empty() {
            return json!({"kind": "fragment", "children": self.kids});
        }
        let mut n = json!({"kind": "element", "tag": self.tag});
        if !self.props.is_empty() {
            n["props"] = Value::Object(self.props);
        }
        if !self.kids.is_empty() {
            n["children"] = Value::Array(self.kids);
        }
        n
    }
}

/// A link or a picture, when the address may be one in a page (https, mail, phone, a place on the site, on an allowed server);
/// else only its words.
fn link(tag: &'static str, attr: &str, url: &str, title: &str, hosts: &CompileOptions) -> Frame {
    let low = url.trim().to_ascii_lowercase();
    let site = low.starts_with('/') && !low.starts_with("//");
    let fits = if attr == "src" { low.starts_with("https://") || site } else { low.starts_with("https://") || site || low.starts_with('#') || low.starts_with("mailto:") || low.starts_with("tel:") };
    if !fits || url.chars().any(char::is_whitespace) || !agui_types::attrs::url_allowed(attr, url) || !agui_compiler::address_allowed(url, hosts) {
        return Frame::new("");
    }
    let mut f = Frame::new(tag);
    f.props.insert(attr.into(), json!(url));
    if !title.is_empty() {
        f.props.insert("title".into(), json!(title));
    }
    f
}

/// The words of some nodes.
fn words(kids: &[Value]) -> String {
    kids.iter()
        .map(|k| match k["kind"].as_str() {
            Some("text") => k["value"].as_str().unwrap_or("").to_string(),
            _ => words(k["children"].as_array().map(Vec::as_slice).unwrap_or(&[])),
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn front_matter_is_read() {
        let (f, body) = front("---\ntitle: \"Hello: world\"\ndate: 2027-01-02\nn: 3\nprice: 9.5\nzip: 007\nok: true\ntags: [a, \"b, c\"]\nmore:\n  - x\n  - 'y'\nempty:\nnote: hi # not this\n---\n# Body\n").unwrap();
        assert_eq!(Value::Object(f), json!({"title": "Hello: world", "date": "2027-01-02", "n": 3, "price": 9.5, "zip": "007", "ok": true, "tags": ["a", "b, c"], "more": ["x", "y"], "empty": "", "note": "hi"}));
        assert_eq!(body, "# Body\n");
        assert_eq!(front("no front matter").unwrap().1, "no front matter");
        for (bad, why) in [("---\ntitle: a\n", "no ---"), ("---\na: 1\na: 2\n---\n", "twice"), ("---\nnope\n---\n", "line 2"), ("---\nbody: x\n---\n", "made by AGUI"), ("---\n- x\n---\n", "under a key"), ("---\na: 1\n  b: 2\n---\n", "nested")] {
            assert!(front(bad).unwrap_err().contains(why), "{bad}");
        }
    }

    fn nodes_of(md: &str) -> Value {
        nodes(md, &CompileOptions::default())
    }

    #[test]
    fn what_may_not_be_a_link_is_words_and_depth_has_a_limit() {
        let s = nodes_of("[a](other) [b](./x) [c](//h.com/) [d](http://h.com/) <me@x.com> ![p](pic.png) [e](https://ok.com/) [f](?x=1)\n\n## Foo\n\n## Foo\n\n## Foo-1\n\n| L | R |\n|:--|--:|\n| 1 | 2 |\n").to_string();
        for part in [r#""value":"a b c d ""#, r#"{"href":"mailto:me@x.com"}"#, r#""value":" p ""#, r#"{"href":"https://ok.com/"}"#, r#""id":"foo-1""#, r#""id":"foo-1-1""#, r#"text-align: right"#] {
            assert!(s.contains(part), "{part}: {s}");
        }
        let only = CompileOptions { allowed_hosts: vec!["ok.com".into()], deny_external: false };
        assert!(!nodes("[x](https://bad.com/)", &only).to_string().contains("bad.com"));
        let deep = nodes_of(&(">".repeat(40000) + " deep"));
        fn depth(v: &Value) -> usize { 1 + v["children"].as_array().map(|c| c.iter().map(depth).max().unwrap_or(0)).unwrap_or(0) }
        assert!(depth(&deep) <= MAX_DEEP + 3 && deep.to_string().contains("deep"));
        let s = nodes_of("## App\n\n## नमस्ते दुनिया\n\n## Repeat-1\n\n## Repeat\n\n## Repeat\n").to_string();
        for id in ["app-1", "नमस्ते-दुनिया", "repeat-2"] {
            assert!(s.contains(&format!(r#""id":"{id}""#)), "{id}: {s}");
        }
        for (bad, why) in [("---\ntitle: \"open\n---\n", "not closed"), ("---\ntags: [a, b\n---\n", "no ]"), ("---\ntitle: x\nText\n", "no --- that ends it")] {
            assert!(front(bad).unwrap_err().contains(why), "{bad}");
        }
        let (f, _) = front("---\ntags: []\nmore:\ntitle: \"abc\" # c\n---\n").unwrap();
        assert_eq!(Value::Object(f), json!({"tags": [], "more": "", "title": "abc"}));
    }

    #[test]
    fn markdown_becomes_nodes() {
        let n = nodes_of("# Hi there\n\nSome *soft* **bold** `code` ~~old~~ [link](/about) [bad](javascript:alert(1)) <b>raw</b>\n\n![a pic](/p.png)\n\n> quote\n\n1. one\n2. two\n\n- [x] done\n\n```rust\nfn main() {}\n```\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n---\n\n# Hi there\n");
        let s = n.to_string();
        assert!(s.starts_with(r#"{"children":[{"children":[{"kind":"text","value":"Hi there"}],"kind":"element","props":{"id":"hi-there"},"tag":"h1"}"#), "{s}");
        for part in [r#""tag":"em""#, r#""tag":"strong""#, r#""tag":"del""#, r#"{"href":"/about"}"#, r#""value":" bad "#, r#"<b>raw</b>"#, r#"{"alt":"a pic","src":"/p.png"}"#, r#""tag":"blockquote""#, r#""tag":"ol""#, r#"☑ done"#, r#"{"data-lang":"rust"}"#, r#""value":"fn main() {}""#, r#""tag":"thead""#, r#""tag":"tbody""#, r#""tag":"th""#, r#""tag":"hr""#, r#""id":"hi-there-1""#] {
            assert!(s.contains(part), "{part}: {s}");
        }
        assert!(!s.contains("javascript"), "{s}");
        let mut page = json!({"kind": "element", "tag": "main", "children": [{"kind": "slot"}]});
        put_body(&mut page, Some("text"), &CompileOptions::default());
        assert_eq!(page["children"][0]["props"], json!({"data-agui-md": ""}));
    }
}
