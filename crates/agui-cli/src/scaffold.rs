//! `agui init <dir>` writes a small project that compiles at once. In that folder, `agui dev` serves it on a local port and builds it
//! again each time the document is saved, `agui build` writes a site ready to host, and `agui test` checks that it compiles cleanly and runs.

use crate::web;
use agui_compiler::{compile_with, CompileOptions, CompileResult};
use agui_registry::InMemory;
use std::path::Path;
use std::process::ExitCode;
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime};

// The design system a new project starts with: solidUI's registry (pinned in vendor/solidui), drawn by the real solidUI components.
const MANIFEST: &str = include_str!("../../../vendor/solidui/manifest.json");

// the first screen: the logo, a hello and one line on what to do next, and a button that counts (so there is state to see).
// Keep the Button at /root/children/3: the getting-started guide changes it to "Buton" to show an error.
const DOC: &str = r#"{
  "specVersion": "1",
  "meta": { "registry": "registry/manifest.json" },
  "state": {
    "count": { "type": "number", "initial": 0 }
  },
  "root": {
    "kind": "component", "name": "Column", "props": { "gap": "md" },
    "children": [
      { "kind": "component", "name": "Image", "props": { "src": "/agui/logo.png", "alt": "AGUI logo" } },
      { "kind": "component", "name": "Heading", "props": { "text": "Hello AGUI", "level": 1 } },
      { "kind": "component", "name": "Text",
        "props": { "text": "This screen is ui.json, checked by the AGUI compiler and drawn with solidUI. Change it and save: the page updates by itself." } },
      { "kind": "component", "name": "Button", "props": { "label": "Click me" },
        "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc" }] } },
      { "kind": "component", "name": "Text", "props": { "text": { "fn": "concat", "args": ["Clicks: ", { "bind": "state.count" }] } } }
    ]
  }
}
"#;

const CONFIG: &str = r#"{
  "document": "ui.json",
  "registry": "registry/manifest.json",
  "out": "dist/ui.artifact.json",
  "allowHosts": []
}
"#;

const README: &str = "# My AGUI project\n\n\
`ui.json` is the interface, written in AGUI. `registry/manifest.json` lists the components it may use: solidUI's design system (86 components, drawn by the real solidUI components in `agui dev` and `agui build`). Swap in another manifest or an https link in `agui.json`.\n\n\
```sh\n\
agui dev       # a local server: open http://localhost:4400, the page updates every time ui.json is saved\n\
agui test      # ui.json must compile with no errors and no warnings, and its first screen must run (exit code 1 if not)\n\
agui build     # dist/: index.html, the artifact and the runtime, ready for any static host\n\
agui check ui.json   # only check: errors come back with a path and a fix\n\
```\n\n\
`agui dev --port 8080` picks the port; `agui dev --host 0.0.0.0` opens it to other devices on your network. \n\n\
## With an AI agent\n\n\
The AGUI skill is already here, in `.claude/skills/agui/`: Claude Code finds it by itself. `AGENTS.md` tells Codex, Cursor, Copilot and other agents to read it and to check every change; `CLAUDE.md` and `GEMINI.md` bring the same notes to Claude Code and Gemini CLI, `.claude/settings.json` lets Claude Code run `agui check`, `agui test` and `agui build` without asking, and `.mcp.json`, `.cursor/mcp.json` and `.gemini/settings.json` start the AGUI MCP server (`agui mcp`) with its tools `agui_components`, `agui_component` and `agui_check`. Open this folder in your agent and ask, for example, *\"Add a settings page to ui.json\"*: it writes AGUI, runs `agui check` and fixes its own mistakes.\n";

// The AGUI skill, so the AI agent working in the project knows the language from the first prompt. Taken from skills/agui
// in this repository when agui is built, so it always matches this version of the compiler. Claude Code finds it in
// .claude/skills; AGENTS.md (read by Codex, Cursor, Gemini CLI, Copilot and others) points every other agent to it.
const SKILL: [(&str, &str); 3] = [
    (".claude/skills/agui/SKILL.md", include_str!("../../../skills/agui/SKILL.md")),
    (".claude/skills/agui/LAYOUT.md", include_str!("../../../skills/agui/LAYOUT.md")),
    (".claude/skills/agui/IMAGES.md", include_str!("../../../skills/agui/IMAGES.md")),
];

