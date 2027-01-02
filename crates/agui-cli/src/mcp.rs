//! `agui mcp`: AGUI as an MCP server over stdio, built into the agui command (no Node needed). `agui init` writes the
//! config that starts it (.mcp.json for Claude Code, .cursor/mcp.json for Cursor, .gemini/settings.json for Gemini CLI, .codex/config.toml for Codex).
//!
//!   agui_language                     the guide an agent reads before writing AGUI (skills/agui/SKILL.md)
//!   agui_components {index?}          the components of the project's registry (index: names and one line each)
//!   agui_component {name}             one or more components in full: props, events, children rule
//!   agui_read {file}                  a page of the project in TextDSL (see text.rs), about 40% of the JSON's length
//!   agui_edit {file, changes | text}  changes that text; the JSON file gets only what differs, and only when it compiles
//!   agui_dsl {text | document, file?} a new page written in TextDSL (text.rs) becomes its JSON file, once it compiles; without
//!                                     file the JSON comes back, and a JSON document comes back as text
//!   agui_check {document | file}      the same report as `agui check --json`, with a JSON Pointer and a hint per problem
//!
//! The registry is the one in the nearest agui.json (this folder or a parent), like the other commands; without a project
//! it is solidUI's. A tool may also name a bundled registry (solidui, minimal-ui). Newline-delimited JSON-RPC: initialize,
//! tools/list, tools/call, ping. Nothing is executed from the document; agui_check runs this same binary's `check`.
use serde_json::{json, Value};
use std::io::{BufRead, Write};
use std::path::PathBuf;
use std::process::{Command, ExitCode, Stdio};

pub(crate) const SKILL: &str = include_str!("../../../skills/agui/SKILL.md");
const BUNDLED: [(&str, &str); 2] = [
    ("solidui", include_str!("../../../vendor/solidui/manifest.json")),
    ("minimal-ui", include_str!("../../../registry/minimal-ui/manifest.json")),
];
const MAX_DOC: usize = 200_000;

/// Where the registry comes from: a manifest file, or a bundled one (written to a temp file when the compiler needs a path).
struct Source {
    path: PathBuf,
    note: String,
    /// the project folder, when there is one: `agui check` runs there and gets its allowed hosts
    project: Option<PathBuf>,
    hosts: Vec<String>,
}

fn find_project() -> Option<PathBuf> {
    let mut dir = std::env::current_dir().ok()?;
    for _ in 0..12 {
        if dir.join("agui.json").is_file() {
            return Some(dir);
        }
        if !dir.pop() {
            return None;
        }
    }
    None
}

fn bundled(name: &str) -> Result<Source, String> {
    let (_, text) = BUNDLED.iter().find(|(n, _)| *n == name).ok_or_else(|| format!("unknown registry '{name}'. Bundled: solidui, minimal-ui"))?;
    let path = std::env::temp_dir().join(format!("agui-mcp-{name}-{}.json", env!("CARGO_PKG_VERSION")));
    if std::fs::read_to_string(&path).ok().as_deref() != Some(*text) {
        std::fs::write(&path, text).map_err(|e| format!("cannot write {}: {e}", path.display()))?;
    }
    Ok(Source { path, note: format!("bundled {name}"), project: None, hosts: vec![] })
}

fn source(registry: Option<&str>) -> Result<Source, String> {
    if let Some(name) = registry.filter(|r| !r.is_empty()) {
        return bundled(name);
    }
    let Some(dir) = find_project() else { return bundled("solidui") };
    let cfg: Value = serde_json::from_str(&std::fs::read_to_string(dir.join("agui.json")).map_err(|e| e.to_string())?).map_err(|e| format!("agui.json is not valid JSON: {e}"))?;
    let reg = cfg.get("registry").and_then(Value::as_str).unwrap_or("registry/manifest.json");
    if reg.starts_with("https://") {
        return Err(format!("agui.json names a linked registry ({reg}); the MCP tools read local manifests only. Use `agui check` in a shell"));
    }
    let hosts = cfg.get("allowHosts").and_then(Value::as_array).map(|a| a.iter().filter_map(|h| h.as_str().map(String::from)).collect()).unwrap_or_default();
    Ok(Source { path: dir.join(reg), note: format!("the project's registry ({reg})"), project: Some(dir), hosts })
}

