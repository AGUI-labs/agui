---
title: Get started
description: Install the agui command, make a project, run it in your browser, break it on purpose and fix it. About ten minutes, no API key needed.
group: Start here
order: 2
---

# Get started

In ten minutes you will install AGUI, make a small project, see it in your browser, make a mistake on purpose and read the error the way an AI agent reads it. Nothing here needs an API key.

> **Just want to look?** Open the [playground](#/playground) and edit a screen in your browser. It needs nothing installed. Come back here when you want AGUI on your computer.

## What you need

- **A computer with macOS, Linux or Windows.** Only where there is no ready `agui` (for example Linux on ARM) Rust is needed too, and the first step below installs it.
- **A terminal.** On macOS and Linux use the Terminal app; on Windows use PowerShell.

You do **not** need Node, Chrome or an AI model to make and check screens.

## Step 1: Install

On macOS and Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/Frame-Square/agui/main/install.sh | bash
```

On Windows, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/Frame-Square/agui/main/install.ps1 | iex
```

The script downloads the ready `agui` of the latest release (about 10 MB), checks it against its checksum and puts it in `~/.cargo/bin`. This takes a few seconds and needs no Rust. When there is no ready one for your computer, it builds `agui` instead, which takes a few minutes, and installs Rust first if it is missing (with [rustup](https://rustup.rs), or winget on Windows). When it is done it shows the AGUI banner, where `agui` went and what to run next:

```
  agui v0.3.4 pre-alpha was installed successfully to ~/.cargo/bin/agui

  To get started, run:

    agui init my-app
    cd my-app
    agui dev
```

Check that it works:

```sh
agui        # the banner and the first commands to run
```

> **`agui: command not found`?** Open a new terminal: `~/.cargo/bin` must be on your `PATH`, and only new terminals see the change. The script prints the line to add when it is missing.

### Or: with cargo

If you already have Rust (a recent stable version; AGUI is developed on 1.97):

```sh
cargo install --git https://github.com/Frame-Square/agui agui-cli
```

To get a newer version later, run `agui update` (`agui update --check` only says if there is one).

### Or: build it from a copy of the repository

Use this way if you want the examples, these docs and the tests too:

```sh
git clone https://github.com/Frame-Square/agui.git
cd agui
cargo build --release
export PATH="$PWD/target/release:$PATH"   # this terminal only
agui                                      # the banner and the first commands
```

## Step 2: Make a project

```sh
agui init my-app
cd my-app
```

In a terminal, `agui init` asks which template to start from, like `create-vite`: press Enter for **basic**, the one this guide uses. `agui init` with no folder asks for the name too. The other templates are `base` (the least), `tailwind` (a home page in Tailwind classes), `landing` (a product page) and `server` (a backend with no code); see [Templates and a server of your own](tutorial-templates.md). `agui init my-app --template basic --yes` never asks.

The basic template makes a small project that works at once:

| File | What it is |
|---|---|
| `src/pages/index.json` | The home page, at `/`: the AGUI logo, "Hello AGUI", a button that counts, and three links (state, API calls, pages) |
| `src/pages/todos.json` | `/todos`: a todo list you can add to, tick and clear (state) |
| `src/pages/users.json` | `/users`: users read from a server, and a form that sends a new one (API calls) |
| `src/pages/about.json` | `/about`, with a button back home |
| `src/pages/layout.json` | The frame around every page: a top bar (Home, Todos, Users, About) and a footer that stays at the bottom |
| `src/components/page-header.json` | `PageHeader`, a component every page may use (a title and a line under it) |
| `src/state/todos.json` | The todo list as global state: `/` and `/todos` share it, and it stays while you move between pages |
| `src/api/users.json` | The users server: a GET that fills the list, a POST that adds one |
| `src/styles.css` | Your CSS: its classes (`topbar`, `panel`) may be used in the pages, and so may every Tailwind class |
| `public/logo.png` | Files in `public/` are served as they are: this one is `/logo.png` |
| `agui.json` | The settings: which components, where the folders are, which servers the pages may call (`allowHosts`) |
| `registry/manifest.json` | The list of components the screen may use: solidUI's design system (86 components). It has no code; `agui dev` and `agui build` draw them with the real solidUI components |
| `README.md` | These steps, for later |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` | Notes for AI agents: read the AGUI guide, use only these components, run `agui check` after every change |
| `.agents/skills/agui/` | The AGUI skill (the guide to the language), one copy for every AI agent. Codex, Cursor and Gemini CLI look here by themselves; `AGENTS.md` points other agents to it |
| `.claude/skills/agui/` | A short file that leads Claude Code to that copy, as it looks for skills only in `.claude/` |
| `.mcp.json`, `.cursor/mcp.json`, `.gemini/settings.json`, `.codex/config.toml` | Start the AGUI MCP server (`agui mcp`) in Claude Code, Cursor, Gemini CLI and Codex (Codex reads its file when you trust the project): tools to see the design system and check the screen |
| `.claude/settings.json` | Lets Claude Code run `agui check`, `agui test` and `agui build`, and use the AGUI MCP tools (all but `agui_dsl` and `agui_edit`, which write files), without asking each time |

Open the folder in Claude Code, Codex, Cursor or Gemini CLI and ask for a change, like *"add a pricing page and link it from the top bar"*: the agent already knows AGUI and checks its own work.

### Pages and links

Every file in `src/pages/` is a page, and its place in the folder is its address, like in Next.js:

| File | Address |
|---|---|
| `src/pages/index.json` | `/` |
| `src/pages/about.json` | `/about` |
| `src/pages/docs/index.json` | `/docs` |
| `src/pages/docs/start.json` | `/docs/start` |

`src/pages/layout.json` defines a component named `Layout`: the top bar, then `{"kind": "slot"}` where the page goes, then the footer. Every page can use it without defining it, and wraps its content in it:

```json
{ "specVersion": "1",
  "root": { "kind": "component", "name": "Layout", "children": [
    { "kind": "component", "name": "Heading", "props": { "text": "Pricing", "level": 1 } } ] } }
```

A link to a page is its address: `"href": "/about"` in a Navbar's links (or a Hero's `primaryHref`), or the action `{ "action": "nav.go", "to": "/about" }` on a button. The page changes without a reload, and the browser's back button works. A link to an address with no page is an error: `agui check` says which pages exist and which one you probably meant. More in [Pages, routes and the layout](tutorial-pages.md).

### Components, state, API calls and styles

What several pages share sits next to `src/pages/`, and every page gets it without declaring it:

- **`src/components/`**: components (props and a template). Write `{ "kind": "component", "name": "PageHeader", "props": { "title": "Pricing" } }` on any page.
- **`src/state/`**: global state. `/todos` adds to `todos`, `/` shows how many there are, and the list stays while you move between pages. A page's own `state` starts again each time the page opens.
- **`src/api/`**: one file per server, with its `resources` (GET into state), `mutations` (POST, PUT, PATCH, DELETE from a button) and the state they fill. A page that uses any of them gets the whole file and only shows it. The server must be in `allowHosts` in `agui.json`.
- **`src/styles.css`**: your CSS. Use its classes with `"class"` on an element; a class that is in neither this file nor the registry is an error (UI2016) with the closest name. Every Tailwind class works too (`bg-sky-500`, `md:grid-cols-3`...): agui writes its CSS, with no npm.

A mistake in a shared file is shown on the page that uses it, ending with `(in src/api/users.json)`. More in [Pages, routes and the layout](tutorial-pages.md).

## Step 3: Run it

```sh
agui dev
```

It shows the AGUI banner and where your screen runs:

```
  Dev server
  Local:    http://localhost:4400/
  Network:  use --host 0.0.0.0 to open it to other devices

  watching src/ and registry/manifest.json: the page updates on every save (Ctrl-C to stop)
```

Open **http://localhost:4400** in your browser. You see "Hello AGUI" on a dark page, under a top bar. Press the button: that is your `src/pages/index.json`, running. Click **Todos** in the top bar and add a todo, then **Users**: the list comes from a server, and **Add** sends a new user to it.

Now change `"Hello AGUI"` in `src/pages/index.json` to something else and save. The page updates by itself. Add a new file to `src/pages/` and its address works at once.

- If port 4400 is taken, `agui dev` uses the next free one and says so. Pick one yourself with `agui dev --port 8080`.
- To open it on your phone, start it with `agui dev --host 0.0.0.0` and open the `Network:` address it prints. Both devices must be on the same Wi-Fi.
- Press Ctrl-C to stop it.

## Step 4: Make a mistake on purpose

In `src/pages/index.json`, change the first `"Button"` to `"Buton"` and save. The terminal and the page both show the error (a warning that follows from it comes after):

```
error[UI2001]: Component 'Buton' is not in registry 'solidui'
  --> /root/children/0/children/3/name
  = did you mean "Button"?
```

This is the whole idea of AGUI. The error says **where** the mistake is (`/root/children/0/children/3/name`, a path inside the JSON) and **how to fix it** (`Button`). An AI agent reads the same message and fixes its own mistake. The page keeps showing the last version that worked.

Change it back to `"Button"` and save. The error goes away.

## Step 5: Test it and build it

When you are happy with your site:

```sh
agui test     # every page: no errors, no warnings, it runs, and every link reaches a page (exit code 1 if not, for CI)
agui build    # writes dist/: an index.html per page (about/index.html, ...), the checked pages and the runtime
```

`dist/` is a normal folder of static files, and every page has its own `index.html`, so `/about` works on any static host without rewrite rules. Try it on your computer, then put it on any static web host:

```sh
npx serve dist      # or: bunx serve dist
```

To use other components, change the registry in `agui.json` to another manifest file or an `https://` link. The dev page draws solidUI (registry `solidui`) and the Native set (registry `minimal-ui`); to draw another set's components, show the screen in your own app as in *Show it in your own web page* below. Every option is in the [CLI reference](reference-cli.md).

## Check one file

You do not need a project to check a document. `agui check` reads one file and prints every problem. This is what AI agents use.

The commands below use files inside the repository, so run them in a copy of it (see *Or: build it from a copy of the repository*), or point `--registry` at your own manifest. Save this as `counter.json`:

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

The compiler checks a document against a **registry**, the list of components it may use. Two registries come with AGUI. Check against the solidUI one:

```sh
agui check counter.json --registry vendor/solidui/manifest.json
```

```
ok: no errors (0 warning(s))
```

Break it the same way (`"Buton"`) and run it again:

```
error[UI2001]: Component 'Buton' is not in registry 'solidui'
  --> /root/children/1/name
  = did you mean "Button"?
  = allowed: ["Accordion","Avatar","Badge","Button", ...]

1 error(s). Nothing written.
```

The exit code is 1, so scripts and CI notice. A few useful variations:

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

`check` only checks. `build` also writes the **artifact**, the checked and frozen version the runtime runs:

```sh
agui build counter.json --registry vendor/solidui/manifest.json --strip -o counter.artifact.json
```

```
ok: 3 nodes -> counter.artifact.json (sha256:e3246810...)
```

The hash is a fingerprint: if anyone changes the artifact, the fingerprint changes.

## Show it in your own web page

AGUI has a part for the agent's side and a part for your page:

| Part | What it does | Where it runs |
|---|---|---|
| **Registry** (a JSON file) | Lists the components an agent may use | Read by the agent and the compiler |
| **Compiler** (`agui` command) | Checks a document and explains mistakes | Your computer, a server or CI. Also in the browser as wasm |
| **Runtime** (wasm) | Keeps state and works out what to change | The browser |
| **Host and components** | Turn the runtime's instructions into real buttons and cards | The browser, using your UI library |

The fastest way to see this in a real app is the example in the repository. Its screens are AGUI documents in `examples/web-app/src/screens/`; the build checks them and copies in the browser runtime. It needs **Node.js 22.18 or newer**, or **Bun**:

```sh
node examples/web-app/build.mjs        # or: bun examples/web-app/build.mjs
npx serve examples/web-app/dist -s     # or: bunx serve examples/web-app/dist -s
```

Open the address it prints (usually `http://localhost:3000`): a counter, and an **About** button that moves to a second screen. Edit `home.json`, build again and reload.

To put AGUI in your own page, use the browser SDK in `packages/web` (called `@agui/web`). It holds the Rust runtime (as wasm, already built in the repository) and a small DOM host. In a page served over http (wasm cannot load from a `file://` address):

```html
<div id="app"></div>
<script type="module">
  import { mount, solidUi } from "/packages/web/index.mjs"; // serve the repository folder
  const artifact = await (await fetch("/counter.artifact.json")).text();
  await mount(document.getElementById("app"), artifact, solidUi);
</script>
```

`solidUi` is a ready set of plain-DOM components for the solidui registry. To draw with your own React or Solid components instead, see [Run AGUI in your own app](tutorial-embed.md) and [Components](tutorial-components.md).

### Optional tools

| Tool | Needed for | Install |
|---|---|---|
| **Node.js 22.18 or newer**, or **Bun** | The example web app and these docs on your computer (both work with either). Node also runs the helper tools, tests, the MCP server and Studio | [nodejs.org](https://nodejs.org), [bun.sh](https://bun.sh) |
| `rustup target add wasm32-unknown-unknown` and `cargo install wasm-bindgen-cli` (same version as the `wasm-bindgen` crate, 0.2.130 today) | Rebuilding the browser runtime and compiler (this also needs Bun) after you change the Rust code (the repository already has them built): then run `./packages/web/build.sh` | the two commands |
| **Google Chrome** | The browser tests (`node packages/web/test.mjs`) | [google.com/chrome](https://google.com/chrome) |
| **The `claude` CLI** | Running the eval and Studio against a real model | [claude.com/claude-code](https://claude.com/claude-code) |

## If something goes wrong

| What you see | What to do |
|---|---|
| `agui: command not found` | Open a new terminal (the Rust installer adds `~/.cargo/bin` to your `PATH`). If you built it in a clone, run the `export PATH=...` line again |
| `cargo: command not found` | Rust is not installed, or the terminal was opened before you installed it. Install it from [rustup.rs](https://rustup.rs) and open a new terminal |
| `cargo install --git` asks for a password or says the repository was not found | The repository is public and needs no login, so check the address for a typing mistake. If your own git settings change GitHub addresses, try `CARGO_NET_GIT_FETCH_WITH_CLI=true cargo install --git ...`, so cargo uses your git login |
| `cannot open port 4400` or `port 4400 is in use` | Another program (or another `agui dev`) uses the port. Stop it, or run `agui dev --port 8080` |
| The page does not open on your phone | Start it with `agui dev --host 0.0.0.0` and open the `Network:` address it prints. Both devices must be on the same network |
| `node site/build.ts` fails with a syntax error | Node is older than 22.18. Update it, or use `bun site/build.ts` |
| A blank page, or a wasm error in the browser console | The page was opened as a file. Serve it over http (`agui dev`, `npx serve`, `bunx serve`) |
| `agui check` says `UI2001` (or another `UI` code) | That is the compiler doing its job: read the path and the hint. Every code is in the [error codes](reference-diagnostics.md) |

## Next

- **Learn the language, one idea at a time.** Each tutorial has an example you can edit and run on the page: [Your first UI](tutorial-first-ui.md), [State and actions](tutorial-state.md), [Functions](tutorial-functions.md), [Show and hide](tutorial-visibility.md), [Lists](tutorial-lists.md), [API calls](tutorial-api.md).
- **Let an AI write the screen.** Open the [AI Playground](#/ai), paste your own API key, and describe a screen. The key stays in your browser tab.
- **Teach your own agent.** Give it the [agent skill](agent-skill.md) and a registry. [Use AGUI with an AI agent](ai-agents.md) shows how, including the MCP server.
- **Bring your own design system.** [Registries](registries.md) explains how to turn a component library into a registry.
