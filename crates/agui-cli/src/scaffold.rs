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

// The starter sites, from crates/agui-cli/starter/<template> (real files, so they are easy to read and change). A template
// that builds on another lists only the files it adds or replaces. Keep the Button at /root/children/0/children/3 in
// basic's index.json: the getting-started guide changes it to "Buton" to show an error.
macro_rules! file {
    ($t:literal, $p:literal) => {
        ($p, include_str!(concat!("../starter/", $t, "/", $p)))
    };
}
const BASE: &[(&str, &str)] = &[
    file!("base", "agui.json"),
    file!("base", "src/styles.css"),
    file!("base", "src/pages/layout.json"),
    file!("base", "src/pages/index.json"),
];
const BASIC: &[(&str, &str)] = &[
    file!("basic", "agui.json"),
    file!("basic", "src/styles.css"),
    file!("basic", "src/components/page-header.json"),
    file!("basic", "src/state/todos.json"),
    file!("basic", "src/api/users.json"),
    file!("basic", "src/pages/layout.json"),
    file!("basic", "src/pages/index.json"),
    file!("basic", "src/pages/todos.json"),
    file!("basic", "src/pages/users.json"),
    file!("basic", "src/pages/about.json"),
];
const TAILWIND: &[(&str, &str)] = &[file!("tailwind", "src/pages/index.json")];
const LANDING: &[(&str, &str)] = &[
    file!("landing", "agui.json"),
    file!("landing", "src/styles.css"),
    file!("landing", "src/pages/layout.json"),
    file!("landing", "src/pages/index.json"),
    file!("landing", "src/pages/about.json"),
];
const SERVER: &[(&str, &str)] = &[
    file!("server", "agui.json"),
    file!("server", "data/users.json"),
    file!("server", "src/api/users.json"),
    file!("server", "src/pages/users.json"),
];

/// One template of `agui init`: its name, a line for the menu, the files (later ones replace earlier ones with the same
/// path), what init prints about the files, and how to start it.
pub struct Template {
    pub name: &'static str,
    pub hint: &'static str,
    layers: &'static [&'static [(&'static str, &'static str)]],
    tree: &'static [&'static str],
    run: &'static str,
}

pub const TEMPLATES: [Template; 5] = [
    Template {
        name: "basic",
        hint: "pages, a shared component, global state, API calls and styles (recommended)",
        layers: &[BASIC],
        tree: &[
            "src/pages/        layout.json (top bar, footer), index.json /, todos.json /todos (state), users.json /users (API calls), about.json /about",
            "src/components/   shared components (PageHeader), on every page",
            "src/state/        global state (todos), kept while moving between pages",
            "src/api/          servers: GET (resources) and POST (mutations) for users",
            "src/styles.css    your CSS and classes (Tailwind too)",
            "public/           files served as they are (logo.png is /logo.png)",
        ],
        run: "agui dev",
    },
    Template {
        name: "base",
        hint: "the least: a layout and one page, empty folders for the rest",
        layers: &[BASE],
        tree: &[
            "src/pages/        layout.json (top bar, footer), index.json /",
            "src/components/   (empty) components every page may use",
            "src/state/        (empty) global state",
            "src/api/          (empty) servers the pages call",
            "src/styles.css    your CSS and classes",
            "public/           files served as they are (logo.png is /logo.png)",
        ],
        run: "agui dev",
    },
    Template {
        name: "tailwind",
        hint: "basic, with a home page styled with Tailwind classes (built into agui: no npm)",
        layers: &[BASIC, TAILWIND],
        tree: &[
            "src/pages/        layout.json, index.json / (Tailwind classes), todos.json /todos, users.json /users, about.json /about",
            "src/components/   shared components (PageHeader), on every page",
            "src/state/        global state (todos), kept while moving between pages",
            "src/api/          servers: GET (resources) and POST (mutations) for users",
            "src/styles.css    your own CSS and classes; any Tailwind class works in a page's class (agui writes its CSS)",
            "public/           files served as they are (logo.png is /logo.png)",
        ],
        run: "agui dev",
    },
    Template {
        name: "landing",
        hint: "a product landing page: hero, features, a quote, pricing, call to action",
        layers: &[LANDING],
        tree: &[
            "src/pages/        layout.json (top bar, footer), index.json / (the landing page), about.json /about",
            "src/components/   (empty) components every page may use",
            "src/state/        (empty) global state",
            "src/api/          (empty) servers the pages call",
            "src/styles.css    your CSS and classes",
            "public/           files served as they are (logo.png is /logo.png)",
        ],
        run: "agui dev",
    },
    Template {
        name: "server",
        hint: "basic with a backend: data/users.json is an API at /api/users, saved by agui itself (no Node)",
        layers: &[BASIC, SERVER],
        tree: &[
            "data/users.json   your data: agui serves it at /api/users (GET, POST, PUT, PATCH, DELETE) and saves every change",
            "src/pages/        layout.json, index.json /, todos.json /todos, users.json /users (from the data API), about.json /about",
            "src/api/          users.json calls /api/users",
            "src/components/   shared components (PageHeader); src/state/ global state (todos)",
            "src/styles.css    your CSS and classes",
            "public/           files served as they are (logo.png is /logo.png)",
        ],
        run: "agui dev",
    },
];

impl Template {
    /// The files, later layers replacing earlier ones.
    fn files(&self) -> Vec<(&'static str, &'static str)> {
        let mut out: Vec<(&str, &str)> = vec![];
        for layer in self.layers {
            for &(path, text) in *layer {
                match out.iter_mut().find(|(p, _)| *p == path) {
                    Some(f) => f.1 = text,
                    None => out.push((path, text)),
                }
            }
        }
        out
    }
}

pub fn template(name: &str) -> Result<&'static Template, String> {
    TEMPLATES.iter().find(|t| t.name == name).ok_or_else(|| {
        let names: Vec<&str> = TEMPLATES.iter().map(|t| t.name).collect();
        format!("no template '{name}': pick one of {}", names.join(", "))
    })
}

const GITIGNORE: &str = "dist/\nnode_modules/\n";

// the app icon (a dark tile): readable on the dark and the light theme
const LOGO: &[u8] = include_bytes!("../../../docs/assets/agui-avatar-512.png");

