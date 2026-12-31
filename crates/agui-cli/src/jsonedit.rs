//! Changes one place of a JSON file and leaves the rest of its text as it was: the order of keys, the spacing, the short
//! objects kept on one line. The screen editor (`agui dev`, `agui start --edit`) writes the project's own files with it, so a
//! change made on the screen is a small diff in git, the same as a change made by hand.
//!
//! The text is read once into a tree of byte ranges; each change replaces one range. A value written new (a prop, a node)
//! is laid out like the files `agui init` makes: on one line when it is short, else one key per line, a node's keys in the
//! usual order (kind, name, props, on, children).
use serde_json::Value;

/// Where a value is in the text: [start, end) in bytes, and what it holds.
#[derive(Debug)]
enum Span {
    Obj { start: usize, end: usize, items: Vec<(String, usize, Span)> },
    Arr { start: usize, end: usize, items: Vec<Span> },
    Leaf { start: usize, end: usize },
}

impl Span {
    fn range(&self) -> (usize, usize) {
        match self {
            Span::Obj { start, end, .. } | Span::Arr { start, end, .. } | Span::Leaf { start, end } => (*start, *end),
        }
    }
}

struct Reader<'a> {
    b: &'a [u8],
    i: usize,
}

impl Reader<'_> {
    fn ws(&mut self) {
        while self.i < self.b.len() && matches!(self.b[self.i], b' ' | b'\n' | b'\r' | b'\t') {
            self.i += 1;
        }
    }
    fn value(&mut self, depth: usize) -> Result<Span, String> {
        if depth > 200 {
            return Err("the JSON is nested too deep".into());
        }
        self.ws();
        let start = self.i;
        match self.b.get(self.i) {
            Some(b'{') => {
                self.i += 1;
                let mut items = vec![];
                self.ws();
                if self.b.get(self.i) == Some(&b'}') {
                    self.i += 1;
                    return Ok(Span::Obj { start, end: self.i, items });
                }
                loop {
                    self.ws();
                    let ks = self.i;
                    self.string()?;
                    let key: String = serde_json::from_slice(&self.b[ks..self.i]).map_err(|e| e.to_string())?;
                    self.ws();
                    if self.b.get(self.i) != Some(&b':') {
                        return Err(format!("':' expected at byte {}", self.i));
                    }
                    self.i += 1;
                    let v = self.value(depth + 1)?;
                    items.push((key, ks, v));
                    self.ws();
                    match self.b.get(self.i) {
                        Some(b',') => self.i += 1,
                        Some(b'}') => {
                            self.i += 1;
                            return Ok(Span::Obj { start, end: self.i, items });
                        }
                        _ => return Err(format!("',' or '}}' expected at byte {}", self.i)),
                    }
                }
            }
            Some(b'[') => {
                self.i += 1;
                let mut items = vec![];
                self.ws();
                if self.b.get(self.i) == Some(&b']') {
                    self.i += 1;
                    return Ok(Span::Arr { start, end: self.i, items });
                }
                loop {
                    items.push(self.value(depth + 1)?);
                    self.ws();
                    match self.b.get(self.i) {
                        Some(b',') => self.i += 1,
                        Some(b']') => {
                            self.i += 1;
                            return Ok(Span::Arr { start, end: self.i, items });
                        }
                        _ => return Err(format!("',' or ']' expected at byte {}", self.i)),
                    }
                }
            }
            Some(b'"') => {
                self.string()?;
                Ok(Span::Leaf { start, end: self.i })
            }
            Some(_) => {
                while self.i < self.b.len() && !matches!(self.b[self.i], b',' | b'}' | b']' | b' ' | b'\n' | b'\r' | b'\t') {
                    self.i += 1;
                }
                if self.i == start {
                    return Err(format!("a value expected at byte {start}"));
                }
                Ok(Span::Leaf { start, end: self.i })
            }
            None => Err("the JSON ends too early".into()),
        }
    }
    fn string(&mut self) -> Result<(), String> {
        if self.b.get(self.i) != Some(&b'"') {
            return Err(format!("'\"' expected at byte {}", self.i));
        }
        self.i += 1;
        while self.i < self.b.len() {
            match self.b[self.i] {
                b'\\' => self.i += 2,
                b'"' => {
                    self.i += 1;
                    return Ok(());
                }
                _ => self.i += 1,
            }
        }
        Err("a string is not closed".into())
    }
}

/// A JSON file's text, ready for changes at JSON Pointers ("/root/children/2/props/label").
pub struct Doc {
    pub text: String,
}