fn manifest(src: &Source) -> Result<Value, String> {
    let text = std::fs::read_to_string(&src.path).map_err(|e| format!("cannot read {}: {e}", src.path.display()))?;
    serde_json::from_str(&text).map_err(|e| format!("{} is not valid JSON: {e}", src.path.display()))
}

fn head(m: &Value, src: &Source) -> String {
    format!("REGISTRY {}@{} [{}]", m["id"].as_str().unwrap_or("?"), m["version"].as_str().unwrap_or("?"), src.note)
}

fn first_sentence(s: &str) -> &str {
    s.find(". ").map_or(s, |i| &s[..=i])
}

/// Edit distance (insert, delete, change one letter), for "did you mean".
fn distance(a: &str, b: &str) -> usize {
    let b: Vec<char> = b.chars().collect();
    let mut row: Vec<usize> = (0..=b.len()).collect();
    for (i, ca) in a.chars().enumerate() {
        let mut prev = row[0];
        row[0] = i + 1;
        for j in 0..b.len() {
            let cur = row[j + 1];
            row[j + 1] = (prev + usize::from(ca != b[j])).min(row[j] + 1).min(cur + 1);
            prev = cur;
        }
    }
    row[b.len()]
}

fn components(a: &Value) -> Result<String, String> {
    let src = source(a["registry"].as_str())?;
    let m = manifest(&src)?;
    let comps = m["components"].as_object().ok_or("the manifest has no components")?;
    if a["index"].as_bool() == Some(true) {
        let lines: Vec<String> = comps.iter().map(|(n, c)| format!("{n}: {}", first_sentence(c["semantics"].as_str().unwrap_or("")))).collect();
        return Ok(format!("{} ({} components; call agui_component for the details of the ones you use)\n\n{}", head(&m, &src), comps.len(), lines.join("\n")));
    }
    let mut out = format!("{} ({} components; agui_component gives one in full, with a sentence about each prop)\n\n{}\n\n{}", head(&m, &src), comps.len(), crate::describe::LEGEND, crate::describe::short(&m));
    if let Some(classes) = m.pointer("/styles/classes").and_then(Value::as_array) {
        out.push_str("\n\nClass names this registry has CSS for (in an agui project any Tailwind class works too, agui writes its CSS, and the classes of src/styles.css): ");
        out.push_str(&classes.iter().filter_map(Value::as_str).collect::<Vec<_>>().join(" "));
    }
    Ok(out)
}

fn component(a: &Value) -> Result<String, String> {
    let src = source(a["registry"].as_str())?;
    let m = manifest(&src)?;
    let comps = m["components"].as_object().ok_or("the manifest has no components")?;
    let names: Vec<&str> = match &a["name"] {
        Value::String(s) => vec![s.as_str()],
        Value::Array(v) if !v.is_empty() && v.len() <= 10 && v.iter().all(Value::is_string) => v.iter().filter_map(Value::as_str).collect(),
        _ => return Err("name must be a component name or an array of 1 to 10 names".into()),
    };
    let mut parts = vec![];
    for n in names {
        let Some(c) = comps.get(n) else {
            let low = n.to_lowercase();
            let near: Vec<&str> = comps.keys().map(String::as_str).filter(|k| { let kl = k.to_lowercase(); kl.contains(&low) || low.contains(&kl) || distance(&kl, &low) <= 2 }).take(3).collect();
            let hint = if near.is_empty() { String::new() } else { format!(" Did you mean {}?", near.join(", ")) };
            return Err(format!("no component '{n}' in registry '{}'.{hint} Call agui_components with index:true for the list.", m["id"].as_str().unwrap_or("?")));
        };
        parts.push(format!("{n}\n{}", serde_json::to_string_pretty(c).unwrap_or_default()));
    }
    Ok(format!("{}\n\n{}", head(&m, &src), parts.join("\n\n---\n\n")))
}