const AGENTS: &str = "# AGUI project: notes for AI agents

The screen is `ui.json`, written in AGUI: a JSON UI language that a compiler checks. It is not HTML, JSX or JavaScript.

1. Before you write or change `ui.json`, read the AGUI guide: `.claude/skills/agui/SKILL.md` (layout: `LAYOUT.md`; pictures and designs: `IMAGES.md`, in the same folder).
2. Use only the components in `registry/manifest.json` (the registry named in `agui.json`), with the props it lists.
3. After every change run `agui check ui.json` and fix every error with its hint (`did you mean`, `allowed`). The path in the error (like `/root/children/3/name`) says where the mistake is.
4. When the user is happy, `agui test` must pass: no errors, no warnings, and the first screen runs.

If your tools include the AGUI MCP server (`agui mcp`, set up in `.mcp.json`, `.cursor/mcp.json` and `.gemini/settings.json`), you can also use `agui_components` (the design system), `agui_component` (one component in full) and `agui_check` (give it `file: \"ui.json\"`).\n\n\
`agui dev` shows the screen at http://localhost:4400 and updates it on every save. `agui build` writes the site to `dist/`.
";

// Claude Code reads CLAUDE.md in every session and Gemini CLI reads GEMINI.md; both import AGENTS.md, so the check loop
// applies even when the skill is not loaded. The settings let Claude Code run the agui checks without asking each time.
const CLAUDE_MD: &str = "@AGENTS.md\n";
const GEMINI_MD: &str = "@./AGENTS.md\n";
const CLAUDE_SETTINGS: &str = r#"{
  "enabledMcpjsonServers": ["agui"],
  "permissions": {
    "allow": [
      "Bash(agui check:*)", "Bash(agui test:*)", "Bash(agui build:*)",
      "mcp__agui__agui_language", "mcp__agui__agui_components", "mcp__agui__agui_component", "mcp__agui__agui_check"
    ]
  }
}
"#;

// The AGUI MCP server (`agui mcp`, built into the agui command) for each client that reads a config from the project:
// Claude Code (.mcp.json), Cursor (.cursor/mcp.json), Gemini CLI (.gemini/settings.json).
const MCP_JSON: &str = r#"{
  "mcpServers": {
    "agui": { "command": "agui", "args": ["mcp"] }
  }
}
"#;

pub fn init(args: &[String]) -> Result<ExitCode, String> {
    let dir = args.first().filter(|a| !a.starts_with('-')).ok_or("usage: agui init <folder>")?;
    let root = Path::new(dir);
    if root.join("agui.json").exists() || root.join("ui.json").exists() {
        return Err(format!("{dir} already has an agui.json or ui.json: nothing was changed"));
    }
    std::fs::create_dir_all(root.join("registry")).map_err(|e| format!("cannot create {dir}: {e}"))?;
    for sub in [".claude/skills/agui", ".cursor", ".gemini"] {
        std::fs::create_dir_all(root.join(sub)).map_err(|e| format!("cannot create {dir}/{sub}: {e}"))?;
    }
    let files = [("ui.json", DOC), ("agui.json", CONFIG), ("README.md", README), ("registry/manifest.json", MANIFEST), ("AGENTS.md", AGENTS),
        ("CLAUDE.md", CLAUDE_MD), ("GEMINI.md", GEMINI_MD), (".claude/settings.json", CLAUDE_SETTINGS),
        (".mcp.json", MCP_JSON), (".cursor/mcp.json", MCP_JSON), (".gemini/settings.json", MCP_JSON)];
    for (name, text) in files.into_iter().chain(SKILL) {
        std::fs::write(root.join(name), text).map_err(|e| format!("cannot write {name}: {e}"))?;
    }
    crate::banner::print();
    eprintln!("  {} {dir}/ with ui.json, agui.json, registry/manifest.json and README.md", crate::banner::purple("Created"));
    eprintln!("  {} the AGUI skill, AGENTS.md and the AGUI MCP server for Claude Code, Cursor and Gemini CLI: AI agents know AGUI from the first prompt\n", crate::banner::purple("Added  "));
    eprintln!("  Next:\n    cd {dir}\n    agui dev      {}\n", crate::banner::dim("then open the address it prints"));
    Ok(ExitCode::SUCCESS)
}

