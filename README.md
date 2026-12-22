<h1 align="center"><img src="docs/assets/agui-logo.png" alt="" width="44" height="44" align="absmiddle"/> AGUI</h1>

<p align="center">
  <b>A JSON UI language that AI agents write, a Rust compiler that checks it, and a Rust runtime that runs it.</b><br/>
  The agent never picks a framework. Every mistake comes back with a path and a fix.
</p>

<p align="center">
  <img src="docs/assets/pipeline.svg" alt="Person asks an AI agent. The agent writes AGUI JSON. The Rust compiler checks it against the component registry and sends errors back until it is valid. The Rust runtime then runs it and draws your own components." width="100%"/>
</p>

When a document is wrong, the compiler answers with the error, the JSON path and a fix. An agent reads it, fixes its own document, and checks again. That loop is the product.

## Contents

- [Why AGUI](#why-agui)
- [What a document looks like](#what-a-document-looks-like)
- [Quick start](#quick-start): [what you need](#what-you-need), [way 1: install the `agui` command](#way-1-install-the-agui-command), [way 2: clone this repository](#way-2-clone-this-repository), [if something goes wrong](#if-something-goes-wrong), [dev, test and build](#dev-test-and-build)
- [Commands](#commands)
- [Connect an AI agent](#connect-an-ai-agent)
- [Run it in a web page](#run-it-in-a-web-page)
- [Components and registries](#components-and-registries)
- [Safety](#safety)
- [Evidence](#evidence)
- [Documentation](#documentation)
- [Develop and test](#develop-and-test)
- [Repository layout](#repository-layout)
- [Status](#status)

## Why AGUI

When an AI writes React or HTML, it must choose a framework, can do anything a web page can do, and gets errors written for humans. When it writes AGUI:

| | AI writes framework code | AI writes AGUI |
|---|---|---|
| **Framework** | The model decides | You decide once (DOM, Solid, React...) |
| **Power** | Anything a page can do | Only what the registry and the language allow |
| **Errors** | Free text | Code + JSON Pointer + `didYouMean` / `allowed` |
| **Checked** | When it runs | Before anything runs, in milliseconds |
| **Secrets and servers** | Up to the model | Compiler rules: no password in a URL, allowed hosts only |

## What a document looks like

A counter, with no JavaScript in it:

```json
{
  "specVersion": "1",
  "state": { "count": { "type": "number", "initial": 0 } },
  "root": {
    "kind": "component", "name": "Column",
    "children": [
      { "kind": "component", "name": "Text",
        "props": { "text": { "fn": "concat", "args": ["Count: ", { "bind": "state.count" }] } } },
      { "kind": "component", "name": "Button", "props": { "label": "Add" },
        "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc" }] } }
    ]
  }
}
```

| Piece | What it does |
|---|---|
| `state` | What the UI remembers (`string`, `number`, `boolean`, `array`) |
| `{ "bind": "state.count" }` | Shows state; updates when it changes |
| `{ "fn": "concat", ... }` | One of 17 pure functions (math, compare, text, `if`) |
| `on.press` | Events run **actions**: `state.set`, `state.update`, `list.*`, `nav.go`, `resource.refetch` |
| `visible`, `each`, `resources` | Show/hide, repeat over a list, load data from an https API |

<p align="center">
  <img src="docs/assets/docs-live-example.png" alt="The documentation site: the counter as editable JSON on the left, the running UI on the right" width="92%"/>
</p>

## Quick start

There are two ways to start. Pick one:

| Way | Choose it when | What you get |
|---|---|---|
| **[1. Install the `agui` command](#way-1-install-the-agui-command)** | You want to write and check AGUI documents in your own folder (by hand, in scripts, or with an AI agent) | The `agui` command on your computer and a starter project made by `agui init` |
| **[2. Clone this repository](#way-2-clone-this-repository)** | You want to see a UI running in the browser, read the docs offline, or change AGUI itself | Everything: the compiler, a ready example web app, the docs site and the tests |

Nothing is published to crates.io or npm yet, and the repository is private: both ways need access to `AGUI-labs/agui` on GitHub.

### What you need

| Tool | Needed for | Install |
|---|---|---|
| **Git** | Getting the code | [git-scm.com](https://git-scm.com) |
| **Rust** (stable, developed on 1.97) | The `agui` command. **Required** for both ways | macOS and Linux: `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \| sh`. Windows: [rustup.rs](https://rustup.rs) |
| **Node.js 22.18+** or **Bun** | Way 2 only: building and serving the example app and the docs site | [nodejs.org](https://nodejs.org) or [bun.sh](https://bun.sh) |

Check that they work (open a new terminal after installing Rust):

```sh
git --version
cargo --version    # cargo comes with Rust
node --version     # Way 2: v22.18.0 or newer (or: bun --version)
```

### Way 1: install the `agui` command

**Step 1. Install it.** Cargo downloads the code, builds it (about a minute) and puts `agui` in `~/.cargo/bin`, which rustup already added to your `PATH`:

```sh
cargo install --git https://github.com/AGUI-labs/agui agui-cli
```

If you already have a clone, run `cargo install --path crates/agui-cli` inside it instead.

**Step 2. Check it runs.** With no arguments it prints its usage:

```sh
agui
```

**Step 3. Create a project.** Like `bun create`, one command writes a small project that compiles at once:

```sh
agui init my-app
cd my-app
```

```
my-app/
├── ui.json                  the screen, written in AGUI (a name field, a greeting and a counter)
├── agui.json                which document, which registry, where the output goes, allowed servers
├── registry/manifest.json   the components ui.json may use (the Native kit)
└── README.md
```

**Step 4. Check the screen.**

```sh
agui check ui.json
```

```
ok: no errors (0 warning(s))
```

**Step 5. Make a mistake on purpose.** Open `ui.json`, change `"Input"` to `"Inptu"`, and check again:

```
error[UI2001]: Component 'Inptu' is not in registry 'minimal-ui'
  --> /root/children/0/name
  = did you mean "Input"?

1 error(s). Nothing written.
```

The error says **where** (`/root/children/0/name`) and **what to do** (`Input`). An AI agent reads the same answer and fixes its own document. Put `"Input"` back.

**Step 6. Run it in dev mode.**

```sh
agui dev
```

```
ok: 5 nodes -> dist/ui.artifact.json (sha256:54b0...)

  AGUI dev server
  Local:    http://localhost:4400/
  Network:  use --host 0.0.0.0 to open it to other devices

  watching ui.json, registry/manifest.json: the page updates on every save (Ctrl-C to stop)
```

Open `http://localhost:4400` in your browser: your screen runs there. Change some text in `ui.json` and save: the page updates by itself. Make a mistake and save: the error shows in the terminal **and** over the page, and the page keeps the last version that worked until you fix it. Stop the server with Ctrl-C.

**Step 7. Test it.**

```sh
agui test
```

```
ok   ui.json compiles against minimal-ui@0.1.0: no errors, no warnings
ok   ui.json runs: the first screen has 8 element(s)

2 passed, 0 failed
```

`agui test` is stricter than `agui check`: a warning also fails, and the runtime must build the first screen. It exits with code 1 when something fails, so you can run it in CI.

**Step 8. Build it for production.**

```sh
agui build
```

```
ok: 5 nodes -> dist/ui.artifact.json (sha256:54b0...)
ok: built dist/ (11 files, 572 KB): index.html, ui.artifact.json and agui/ (the runtime).
    Host the folder on any static server, for example: npx serve dist
```

`dist/` is a complete static site. Try it with `npx serve dist` (or `bunx serve dist`), then upload the folder to any static host (GitHub Pages, Netlify, Vercel, S3, nginx...).

See [Dev, test and build](#dev-test-and-build) for ports and every option.

Next: [let an AI agent write the screens](#connect-an-ai-agent), or read [all the commands](#commands).

### Way 2: clone this repository

**Step 1. Get the code.**

```sh
git clone https://github.com/AGUI-labs/agui.git
cd agui
```

**Step 2. Build the `agui` command** (about a minute the first time):

```sh
cargo build --release
export PATH="$PWD/target/release:$PATH"    # this terminal only; on Windows call target\release\agui.exe
agui                                       # prints usage
```

**Step 3. Run the example web app.** Its screens are AGUI documents in `examples/web-app/src/screens/`. The build checks and compiles them and copies in the browser runtime (it is already built, as wasm, in `packages/web`):

```sh
node examples/web-app/build.mjs            # or: bun examples/web-app/build.mjs
npx serve examples/web-app/dist -s         # or: bunx serve examples/web-app/dist -s
```

Open the address it prints (usually `http://localhost:3000`). You see a counter and an **About** button that moves to the second screen. Change some text in `examples/web-app/src/screens/home.json`, run the build again and reload the page.

**Step 4. Read the docs on your computer** (optional). The docs site has a page per component with JSON you can edit and see run, a playground and an AI Playground:

```sh
node site/build.ts                         # or: bun site/build.ts
node site/serve.ts                         # or: bun site/serve.ts
```

Open `http://localhost:4300`.

**Step 5. Start your own project.** `agui init my-app` works here too (Way 1, Step 3). To show your screen in a page, copy what `examples/web-app` does: [`examples/web-app/README.md`](examples/web-app/README.md) explains its 15 lines of JavaScript.

To change AGUI itself and run the tests, see [Develop and test](#develop-and-test).

### If something goes wrong

| What you see | What to do |
|---|---|
| `agui: command not found` | Way 1: open a new terminal, or add `~/.cargo/bin` to your `PATH`. Way 2: run the `export PATH=...` line again in this terminal |
| `cargo install --git` asks for a password or says the repository was not found | The repository is private: ask for access. If you sign in to GitHub with the `gh` CLI or SSH, try `CARGO_NET_GIT_FETCH_WITH_CLI=true cargo install --git ...` so cargo uses your git login |
| `cargo: command not found` | Rust is not installed, or the terminal was opened before. Install it (see [What you need](#what-you-need)) and open a new terminal |
| `node site/build.ts` fails with a syntax error | Node is older than 22.18. Update it, or use `bun site/build.ts` |
| A blank page, or a wasm error in the browser console | The page was opened as a file. Serve it over http (`npx serve`, `bunx serve`, `node site/serve.ts`) |
| `cannot open port 4400` or `port 4400 is in use` | Another program (or another `agui dev`) uses the port. Stop it, or run `agui dev --port 8080` |
| The page at `localhost:4400` does not open on your phone | Start it with `agui dev --host 0.0.0.0` and open the `Network:` address it prints; both devices must be on the same network |
| `agui check` says `UI2001` (or another `UI` code) | That is the compiler doing its job: read the path and the hint. Every code is explained in [`spec/diagnostics.md`](spec/diagnostics.md) |

### Dev, test and build

Run these inside a project folder made by `agui init` (a folder with an `agui.json`):

| Mode | Command | What it does |
|---|---|---|
| **Dev** | `agui dev` | Builds the document, starts a local server and shows your screen at `http://localhost:4400`. On every save of `ui.json` (or of a local registry file) it builds again and the page updates. Errors show in the terminal and over the page |
| **Test** | `agui test` | The document must compile with **no errors and no warnings**, and the runtime must build its first screen. Exit code 1 if not (use it in CI) |
| **Build** | `agui build` | Writes `dist/`: `index.html`, the artifact (`ui.artifact.json`) and `agui/` (the runtime and its wasm). Upload it to any static host |

**Ports and options of `agui dev`:**

| Option | What it does |
|---|---|
| (none) | Port **4400** on `localhost` only. If 4400 is taken, it prints `port 4400 is in use, using 4401` and takes the next free port (up to 4419) |
| `--port 8080` | Exactly this port. If it is taken, `agui dev` stops with a message: free the port or pick another |
| `--host 0.0.0.0` | Also open it to other devices on your network (a phone on the same Wi-Fi): it prints a `Network: http://192.168.x.x:4400/` line too. Without it, only this computer can open the page |
| `--once` | Build once and stop, with no server (for scripts) |

The server answers only the page, the artifact, the runtime files and `/__agui/status` (what the page asks after every save): your other files are never served. It is for your own computer while you work, not for production: use `agui build` for that.

**Which components the page shows:** the page has the plain-DOM components for the Native kit (`minimal-ui`, what `agui init` uses) with their styles, and for `solidui` without solidUI's styles. For another registry it builds and tests the artifact, but you show it in your own app with that registry's components ([Run it in a web page](#run-it-in-a-web-page)).

**Settings in `agui.json`:**

```json
{
  "document": "ui.json",
  "registry": "registry/manifest.json",
  "out": "dist/ui.artifact.json",
  "allowHosts": []
}
```

`document` is the screen, `registry` the component list (a file or an `https://` link), `out` where the artifact goes (its folder is also where `agui build` writes the site), and `allowHosts` the servers the screen may call.

## Commands

The paths below are inside this repository (`vendor/solidui/manifest.json` is the solidUI registry). In your own project, use your registry's path, or leave out `--registry` and the document's `meta.registry` is used.

```sh
# check a document (exit code 1 when there are errors)
agui check counter.json --registry vendor/solidui/manifest.json

# machine-readable report for scripts and agents
agui check counter.json --registry vendor/solidui/manifest.json --json

# read the document from stdin (agents that hold the text, not a file)
cat counter.json | agui check - --registry vendor/solidui/manifest.json

# write the compiled artifact the runtime runs
agui build counter.json --registry vendor/solidui/manifest.json --strip -o counter.artifact.json

# lint a registry (and require every example in it to compile)
agui registry check vendor/solidui/manifest.json --examples ../solidUI/src/agui/gallery.json

# a starter project (ui.json, agui.json, the Native kit manifest)
agui init my-app && cd my-app

# in a project folder: dev server on http://localhost:4400 (updates on save), strict test, site for production in dist/
agui dev            # --port 8080, --host 0.0.0.0, --once
agui test
agui build

# the first screen as HTML for server rendering (Native kit); the browser mounts over it with { hydrate: true }
agui ssr counter.artifact.json -o counter.html

# a registry published as a link, pinned to one exact version
agui check counter.json --registry "https://example.com/agui/manifest.json#sha256=<hash>"

# only let a document talk to servers you trust
agui check counter.json --registry vendor/solidui/manifest.json --allow-host api.example.com --deny-external
```

The `--json` report has `ok`, `errors`, `warnings`, the `registry {id, version, hash}` that was used, and `diagnostics[]` (each with `code`, `severity`, `message`, `pointer`, `hint`). Error codes are in [`spec/diagnostics.md`](spec/diagnostics.md).

## Connect an AI agent

Every route uses the same compiler, so results are the same.

| Agent | How | Setup |
|---|---|---|
| **Claude Code** | The skill + the CLI | `cp skills/agui/SKILL.md ~/.claude/skills/agui/` and put `agui` on your `PATH` |
| **Claude Desktop, Cursor, any MCP client** | MCP server (`agui_language`, `agui_components`, `agui_check`) | `claude mcp add agui -- node /abs/path/agui/tools/mcp/server.ts`, or add that command to the client's MCP config |
| **ChatGPT API, OpenRouter, any hosted model** | Loop script | `AGUI_LLM_URL=https://api.openai.com/v1 AGUI_LLM_MODEL=gpt-4o-mini AGUI_LLM_KEY=... node tools/agent-loop.ts "a login form" -o login.json` |
| **Local model** (Ollama, LM Studio, llama.cpp) | Same loop script, no key | `AGUI_LLM_URL=http://localhost:11434/v1 AGUI_LLM_MODEL=llama3.1 node tools/agent-loop.ts "a todo list"` |
| **Your own agent code** | Call the CLI | `agui check - --json`, send `diagnostics` back to the model |

`tools/agent-loop.ts` speaks the OpenAI chat-completions protocol, so it works with OpenAI, Ollama, LM Studio, llama.cpp, vLLM, OpenRouter, Groq and others. It prints one line per round (`round 0: 1 error(s): UI2001`, `round 1: valid`). It was tested here against a fake server only, not against a live OpenAI or Ollama endpoint. The browser version of ChatGPT cannot run local programs and can only attach remote MCP servers; use the loop script, or paste `skills/agui/SKILL.md` and the answer by hand. Small local models need more fix rounds (`AGUI_MAX_FIX=4`) and may not finish large screens: the compiler makes mistakes cheap, it does not make a weak model smarter.

Keep agents inside your limits with `AGUI_ALLOW_HOSTS=api.example.com` or `AGUI_DENY_EXTERNAL=1`. These work for the CLI, the MCP server and the loop script. Details: [`tools/mcp/README.md`](tools/mcp/README.md).

## Run it in a web page

The browser runtime (~112 KB gzip) and the browser compiler (~166 KB gzip) are already built as wasm in `packages/web/pkg-esm` and `packages/web/compiler-esm`. [`examples/web-app`](examples/web-app/README.md) is a complete small app that uses them. Rebuild them only after you change the Rust code:

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130
./packages/web/build.sh
```

```html
<div id="app"></div>
<script type="module">
  import { mount, solidUi } from "./packages/web/index.mjs";   // serve over http, not file://
  const artifact = await (await fetch("/counter.artifact.json")).json();
  await mount(document.getElementById("app"), artifact, solidUi, {
    onNavigate: (to) => router.push(to),    // optional: handle nav.go yourself
  });
</script>
```

**Server rendering.** `agui ssr` writes the first screen as HTML. Mount with `{ hydrate: true }` to keep what the user typed, the focus, and clicks recorded by `early.js` while the wasm loaded. See [Run AGUI in your own app](site/content/tutorial-embed.md).

`packages/web` is `@agui/web` (not on npm yet: copy it or import it by path). The compiler also ships as wasm (`packages/web/compiler-esm`), so a page can check a document before running it.

## Components and registries

A component has two halves. The **description** lives in the registry manifest (JSON, no code): name, props, events, children rules, and a sentence on when to use it. The **implementation** is real code that draws it. The agent only sees the description.

```json
"Rating": {
  "semantics": "Shows a score out of five stars. Use for review scores.",
  "props": { "value": { "type": "number", "required": true, "description": "Score from 0 to 5." } },
  "events": { "change": { "payload": { "value": "number" }, "description": "The user picked a new score." } },
  "children": { "allow": "none" }
}
```

```js
// the implementation, in plain DOM: ({ props, emit }) => ({ el, mount?, set?, dispose? })
Rating: ({ props, emit }) => {
  const el = document.createElement("div");
  const draw = (v) => { el.textContent = "★".repeat(v) + "☆".repeat(5 - v); };
  draw(props.value);
  el.onclick = () => emit("change", { value: Math.min(5, (props.value ?? 0) + 1) });
  return { el, set: (name, v) => name === "value" && draw(v) };
}
```

| Registry | Components | Implementations |
|---|---|---|
| `minimal-ui` | 29 | plain DOM |
| `solidui` | 29 (Column, Stack (layers), Row, Grid, Card, Heading, Text, Badge, Divider, Button, Input, Checkbox, Switch, Select, DatePicker, Progress, Spinner, Skeleton, Avatar, Image, EmptyState, Tooltip, Modal, Accordion, Table) | plain DOM, Solid 2.0 |
| `react-demo` | 3 | React 19 (`packages/web/examples/react`) |

Registries are pinned by hash (`#sha256=`), so an agent always sees the version you tested. A shadcn (React) registry is a later option: it needs only a manifest and a React implementation. See [`docs/REGISTRY.md`](docs/REGISTRY.md).

<p align="center">
  <img src="docs/assets/component-registry.png" alt="The component registry in the documentation: every solidUI component as a card, with the ones that run live in AGUI marked" width="92%"/>
</p>

<p align="center">
  <img src="docs/assets/component-page.png" alt="A component page in the documentation: editable AGUI JSON for Table with its live preview, then props and events" width="92%"/>
</p>

## Safety

A document is data, not a program. It cannot run code (no scripts, no `onclick`, no `javascript:` links), use a component or tag that is not in the registry, loop forever (depth 64, 100,000 nodes, expression depth 16), send cookies or custom headers, or wait more than 15 seconds. Two rules you control:

- **Allowed servers** (`UI4006`): list the hosts a document may contact; everything else is an error the agent must fix.
- **No secrets in URLs** (`UI3020`): a resource URL may not carry a password field's state or a state named like `token`, `secret` or `cookie`. Always on.

AGUI does not protect your API, authenticate users, or review the components you write. Browsers still enforce CORS.

## Evidence

Small tests, run with the `claude` CLI. Read them as evidence, not proof (details in [`eval/README.md`](eval/README.md)).

| Test | Result |
|---|---|
| 15 UI scenarios, 3 runs, AGUI vs HTML+JS (Haiku) | AGUI **45/45** behave correctly, HTML+JS 39/45; AGUI used ~27% fewer output tokens |
| 8 risky prompts (password in a URL, unknown server...), 2 models | HTML+JS: 6/8 flagged. AGUI with a host policy: 0/8 flagged, 100% / 89% valid after the fix loop. The test also found a real gap in AGUI (now `UI3020`) |
| Indented vs compact JSON, 40 tasks per arm | Indented: first-try 39 vs 37, cost −19% (now the default) |
| Real MCP client (Claude CLI) | Connected, called all three tools, produced a valid document |

<p align="center">
  <img src="docs/assets/benchmarks.png" alt="The Benchmarks page: output tokens, cost and time per task for AGUI versus HTML + Tailwind, as measured in this repository" width="92%"/>
</p>

<p align="center">
  <img src="docs/assets/playground-error.png" alt="The playground: a typo in a component name, and the compiler's answer with a hint" width="92%"/>
</p>

## Documentation

- **The docs site** is in this repository: `node site/build.ts && node site/serve.ts`, then open `http://localhost:4300` (details in [`site/README.md`](site/README.md); `site/dist` is static and can be hosted anywhere). The same pages are in solidUI at `/agui-docs`. It has: introduction, get started, how it works, tutorials (first UI, state, functions, show/hide, lists, API calls, components, embedding), reference (document format, expressions, actions, CLI, error codes, safety), an agents page, a page on connecting external registries, a page for **every component** (solidUI and Native) with editable JSON and live preview, a **playground** and an **AI Playground**. In solidUI, reach it from the *AGUI* item in the homepage navbar.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): every part explained from zero, for beginners.
- [`docs/REGISTRY.md`](docs/REGISTRY.md): writing, pinning and linting a registry.
- [`spec/diagnostics.md`](spec/diagnostics.md): the language rules and every error code.
- [`skills/agui/SKILL.md`](skills/agui/SKILL.md): the guide an agent reads.
- [`docs/PRIORITIES.md`](docs/PRIORITIES.md) and `docs/status.html`: what is done and what is next.

<p align="center">
  <img src="docs/assets/api-tutorial.png" alt="The API tutorial: a resource loads the weather into state, shown with loading and error states" width="92%"/>
</p>

## Develop and test

```sh
cargo test                                   # conformance (138 fixtures), runtime, CLI, wasm compiler
./packages/web/build.sh                      # runtime + compiler to wasm
node packages/web/test.mjs                   # real Chrome: SDK checks
node packages/web/test-ssr.mjs               # server HTML equals the browser DOM for all 29 Native components; hydration keeps input
node packages/web/test-compiler.mjs          # wasm compiler agrees with the Rust compiler on every fixture
node packages/web/examples/react/test.mjs    # the React host example
node tools/mcp/test.ts                      # MCP protocol checks
node tools/check-skill.ts                   # the examples in the skill compile
node tools/studio/server.ts                 # local prompt-to-preview Studio (uses the claude CLI)
node eval/run.ts --limit 3                  # agent eval (uses the claude CLI)
node tools/sync-solidui.ts --to ../solidUI  # push the wasm runtime, compiler and skill into solidUI
node tools/vendor-solidui.ts --from ../solidUI  # pull solidUI's own registry here as a pinned copy (vendor/solidui)
node tools/pull-solidui.ts --from ../solidUI    # the whole pull: manifest regenerated and copied, kit rebuilt, site data refreshed, then checked that manifest and kit name the same components (writes vendor/solidui/pull.json)
node tools/pull-solidui.ts --check               # only the check, no solidUI checkout needed (verify-all runs it)
node tools/pull-solidui.ts --watch               # pull now, then again whenever solidUI rebuilds its manifest (in solidUI: bun run agui:watch rebuilds it on every save)
```

The helper tools need `cd tools && npm install` once (ajv, puppeteer-core).

## Repository layout

```
spec/           JSON Schemas, diagnostics codes, examples
registry/       registry manifests (minimal-ui, solidui) + examples and demos
crates/         agui-types, agui-registry, agui-compiler, agui-compiler-wasm, agui-runtime, agui-cli
packages/web/   @agui/web: wasm runtime + DOM host + plain-DOM components, compiler wasm, React example
skills/agui/    the agent skill
tests/          conformance fixtures
eval/           agent eval harness, prompts, tasks, behaviour scenarios, results
tools/          agent-loop, MCP server, Studio server, sync to solidUI, schema check
bench/spike/    TS vs Rust/WASM benchmark
docs/           architecture, registry guide, priorities, status, README images
```

## Status

Working: spec 1.0 to 1.5, compiler, CLI, compiler and runtime as wasm, browser SDK, two registries plus a React example, agent skill, MCP server, agent loop, local Studio, eval harness, docs site and playground in solidUI.

Not done: native renderers (Swift, Kotlin), a hosted registry and hosted Studio, nested `each` and item keys (rows are matched by position), a Chart component, POST requests, `@agui/web` on npm, a release on crates.io (today: `cargo install --git`), ready-made binaries (`.github/workflows/release.yml` builds them when a `v*` tag is pushed; no tag yet).

License: Apache-2.0.
