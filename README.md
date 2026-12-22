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
- [Install](#install)
- [Use it](#use-it)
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

## Install

AGUI is built from source with Rust. Nothing is published to crates.io or npm yet.

| You need | For | Get it |
|---|---|---|
| **Rust** (stable, developed on 1.97) | The compiler and CLI: required | [rustup.rs](https://rustup.rs) |
| **Node.js 22.18+** | MCP server, agent loop, Studio, tests (it runs the `.ts` tools directly) | [nodejs.org](https://nodejs.org) |
| `wasm32` target and `wasm-bindgen-cli` 0.2.130 | Building the browser runtime and browser compiler | `rustup target add wasm32-unknown-unknown` and `cargo install wasm-bindgen-cli --version 0.2.130` |
| **Google Chrome** | Browser tests only | [google.com/chrome](https://google.com/chrome) |

```sh
git clone https://github.com/AGUI-labs/agui.git agui
cd agui
cargo build --release          # the compiler: target/release/agui
export PATH="$PWD/target/release:$PATH"
agui                           # prints usage
```

To only check and build documents, Rust is enough.

## Use it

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

# a starter project (ui.json, agui.json, the Native kit manifest); in it, agui dev rebuilds dist/ui.artifact.json on every save
agui init my-app && cd my-app && agui dev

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
| **ChatGPT API, OpenRouter, any hosted model** | Loop script | `AGUI_LLM_URL=https://api.openai.com/v1 AGUI_LLM_MODEL=gpt-4o-mini AGUI_LLM_KEY=... node tools/agent-loop.mjs "a login form" -o login.json` |
| **Local model** (Ollama, LM Studio, llama.cpp) | Same loop script, no key | `AGUI_LLM_URL=http://localhost:11434/v1 AGUI_LLM_MODEL=llama3.1 node tools/agent-loop.mjs "a todo list"` |
| **Your own agent code** | Call the CLI | `agui check - --json`, send `diagnostics` back to the model |

`tools/agent-loop.mjs` speaks the OpenAI chat-completions protocol, so it works with OpenAI, Ollama, LM Studio, llama.cpp, vLLM, OpenRouter, Groq and others. It prints one line per round (`round 0: 1 error(s): UI2001`, `round 1: valid`). It was tested here against a fake server only, not against a live OpenAI or Ollama endpoint. The browser version of ChatGPT cannot run local programs and can only attach remote MCP servers; use the loop script, or paste `skills/agui/SKILL.md` and the answer by hand. Small local models need more fix rounds (`AGUI_MAX_FIX=4`) and may not finish large screens: the compiler makes mistakes cheap, it does not make a weak model smarter.

Keep agents inside your limits with `AGUI_ALLOW_HOSTS=api.example.com` or `AGUI_DENY_EXTERNAL=1`. These work for the CLI, the MCP server and the loop script. Details: [`tools/mcp/README.md`](tools/mcp/README.md).

## Run it in a web page

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130
./packages/web/build.sh        # runtime (~112 KB gzip) and compiler (~166 KB gzip) as wasm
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

- **The docs site** is in this repository: `./packages/web/build.sh && node site/build.mjs && node site/serve.mjs`, then open `http://localhost:4300` (details in [`site/README.md`](site/README.md); `site/dist` is static and can be hosted anywhere). The same pages are in solidUI at `/agui-docs`. It has: introduction, get started, how it works, tutorials (first UI, state, functions, show/hide, lists, API calls, components, embedding), reference (document format, expressions, actions, CLI, error codes, safety), an agents page, a page on connecting external registries, a page for **each of the 24 components** with editable JSON and live preview, and a **playground**. In solidUI, reach it from the *AGUI* item in the homepage navbar.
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
node tools/check-skill.mjs                   # the examples in the skill compile
node tools/studio/server.mjs                 # local prompt-to-preview Studio (uses the claude CLI)
node eval/run.mjs --limit 3                  # agent eval (uses the claude CLI)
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

Not done: native renderers (Swift, Kotlin), a hosted registry and hosted Studio, nested `each` and item keys (rows are matched by position), a Chart component, POST requests, `@agui/web` on npm, a `cargo install` release.

License: Apache-2.0.