/// README.md of a new project: what is where, how to start it (by template), the commands, and how pages share things.
fn readme(name: &str, tpl: &Template) -> String {
    let examples = tpl.layers.iter().any(|l| std::ptr::eq(*l, BASIC));
    let tree: String = tpl.tree.iter().map(|l| format!("{l}\n")).collect();
    let start = match tpl.name {
        "tailwind" => "## Start (nothing else to install)\n\n\
```sh\n\
agui dev       # http://localhost:4400, the page updates on every save\n\
agui build     # dist/\n\
```\n\n\
Use any Tailwind class in a page's `class` (`bg-sky-500`, `hover:bg-sky-600`, `md:grid-cols-3`, `w-[320px]`): agui writes its CSS (`/tailwind.css`), with no Node and no npm. Your own CSS and classes go in `src/styles.css`.\n".to_string(),
        "server" => "## Start (nothing else to install)\n\n\
```sh\n\
agui dev       # http://localhost:4400: the pages, and the data API at /api/...\n\
agui build     # dist/\n\
agui start     # the app for real: dist/ and the data API on http://localhost:4400 (PORT=3000 agui start for another port)\n\
```\n\n\
## The data API\n\n\
Each file in `data/` is a list of objects with an `id`, and agui serves it, with every change saved back to the file:\n\n\
| Request | Does |\n\
|---|---|\n\
| `GET /api/users` | the list; `?q=ada` searches, `?name=Ada` filters, `?sort=-id` sorts, `?limit=10&offset=20` pages |\n\
| `GET /api/users/3` | one item |\n\
| `POST /api/users` | adds the JSON object sent; agui gives the `id` and answers the new item (201) |\n\
| `PUT /api/users/3` | replaces the item (it keeps its id) |\n\
| `PATCH /api/users/3` | changes only the fields sent |\n\
| `DELETE /api/users/3` | removes it |\n\n\
Add `data/orders.json` (`[]` to start empty) and `/api/orders` exists. The pages call it with addresses on the same site, like `\"url\": \"/api/users\"` in `src/api/users.json`: no host, so no `allowHosts`. A backend of your own in any language still works: put it in `\"proxy\"` in `agui.json` (`{ \"/api\": \"http://localhost:8787\" }`); a list in `data/` answers first.\n".to_string(),
        _ => "## Start\n\n\
```sh\n\
agui dev       # http://localhost:4400: the page updates every time a file is saved\n\
```\n".to_string(),
    };
    let see = |t: &str| if examples { t.to_string() } else { String::new() };
    format!("# {name}\n\n\
A site written in AGUI: JSON that the AGUI compiler checks and solidUI draws. Made with the `{tpl_name}` template of `agui init`.\n\n\
```\n\
{tree}\
agui.json         settings: the registry, the folders, the servers the pages may call (allowHosts)\n\
registry/         the components the pages may use (solidUI's design system)\n\
```\n\n\
{start}\n\
Every file in `src/pages/` is a page and its path is its address (`src/pages/docs/start.json` is `/docs/start`). Link pages with `href: \"/about\"` or the action `nav.go`.\n\n\
```sh\n\
agui test      # every page must compile with no errors and no warnings and run, every link must reach a page (exit code 1 if not)\n\
agui build     # dist/: an index.html per page, public/, styles.css, the pages and the runtime, ready for any static host\n\
agui check src/pages/index.json   # check one page: errors come back with a path and a fix\n\
```\n\n\
## Components, state, API calls and styles\n\n\
- **Components**: a file in `src/components/` defines components under `components` (props and a template). Every page may use them by name{see_c}. Change one there and every page changes.\n\
- **State**: a page declares its own `state` (numbers, text, lists) and changes it with actions (`state.set`, `list.append`, ...); it starts again when the page opens. A state in `src/state/` is global: any page may use it without declaring it, and its value stays while the person moves between pages.{see_s}\n\
- **API calls**: a file in `src/api/` holds a server's `resources` (GET into state, with loading and error states), `mutations` (POST, PUT, PATCH, DELETE when a button says so) and the state they fill. A page that uses one of them gets the whole file; the page itself only shows it.{see_a} Another server's host must be in `allowHosts` in `agui.json`; your own server is called with `/api/...` addresses (see the `server` template).\n\
- **Styles**: solidUI's components have their own look; Box props set space, color and size. For more, put CSS in `src/styles.css` and use its classes on an element: `{{ \"kind\": \"element\", \"tag\": \"div\", \"props\": {{ \"class\": \"rounded-lg border p-6\" }} }}`. Any Tailwind class works too (`flex`, `gap-4`, `bg-sky-500`, `hover:bg-sky-600`, `md:grid-cols-3`): agui writes its CSS, with no npm (`\"tailwind\": false` in agui.json turns it off).\n\
- **Theme**: `\"theme\"` in `agui.json`, for every page: `\"ocean\"`, or `{{ \"preset\": \"ink\", \"mode\": \"light\", \"brand\": \"sky\", \"gray\": \"slate\", \"corners\": \"round\" }}` (presets: ink, solidui, slate, ocean, sage, violet, rose, warm; brand and gray: Tailwind colour names). Or pick it on the page: the pencil in `agui dev`.\n\n\
`agui dev --port 8080` picks the port; `agui dev --host 0.0.0.0` opens it to other devices on your network.\n\n\
## With an AI agent\n\n\
The AGUI skill is already here, one copy in `.agents/skills/agui/`: Codex, Cursor and Gemini CLI find it by themselves, and `.claude/skills/agui/` leads Claude Code to it. `AGENTS.md` tells Copilot and other agents how this project is laid out, to read the skill and to check every change; `CLAUDE.md` and `GEMINI.md` bring the same notes to Claude Code and Gemini CLI, `.claude/settings.json` lets Claude Code run `agui check`, `agui test` and `agui build` without asking, and `.mcp.json`, `.cursor/mcp.json`, `.gemini/settings.json` and `.codex/config.toml` start the AGUI MCP server (`agui mcp`; Codex asks you to trust the project first). Open this folder in your agent and ask, for example, *\"Add a pricing page and link it from the top bar\"*.\n",
        tpl_name = tpl.name,
        see_c = see(", like `PageHeader` (`src/components/page-header.json`)"),
        see_s = see(" See `src/state/todos.json`, used by `/todos` and `/`."),
        see_a = see(" See `src/api/users.json` and `src/pages/users.json`."),
    )
}

