//! textDSL: AGUI as short text, for an AI that reads or changes a page. The file stays JSON: `to_text` writes a document in lines (a node is
//! one line, its children are indented under it), about 40% of the tokens of the JSON file, and `from_text` reads such lines back
//! into the same document. See `GUIDE` for the form.
//!
//! The reader is forgiving where a model's meaning is clear: text without quotes (`title=Order summary`), `if $open` on a line of its
//! own (for the lines under it, or for its parent), a property on the next line, `events:` headings, `$bind(state.x)`. What could mean
//! two things is an error that says how to write it.
use serde_json::{json, Map, Value};
use std::collections::HashSet;
type Scope = HashSet<String>;
/// How to write the text, for a model that has read the AGUI guide.
pub const GUIDE: &str = r#"One item per line, children indented by 2 spaces under their parent:
spec 1
state count: number = 0
state todos: array of {text: string, done: boolean} = [{text: "Buy milk", done: false}]
state user: object of {name: string} = {name: ""}
state people: array of {id: number, name: string} = []
resource users url="/api/users" into=people auto=true
Column gap=lg
  Heading text="Shop" level=1
  Button label="Add" disabled=eq($count, 5)
    on press: state.update target=count op=inc; nav.go to="/"
  Text text=concat("Items: ", $count) if gt($count, 0)
  each todo in $todos
    Text text=$todo.text
- A capital name is a component, a small one an html tag; "text <value>" is a text node; "fragment" groups.
- $name is { "bind": "state.name" }; inside each, $todo.text and $index; in a handler $event.value.
- name(arg, arg) is an expression ({ "fn": name, "args": [...] }); there are no operators.
- "if <condition>" at the end of a line is visible. @key=x, @frame=... are the node's own fields (not props).
- Text with spaces or symbols is in quotes; lists and objects: ["a", "b"], [{id: a, label: "First"}].
- An action has no "if": to switch a button off write disabled=lte($qty, 1); for two behaviours write two buttons, one with if $liked and one with if not($liked).
- op is inc, dec or toggle. loading= and error= of a resource name states you declared (state busy: boolean = false, state problem: string = "")."#;

/// The skill that teaches an agent to write pages in this form.
pub const DSL: &str = include_str!("../../../skills/agui/DSL.md");

/// Props that are yes or no: `label=Add disabled` is a mistake to point at, not the text "Add disabled".
const FLAGS: &[&str] =
    &["disabled", "required", "loading", "open", "checked", "floating", "sticky", "highlighted", "streaming", "muted", "loop", "active", "visible", "hidden", "indeterminate"];

const RESERVED: [&str; 4] = ["true", "false", "null", "if"];

fn is_word(s: &str) -> bool {
    let mut c = s.chars();
    matches!(c.next(), Some(x) if x.is_ascii_alphabetic()) && c.all(|x| x.is_ascii_alphanumeric() || x == '_' || x == '-') && !RESERVED.contains(&s)
}
fn quote(s: &str) -> String {
    serde_json::to_string(s).unwrap()
}
fn special(h: &str) -> bool {
    h == "event" || h == "index" || h == "state"
}

// ---------- print ----------
pub fn val(v: &Value, sc: &Scope, out: &mut String) {
    match v {
        Value::Object(o) => {
            if let (1, Some(Value::String(b))) = (o.len(), o.get("bind")) {
                let (head, name) = match b.strip_prefix("state.") {
                    Some(r) => (r.split('.').next().unwrap(), Some(r)),
                    None => (b.split('.').next().unwrap(), None),
                };
                let ok = b.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '.');
                match name {
                    Some(r) if ok && !special(head) && !sc.contains(head) => {
                        out.push('$');
                        out.push_str(r);
                        return;
                    }
                    None if ok && (head == "event" || head == "index" || sc.contains(head)) => {
                        out.push('$');
                        out.push_str(b);
                        return;
                    }
                    _ => {}
                }
            }
            if let (2, Some(Value::String(f)), Some(Value::Array(a))) = (o.len(), o.get("fn"), o.get("args")) {
                out.push_str(f);
                out.push('(');
                list(a, sc, out);
                out.push(')');
                return;
            }
            out.push('{');
            for (i, (k, x)) in o.iter().enumerate() {
                if i > 0 {
                    out.push_str(", ");
                }
                if is_word(k) {
                    out.push_str(k)
                } else {
                    out.push_str(&quote(k))
                }
                out.push_str(": ");
                val(x, sc, out);
            }
            out.push('}');
        }
        Value::Array(a) => {
            out.push('[');
            list(a, sc, out);
            out.push(']');
        }
        Value::String(s) if is_word(s) => out.push_str(s),
        Value::String(s) => out.push_str(&quote(s)),
        x => out.push_str(&x.to_string()),
    }
}
fn list(a: &[Value], sc: &Scope, out: &mut String) {
    for (i, x) in a.iter().enumerate() {
        if i > 0 {
            out.push_str(", ");
        }
        val(x, sc, out);
    }
}
fn pairs(o: &Map<String, Value>, skip: &str, sc: &Scope, out: &mut String) {
    for (k, v) in o {
        if k != skip {
            out.push(' ');
            out.push_str(k);
            out.push('=');
            val(v, sc, out);
        }
    }
}

