//! The edit server's "ai" change (the panel has no button for it now): a part of the page, and what to change in words ("show the
//! price and the discount"); a model writes that node again, the compiler checks it, and when the compiler says no the model gets
//! its errors and tries again (three tries). Only that node changes, plus states the model adds to the page.
//!
//! The model is Google's Gemini, called from this program (never from the page), with the key in the environment:
//! GEMINI_API_KEY (or GOOGLE_API_KEY). The key is never written to the project, the page or the answer. The model is
//! gemini-3.5-flash (gemini-3.5-flash-lite when it is busy); agui.json may name another: {"ai": {"model": "gemini-2.5-pro"}}.
use crate::edit::{locked, resolve, selected_at, write_checked, Place, Step, Watch, Went};
use crate::jsonedit::Doc;
use serde_json::{json, Value};
use std::path::Path;
use std::time::Duration;

const DEFAULT_MODEL: &str = "gemini-3.5-flash";
const FALLBACK_MODEL: &str = "gemini-3.5-flash-lite";
const TRIES: usize = 3;

fn key() -> Option<String> {
    ["GEMINI_API_KEY", "GOOGLE_API_KEY"].iter().find_map(|k| std::env::var(k).ok().filter(|v| !v.trim().is_empty()))
}

fn model(project: &Path) -> String {
    crate::pages::config(project).get("ai").and_then(|a| a.get("model")).and_then(Value::as_str).filter(|m| m.chars().all(|c| c.is_ascii_alphanumeric() || "-._".contains(c))).unwrap_or(DEFAULT_MODEL).to_string()
}

/// Is the AI there? (The page shows its box only then.)
pub fn available() -> bool {
    key().is_some()
}

/// The registry as short text a model can read: one line per component (what it is, its props with their types, its events).
pub fn compact_registry(manifest: &Value) -> String {
    let mut out = vec![];
    for (name, c) in manifest.get("components").and_then(Value::as_object).into_iter().flatten() {
        if c.get("deprecated").is_some() {
            continue;
        }
        let props: Vec<String> = c
            .get("props")
            .and_then(Value::as_object)
            .into_iter()
            .flatten()
            .map(|(n, p)| {
                let ty = match p.get("enum").and_then(Value::as_array) {
                    Some(e) => e.iter().map(|x| x.as_str().map(String::from).unwrap_or_else(|| x.to_string())).collect::<Vec<_>>().join("|"),
                    None => p.get("type").and_then(Value::as_str).unwrap_or("any").to_string(),
                };
                format!("{n}{}:{ty}", if p.get("required").and_then(Value::as_bool) == Some(true) { "*" } else { "" })
            })
            .collect();
        let events: Vec<&String> = c.get("events").and_then(Value::as_object).map(|e| e.keys().collect()).unwrap_or_default();
        let what = c.get("semantics").or(c.get("description")).and_then(Value::as_str).unwrap_or("");
        let kids = if c.get("children").and_then(|k| k.get("allow")).and_then(Value::as_str) == Some("none") { "no children" } else { "children ok" };
        out.push(format!(
            "- {name}: {what} props: {}.{} {kids}.",
            if props.is_empty() { "none".into() } else { props.join(", ") },
            if events.is_empty() { String::new() } else { format!(" events: {}.", events.iter().map(|s| s.as_str()).collect::<Vec<_>>().join(", ")) }
        ));
    }
    out.join("\n")
}

/// The JSON object in a model's answer, even when it is wrapped in a ```json fence or a sentence.
fn object_in(text: &str) -> Option<Value> {
    if let Ok(v) = serde_json::from_str::<Value>(text.trim()) {
        return Some(v);
    }
    let s = text.find('{')?;
    let e = text.rfind('}')?;
    serde_json::from_str(&text[s..=e]).ok()
}