fn check(a: &Value) -> Result<String, String> {
    let src = source(a["registry"].as_str())?;
    let doc = match (a["document"].as_str(), a["file"].as_str()) {
        (Some(d), _) if !d.trim().is_empty() => d.to_string(),
        (_, Some(f)) if !f.is_empty() => {
            // (with a registry named in the call, the project is still the one that is open)
            let project = src.project.clone().or_else(find_project);
            let base = project.clone().unwrap_or_else(|| std::env::current_dir().unwrap_or_default());
            let p = base.join(f);
            // a page in Markdown: the page it makes is checked
            match project.filter(|_| f.ends_with(".md")) {
                Some(dir) => crate::markdown::page_with(&dir, &p, Some(&src.path.display().to_string()))?.to_string(),
                None => std::fs::read_to_string(&p).map_err(|e| format!("cannot read {}: {e}", p.display()))?,
            }
        }
        _ => return Err("give document (the JSON text) or file (a path in the project, like src/pages/about.json; a page is checked with src/pages/layout.json and the shared src/components, src/state and src/api added and its links against the pages that exist)".into()),
    };
    if doc.len() > MAX_DOC {
        return Err(format!("document is larger than {MAX_DOC} characters"));
    }
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let mut cmd = Command::new(exe);
    cmd.args(["check", "-", "--registry"]).arg(&src.path).arg("--json");
    for h in &src.hosts {
        cmd.args(["--allow-host", h]);
    }
    if let Some(dir) = &src.project {
        cmd.current_dir(dir);
    }
    match a["newPage"].as_str() {
        Some(route) => cmd.env("AGUI_NEW_PAGE", route),
        None => cmd.env_remove("AGUI_NEW_PAGE"),
    };
    let mut child = cmd.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn().map_err(|e| format!("cannot run agui check: {e}"))?;
    child.stdin.take().ok_or("no stdin")?.write_all(doc.as_bytes()).map_err(|e| e.to_string())?;
    let out = child.wait_with_output().map_err(|e| e.to_string())?;
    // exit 1 means the document has errors: that is the answer, not a failure of the tool
    match out.status.code() {
        Some(0) | Some(1) => Ok(String::from_utf8_lossy(&out.stdout).into_owned()),
        _ => Err(format!("agui check failed: {}", String::from_utf8_lossy(&out.stderr).chars().take(300).collect::<String>())),
    }
}

/// The project's page a tool names: a .json file inside src/ (links are followed first, so nothing outside is read or written).
fn page(a: &Value) -> Result<(PathBuf, String), String> {
    let name = a["file"].as_str().filter(|f| !f.is_empty()).ok_or("give file: a page of the project, like src/pages/about.json")?;
    let dir = find_project().ok_or("there is no agui project here (no agui.json in this folder or above it)")?;
    let src = dir.join("src").canonicalize().map_err(|_| "the project has no src folder")?;
    let file = dir.join(name).canonicalize().map_err(|e| match e.kind() {
        std::io::ErrorKind::NotFound if new_page(name).is_ok() => format!("{name} does not exist yet: make it with agui_dsl (text, and file: \"{name}\")"),
        _ => format!("cannot read {name}: {e}"),
    })?;
    if !file.starts_with(&src) || file.extension().is_none_or(|x| x != "json") {
        return Err(format!("{name} is not a .json file in the project's src folder"));
    }
    let text = std::fs::read_to_string(&file).map_err(|e| format!("cannot read {name}: {e}"))?;
    Ok((file, text))
}

/// The document without the empty lists and objects of its nodes that say nothing (`"children": []` is left when the last child
/// goes): TextDSL has no line for them.
fn tidy(v: &Value) -> Value {
    let Some(o) = v.as_object() else { return v.clone() };
    let empty = |k: &str, x: &Value| matches!(k, "children" | "on" | "state" | "resources") && (x.as_array().is_some_and(Vec::is_empty) || x.as_object().is_some_and(serde_json::Map::is_empty));
    let part = |k: &str, x: &Value| match (k, x) {
        ("root", _) => tidy(x),
        ("children", Value::Array(a)) => Value::Array(a.iter().map(tidy).collect()),
        _ => x.clone(),
    };
    Value::Object(o.iter().filter(|(k, x)| !empty(k, x)).map(|(k, x)| (k.clone(), part(k, x))).collect())
}