/// "/a/b~1c" -> ["a", "b/c"]
pub fn segments(ptr: &str) -> Vec<String> {
    if ptr.is_empty() {
        return vec![];
    }
    ptr.trim_start_matches('/').split('/').map(|s| s.replace("~1", "/").replace("~0", "~")).collect()
}

pub fn pointer(segs: &[String]) -> String {
    segs.iter().map(|s| format!("/{}", s.replace('~', "~0").replace('/', "~1"))).collect()
}

impl Doc {
    pub fn new(text: &str) -> Result<Doc, String> {
        serde_json::from_str::<Value>(text).map_err(|e| format!("not valid JSON: {e}"))?;
        Ok(Doc { text: text.to_string() })
    }

    fn tree(&self) -> Span {
        let mut r = Reader { b: self.text.as_bytes(), i: 0 };
        r.value(0).expect("checked when read")
    }

    fn find<'s>(root: &'s Span, segs: &[String]) -> Option<&'s Span> {
        let mut at = root;
        for s in segs {
            at = match at {
                Span::Obj { items, .. } => &items.iter().find(|(k, _, _)| k == s)?.2,
                Span::Arr { items, .. } => items.get(s.parse::<usize>().ok()?)?,
                Span::Leaf { .. } => return None,
            };
        }
        Some(at)
    }

    /// The value at `ptr`, or None.
    pub fn get(&self, ptr: &str) -> Option<Value> {
        let tree = self.tree();
        let (s, e) = Self::find(&tree, &segments(ptr))?.range();
        serde_json::from_str(&self.text[s..e]).ok()
    }

    /// How many spaces the line that holds byte `at` starts with.
    fn indent_at(&self, at: usize) -> usize {
        let line = self.text[..at].rfind('\n').map(|i| i + 1).unwrap_or(0);
        self.text[line..].chars().take_while(|c| *c == ' ').count()
    }

    fn splice(&mut self, s: usize, e: usize, with: &str) {
        self.text.replace_range(s..e, with);
    }

    /// Puts `v` at `ptr`: replaces what is there, or adds the key to its object (the object is made when it is missing, as
    /// `props` of a node that had none).
    pub fn set(&mut self, ptr: &str, v: &Value) -> Result<(), String> {
        let segs = segments(ptr);
        let Some((last, parent)) = segs.split_last() else {
            self.text = format(v, 0) + "\n";
            return Ok(());
        };
        let tree = self.tree();
        if let Some(at) = Self::find(&tree, &segs) {
            let (s, e) = at.range();
            let text = format(v, self.indent_at(s));
            self.splice(s, e, &text);
            return Ok(());
        }
        match Self::find(&tree, parent) {
            Some(Span::Obj { start, end, items }) => {
                let ind = self.indent_at(*start);
                if items.is_empty() {
                    let mut m = serde_json::Map::new();
                    m.insert(last.clone(), v.clone());
                    let text = format(&Value::Object(m), ind);
                    self.splice(*start, *end, &text);
                } else {
                    let (ks, lv) = (items[items.len() - 1].1, &items[items.len() - 1].2);
                    let multiline = self.text[*start..ks].contains('\n');
                    let (_, le) = lv.range();
                    let key = serde_json::to_string(last).unwrap();
                    let text = if multiline {
                        let ki = self.indent_at(ks);
                        format!(",\n{}{key}: {}", " ".repeat(ki), format(v, ki))
                    } else {
                        format!(", {key}: {}", format(v, ind))
                    };
                    self.splice(le, le, &text);
                }
                Ok(())
            }
            Some(_) => Err(format!("{} is not an object", pointer(parent))),
            None => {
                // the parent is missing too (props of a node without props): make it, holding just this key
                let mut m = serde_json::Map::new();
                m.insert(last.clone(), v.clone());
                self.set(&pointer(parent), &Value::Object(m))
            }
        }
    }

    /// Takes away the key or the array item at `ptr`, with its comma.
    pub fn remove(&mut self, ptr: &str) -> Result<(), String> {
        let segs = segments(ptr);
        let Some((last, parent)) = segs.split_last() else { return Err("the whole file cannot be removed".into()) };
        let tree = self.tree();
        let starts: Vec<(usize, usize)> = match Self::find(&tree, parent) {
            Some(Span::Obj { items, .. }) => items.iter().map(|(_, ks, v)| (*ks, v.range().1)).collect(),
            Some(Span::Arr { items, .. }) => items.iter().map(|v| v.range()).collect(),
            _ => return Err(format!("{ptr} is not in the file")),
        };
        let i = match Self::find(&tree, parent) {
            Some(Span::Obj { items, .. }) => items.iter().position(|(k, _, _)| k == last),
            _ => last.parse::<usize>().ok().filter(|i| *i < starts.len()),
        }
        .ok_or_else(|| format!("{ptr} is not in the file"))?;
        let (s, e) = if i + 1 < starts.len() {
            (starts[i].0, starts[i + 1].0) // up to the next item: its comma and the space before the next go too
        } else if i > 0 {
            (starts[i - 1].1, starts[i].1) // the last: from the end of the one before, with the comma
        } else {
            starts[0]
        };
        self.splice(s, e, "");
        Ok(())
    }

    /// Puts `v` into the array at `arr`, at position `index` (its length adds it at the end). A missing array is made.
    pub fn insert(&mut self, arr: &str, index: usize, v: &Value) -> Result<(), String> {
        let tree = self.tree();
        match Self::find(&tree, &segments(arr)) {
            None => self.set(arr, &Value::Array(vec![v.clone()])),
            Some(Span::Arr { start, end, items }) => {
                if index > items.len() {
                    return Err(format!("{arr} has {} items, not {index}", items.len()));
                }
                if items.is_empty() {
                    let text = format(&Value::Array(vec![v.clone()]), self.indent_at(*start));
                    self.splice(*start, *end, &text);
                    return Ok(());
                }
                let multiline = self.text[*start..items[0].range().0].contains('\n');
                let ii = self.indent_at(items[0].range().0);
                let sep = if multiline { format!(",\n{}", " ".repeat(ii)) } else { ", ".into() };
                let item = format(v, if multiline { ii } else { self.indent_at(*start) });
                if index < items.len() {
                    let at = items[index].range().0;
                    self.splice(at, at, &format!("{item}{sep}"));
                } else {
                    let at = items[items.len() - 1].range().1;
                    self.splice(at, at, &format!("{sep}{item}"));
                }
                Ok(())
            }
            Some(_) => Err(format!("{arr} is not a list")),
        }
    }
}

