//! `agui mcp`: AGUI as an MCP server over stdio, built into the agui command (no Node needed). `agui init` writes the
//! config that starts it (.mcp.json for Claude Code, .cursor/mcp.json for Cursor, .gemini/settings.json for Gemini CLI, .codex/config.toml for Codex).
//!
//!   agui_language                     the guide an agent reads before writing AGUI (skills/agui/SKILL.md)
//!   agui_components {index?}          the components of the project's registry (index: names and one line each)
//!   agui_component {name}             one or more components in full: props, events, children rule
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
            let base = src.project.clone().unwrap_or_else(|| std::env::current_dir().unwrap_or_default());
            let p = base.join(f);
            std::fs::read_to_string(&p).map_err(|e| format!("cannot read {}: {e}", p.display()))?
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
    let mut child = cmd.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn().map_err(|e| format!("cannot run agui check: {e}"))?;
    child.stdin.take().ok_or("no stdin")?.write_all(doc.as_bytes()).map_err(|e| e.to_string())?;
    let out = child.wait_with_output().map_err(|e| e.to_string())?;
    // exit 1 means the document has errors: that is the answer, not a failure of the tool
    match out.status.code() {
        Some(0) | Some(1) => Ok(String::from_utf8_lossy(&out.stdout).into_owned()),
        _ => Err(format!("agui check failed: {}", String::from_utf8_lossy(&out.stderr).chars().take(300).collect::<String>())),
    }
}

fn tools() -> Value {
    let registry = json!({ "type": "string", "description": "Optional: a bundled registry (solidui or minimal-ui). Default: the registry in the project's agui.json, or solidui." });
    json!([
        { "name": "agui_language", "description": "The guide to writing AGUI, a JSON UI language: document shape, nodes, state, expressions, events and actions, lists (each), resources, layout, common mistakes. Read it once before writing a document.", "inputSchema": { "type": "object", "properties": {} } },
        { "name": "agui_components", "description": "The components of the project's AGUI registry (its design system), one line each: what it is for, its props (types, enums, defaults), events and children. Only these can be used. index:true gives only names and one line each (short); then ask agui_component for the ones you use.", "inputSchema": { "type": "object", "properties": { "index": { "type": "boolean" }, "registry": registry } } },
        { "name": "agui_component", "description": "One or more components in full: every prop (type, enum values, default), events, the children rule. Use it for the components you are about to put in a document.", "inputSchema": { "type": "object", "properties": { "name": { "description": "A component name, or an array of up to 10 names.", "oneOf": [{ "type": "string" }, { "type": "array", "items": { "type": "string" }, "maxItems": 10 }] }, "registry": registry }, "required": ["name"] } },
        { "name": "agui_check", "description": "Check an AGUI document against the registry. Give document (the JSON text) or file (a path in the project, like src/pages/about.json; a page is checked with src/pages/layout.json and the shared src/components, src/state and src/api added and its links against the pages that exist). Returns {ok, errors, warnings, diagnostics:[{code, message, pointer, hint}]}: pointer is a JSON Pointer to the problem, hint can hold didYouMean or allowed values. Fix every error and call again until ok is true; warnings mean the UI will not behave as intended.", "inputSchema": { "type": "object", "properties": { "document": { "type": "string" }, "file": { "type": "string" }, "registry": registry } } }
    ])
}

fn call(name: &str, a: &Value) -> Value {
    let r = match name {
        "agui_language" => Ok(SKILL.to_string()),
        "agui_components" => components(a),
        "agui_component" => component(a),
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
                "instructions": "AGUI is a JSON UI language checked by a compiler. Call agui_language once, agui_components (index:true) to see the design system, agui_component for the ones you use, write the document, then agui_check until ok is true."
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