/// How deep the JSON goes; a page a person or a model wrote stays far under 100.
fn depth(v: &Value) -> usize {
    1 + match v {
        Value::Object(o) => o.values().map(depth).max().unwrap_or(0),
        Value::Array(a) => a.iter().map(depth).max().unwrap_or(0),
        _ => 0,
    }
}

/// One change at a time in a project, also between two agui servers (two chats on it): held until it is dropped.
fn hold(file: &std::path::Path) -> Result<std::fs::File, String> {
    let e = |e: std::io::Error| format!("cannot lock the page: {e}");
    // the page's folder itself: the same for every server, and no file is left behind
    #[cfg(unix)]
    let f = std::fs::File::open(file.parent().unwrap_or(file)).map_err(e)?;
    // Windows cannot lock a folder
    #[cfg(not(unix))]
    let f = {
        use std::hash::{Hash, Hasher};
        let mut h = std::collections::hash_map::DefaultHasher::new();
        file.hash(&mut h);
        std::fs::OpenOptions::new().create(true).truncate(false).write(true).open(std::env::temp_dir().join(format!("agui-edit-{:016x}.lock", h.finish()))).map_err(e)?
    };
    for _ in 0..400 {
        match f.try_lock() {
            Ok(()) => return Ok(f),
            Err(std::fs::TryLockError::WouldBlock) => std::thread::sleep(std::time::Duration::from_millis(50)),
            Err(std::fs::TryLockError::Error(x)) => return Err(e(x)),
        }
    }
    Err("another change to this project has not finished for 20 seconds: try again. Nothing was changed".into())
}

/// A page's JSON as lines, when nothing of it is lost that way.
pub(crate) fn lines_of(json: &str, name: &str) -> Result<String, String> {
    let doc: Value = serde_json::from_str(json).map_err(|e| format!("{name} is not valid JSON: {e}"))?;
    if !doc["root"]["kind"].is_string() {
        return Err(format!("{name} is not a page (it has no root node): read and change its JSON"));
    }
    let text = crate::text::to_text(&doc);
    match crate::text::from_text(&text) {
        Ok((back, _)) if tidy(&back) == tidy(&doc) => Ok(text),
        _ => Err(format!("{name} has something TextDSL cannot say, or a mistake (agui_check shows it): read and change its JSON")),
    }
}

/// Whether this session has seen how the text is written.
static TOLD: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

fn read(a: &Value) -> Result<String, String> {
    let (_, json) = page(a)?;
    let name = a["file"].as_str().unwrap_or("");
    let text = lines_of(&json, name)?;
    let guide = if TOLD.swap(true, std::sync::atomic::Ordering::Relaxed) { String::new() } else { format!("HOW TEXTDSL IS WRITTEN\n{}\n\n", crate::text::GUIDE) };
    Ok(format!("{guide}{name} (the file is JSON; change it with agui_edit)\n\n{text}"))
}