/// What agui.json says: the document, its registry, where the artifact goes, the servers it may talk to.
pub struct Project {
    pub doc: String,
    pub registry: String,
    pub out: String,
    pub hosts: Vec<String>,
}

impl Project {
    /// The artifact's file name (also its address on the dev server and in the built site).
    fn artifact_name(&self) -> String {
        Path::new(&self.out).file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_else(|| "ui.artifact.json".into())
    }
    /// The folder of the artifact: the dev output and the site `agui build` writes. Never the project folder itself.
    fn out_dir(&self) -> std::path::PathBuf {
        match Path::new(&self.out).parent() {
            Some(p) if !p.as_os_str().is_empty() => p.to_path_buf(),
            _ => "dist".into(),
        }
    }
}

/// Is there an agui.json here? Then `agui build` with no document builds the project.
pub fn in_project() -> bool {
    Path::new("agui.json").is_file()
}

pub fn config() -> Result<Project, String> {
    let text = std::fs::read_to_string("agui.json").map_err(|_| "no agui.json here: run agui init <folder> first, then cd into it".to_string())?;
    let v: serde_json::Value = serde_json::from_str(&text).map_err(|e| format!("agui.json is not valid JSON: {e}"))?;
    let get = |k: &str, d: &str| v.get(k).and_then(|x| x.as_str()).unwrap_or(d).to_string();
    let hosts = v.get("allowHosts").and_then(|h| h.as_array()).map(|a| a.iter().filter_map(|x| x.as_str().map(String::from)).collect()).unwrap_or_default();
    let p = Project { doc: get("document", "ui.json"), registry: get("registry", "registry/manifest.json"), out: get("out", "dist/ui.artifact.json"), hosts };
    // the name goes into the page's script and the server's routes: letters, digits, dot, dash and underscore only
    let name = p.artifact_name();
    if name.is_empty() || !name.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_')) {
        return Err(format!("agui.json: \"out\" must end in a file name made of letters, digits, '.', '-' and '_' (got {name:?})"));
    }
    Ok(p)
}

/// Compiles the project's document with the same rules as `agui check`: its registry, its allowed hosts, AGUI_ALLOW_HOSTS and
/// AGUI_DENY_EXTERNAL. Also returns `id@version` of the registry.
fn compile_project(p: &Project) -> Result<(CompileResult, String), String> {
    let src = std::fs::read_to_string(&p.doc).map_err(|e| format!("cannot read {}: {e}", p.doc))?;
    let loaded = crate::source::load(&p.registry, false)?;
    let label = format!("{}@{}", loaded.manifest.id, loaded.manifest.version);
    let mut args: Vec<String> = vec![];
    for h in &p.hosts {
        args.push("--allow-host".into());
        args.push(h.clone());
    }
    let options = CompileOptions {
        allowed_hosts: crate::allowed_hosts(&args),
        deny_external: std::env::var("AGUI_DENY_EXTERNAL").is_ok_and(|v| v == "1"),
    };
    Ok((compile_with(&src, &InMemory(loaded.manifest), &options), label))
}

/// Prints the diagnostics as `agui check` does and returns the same text, for the page.
fn report(result: &CompileResult) -> String {
    let mut text = String::new();
    for d in &result.diagnostics {
        let h = crate::human(d);
        print!("{h}");
        text.push_str(&h);
    }
    text
}

fn stamp(path: &str) -> Option<SystemTime> {
    std::fs::metadata(path).and_then(|m| m.modified()).ok()
}