/// One call to the model: the conversation so far in, its text out. A model that is busy (503, 429) is asked again after a
/// pause, then the lighter model of the same family is asked.
fn ask(project: &Path, system: &str, turns: &[(String, String)]) -> Result<String, String> {
    let key = key().ok_or("no AI key: start agui with GEMINI_API_KEY set (export GEMINI_API_KEY=...; agui dev). The key stays on this computer: it is never written to the project or sent to the page")?;
    let chosen = model(project);
    let mut models = vec![chosen.clone()];
    if chosen == DEFAULT_MODEL {
        models.push(FALLBACK_MODEL.into());
    }
    let contents: Vec<Value> = turns.iter().map(|(role, text)| json!({"role": role, "parts": [{"text": text}]})).collect();
    let body = json!({
        "systemInstruction": {"parts": [{"text": system}]},
        "contents": contents,
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2}
    })
    .to_string();
    let mut last = String::new();
    for m in &models {
        for wait in [0u64, 2, 5] {
            std::thread::sleep(Duration::from_secs(wait));
            let url = format!("https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent");
            let res = ureq::post(&url).set("x-goog-api-key", &key).set("content-type", "application/json").timeout(Duration::from_secs(120)).send_string(&body);
            let answer: Value = match res {
                Ok(r) => serde_json::from_str(&r.into_string().map_err(|e| format!("cannot read the model's answer: {e}"))?).map_err(|e| format!("the model's answer is not JSON: {e}"))?,
                Err(ureq::Error::Status(code, r)) => {
                    let v: Value = r.into_string().ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or(Value::Null);
                    last = format!("the model {m} said {code}: {}", v.pointer("/error/message").and_then(Value::as_str).unwrap_or("no message"));
                    if code == 503 || code == 429 || code == 500 {
                        continue;
                    }
                    return Err(last);
                }
                Err(e) => return Err(format!("cannot reach the model: {e}")),
            };
            let text: String = answer.pointer("/candidates/0/content/parts").and_then(Value::as_array).map(|parts| parts.iter().filter_map(|p| p.get("text").and_then(Value::as_str)).collect()).unwrap_or_default();
            if text.is_empty() {
                return Err(format!("the model gave no text (finish reason: {})", answer.pointer("/candidates/0/finishReason").and_then(Value::as_str).unwrap_or("none")));
            }
            return Ok(text);
        }
    }
    Err(last)
}

/// Every place in the file that has exactly this node.
fn places(text: &str, node: &Value) -> Vec<String> {
    fn walk(v: &Value, at: &str, node: &Value, out: &mut Vec<String>) {
        if v == node {
            out.push(at.to_string());
            return;
        }
        match v {
            Value::Object(m) => m.iter().for_each(|(k, x)| walk(x, &format!("{at}/{}", k.replace('~', "~0").replace('/', "~1")), node, out)),
            Value::Array(a) => a.iter().enumerate().for_each(|(i, x)| walk(x, &format!("{at}/{i}"), node, out)),
            _ => {}
        }
    }
    let mut all = vec![];
    if let Ok(v) = serde_json::from_str(text) {
        walk(&v, "", node, &mut all);
    }
    all
}

/// Where the node the model was given is in the file now, when the changes made meanwhile are not all known (the file was also
/// written by a text editor): the node is looked for. None when it was
/// changed or removed, also when others just like it are left (there were `before` of them): those were not asked about.
fn find_again(before: &[String], now: &[String], ptr: &str) -> Option<String> {
    if now.len() < before.len() {
        return None;
    }
    // as many as before: the same one of them (another may have come to its old place, when a part before them was added or removed)
    if now.len() == before.len() {
        return before.iter().position(|p| p == ptr).map(|nth| now[nth].clone());
    }
    // copied meanwhile: the one that kept its place
    now.iter().find(|p| *p == ptr).cloned()
}