fn edit(a: &Value) -> Result<String, String> {
    let _held = hold(&page(a)?.0)?;
    let (file, json) = page(a)?;
    let name = a["file"].as_str().unwrap_or("");
    let mut text = lines_of(&json, name)?;
    match (a["text"].as_str(), a["changes"].as_array()) {
        (Some(t), None) => text = t.trim_start_matches('\u{feff}').to_string(),
        (None, Some(changes)) if !changes.is_empty() => {
            for (i, c) in changes.iter().enumerate() {
                let (Some(old), Some(new)) = (c["old"].as_str().filter(|o| !o.is_empty()), c["new"].as_str()) else { return Err(format!("change {}: give old (lines as agui_read shows them) and new", i + 1)) };
                match text.matches(old).count() {
                    1 => text = text.replacen(old, new, 1),
                    0 => return Err(format!("change {}: old is not in the page's text (agui_read shows it as it is now). Nothing was changed", i + 1)),
                    n => return Err(format!("change {}: old is there {n} times; give more of the lines around it. Nothing was changed", i + 1)),
                }
            }
        }
        _ => return Err("give either changes: [{old, new}] or text: the whole page".into()),
    }
    if text.len() > MAX_DOC {
        return Err(format!("the page is larger than {MAX_DOC} characters"));
    }
    let line = |n: usize| text.lines().nth(n.saturating_sub(1)).unwrap_or("").trim().chars().take(120).collect::<String>();
    let (doc, lines) = crate::text::from_text(&text).map_err(|e| format!("line {} ({}): {}. Nothing was changed", e.line, line(e.line), e.msg))?;
    if depth(&doc) > 120 {
        return Err("the page is nested too deep. Nothing was changed".into());
    }
    let before: Value = serde_json::from_str(&json).map_err(|e| e.to_string())?;
    if tidy(&before) == tidy(&doc) {
        return Ok(format!("{name}: nothing to change"));
    }
    let mut out = crate::jsonedit::Doc::new(&json)?;
    out.update("", &doc)?;
    // the file must say exactly what the text says (a key written twice in the JSON would hide the change)
    if serde_json::from_str::<Value>(&out.text).ok().as_ref() != Some(&doc) {
        return Err(format!("{name} cannot be changed this way (is a key in it twice?): change its JSON. Nothing was changed"));
    }
    if json.contains("\r\n") && json.matches('\n').count() == json.matches("\r\n").count() {
        out.text = out.text.replace("\r\n", "\n").replace('\n', "\r\n");
    }
    let report = |t: &str| -> Result<Value, String> { serde_json::from_str(&check(&json!({ "document": t }))?).map_err(|e| e.to_string()) };
    let now = report(&out.text)?;
    let errors = |r: &Value| r["diagnostics"].as_array().into_iter().flatten().filter(|d| d["severity"] == "error").count();
    let said = |r: &Value| said(r, &text, &lines);
    // a page that had mistakes before may be mended step by step
    if errors(&now) > 0 && errors(&now) >= errors(&report(&json)?).max(1) {
        return Err(format!("the compiler refused it, nothing was changed:\n{}", said(&now)));
    }
    if std::fs::read_to_string(&file).ok().as_deref() != Some(json.as_str()) {
        return Err(format!("{name} was changed by someone else just now: read it again"));
    }
    std::fs::write(&file, &out.text).map_err(|e| format!("cannot write {name}: {e}"))?;
    let rest = said(&now);
    Ok(format!("{name} is saved{}", if rest.is_empty() { ", no errors and no warnings".into() } else { format!(". Still to look at:\n{rest}") }))
}

/// Where a new page goes: a .json file inside src/ that is not there yet (its folder may be new too), and its address in a
/// project with a pages folder.
fn new_page(name: &str) -> Result<(PathBuf, Option<String>), String> {
    use std::path::Component;
    let dir = find_project().ok_or("there is no agui project here (no agui.json in this folder or above it): leave file out and the JSON comes back")?;
    let src = dir.join("src").canonicalize().map_err(|_| "the project has no src folder")?;
    let bad = || format!("{name} is not a .json file in the project's src folder");
    let given = std::path::Path::new(name);
    if given.extension().is_none_or(|x| x != "json") || given.components().any(|c| c == Component::ParentDir) {
        return Err(bad());
    }
    let file = dir.join(given);
    if std::fs::symlink_metadata(&file).is_ok() {
        return Err(format!("{name} is there already: read it with agui_read and change it with agui_edit. Nothing was written"));
    }
    // the nearest folder that exists, with links followed: nothing is made outside src
    let near = file.ancestors().skip(1).find_map(|a| a.canonicalize().ok()).ok_or_else(bad)?;
    if !near.starts_with(&src) {
        return Err(bad());
    }
    let route = if crate::pages::dir(&dir).is_dir() { Some(crate::pages::route_of_new(&dir, &file)?) } else { None };
    Ok((file, route))
}

/// A whole document as a file a person reads: the short parts first, the screen last.
fn pretty(doc: &Value) -> String {
    let Some(o) = doc.as_object() else { return crate::jsonedit::format(doc, 0) };
    let first = ["$schema", "specVersion", "meta", "state", "resources", "mutations", "components"];
    let place = |k: &str| if k == "root" { 99 } else { first.iter().position(|f| *f == k).unwrap_or(50) };
    let mut keys: Vec<&String> = o.keys().collect();
    keys.sort_by_key(|k| place(k));
    let lines: Vec<String> = keys.iter().map(|k| format!("  {}: {}", Value::String((*k).clone()), crate::jsonedit::format(&o[k.as_str()], 2))).collect();
    format!("{{\n{}\n}}\n", lines.join(",\n"))
}

