//! Data that is fetched when the site is built: a resource with `"build": true`, and the list behind a page like
//! `src/pages/blog/[slug].json`. The pages have it in their files, so a visitor's browser asks no server for it.
use agui_runtime::{Effect, Runtime};
use agui_types::Artifact;
use serde_json::{json, Value};
use std::collections::HashMap;
use std::io::Read;
use std::path::Path;
use std::sync::Mutex;
use std::time::Duration;

const MAX: u64 = 20 << 20;

/// The answers of other servers, by address: one request for each, however many pages use it.
static SEEN: Mutex<Option<HashMap<String, String>>> = Mutex::new(None);

/// The next build asks the servers again.
pub fn forget() {
    *SEEN.lock().unwrap() = None;
}

/// The JSON text at an address, as a page would get it: `/api/posts` from data/posts.json (or the server of "proxy"), or `https://`.
pub fn get(project: &Path, url: &str) -> Result<String, String> {
    if let Some(answer) = crate::data::handle(project, "GET", url, b"") {
        let text = String::from_utf8_lossy(&answer.1).to_string();
        return if answer.0.starts_with("200") { Ok(text) } else { Err(format!("{url}: {} {text}", answer.0)) };
    }
    let path = url.split(['?', '#']).next().unwrap_or(url);
    let whole = match url.starts_with('/') {
        false => url.to_string(),
        true => match crate::web::proxy_target(project, path) {
            Some(server) => format!("{}{url}", server.trim_end_matches('/')),
            None => return Err(format!("{url}: nothing answers this address while the site is built. Put the list in data/ (data/posts.json is /api/posts) or its Markdown files in content/ (content/blog/*.md is /api/blog), or name its server in \"proxy\" in agui.json")),
        },
    };
    if let Some(text) = SEEN.lock().unwrap().as_ref().and_then(|m| m.get(&whole).cloned()) {
        return Ok(text);
    }
    let agent = ureq::AgentBuilder::new().timeout(Duration::from_secs(30)).redirects(3).user_agent("agui").build();
    let res = match agent.get(&whole).set("accept", "application/json").call() {
        Ok(r) => r,
        Err(ureq::Error::Status(code, _)) => return Err(format!("{whole} answered {code}")),
        Err(e) => return Err(format!("{whole} does not answer: {e}")),
    };
    if whole.starts_with("https://") && !res.get_url().starts_with("https://") {
        return Err(format!("{whole} leads to an address that is not https://"));
    }
    // sent on to another server: that one must be allowed too
    let server = |u: &str| u.split('/').nth(2).unwrap_or("").to_string();
    if server(&whole) != server(res.get_url()) && !agui_compiler::address_allowed(res.get_url(), &crate::pages::host_options(project)) {
        return Err(format!("{whole} leads to {}, a server that is not in \"allowHosts\" in agui.json", server(res.get_url())));
    }
    let mut bytes = vec![];
    res.into_reader().take(MAX + 1).read_to_end(&mut bytes).map_err(|e| format!("{whole}: {e}"))?;
    if bytes.len() as u64 > MAX {
        return Err(format!("{whole}: the answer is larger than {} MB", MAX >> 20));
    }
    let text = String::from_utf8(bytes).map_err(|_| format!("{whole}: the answer is not text"))?;
    SEEN.lock().unwrap().get_or_insert_default().insert(whole, text.clone());
    Ok(text)
}

/// Fetches the page's resources with `"build": true` and writes what they answer as the first value of their states. The resource
/// itself stays, for `resource.refetch`, but no longer starts by itself.
pub fn bake(project: &Path, artifact: &mut Artifact) -> Result<(), String> {
    let names: Vec<String> = artifact.resources.iter().filter(|(_, r)| r["build"] == true).map(|(n, _)| n.clone()).collect();
    if names.is_empty() {
        return Ok(());
    }
    let mut rt = Runtime::from_json(&serde_json::to_string(artifact).map_err(|e| e.to_string())?)?;
    rt.mount_all();
    for e in rt.take_effects() {
        let Effect::Fetch { resource, url, id, .. } = e else { continue };
        if !names.contains(&resource) {
            continue;
        }
        let body = get(project, &url).map_err(|e| format!("resource '{resource}': {e}"))?;
        if let Some(why) = rt.answer_problem(&resource, &body) {
            let every = if why.contains("missing '") || why.contains("got null") { ". Every item needs each field the state declares: give it a value (\"\" for a text), or take the field out of the state. Items are counted from 0, in the order of this address" } else { "" };
            return Err(format!("resource '{resource}': {url}: {why}{every}"));
        }
        rt.resource_result(&resource, id, true, &body);
    }
    for name in names {
        let Some(r) = artifact.resources.get_mut(&name).and_then(Value::as_object_mut) else { continue };
        // ("build" stays: the page script sees that these states were filled)
        r.insert("auto".into(), json!(false));
        let filled = r.get("fields").and_then(Value::as_object).into_iter().flat_map(|m| m.keys().cloned());
        let named = ["into", "loading", "error"].into_iter().filter_map(|k| r.get(k).and_then(Value::as_str).map(String::from));
        for state in filled.chain(named) {
            if let (Some(now), Some(s)) = (rt.state_json(&state), artifact.state.get_mut(&state)) {
                s["initial"] = now;
            }
        }
    }
    Ok(())
}

