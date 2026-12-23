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

// The starter site, from crates/agui-cli/starter (real files, so they are easy to read and change): src/pages/ (a layout with a
// top bar and a footer, and four pages that show state, API calls and styles), src/components/, src/state/ and src/api/ (what
// the pages share), src/styles.css (the project's own CSS) and public/ (served as it is). Keep the Button at /root/children/0/children/3 in index.json: the getting-started guide changes it
// to "Buton" to show an error.
const STARTER: [(&str, &str); 10] = [
    ("agui.json", include_str!("../starter/agui.json")),
    ("src/styles.css", include_str!("../starter/src/styles.css")),
    ("src/components/page-header.json", include_str!("../starter/src/components/page-header.json")),
    ("src/state/todos.json", include_str!("../starter/src/state/todos.json")),
    ("src/api/users.json", include_str!("../starter/src/api/users.json")),
    ("src/pages/layout.json", include_str!("../starter/src/pages/layout.json")),
    ("src/pages/index.json", include_str!("../starter/src/pages/index.json")),
    ("src/pages/todos.json", include_str!("../starter/src/pages/todos.json")),
    ("src/pages/users.json", include_str!("../starter/src/pages/users.json")),
    ("src/pages/about.json", include_str!("../starter/src/pages/about.json")),
];
const LOGO: &[u8] = include_bytes!("../../../docs/assets/agui-logo.png");

const README: &str = "# My AGUI project\n\n\
A site written in AGUI: JSON that the AGUI compiler checks and solidUI draws.\n\n\
```\n\
agui.json                  settings: the registry, the folders, the servers the pages may call (allowHosts)\n\
registry/manifest.json     the components the pages may use (solidUI's design system)\n\
public/                    files served as they are: public/logo.png is /logo.png\n\
src/\n\
  components/page-header.json   components every page may use (PageHeader)\n\
  state/todos.json         global state: kept while the person moves between pages\n\
  api/users.json           the users server: GET the list, POST a new user\n\
  styles.css               your CSS, on every page; its classes may be used in the pages\n\
  pages/\n\
    layout.json            the frame around every page: top bar and footer (a component named Layout)\n\
    index.json             /        a counter, the number of todos, and cards styled from styles.css\n\
    todos.json             /todos   state: the todo list, add, tick, remove\n\
    users.json             /users   API calls: the users from src/api/users.json, a form to add one\n\
    about.json             /about\n\
```\n\n\
Every file in `src/pages/` is a page and its path is its address (`src/pages/docs/start.json` is `/docs/start`). Link pages with `href: \"/about\"` or the action `nav.go`.\n\n\
```sh\n\
agui dev       # a local server: open http://localhost:4400, the page updates every time a file is saved\n\
agui test      # every page must compile with no errors and no warnings and run, every link must reach a page (exit code 1 if not)\n\
agui build     # dist/: an index.html per page, public/, styles.css, the pages and the runtime, ready for any static host\n\
agui check src/pages/users.json   # check one page: errors come back with a path and a fix\n\
```\n\n\
## Components, state, API calls and styles\n\n\
- **Components**: a file in `src/components/` defines components under `components` (props and a template). Every page may use them by name, like `PageHeader`. Change one there and every page changes.\n\
- **State**: a page declares its own `state` (numbers, text, lists) and changes it with actions (`state.set`, `list.append`, ...); it starts again when the page opens. A state in `src/state/` is global: any page may use it without declaring it, and its value stays while the person moves between pages. See `src/state/todos.json`, used by `/todos` and `/`.\n\
- **API calls**: a file in `src/api/` holds a server's `resources` (GET into state, with loading and error states), `mutations` (POST, PUT, PATCH, DELETE when a button says so) and the state they fill. A page that uses one of them gets the whole file; the page itself only shows it. See `src/api/users.json` and `src/pages/users.json`. Every server must be in `allowHosts` in `agui.json`.\n\
- **Styles**: solidUI's components have their own look; Box props set space, color and size. For more, put CSS in `src/styles.css` and use its classes on an element: `{ \"kind\": \"element\", \"tag\": \"div\", \"props\": { \"class\": \"panel\" } }`. About 430 Tailwind classes (`flex`, `gap-4`, `p-6`, `rounded-xl`, ...) come with solidUI. For all of Tailwind, see the top of `src/styles.css`.\n\n\
`agui dev --port 8080` picks the port; `agui dev --host 0.0.0.0` opens it to other devices on your network.\n\n\
## With an AI agent\n\n\
The AGUI skill is already here, in `.claude/skills/agui/`: Claude Code finds it by itself. `AGENTS.md` tells Codex, Cursor, Copilot and other agents how this project is laid out, to read the skill and to check every change; `CLAUDE.md` and `GEMINI.md` bring the same notes to Claude Code and Gemini CLI, `.claude/settings.json` lets Claude Code run `agui check`, `agui test` and `agui build` without asking, and `.mcp.json`, `.cursor/mcp.json` and `.gemini/settings.json` start the AGUI MCP server (`agui mcp`). Open this folder in your agent and ask, for example, *\"Add a pricing page and link it from the top bar\"*.\n";