/// The document a text says, as JSON, and what the compiler says about it with the lines of the text. Err: it has errors.
fn compile_text(text: &str, new_page: Option<&str>) -> Result<(String, String), String> {
    let text = text.trim_start_matches('\u{feff}');
    if text.len() > MAX_DOC {
        return Err(format!("the page is larger than {MAX_DOC} characters"));
    }
    let line = |n: usize| text.lines().nth(n.saturating_sub(1)).unwrap_or("").trim().chars().take(120).collect::<String>();
    let (doc, lines) = crate::text::from_text(text).map_err(|e| format!("line {} ({}): {}", e.line, line(e.line), e.msg))?;
    if depth(&doc) > 120 {
        return Err("the page is nested too deep".into());
    }
    let json = pretty(&doc);
    let report: Value = serde_json::from_str(&check(&json!({ "document": json, "newPage": new_page }))?).map_err(|e| e.to_string())?;
    let said = said(&report, text, &lines);
    if report["ok"] == true { Ok((json, said)) } else { Err(format!("the compiler refused it:\n{said}")) }
}

/// The compiler's messages, each with the line of the text it is about.
fn said(report: &Value, text: &str, lines: &[(String, usize)]) -> String {
    let line = |n: usize| text.lines().nth(n.saturating_sub(1)).unwrap_or("").trim().chars().take(120).collect::<String>();
    let one = |d: &Value| {
        let ptr = d["pointer"].as_str().unwrap_or("");
        // the line of the smallest part that holds the problem
        let at = lines.iter().filter(|(p, _)| ptr == p || ptr.starts_with(&format!("{p}/"))).max_by_key(|(p, _)| p.len()).map(|(_, l)| format!(" line {l} ({})", line(*l))).unwrap_or_default();
        let hint = d.get("hint").filter(|h| !h.is_null()).map(|h| format!(" {h}")).unwrap_or_default();
        format!("- {} {}{at}: {}{hint}", d["severity"].as_str().unwrap_or(""), d["code"].as_str().unwrap_or(""), d["message"].as_str().unwrap_or(""))
    };
    report["diagnostics"].as_array().into_iter().flatten().map(one).collect::<Vec<_>>().join("\n")
}

fn dsl(a: &Value) -> Result<String, String> {
    let given = |k: &str| a[k].as_str().filter(|t| !t.trim().is_empty());
    if !a["file"].is_null() && !a["file"].is_string() {
        return Err("file is a path as text, like \"src/pages/pricing.json\"".into());
    }
    let (text, doc) = (given("text"), given("document"));
    let text = match (text, doc) {
        (Some(t), None) => t,
        (None, Some(d)) if given("file").is_none() => {
            if d.len() > MAX_DOC {
                return Err(format!("the document is larger than {MAX_DOC} characters"));
            }
            return lines_of(d.trim_start_matches('\u{feff}'), "the document");
        }
        _ => return Err("give text: the page in TextDSL (and file, where its JSON goes), or document: JSON to turn into TextDSL".into()),
    };
    let Some(name) = given("file") else {
        let (json, rest) = compile_text(text, None)?;
        return Ok(if rest.is_empty() { json } else { format!("{json}\nStill to look at:\n{rest}") });
    };
    let (file, route) = new_page(name).map_err(|e| if e.contains("Nothing was written") { e } else { format!("{e}. Nothing was written") })?;
    let (json, rest) = compile_text(text, route.as_deref()).map_err(|e| format!("{e}\nNothing was written"))?;
    let io = |e: std::io::Error| match e.kind() {
        std::io::ErrorKind::AlreadyExists => format!("{name} is there already: read it with agui_read and change it with agui_edit. Nothing was written"),
        _ => format!("cannot write {name}: {e}"),
    };
    std::fs::create_dir_all(file.parent().unwrap_or(&file)).map_err(io)?;
    let mut f = std::fs::OpenOptions::new().write(true).create_new(true).open(&file).map_err(io)?;
    f.write_all(json.as_bytes()).map_err(io)?;
    Ok(format!("{name} is made{}", if rest.is_empty() { ", no errors and no warnings".into() } else { format!(". Still to look at:\n{rest}") }))
}