/// AGENTS.md of a new project: the notes, and what is special about its template.
fn agents(tpl: &Template) -> String {
    let mut s = AGENTS.to_string();
    let extra = match tpl.name {
        "base" | "landing" => "\n## This project\n\nMade with the `".to_string() + tpl.name + "` template: `src/components/`, `src/state/` and `src/api/` are empty. The rules above say how to fill them; `agui init my-app` (the basic template) has a working example of each.\n",
        "tailwind" => "\n## This project: Tailwind\n\n- Any Tailwind class may be used in `class` (`bg-sky-500`, `hover:bg-sky-600`, `md:grid-cols-3`, `w-[320px]`, `dark:bg-zinc-900`): agui writes its CSS. No npm, no Node, nothing to run.\n- A word that is not a Tailwind class (`bg-sky-5000`, `card`) is UI2016 until `src/styles.css` defines it.\n".to_string(),
        "server" => "\n## This project: the data API\n\n- `data/<name>.json` (a list of objects with an `id`) is served by agui at `/api/<name>`: `GET` the list, `GET /api/<name>/<id>` one item, `POST` adds (agui gives the id, answers the item), `PUT` replaces, `PATCH` changes some fields, `DELETE` removes. Every change is saved in the file. No server code.\n- Search, filter, sort, pages: a GET of the list takes `?q=word` (any case, every word), `?category=Home` (any field equals, any case; an empty value filters nothing), `?sort=price` / `?sort=-price`, `?limit=10&offset=20`. One url makes a search page: `\"url\": \"/api/products?q={query}&category={category}&sort={sort}\"`, with `state.set` then `resource.refetch` on each change. A field no item has is a 400 that lists the fields.\n- A page calls it with an address on the same site: `\"url\": \"/api/users\"` in a file of `src/api/` (no host, so no `allowHosts`). `agui dev` and `agui start` both answer it.\n- A new list: add `data/<name>.json` (`[]` or a few sample items), then a file in `src/api/` with the `resources` / `mutations` that call it and the `state` they fill, then the page that shows it. A request for one item takes its id from state with a placeholder: `\"url\": \"/api/users/{editId}\"` (method `PATCH`, `PUT` or `DELETE`).\n".to_string(),
        _ => String::new(),
    };
    s.push_str(&extra);
    s
}

// The AGUI skill, so the AI agent working in the project knows the language from the first prompt. Taken from skills/agui
// in this repository when agui is built, so it always matches this version of the compiler. One copy, in .agents/skills: Codex,
// Cursor and Gemini CLI look for skills there. Claude Code looks only in .claude/skills, so it gets a short skill that leads to
// that copy (see claude_skill); AGENTS.md points every other agent to it.
const SKILL: [(&str, &str); 5] = [
    (".agents/skills/agui/SKILL.md", include_str!("../../../skills/agui/SKILL.md")),
    (".agents/skills/agui/DSL.md", crate::text::DSL),
    (".agents/skills/agui/LAYOUT.md", include_str!("../../../skills/agui/LAYOUT.md")),
    (".agents/skills/agui/IMAGES.md", include_str!("../../../skills/agui/IMAGES.md")),
    (".agents/skills/agui/SEO.md", include_str!("../../../skills/agui/SEO.md")),
];

/// .claude/skills/agui/SKILL.md: the name and description of the skill (Claude Code chooses it by them) and where the guide is.
/// (not a link to the folder: Windows needs a permission for one)
fn claude_skill() -> String {
    let head = SKILL[0].1.split("\n---\n").next().unwrap_or_default();
    format!("{head}\n---\n\nThe AGUI guide is in `.agents/skills/agui/` in this project: one copy for every AI agent.\n\nRead `.agents/skills/agui/SKILL.md` in full now, before you write or change anything, and follow it. The files it names are in the same folder: `DSL.md` (TextDSL, the short text to write pages in), `LAYOUT.md` (layout), `IMAGES.md` (pictures and designs), `SEO.md` (a public site that people should find in search).\n")
}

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
- A page names itself in `meta`: `\"meta\": { \"title\": \"Pricing | My shop\", \"description\": \"One sentence for search engines.\", \"image\": \"/share.png\" }` (the picture of a shared link, a file in `public/`). Every page has its own title and description; what a page leaves out comes from the `meta` of `src/pages/layout.json`. `\"url\": \"https://shop.example.com\"` in `agui.json` says where the site is: a shared link shows the picture only with it.
- A new page = a new file in `src/pages/`. Then link to it from the top bar in `src/pages/layout.json` (the Navbar's `links`) if it belongs there.
- `src/pages/layout.json` defines a component named `Layout` under `components`, with `{\"kind\": \"slot\"}` where the page goes (inside the `main` element: its class `grow` keeps the footer at the bottom, its `max-w-...` is the width of every page). Its `components` and `state` are added to every page, so a page wraps its content in it: `\"root\": { \"kind\": \"component\", \"name\": \"Layout\", \"children\": [ ...the page... ] }`. Change the top bar or the footer once, in the layout, never copy it into pages.
- Link to a page with its address: `href: \"/about\"` where a component takes it (Navbar `links`, Footer `columns`, Breadcrumb `items`, and props like `actionHref`, `primaryHref`, `buttonHref`, `ctaHref`), or, from a Button or anything with an event, the action `{ \"action\": \"nav.go\", \"to\": \"/about\" }`. `/about#team` opens a part of a page. Pages change without a reload. A link to an address that has no page is an error (UI4010) that names the pages that exist.
- A page that uses `Layout` has the width and the space around it from the layout's `main`, so it sets none itself. The class `topbar` in `src/styles.css` gives the top bar the same width: change both together. A page without `Layout` fills the whole window.
- Pages open in the dark theme; the Navbar's Theme button runs `theme.toggle` (dark and light, the choice is kept). Colour with theme names (`surface`, `text`, `textMuted`, `border`, `brand`) and, in CSS, `var(--agui-text)` and the like, so both themes stay readable.

## Components, state, API calls and styles (the basic template has a working example of each)

- Components: `src/components/page-header.json`. A component two pages need goes in `src/components/`, not copied into each page. Use it by name: `{ \"kind\": \"component\", \"name\": \"PageHeader\", \"props\": { \"title\": \"Pricing\" } }`. A component only one page needs may stay in that page's own `components`.
- State: `src/state/todos.json` (global) and `src/pages/todos.json`. A page's own `state` starts again when the page opens. A state that several pages share, or that must survive moving between pages (a cart, the signed-in user, a list), goes in `src/state/`; pages use it (`state.todos`, actions with `target: \"todos\"`) without declaring it. Actions: `state.set`, `state.update`, `list.append`, `list.set`, `list.remove`, `list.clear`.
- API calls: `src/api/users.json` and `src/pages/users.json`. Put each server in its own file in `src/api/`: `resources` GET into state (`into`, `path`, `loading`, `error`, `resource.refetch`); `mutations` POST, PUT, PATCH or DELETE from a button (`mutation.run`), with `body`, `then`; and the `state` they fill. The page only shows that state and runs `mutation.run` / `resource.refetch`. Another server: an `https://` address whose host is in `allowHosts` in `agui.json` (add it there when you call a new server). The project's own server: an address on the same site, like `/api/users` (no host; `agui dev` passes it on with `\"proxy\"` in `agui.json`).
- What a page defines itself wins over a shared file with the same name. A mistake in a shared file is reported on the page that uses it, with `(in src/api/users.json)`.
- Styles: first the components' own props and Box props (padding, background, radius, ...). For anything more, write CSS in `src/styles.css` and use its classes with an element: `{ \"kind\": \"element\", \"tag\": \"div\", \"props\": { \"class\": \"rounded-lg border p-6\" }, \"children\": [...] }`. A class is a Tailwind class (`bg-sky-500`, `hover:bg-sky-600`, `md:grid-cols-3`, `w-[320px]`: agui writes its CSS, no npm) or one defined in `src/styles.css`; any other word is error UI2016. Do not invent class names: use Tailwind's, or add yours to `src/styles.css` first.

## How to work

1. Before you write or change a page, read the AGUI guide: `.agents/skills/agui/SKILL.md`, and `DSL.md` next to it: TextDSL, the short text you write pages in; agui makes the JSON file from it (layout: `LAYOUT.md`; pictures and designs: `IMAGES.md`; a public site that people should find in search: `SEO.md`, in the same folder).
2. Use only the components in `registry/manifest.json` (the registry named in `agui.json`), with the props it lists.
3. After every change run `agui check src/pages/<page>.json` and fix every error with its hint (`did you mean`, `allowed`). The path in the error (like `/root/children/0/children/3/name`) says where the mistake is. The layout and the classes in `src/styles.css` are taken into account by themselves.
4. When the user is happy, `agui test` must pass: every page compiles with no errors and no warnings and runs, and every link reaches a page.

If your tools include the AGUI MCP server (`agui mcp`, set up in `.mcp.json`, `.cursor/mcp.json`, `.gemini/settings.json` and `.codex/config.toml`), you can also use `agui_components` (the design system), `agui_component` (one component in full), `agui_read` and `agui_edit` (a page in TextDSL, and small changes to it: the file stays JSON and is only written when it compiles), `agui_dsl` (makes a new page from TextDSL) and `agui_check` (give it `file: \"src/pages/about.json\"`).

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
      "mcp__agui__agui_language", "mcp__agui__agui_components", "mcp__agui__agui_component", "mcp__agui__agui_read", "mcp__agui__agui_check"
    ]
  }
}
"#;