// The AGUI skill, so the AI agent working in the project knows the language from the first prompt. Taken from skills/agui
// in this repository when agui is built, so it always matches this version of the compiler. Claude Code finds it in
// .claude/skills; AGENTS.md (read by Codex, Cursor, Gemini CLI, Copilot and others) points every other agent to it.
const SKILL: [(&str, &str); 3] = [
    (".claude/skills/agui/SKILL.md", include_str!("../../../skills/agui/SKILL.md")),
    (".claude/skills/agui/LAYOUT.md", include_str!("../../../skills/agui/LAYOUT.md")),
    (".claude/skills/agui/IMAGES.md", include_str!("../../../skills/agui/IMAGES.md")),
];

const AGENTS: &str = "# AGUI project: notes for AI agents

This site is written in AGUI: a JSON UI language that a compiler checks. It is not HTML, JSX or JavaScript.

## Where things are

- `src/pages/` the pages. `src/pages/layout.json` is the frame around every page (not a page).
- `src/components/` components every page may use (each file: `{ \"components\": { \"Name\": { \"props\": ..., \"template\": ... } } }`).
- `src/state/` global state (each file: `{ \"state\": { ... } }`): any page may use it, and its value is kept between pages.
- `src/api/` one file per server: `state`, `resources` and `mutations`. A page that uses any of them gets the whole file.
- `src/styles.css` the project's CSS, loaded on every page after the components' CSS.
- `public/` files served as they are: `public/logo.png` is `/logo.png` (use it as an image `src`).
- `agui.json` the registry, the folders, and `allowHosts` (the servers pages may call).
- `registry/manifest.json` the components and props you may use.

## Pages, links and the layout

- Every file in `src/pages/` is a page, and its path is its address: `src/pages/index.json` is `/`, `src/pages/about.json` is `/about`, `src/pages/docs/index.json` is `/docs`, `src/pages/docs/start.json` is `/docs/start`. File and folder names: lower-case letters, digits and `-`.
- A new page = a new file in `src/pages/`. Then link to it from the top bar in `src/pages/layout.json` (the Navbar's `links`, and the Footer's `columns`) if it belongs there.
- `src/pages/layout.json` defines a component named `Layout` under `components`, with `{\"kind\": \"slot\"}` where the page goes (inside a Box with `grow`, so the footer stays at the bottom). Its `components` and `state` are added to every page, so a page wraps its content in it: `\"root\": { \"kind\": \"component\", \"name\": \"Layout\", \"children\": [ ...the page... ] }`. Change the top bar or the footer once, in the layout, never copy it into pages.
- Link to a page with its address: `href: \"/about\"` where a component takes it (Navbar `links`, Footer `columns`, Breadcrumb `items`, and props like `actionHref`, `primaryHref`, `buttonHref`, `ctaHref`), or, from a Button or anything with an event, the action `{ \"action\": \"nav.go\", \"to\": \"/about\" }`. `/about#team` opens a part of a page. Pages change without a reload. A link to an address that has no page is an error (UI4010) that names the pages that exist.
- Every page fills the whole window. For a narrow centered block, put a `Box` with `maxWidth`, `marginX: \"auto\"` and `width: \"full\"` inside the page.