impl Doc {
    /// Makes the value at `ptr` equal to `new` by changing only what differs: keys and items that stay keep their text and
    /// their place. A node that became another component (kind, name or tag differ) is written new.
    pub fn update(&mut self, ptr: &str, new: &Value) -> Result<(), String> {
        let Some(old) = self.get(ptr) else { return self.set(ptr, new) };
        if old == *new {
            return Ok(());
        }
        let at = |k: &str| format!("{ptr}/{}", k.replace('~', "~0").replace('/', "~1"));
        match (&old, new) {
            (Value::Object(o), Value::Object(n)) if ["kind", "name", "tag"].iter().all(|k| o.get(*k) == n.get(*k)) => {
                for k in o.keys().filter(|k| !n.contains_key(*k)) {
                    self.remove(&at(k))?;
                }
                for (k, v) in n {
                    if o.contains_key(k) {
                        self.update(&at(k), v)?;
                    } else {
                        self.set(&at(k), v)?;
                    }
                }
                Ok(())
            }
            (Value::Array(o), Value::Array(n)) => {
                // the same items at the start and at the end stay; the ones between are changed in pairs, then the rest
                // removed or added
                let pre = o.iter().zip(n).take_while(|(a, b)| a == b).count();
                let suf = o[pre..].iter().rev().zip(n[pre..].iter().rev()).take_while(|(a, b)| a == b).count();
                let (om, nm) = (o.len() - pre - suf, n.len() - pre - suf);
                let both = om.min(nm);
                for i in 0..both {
                    self.update(&format!("{ptr}/{}", pre + i), &n[pre + i])?;
                }
                for _ in both..om {
                    self.remove(&format!("{ptr}/{}", pre + both))?;
                }
                for i in both..nm {
                    self.insert(ptr, pre + i, &n[pre + i])?;
                }
                Ok(())
            }
            _ => self.set(ptr, new),
        }
    }
}

/// The order a node's keys are written in; other keys follow in their own order.
const ORDER: &[&str] = &["specVersion", "kind", "name", "tag", "key", "as", "of", "visible", "action", "target", "op", "fn", "args", "type", "value", "props", "on", "children", "event"];