// The AGUI MCP server (`agui mcp`, built into the agui command) for each client that reads a config from the project:
// Claude Code (.mcp.json), Cursor (.cursor/mcp.json), Gemini CLI (.gemini/settings.json), Codex (.codex/config.toml, in a project
// the person trusts).
const MCP_JSON: &str = r#"{
  "mcpServers": {
    "agui": { "command": "agui", "args": ["mcp"] }
  }
}
"#;

const CODEX_TOML: &str = "[mcp_servers.agui]\ncommand = \"agui\"\nargs = [\"mcp\"]\n";

pub fn init(args: &[String]) -> Result<ExitCode, String> {
    let ask = crate::prompt::interactive() && !args.iter().any(|a| a == "--yes" || a == "-y");
    let flag_template = crate::flag(args, "--template");
    let mut positional = vec![];
    let mut i = 0;
    while i < args.len() {
        if args[i] == "--template" {
            i += 2;
            continue;
        }
        if !args[i].starts_with('-') {
            positional.push(args[i].clone());
        }
        i += 1;
    }
    if ask {
        crate::banner::print();
    }
    let dir = match positional.first() {
        Some(d) => d.clone(),
        None if ask => crate::prompt::text("Project name", "my-app")?,
        None => return Err("usage: agui init <folder> [--template basic|base|tailwind|landing|server] [--yes]".into()),
    };
    if dir.is_empty() || dir.chars().any(|c| c.is_control()) {
        return Err(format!("'{dir}' is not a folder name"));
    }
    let tpl = match flag_template {
        Some(t) => template(&t)?,
        None if ask => {
            let options: Vec<(&str, &str)> = TEMPLATES.iter().map(|t| (t.name, t.hint)).collect();
            &TEMPLATES[crate::prompt::select("Which template?", &options, 0)?]
        }
        None => &TEMPLATES[0],
    };
    let root = Path::new(&dir);
    if ["agui.json", "ui.json", "pages", "src/pages"].iter().any(|f| root.join(f).exists()) {
        return Err(format!("{dir} already has an agui.json, ui.json, pages/ or src/pages/: nothing was changed"));
    }
    let name = display_name(&dir);
    let slug = package_name(&dir);
    std::fs::create_dir_all(root.join("registry")).map_err(|e| format!("cannot create {dir}: {e}"))?;
    for sub in ["src/pages", "src/components", "src/state", "src/api", "public"] {
        std::fs::create_dir_all(root.join(sub)).map_err(|e| format!("cannot create {dir}/{sub}: {e}"))?;
    }
    // a file that is there already is the person's own: it stays, and is named at the end
    let mut kept: Vec<&str> = vec![];
    if root.join("public/logo.png").exists() {
        kept.push("public/logo.png");
    } else {
        std::fs::write(root.join("public/logo.png"), LOGO).map_err(|e| format!("cannot write public/logo.png: {e}"))?;
    }
    let readme = readme(&name, tpl);
    let agents = agents(tpl);
    let claude_skill = claude_skill();
    let files = [("README.md", readme.as_str()), ("registry/manifest.json", MANIFEST), ("AGENTS.md", agents.as_str()),
        ("CLAUDE.md", CLAUDE_MD), ("GEMINI.md", GEMINI_MD), (".claude/settings.json", CLAUDE_SETTINGS),
        (".mcp.json", MCP_JSON), (".cursor/mcp.json", MCP_JSON), (".gemini/settings.json", MCP_JSON), (".codex/config.toml", CODEX_TOML),
        (".claude/skills/agui/SKILL.md", claude_skill.as_str()), (".gitignore", GITIGNORE)];
    for (path, text) in tpl.files().into_iter().chain(files).chain(SKILL.iter().copied()) {
        let target = root.join(path);
        if target.exists() {
            kept.push(path);
            continue;
        }
        if let Some(parent) = target.parent() {
            std::fs::create_dir_all(parent).map_err(|e| format!("cannot create {}: {e}", parent.display()))?;
        }
        // the folder's name may have a quote in it
        let quoted = serde_json::Value::from(name.as_str()).to_string();
        let shown = if path.ends_with(".json") { &quoted[1..quoted.len() - 1] } else { name.as_str() };
        let text = text.replace("My AGUI app", shown).replace("\"my-agui-app\"", &format!("\"{slug}\""));
        std::fs::write(&target, text).map_err(|e| format!("cannot write {path}: {e}"))?;
    }
    if !ask {
        crate::banner::print();
    }
    eprintln!("  {} {dir}/ {}", crate::banner::purple("Created"), crate::banner::dim(&format!("({} template)", tpl.name)));
    for line in tpl.tree {
        eprintln!("    {line}");
    }
    eprintln!("    agui.json, registry/manifest.json (solidUI), README.md");
    eprintln!("  {} the AGUI skill, AGENTS.md and the AGUI MCP server for Claude Code, Codex, Cursor and Gemini CLI: AI agents know AGUI from the first prompt\n", crate::banner::purple("Added  "));
    if !kept.is_empty() {
        eprintln!("  {} {}: these files were there already, so they were not changed\n", crate::banner::purple("Kept   "), kept.join(", "));
        if kept.contains(&"AGENTS.md") {
            eprintln!("  For your AI agent, add this line to your AGENTS.md:\n    Before you change a page, read .agents/skills/agui/SKILL.md\n");
        }
    }
    // a folder name with a space or a quote needs quotes in the shell
    let plain = dir.chars().all(|c| c.is_ascii_alphanumeric() || "-_./\\:~".contains(c));
    let shown = if plain { dir.to_string() } else if dir.contains('"') { format!("'{dir}'") } else { format!("\"{dir}\"") };
    eprintln!("  Next:\n    cd {shown}\n    {}      {}\n", tpl.run, crate::banner::dim("then open the address it prints"));
    Ok(ExitCode::SUCCESS)
}