/// `agui dsl`: the same for agents with a shell. A text becomes JSON (or, with -o, a page of the project), JSON becomes text.
pub fn dsl_command(args: &[String]) -> Result<ExitCode, String> {
    const HOW: &str = "usage: agui dsl <page.txt | page.json | -> [-o src/pages/<name>.json]";
    let (mut from, mut to, mut i) = (None, None, 0);
    while i < args.len() {
        match args[i].as_str() {
            "-o" | "--out" => {
                i += 1;
                to = Some(args.get(i).ok_or(HOW)?.clone());
            }
            f if from.is_none() && (f == "-" || !f.starts_with('-')) => from = Some(f.to_string()),
            _ => return Err(HOW.into()),
        }
        i += 1;
    }
    let from = from.ok_or(HOW)?;
    let input = if from == "-" { std::io::read_to_string(std::io::stdin()) } else { std::fs::read_to_string(&from) }.map_err(|e| format!("cannot read {from}: {e}"))?;
    let json = input.trim_start_matches('\u{feff}').trim_start().starts_with('{');
    let done = match (&to, json) {
        (None, true) => dsl(&json!({ "document": input })),
        (None, false) => compile_text(&input, None).map(|(j, rest)| {
            if !rest.is_empty() {
                eprintln!("{rest}");
            }
            j
        }),
        (Some(_), true) => return Err("-o is for a page written in TextDSL; this is JSON already".into()),
        (Some(f), false) => {
            let full = std::env::current_dir().map_err(|e| e.to_string())?.join(f);
            // (a page that is there is changed: only what differs)
            let a = json!({ "file": full.to_string_lossy(), "text": input });
            if full.exists() { edit(&a) } else { dsl(&a) }.map(|s| s.replace(&*full.to_string_lossy(), f)).map_err(|s| s.replace(&*full.to_string_lossy(), f))
        }
    };
    match done {
        Ok(t) => {
            println!("{}", t.trim_end());
            Ok(ExitCode::SUCCESS)
        }
        Err(e) => {
            eprintln!("{e}");
            Ok(ExitCode::FAILURE)
        }
    }
}

fn tools() -> Value {
    let registry = json!({ "type": "string", "description": "Optional: a bundled registry (solidui or minimal-ui). Default: the registry in the project's agui.json, or solidui." });
    json!([
        { "name": "agui_language", "description": "The guide to writing AGUI, a JSON UI language: document shape, nodes, state, expressions, events and actions, lists (each), resources, layout, common mistakes. And TextDSL, the short text form to write pages in. Read it once before writing a page.", "inputSchema": { "type": "object", "properties": {} } },
        { "name": "agui_components", "description": "The components of the project's AGUI registry (its design system), one line each: what it is for, its props (types, enums, defaults), events and children. Only these can be used. index:true gives only names and one line each (short); then ask agui_component for the ones you use.", "inputSchema": { "type": "object", "properties": { "index": { "type": "boolean" }, "registry": registry } } },
        { "name": "agui_component", "description": "One or more components in full: every prop (type, enum values, default), events, the children rule. Use it for the components you are about to put in a document.", "inputSchema": { "type": "object", "properties": { "name": { "description": "A component name, or an array of up to 10 names.", "oneOf": [{ "type": "string" }, { "type": "array", "items": { "type": "string" }, "maxItems": 10 }] }, "registry": registry }, "required": ["name"] } },
        { "name": "agui_read", "description": "A page of the project in TextDSL, short text of less than half the length of its JSON: one line per component, children indented. Use it to look at a page before you change it.", "inputSchema": { "type": "object", "properties": { "file": { "type": "string", "description": "like src/pages/about.json" } }, "required": ["file"] } },
        { "name": "agui_edit", "description": "Change a page in TextDSL, as agui_read shows it; the project's file stays JSON and only what differs changes in it. The page is checked first: with an error nothing is written and the answer says the line. changes: small replacements (old must be in the text exactly once), the shortest way; or text: the whole page.", "inputSchema": { "type": "object", "properties": { "file": { "type": "string", "description": "like src/pages/about.json" }, "changes": { "type": "array", "items": { "type": "object", "properties": { "old": { "type": "string" }, "new": { "type": "string" } }, "required": ["old", "new"] } }, "text": { "type": "string" } }, "required": ["file"] } },
        { "name": "agui_dsl", "description": "Make a new page from TextDSL, a short text form with about a quarter of the output of JSON (agui_language teaches it). Give text and file: the text is compiled and saved as the page's JSON file; with an error nothing is written and the answer says the line. Without file the JSON comes back. Or give document (JSON) to turn it into TextDSL. To change a page that exists use agui_edit.", "inputSchema": { "type": "object", "properties": { "text": { "type": "string", "description": "the page in TextDSL" }, "file": { "type": "string", "description": "a new file, like src/pages/pricing.json" }, "document": { "type": "string", "description": "JSON to turn into TextDSL" } } } },
        { "name": "agui_check", "description": "Check an AGUI document against the registry. Give document (the JSON text) or file (a path in the project, like src/pages/about.json or a page in Markdown, src/pages/terms.md; a page is checked with src/pages/layout.json and the shared src/components, src/state and src/api added and its links against the pages that exist). Returns {ok, errors, warnings, diagnostics:[{code, message, pointer, hint}]}: pointer is a JSON Pointer to the problem, hint can hold didYouMean or allowed values. Fix every error and call again until ok is true; warnings mean the UI will not behave as intended.", "inputSchema": { "type": "object", "properties": { "document": { "type": "string" }, "file": { "type": "string" }, "registry": registry } } }
    ])
}