/// One build of `agui dev`: the artifact file (readable JSON) when the document compiles. Returns (ok, report for the page, artifact).
fn dev_build(p: &Project) -> (bool, String, Option<String>) {
    let (result, _) = match compile_project(p) {
        Ok(r) => r,
        Err(e) => {
            eprintln!("agui: {e}");
            return (false, e, None);
        }
    };
    let mut text = report(&result);
    let errors = result.diagnostics.iter().filter(|d| d.is_error()).count();
    if errors > 0 {
        eprintln!("\n{errors} error(s). Nothing written.");
        text.push_str(&format!("\n{errors} error(s). Nothing written."));
        return (false, text, None);
    }
    let artifact = result.artifact.expect("artifact exists when there are no errors");
    let json = serde_json::to_string_pretty(&artifact).unwrap();
    if let Err(e) = std::fs::write(&p.out, &json) {
        eprintln!("agui: cannot write {}: {e}", p.out);
    } else {
        eprintln!("ok: {} nodes -> {} ({})", artifact.nodes.len(), p.out, artifact.content_hash);
    }
    (true, text, Some(json))
}

/// `agui dev`: builds now, serves the page on a local port, and builds again every time the document (or a local registry file) is saved.
/// `--once` builds once and stops, with no server.
pub fn dev(args: &[String]) -> Result<ExitCode, String> {
    let p = config()?;
    let _ = std::fs::create_dir_all(p.out_dir());
    if args.iter().any(|a| a == "--once") {
        let (ok, _, _) = dev_build(&p);
        return Ok(if ok { ExitCode::SUCCESS } else { ExitCode::from(1) });
    }
    let port = match crate::flag(args, "--port") {
        Some(v) => Some(v.parse::<u16>().ok().filter(|n| *n > 0).ok_or(format!("--port needs a number from 1 to 65535, not {v:?}"))?),
        None => None,
    };
    let host: std::net::IpAddr = match crate::flag(args, "--host") {
        Some(h) if h == "localhost" => std::net::Ipv4Addr::LOCALHOST.into(),
        Some(h) => h.parse().map_err(|_| format!("--host needs an IP address such as 127.0.0.1 or 0.0.0.0, not {h:?}"))?,
        None => std::net::Ipv4Addr::LOCALHOST.into(),
    };
    let (listener, port) = web::listen(host, port)?;
    let state = Arc::new(Mutex::new(web::Status::default()));
    let rebuild = |state: &Mutex<web::Status>| {
        let (ok, text, artifact) = dev_build(&p);
        let mut st = state.lock().unwrap();
        st.version += 1;
        st.ok = ok;
        st.report = text;
        if artifact.is_some() {
            st.artifact = artifact;
        }
    };
    rebuild(&state);
    web::serve(listener, state.clone(), p.artifact_name());
    let shown = if host.is_unspecified() { "localhost".to_string() } else { web::shown_host(host) };
    crate::banner::print();
    eprintln!("  {}", crate::banner::purple("Dev server"));
    eprintln!("  Local:    http://{shown}:{port}/");
    if host.is_unspecified() {
        match web::lan_ip() {
            Some(ip) => eprintln!("  Network:  http://{ip}:{port}/"),
            None => eprintln!("  Network:  no network address found"),
        }
    } else if host.is_loopback() {
        eprintln!("  Network:  use --host 0.0.0.0 to open it to other devices");
    }
    // a registry that is a local file is watched too: a new component or prop shows at once
    let watched: Vec<String> = [p.doc.clone(), p.registry.clone()].into_iter().filter(|f| !crate::source::is_url(f) && Path::new(f).is_file()).collect();
    eprintln!("\n  watching {}: the page updates on every save (Ctrl-C to stop)\n", watched.join(", "));
    let mut seen: Vec<Option<SystemTime>> = watched.iter().map(|f| stamp(f)).collect();
    loop {
        std::thread::sleep(Duration::from_millis(300));
        let now: Vec<Option<SystemTime>> = watched.iter().map(|f| stamp(f)).collect();
        if now != seen {
            let which: Vec<&str> = watched.iter().zip(now.iter().zip(&seen)).filter(|(_, (a, b))| a != b).map(|(f, _)| f.as_str()).collect();
            seen = now;
            eprintln!("\n-- {} changed", which.join(", "));
            rebuild(&state);
        }
    }
}

