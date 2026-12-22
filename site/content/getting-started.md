---
title: Get started
description: Install AGUI (the agui command or a clone of the repository), check your first document, break it on purpose, and run it in a web page. About ten minutes.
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
| See an AGUI UI in a browser, or put one in my own web app | The example app and the browser SDK (`packages/web`, called `@agui/web`) | Rust, and Node or Bun |

## Step 1: Install the tool

The compiler is written in Rust. There are two ways to get it: install only the `agui` command, or clone the whole repository (the compiler, a ready example web app, these docs and the tests). Both need access to the `AGUI-labs/agui` repository on GitHub, which is private for now. Nothing is on crates.io or npm yet.

First install Rust: on macOS and Linux run `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`, on Windows use the installer from [rustup.rs](https://rustup.rs). AGUI needs a recent stable Rust (it is developed on 1.97). Open a new terminal afterwards and check it with `cargo --version`.

### Way 1: only the `agui` command

```sh
cargo install --git https://github.com/AGUI-labs/agui agui-cli
agui        # prints its usage
```

Cargo builds it (about a minute) and puts it in `~/.cargo/bin`, which rustup added to your `PATH`. Then start a project with `agui init`, like `bun create` (see *Start from a project* below).

### Way 2: clone the repository

```sh
git clone https://github.com/AGUI-labs/agui.git
cd agui
cargo build --release
export PATH="$PWD/target/release:$PATH"   # this terminal only
agui                                      # prints its usage
```

The commands on this page use paths inside the repository (such as `vendor/solidui/manifest.json`), so run them in the `agui` folder. If you used Way 1, clone it too, or point `--registry` at your own manifest.

> **`agui: command not found`?** Open a new terminal (Way 1) or run the `export PATH=...` line again (Way 2). **`cargo install --git` cannot read the repository?** Ask for access, or try `CARGO_NET_GIT_FETCH_WITH_CLI=true cargo install --git ...` so cargo uses your own git login.

You do **not** need Node, wasm tools or Chrome just to check and build documents. These are optional:

| Tool | Needed for | Install |
|---|---|---|
| **Node.js 22.18 or newer**, or **Bun** | The example web app and these docs on your computer (both work with either). Node also runs the helper tools, tests, the MCP server and Studio | [nodejs.org](https://nodejs.org), [bun.sh](https://bun.sh) |
| `rustup target add wasm32-unknown-unknown` and `cargo install wasm-bindgen-cli` (same version as the `wasm-bindgen` crate, 0.2.130 today) | Rebuilding the browser runtime and compiler after you change the Rust code (the repository already has them built) | the two commands |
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

The fastest way to see AGUI in a browser is the example app in the repository. Its screens are AGUI documents in `examples/web-app/src/screens/`; the build checks and compiles them and copies in the browser runtime:

```sh
node examples/web-app/build.mjs        # or: bun examples/web-app/build.mjs
npx serve examples/web-app/dist -s     # or: bunx serve examples/web-app/dist -s
```

Open the address it prints (usually `http://localhost:3000`): a counter, and an **About** button that moves to a second screen. Edit `home.json`, build again and reload.

To put AGUI in your own page, use the browser SDK in `packages/web`. It holds the Rust runtime (as wasm, already built in the repository) and a small DOM host. Rebuild the wasm only after you change the Rust code:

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

`agui init my-app` writes a small project that compiles at once, like `bun create`: `ui.json` (a name field, a greeting and a counter), `agui.json` (which document, which registry, where the artifact goes, allowed hosts), the Native kit's `registry/manifest.json` and a README. Then run it in one of three modes:

```sh
cd my-app
agui dev      # dev mode: a local server at http://localhost:4400, the page updates on every save
agui test     # test mode: no errors, no warnings, and the first screen runs (exit code 1 if not)
agui build    # build mode: dist/ with index.html, the artifact and the runtime, ready to host
```

`agui dev` prints where it runs:

```
  AGUI dev server
  Local:    http://localhost:4400/
  Network:  use --host 0.0.0.0 to open it to other devices

  watching ui.json, registry/manifest.json: the page updates on every save (Ctrl-C to stop)
```

Open that address. A mistake shows in the terminal and over the page, and the page keeps the last version that worked. If port 4400 is taken it uses the next free one and says so; `agui dev --port 8080` picks one, and `--host 0.0.0.0` opens it to a phone on the same network. Every option is in the [CLI reference](/agui-docs/reference-cli).

Swap the registry in `agui.json` for another manifest file or an `https://` link to use a different component library. The dev page draws the Native kit; to show another registry's components, mount the artifact in your own app as in Step 4.

## If something goes wrong

| What you see | What to do |
|---|---|
| `agui: command not found` | Open a new terminal (the Rust installer adds `~/.cargo/bin` to your `PATH`). If you built it in a clone, run the `export PATH=...` line again |
| `cargo: command not found` | Rust is not installed, or the terminal was opened before you installed it. Install it from [rustup.rs](https://rustup.rs) and open a new terminal |
| `cargo install --git` asks for a password or says the repository was not found | The repository is private: ask for access. If you sign in to GitHub with the `gh` CLI or SSH, try `CARGO_NET_GIT_FETCH_WITH_CLI=true cargo install --git ...` so cargo uses your git login |
| `cannot open port 4400` or `port 4400 is in use` | Another program (or another `agui dev`) uses the port. Stop it, or run `agui dev --port 8080` |
| The page does not open on your phone | Start it with `agui dev --host 0.0.0.0` and open the `Network:` address it prints. Both devices must be on the same network |
| `node site/build.ts` fails with a syntax error | Node is older than 22.18. Update it, or use `bun site/build.ts` |
| A blank page, or a wasm error in the browser console | The page was opened as a file. Serve it over http (`agui dev`, `npx serve`, `bunx serve`) |
| `agui check` says `UI2001` (or another `UI` code) | That is the compiler doing its job: read the path and the hint. Every code is in the [error codes](/agui-docs/reference-diagnostics) |

## Other fast paths

- **Let an AI write the document.** Open the [AI Playground](#/ai), paste your own API key, and describe a screen. The key stays in your browser tab.
- **Teach your own agent.** Give it the [agent skill](/agui-docs/agent-skill) and a registry. [Use AGUI with an AI agent](/agui-docs/ai-agents) shows how, including the MCP server.
- **Bring your own design system.** [Registries](/agui-docs/registries) explains how to turn a component library into a registry.

## Next

Work through the tutorials in order. Each one has an example you can edit and run on the page: [Your first UI](/agui-docs/tutorial-first-ui), [State and actions](/agui-docs/tutorial-state), [Functions](/agui-docs/tutorial-functions), [Show and hide](/agui-docs/tutorial-visibility), [Lists](/agui-docs/tutorial-lists), [API calls](/agui-docs/tutorial-api).
