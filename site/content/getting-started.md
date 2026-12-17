---
title: Get started
description: What to install, how to check a Luna document, and how to run one in a web page.
group: Start here
order: 2
---

# Get started

You have three ways to use Luna. Pick the one that matches what you want to do today.

| I want to... | Use | Install |
|---|---|---|
| Try Luna now | The [playground](#/playground) in your browser | Nothing |
| Check or build Luna documents (by hand, in scripts, with an AI) | The `luna` command line tool | Rust |
| Show a Luna UI in my own web app | The browser SDK (`packages/web` in the repository, called `@luna/web`) | Rust once, to build it; Node for your app |

## 1. Install the tool

The compiler is written in Rust, so you build it with Rust's package manager, `cargo`.

1. Install Rust from [rustup.rs](https://rustup.rs). This gives you `rustc` and `cargo`. Luna needs a recent stable Rust (it is developed on 1.97).
2. Get the Luna source and build:

```sh
git clone <your Luna repository> luna
cd luna
cargo build --release
```

The program is now at `target/release/luna`. Add that folder to your `PATH`, or call it by its full path. Check it works:

```sh
target/release/luna
```

Run with no arguments, it prints its usage.

> There is no `cargo install luna` yet: Luna is not published on crates.io. Until then you build from source.

### Optional extras

| Tool | Needed for | Install |
|---|---|---|
| **Node.js 20 or newer** | The helper tools, tests, the MCP server, Studio | [nodejs.org](https://nodejs.org) |
| `rustup target add wasm32-unknown-unknown` and `cargo install wasm-bindgen-cli` (same version as the `wasm-bindgen` crate, 0.2.130 today) | Building the browser runtime and the browser compiler | the two commands |
| **Google Chrome** | The browser tests (`node packages/web/test.mjs`) | [google.com/chrome](https://google.com/chrome) |
| **The `claude` CLI** | Running the eval and Studio against a real model | [claude.com/claude-code](https://claude.com/claude-code) |

You do **not** need Node, wasm tools or Chrome just to check and build documents.

## 2. Check your first document

Save this as `counter.json` (the same counter as the introduction):

```json
{
  "specVersion": "1",
  "state": { "count": { "type": "number", "initial": 0 } },
  "root": {
    "kind": "component", "name": "Stack",
    "children": [
      { "kind": "component", "name": "Text",
        "props": { "text": { "fn": "concat", "args": ["Count: ", { "bind": "state.count" }] } } },
      { "kind": "component", "name": "Button", "props": { "label": "Add" },
        "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc" }] } }
    ]
  }
}
```

The compiler checks a document against a **registry** (the menu of allowed components). Two registries ship with Luna, and solidUI serves its registry live. Check against the one in the repository:

```sh
luna check counter.json --registry registry/solidui/manifest.json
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

The exit code is 1, so scripts and CI notice.

That is the whole idea: the error says **where** (`/root/children/1/name`) and **what to do** (`Button`). An AI reads the same message and fixes its own mistake.

### Useful variations

```sh
# read the document from stdin (handy for scripts and for AI agents)
cat counter.json | luna check - --registry registry/solidui/manifest.json

# machine-readable answer: one JSON object, exit code 1 when there are errors
luna check counter.json --registry registry/solidui/manifest.json --json

# use a registry published as a link, pinned to an exact version by its hash
luna check counter.json --registry "https://your-site.com/luna/manifest.json#sha256=<hash>"

# only allow the document to talk to servers you trust
luna check counter.json --registry registry/solidui/manifest.json --allow-host api.example.com
```

The full list is in the [CLI reference](/luna-docs/reference-cli).

## 3. Build an artifact

`check` only validates. `build` also writes the **artifact**, the checked and frozen version the runtime runs:

```sh
luna build counter.json --registry registry/solidui/manifest.json --strip -o counter.artifact.json
```

```
ok: 3 nodes -> counter.artifact.json (sha256:af89bf45...)
```

## 4. Run it in a web page

The browser SDK holds the Rust runtime (as wasm) and a small DOM host. To build it from the repository:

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

`solidUi` is a ready set of plain-DOM components for the solidui registry. To draw with your own React or Solid components instead, see [Run Luna in your own app](/luna-docs/tutorial-embed) and [Components](/luna-docs/tutorial-components).

## 5. Learn by doing

Work through the tutorials in order. Each one has an example you can edit and run on the page:

1. [Your first UI](/luna-docs/tutorial-first-ui)
2. [State and actions](/luna-docs/tutorial-state)
3. [Functions](/luna-docs/tutorial-functions)
4. [Show and hide](/luna-docs/tutorial-visibility)
5. [Lists](/luna-docs/tutorial-lists)
6. [API calls](/luna-docs/tutorial-api)
