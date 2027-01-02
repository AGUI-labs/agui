---
title: CLI reference
description: The agui command: check, build, registry check, and dev, test and build in a project, with every flag.
group: Reference
order: 24
---

# CLI reference


## What you will learn

- Find every flag of `agui check`, `agui build` and `agui registry check`.
- Run a project in dev mode (local server and port), test it, and build it for production.

```
agui check <doc.json | -> [--registry <manifest | link>] [--offline] [--allow-host <host>]... [--deny-external] [--json]
agui build <doc.json | -> [--registry <manifest | link>] [--offline] [--allow-host <host>]... [--strip] [--pretty] -o <artifact.json>
agui registry check <manifest | link> [--examples <file.json>] [--offline] [--json]
agui ssr <artifact.json | -> [-o <out.html>] [--json]
agui dsl <page.txt | page.json | -> [-o src/pages/<name>.json]
agui init <folder>
agui dev [--port <n>] [--host <address>] [--once]    (in a project folder)
agui test                                             (in a project folder)
agui build                                            (in a project folder, no document path)
agui update [--check]
```

The exit code is 1 when there are errors, 0 otherwise.

| Flag | Meaning |
|---|---|
| `-` instead of a file | Read the document from stdin (for scripts and agents) |
| `--registry` | A manifest file or an `https://` link. Add `#sha256=<hex>` to a link to pin it. Without it the document's `meta.registry` is used |
| `--offline` | Use the cached copy of a linked registry, never the network |
| `--allow-host` | A server the document may contact. Repeat it, or use `*.example.com`. Also read from `AGUI_ALLOW_HOSTS` (comma separated) |
| `--deny-external` | No address on another server at all. Also `AGUI_DENY_EXTERNAL=1` |
| `--json` | One JSON object on stdout: `ok`, `errors`, `warnings`, `specVersion`, `registry {id, version, hash}`, `diagnostics[]` |
| `--strip` | (build) drop the source map and generated keys: use it for what ships to the runtime |
| `--pretty` | (build) indented artifact |
| `--examples` | (registry check) every example must compile and every component must be used by one |

## A project: dev, test and build

`agui init [folder] [--template basic|base|tailwind|landing|server] [--yes]` writes a starter site. In a terminal it asks for the folder (when none is given) and the template, with the arrow keys; `--yes`, or no terminal (CI, AI agents), never asks and takes `basic`. The folder's name becomes the app's name (`my-shop` is "My Shop") in the layout and the README. Templates: `basic`, `base` (a layout and one page), `tailwind` (a home page in Tailwind classes; every template can use any Tailwind class, agui writes the CSS, no npm), `landing` (a product page), `server` (the data API: `data/users.json` is `/api/users`, served and saved by agui, no Node); see [Templates and a server of your own](tutorial-templates.md). The basic template is (`src/pages/` with a layout and four pages, `src/components/`, `src/state/`, `src/api/`, `src/styles.css`, `public/logo.png`, `agui.json`, `registry/manifest.json`, `README.md`, and the notes, skill and MCP configs for AI agents) and refuses a folder that already has an `agui.json`, `ui.json`, `pages/` or `src/pages/`. Inside that folder, the commands read `agui.json`: `registry`, `out`, `allowHosts`, `pages` (default `src/pages`, or `pages` when only that exists), `styles` (default `src/styles.css`), `public` (default `public`), `components`, `state` and `api` (default `src/components`, `src/state`, `src/api`), and `document` for a project with one document and no pages.

**Pages.** With a `src/pages/` folder, each file is a page and its path is its address: `src/pages/index.json` is `/`, `src/pages/about.json` is `/about`, `src/pages/docs/index.json` is `/docs`, `src/pages/docs/start.json` is `/docs/start` (names: lower-case letters, digits, `-`). `src/pages/layout.json` is not a page: its `components` (like `Layout`, with `{"kind":"slot"}` where the page goes) and `state` are added to every page; what a page defines itself wins. A link to a page is its address, in an `href` (or `...Href`) prop or a `nav.go` action; the page changes without a reload. Every link that starts with `/` and has no file extension must name a page, or it is error UI4010 with `didYouMean` and `allowed`. `agui check src/pages/x.json` (and the MCP `agui_check`) applies both, and takes the registry from `agui.json` when the page names none.