fn node(n: &Value, d: usize, sc: &Scope, out: &mut String) {
    let empty = Map::new();
    let o = n.as_object().unwrap_or(&empty);
    let kind = o.get("kind").and_then(|k| k.as_str()).unwrap_or("");
    let pad = "  ".repeat(d);
    out.push_str(&pad);
    let mut inner = sc.clone();
    let used: &[&str] = match kind {
        "each" => {
            let a = o.get("as").and_then(|a| a.as_str()).unwrap_or("item");
            out.push_str(&format!("each {a} in "));
            val(o.get("of").unwrap_or(&Value::Null), sc, out);
            inner.insert(a.into());
            &["kind", "as", "of", "children"]
        }
        "text" => {
            out.push_str("text ");
            val(o.get("value").unwrap_or(&Value::Null), sc, out);
            &["kind", "value", "visible"]
        }
        "fragment" => {
            out.push_str("fragment");
            &["kind", "children"]
        }
        _ => {
            out.push_str(o.get(if kind == "element" { "tag" } else { "name" }).and_then(|x| x.as_str()).unwrap_or("?"));
            &["kind", "name", "tag", "props", "on", "visible", "children"]
        }
    };
    if used.contains(&"props") {
        if let Some(p) = o.get("props").and_then(|p| p.as_object()) {
            if p.is_empty() {
                out.push_str(" @props={}");
            }
            pairs(p, "", sc, out);
        }
    }
    for (k, v) in o {
        if !used.contains(&k.as_str()) {
            out.push_str(&format!(" @{k}="));
            val(v, sc, out);
        }
    }
    if used.contains(&"visible") {
        if let Some(v) = o.get("visible") {
            out.push_str(" if ");
            val(v, sc, out);
        }
    }
    out.push('\n');
    if used.contains(&"on") {
        if let Some(on) = o.get("on").and_then(|x| x.as_object()) {
            for (ev, acts) in on {
                out.push_str(&pad);
                out.push_str(&format!("  on {ev}: "));
                for (i, a) in acts.as_array().into_iter().flatten().enumerate() {
                    if i > 0 {
                        out.push_str("; ");
                    }
                    if let Some(a) = a.as_object() {
                        out.push_str(a.get("action").and_then(|x| x.as_str()).unwrap_or("?"));
                        pairs(a, "action", sc, out);
                    }
                }
                out.push('\n');
            }
        }
    }
    for c in o.get("children").and_then(|c| c.as_array()).into_iter().flatten() {
        node(c, d + 1, &inner, out);
    }
}
pub fn to_text(doc: &Value) -> String {
    let sc = Scope::new();
    let mut out = String::new();
    let Some(o) = doc.as_object() else { return out };
    for (k, v) in o {
        match k.as_str() {
            "specVersion" | "state" | "resources" | "root" => {}
            "meta" => {
                out.push_str("meta ");
                val(v, &sc, &mut out);
                out.push('\n');
            }
            _ => {
                out.push_str(&format!("@{k} "));
                val(v, &sc, &mut out);
                out.push('\n');
            }
        }
    }
    let mut head = format!("spec {}\n", o.get("specVersion").and_then(|s| s.as_str()).unwrap_or("1"));
    head.push_str(&out);
    out = head;
    for (k, s) in o.get("state").and_then(|s| s.as_object()).into_iter().flatten() {
        let ty = s.get("type").and_then(|t| t.as_str());
        let Some(so) = s.as_object().filter(|_| ty.is_some()) else {
            out.push_str(&format!("state {k} "));
            val(s, &sc, &mut out);
            out.push('\n');
            continue;
        };
        if so.keys().any(|k| !["type", "initial", "items", "fields"].contains(&k.as_str()) || (so.contains_key("fields") && ty != Some("object"))) {
            out.push_str(&format!("state {k} "));
            val(s, &sc, &mut out);
            out.push('\n');
            continue;
        }
        out.push_str(&format!("state {k}: {}", ty.unwrap_or_default()));
        if let Some(f) = so.get("fields") {
            out.push_str(" of ");
            val(f, &sc, &mut out);
        }
        if let Some(it) = so.get("items") {
            out.push_str(" of ");
            match it.get("fields") {
                Some(f) if it.as_object().is_some_and(|o| o.len() == 1) => val(f, &sc, &mut out),
                _ => val(it, &sc, &mut out),
            }
        }
        if let Some(i) = so.get("initial") {
            out.push_str(" = ");
            val(i, &sc, &mut out);
        }
        out.push('\n');
    }
    for (k, r) in o.get("resources").and_then(|s| s.as_object()).into_iter().flatten() {
        out.push_str(&format!("resource {k}"));
        pairs(r.as_object().unwrap_or(&Map::new()), "", &sc, &mut out);
        out.push('\n');
    }
    if let Some(r) = o.get("root") {
        node(r, 0, &sc, &mut out);
    }
    out
}