fn call(name: &str, a: &Value) -> Value {
    let r = match name {
        "agui_language" => {
            TOLD.store(true, std::sync::atomic::Ordering::Relaxed); // (the guide to the text is in it)
            Ok(format!("{SKILL}\n\n{}", crate::text::DSL))
        }
        "agui_components" => components(a),
        "agui_component" => component(a),
        "agui_read" => read(a),
        "agui_edit" => edit(a),
        "agui_dsl" => dsl(a),
        "agui_check" => check(a),
        _ => Err(format!("unknown tool '{name}'")),
    };
    match r {
        Ok(t) => json!({ "content": [{ "type": "text", "text": t }], "isError": false }),
        Err(e) => json!({ "content": [{ "type": "text", "text": e }], "isError": true }),
    }
}

fn reply(out: &mut impl Write, id: &Value, body: Value) {
    let mut m = json!({ "jsonrpc": "2.0", "id": id });
    for (k, v) in body.as_object().into_iter().flatten() {
        m[k] = v.clone();
    }
    let _ = writeln!(out, "{m}");
    let _ = out.flush();
}

pub fn serve(_args: &[String]) -> Result<ExitCode, String> {
    let stdin = std::io::stdin();
    let mut out = std::io::stdout().lock();
    for line in stdin.lock().lines() {
        let Ok(line) = line else { break };
        if line.trim().is_empty() {
            continue;
        }
        let Ok(msg) = serde_json::from_str::<Value>(&line) else {
            reply(&mut out, &Value::Null, json!({ "error": { "code": -32700, "message": "parse error" } }));
            continue;
        };
        // notifications (initialized, cancelled ...) have no id and get no reply
        let Some(id) = msg.get("id").cloned() else { continue };
        let params = &msg["params"];
        let body = match msg["method"].as_str().unwrap_or("") {
            "initialize" => json!({ "result": {
                "protocolVersion": params["protocolVersion"].as_str().unwrap_or("2024-11-05"),
                "capabilities": { "tools": {} },
                "serverInfo": { "name": "agui", "version": env!("CARGO_PKG_VERSION") },
                "instructions": "AGUI is a JSON UI language checked by a compiler. Call agui_language once, agui_components (index:true) to see the design system, agui_component for the ones you use, write the document, then agui_check until ok is true. To look at or change a page that exists, agui_read and agui_edit are the shortest way."
            } }),
            "ping" => json!({ "result": {} }),
            "tools/list" => json!({ "result": { "tools": tools() } }),
            "tools/call" => json!({ "result": call(params["name"].as_str().unwrap_or(""), params.get("arguments").unwrap_or(&Value::Null)) }),
            m => json!({ "error": { "code": -32601, "message": format!("method not found: {m}") } }),
        };
        reply(&mut out, &id, body);
    }
    Ok(ExitCode::SUCCESS)
}
