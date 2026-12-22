---
title: Get started
description: Check your first AGUI document, break it on purpose, and run it in a web page. About ten minutes.
group: Start here
order: 2
---

# Get started

By the end of this page you will have checked an AGUI document with the real compiler, read an error the way an AI agent reads it, and shown the result in a web page. Nothing here needs an API key.

> **Just want to look?** Open the [playground](#/playground) and edit a document in your browser. It needs nothing installed. Come back here when you want to use AGUI in your own project.

## How AGUI fits into your app

AGUI has a part for the agent's side and a part for your page:

| Part | What it does | Where it runs |
|---|---|---|
| **Registry** (a JSON file) | Lists the components an agent may use | Read by the agent and the compiler |
| **Compiler** (`agui` command) | Checks a document and explains mistakes | Your computer, a server or CI. Also in the browser as wasm |
| **Runtime** (wasm) | Keeps state and works out what to change | The browser |
| **Host and components** | Turn the runtime's instructions into real buttons and cards | The browser, using your UI library |

## What you will learn

1. **Install the `agui` tool** and check it runs.
2. **Check a document**, then break it and read the error.
3. **Build an artifact**: the checked, frozen form the runtime runs.
4. **Show it in a web page** with the browser SDK.

Pick the path that matches today:

| I want to... | Use | Needs |
|---|---|---|
| Try AGUI now | The [playground](#/playground) | Nothing |
| Check or build documents (by hand, in scripts, with an AI) | The `agui` command | Rust |
| Show an AGUI UI in my own web app | The browser SDK (`packages/web`, called `@agui/web`) | Rust once to build it, Node for your app |

## Step 1: Install the tool

The compiler is written in Rust, so you build it with `cargo`.

1. Install Rust from [rustup.rs](https://rustup.rs). AGUI needs a recent stable Rust (it is developed on 1.97).
2. Get the source and build it:

```sh
git clone <your AGUI repository> agui
cd agui
cargo build --release
```

The program is now at `target/release/agui`. Add that folder to your `PATH`, or call it by its full path. Run it with no arguments to see its usage:

```sh
target/release/agui
```

> There is no `cargo install agui` yet, because AGUI is not on crates.io. Until then, build from source.

You do **not** need Node, wasm tools or Chrome just to check and build documents. These are optional:

| Tool | Needed for | Install |
|---|---|---|
| **Node.js 22.18 or newer** | The helper tools, tests, the MCP server, Studio (Node runs the `.ts` tools directly) | [nodejs.org](https://nodejs.org) |
| `rustup target add wasm32-unknown-unknown` and `cargo install wasm-bindgen-cli` (same version as the `wasm-bindgen` crate, 0.2.130 today) | Building the browser runtime and compiler | the two commands |
| **Google Chrome** | The browser tests (`node packages/web/test.mjs`) | [google.com/chrome](https://google.com/chrome) |
| **The `claude` CLI** | Running the eval and Studio against a real model | [claude.com/claude-code](https://claude.com/claude-code) |

## Step 2: Check a document

Save this as `counter.json`:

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

The compiler checks a document against a **registry**, the list of components it may use. Two registries ship with AGUI. Check against the solidUI one:

```sh
agui check counter.json --registry vendor/solidui/manifest.json
```

```
ok: no errors (0 warning(s))
```

Now break it. Change `"Button"` to `"Buton"` and run it again:

```
error[UI2001]: Component 'Buton' is not in registry 'solidui'
  --> /root/children/1/name
  = did you mean "Button"?
  = allowed: ["Accordion","Avatar","Badge","Button", ...]

1 error(s). Nothing written.
```

The exit code is 1, so scripts and CI notice. This is the whole idea: the error says **where** (`/root/children/1/name`) and **what to do** (`Button`). An AI agent reads the same message and fixes its own mistake.

Handy variations:

```sh
# read the document from stdin (for scripts and AI agents)
cat counter.json | agui check - --registry vendor/solidui/manifest.json

# one JSON object as the answer, exit code 1 when there are errors
agui check counter.json --registry vendor/solidui/manifest.json --json

# use a registry published as a link, pinned to one exact version by its hash
agui check counter.json --registry "https://your-site.com/agui/manifest.json#sha256=<hash>"

# only let the document talk to servers you trust
agui check counter.json --registry vendor/solidui/manifest.json --allow-host api.example.com
```

Every option is in the [CLI reference](/agui-docs/reference-cli).

## Step 3: Build an artifact

`check` only validates. `build` also writes the **artifact**, the checked and frozen version the runtime runs:

```sh
agui build counter.json --registry vendor/solidui/manifest.json --strip -o counter.artifact.json
```

```
ok: 3 nodes -> counter.artifact.json (sha256:af89bf45...)
```

The hash is a fingerprint. If anyone changes the artifact, the fingerprint changes.

## Step 4: Show it in a web page

The browser SDK holds the Rust runtime (as wasm) and a small DOM host. Build it once from the repository:

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130
./packages/web/build.sh
```

Then, in a page served over http (wasm cannot load from a `file://` address):

```html
<div id="app"></div>
<script type="module">
  import { mount, solidUi } from "/packages/web/index.mjs"; // serve the repository folder
  const artifact = await (await fetch("/counter.artifact.json")).text();
  await mount(document.getElementById("app"), artifact, solidUi);
</script>
```

`solidUi` is a ready set of plain-DOM components for the solidui registry. To draw with your own React or Solid components instead, see [Run AGUI in your own app](/agui-docs/tutorial-embed) and [Components](/agui-docs/tutorial-components).

## Start from a project

`agui init my-app` writes a small project that compiles at once: `ui.json` (a name field, a greeting and a counter), `agui.json` (which document, which registry, where the artifact goes, allowed hosts), the Native kit's `registry/manifest.json` and a README. Then:

```sh
cd my-app
agui dev     # checks and builds dist/ui.artifact.json now and every time you save ui.json
```

Errors come back with a path and a fix, and nothing is written until the document is clean. Swap the registry in `agui.json` for another manifest file or an `https://` link to use a different component library. To show the artifact in a page, use the runtime from Step 4. `agui dev` rebuilds the artifact; it does not serve a page.

## Other fast paths

- **Let an AI write the document.** Open the [AI Playground](#/ai), paste your own API key, and describe a screen. The key stays in your browser tab.
- **Teach your own agent.** Give it the [agent skill](/agui-docs/agent-skill) and a registry. [Use AGUI with an AI agent](/agui-docs/ai-agents) shows how, including the MCP server.
- **Bring your own design system.** [Registries](/agui-docs/registries) explains how to turn a component library into a registry.

## Next

Work through the tutorials in order. Each one has an example you can edit and run on the page: [Your first UI](/agui-docs/tutorial-first-ui), [State and actions](/agui-docs/tutorial-state), [Functions](/agui-docs/tutorial-functions), [Show and hide](/agui-docs/tutorial-visibility), [Lists](/agui-docs/tutorial-lists), [API calls](/agui-docs/tutorial-api).