## Components, state, API calls and styles (each has a working example in the starter)

- Components: `src/components/page-header.json`. A component two pages need goes in `src/components/`, not copied into each page. Use it by name: `{ \"kind\": \"component\", \"name\": \"PageHeader\", \"props\": { \"title\": \"Pricing\" } }`. A component only one page needs may stay in that page's own `components`.
- State: `src/state/todos.json` (global) and `src/pages/todos.json`. A page's own `state` starts again when the page opens. A state that several pages share, or that must survive moving between pages (a cart, the signed-in user, a list), goes in `src/state/`; pages use it (`state.todos`, actions with `target: \"todos\"`) without declaring it. Actions: `state.set`, `state.update`, `list.append`, `list.set`, `list.remove`, `list.clear`.
- API calls: `src/api/users.json` and `src/pages/users.json`. Put each server in its own file in `src/api/`: `resources` GET into state (`into`, `path`, `loading`, `error`, `resource.refetch`); `mutations` POST, PUT, PATCH or DELETE from a button (`mutation.run`), with `body`, `then`; and the `state` they fill. The page only shows that state and runs `mutation.run` / `resource.refetch`. Only `https://` addresses, and the host must be in `allowHosts` in `agui.json` (add it there when you call a new server).
- What a page defines itself wins over a shared file with the same name. A mistake in a shared file is reported on the page that uses it, with `(in src/api/users.json)`.
- Styles: first the components' own props and Box props (padding, background, radius, ...). For anything more, write CSS in `src/styles.css` and use its classes with an element: `{ \"kind\": \"element\", \"tag\": \"div\", \"props\": { \"class\": \"panel\" }, \"children\": [...] }`. A class must be defined in `src/styles.css` or listed by the registry (solidUI lists about 430 Tailwind classes); any other class is error UI2016. Do not invent classes: add them to `src/styles.css` first.

## How to work

1. Before you write or change a page, read the AGUI guide: `.claude/skills/agui/SKILL.md` (layout: `LAYOUT.md`; pictures and designs: `IMAGES.md`, in the same folder).
2. Use only the components in `registry/manifest.json` (the registry named in `agui.json`), with the props it lists.
3. After every change run `agui check src/pages/<page>.json` and fix every error with its hint (`did you mean`, `allowed`). The path in the error (like `/root/children/0/children/3/name`) says where the mistake is. The layout and the classes in `src/styles.css` are taken into account by themselves.
4. When the user is happy, `agui test` must pass: every page compiles with no errors and no warnings and runs, and every link reaches a page.

If your tools include the AGUI MCP server (`agui mcp`, set up in `.mcp.json`, `.cursor/mcp.json` and `.gemini/settings.json`), you can also use `agui_components` (the design system), `agui_component` (one component in full) and `agui_check` (give it `file: \"src/pages/about.json\"`).

