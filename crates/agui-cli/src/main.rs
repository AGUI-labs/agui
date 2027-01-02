use agui_compiler::{compile, compile_with, CompileOptions};
use agui_registry::InMemory;
use agui_types::Diagnostic;
mod banner;
mod ai;
mod baked;
mod data;
mod describe;
mod edit;
mod jsonedit;
mod look;
mod markdown;
mod preload;
mod tailwind;
mod theme;
mod update;
mod mcp;
mod pages;
mod prompt;
mod scaffold;
mod search;
mod source;
mod text;
mod web;
use std::process::ExitCode;

const USAGE: &str = "agui - compile and validate JSON UI specs

USAGE:
  agui check <doc.json | -> [--registry <manifest.json | https://link>] [--offline] [--allow-host <host>]... [--deny-external] [--json]
  agui registry check <manifest.json | https://link> [--examples <file.json>] [--offline] [--json]
  agui build <doc.json | -> [--registry <manifest.json | https://link>] [--offline] [--allow-host <host>]... [--strip] [--pretty] -o <artifact.json>
  agui check --dir <folder> [same flags]            every *.json in the folder
  agui build --dir <folder> --out <folder> [same flags]   writes <name>.artifact.json for each

--registry   a file path or a direct link to a manifest. Add #sha256=<hex> to a link to pin it.
             Without --registry, the document's meta.registry is used.
--offline    use the cached copy of a linked registry, never the network.
--deny-external   no address on another server at all (also AGUI_DENY_EXTERNAL=1): only relative links, #anchors, mailto: and tel:.
--allow-host a server the document may talk to (resources, nav.go, links, pictures). Repeat it, or use *.example.com for subdomains.
             Also read from AGUI_ALLOW_HOSTS (comma separated). Without any, every https host is allowed (UI4006 otherwise).

mcp     AGUI as an MCP server on stdio (tools agui_language, agui_components, agui_component, agui_read, agui_edit,
        agui_dsl, agui_check), for Claude Code, Codex, Cursor, Gemini CLI and other MCP clients. It uses the registry of the nearest agui.json;
        `agui init` writes the config that starts it.
dsl     agui dsl <page.txt | page.json | -> [-o src/pages/<name>.json]: TextDSL is a short text form of a page, for AI agents.
        Text becomes JSON (with -o the page's file in the project, once it compiles); JSON becomes text.
check   validate only; prints diagnostics (human readable, or JSON with --json)
        '-' as the path reads the document from stdin (for agents and scripts that hold the text, not a file).
--json  one JSON object on stdout: {ok, errors, warnings, specVersion, registry: {id, version, hash}, diagnostics: [...]}
--dir   do the command for every *.json file in a folder (sorted by name), with the same flags. Prints ok <name> or the
        errors per file and exits 1 if any file failed; the rest are still checked. build --dir needs --out <folder>.
build   validate and write the compiled artifact (compact JSON; --pretty for reading; --strip drops the source map and
        generated keys: use it for what ships to a runtime)
registry check   is this manifest something agents can rely on? Errors: wrong types, bad defaults, enums that don't match,
        children rules naming unknown components. Warnings: missing descriptions. With --examples <file> (a list of
        {name, doc} or {name, code}, like vendor/solidui/gallery.json) every example must compile and every component must be
        used by at least one example.
In a project folder (made by agui init, with an agui.json):
init    agui init [folder] [--template basic|base|tailwind|landing|server] [--yes]: a starter site that compiles at once. In a
        terminal it asks for the name and the template; --yes (or no terminal) takes basic. Templates: basic (pages, state,
        API, styles), base (the least), tailwind (a home page in Tailwind classes; any Tailwind class works in every template, no npm), landing (a product page), server (basic with the
        data API: data/users.json at /api/users, saved by agui, no Node)
dev     agui dev [--port <n>] [--host <address>]: build the document, serve the page at http://localhost:4400 (the next free port
        if that one is taken) and build and update the page again every time the document is saved. Errors show in the terminal
        and over the page. --port: this port or stop. --host 0.0.0.0: also open it to other devices on the network.
        --once: build once, no server. The page has the developer tools, and Edit: change the page on the screen (written
        to src/, checked by the compiler first).
build   agui build (no document path): dist/ with index.html, the artifact and the runtime, ready for any static host
start   agui start [--port <n>] [--host <address>] [--edit]: serves the built site (dist/) and the data API, to run the app
        for real with nothing else installed. Port: --port, else the PORT variable (then on every address), else 4400.
        --edit: people who know the password in AGUI_EDIT_PASSWORD log in at /__agui/login and change the site on its pages
        (written to src/, the site is built again after each change).
data    data/<name>.json (a list of objects with an id) is an API at /api/<name> in agui dev and agui start: GET the list,
        GET /api/<name>/<id>, POST adds (the id is given), PUT replaces, PATCH changes fields, DELETE removes; saved in the file.
test    agui test: the document must compile with no errors and no warnings, and the runtime must build its first screen.
        Exit code 1 if not (for CI).
update  agui update [--check]: the newest agui in place of this one: the ready binary of the latest release, or, when there is
        none for this computer, the newest code built with cargo. --check only says whether there is a newer one.
ssr     agui ssr <artifact.json | -> [-o <out.html>] [--json]
        Runs a built artifact once and writes the first screen as HTML (Native kit, registry minimal-ui). The browser then
        mounts the same artifact over it (mount(..., {replace: true})). Nothing is fetched: a resource that starts on mount
        shows its loading state and is listed on stderr (or in --json under \"pending\").
Exit code is 1 when there are errors.";

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match run(&args) {
        Ok(code) => code,
        Err(msg) => {
            // what is wrong in the project's own files, or with a server they name, is the whole message: the commands' help would bury it
            if msg.starts_with("agui.json") || msg.contains(".json: ") || msg.contains(".md: ") || msg.contains(".md line ") || msg.contains(" both make the page ") || msg.starts_with("resource '") {
                eprintln!("agui: {msg}");
            } else {
                eprintln!("agui: {msg}\n\n{USAGE}");
            }
            ExitCode::from(2)
        }
    }
}

pub(crate) fn flag(args: &[String], name: &str) -> Option<String> {
    args.iter().position(|a| a == name).and_then(|i| args.get(i + 1).cloned())
}

pub(crate) fn deny_external(args: &[String]) -> bool {
    // a safety switch: "true" and "yes" mean on too, only an empty value, 0 and false are off
    args.iter().any(|a| a == "--deny-external") || std::env::var("AGUI_DENY_EXTERNAL").is_ok_and(|v| !matches!(v.trim().to_ascii_lowercase().as_str(), "" | "0" | "false" | "no"))
}

/// Hosts the document may talk to: every `--allow-host <h>`, plus AGUI_ALLOW_HOSTS (comma separated).
pub(crate) fn allowed_hosts(args: &[String]) -> Vec<String> {
    // --allow-host x and --allow-host=x; with nothing after it the entry is empty, which allows no host (never "any host")
    let mut hosts: Vec<String> = args.iter().enumerate().filter_map(|(i, a)| match a.strip_prefix("--allow-host")? {
        "" => Some(args.get(i + 1).filter(|h| !h.starts_with("--")).cloned().unwrap_or_default()),
        rest => rest.strip_prefix('=').map(String::from),
    }).collect();
    if let Ok(env) = std::env::var("AGUI_ALLOW_HOSTS") {
        hosts.extend(env.split(',').map(|h| h.trim().to_string()).filter(|h| !h.is_empty()));
    }
    hosts
}

/// `agui` alone: the banner and the commands you need first.
const START: &str = "  Start here:
    agui init my-app     make a project with a first screen
    cd my-app
    agui dev             open it at http://localhost:4400; it updates on every save

  Other commands: agui check, agui test, agui build, agui start, agui ssr, agui registry check, agui mcp
  Newest version: agui update
  Every command and option: agui --help";

pub(crate) fn run(args: &[String]) -> Result<ExitCode, String> {
    let Some(cmd) = args.first().map(|s| s.as_str()) else {
        banner::print();
        eprintln!("{START}\n");
        return Ok(ExitCode::SUCCESS);
    };
    if matches!(cmd, "--help" | "-h" | "help") {
        banner::print();
        println!("{USAGE}");
        return Ok(ExitCode::SUCCESS);
    }
    if matches!(cmd, "--version" | "-V" | "version") {
        println!("agui {} (pre-alpha)", env!("CARGO_PKG_VERSION"));
        return Ok(ExitCode::SUCCESS);
    }
    if cmd == "registry" {
        return registry_check(&args[1..]);
    }
    if cmd == "core" {
        println!("{}", serde_json::to_string_pretty(&agui_compiler::core_components()).map_err(|e| e.to_string())?);
        return Ok(ExitCode::SUCCESS);
    }
    if cmd == "ssr" {
        return ssr(&args[1..]);
    }
    if cmd == "mcp" {
        return mcp::serve(&args[1..]);
    }
    if cmd == "dsl" {
        return mcp::dsl_command(&args[1..]);
    }
    if cmd == "init" {
        return scaffold::init(&args[1..]);
    }
    if cmd == "dev" {
        return scaffold::dev(&args[1..]);
    }
    if cmd == "start" {
        return scaffold::start(&args[1..]);
    }
    if cmd == "update" {
        // (what went wrong, without the list of every command after it)
        return Ok(update::run(&args[1..]).unwrap_or_else(|e| {
            eprintln!("agui update: {e}");
            ExitCode::FAILURE
        }));
    }
    if cmd == "test" {
        return scaffold::test(&args[1..]);
    }
    // `agui build` with no document in a project folder builds the project's site
    if cmd == "build" && flag(args, "--dir").is_none() && args.get(1).is_none_or(|a| a.starts_with('-') && a != "-") && scaffold::in_project() {
        return scaffold::build_site();
    }
    if cmd != "check" && cmd != "build" {
        return Err(format!("unknown command '{cmd}'"));
    }
    if let Some(dir) = flag(args, "--dir") {
        return run_dir(cmd, &dir, args);
    }
    let doc_path = args.get(1).filter(|a| a.as_str() == "-" || !a.starts_with('-')).ok_or("missing document path")?;
    let original = if doc_path == "-" {
        let mut s = String::new();
        std::io::Read::read_to_string(&mut std::io::stdin(), &mut s).map_err(|e| format!("cannot read stdin: {e}"))?;
        s
    } else {
        std::fs::read_to_string(doc_path).map_err(|e| format!("cannot read {doc_path}: {e}"))?
    };
    // a Markdown page of a site (src/pages/about.md): the page it makes; what is wrong in its front matter is the one error
    let in_pages = |dir: &std::path::Path| std::path::Path::new(doc_path).canonicalize().ok().zip(pages::dir(dir).canonicalize().ok()).is_some_and(|(f, d)| f.starts_with(d));
    let mut md_error = None;
    let original = match pages::project_of(std::path::Path::new(doc_path)).filter(|d| doc_path.ends_with(".md") && in_pages(d)) {
        Some(dir) => markdown::page_with(&dir, std::path::Path::new(doc_path), flag(args, "--registry").as_deref()).unwrap_or_else(|e| {
            md_error = Some(e);
            serde_json::json!({"specVersion": "1", "root": {"kind": "text", "value": ""}})
        }).to_string(),
        None => original,
    };
    // a page of a site (a project with src/pages/): checked with the layout and the shared components, state and APIs, and its links against the routes
    let site = pages::project_of(std::path::Path::new(if doc_path == "-" { "." } else { doc_path }));
    // a page made for each item of a list: where the item's Markdown goes is empty here
    let original = if pages::is_made(&std::env::var("AGUI_NEW_PAGE").unwrap_or_else(|_| doc_path.to_string())) { pages::without_body(&original) } else { original };
    let merged = site.as_ref().map(|dir| pages::with_shared(dir, &original));
    let src = merged.as_ref().map(|m| m.text.clone()).unwrap_or_else(|| original.clone());
    let reg_src = match flag(args, "--registry") {
        Some(r) => r,
        None => serde_json::from_str::<serde_json::Value>(&src)
            .ok()
            .and_then(|d| d.pointer("/meta/registry").and_then(|r| r.as_str()).map(String::from))
            .or_else(|| site.as_ref().and_then(|dir| pages::registry_of(dir)))
            .ok_or("no registry: pass --registry <path or link>, or set meta.registry in the document")?,
    };
    let mut loaded = source::load(&reg_src, args.iter().any(|a| a == "--offline"))?;
    // the project, also one with a single screen: its classes, its theme and its hosts, as agui build has them
    let home = site.clone().or_else(|| pages::root_of(std::path::Path::new(if doc_path == "-" { "." } else { doc_path })));
    if let Some(dir) = &home {
        pages::add_style_classes(dir, &mut loaded.manifest, &src);
        theme::check(dir)?;
        pages::site_url(dir)?;
        pages::check_allow_hosts(dir)?;
        pages::scripts(dir)?;
    }
    if source::is_url(&reg_src) && !loaded.pinned {
        eprintln!("note: registry link is not pinned; add #sha256={} to pin it", loaded.manifest.hash);
    }
    if loaded.from_cache {
        eprintln!("note: using cached copy of {}", loaded.origin);
    }
    let reg_info = serde_json::json!({ "id": loaded.manifest.id, "version": loaded.manifest.version, "hash": loaded.manifest.hash });
    // the project's own list too, as agui build has it
    let mut hosts = allowed_hosts(args);
    if let Some(dir) = &home {
        hosts.extend(pages::config(dir).get("allowHosts").and_then(|h| h.as_array()).into_iter().flatten().filter_map(|h| h.as_str().map(String::from)));
    }
    let options = CompileOptions {
        allowed_hosts: hosts,
        deny_external: deny_external(args),
    };
    let mut result = compile_with(&src, &InMemory(loaded.manifest), &options);
    let is_md_error = md_error.is_some();
    if let Some(e) = md_error {
        result.diagnostics = vec![agui_types::Diagnostic::error("UI1001", e, "")];
        result.artifact = None;
    }
    if let Some(m) = &merged {
        m.explain(&mut result.diagnostics);
    }
    if let Some(dir) = &site {
        let found = if pages::json_files(&pages::dir(dir)).is_empty() { Ok(vec![]) } else { pages::discover(dir) };
        // a page agui_dsl is about to make may link to itself
        match found {
            Ok(all) => {
                let routes: Vec<String> = all.into_iter().map(|p| p.route).chain(std::env::var("AGUI_NEW_PAGE").ok()).collect();
                result.diagnostics.extend(pages::check_links(&original, &routes, &pages::dir_name(dir)));
            }
            // which pages there are is not known (a list's server is down), so no link can be called wrong
            // (a Markdown page whose front matter is wrong has that one error)
            Err(_) if is_md_error => {}
            Err(e) => result.diagnostics.push(agui_types::Diagnostic::warning("UI4010", format!("The links of this page were not checked, and agui build will stop: {e}"), "")),
        }
        pages::check_made(&std::env::var("AGUI_NEW_PAGE").unwrap_or_else(|_| doc_path.to_string()), &original, &mut result.diagnostics);
    }
    if let Some(dir) = &home {
        result.diagnostics.extend(pages::check_head(dir, &original));
        if result.diagnostics.iter().any(|d| d.is_error()) {
            result.artifact = None;
        }
    }

    let json_out = args.iter().any(|a| a == "--json");
    if json_out {
        println!("{}", serde_json::to_string_pretty(&result.report(reg_info, false, false)).unwrap());
    } else {
        for d in &result.diagnostics {
            print_human(d);
        }
    }
    let errors = result.diagnostics.iter().filter(|d| d.is_error()).count();
    if errors > 0 {
        if !json_out {
            eprintln!("\n{errors} error(s). Nothing written.");
        }
        return Ok(ExitCode::from(1));
    }
    if cmd == "build" {
        let out = flag(args, "-o").ok_or("missing -o <artifact.json>")?;
        let mut artifact = result.artifact.expect("artifact exists when there are no errors");
        if args.iter().any(|a| a == "--strip") {
            artifact.strip();
        }
        let text = if args.iter().any(|a| a == "--pretty") { serde_json::to_string_pretty(&artifact) } else { serde_json::to_string(&artifact) };
        std::fs::write(&out, text.unwrap()).map_err(|e| format!("cannot write {out}: {e}"))?;
        eprintln!("ok: {} nodes -> {out} ({})", artifact.nodes.len(), artifact.content_hash);
    } else if !json_out {
        eprintln!("ok: no errors ({} warning(s))", result.diagnostics.len());
    }
    Ok(ExitCode::SUCCESS)
}

fn print_human(d: &Diagnostic) {
    print!("{}", human(d));
}

/// A diagnostic as the terminal shows it: the code and message, where, and the hint.
pub(crate) fn human(d: &Diagnostic) -> String {
    let mut s = format!("{}[{}]: {}\n", if d.is_error() { "error" } else { "warning" }, d.code, d.message);
    s.push_str(&format!("  --> {}\n", if d.pointer.is_empty() { "(document)" } else { &d.pointer }));
    if let Some(h) = &d.hint {
        if let Some(x) = h.get("didYouMean") {
            s.push_str(&format!("  = did you mean {x}?\n"));
        }
        if let Some(a) = h.get("allowed").or_else(|| h.get("available")) {
            s.push_str(&format!("  = allowed: {a}\n"));
        }
        // some codes carry their fix as an example of JSON (tools read it); only the host policy's is a sentence for a person
        if let Some(f) = h.get("fix").and_then(|f| f.as_str()).filter(|_| d.code == "UI4006") {
            s.push_str(&format!("  = fix: {f}\n"));
        }
    }
    s
}

/// Every component name used in a document tree.
fn used_components(v: &serde_json::Value, out: &mut std::collections::BTreeSet<String>) {
    match v {
        serde_json::Value::Object(m) => {
            if m.get("kind").and_then(|k| k.as_str()) == Some("component") {
                if let Some(n) = m.get("name").and_then(|n| n.as_str()) {
                    out.insert(n.to_string());
                }
            }
            m.values().for_each(|x| used_components(x, out));
        }
        serde_json::Value::Array(a) => a.iter().for_each(|x| used_components(x, out)),
        _ => {}
    }
}

/// A sample value of a prop's type: the first enum value, else the default, else a plain value.
fn sample(s: &agui_registry::PropSchema) -> serde_json::Value {
    use serde_json::json;
    if let Some(v) = s.choices.as_ref().and_then(|c| c.first()) {
        return v.clone();
    }
    if let Some(d) = &s.default {
        return d.clone();
    }
    match s.ty.as_deref() {
        Some("number") => json!(1),
        Some("boolean") => json!(false),
        Some("array") => match s.items.as_ref() {
            Some(serde_json::Value::String(t)) if t == "number" => json!([1]),
            Some(serde_json::Value::String(t)) if t == "boolean" => json!([true]),
            Some(serde_json::Value::String(_)) => json!(["x"]),
            Some(o) if o.get("fields").is_some() => {
                let f = o["fields"].as_object().cloned().unwrap_or_default();
                json!([f.iter().map(|(k, v)| (k.clone(), v.get("enum").and_then(|e| e.get(0)).cloned().unwrap_or(json!("x")))).collect::<serde_json::Map<_, _>>()])
            }
            _ => json!([]),
        },
        _ => json!("x"),
    }
}

/// Every composite is used once, with every prop set, a child for its slot and a handler on each event, and compiled: a template that names
/// a prop its inner component does not have, or passes a wrong value, is found here and not by the first author who uses it.
fn composite_probe(m: &agui_registry::Manifest) -> Vec<(bool, String, String)> {
    use serde_json::json;
    let mut out = vec![];
    let reg = InMemory(m.clone());
    for (name, c) in &m.components {
        if c.template.is_none() {
            continue;
        }
        let props: serde_json::Map<String, serde_json::Value> = c.props.iter().map(|(k, v)| (k.clone(), sample(v))).collect();
        let on: serde_json::Map<String, serde_json::Value> = c.events.keys().map(|e| (e.clone(), json!([{"action": "state.set", "target": "s", "value": "x"}]))).collect();
        let mut inst = json!({"kind": "component", "name": name, "props": props});
        if !on.is_empty() {
            inst["on"] = json!(on);
        }
        if !matches!(&c.children.allow, agui_registry::Allow::Kind(k) if k == "none") {
            inst["children"] = json!([{"kind": "text", "value": "x"}]);
        }
        let doc = json!({"specVersion": "1", "state": {"s": {"type": "string", "initial": ""}}, "root": inst}).to_string();
        for d in compile(&doc, &reg).diagnostics.into_iter().filter(|d| d.is_error()) {
            out.push((true, format!("components.{name}.template"), format!("used once it does not compile: {}: {} (at {})", d.code, d.message, d.pointer)));
        }
    }
    out
}

fn registry_check(args: &[String]) -> Result<ExitCode, String> {
    if args.first().map(|s| s.as_str()) != Some("check") {
        return Err("usage: agui registry check <manifest> [--examples <file>]".into());
    }
    let reg_src = args.get(1).filter(|a| !a.starts_with('-')).ok_or("missing manifest path or link")?;
    let loaded = source::load(reg_src, args.iter().any(|a| a == "--offline"))?;
    let json_out = args.iter().any(|a| a == "--json");
    let mut findings: Vec<(bool, String, String)> =
        agui_registry::lint::lint(&loaded.manifest).into_iter().map(|f| (f.error, f.at, f.message)).collect();
    findings.extend(composite_probe(&loaded.manifest));
    let mut checked = 0;
    if let Some(path) = flag(args, "--examples") {
        let text = std::fs::read_to_string(&path).map_err(|e| format!("cannot read {path}: {e}"))?;
        let v: serde_json::Value = serde_json::from_str(&text).map_err(|e| format!("{path} is not JSON: {e}"))?;
        let items = v.get("items").unwrap_or(&v).as_array().ok_or("examples must be a list (or {items: [...]})")?.clone();
        let mut used = std::collections::BTreeSet::new();
        let reg = InMemory(loaded.manifest.clone());
        for (i, it) in items.iter().enumerate() {
            let name = it.get("name").and_then(|n| n.as_str()).map(String::from).unwrap_or_else(|| format!("#{i}"));
            let doc = match (it.get("doc"), it.get("code").and_then(|c| c.as_str())) {
                (Some(d), _) => d.to_string(),
                (None, Some(c)) => c.to_string(),
                _ => {
                    findings.push((true, format!("examples.{name}"), "has neither 'doc' nor 'code'".into()));
                    continue;
                }
            };
            checked += 1;
            if let Ok(parsed) = serde_json::from_str::<serde_json::Value>(&doc) {
                used_components(&parsed, &mut used);
            }
            for d in compile(&doc, &reg).diagnostics {
                findings.push((d.is_error(), format!("examples.{name}{}", d.pointer), format!("{}: {}", d.code, d.message)));
            }
        }
        for c in loaded.manifest.components.keys() {
            if !used.contains(c) {
                findings.push((true, format!("components.{c}"), "no example uses this component".into()));
            }
        }
    }
    let errors = findings.iter().filter(|f| f.0).count();
    if json_out {
        let list: Vec<_> = findings.iter().map(|f| serde_json::json!({"severity": if f.0 {"error"} else {"warning"}, "at": f.1, "message": f.2})).collect();
        let report = serde_json::json!({
            "ok": errors == 0, "errors": errors, "warnings": findings.len() - errors, "examplesChecked": checked,
            "registry": {"id": loaded.manifest.id, "version": loaded.manifest.version, "hash": loaded.manifest.hash, "components": loaded.manifest.components.len()},
            "findings": list,
        });
        println!("{}", serde_json::to_string_pretty(&report).unwrap());
    } else {
        for (is_err, at, msg) in &findings {
            println!("{}: {at}: {msg}", if *is_err { "error" } else { "warning" });
        }
        eprintln!(
            "{}@{}: {} component(s), {} example(s) checked, {errors} error(s), {} warning(s)",
            loaded.manifest.id, loaded.manifest.version, loaded.manifest.components.len(), checked, findings.len() - errors
        );
    }
    Ok(if errors == 0 { ExitCode::SUCCESS } else { ExitCode::from(1) })
}

fn ssr(args: &[String]) -> Result<ExitCode, String> {
    let path = args.first().filter(|a| a.as_str() == "-" || !a.starts_with('-')).ok_or("usage: agui ssr <artifact.json | -> [-o out.html] [--json]")?;
    let src = if path == "-" {
        let mut s = String::new();
        std::io::Read::read_to_string(&mut std::io::stdin(), &mut s).map_err(|e| format!("cannot read stdin: {e}"))?;
        s
    } else {
        std::fs::read_to_string(path).map_err(|e| format!("cannot read {path}: {e}"))?
    };
    let out = agui_runtime::ssr::render_words(&src)?;
    if args.iter().any(|a| a == "--json") {
        let pending: Vec<_> = out.pending.iter().map(|(r, u)| serde_json::json!({"resource": r, "url": u})).collect();
        println!("{}", serde_json::to_string_pretty(&serde_json::json!({"html": out.html, "pending": pending})).unwrap());
    } else if let Some(o) = flag(args, "-o") {
        std::fs::write(&o, &out.html).map_err(|e| format!("cannot write {o}: {e}"))?;
        eprintln!("ok: {} bytes of HTML -> {o}", out.html.len());
    } else {
        println!("{}", out.html);
    }
    for (r, u) in &out.pending {
        eprintln!("note: resource '{r}' ({u}) is not fetched on the server; its loading state is in the HTML");
    }
    Ok(ExitCode::SUCCESS)
}

/// `--dir`: the same command for every document in a folder. Reuses the single-file path so the output and rules are identical.
fn run_dir(cmd: &str, dir: &str, args: &[String]) -> Result<ExitCode, String> {
    let out = flag(args, "--out");
    if cmd == "build" && out.is_none() {
        return Err("build --dir needs --out <folder> for the artifacts".into());
    }
    let mut files: Vec<std::path::PathBuf> = std::fs::read_dir(dir)
        .map_err(|e| format!("cannot read folder {dir}: {e}"))?
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "json") && !p.file_name().is_some_and(|n| n.to_string_lossy().ends_with(".artifact.json")))
        .collect();
    files.sort();
    if files.is_empty() {
        return Err(format!("no .json documents in {dir}"));
    }
    if let Some(o) = &out {
        std::fs::create_dir_all(o).map_err(|e| format!("cannot create {o}: {e}"))?;
    }
    // everything except --dir/--out and their values is passed on as it is (registry, hosts, --strip, ...)
    let mut rest: Vec<String> = vec![];
    let mut skip = false;
    for a in args {
        if skip { skip = false; continue; }
        if a == "--dir" || a == "--out" { skip = true; continue; }
        if a == cmd { continue; }
        rest.push(a.clone());
    }
    let mut failed = 0;
    for f in &files {
        let name = f.file_stem().unwrap().to_string_lossy().to_string();
        let mut a = vec![cmd.to_string(), f.to_string_lossy().to_string()];
        a.extend(rest.clone());
        if let Some(o) = &out {
            a.push("-o".into());
            a.push(std::path::Path::new(o).join(format!("{name}.artifact.json")).to_string_lossy().to_string());
        }
        println!("== {name}");
        match run(&a) {
            Ok(code) if code == ExitCode::SUCCESS => println!("ok  {name}"),
            Ok(_) => { failed += 1; println!("FAIL {name}"); }
            Err(e) => { failed += 1; println!("FAIL {name}: {e}"); }
        }
    }
    eprintln!("{} document(s), {failed} failed", files.len());
    Ok(if failed == 0 { ExitCode::SUCCESS } else { ExitCode::from(1) })
}
