//! `agui init <dir>` writes a small project that compiles at once; `agui dev` checks and builds it again each time the document is saved.

use std::path::Path;
use std::process::ExitCode;
use std::time::{Duration, SystemTime};

const MANIFEST: &str = include_str!("../../../registry/minimal-ui/manifest.json");

const DOC: &str = r#"{
  "specVersion": "1",
  "meta": { "registry": "registry/manifest.json" },
  "state": {
    "count": { "type": "number", "initial": 0 },
    "name": { "type": "string", "initial": "" }
  },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "My first AGUI" },
    "children": [
      { "kind": "component", "name": "Input", "props": { "label": "Your name", "value": { "bind": "state.name" } },
        "on": { "change": [{ "action": "state.set", "target": "name", "value": { "bind": "event.value" } }] } },
      { "kind": "component", "name": "Text",
        "props": { "content": { "fn": "concat", "args": ["Hello ", { "bind": "state.name" }] } },
        "visible": { "fn": "gt", "args": [{ "fn": "length", "args": [{ "bind": "state.name" }] }, 0] } },
      { "kind": "component", "name": "Text", "props": { "content": { "fn": "concat", "args": ["Clicks: ", { "bind": "state.count" }] } } },
      { "kind": "component", "name": "Button", "props": { "label": "Click me" },
        "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc" }] } }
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
`ui.json` is the interface, written in AGUI. `registry/manifest.json` lists the components it may use (the Native kit; swap in another manifest or an https link in `agui.json`).\n\n\
```sh\nagui check ui.json     # validate: errors come back with a path and a fix\nagui dev               # check and build dist/ui.artifact.json every time ui.json is saved\n```\n\n\
Show `dist/ui.artifact.json` in a page with the runtime from the AGUI repository (`packages/web`, see its README), or ask an AI agent to change `ui.json` and run `agui check` after each change.\n";

pub fn init(args: &[String]) -> Result<ExitCode, String> {
    let dir = args.first().filter(|a| !a.starts_with('-')).ok_or("usage: agui init <folder>")?;
    let root = Path::new(dir);
    if root.join("agui.json").exists() || root.join("ui.json").exists() {
        return Err(format!("{dir} already has an agui.json or ui.json: nothing was changed"));
    }
    std::fs::create_dir_all(root.join("registry")).map_err(|e| format!("cannot create {dir}: {e}"))?;
    for (name, text) in [("ui.json", DOC), ("agui.json", CONFIG), ("README.md", README), ("registry/manifest.json", MANIFEST)] {
        std::fs::write(root.join(name), text).map_err(|e| format!("cannot write {name}: {e}"))?;
    }
    eprintln!("ok: created {dir}/ (ui.json, agui.json, registry/manifest.json, README.md)\nnext: cd {dir} && agui dev");
    Ok(ExitCode::SUCCESS)
}

fn config() -> Result<(String, String, String, Vec<String>), String> {
    let text = std::fs::read_to_string("agui.json").map_err(|_| "no agui.json here: run agui init <folder> first, then cd into it".to_string())?;
    let v: serde_json::Value = serde_json::from_str(&text).map_err(|e| format!("agui.json is not valid JSON: {e}"))?;
    let get = |k: &str, d: &str| v.get(k).and_then(|x| x.as_str()).unwrap_or(d).to_string();
    let hosts = v.get("allowHosts").and_then(|h| h.as_array()).map(|a| a.iter().filter_map(|x| x.as_str().map(String::from)).collect()).unwrap_or_default();
    Ok((get("document", "ui.json"), get("registry", "registry/manifest.json"), get("out", "dist/ui.artifact.json"), hosts))
}

fn stamp(path: &str) -> Option<SystemTime> {
    std::fs::metadata(path).and_then(|m| m.modified()).ok()
}

/// Build once and print the outcome; the loop in `dev` calls it again after each save. `once` is for tests.
pub fn dev(args: &[String]) -> Result<ExitCode, String> {
    let (doc, registry, out, hosts) = config()?;
    if let Some(dir) = Path::new(&out).parent() {
        let _ = std::fs::create_dir_all(dir);
    }
    let once = args.iter().any(|a| a == "--once");
    let build = || -> bool {
        let mut a: Vec<String> = vec!["build".into(), doc.clone(), "--registry".into(), registry.clone(), "-o".into(), out.clone(), "--pretty".into()];
        for h in &hosts {
            a.push("--allow-host".into());
            a.push(h.clone());
        }
        matches!(crate::run(&a), Ok(c) if c == ExitCode::SUCCESS)
    };
    let ok = build();
    if once {
        return Ok(if ok { ExitCode::SUCCESS } else { ExitCode::from(1) });
    }
    eprintln!("watching {doc} (Ctrl-C to stop)");
    let mut seen = stamp(&doc);
    loop {
        std::thread::sleep(Duration::from_millis(300));
        let now = stamp(&doc);
        if now != seen {
            seen = now;
            eprintln!("\n-- {doc} changed");
            build();
        }
    }
}