fn ordered(m: &serde_json::Map<String, Value>) -> Vec<(&String, &Value)> {
    let mut v: Vec<(&String, &Value)> = m.iter().collect();
    v.sort_by_key(|(k, _)| ORDER.iter().position(|o| o == k).unwrap_or(ORDER.len()));
    v
}

fn inline(v: &Value) -> String {
    match v {
        Value::Object(m) if m.is_empty() => "{}".into(),
        Value::Object(m) => format!("{{ {} }}", ordered(m).iter().map(|(k, x)| format!("{}: {}", serde_json::to_string(k).unwrap(), inline(x))).collect::<Vec<_>>().join(", ")),
        Value::Array(a) => format!("[{}]", a.iter().map(inline).collect::<Vec<_>>().join(", ")),
        _ => serde_json::to_string(v).unwrap(),
    }
}

/// `v` as text that starts at a line indented by `indent` spaces: on one line when it fits in 120 columns and holds no
/// children, else one key (or item) per line, two spaces deeper.
pub fn format(v: &Value, indent: usize) -> String {
    let one = inline(v);
    let has_children = matches!(v, Value::Object(m) if m.get("children").is_some_and(|c| c.as_array().is_some_and(|a| !a.is_empty())));
    if indent + one.len() <= 120 && !has_children {
        return one;
    }
    let pad = " ".repeat(indent + 2);
    match v {
        Value::Object(m) => format!("{{\n{}\n{}}}", ordered(m).iter().map(|(k, x)| format!("{pad}{}: {}", serde_json::to_string(k).unwrap(), format(x, indent + 2))).collect::<Vec<_>>().join(",\n"), " ".repeat(indent)),
        Value::Array(a) => format!("[\n{}\n{}]", a.iter().map(|x| format!("{pad}{}", format(x, indent + 2))).collect::<Vec<_>>().join(",\n"), " ".repeat(indent)),
        _ => one,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    const PAGE: &str = r#"{
  "root": {
    "kind": "component",
    "name": "Box",
    "props": { "gap": "md", "padding": "xl" },
    "children": [
      { "kind": "component", "name": "Heading", "props": { "text": "Hi", "level": 1 } },
      {
        "kind": "component",
        "name": "Button",
        "props": {
          "label": "Add"
        }
      }
    ]
  }
}
"#;

    fn parsed(d: &Doc) -> Value {
        serde_json::from_str(&d.text).expect("still valid JSON")
    }

    #[test]
    fn a_prop_changes_in_place_and_the_rest_keeps_its_layout() {
        let mut d = Doc::new(PAGE).unwrap();
        d.set("/root/children/1/props/label", &json!("Save")).unwrap();
        assert_eq!(d.text, PAGE.replace("\"label\": \"Add\"", "\"label\": \"Save\""));
        d.set("/root/props/gap", &json!("lg")).unwrap();
        assert!(d.text.contains(r#""props": { "gap": "lg", "padding": "xl" },"#));
    }

    #[test]
    fn a_new_key_joins_its_object_on_one_line_or_on_its_own_line() {
        let mut d = Doc::new(PAGE).unwrap();
        d.set("/root/props/align", &json!("center")).unwrap();
        assert!(d.text.contains(r#""props": { "gap": "md", "padding": "xl", "align": "center" },"#), "{}", d.text);
        d.set("/root/children/1/props/variant", &json!("danger")).unwrap();
        assert!(d.text.contains("\"label\": \"Add\",\n          \"variant\": \"danger\"\n"), "{}", d.text);
        // props made for a node that had none
        d.set("/root/children/0/visible", &json!(false)).unwrap();
        assert_eq!(parsed(&d)["root"]["children"][0]["visible"], json!(false));
        let mut e = Doc::new(r#"{"root": {"kind": "component", "name": "Divider"}}"#).unwrap();
        e.set("/root/props/label", &json!("or")).unwrap();
        assert_eq!(parsed(&e)["root"]["props"], json!({"label": "or"}));
    }

    #[test]
    fn removing_takes_the_comma_with_it() {
        for (ptr, gone) in [("/root/props/gap", "gap"), ("/root/props/padding", "padding")] {
            let mut d = Doc::new(PAGE).unwrap();
            d.remove(ptr).unwrap();
            let v = parsed(&d);
            assert!(v["root"]["props"].get(gone).is_none());
            assert_eq!(v["root"]["props"].as_object().unwrap().len(), 1);
        }
        let mut d = Doc::new(PAGE).unwrap();
        d.remove("/root/children/0").unwrap();
        assert_eq!(parsed(&d)["root"]["children"].as_array().unwrap().len(), 1);
        assert!(d.text.contains("\"children\": [\n      {\n        \"kind\": \"component\",\n        \"name\": \"Button\""), "{}", d.text);
        let mut d = Doc::new(PAGE).unwrap();
        d.remove("/root/children/1").unwrap();
        assert_eq!(parsed(&d)["root"]["children"][0]["name"], json!("Heading"));
        d.remove("/root/children/0").unwrap();
        assert_eq!(parsed(&d)["root"]["children"], json!([]));
    }

    #[test]
    fn a_node_goes_in_at_its_place_laid_out_like_its_neighbours() {
        let mut d = Doc::new(PAGE).unwrap();
        let node = json!({"props": {"text": "New"}, "name": "Text", "kind": "component"});
        d.insert("/root/children", 1, &node).unwrap();
        assert!(d.text.contains("      { \"kind\": \"component\", \"name\": \"Text\", \"props\": { \"text\": \"New\" } },\n      {\n        \"kind\": \"component\",\n        \"name\": \"Button\""), "{}", d.text);
        d.insert("/root/children", 3, &json!({"kind": "text", "value": "end"})).unwrap();
        assert_eq!(parsed(&d)["root"]["children"][3]["value"], json!("end"));
        d.insert("/root/children", 0, &json!({"kind": "text", "value": "start"})).unwrap();
        let names: Vec<Value> = parsed(&d)["root"]["children"].as_array().unwrap().iter().map(|n| n.get("name").cloned().unwrap_or(n["value"].clone())).collect();
        assert_eq!(names, vec![json!("start"), json!("Heading"), json!("Text"), json!("Button"), json!("end")]);
        // a node with no children list gets one
        d.insert("/root/children/1/children", 0, &json!({"kind": "text", "value": "inside"})).unwrap();
        assert_eq!(parsed(&d)["root"]["children"][1]["children"][0]["value"], json!("inside"));
    }

    #[test]
    fn a_long_node_is_written_one_key_per_line() {
        let node = json!({"kind": "component", "name": "Box", "props": {"gap": "sm"}, "children": [{"kind": "text", "value": "x"}]});
        let text = format(&node, 4);
        assert!(text.starts_with("{\n      \"kind\": \"component\",\n      \"name\": \"Box\",\n      \"props\": { \"gap\": \"sm\" },\n      \"children\": [{ \"kind\": \"text\", \"value\": \"x\" }]\n    }"), "{text}");
        assert_eq!(serde_json::from_str::<Value>(&text).unwrap(), node);
    }

    #[test]
    fn an_update_writes_only_what_changed() {
        let mut d = Doc::new(PAGE).unwrap();
        let mut v = parsed(&d)["root"].clone();
        // the same node from a model: keys in another order, one prop changed, a child added between two
        v["props"]["padding"] = json!("lg");
        v["children"].as_array_mut().unwrap().insert(1, json!({"kind": "component", "name": "Text", "props": {"text": "new"}}));
        d.update("/root", &v).unwrap();
        assert_eq!(parsed(&d)["root"], v);
        let changed: Vec<&str> = d.text.lines().filter(|l| !PAGE.lines().any(|o| o == *l)).collect();
        assert_eq!(changed, vec![r#"    "props": { "gap": "md", "padding": "lg" },"#, r#"      { "kind": "component", "name": "Text", "props": { "text": "new" } },"#], "{}", d.text);
        // a node that became another component is written new; a key taken away goes
        let mut d = Doc::new(PAGE).unwrap();
        let mut v = parsed(&d)["root"].clone();
        v["children"][1] = json!({"kind": "component", "name": "Row", "children": [v["children"][1].clone()]});
        v.as_object_mut().unwrap().remove("props");
        d.update("/root", &v).unwrap();
        assert_eq!(parsed(&d)["root"], v);
    }

    #[test]
    fn strings_with_quotes_and_odd_keys_survive() {
        let src = r#"{"a~b": {"x/y": "say \"hi\" \\ there"}, "n": [1, 2]}"#;
        let mut d = Doc::new(src).unwrap();
        assert_eq!(d.get("/a~0b/x~1y"), Some(json!("say \"hi\" \\ there")));
        d.set("/a~0b/x~1y", &json!("ok \"now\"")).unwrap();
        d.insert("/n", 1, &json!(5)).unwrap();
        assert_eq!(parsed(&d), json!({"a~b": {"x/y": "ok \"now\""}, "n": [1, 5, 2]}));
    }
}