`agui dev` shows the site at http://localhost:4400 and updates it on every save. `agui build` writes the site to `dist/`.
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
    if ["agui.json", "ui.json", "pages", "src/pages"].iter().any(|f| root.join(f).exists()) {
        return Err(format!("{dir} already has an agui.json, ui.json, pages/ or src/pages/: nothing was changed"));
    }
    std::fs::create_dir_all(root.join("registry")).map_err(|e| format!("cannot create {dir}: {e}"))?;
    for sub in ["src/pages", "src/components", "src/state", "src/api", "public", ".claude/skills/agui", ".cursor", ".gemini"] {
        std::fs::create_dir_all(root.join(sub)).map_err(|e| format!("cannot create {dir}/{sub}: {e}"))?;
    }
    std::fs::write(root.join("public/logo.png"), LOGO).map_err(|e| format!("cannot write public/logo.png: {e}"))?;
    let files = [("README.md", README), ("registry/manifest.json", MANIFEST), ("AGENTS.md", AGENTS),
        ("CLAUDE.md", CLAUDE_MD), ("GEMINI.md", GEMINI_MD), (".claude/settings.json", CLAUDE_SETTINGS),
        (".mcp.json", MCP_JSON), (".cursor/mcp.json", MCP_JSON), (".gemini/settings.json", MCP_JSON)];
    for (name, text) in STARTER.into_iter().chain(files).chain(SKILL) {
        std::fs::write(root.join(name), text).map_err(|e| format!("cannot write {name}: {e}"))?;
    }
    crate::banner::print();
    eprintln!("  {} {dir}/", crate::banner::purple("Created"));
    for line in [
        "src/pages/        layout.json (top bar, footer), index.json /, todos.json /todos (state), users.json /users (API calls), about.json /about",
        "src/components/   shared components (PageHeader), on every page",
        "src/state/        global state (todos), kept while moving between pages",
        "src/api/          servers: GET (resources) and POST (mutations) for users",
        "src/styles.css    your CSS and classes (Tailwind too)",
        "public/           files served as they are (logo.png is /logo.png)",
        "agui.json, registry/manifest.json (solidUI), README.md",
    ] {
        eprintln!("    {line}");
    }
    eprintln!("  {} the AGUI skill, AGENTS.md and the AGUI MCP server for Claude Code, Cursor and Gemini CLI: AI agents know AGUI from the first prompt\n", crate::banner::purple("Added  "));
    eprintln!("  Next:\n    cd {dir}\n    agui dev      {}\n", crate::banner::dim("then open the address it prints"));
    Ok(ExitCode::SUCCESS)
}

/// What agui.json says: the document, its registry, where the artifact goes, the servers it may talk to.
/// With a pages/ folder the project is a site of many pages (see pages.rs) and `doc` is not used.
pub struct Project {
    pub doc: String,
    pub registry: String,
    pub out: String,
    pub hosts: Vec<String>,
    pub pages: bool,
}