/// Asks the model to change the node at `req.at` as `req.prompt` says, and writes it when the compiler agrees. The build lock
/// is held only to read and to write: other changes, and the builds of agui dev, go on while the model thinks.
pub fn edit(project: &Path, req: &Value) -> Result<Value, Value> {
    let fail = |e: String| json!({"ok": false, "error": e});
    let (place, old, watch) = locked(req, || {
        let place = resolve(project, req.get("route").and_then(Value::as_str).unwrap_or("/"), req.get("at").and_then(Value::as_str).unwrap_or("/root"))?;
        let old = std::fs::read_to_string(&place.file).map_err(|e| format!("cannot read {}: {e}", place.file.display()))?;
        // followed from here on, while other changes move, copy or remove parts
        let watch = Watch::new(&place.file, &place.ptr, &old);
        Ok((place, old, watch))
    })
    .map_err(fail)?;
    let (place, old) = (&place, old.as_str());
    let prompt = req.get("prompt").and_then(Value::as_str).map(str::trim).filter(|p| !p.is_empty()).ok_or_else(|| fail("say what to change".into()))?;
    if prompt.len() > 4000 {
        return Err(fail("the request is too long (4000 characters at most)".into()));
    }
    let doc = Doc::new(old).map_err(fail)?;
    let node = doc.get(&place.ptr).ok_or_else(|| fail("the node is not in the file".into()))?;
    let p = crate::scaffold::config().map_err(fail)?;
    let manifest = crate::source::load(&p.registry, false).map(|l| l.json).map_err(fail)?;
    let mut registry = compact_registry(&manifest);
    registry.push('\n');
    registry.push_str(&compact_registry(&agui_compiler::core_components()));
    let page_file = crate::edit::page_file(project, req.get("route").and_then(Value::as_str).unwrap_or("/")).map_err(fail)?;
    let page_text = std::fs::read_to_string(&page_file).unwrap_or_default();
    let same_file = page_file == place.file;
    let where_ = match &place.template_of {
        Some(c) => format!("This node is part of the component {c}'s template: the change shows wherever {c} is used. Inside a template, {{\"bind\": \"props.x\"}} reads a prop of the component."),
        None => "This node is on the page.".into(),
    };
    let system = format!(
        "You change one part of a screen written in AGUI, a JSON UI language. The guide to the language:\n\n{}\n\nThe components you may use (name: what it is, props (* = required), events):\n{registry}\n\n\
         Answer with one JSON object and nothing else: {{\"node\": <the new node>, \"state\": {{<new states the node needs, name: declaration>}}}}. \
         \"node\" replaces the selected node, so it must still be one node (a Box or a fragment can hold several). Keep what the person did not ask to change: \
         its texts, its bindings ({{\"bind\": \"state.x\"}}), its events and actions, its key. Use only the components above and states the page has or that you add in \"state\" \
         (leave \"state\" out when none is new).{}",
        crate::mcp::SKILL,
        if same_file { "" } else { " New states are not possible here: use the props and states that exist." }
    );
    let mut turns = vec![(
        "user".to_string(),
        format!("The page's file (for its states, resources and the rest):\n{}\n\n{where_}\nThe selected node:\n{}\n\nWhat to change: {prompt}", short(&page_text, 40_000), serde_json::to_string_pretty(&node).unwrap()),
    )];
    let mut last = String::new();
    for attempt in 1..=TRIES {
        let text = ask(project, &system, &turns).map_err(fail)?;
        turns.push(("model".into(), text.clone()));
        let problem = match object_in(&text) {
            None => "Your answer was not a JSON object. Answer with {\"node\": ..., \"state\": {...}} only.".to_string(),
            Some(v) => match locked(req, || {
                let now = std::fs::read_to_string(&place.file).map_err(|e| Refused::Final(format!("cannot read {}: {e}", place.file.display())))?;
                let ptr = match watch.now(&now) {
                    Went::To(p) => Doc::new(&now).ok().and_then(|d| d.get(&p)).filter(|n| *n == node).map(|_| p),
                    Went::Gone => None,
                    Went::Unsure => find_again(&places(old, &node), &places(&now, &node), &place.ptr),
                }
                .ok_or_else(|| Refused::Final("this part was changed or removed while the AI was working, so its answer was not used: ask again".into()))?;
                let mut place = place.clone();
                place.ptr = ptr;
                try_write(project, &place, &now, same_file, &v).map_err(Refused::Again)?;
                if now != std::fs::read_to_string(&place.file).unwrap_or_default() {
                    selected_at(req, &place.source());
                }
                Ok(place.source())
            }) {
                Err(Refused::Final(e)) => return Err(fail(e)),
                Ok(at) => return Ok(json!({"ok": true, "at": at, "file": place.file.strip_prefix(project).unwrap_or(&place.file).display().to_string().trim_start_matches("./"), "tries": attempt})),
                Err(Refused::Again(e)) => e,
            },
        };
        last = problem.clone();
        turns.push(("user".into(), format!("That was not accepted:\n{problem}\n\nFix it and answer again with the same JSON shape.")));
    }
    Err(json!({"ok": false, "error": format!("the AI could not make a change the compiler accepts in {TRIES} tries"), "report": last}))
}