**Title, description and picture.** `meta.title`, `meta.description` and `meta.image` of a page (else the layout's) are written in the page's HTML by `agui build`: the title, the description and the Open Graph tags a shared link shows. `routes.json` lists them under `meta`, so the tab's title follows the page. `agui.json` `"url"` (`"https://shop.example.com"`) is where the site is: with it the tags have whole addresses and the page a canonical link. A mistake is UI4011. A project with one document has the same: its own `meta`, and its `public/` is served and copied too.

**Shared files.** Every component in `src/components/*.json` (`{"components": {...}}`) is added to every page. A state in `src/state/*.json` (`{"state": {...}}`) is added to a page that uses it, and is global: `agui dev` and `agui build` keep its value while the person moves between pages (`routes.json` lists it under `sharedState`). A file in `src/api/` (`state`, `resources`, `mutations`) is added whole to a page that uses one of its states, resources or mutations, so a page that uses none of it sends no request. What a page (or the layout) defines itself wins. UI3009 and UI3010 are not reported for a shared state on a page, and any other diagnostic about a shared part ends with `(in src/api/users.json)`. Links in shared files are checked too (UI4010).

**The data API (a backend with no code).** Each file `data/<name>.json`, a list of objects with an `id`, is an API at `/api/<name>` in `agui dev` and `agui start`: `GET /api/<name>` the list, `GET /api/<name>/<id>` one item, `POST` adds the JSON object sent (agui gives the `id`, answers 201 and the item), `PUT` replaces an item (it keeps its id), `PATCH` changes only the fields sent, `DELETE` removes it. Every change is written back to the file. A body must be one JSON object, at most 1 MB. The folder is `agui.json` `"data"`, else `data`. Only lists whose file exists are served: add `data/orders.json` (`[]`) and `/api/orders` exists. A folder of Markdown files, `content/<name>/`, is `/api/<name>` too, read only (see [Markdown pages](tutorial-pages.md#markdown-pages)). The `server` template uses it.

**A server of your own.** A resource or mutation `url` may be a path on the same site, like `/api/users` (no host, so no `allowHosts`). In `agui dev`, `agui.json` `"proxy": { "/ext": "http://localhost:8787" }` sends every address under `/ext` (method, body, `content-type`, `accept`, `authorization` and `cookie`) to that server, in any language, and passes its answer back; a server that does not answer is a 502 that says so. A list in `data/` answers first. Online, the server that hosts `dist/` answers those addresses itself.

**Live reload.** The page `agui dev` serves keeps one Server-Sent Events stream open (`/__agui/events`); the server sends the build state on it after every build. `/__agui/status` gives the same state once, as JSON.

**Styles and public files.** `src/styles.css` is served at `/styles.css` and loaded on every page before the components' CSS (plain rules still win over the components' layered CSS). Its class names are added to the classes the registry allows, so `"class": "panel"` passes and a misspelled one is UI2016 with `didYouMean`. Files in `public/` are served and built as they are: `public/logo.png` is `/logo.png`.

| Mode | Command | What it does |
|---|---|---|
| Dev | `agui dev` | Builds every page (or the one document) to `dist/`, starts a local server at `http://localhost:4400` that shows the site at every page's address, and builds again each time a page, the layout, a shared file, `src/styles.css` (or a local registry file) is saved or a page is added. The open page updates by itself. Errors show in the terminal and in the developer tools, and the page keeps the last version that worked. The page also has the developer tools (the AGUI button at the bottom left): see [Developer tools](#developer-tools) |
| Test | `agui test` | The layout and every page (or the one document) must compile with no errors **and no warnings**, every link must reach a page, and the runtime must build its first screen (with the Native kit it is also rendered to HTML; a new project uses solidUI, which is run but not rendered here). Exit code 1 if not, for CI |
| Start | `agui start [--port <n>] [--host <address>] [--edit]` | Runs the app for real with nothing else installed: serves the built site (`dist/`, run `agui build` first) and the data API. Every page address gets its `index.html`; an address that is no page is answered 404 with `404.html`. The port is `--port`, else the `PORT` variable (then it listens on every address, as hosts like Render and Fly expect), else 4400. Files go compressed (brotli, else gzip) to a browser that takes it; the runtime and the components (`/agui/<version>/...`) are kept by the browser for good, and the rest is asked again on each visit and answered 304 (no body) when it did not change, so a second visit downloads a few KB. A connection stays open for the browser's next request (keep-alive). `--edit` (with `AGUI_EDIT_PASSWORD` set, at least 8 characters): people who log in at `/__agui/login` change the site on its pages; each change is written to `src/` and the site is built again ([the guide](tutorial-edit.md)) |
| Build | `agui build` | Writes the site to `dist/`: an `index.html` for every page (`about/index.html`, so `/about` works on any static host), with its first screen in the HTML, so it shows [before its script](tutorial-pages.md#the-page-is-there-before-its-script) and [search engines](tutorial-pages.md#search-engines-and-readers-without-javascript) can read it, `404.html` (from `src/pages/404.json` when there is one), `search.json` for [a search box](tutorial-pages.md#a-search-box-for-your-site), with `"url"` in `agui.json` a `sitemap.xml` and a `robots.txt`, `routes.json`, `styles.css`, the files of `public/`, the stripped artifacts in `pages/` and `agui/<version>/` (named by its content, so a host may keep it for good; older version folders are removed) (the runtime, its wasm, the solidUI components and the Native kit's styles). It ships no font files: pages use the computer's own fonts until you set one (see [Fonts](tutorial-pages.md#fonts)). Any static host can serve it Each page asks in its `<head>` for what it needs at once (its artifact, the runtime and its wasm, the stylesheets, the code of the components it draws), so the browser fetches them side by side. |
| TextDSL | `agui dsl <page.txt \| page.json \| -> [-o src/pages/<name>.json]` | For AI agents with a shell. [TextDSL](reference-text.md) becomes JSON; with `-o` it is saved as a page of the project, once it compiles (a page that is there already is changed only where it differs). A JSON page becomes TextDSL. `-` reads what is piped in. Exit code 1 when there are errors, and then nothing is written |
| MCP | `agui mcp` | AGUI as an MCP server on stdio, for Claude Code, Codex, Cursor, Gemini CLI and other MCP clients: `agui_language`, `agui_components`, `agui_component`, `agui_read`, `agui_edit`, `agui_dsl`, `agui_check`. `agui_dsl`, `agui_read` and `agui_edit` make, show and change the pages in `src/` in [TextDSL](ai-agents.md#make-and-change-pages-in-textdsl). Uses the registry of the nearest `agui.json` (solidUI outside a project). `agui init` writes the configs that start it |

Options of `agui dev`:

| Option | Meaning |
|---|---|
| (none) | Port 4400 on `localhost` only. If it is taken, the next free port (up to 4419), with a note: `port 4400 is in use, using 4401` |
| `--port <n>` | Exactly this port; if it is taken, `agui dev` stops with a message (exit code 2) |
| `--host 0.0.0.0` | Also open the server to other devices on the network; a `Network:` line shows the address. `--host` takes an IP address |
| `--once` | Build once and exit (1 on errors), no server |

The dev server answers only the page, the artifact, the runtime files and `/__agui/status` (which the page asks every 0.4 seconds): no other file of the folder is served, and only `GET` and `HEAD` are answered. It is a tool for your own computer; for production use `agui build`. The page has components for the registries `minimal-ui` (styled) and `solidui` (without solidUI's styles); for another registry, show the artifact in your own app.

## Update agui

`agui update` puts the newest agui in place of the one you run. When there is a release on GitHub, its ready binary for your computer is downloaded, checked against its checksum, run once, and only then put in place: no Rust needed. One line shows how far it is in percent. It also replaces your file when the files of a version were replaced without a new number. When there is no release for your computer, the newest code is built with cargo, which takes a few minutes. An `agui` you built from the code with cargo is changed only when there is a release with a higher version. If something goes wrong the old one stays, and the exit code is 1.

`agui update --check` only says whether there is a newer one. An `agui dev` that is running goes on with the old one until you start it again.

## Server rendering

`agui ssr` runs a built artifact once and writes its first screen as HTML, for server rendering. With the Native kit (registry `minimal-ui`) it is the same HTML the browser makes. With solidUI or another registry it is what the components say, as plain headings, paragraphs, links, pictures, lists and tables: the words for search engines, not the look. Nothing is fetched: a resource that starts on mount shows its loading state, and the CLI lists it on stderr (or under `pending` with `--json`). See [Run AGUI in your own app](tutorial-embed.md).

## The JSON report

```json
{
  "ok": false, "errors": 1, "warnings": 0, "specVersion": "1",
  "registry": { "id": "solidui", "version": "0.3.0", "hash": "..." },
  "diagnostics": [
    { "code": "UI2001", "severity": "error", "message": "Component 'Buton' is not in registry 'solidui'",
      "pointer": "/root/children/1/name", "hint": { "didYouMean": "Button", "available": ["Accordion", "..."] } }
  ]
}
```

`pointer` is a JSON Pointer (RFC 6901) to the exact place. `hint` may carry `didYouMean`, `allowed`, `expected`, `fix` or `example`.

## Other tools in the repository

| Tool | What it does |
|---|---|
| `node tools/agent-loop.ts "prompt"` | Prompt to checked document with any OpenAI-compatible model |
| `node tools/mcp/server.ts` | MCP server for Claude Desktop, Cursor and others |
| `node tools/studio/server.ts` | Local prompt-to-preview Studio (uses the `claude` CLI) |
| `node packages/web/test.mjs` | Browser tests of the runtime (needs Chrome) |

## Next

[Get started](getting-started.md) uses the commands step by step. [Error codes](reference-diagnostics.md) explains what they print.

## Developer tools

A page in `agui dev` has a toolbar at the bottom left ([the guide](tutorial-devtools.md) walks through it with pictures). Each icon opens its tool in a window over the page; the button at the window's top right makes it fill the screen. A built site (`agui build`, `agui start`) has none of it.

| Tool | Shows |
|---|---|
| Edit | Click a part to select it, double-click a text to change it. Change props in a form, add a component (before, after, inside), drag it to another place, move it up or down, copy, remove, edit its JSON, undo (Cmd/Ctrl+Z). Every change is written to `src/` after the compiler checks it; a change it refuses is not written. A part that repeats (a card of a list, a part of a shared component) changes only the one clicked: that item of the list (in its file, or in `data/` for the data API; a list from another server is not changed here), or that use's props; the design of every copy waits behind its own button. [The guide](tutorial-edit.md). |
| Errors | The compiler's messages when a save has errors. It opens by itself and closes when the save is good again; the page keeps its last good version. |
| Server calls | Every resource and mutation, newest first: the method and URL, ok or failed, the time. Click one for its request body and its answer. A page that opened again shows "cache": the answer came from the cache. With nothing selected, the cache: each URL, how old its answer is, and a button to empty it. |
| Reactivity graph | Three columns: what writes a state (an event like `Input.change`, a resource, a mutation), the states with their values, and what reads them (a component's prop, a text, a `visible` condition, a list). Lines join them. Click a state to light its lines, see who writes and reads it, and change its value (JSON of its type: `"Ada"`, `3`, `true`, a list; another type is refused with the reason). Type in the filter to narrow it. |
| Components | The tree the page drew, components by name with their label or text, and the elements a Box became. Open and close rows; hover one to see it on the page; click it for its props. The filter finds a component, a prop or a text. |
| Events | What the person did: the component, the event (`press`, `change`...) and its payload. |
| Page source | The file of the open page, as JSON or as [TextDSL](reference-text.md), with its length and a Copy button. It follows you to the next page and shows a save at once. |

The red badge on Errors and the orange one on Server calls (a request on its way) show without opening anything. The toolbar remembers which tool was open for the next reload.