/// What a page made for each item of a list says in its `meta`: `"pages": {"from": "/api/posts", "into": "post"}`.
pub struct Many {
    from: String,
    path: Option<String>,
    pub into: String,
}

impl Many {
    pub fn of(doc: &Value) -> Result<Many, String> {
        const LIKE: &str = "\"meta\": { \"pages\": { \"from\": \"/api/posts\", \"into\": \"post\" } }";
        let Some(m) = doc.pointer("/meta/pages").and_then(Value::as_object) else {
            return Err(format!("a page with [a field] in its name is made once for each item of a list: say which one, like {LIKE}"));
        };
        if let Some(k) = m.keys().find(|k| !["from", "path", "into"].contains(&k.as_str())) {
            return Err(format!("meta.pages has '{k}': it takes from, into and path, like {LIKE}"));
        }
        let text = |k: &str| m.get(k).and_then(Value::as_str).filter(|s| !s.is_empty()).map(String::from);
        let (Some(from), Some(into)) = (text("from"), text("into")) else { return Err(format!("meta.pages needs 'from' (the list) and 'into' (the state for one item), like {LIKE}")) };
        if !(from.starts_with("https://") || from.starts_with('/') && !from.starts_with("//")) {
            return Err(format!("meta.pages.from is '{from}': use a list of data/, like \"/api/posts\", or an https:// address"));
        }
        if doc.pointer(&format!("/state/{into}/type")).and_then(Value::as_str) != Some("object") {
            return Err(format!("meta.pages.into is '{into}': declare that state as an object with the fields the page shows, like \"state\": {{ \"{into}\": {{ \"type\": \"object\", \"fields\": {{ \"title\": \"string\" }}, \"initial\": {{}} }} }}"));
        }
        if m.get("path").is_some_and(|p| !p.is_string()) {
            return Err("meta.pages.path is the place of the list in the answer, like \"items\"".into());
        }
        Ok(Many { from, into, path: text("path") })
    }

    /// The items of the list.
    pub fn items(&self, project: &Path) -> Result<Vec<Value>, String> {
        if !agui_compiler::address_allowed(&self.from, &crate::pages::host_options(project)) {
            return Err(format!("meta.pages.from: '{}' is on a server that is not allowed here. If the site's owner wants it, add its server to \"allowHosts\" in agui.json", self.from));
        }
        let mut v: Value = serde_json::from_str(&get(project, &self.from)?).map_err(|_| format!("{}: the answer is not JSON", self.from))?;
        for seg in self.path.iter().flat_map(|p| p.split('.')).filter(|s| !s.is_empty()) {
            let at = match &mut v {
                Value::Array(a) => seg.parse::<usize>().ok().and_then(|i| a.get_mut(i)),
                other => other.get_mut(seg),
            };
            v = at.map(Value::take).ok_or_else(|| format!("{}: there is no '{seg}' in the answer (meta.pages.path)", self.from))?;
        }
        match v {
            Value::Array(a) => Ok(a),
            _ => Err(format!("{}: the answer is not a list. Say where the list is in it, like \"path\": \"items\"", self.from)),
        }
    }

    /// The document for one item: its state has the item, and `{title}` in the title, description and picture is the item's field.
    /// An item may leave a field out that others of the list (`all`) have.
    pub fn fill(&self, doc: &Value, item: &Value, all: &[Value]) -> Result<Value, String> {
        let mut doc = doc.clone();
        if let Some(s) = doc.pointer_mut(&format!("/state/{}", self.into)) {
            // only the fields the page declares: nothing else of the list gets into the site
            let now = fit(s, item);
            put_over(&mut s["initial"], now);
        }
        let meta = doc["meta"].as_object_mut().ok_or("no meta")?;
        meta.remove("pages");
        for k in ["title", "description", "image"] {
            if let Some(Value::String(t)) = meta.get_mut(k) {
                *t = put_fields(t, item, all).map_err(|e| format!("meta.{k}: {e}"))?;
            }
        }
        // a field that is empty for this item (no summary): as if the page did not name it
        meta.retain(|_, v| v.as_str() != Some(""));
        Ok(doc)
    }
}

