//! The data API: a backend with no code. Each `data/<name>.json` (a list of objects with an `id`) is served at `/api/<name>`:
//!
//!   GET    /api/users       the list
//!   GET    /api/users/3     one item
//!   POST   /api/users       adds the JSON object sent (the id is given here), answers 201 and the item
//!   PUT    /api/users/3     replaces the item (it keeps its id)
//!   PATCH  /api/users/3     changes only the fields sent
//!   DELETE /api/users/3     removes it, answers the removed item
//!
//! Every change is written back to the file, so the data is still there after a restart. `agui dev` and `agui start` both
//! answer it. The folder is agui.json "data", else `data`. Only files that exist are served: a list is added by adding a file.
use serde_json::{json, Map, Value};
use std::path::{Path, PathBuf};
use std::sync::Mutex;

/// Where the data API answers.
pub const PREFIX: &str = "/api";
/// The largest body accepted, and the largest file written.
const MAX_BODY: usize = 1 << 20;
const MAX_FILE: usize = 20 << 20;

/// One request at a time changes the files: two adds at once never write over each other.
static LOCK: Mutex<()> = Mutex::new(());

/// The data folder of a project: agui.json "data", else `data`.
pub fn dir(project: &Path) -> PathBuf {
    project.join(crate::pages::config(project).get("data").and_then(Value::as_str).unwrap_or("data"))
}

/// The lists the project serves, by name, sorted.
pub fn lists(project: &Path) -> Vec<String> {
    let mut out: Vec<String> = std::fs::read_dir(dir(project))
        .into_iter()
        .flatten()
        .flatten()
        .filter_map(|e| e.file_name().to_str().and_then(|n| n.strip_suffix(".json")).filter(|n| valid_name(n)).map(String::from))
        .collect();
    out.sort();
    out
}

fn valid_name(n: &str) -> bool {
    !n.is_empty() && n.len() <= 64 && n.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
}

/// True when `path` is in a list the project has (`/api/users` or `/api/users/3` with data/users.json there).
pub fn serves(project: &Path, path: &str) -> bool {
    let Some(rest) = path.strip_prefix(PREFIX).and_then(|r| r.strip_prefix('/')) else { return false };
    let name = rest.split('/').next().unwrap_or("");
    valid_name(name) && dir(project).join(format!("{name}.json")).is_file()
}