// ---------- parse ----------
#[derive(Debug)]
pub struct TextError {
    pub line: usize,
    pub msg: String,
}
struct P<'a> {
    s: &'a str,
    i: usize,
    line: usize,
    sc: &'a Scope,
    depth: usize,
}
type R<T> = Result<T, TextError>;
impl<'a> P<'a> {
    fn err<T>(&self, m: impl Into<String>) -> R<T> {
        Err(TextError { line: self.line, msg: m.into() })
    }
    fn rest(&self) -> &'a str {
        &self.s[self.i..]
    }
    fn ws(&mut self) {
        while self.rest().starts_with([' ', '\t', '\n']) {
            self.i += 1;
        }
    }
    fn peek(&self) -> Option<char> {
        self.rest().chars().next()
    }
    fn eof(&mut self) -> bool {
        self.ws();
        self.i >= self.s.len()
    }
    fn eat(&mut self, c: char) -> bool {
        self.ws();
        if self.peek() == Some(c) {
            self.i += c.len_utf8();
            true
        } else {
            false
        }
    }
    fn need(&mut self, c: char, whr: &str) -> R<()> {
        if self.eat(c) {
            Ok(())
        } else {
            let near: String = self.rest().chars().take(24).collect();
            self.err(format!("expected '{c}' {whr}, found '{near}'"))
        }
    }
    fn take(&mut self, f: impl Fn(char) -> bool) -> &'a str {
        let r = self.rest();
        let n = r.find(|c| !f(c)).unwrap_or(r.len());
        self.i += n;
        &r[..n]
    }
    fn word(&mut self) -> R<&'a str> {
        self.ws();
        if !matches!(self.peek(), Some(c) if c.is_ascii_alphabetic() || c == '_') {
            let near: String = self.rest().chars().take(24).collect();
            return self.err(format!("expected a name, found '{near}'. Properties are written name=value"));
        }
        Ok(self.take(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-'))
    }
    fn dotted(&mut self) -> R<&'a str> {
        self.ws();
        let r = self.take(|c| c.is_ascii_alphanumeric() || c == '_' || c == '.' || c == '-');
        if r.is_empty() {
            self.err("expected a name")
        } else {
            Ok(r)
        }
    }
    fn kw(&mut self, k: &str) -> bool {
        self.ws();
        if let Some(r) = self.rest().strip_prefix(k) {
            if r.starts_with([' ', '\t', '\n', '(', '$']) {
                self.i += k.len();
                return true;
            }
        }
        false
    }
    fn seq(&mut self, end: char) -> R<Vec<Value>> {
        let mut v = vec![];
        loop {
            if self.eat(end) {
                return Ok(v);
            }
            v.push(self.expr()?);
            if !self.eat(',') {
                self.need(end, "or ',' in the list")?;
                return Ok(v);
            }
        }
    }
    fn expr(&mut self) -> R<Value> {
        self.depth += 1;
        if self.depth > 100 {
            return self.err("the value is nested too deep");
        }
        let v = self.value();
        self.depth -= 1;
        v
    }
    /// A property's value: an expression, or text its writer left without quotes (`title=Order summary`), which ends before the
    /// next `name=`, `if <condition>` or `on event:`.
    fn loose(&mut self) -> R<Value> {
        self.ws();
        let from = self.i;
        let strict = self.expr();
        if strict.as_ref().is_ok_and(|v| !v.is_string() && !v.is_number()) || strict.is_ok() && (self.eof() || (self.peek() == Some(',') && !matches!(self.rest()[1..].chars().next(), Some(c) if c.is_alphanumeric())) || self.next_starts()) {
            return strict;
        }
        let after = self.i;
        if !matches!(self.s[from..].chars().next(), Some(c) if c.is_alphanumeric() || c == '+') {
            return strict;
        }
        self.i = from;
        while self.i < self.s.len() {
            let at = self.i;
            if self.rest().starts_with([' ', '\t', '\n']) {
                self.ws();
                if self.i >= self.s.len() || self.next_starts() {
                    self.i = at;
                    break;
                }
                continue;
            }
            self.i += self.peek().map_or(1, char::len_utf8);
        }
        let raw = self.s[from..self.i].trim();
        let raw = if self.i < self.s.len() { raw.trim_end_matches(',') } else { raw };
        let last = raw.rsplit([' ', '\t']).next().unwrap_or("");
        if raw.contains(['"', '$', '(', ')', '[', ']', '{', '}', '=', '\n', ';', '<', '>']) || raw.contains(" #") || FLAGS.contains(&last) {
            self.i = after;
            return strict.and_then(|_| {
                self.err(if FLAGS.contains(&last) {
                    format!("write {last}=true, and text with spaces in quotes")
                } else {
                    format!("text with spaces or symbols needs quotes, found '{raw}'")
                })
            });
        }
        Ok(raw.into())
    }
    /// Is this the start of something new on the line: `name=`, `@name=`, `if <condition>`, `on event:`?
    fn next_starts(&self) -> bool {
        let r = self.rest();
        let word = |s: &str| s.find(|c: char| !(c.is_ascii_alphanumeric() || c == '_' || c == '-')).unwrap_or(s.len());
        if let Some(x) = r.strip_prefix("if").filter(|x| x.starts_with([' ', '('])) {
            let x = x.trim_start();
            return x.starts_with(['$', '(', '{']) || x[word(x)..].starts_with('.') && (matches!(&x[..word(x)], "state" | "event") || self.sc.contains(&x[..word(x)])) || x[word(x)..].starts_with('(') || matches!(&x[..word(x)], "true" | "false");
        }
        if let Some(x) = r.strip_prefix("on ") {
            return word(x) > 0 && x[word(x)..].starts_with(':');
        }
        let r = r.strip_prefix('@').unwrap_or(r);
        let n = word(r);
        n > 0 && r[n..].starts_with('=') && !r[n..].starts_with("==")
    }
    fn value(&mut self) -> R<Value> {
        self.ws();
        let Some(c) = self.peek() else { return self.err("a value is missing at the end of the line") };
        match c {
            '"' | '\'' => {
                let b = self.rest().as_bytes();
                let mut j = 1;
                while j < b.len() && b[j] != c as u8 {
                    j += if b[j] == b'\\' { 2 } else { 1 };
                }
                if j >= b.len() {
                    return self.err("a text is not closed: the closing quote is missing");
                }
                let raw = &self.rest()[1..j];
                self.i += j + 1;
                let q = if c == '"' { format!("\"{}\"", raw.replace('\n', "\\n")) } else { format!("\"{}\"", raw.replace("\\'", "'").replace('"', "\\\"").replace('\n', "\\n")) };
                serde_json::from_str(&q).or_else(|_| self.err(format!("bad escape in text {q}")))
            }
            '$' => {
                self.i += 1;
                let mut n = self.take(|c| c.is_ascii_alphanumeric() || c == '_' || c == '.');
                // $bind(state.name), $(state.name)
                let wrapped = (n == "bind" || n.is_empty()) && self.eat('(');
                if wrapped {
                    n = self.dotted()?;
                    self.need(')', "after the state's name")?;
                    return Ok(
                        json!({ "bind": if special(n.split('.').next().unwrap()) || self.sc.contains(n.split('.').next().unwrap()) { n.to_string() } else { format!("state.{n}") } }),
                    );
                }
                if n.is_empty() {
                    return self.err("expected a name after $");
                }
                let n2 = n.trim_end_matches('.');
                self.i -= n.len() - n2.len();
                let h = n2.split('.').next().unwrap();
                Ok(json!({ "bind": if special(h) || self.sc.contains(h) { n2.to_string() } else { format!("state.{n2}") } }))
            }
            '[' => {
                self.i += 1;
                Ok(Value::Array(self.seq(']')?))
            }
            '(' => {
                self.i += 1;
                let v = self.expr()?;
                self.need(')', "")?;
                Ok(v)
            }
            '{' => {
                self.i += 1;
                let mut o = Map::new();
                loop {
                    if self.eat('}') {
                        return Ok(Value::Object(o));
                    }
                    let k = if matches!(self.peek(), Some('"') | Some('\'')) { self.expr()?.as_str().unwrap_or("").to_string() } else { self.word()?.to_string() };
                    if !self.eat('=') {
                        self.need(':', &format!("after '{k}'"))?;
                    }
                    let v = self.expr()?;
                    put(&mut o, &k, v, self.line)?;
                    if !self.eat(',') {
                        self.need('}', "or ',' in the object")?;
                        return Ok(Value::Object(o));
                    }
                }
            }
            _ if c.is_ascii_digit() || c == '-' => {
                let t = self.take(|c| c.is_ascii_alphanumeric() || "+-.".contains(c));
                serde_json::from_str(t).or_else(|_| self.err(format!("'{t}' is not a number; put text in quotes: \"{t}\"")))
            }
            _ if c.is_ascii_alphabetic() => {
                let w = self.word()?;
                if self.peek() == Some('(') {
                    self.i += 1;
                    let a = self.seq(')')?;
                    return Ok(json!({ "fn": w, "args": a }));
                }
                // state.name, event.value, item.text without the $
                if self.rest().starts_with('.') && (w == "state" || w == "event" || self.sc.contains(w)) {
                    self.i -= w.len();
                    return Ok(json!({ "bind": self.dotted()?.trim_end_matches('.') }));
                }
                if let Some(x) = self.peek() {
                    if !" \t\n,;)]}|".contains(x) {
                        return self.err(format!("text with '{x}' in it needs quotes: \"{w}{x}...\""));
                    }
                }
                Ok(match w {
                    "true" => true.into(),
                    "false" => false.into(),
                    "null" => Value::Null,
                    _ => w.into(),
                })
            }
            _ => self.err(format!("unexpected '{c}'; text with spaces or symbols needs quotes")),
        }
    }
    fn actions(&mut self) -> R<Vec<Value>> {
        let mut acts = vec![];
        loop {
            if self.eof() {
                return Ok(acts);
            }
            let name = self.dotted()?;
            let mut a = Map::new();
            a.insert("action".into(), name.into());
            loop {
                if self.eof() || self.peek() == Some(';') {
                    break;
                }
                if self.eat(',') {
                    continue;
                }
                let k = self.word()?;
                if k == "if" {
                    return self.err("an action has no 'if': put the condition in the value (value=if($open, 1, 2)), or show or disable the component with it");
                }
                if !self.eat('=') {
                    self.need('=', &format!("after '{k}' (an action is written: state.set target=name value=1; join actions with ';')"))?;
                }
                let v = self.expr()?;
                put(&mut a, k, v, self.line)?;
            }
            acts.push(Value::Object(a));
            if !self.eat(';') {
                return Ok(acts);
            }
        }
    }
}
struct N {
    v: Map<String, Value>,
    line: usize,
    on: Vec<(String, usize)>,
    kids: Vec<N>,
    indent: usize,
    sc: Scope,
    /// an `if` with nothing under it gave this node its condition: it must have no children beside that line
    alone: bool,
}
/// Ends the nodes that a line at `indent` is not under.
fn close(stack: &mut Vec<N>, roots: &mut Vec<N>, indent: usize) -> R<()> {
    while stack.last().is_some_and(|n| n.indent >= indent) {
        let n = stack.pop().unwrap();
        attach(n, &mut stack.last_mut(), roots)?;
    }
    Ok(())
}
/// `if <condition>` on a line of its own stands for the lines under it, or, with none, for the line it is under.
const IF: &str = "@if";
fn both(a: Option<Value>, b: Value) -> Value {
    match a {
        Some(a) if a != b => json!({ "fn": "and", "args": [b, a] }),
        _ => b,
    }
}
fn shown_if(mut n: N, cond: &Value) -> N {
    if n.v.get("kind").is_some_and(|k| k == "fragment" || k == "each") {
        n.kids = n.kids.into_iter().map(|k| shown_if(k, cond)).collect(); // these have no visible of their own
    } else {
        let v = both(n.v.remove("visible"), cond.clone());
        n.v.insert("visible".into(), v);
    }
    n
}
/// Puts `n` under its parent (or among the roots).
fn attach(mut n: N, parent: &mut Option<&mut N>, roots: &mut Vec<N>) -> R<()> {
    // "fragment if $a", "each t in $todos if $a": these have no visible of their own, so it goes to what is in them
    if n.v.get("kind").is_some_and(|k| k == "fragment" || k == "each") && !n.kids.is_empty() {
        if let Some(cond) = n.v.remove("visible") {
            n = shown_if(n, &cond);
        }
    }
    let mut out = vec![];
    match n.v.get(IF).cloned() {
        None => out.push(n),
        Some(cond) if !n.kids.is_empty() => out.extend(n.kids.into_iter().map(|k| shown_if(k, &cond))),
        Some(cond) => match parent {
            Some(p) if p.kids.is_empty() && !p.v.contains_key(IF) => {
                let v = both(p.v.remove("visible"), cond);
                p.v.insert("visible".into(), v);
                p.alone = true;
            }
            Some(_) => return Err(TextError { line: n.line, msg: "nothing stands under this 'if': indent the lines it is for under it, or put it at the end of their line".into() }),
            None => return Err(TextError { line: n.line, msg: "'if' stands alone: put it at the end of the line it is for".into() }),
        },
    }
    match parent {
        Some(p) => p.kids.extend(out),
        None => roots.extend(out),
    }
    Ok(())
}
fn finish(n: N, ptr: String, lines: &mut Vec<(String, usize)>) -> Value {
    lines.push((ptr.clone(), n.line));
    for (e, l) in &n.on {
        lines.push((format!("{ptr}/on/{e}"), *l));
    }
    let mut v = n.v;
    if !n.kids.is_empty() {
        let k = n.kids.into_iter().enumerate().map(|(i, k)| finish(k, format!("{ptr}/children/{i}"), lines)).collect();
        v.insert("children".into(), Value::Array(k));
    }
    Value::Object(v)
}
/// Lines, joined while a bracket is open, so a long list may be written over several lines.
fn logical(text: &str) -> Vec<(usize, usize, String)> {
    let mut out: Vec<(usize, usize, String)> = vec![];
    let (mut depth, mut q) = (0i32, None::<char>);
    for (n, raw) in text.lines().enumerate() {
        let t = raw.trim_end();
        if depth == 0 && q.is_none() {
            if t.trim().is_empty() || t.trim_start().starts_with('#') || t.trim_start().starts_with("```") {
                continue;
            }
            out.push((n + 1, t.chars().take_while(|c| c.is_whitespace()).map(|c| if c == '\t' { 2 } else { 1 }).sum(), t.trim_start().to_string()));
        } else {
            let l = &mut out.last_mut().unwrap().2;
            l.push('\n');
            l.push_str(t);
        }
        let mut esc = false;
        for c in t.chars() {
            if esc {
                esc = false;
                continue;
            }
            match (q, c) {
                (Some(_), '\\') => esc = true,
                (Some(x), c) if c == x => q = None,
                (Some(_), _) => {}
                (None, '"') => q = Some('"'),
                (None, '[' | '{' | '(') => depth += 1,
                (None, ']' | '}' | ')') => depth = (depth - 1).max(0),
                _ => {}
            }
        }
        if depth == 0 {
            q = None;
        }
    }
    out
}
/// Adds `k`; the same name a second time is a mistake to point at: one of the two would be lost without a word.
fn put(o: &mut Map<String, Value>, k: &str, v: Value, line: usize) -> R<()> {
    if o.contains_key(k) {
        let msg = if k == "visible" { "there are two conditions: join them, if and($a, $b)".into() } else { format!("'{k}' is given twice") };
        return Err(TextError { line, msg });
    }
    o.insert(k.into(), v);
    Ok(())
}
fn put_event(v: &mut Map<String, Value>, on: &mut Vec<(String, usize)>, ev: &str, acts: Vec<Value>, line: usize) -> R<()> {
    let Some(all) = v.entry("on").or_insert_with(|| json!({})).as_object_mut() else { return Ok(()) };
    if all.contains_key(ev) {
        return Err(TextError { line, msg: format!("'on {ev}' is there twice: write its actions on one line, joined with ';'") });
    }
    all.insert(ev.into(), Value::Array(acts));
    on.push((ev.into(), line));
    Ok(())
}
/// The node a handler or a property on a line of its own is for: the one it stands under. `None`: that cannot be said.
fn owner<'a>(stack: &'a mut Vec<N>, roots: &mut Vec<N>, indent: usize, line: usize, what: &str) -> R<&'a mut N> {
    close(stack, roots, indent + 1)?;
    if stack.last().is_some_and(|n| n.indent == indent && n.v.contains_key(IF)) {
        close(stack, roots, indent)?; // the condition above it was for the same component
    }
    let e = |msg: String| Err(TextError { line, msg });
    let level = stack.last().is_some_and(|n| n.indent == indent);
    if level && stack.len() > 1 {
        return e(format!("{what} stands beside a component, so it could be for that one or for the one around both: put it on the component's own line, or indented under it before its children"));
    }
    match stack.last_mut() {
        None => e(format!("{what} must stand indented under a component")),
        Some(n) if n.v.contains_key(IF) => e(format!("{what} cannot depend on a condition: 'if' shows or hides a component. Put it under the component, not under the 'if'")),
        Some(n) if !level && !n.kids.is_empty() => e(format!("{what} stands after the component's children: put it before them")),
        Some(n) => Ok(n),
    }
}
/// The rest of a node's line: `name=value` (props), `@name=value` (the node's own), `if <condition>`, `on event: action`.
fn fields(p: &mut P, v: &mut Map<String, Value>, on: &mut Vec<(String, usize)>) -> R<()> {
    loop {
        if p.eof() {
            return Ok(());
        }
        if p.eat(',') {
            continue;
        }
        if p.peek() == Some(':') && p.rest()[1..].trim_start().starts_with("on ") {
            p.eat(':');
            continue;
        }
        if p.kw("if") {
            let x = p.expr()?;
            put(v, "visible", x, p.line)?;
            continue;
        }
        if p.kw("on") {
            let ev = p.word()?.to_string();
            p.need(':', "after the event name")?;
            let a = p.actions()?;
            put_event(v, on, &ev, a, p.line)?;
            continue;
        }
        if p.peek().is_some_and(|c| "=<>!&|+*/?".contains(c)) {
            return p.err(format!(
                "no operators: '{}' is written with a function, for example eq($a, 1), gt($a, 0), not($a), and($a, $b), add($a, 1), if($a, \"x\", \"y\"); a value needs its name before the =",
                p.rest()
            ));
        }
        let own = p.eat('@');
        let k = p.word()?.to_string();
        let colon = !p.eat('=');
        if colon && !p.eat(':') {
            return p.err(format!("expected '=' after '{k}': properties are written name=value, and text with spaces needs quotes"));
        }
        p.ws();
        let quoted = p.rest().starts_with(['"', '\'']);
        let x = p.loose()?;
        // "title: Orders subtitle: Today" would become one text; so would "Now open: come in", which then needs its quotes
        let named = |w: &str| w.len() > 1 && w.ends_with(':') && w.starts_with(|c: char| c.is_ascii_lowercase());
        if !quoted && x.as_str().is_some_and(|s| s.split_whitespace().skip(1).any(named)) {
            return p.err(format!("write {k}=\"...\": properties are name=value, and text with spaces is in quotes"));
        }
        if own && matches!(k.as_str(), "kind" | "name" | "tag" | "children") {
            return p.err(format!("@{k} is not written this way: a line starts with the component's name, its children are the lines under it"));
        }
        if own {
            put(v, &k, x, p.line)?;
        } else if k == "if" {
            put(v, "visible", x, p.line)?;
        } else if let Some(props) = v.entry("props").or_insert_with(|| json!({})).as_object_mut() {
            put(props, &k, x, p.line)?;
        }
    }
}
/// The document the text says, and the line each of its parts is on (JSON Pointer, line), for the compiler's messages.
pub fn from_text(text: &str) -> Result<(Value, Vec<(String, usize)>), TextError> {
    let mut doc = Map::new();
    let (mut state, mut res) = (Map::new(), Map::new());
    let (mut stack, mut roots): (Vec<N>, Vec<N>) = (vec![], vec![]);
    let mut lines = vec![];
    let none = Scope::new();
    // the indent of the last "on press:" line, while the lines after it can still be its actions
    let mut handler: Option<usize> = None;
    for (ln, indent, body) in logical(text) {
        // the document's own fields (@$schema "...") stand before the first component, with any name
        let own = stack.is_empty() && roots.is_empty() && body.starts_with('@');
        let cut = body.find(|c: char| if own { c.is_whitespace() } else { !(c.is_ascii_alphanumeric() || "_-@".contains(c)) }).unwrap_or(body.len());
        let first = &body[..cut];
        let mut p = P { s: &body, i: cut, line: ln, sc: &none, depth: 0 };
        match first {
            "spec" => {
                doc.insert("specVersion".into(), p.rest().trim_matches([' ', '"', ':']).into());
                continue;
            }
            "meta" if stack.is_empty() => {
                p.eat(':');
                let v = p.expr()?;
                if !p.eof() {
                    return p.err(format!("unexpected '{}' after meta", p.rest()));
                }
                put(&mut doc, "meta", v, ln)?;
                continue;
            }
            // a heading some models write above the handlers, properties or children
            "events" | "props" | "children" if body[cut..].trim() == ":" => continue,
            // an action on a line of its own, right under "on press:"
            _ if handler.is_some_and(|h| indent > h) && first.starts_with(|c: char| c.is_ascii_lowercase()) && body[cut..].starts_with('.') => {
                let Some(par) = stack.last_mut() else { continue };
                let mut p2 = P { s: p.s, i: 0, line: ln, sc: &par.sc, depth: 0 };
                let a = p2.actions()?;
                if !p2.eof() {
                    return p2.err(format!("unexpected '{}' in the actions", p2.rest()));
                }
                let ev = par.on.last().map(|(e, _)| e.clone()).unwrap_or_default();
                if let Some(Value::Array(list)) = par.v.get_mut("on").and_then(|o| o.get_mut(&ev)) {
                    list.extend(a);
                }
                continue;
            }
            "state" | "list" | "nav" | "resource" if body[cut..].starts_with('.') => return p.err("an action stands after its event: on press: state.set target=x value=1"),
            "state" => {
                let name = p.word()?.to_string();
                p.ws();
                let v = if p.peek() == Some('{') {
                    let v = p.expr()?;
                    if !p.eof() {
                        return p.err(format!("unexpected '{}' after the state (state name: type = value)", p.rest()));
                    }
                    v
                } else {
                    p.need(':', "after the state name (state name: type = value)")?;
                    p.ws();
                    // user: {name: string} = {...} is an object too
                    let bare = p.peek() == Some('{');
                    let ty = if bare { "object" } else { p.word()? };
                    let mut d = Map::new();
                    d.insert("type".into(), ty.into());
                    // user: object = {name: string} = {name: ""}: the first is the fields
                    let two = ty == "object" && !bare && p.eat('=') && {
                        let at = p.i;
                        let two = p.expr().is_ok() && p.eat('=');
                        p.i = if two { at } else { at - 1 };
                        two
                    };
                    if ty == "object" && (bare || two || p.kw("of")) {
                        let mut f = p.expr()?;
                        if let Some(inner) = f.get_mut("fields").filter(|x| x.is_object()) {
                            f = inner.take();
                        }
                        d.insert("fields".into(), f);
                    } else if p.kw("of") {
                        let it = p.expr()?;
                        d.insert("items".into(), if it.is_object() && it.get("fields").is_none() { json!({ "fields": it }) } else { it });
                    }
                    if p.eat('=') {
                        let i = p.expr()?;
                        d.insert("initial".into(), i);
                    }
                    if !p.eof() {
                        return p.err(format!("unexpected '{}' after the state (state name: type = value)", p.rest()));
                    }
                    Value::Object(d)
                };
                lines.push((format!("/state/{name}"), ln));
                put(&mut state, &name, v, ln)?;
                continue;
            }
            "resource" => {
                let name = p.word()?.to_string();
                p.eat(':');
                let mut o = Map::new();
                while !p.eof() {
                    if p.eat(',') {
                        continue;
                    }
                    let k = p.word()?;
                    if !p.eat('=') {
                        p.need('=', &format!("after '{k}'"))?;
                    }
                    let v = p.expr()?;
                    put(&mut o, k, v, ln)?;
                }
                lines.push((format!("/resources/{name}"), ln));
                put(&mut res, &name, Value::Object(o), ln)?;
                continue;
            }
            "@root" | "@state" | "@resources" | "@specVersion" if own => return p.err(format!("{first} is not written this way: spec 1, state name: type = value, resource name url=..., then the components")),
            _ if own => {
                let v = p.expr()?;
                if !p.eof() {
                    return p.err(format!("unexpected '{}' after {first}", p.rest()));
                }
                put(&mut doc, &first[1..], v, ln)?;
                continue;
            }
            "on" => {
                let par = owner(&mut stack, &mut roots, indent, ln, "'on'")?;
                let ev = p.word()?.to_string();
                p.need(':', "after the event name (on press: state.set target=x value=1)")?;
                let mut p2 = P { s: p.s, i: p.i, line: ln, sc: &par.sc, depth: 0 };
                let a = p2.actions()?;
                if !p2.eof() {
                    return p2.err(format!("unexpected '{}' in the actions", p2.rest()));
                }
                put_event(&mut par.v, &mut par.on, &ev, a, ln)?;
                handler = Some(indent);
                continue;
            }
            _ => {}
        }
        handler = None;
        // a property on the next line: "disabled=true" indented under its component
        if body[cut..].starts_with('=') && !body[cut..].starts_with("==") && first != "if" && first.starts_with(|c: char| c.is_ascii_lowercase() || c == '@') {
            let par = owner(&mut stack, &mut roots, indent, ln, &format!("'{first}='"))?;
            let sc = par.sc.clone();
            let mut p2 = P { s: &body, i: 0, line: ln, sc: &sc, depth: 0 };
            fields(&mut p2, &mut par.v, &mut par.on)?;
            continue;
        }
        close(&mut stack, &mut roots, indent)?;
        if stack.last().is_some_and(|n| n.alone) {
            return p.err("the 'if' above stands alone, with more lines beside it: indent the lines it is for under it, or put it at the end of its component's line");
        }
        let sc = stack.last().map(|n| n.sc.clone()).unwrap_or_default();
        let mut inner = sc.clone();
        let mut p = P { s: &body, i: cut, line: ln, sc: &sc, depth: 0 };
        let mut v = Map::new();
        let mut on = vec![];
        match first {
            "each" => {
                let a = p.word()?.to_string();
                if !p.kw("in") {
                    return p.err("write: each name in $list");
                }
                let of = p.expr()?;
                v.insert("kind".into(), "each".into());
                v.insert("of".into(), of);
                inner.insert(a.clone());
                v.insert("as".into(), a.into());
            }
            "if" => {
                p.eat('=');
                let x = p.expr()?;
                p.eat(':');
                if !p.eof() {
                    return p.err(format!("unexpected '{}' after the condition: the lines it is for stand under it, or it stands at the end of their line", p.rest()));
                }
                v.insert(IF.into(), x);
            }
            "text" => {
                v.insert("kind".into(), "text".into());
                p.ws();
                for name in ["text=", "value="] {
                    if p.rest().starts_with(name) {
                        p.i += name.len();
                        break;
                    }
                }
                let x = p.loose()?;
                v.insert("value".into(), x);
            }
            "fragment" => {
                v.insert("kind".into(), "fragment".into());
            }
            "" => {
                let near: String = body.chars().take(30).collect();
                return p.err(format!("a line starts with a component name, 'each', 'text' or 'on', found '{near}'"));
            }
            w if w.starts_with(|c: char| c.is_ascii_lowercase()) => {
                v.insert("kind".into(), "element".into());
                v.insert("tag".into(), w.into());
            }
            w => {
                v.insert("kind".into(), "component".into());
                v.insert("name".into(), w.into());
            }
        }
        fields(&mut p, &mut v, &mut on)?;
        if !on.is_empty() && body.ends_with(':') {
            handler = Some(indent); // "Button label=a on press:" with its actions on the next lines
        }
        stack.push(N { v, line: ln, on, kids: vec![], indent, sc: inner, alone: false });
    }
    close(&mut stack, &mut roots, 0)?;
    doc.entry("specVersion").or_insert_with(|| "1".into());
    if !state.is_empty() {
        doc.insert("state".into(), Value::Object(state));
    }
    if !res.is_empty() {
        doc.insert("resources".into(), Value::Object(res));
    }
    let root = match roots.len() {
        0 => return Err(TextError { line: 1, msg: "there is no component in the document".into() }),
        1 => finish(roots.pop().unwrap(), "/root".into(), &mut lines),
        _ => {
            let l = roots[0].line;
            let mut m = Map::new();
            m.insert("kind".into(), "fragment".into());
            finish(N { v: m, line: l, on: vec![], kids: roots, indent: 0, sc: Scope::new(), alone: false }, "/root".into(), &mut lines)
        }
    };
    doc.insert("root".into(), root);
    Ok((Value::Object(doc), lines))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn root(s: &str) -> Value {
        from_text(s).unwrap_or_else(|e| panic!("line {}: {}\n{s}", e.line, e.msg)).0["root"].clone()
    }
    fn error(s: &str) -> String {
        let e = from_text(s).expect_err(s);
        format!("{}: {}", e.line, e.msg)
    }

    #[test]
    fn the_guide_s_example_is_read_and_written_the_same() {
        let example: String = GUIDE.lines().skip(1).take_while(|l| !l.starts_with("- ")).map(|l| format!("{l}\n")).collect();
        let (doc, lines) = from_text(&example).unwrap_or_else(|e| panic!("line {}: {}", e.line, e.msg));
        assert_eq!(doc["state"]["user"], json!({"type": "object", "fields": {"name": "string"}, "initial": {"name": ""}}));
        assert_eq!(doc["root"]["children"][1]["on"]["press"][1], json!({"action": "nav.go", "to": "/"}));
        assert_eq!(doc["root"]["children"][3]["children"][0]["props"]["text"], json!({"bind": "todo.text"}));
        assert!(lines.contains(&("/root/children/1/on/press".into(), 10)), "{lines:?}");
        assert_eq!(from_text(&to_text(&doc)).unwrap().0, doc);
    }

    #[test]
    fn every_document_of_the_repo_comes_back_the_same() {
        let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
        let mut n = 0;
        for dir in ["spec/examples", "crates/agui-cli/starter", "site/pages", "examples"] {
            let mut todo = vec![root.join(dir)];
            while let Some(d) = todo.pop() {
                for f in std::fs::read_dir(&d).into_iter().flatten().flatten().map(|e| e.path()) {
                    if f.is_dir() {
                        todo.push(f);
                    } else if f.extension().is_some_and(|x| x == "json") {
                        let Ok(doc) = serde_json::from_str::<Value>(&std::fs::read_to_string(&f).unwrap()) else { continue };
                        if !doc["root"]["kind"].is_string() {
                            continue;
                        }
                        let text = to_text(&doc);
                        let (back, _) = from_text(&text).unwrap_or_else(|e| panic!("{} line {}: {}\n{text}", f.display(), e.line, e.msg));
                        assert_eq!(back, doc, "{}\n{text}", f.display());
                        n += 1;
                    }
                }
            }
        }
        // and the example of every component
        let gallery: Value = serde_json::from_str(include_str!("../../../vendor/solidui/gallery.json")).unwrap();
        for item in gallery["items"].as_array().unwrap() {
            let doc: Value = serde_json::from_str(item["code"].as_str().unwrap()).unwrap();
            let (back, _) = from_text(&to_text(&doc)).unwrap_or_else(|e| panic!("{} line {}: {}\n{}", item["name"], e.line, e.msg, to_text(&doc)));
            assert_eq!(back, doc, "{}", item["name"]);
            n += 1;
        }
        assert!(n > 90, "{n} documents");
    }

    #[test]
    fn what_models_write_is_read_as_they_mean_it() {
        // each of these was written by a model in the benchmark of 30 December 2026
        assert_eq!(root("Card title=Order summary subtitle=\"x\"")["props"], json!({"title": "Order summary", "subtitle": "x"}));
        assert_eq!(root("Text text=Item 1 if eq($page, 1)")["props"]["text"], "Item 1");
        assert_eq!(
            root("Text text=If the API is still loading, please wait. if $loading"),
            json!({"kind": "component", "name": "Text", "props": {"text": "If the API is still loading, please wait."}, "visible": {"bind": "state.loading"}})
        );
        assert_eq!(root("Card title=Step 1: Account Details")["props"]["title"], "Step 1: Account Details");
        assert_eq!(root("Heading level=2 text=1,240")["props"], json!({"level": 2, "text": "1,240"}));
        assert_eq!(root("Row gap=sm, align=center")["props"], json!({"gap": "sm", "align": "center"}));
        assert_eq!(root("Button label=+1")["props"]["label"], "+1");
        assert_eq!(root("Text text=\"a\"\n  if $a"), root("Text text=\"a\" if $a"));
        assert_eq!(
            root("Column\n  if $a\n    Text text=x\n    Text text=y if $b\n  Text text=z"),
            root("Column\n  Text text=x if $a\n  Text text=y if and($a, $b)\n  Text text=z")
        );
        assert_eq!(root("Button label=x\n  disabled=true\n  on press: nav.go to=\"/\""), root("Button label=x disabled=true on press: nav.go to=\"/\""));
        assert_eq!(root("Sidebar brand=S\n  items=[\n    {id: a, label: \"A\"},\n  ]")["props"]["items"], json!([{"id": "a", "label": "A"}]));
        assert_eq!(root("Button label=x\n  events:\n    on press:\n      state.set target=a value=1\n      nav.go to=\"/b\"")["on"]["press"][1]["to"], "/b");
        assert_eq!(root("Input value=$bind(state.name) : on change: state.set target=name value=$event.value")["props"]["value"], json!({"bind": "state.name"}));
        assert_eq!(root("Button label=x\n  if $a\n  on press:\n    theme.toggle\n    nav.go to=\"/b\"")["on"]["press"], json!([{"action": "theme.toggle"}, {"action": "nav.go", "to": "/b"}]));
        assert_eq!(root("Text text=See if state.open"), root("Text text=See if $open"));
        assert_eq!(root("Card title: \"A b: c\" subtitle: Today")["props"], json!({"title": "A b: c", "subtitle": "Today"}));
        assert_eq!(root("Column\n  each t in $todos\n    Text text=Done if t.done")["children"][0]["children"][0]["visible"], json!({"bind": "t.done"}));
        assert_eq!(root("Column\n  if $a\n    each t in $todos\n      Text text=$t.name"), root("Column\n  each t in $todos\n    Text text=$t.name if $a"));
        assert_eq!(root("Button label=a on press:\n  nav.go to=\"/\""), root("Button label=a on press: nav.go to=\"/\""));
        assert_eq!(root("Column\n  fragment if $a\n    Text text=x\n    Text text=y if $b"), root("Column\n  fragment\n    if $a\n      Text text=x\n      Text text=y if $b"));
        assert_eq!(root("Column\n  each t in $todos if $a\n    Text text=$t.name"), root("Column\n  each t in $todos\n    Text text=$t.name if $a"));
        assert_eq!(root("Text text=\"x\" if=$a"), root("Text text=\"x\" if $a"));
        assert_eq!(root("Text text=Hello there,")["props"]["text"], "Hello there,");
        assert_eq!(from_text("@$schema \"https://a/b.json\"\nColumn").unwrap().0["$schema"], "https://a/b.json");
        assert_eq!(root("Input value=state.name")["props"]["value"], json!({"bind": "state.name"}));
        assert_eq!(root("p\n  text text=$item"), root("p\n  text $item"));
        let s = |t: &str| from_text(&format!("{t}\nColumn")).unwrap().0["state"].clone();
        let user = json!({"w": {"type": "object", "fields": {"city": "string"}, "initial": {"city": ""}}});
        for t in ["state w: object of {city: string} = {city: \"\"}", "state w: {city: string} = {city: \"\"}", "state w: object = {fields: {city: string}} = {city: \"\"}"] {
            assert_eq!(s(t), user, "{t}");
        }
        assert_eq!(s("state w: object = {city: \"\"}"), json!({"w": {"type": "object", "initial": {"city": ""}}}));
    }

    #[test]
    fn the_skill_for_agents_teaches_the_same_form() {
        assert!(DSL.contains(GUIDE), "skills/agui/DSL.md must hold the text of GUIDE");
        let mut n = 0;
        for block in DSL.split("```text\n").skip(1) {
            let t = block.split("```").next().unwrap();
            from_text(t).unwrap_or_else(|e| panic!("DSL.md line {}: {}\n{t}", e.line, e.msg));
            n += 1;
        }
        assert!(n >= 1);
    }

    #[test]
    fn a_broken_document_is_printed_without_a_crash() {
        for d in [r#"{"root":{"kind":"text"}}"#, r#"{"root":{"kind":"each"}}"#, r#"{"root":{"kind":"component","name":"B","on":{"press":[{"target":"a"},1]}}}"#, r#"{"state":{"a":[1],"b":1},"resources":{"a":1},"root":{"kind":"x","props":1,"children":2}}"#, "[]"] {
            to_text(&serde_json::from_str(d).unwrap());
        }
    }

    #[test]
    fn what_could_mean_two_things_is_an_error_that_says_how() {
        assert!(error("Button label=Add item disabled").contains("write disabled=true"));
        assert!(error("Column\n  EmptyState =\"No projects\"").starts_with("2: no operators"));
        assert!(error("Button label=x\n  on press: state.set target=a value=1 if $b").contains("an action has no 'if'"));
        assert!(error("Button label=eq($a, 1) ? \"x\" : \"y\"").contains("no operators"));
        assert!(error("if $a").contains("stands alone"));
        // nothing may be lost or land on another component without a word
        assert!(error("Button label=x\n  if $a\n    on press: nav.go to=\"/\"").contains("cannot depend on a condition"));
        assert!(error("Button label=x\n  if $a\n    disabled=true").contains("cannot depend on a condition"));
        assert!(error("Box\n  Button label=Buy on press: nav.go to=\"/a\"\n  on press: nav.go to=\"/b\"").contains("beside a component"));
        assert!(error("Box\n  Button label=Buy\n  gap=lg").contains("beside a component"));
        assert!(error("Button label=x\n  on press: nav.go to=\"/a\"\n  on press: nav.go to=\"/b\"").contains("twice"));
        for t in ["Text text=a text=b", "Text text=a if $a if $b", "state a: number = 1\nstate a: number = 2\nColumn", "Column\n  Button label=x @key=a @key=b"] {
            assert!(error(t).contains("twice") || error(t).contains("two conditions"), "{t}");
        }
        assert!(error("Column\n  if $a\n  Button label=x").contains("lines beside it"));
        assert!(error("Column\n  Button label=x\n  if $a").contains("nothing stands under"));
        assert!(error("meta {a: 1} b\nColumn").contains("after meta"));
        assert!(error("Card title: Orders subtitle: Today").contains("name=value"));
        assert!(error("Column @children=[a]\n  Text text=a").contains("not written this way"));
        assert!(error("@root {a: 1}\nColumn").contains("not written this way"));
        assert!(error("state a {type: boolean} junk\nColumn").contains("unexpected"));
        assert!(error("Text text=Hello # a note").contains("needs quotes"));
        assert!(error("").contains("no component"));
        assert!(error(&format!("Text text={}", "[".repeat(5000))).contains("too deep"));
        assert!(error("Text text=\"open").contains("not closed"));
    }
}