/// The app's name for people, from the folder: `my-shop` is "My Shop".
fn display_name(dir: &str) -> String {
    let base = Path::new(dir).file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_else(|| dir.to_string());
    let words: Vec<String> = base
        .split(['-', '_', ' ', '.'])
        .filter(|w| !w.is_empty())
        .map(|w| {
            let mut c = w.chars();
            c.next().map(|f| f.to_uppercase().collect::<String>() + c.as_str()).unwrap_or_default()
        })
        .collect();
    if words.is_empty() { "My AGUI app".to_string() } else { words.join(" ") }
}

/// The name in package.json: lower case, letters, digits, `-`.
fn package_name(dir: &str) -> String {
    let base = Path::new(dir).file_name().map(|n| n.to_string_lossy().to_lowercase()).unwrap_or_default();
    let s: String = base.chars().map(|c| if c.is_ascii_alphanumeric() { c } else { '-' }).collect();
    let s = s.trim_matches('-').to_string();
    if s.is_empty() { "my-agui-app".into() } else { s }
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
    crate::theme::check(Path::new("."))?;
    crate::pages::site_url(Path::new("."))?;
    crate::pages::check_allow_hosts(Path::new("."))?;
    crate::pages::scripts(Path::new("."))?;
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
    // a build never writes over what the project is made of
    let real = |f: &str| std::fs::canonicalize(f).ok();
    if let Some(what) = [(&*p.doc, "the document"), ("agui.json", "agui.json"), (&*p.registry, "the registry")].into_iter().find(|(f, _)| !pages && real(f).is_some() && real(f) == real(&p.out)).map(|(_, w)| w) {
        return Err(format!("agui.json: \"out\" is {what} itself ({}): a build would write over it. Use another file, like \"dist/ui.artifact.json\"", p.out));
    }
    Ok(p)
}

/// Compiles the project's document with the same rules as `agui check`: its registry, its allowed hosts, AGUI_ALLOW_HOSTS and
/// AGUI_DENY_EXTERNAL. Also returns `id@version` of the registry.
fn compile_project(p: &Project) -> Result<(CompileResult, String), String> {
    let src = std::fs::read_to_string(&p.doc).map_err(|e| format!("cannot read {}: {e}", p.doc))?;
    let (mut result, label) = compile_src(p, &src)?;
    result.diagnostics.extend(crate::pages::check_head(Path::new("."), &src));
    if result.diagnostics.iter().any(|d| d.is_error()) {
        result.artifact = None;
    }
    Ok((result, label))
}

/// `allowHosts` as agui.json has it now; None when the file cannot be read.
fn listed_hosts() -> Option<Vec<String>> {
    let conf = crate::pages::config(Path::new("."));
    conf.is_object().then(|| conf.get("allowHosts").and_then(|h| h.as_array()).into_iter().flatten().filter_map(|h| h.as_str().map(String::from)).collect())
}

fn compile_src(p: &Project, src: &str) -> Result<(CompileResult, String), String> {
    let ready = Ready::of(p)?;
    Ok((ready.compile(src), ready.label))
}

/// What every document of a project is compiled with, read once for a build: the registry with the project's classes, and the hosts.
struct Ready {
    registry: InMemory,
    used: Option<crate::tailwind::Used>,
    options: CompileOptions,
    /// `id@version` of the registry
    label: String,
}