/// An answer: status line, JSON body.
pub type Answer = (&'static str, Vec<u8>);

fn answer(status: &'static str, v: &Value) -> Answer {
    (status, serde_json::to_vec(v).unwrap_or_default())
}

fn fail(status: &'static str, msg: impl Into<String>) -> Answer {
    answer(status, &json!({ "error": msg.into() }))
}

/// Answers `method path` when the path is in the data API and its list's file exists; `None` lets the caller go on (proxy,
/// files, pages). `path` has no query.
pub fn handle(project: &Path, method: &str, path: &str, body: &[u8]) -> Option<Answer> {
    let rest = path.strip_prefix(PREFIX)?.strip_prefix('/')?;
    let (name, id) = match rest.split_once('/') {
        Some((n, i)) => (n, Some(i)),
        None => (rest, None),
    };
    if !valid_name(name) {
        return None;
    }
    let file = dir(project).join(format!("{name}.json"));
    if !file.is_file() {
        return None;
    }
    if id.is_some_and(|i| i.is_empty() || i.contains('/')) {
        return Some(fail("404 Not Found", format!("no such address: {path}")));
    }
    let _guard = LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let mut rows = match read(&file) {
        Ok(r) => r,
        Err(e) => return Some(fail("500 Internal Server Error", e)),
    };
    let find = |rows: &[Value], id: &str| rows.iter().position(|r| r.get("id").is_some_and(|v| id_text(v) == id));
    let res = match (method, id) {
        ("GET" | "HEAD", None) => answer("200 OK", &Value::Array(rows)),
        ("GET" | "HEAD", Some(id)) => match find(&rows, id) {
            Some(i) => answer("200 OK", &rows[i]),
            None => not_found(name, id),
        },
        ("POST", None) => match object(body) {
            Ok(mut item) => {
                item.remove("id");
                let mut with_id = Map::new();
                with_id.insert("id".into(), next_id(&rows));
                with_id.extend(item);
                let item = Value::Object(with_id);
                rows.push(item.clone());
                save_then(&file, &rows, answer("201 Created", &item))
            }
            Err(e) => e,
        },
        ("PUT" | "PATCH", Some(id)) => match (object(body), find(&rows, id)) {
            (Err(e), _) => e,
            (_, None) => not_found(name, id),
            (Ok(mut item), Some(i)) => {
                let keep = rows[i].get("id").cloned().unwrap_or(Value::Null);
                item.remove("id");
                let mut next = if method == "PATCH" { rows[i].as_object().cloned().unwrap_or_default() } else { Map::new() };
                next.insert("id".into(), keep);
                next.extend(item);
                rows[i] = Value::Object(next);
                let item = rows[i].clone();
                save_then(&file, &rows, answer("200 OK", &item))
            }
        },
        ("DELETE", Some(id)) => match find(&rows, id) {
            Some(i) => {
                let gone = rows.remove(i);
                save_then(&file, &rows, answer("200 OK", &gone))
            }
            None => not_found(name, id),
        },
        (_, None) => fail("405 Method Not Allowed", format!("{PREFIX}/{name} takes GET and POST; PUT, PATCH and DELETE go to {PREFIX}/{name}/<id>")),
        (_, Some(_)) => fail("405 Method Not Allowed", format!("{PREFIX}/{name}/<id> takes GET, PUT, PATCH and DELETE")),
    };
    Some(res)
}

fn not_found(name: &str, id: &str) -> Answer {
    fail("404 Not Found", format!("no item with id {id} in {name}"))
}

/// An id as it appears in an address: 3 and "3" are the same item.
fn id_text(v: &Value) -> String {
    match v {
        Value::String(s) => s.clone(),
        other => other.to_string(),
    }
}

/// The next number after the biggest numeric id (1 for an empty list).
fn next_id(rows: &[Value]) -> Value {
    let max = rows.iter().filter_map(|r| r.get("id")).filter_map(|v| v.as_i64().or_else(|| v.as_str().and_then(|s| s.parse().ok()))).max().unwrap_or(0);
    json!(max + 1)
}

fn object(body: &[u8]) -> Result<Map<String, Value>, Answer> {
    if body.len() > MAX_BODY {
        return Err(fail("413 Payload Too Large", "the body is over 1 MB"));
    }
    match serde_json::from_slice::<Value>(body) {
        Ok(Value::Object(m)) => Ok(m),
        Ok(_) => Err(fail("400 Bad Request", "send one JSON object, like {\"name\": \"Ada\"}")),
        Err(e) => Err(fail("400 Bad Request", format!("the body is not JSON: {e}"))),
    }
}

fn read(file: &Path) -> Result<Vec<Value>, String> {
    let name = file.display();
    let text = std::fs::read_to_string(file).map_err(|e| format!("cannot read {name}: {e}"))?;
    match serde_json::from_str::<Value>(&text) {
        Ok(Value::Array(rows)) if rows.iter().all(Value::is_object) => Ok(rows),
        Ok(_) => Err(format!("{name} must be a list of objects, like [{{\"id\": 1, \"name\": \"Ada\"}}]")),
        Err(e) => Err(format!("{name} is not JSON: {e}")),
    }
}

/// Writes the list (to a new file, then renamed over the old one, so a crash never leaves half a file), then answers.
fn save_then(file: &Path, rows: &[Value], ok: Answer) -> Answer {
    let text = serde_json::to_string_pretty(rows).unwrap_or_default() + "\n";
    if text.len() > MAX_FILE {
        return fail("413 Payload Too Large", "the list would be over 20 MB");
    }
    let tmp = file.with_extension("json.tmp");
    match std::fs::write(&tmp, &text).and_then(|_| std::fs::rename(&tmp, file)) {
        Ok(()) => ok,
        Err(e) => fail("500 Internal Server Error", format!("cannot save {}: {e}", file.display())),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn project(rows: &str) -> tempdir::Dir {
        let d = tempdir::Dir::new();
        std::fs::create_dir_all(d.0.join("data")).unwrap();
        std::fs::write(d.0.join("data/users.json"), rows).unwrap();
        d
    }
    fn call(p: &Path, m: &str, path: &str, body: &str) -> (String, Value) {
        let (s, b) = handle(p, m, path, body.as_bytes()).expect("answered");
        (s.to_string(), serde_json::from_slice(&b).unwrap())
    }
    mod tempdir {
        pub struct Dir(pub std::path::PathBuf);
        impl Dir {
            pub fn new() -> Dir {
                use std::sync::atomic::{AtomicU32, Ordering};
                static N: AtomicU32 = AtomicU32::new(0);
                let p = std::env::temp_dir().join(format!("agui-data-{}-{}", std::process::id(), N.fetch_add(1, Ordering::SeqCst)));
                let _ = std::fs::remove_dir_all(&p);
                std::fs::create_dir_all(&p).unwrap();
                Dir(p)
            }
        }
        impl Drop for Dir {
            fn drop(&mut self) {
                let _ = std::fs::remove_dir_all(&self.0);
            }
        }
    }

    #[test]
    fn a_list_reads_adds_changes_and_removes_and_keeps_it_in_the_file() {
        let d = project(r#"[{"id": 1, "name": "Ada"}]"#);
        let p = d.0.as_path();
        assert_eq!(call(p, "GET", "/api/users", ""), ("200 OK".into(), json!([{"id": 1, "name": "Ada"}])));
        let (s, v) = call(p, "POST", "/api/users", r#"{"name": "Alan", "id": 99}"#);
        assert_eq!((s.as_str(), v), ("201 Created", json!({"id": 2, "name": "Alan"})), "the id is given here, not by the body");
        assert_eq!(call(p, "PATCH", "/api/users/2", r#"{"email": "a@x.org"}"#).1, json!({"id": 2, "name": "Alan", "email": "a@x.org"}));
        assert_eq!(call(p, "PUT", "/api/users/2", r#"{"name": "Turing"}"#).1, json!({"id": 2, "name": "Turing"}));
        assert_eq!(call(p, "GET", "/api/users/2", "").1, json!({"id": 2, "name": "Turing"}));
        assert_eq!(call(p, "DELETE", "/api/users/1", "").1, json!({"id": 1, "name": "Ada"}));
        let saved: Value = serde_json::from_str(&std::fs::read_to_string(p.join("data/users.json")).unwrap()).unwrap();
        assert_eq!(saved, json!([{"id": 2, "name": "Turing"}]), "the file holds every change");
    }

    #[test]
    fn bad_requests_get_a_clear_error_and_change_nothing() {
        let d = project(r#"[{"id": 1, "name": "Ada"}]"#);
        let p = d.0.as_path();
        assert_eq!(call(p, "POST", "/api/users", "[1]").0, "400 Bad Request");
        assert_eq!(call(p, "POST", "/api/users", "not json").0, "400 Bad Request");
        assert_eq!(call(p, "GET", "/api/users/7", "").0, "404 Not Found");
        assert_eq!(call(p, "DELETE", "/api/users", "").0, "405 Method Not Allowed");
        assert_eq!(call(p, "POST", "/api/users/1", "{}").0, "405 Method Not Allowed");
        assert_eq!(call(p, "POST", "/api/users", &format!("{{\"x\": \"{}\"}}", "a".repeat(MAX_BODY))).0, "413 Payload Too Large");
        assert_eq!(call(p, "GET", "/api/users", "").1, json!([{"id": 1, "name": "Ada"}]));
    }

    #[test]
    fn only_lists_that_exist_are_served() {
        let d = project("[]");
        let p = d.0.as_path();
        for path in ["/api/orders", "/api/../agui.json", "/api/users.json", "/api", "/apix/users", "/other/users"] {
            assert!(handle(p, "GET", path, b"").is_none(), "{path} is not the data API");
        }
        assert_eq!(lists(p), vec!["users".to_string()]);
        assert_eq!(call(p, "POST", "/api/users", r#"{"name": "First"}"#).1, json!({"id": 1, "name": "First"}));
    }

    #[test]
    fn a_file_that_is_not_a_list_says_so() {
        let d = project(r#"{"users": []}"#);
        let (s, v) = call(d.0.as_path(), "GET", "/api/users", "");
        assert_eq!(s, "500 Internal Server Error");
        assert!(v["error"].as_str().unwrap().contains("must be a list of objects"), "{v}");
    }
}