/// The parts of a value that a state's declaration names; what is missing or null is left to the state's own first value.
fn fit(shape: &Value, v: &Value) -> Value {
    match (shape.get("fields").and_then(Value::as_object), shape.get("items"), v) {
        (Some(f), _, Value::Object(o)) => Value::Object(f.iter().filter_map(|(k, s)| o.get(k).filter(|x| !x.is_null()).map(|x| (k.clone(), fit(s, x)))).collect()),
        (_, Some(s), Value::Array(a)) => Value::Array(a.iter().map(|x| fit(s, x)).collect()),
        _ => v.clone(),
    }
}

/// Writes a value over the author's own first value: a field the item does not have keeps what the author wrote.
fn put_over(own: &mut Value, v: Value) {
    match (own, v) {
        (Value::Object(o), Value::Object(n)) => n.into_iter().for_each(|(k, x)| put_over(o.entry(k).or_insert(Value::Null), x)),
        (o, n) => *o = n,
    }
}

fn put_fields(text: &str, item: &Value, all: &[Value]) -> Result<String, String> {
    let (mut out, mut rest) = (String::new(), text);
    while let Some(i) = rest.find('{') {
        out.push_str(&rest[..i]);
        let Some((name, after)) = rest[i + 1..].split_once('}').filter(|(n, _)| !n.is_empty() && n.chars().all(|c| c.is_alphanumeric() || c == '_' || c == '-')) else {
            out.push('{');
            rest = &rest[i + 1..];
            continue;
        };
        out.push_str(&match item.get(name) {
            Some(Value::String(s)) => s.clone(),
            Some(Value::Null) => String::new(),
            Some(v @ (Value::Number(_) | Value::Bool(_))) => v.to_string(),
            None if all.iter().any(|i| i.get(name).is_some()) => String::new(),
            None => return Err(format!("no item of the list has the field '{name}'")),
            _ => return Err(format!("the field '{name}' is not a text")),
        });
        rest = after;
    }
    out.push_str(rest);
    Ok(out.trim().to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_page_gets_only_the_fields_it_declares() {
        let doc = json!({"meta": {"title": "{title} | Blog", "description": "{summary}", "pages": {"from": "/api/posts", "into": "post"}}, "state": {"post": {"type": "object", "fields": {"title": "string", "tags": {"type": "array", "items": {"fields": {"name": "string"}}}, "by": {"type": "object", "fields": {"name": "string"}}}, "initial": {}}}});
        let m = Many::of(&doc).unwrap();
        let out = m.fill(&doc, &json!({"title": "A {b}", "secret": 1, "summary": null, "tags": [{"name": "x", "id": 3}], "by": {"name": "Asha", "email": "a@b.c"}}), &[]).unwrap();
        assert_eq!(out["state"]["post"]["initial"], json!({"title": "A {b}", "tags": [{"name": "x"}], "by": {"name": "Asha"}}));
        assert_eq!(out["meta"], json!({"title": "A {b} | Blog"}));
        let mut own = doc.clone();
        own["state"]["post"]["initial"] = json!({"title": "none", "by": {"name": "The team"}});
        let out = m.fill(&own, &json!({"title": "T", "summary": "s", "by": null}), &[]).unwrap();
        assert_eq!(out["state"]["post"]["initial"], json!({"title": "T", "by": {"name": "The team"}}));
        assert!(m.fill(&doc, &json!({"summary": "s"}), &[]).unwrap_err().contains("'title'"));
        assert!(m.fill(&doc, &json!({"title": "t"}), &[json!({"summary": "s"})]).unwrap()["meta"].get("description").is_none());
        assert_eq!(put_fields("a { b {n}", &json!({"n": 3}), &[]).unwrap(), "a { b 3");
        for (bad, why) in [(json!(1), "once for each item"), (json!({}), "needs 'from'"), (json!({"from": "posts", "into": "post"}), "https://"), (json!({"from": "//a.b/c", "into": "post"}), "https://"), (json!({"from": "/api/posts", "into": "nope"}), "declare that state"), (json!({"from": "/api/posts", "into": "post", "as": "x"}), "'as'")] {
            let mut d = doc.clone();
            d["meta"]["pages"] = bad;
            assert!(Many::of(&d).err().unwrap().contains(why), "{why}: {}", d["meta"]["pages"]);
        }
    }
}