impl Ready {
    fn of(p: &Project) -> Result<Ready, String> {
        let mut loaded = crate::source::load(&p.registry, false)?;
        let label = format!("{}@{}", loaded.manifest.id, loaded.manifest.version);
        let used = crate::pages::add_project_classes(Path::new("."), &mut loaded.manifest);
        // agui.json's list, and --allow-host and --deny-external of the command itself (agui build, agui test, agui dev)
        let args: Vec<String> = std::env::args().collect();
        // (read again for each build: agui dev runs on while the list is edited; a half-saved file keeps the list it had)
        let mut hosts = listed_hosts().unwrap_or_else(|| p.hosts.clone());
        hosts.extend(crate::allowed_hosts(&args));
        let options = CompileOptions { allowed_hosts: hosts, deny_external: crate::deny_external(&args) };
        Ok(Ready { registry: InMemory(loaded.manifest), used, options, label })
    }

    fn compile(&self, src: &str) -> CompileResult {
        // a document with classes the project's files do not have gets a registry of its own
        let mut more = self.used.as_ref().map(|u| u.in_doc(src)).unwrap_or_default();
        more.retain(|c| !self.registry.0.styles.classes.contains(c));
        if more.is_empty() {
            return compile_with(src, &self.registry, &self.options);
        }
        let mut manifest = self.registry.0.clone();
        crate::pages::add_classes(&mut manifest, more);
        compile_with(src, &InMemory(manifest), &self.options)
    }
}

/// The place of the error of a page whose list cannot be read.
const UNREAD: &str = "/meta/pages/from";

/// One compiled file of a site: the layout (route None) or a page.
struct Compiled {
    label: String,
    page: Option<crate::pages::Page>,
    result: CompileResult,
}

/// Compiles the layout and every page of a site: each page with the layout's components and state added, and every link
/// checked against the routes (UI4010). Returns the files and `id@version` of the registry. With `some`, a page whose list cannot
/// be read is one file with an error, and the others go on (links are not checked then: its pages are not known).
fn compile_site(p: &Project, some: bool) -> Result<(Vec<Compiled>, String, Vec<crate::pages::Page>), String> {
    let here = Path::new(".");
    let (pages, unread) = if some { crate::pages::discover_some(here)? } else { (crate::pages::discover(here)?, vec![]) };
    let routes: Vec<String> = pages.iter().map(|pg| pg.route.clone()).collect();
    let known = unread.is_empty();
    let links = |src: &str, pdir: &str| if known { crate::pages::check_links(src, &routes, pdir) } else { vec![] };
    let mut out: Vec<Compiled> = unread
        .into_iter()
        .map(|(file, e)| {
            let label = crate::pages::label(here, &file);
            let e = e.strip_prefix(&format!("{label}: ")).unwrap_or(&e).to_string();
            // a page in Markdown is one page; a list's file makes many
            // (the error of a Markdown page is in its front matter, at no place in a document)
            let (code, why, at) = if file.extension().is_some_and(|x| x == "md") { ("UI1001", e, "") } else { ("UI4011", format!("{e}. Its pages are left out; save a file to try again"), UNREAD) };
            Compiled { label, page: None, result: CompileResult { diagnostics: vec![agui_types::Diagnostic::error(code, why, at)], artifact: None } }
        })
        .collect();
    // read once, not for every page again
    let (ready, shared) = (Ready::of(p)?, crate::pages::Shared::read(here));
    let pdir = crate::pages::dir_name(here);
    let layout = crate::pages::dir(here).join(crate::pages::LAYOUT);
    if layout.is_file() {
        let src = std::fs::read_to_string(&layout).map_err(|e| format!("cannot read {}: {e}", layout.display()))?;
        let merged = shared.merge(&src);
        let mut result = ready.compile(&merged.text);
        merged.explain(&mut result.diagnostics);
        result.diagnostics.extend(links(&src, &pdir));
        result.diagnostics.extend(crate::pages::check_head(here, &src));
        out.push(Compiled { label: crate::pages::label(Path::new("."), &layout), page: None, result });
    }
    // (pages of one file have the same mistakes: they are said once)
    let mut broken: Option<&Path> = None;
    for pg in &pages {
        if pg.made.is_some() && broken == Some(pg.file.as_path()) {
            continue;
        }
        let src = pg.source()?;
        let merged = shared.merge(&src);
        let mut result = ready.compile(&merged.text);
        merged.explain(&mut result.diagnostics);
        pg.explain(&mut result.diagnostics);
        result.diagnostics.extend(links(&src, &pdir));
        result.diagnostics.extend(crate::pages::check_head(here, &src));
        if result.diagnostics.iter().any(|d| d.is_error()) {
            result.artifact = None;
            broken = Some(&pg.file);
        }
        out.push(Compiled { label: format!("{} ({})", crate::pages::label(Path::new("."), &pg.file), pg.route), page: Some(pg.clone()), result });
    }
    // links in the shared folders (a component's template, an API's nav.go) must reach a page too; checked once per file
    for key in ["components", "api", "state"] {
        for f in crate::pages::json_files(&crate::pages::shared_dir(here, key)) {
            let src = std::fs::read_to_string(&f).unwrap_or_default();
            let diagnostics = links(&src, &pdir);
            if !diagnostics.is_empty() {
                out.push(Compiled { label: crate::pages::label(Path::new("."), &f), page: None, result: CompileResult { diagnostics, artifact: None } });
            }
        }
    }
    Ok((out, ready.label, pages))
}

/// Held while the screen editor writes and checks a file, and while `agui dev` builds: a build never sees a change the
/// compiler is still checking (and maybe putting back).
pub static BUILD_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());