impl Project {
    /// The artifact's file name (also its address on the dev server and in the built site).
    fn artifact_name(&self) -> String {
        Path::new(&self.out).file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_else(|| "ui.artifact.json".into())
    }
    /// The folder of the artifact: the dev output and the site `agui build` writes. Never the project folder itself.
    fn out_dir(&self) -> std::path::PathBuf {
        let out = Path::new(&self.out);
        if out.extension().is_none_or(|x| x != "json") && !self.out.is_empty() && self.out != "." {
            return out.to_path_buf();
        }
        match out.parent() {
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
    let pages = crate::pages::active(Path::new("."));
    let default_out = if pages { "dist" } else { "dist/ui.artifact.json" };
    let mut p = Project { doc: get("document", "ui.json"), registry: get("registry", "registry/manifest.json"), out: get("out", default_out), hosts, pages };
    if !pages && Path::new(&p.out).extension().is_none_or(|x| x != "json") {
        p.out = format!("{}/ui.artifact.json", p.out.trim_end_matches('/'));
    }
    // the name goes into the page's script and the server's routes: letters, digits, dot, dash and underscore only
    let name = p.artifact_name();
    if !pages && (name.is_empty() || !name.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_'))) {
        return Err(format!("agui.json: \"out\" must end in a file name made of letters, digits, '.', '-' and '_' (got {name:?})"));
    }
    Ok(p)
}

/// Compiles the project's document with the same rules as `agui check`: its registry, its allowed hosts, AGUI_ALLOW_HOSTS and
/// AGUI_DENY_EXTERNAL. Also returns `id@version` of the registry.
fn compile_project(p: &Project) -> Result<(CompileResult, String), String> {
    let src = std::fs::read_to_string(&p.doc).map_err(|e| format!("cannot read {}: {e}", p.doc))?;
    compile_src(p, &src)
}

fn compile_src(p: &Project, src: &str) -> Result<(CompileResult, String), String> {
    let mut loaded = crate::source::load(&p.registry, false)?;
    let label = format!("{}@{}", loaded.manifest.id, loaded.manifest.version);
    if p.pages {
        crate::pages::add_style_classes(Path::new("."), &mut loaded.manifest);
    }
    let mut args: Vec<String> = vec![];
    for h in &p.hosts {
        args.push("--allow-host".into());
        args.push(h.clone());
    }
    let options = CompileOptions {
        allowed_hosts: crate::allowed_hosts(&args),
        deny_external: std::env::var("AGUI_DENY_EXTERNAL").is_ok_and(|v| v == "1"),
    };
    Ok((compile_with(src, &InMemory(loaded.manifest), &options), label))
}

/// One compiled file of a site: the layout (route None) or a page.
struct Compiled {
    label: String,
    page: Option<crate::pages::Page>,
    result: CompileResult,
}

/// Compiles the layout and every page of a site: each page with the layout's components and state added, and every link
/// checked against the routes (UI4010). Returns the files and `id@version` of the registry.
fn compile_site(p: &Project) -> Result<(Vec<Compiled>, String, Vec<crate::pages::Page>), String> {
    let here = Path::new(".");
    let pages = crate::pages::discover(here)?;
    let routes: Vec<String> = pages.iter().map(|pg| pg.route.clone()).collect();
    let mut out = vec![];
    let mut label = String::new();
    let pdir = crate::pages::dir_name(here);
    let layout = crate::pages::dir(here).join(crate::pages::LAYOUT);
    if layout.is_file() {
        let src = std::fs::read_to_string(&layout).map_err(|e| format!("cannot read {}: {e}", layout.display()))?;
        let merged = crate::pages::with_shared(here, &src);
        let (mut result, l) = compile_src(p, &merged.text)?;
        merged.explain(&mut result.diagnostics);
        result.diagnostics.extend(crate::pages::check_links(&src, &routes, &pdir));
        label = l;
        out.push(Compiled { label: layout.strip_prefix(".").unwrap_or(&layout).display().to_string(), page: None, result });
    }
    for pg in &pages {
        let src = std::fs::read_to_string(&pg.file).map_err(|e| format!("cannot read {}: {e}", pg.file.display()))?;
        let merged = crate::pages::with_shared(here, &src);
        let (mut result, l) = compile_src(p, &merged.text)?;
        merged.explain(&mut result.diagnostics);
        result.diagnostics.extend(crate::pages::check_links(&src, &routes, &pdir));
        if result.diagnostics.iter().any(|d| d.is_error()) {
            result.artifact = None;
        }
        label = l;
        out.push(Compiled { label: format!("{} ({})", pg.file.strip_prefix(".").unwrap_or(&pg.file).display(), pg.route), page: Some(pg.clone()), result });
    }
    // links in the shared folders (a component's template, an API's nav.go) must reach a page too; checked once per file
    for key in ["components", "api", "state"] {
        for f in crate::pages::json_files(&crate::pages::shared_dir(here, key)) {
            let src = std::fs::read_to_string(&f).unwrap_or_default();
            let diagnostics = crate::pages::check_links(&src, &routes, &pdir);
            if !diagnostics.is_empty() {
                out.push(Compiled { label: f.strip_prefix(".").unwrap_or(&f).display().to_string(), page: None, result: CompileResult { diagnostics, artifact: None } });
            }
        }
    }
    Ok((out, label, pages))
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

/// One build of `agui dev` for a site: every page that compiles is written to dist/pages/. Returns (all ok, report for the
/// page, the good artifacts by path, the routes table, the files to watch).
fn dev_build_site(p: &Project) -> (bool, String, Vec<(String, String)>, Option<String>) {
    let (files, _, pages) = match compile_site(p) {
        Ok(r) => r,
        Err(e) => {
            eprintln!("agui: {e}");
            return (false, e, vec![], None);
        }
    };
    let (mut ok, mut text, mut arts) = (true, String::new(), vec![]);
    for f in files {
        let errors = f.result.diagnostics.iter().filter(|d| d.is_error()).count();
        if !f.result.diagnostics.is_empty() {
            println!("== {}", f.label);
            text.push_str(&format!("== {}\n", f.label));
            text.push_str(&report(&f.result));
        }
        if errors > 0 {
            ok = false;
            eprintln!("{errors} error(s) in {}. Not written.", f.label);
            text.push_str(&format!("\n{errors} error(s) in {}. Not written.\n\n", f.label));
            continue;
        }
        if let (Some(pg), Some(a)) = (f.page, f.result.artifact) {
            let json = serde_json::to_string_pretty(&a).unwrap();
            let path = p.out_dir().join(&pg.artifact);
            let _ = std::fs::create_dir_all(path.parent().unwrap());
            let _ = std::fs::write(&path, &json);
            arts.push((pg.artifact.clone(), json));
        }
    }
    if ok {
        eprintln!("ok: {} page(s) -> {}/{}/ ({})", pages.len(), p.out_dir().display(), "pages", pages.iter().map(|pg| pg.route.as_str()).collect::<Vec<_>>().join(", "));
    }
    (ok, text, arts, Some(crate::pages::routes_json(&pages, &crate::pages::shared_state_names(Path::new(".")))))
}

/// The files `agui dev` watches in a site: everything in pages/ (a new page shows at once) and a local registry file.
fn site_files(p: &Project) -> Vec<String> {
    fn walk(d: &Path, out: &mut Vec<String>) {
        let Ok(rd) = std::fs::read_dir(d) else { return };
        for e in rd.flatten() {
            let path = e.path();
            if path.is_dir() {
                walk(&path, out);
            } else if path.extension().is_some_and(|x| x == "json") {
                out.push(path.display().to_string());
            }
        }
    }
    let mut v = vec![];
    walk(&crate::pages::dir(Path::new(".")), &mut v);
    for key in ["components", "api", "state"] {
        walk(&crate::pages::shared_dir(Path::new("."), key), &mut v);
    }
    let styles = crate::pages::styles_file(Path::new("."));
    if styles.is_file() {
        v.push(styles.display().to_string());
    }
    if !crate::source::is_url(&p.registry) && Path::new(&p.registry).is_file() {
        v.push(p.registry.clone());
    }
    v.sort();
    v
}

/// `agui dev`: builds now, serves the page on a local port, and builds again every time the document (or a local registry file) is saved.
/// `--once` builds once and stops, with no server.
pub fn dev(args: &[String]) -> Result<ExitCode, String> {
    let p = config()?;
    let _ = std::fs::create_dir_all(p.out_dir());
    if args.iter().any(|a| a == "--once") {
        let ok = if p.pages { dev_build_site(&p).0 } else { dev_build(&p).0 };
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
        if p.pages {
            let (ok, text, arts, routes) = dev_build_site(&p);
            let mut st = state.lock().unwrap();
            st.version += 1;
            st.ok = ok;
            st.report = text;
            // a page with errors keeps its last good version on the page
            st.pages.extend(arts);
            if routes.is_some() {
                st.routes = routes;
            }
            return;
        }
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
    web::serve(listener, state.clone(), if p.pages { web::ROUTES.to_string() } else { p.artifact_name() });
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
    let files = || -> Vec<String> {
        if p.pages {
            site_files(&p)
        } else {
            [p.doc.clone(), p.registry.clone()].into_iter().filter(|f| !crate::source::is_url(f) && Path::new(f).is_file()).collect()
        }
    };
    let mut watched = files();
    if p.pages {
        let pd = crate::pages::dir_name(Path::new("."));
        let what = if pd.starts_with("src/") { "src/".to_string() } else { format!("{pd}/") };
        eprintln!("\n  watching {what} and {}: the page updates on every save (Ctrl-C to stop)\n", p.registry);
    } else {
        eprintln!("\n  watching {}: the page updates on every save (Ctrl-C to stop)\n", watched.join(", "));
    }
    let mut seen: Vec<Option<SystemTime>> = watched.iter().map(|f| stamp(f)).collect();
    loop {
        std::thread::sleep(Duration::from_millis(300));
        let list = files();
        let now: Vec<Option<SystemTime>> = list.iter().map(|f| stamp(f)).collect();
        if list != watched || now != seen {
            let which: Vec<&str> = if list != watched { vec!["the list of pages"] } else { list.iter().zip(now.iter().zip(&seen)).filter(|(_, (a, b))| a != b).map(|(f, _)| f.as_str()).collect() };
            eprintln!("\n-- {} changed", which.join(", "));
            watched = list;
            seen = now;
            rebuild(&state);
        }
    }
}

/// `agui build` in a project folder: the site in the artifact's folder (dist/ by default), ready for any static host.
pub fn build_site() -> Result<ExitCode, String> {
    let p = config()?;
    if p.pages {
        return build_pages(&p);
    }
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

/// `agui build` for a site: nothing is written unless every page and the layout compile and every link reaches a page.
fn build_pages(p: &Project) -> Result<ExitCode, String> {
    let (files, _, pages) = compile_site(p)?;
    let mut errors = 0;
    for f in &files {
        if !f.result.diagnostics.is_empty() {
            println!("== {}", f.label);
            report(&f.result);
        }
        errors += f.result.diagnostics.iter().filter(|d| d.is_error()).count();
    }
    if errors > 0 {
        eprintln!("\n{errors} error(s). Nothing written.");
        return Ok(ExitCode::from(1));
    }
    let mut arts = vec![];
    for f in files {
        if let (Some(pg), Some(mut a)) = (f.page, f.result.artifact) {
            a.strip();
            arts.push((pg.artifact.clone(), serde_json::to_string(&a).unwrap()));
        }
    }
    let dir = p.out_dir();
    let routes: Vec<String> = pages.iter().map(|pg| pg.route.clone()).collect();
    let bytes = web::write_site_pages(&dir, &routes, &crate::pages::routes_json(&pages, &crate::pages::shared_state_names(Path::new("."))), &arts)?;
    eprintln!(
        "ok: built {d}/ ({n} page(s): {list}; {kb} KB): an index.html per page, routes.json, pages/ and agui/ (the runtime).\n    Host the folder on any static server, for example: npx serve {d}",
        d = dir.display(),
        n = pages.len(),
        list = routes.join(", "),
        kb = bytes.div_ceil(1024)
    );
    Ok(ExitCode::SUCCESS)
}

/// `agui test` for a site: the layout and every page compile with no errors and no warnings, every link reaches a page, and
/// every page runs.
fn test_pages(p: &Project) -> Result<ExitCode, String> {
    let (files, label, _) = compile_site(p)?;
    let (mut passed, mut failed) = (0, 0);
    for f in files {
        report(&f.result);
        let errors = f.result.diagnostics.iter().filter(|d| d.is_error()).count();
        let warnings = f.result.diagnostics.len() - errors;
        if errors == 0 && warnings == 0 {
            println!("ok   {} compiles against {label}: no errors, no warnings", f.label);
            passed += 1;
        } else {
            println!("FAIL {} against {label}: {errors} error(s), {warnings} warning(s)", f.label);
            failed += 1;
        }
        if f.page.is_none() {
            continue;
        }
        match f.result.artifact {
            Some(a) => match run_first_screen(&serde_json::to_string(&a).unwrap()) {
                Ok(what) => {
                    println!("ok   {} runs: {what}", f.label);
                    passed += 1;
                }
                Err(e) => {
                    println!("FAIL {} does not run: {e}", f.label);
                    failed += 1;
                }
            },
            None => println!("skip {} runs: it does not compile, so it was not run", f.label),
        }
    }
    eprintln!("\n{passed} passed, {failed} failed");
    Ok(if failed == 0 { ExitCode::SUCCESS } else { ExitCode::from(1) })
}

/// `agui test`: the document compiles with no errors and no warnings, and the runtime builds its first screen.
pub fn test(_args: &[String]) -> Result<ExitCode, String> {
    let p = config()?;
    if p.pages {
        return test_pages(&p);
    }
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