/// `agui build` in a project folder: the site in the artifact's folder (dist/ by default), ready for any static host.
pub fn build_site() -> Result<ExitCode, String> {
    let p = config()?;
    let (result, _) = compile_project(&p)?;
    report(&result);
    let errors = result.diagnostics.iter().filter(|d| d.is_error()).count();
    if errors > 0 {
        eprintln!("\n{errors} error(s). Nothing written.");
        return Ok(ExitCode::from(1));
    }
    let mut artifact = result.artifact.expect("artifact exists when there are no errors");
    artifact.strip();
    let text = serde_json::to_string(&artifact).unwrap();
    let dir = p.out_dir();
    let name = p.artifact_name();
    let bytes = web::write_site(&dir, &name, &text)?;
    eprintln!("ok: {} nodes -> {} ({})", artifact.nodes.len(), dir.join(&name).display(), artifact.content_hash);
    eprintln!(
        "ok: built {d}/ ({files} files, {kb} KB): index.html, {name} and agui/ (the runtime).\n    Host the folder on any static server, for example: npx serve {d}",
        d = dir.display(),
        files = web::ASSETS.len() + 2,
        kb = bytes.div_ceil(1024)
    );
    Ok(ExitCode::SUCCESS)
}

/// `agui test`: the document compiles with no errors and no warnings, and the runtime builds its first screen.
pub fn test(_args: &[String]) -> Result<ExitCode, String> {
    let p = config()?;
    let (result, label) = compile_project(&p)?;
    report(&result);
    let errors = result.diagnostics.iter().filter(|d| d.is_error()).count();
    let warnings = result.diagnostics.len() - errors;
    let (mut passed, mut failed) = (0, 0);
    if errors == 0 && warnings == 0 {
        println!("ok   {} compiles against {label}: no errors, no warnings", p.doc);
        passed += 1;
    } else {
        println!("FAIL {} against {label}: {errors} error(s), {warnings} warning(s) (agui test counts warnings as failures too)", p.doc);
        failed += 1;
    }
    match result.artifact {
        Some(artifact) => match run_first_screen(&serde_json::to_string(&artifact).unwrap()) {
            Ok(what) => {
                println!("ok   {} runs: {what}", p.doc);
                passed += 1;
            }
            Err(e) => {
                println!("FAIL {} does not run: {e}", p.doc);
                failed += 1;
            }
        },
        None => println!("skip {} runs: it does not compile, so it was not run", p.doc),
    }
    eprintln!("\n{passed} passed, {failed} failed");
    Ok(if failed == 0 { ExitCode::SUCCESS } else { ExitCode::from(1) })
}

/// Starts the runtime on the artifact as a page would, and builds the first screen. With the Native kit it also renders it to HTML.
fn run_first_screen(artifact: &str) -> Result<String, String> {
    let mut rt = agui_runtime::Runtime::from_json(artifact)?;
    rt.mount_all();
    if rt.take_ops().is_empty() {
        return Err("the runtime built nothing for the first screen".into());
    }
    let v: serde_json::Value = serde_json::from_str(artifact).map_err(|e| e.to_string())?;
    let native = v.pointer("/pins/registry").and_then(|r| r.as_object()).is_some_and(|m| m.contains_key("minimal-ui"));
    if !native {
        return Ok("the runtime built the first screen".into());
    }
    let out = agui_runtime::ssr::render_html(artifact)?;
    let elements = out.html.matches('<').count() - out.html.matches("</").count();
    let mut what = format!("the first screen has {elements} element(s)");
    for (r, u) in &out.pending {
        what.push_str(&format!("; resource '{r}' ({u}) starts loading"));
    }
    Ok(what)
}