fn short(s: &str, n: usize) -> &str {
    if s.len() <= n {
        return s;
    }
    let mut e = n;
    while !s.is_char_boundary(e) {
        e -= 1;
    }
    &s[..e]
}

/// Why an answer was not used: the model may try again, or not.
enum Refused {
    Again(String),
    Final(String),
}

/// Puts the model's node (and its new states) in the files; the compiler's report when it says no.
fn try_write(project: &Path, place: &Place, old: &str, same_file: bool, v: &Value) -> Result<(), String> {
    let node = v.get("node").ok_or("the answer has no \"node\"")?;
    if !node.get("kind").is_some_and(Value::is_string) {
        return Err("\"node\" must be a node: an object with a \"kind\"".into());
    }
    let mut doc = Doc::new(old)?;
    doc.update(&place.ptr, node)?;
    if let Some(states) = v.get("state").and_then(Value::as_object) {
        if !states.is_empty() && !same_file {
            return Err("new states cannot be added from a component's template: use what exists".into());
        }
        for (name, decl) in states {
            let at = format!("/state/{}", name.replace('~', "~0").replace('/', "~1"));
            if doc.get(&at).is_none() {
                doc.set(&at, decl)?;
            }
        }
    }
    write_checked(project, &place.file, old, &doc.text, Step::Rewritten(place.ptr.clone())).map_err(|e| {
        let msg = e.get("error").and_then(Value::as_str).unwrap_or("refused");
        match e.get("report").and_then(Value::as_str) {
            Some(r) => format!("{msg}\nThe compiler said:\n{r}"),
            None => msg.to_string(),
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_registry_is_one_line_per_component() {
        let m = json!({"components": {"Button": {"semantics": "Triggers an action.", "props": {"label": {"type": "string", "required": true}, "size": {"type": "string", "enum": ["sm", "md"]}}, "events": {"press": {}}, "children": {"allow": "none"}}, "Old": {"deprecated": "use Button"}}});
        assert_eq!(compact_registry(&m), "- Button: Triggers an action. props: label*:string, size:sm|md. events: press. no children.");
    }

    #[test]
    fn the_part_is_found_again_after_other_changes() {
        let a = json!({"kind": "text", "value": "a"});
        let find = |old: Value, text: Value, ptr: &str| find_again(&places(&old.to_string(), &a), &places(&text.to_string(), &a), ptr);
        let at = |text: Value, ptr: &str| find(json!({"root": [a, {"x": 1}]}), text, ptr);
        assert_eq!(at(json!({"root": [a, {"x": 1}]}), "/root/0").as_deref(), Some("/root/0"));
        assert_eq!(at(json!({"root": [{"x": 1}, {"kids": [a]}]}), "/root/0").as_deref(), Some("/root/1/kids/0"), "moved");
        assert_eq!(at(json!({"root": [{"x": 1}]}), "/root/0"), None, "removed or changed");
        assert_eq!(at(json!({"root": [{"x": 1}, a, a]}), "/root/0"), None, "copied and moved: no guess");
        let twins = json!({"root": [a, a, {"x": 1}]});
        assert_eq!(find(twins.clone(), json!({"root": [a, {"x": 1}]}), "/root/0"), None, "removed: the other one, now at its place, was not asked about");
        assert_eq!(find(twins.clone(), json!({"root": [{"x": 2}, a, {"x": 1}]}), "/root/0"), None, "changed: the same");
        assert_eq!(find(twins.clone(), json!({"root": [{"x": 1}, a, a]}), "/root/0").as_deref(), Some("/root/1"), "both moved: the first is still the first");
        assert_eq!(find(twins.clone(), json!({"root": [{"x": 2}, a, a, {"x": 1}]}), "/root/1").as_deref(), Some("/root/2"), "a part added before both: still the second");
        assert_eq!(find(twins, json!({"root": [a, a, a, {"x": 1}]}), "/root/0").as_deref(), Some("/root/0"), "copied");
    }

    #[test]
    fn the_object_is_found_in_a_chatty_answer() {
        assert_eq!(object_in("Sure!\n```json\n{\"node\": {\"kind\": \"text\", \"value\": \"a\"}}\n```"), Some(json!({"node": {"kind": "text", "value": "a"}})));
        assert_eq!(object_in("no json"), None);
    }
}