/// Every error of the project now (one line each: file, code, place, message) and the report of them, as `agui check` prints
/// it. The screen editor compares this before and after a change.
pub fn check_all() -> Result<(Vec<String>, String), String> {
    let p = config()?;
    let files: Vec<(String, CompileResult)> = if p.pages {
        compile_site(&p, true)?.0.into_iter().map(|f| (f.label, f.result)).collect()
    } else {
        vec![(p.doc.clone(), compile_project(&p)?.0)]
    };
    let (mut lines, mut report) = (vec![], String::new());
    for (label, r) in files {
        let errors: Vec<&agui_types::Diagnostic> = r.diagnostics.iter().filter(|d| d.is_error()).collect();
        if errors.is_empty() {
            continue;
        }
        report.push_str(&format!("== {label}\n"));
        for d in errors {
            lines.push(format!("{label} {} {} {}", d.code, d.pointer, d.message));
            report.push_str(&crate::human(d));
        }
    }
    Ok((lines, report))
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
    let (result, _) = match config().and_then(|_| compile_project(p)) {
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
/// page, the good artifacts by path, the routes table, whether the list of every `[slug].json` was read).
fn dev_build_site(p: &Project) -> (bool, String, Vec<(String, String)>, Option<String>, bool) {
    let (files, _, pages) = match config().and_then(|_| compile_site(p, true)) {
        Ok(r) => r,
        Err(e) => {
            eprintln!("agui: {e}");
            return (false, e, vec![], None, true);
        }
    };
    let (mut ok, mut text, mut arts) = (true, String::new(), vec![]);
    let complete = !files.iter().any(|f| f.page.is_none() && f.result.diagnostics.iter().any(|d| d.pointer == UNREAD || (d.code == "UI1001" && f.label.ends_with(".md"))));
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
        eprintln!("ok: {} page(s) -> {}/{}/ ({})", pages.len(), p.out_dir().display(), "pages", some_of(&pages.iter().map(|pg| pg.route.clone()).collect::<Vec<_>>()));
    }
    (ok, text, arts, Some(crate::pages::routes_json(Path::new("."), &pages, &crate::pages::shared_state_names(Path::new(".")))), complete)
}

/// The first addresses of a long list, for the terminal.
fn some_of(routes: &[String]) -> String {
    const SHOWN: usize = 20;
    let more = if routes.len() > SHOWN { format!(" and {} more", routes.len() - SHOWN) } else { String::new() };
    format!("{}{more}", routes.iter().take(SHOWN).cloned().collect::<Vec<_>>().join(", "))
}

/// The files `agui dev` watches in a site: everything in pages/ (a new page shows at once) and a local registry file.
fn site_files(p: &Project) -> Vec<String> {
    fn walk(d: &Path, out: &mut Vec<String>) {
        let Ok(rd) = std::fs::read_dir(d) else { return };
        for e in rd.flatten() {
            let path = e.path();
            if path.is_dir() {
                walk(&path, out);
            } else if path.extension().is_some_and(|x| x == "json" || x == "md") {
                out.push(path.display().to_string());
            }
        }
    }
    let mut v = vec![];
    walk(&crate::pages::dir(Path::new(".")), &mut v);
    for key in ["components", "api", "state"] {
        walk(&crate::pages::shared_dir(Path::new("."), key), &mut v);
    }
    // a page for each item of a list: a new item is a new page
    if crate::pages::any_made(Path::new(".")) {
        walk(&crate::data::dir(Path::new(".")), &mut v);
        // and the Markdown files of content/
        for list in std::fs::read_dir(crate::markdown::dir(Path::new("."))).into_iter().flatten().flatten().filter(|e| e.path().is_dir()) {
            v.extend(std::fs::read_dir(list.path()).into_iter().flatten().flatten().map(|e| e.path()).filter(|p| p.extension().is_some_and(|x| x == "md")).map(|p| p.display().to_string()));
        }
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
            let (ok, text, arts, routes, complete) = dev_build_site(&p);
            let mut st = state.lock().unwrap();
            st.version += 1;
            st.ok = ok;
            st.report = text;
            // a page with errors keeps its last good version on the page
            st.pages.extend(arts);
            // (the pages of a list that cannot be read now stay, as they were)
            if routes.is_some() && (complete || st.routes.is_none()) {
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
    let lists = crate::data::lists(Path::new("."));
    if p.pages && !lists.is_empty() {
        let at: Vec<String> = lists.iter().map(|n| format!("{}/{n}", crate::data::PREFIX)).collect();
        eprintln!("  Data API: {} (from {}/, saved on every change)", at.join(", "), crate::data::dir(Path::new(".")).strip_prefix(".").unwrap_or(Path::new("data")).display());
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
        let md = crate::markdown::dir(Path::new("."));
        let what = if md.is_dir() { format!("{what}, {}/", md.strip_prefix(".").unwrap_or(&md).display()) } else { what };
        eprintln!("\n  watching {what} and {}: the page updates on every save (Ctrl-C to stop)\n", p.registry);
    } else {
        eprintln!("\n  watching {}: the page updates on every save (Ctrl-C to stop)\n", watched.join(", "));
    }
    let mut seen: Vec<Option<SystemTime>> = watched.iter().map(|f| stamp(f)).collect();
    let (mut conf_seen, mut conf_problem): (_, Option<String>) = (stamp("agui.json"), None);
    let mut hosts_seen = listed_hosts();
    loop {
        std::thread::sleep(Duration::from_millis(300));
        let _build = BUILD_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        let list = files();
        let now: Vec<Option<SystemTime>> = list.iter().map(|f| stamp(f)).collect();
        // agui.json: a mistake in it shows at once, and goes when it is fixed (a good one that was good is not a reason to
        // build again: the editor's themes are shown by the page itself)
        let conf = stamp("agui.json");
        let mut conf_changed = false;
        // (a mistake can also be mended elsewhere: the script it names is in public/ now)
        if conf != conf_seen || conf_problem.is_some() {
            conf_seen = conf;
            let problem = config().err();
            conf_changed = problem != conf_problem;
            conf_problem = problem;
            // another list of servers changes which links and pictures are allowed
            let hosts = listed_hosts();
            if hosts.is_some() && hosts != hosts_seen {
                conf_changed = true;
                hosts_seen = hosts;
            }
        }
        if conf_changed && list == watched && now == seen {
            eprintln!("\n-- agui.json changed");
            rebuild(&state);
        } else if list != watched || now != seen {
            let which: Vec<&str> = if list != watched { vec!["the list of pages"] } else { list.iter().zip(now.iter().zip(&seen)).filter(|(_, (a, b))| a != b).map(|(f, _)| f.as_str()).collect() };
            eprintln!("\n-- {} changed", which.join(", "));
            watched = list;
            seen = now;
            rebuild(&state);
        }
    }
}

/// `agui start`: serves the built site (dist/) and the data API, for running the app for real (no Node, no other server).
/// The port is --port, else the PORT variable (then it listens on every address, as hosts like Render and Fly expect), else 4400.
pub fn start(args: &[String]) -> Result<ExitCode, String> {
    let p = config()?;
    if !p.pages {
        return Err("agui start serves a site with pages (src/pages/): this project has one screen. Host dist/ on any static server instead".into());
    }
    let out = p.out_dir();
    // --edit: people who know the edit password change the site on its pages; it is built now and after every change
    let edit = args.iter().any(|a| a == "--edit");
    if edit {
        crate::edit::password()?;
        let arts = build_for_edit()?;
        web::set_edit_artifacts(arts);
    }
    if !out.join("index.html").is_file() {
        return Err(format!("no site in {}/ yet: run agui build first", out.display()));
    }
    let env_port = std::env::var("PORT").ok().filter(|v| !v.is_empty());
    let port = match crate::flag(args, "--port").or(env_port.clone()) {
        Some(v) => Some(v.parse::<u16>().ok().filter(|n| *n > 0).ok_or(format!("the port needs a number from 1 to 65535, not {v:?}"))?),
        None => None,
    };
    let host: std::net::IpAddr = match crate::flag(args, "--host") {
        Some(h) if h == "localhost" => std::net::Ipv4Addr::LOCALHOST.into(),
        Some(h) => h.parse().map_err(|_| format!("--host needs an IP address such as 127.0.0.1 or 0.0.0.0, not {h:?}"))?,
        None if env_port.is_some() => std::net::Ipv4Addr::UNSPECIFIED.into(),
        None => std::net::Ipv4Addr::LOCALHOST.into(),
    };
    let (listener, port) = web::listen(host, port)?;
    let shown = if host.is_unspecified() { "localhost".to_string() } else { web::shown_host(host) };
    crate::banner::print();
    eprintln!("  {}", crate::banner::purple("App server"));
    eprintln!("  Local:    http://{shown}:{port}/   (the site in {}/)", out.display());
    let lists = crate::data::lists(Path::new("."));
    if !lists.is_empty() {
        let at: Vec<String> = lists.iter().map(|n| format!("{}/{n}", crate::data::PREFIX)).collect();
        eprintln!("  Data API: {} (saved on every change)", at.join(", "));
    }
    if edit {
        eprintln!("  Edit:     http://{shown}:{port}/__agui/login   (the password in AGUI_EDIT_PASSWORD; changes are written to src/ and the site is built again)");
    }
    eprintln!("\n  Ctrl-C to stop\n");
    web::start(listener, std::path::PathBuf::from("."), out, edit);
    Ok(ExitCode::SUCCESS)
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
    crate::baked::bake(Path::new("."), &mut artifact)?;
    artifact.strip();
    let text = serde_json::to_string(&artifact).unwrap();
    let dir = p.out_dir();
    let name = p.artifact_name();
    let bytes = web::write_site(&dir, &name, &text, &crate::pages::head_of_document(Path::new(&p.doc)))?;
    eprintln!("ok: {} nodes -> {} ({})", artifact.nodes.len(), dir.join(&name).display(), artifact.content_hash);
    eprintln!(
        "ok: built {d}/ ({files} files and those of public/, {kb} KB): index.html, {name} and agui/ (the runtime).\n    Host the folder on any static server, for example: npx serve {d}",
        d = dir.display(),
        files = web::assets().count() + 3,
        kb = bytes.div_ceil(1024)
    );
    crate::pages::note_picture(Path::new("."), &[Path::new(&p.doc).to_path_buf()])?;
    Ok(ExitCode::SUCCESS)
}

/// `agui start --edit`: builds the site into dist/ as `agui build` does (for every visitor), and returns the pages' artifacts
/// with their source pointers (for the editors' page, so a click finds its place in the files).
pub fn build_for_edit() -> Result<Vec<(String, String)>, String> {
    let p = config()?;
    // what other servers say now, not at the last change
    crate::baked::forget();
    let (files, _, pages) = compile_site(&p, false)?;
    let mut report = String::new();
    for f in &files {
        let errors: Vec<&agui_types::Diagnostic> = f.result.diagnostics.iter().filter(|d| d.is_error()).collect();
        if !errors.is_empty() {
            report.push_str(&format!("== {}\n", f.label));
            errors.iter().for_each(|d| report.push_str(&crate::human(d)));
        }
    }
    if !report.is_empty() {
        return Err(format!("the site has errors, so it was not built:\n{report}"));
    }
    let (mut full, mut arts) = (vec![], vec![]);
    for f in files {
        if let (Some(pg), Some(a)) = (f.page, f.result.artifact) {
            full.push((pg.artifact.clone(), serde_json::to_string(&a).unwrap()));
            let mut stripped = a;
            crate::baked::bake(Path::new("."), &mut stripped).map_err(|e| format!("{}: {e}", f.label))?;
            stripped.strip();
            arts.push((pg.artifact.clone(), serde_json::to_string(&stripped).unwrap()));
        }
    }
    let routes: Vec<String> = pages.iter().map(|pg| pg.route.clone()).collect();
    web::write_site_pages(&p.out_dir(), &routes, &crate::pages::routes_json(Path::new("."), &pages, &crate::pages::shared_state_names(Path::new("."))), &arts)?;
    Ok(full)
}

/// `agui build` for a site: nothing is written unless every page and the layout compile and every link reaches a page.
fn build_pages(p: &Project) -> Result<ExitCode, String> {
    let (files, _, pages) = compile_site(p, false)?;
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
            crate::baked::bake(Path::new("."), &mut a).map_err(|e| format!("{}: {e}. Nothing written", f.label))?;
            a.strip();
            arts.push((pg.artifact.clone(), serde_json::to_string(&a).unwrap()));
        }
    }
    let dir = p.out_dir();
    let routes: Vec<String> = pages.iter().map(|pg| pg.route.clone()).collect();
    let bytes = web::write_site_pages(&dir, &routes, &crate::pages::routes_json(Path::new("."), &pages, &crate::pages::shared_state_names(Path::new("."))), &arts)?;
    eprintln!(
        "ok: built {d}/ ({n} page(s): {list}; {kb} KB): an index.html per page, routes.json, pages/ and agui/ (the runtime).\n    Host the folder on any static server, for example: npx serve {d}",
        d = dir.display(),
        n = pages.len(),
        list = some_of(&routes),
        kb = bytes.div_ceil(1024)
    );
    let mut named: Vec<std::path::PathBuf> = pages.iter().map(|pg| pg.file.clone()).collect();
    named.push(crate::pages::dir(Path::new(".")).join(crate::pages::LAYOUT));
    crate::pages::note_picture(Path::new("."), &named)?;
    Ok(ExitCode::SUCCESS)
}

/// `agui test` for a site: the layout and every page compile with no errors and no warnings, every link reaches a page, and
/// every page runs.
fn test_pages(p: &Project) -> Result<ExitCode, String> {
    let (files, label, _) = compile_site(p, false)?;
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
