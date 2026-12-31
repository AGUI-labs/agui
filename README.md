<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/agui-mark-dark.svg"/><img src="docs/assets/agui-mark.svg" alt="AGUI logo" width="96" height="96"/></picture>
</p>
<h1 align="center">AGUI</h1>

<p align="center">
  <b>A simple JSON language for screens. An AI writes it, AGUI checks it, your app shows it.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License: Apache-2.0"/>
  <img src="https://img.shields.io/badge/built%20with-Rust%20%2B%20WebAssembly-orange" alt="Built with Rust and WebAssembly"/>
  <a href="https://github.com/Frame-Square/agui/releases/latest"><img src="https://img.shields.io/github/v/release/Frame-Square/agui?label=version&color=8b6cf0" alt="The newest version"/></a>
  <img src="https://img.shields.io/badge/status-pre--alpha-yellow" alt="Status: pre-alpha"/>
</p>

<div align="center">
  <a href="site/content/getting-started.md">Get started</a>
  &nbsp;•&nbsp;
  <a href="site/content/introduction.md">Docs</a>
  &nbsp;•&nbsp;
  <a href="#quick-links">Quick links</a>
  &nbsp;•&nbsp;
  <a href="https://github.com/Frame-Square/agui/issues">Issues</a>
  &nbsp;•&nbsp;
  <a href="site/content/roadmap.md">Roadmap</a>
</div>

> [!WARNING]
> **AGUI is early pre-alpha and will change a lot, with no backward compatibility before 1.0.** The JSON language, the `agui` command and the templates can change between versions. Some features are [not built yet](site/content/roadmap.md). The safety checks have not been audited by an outside team. **Do not use it in production.**

### [Read the step-by-step guide →](site/content/getting-started.md)

## What is AGUI?

AGUI lets an AI agent build user interfaces, safely.

The AI does not write React or HTML. It writes a small description of the screen: which components to show, what they say, and what happens on a click. Then AGUI:

1. **checks** it. If something is wrong, it says exactly **where** and **how to fix it**, so the AI can fix its own mistake;
2. **runs** it in the browser, drawn with **your** components.

### Before: the AI writes JSON

The first way, and it still works. For a small change the AI writes the whole page again.

<p align="center">
  <img src="docs/assets/pipeline.svg" alt="A person asks an AI agent. The agent writes AGUI JSON. AGUI checks it against your list of components and sends errors back until it is right. Then the browser runs it with your own components." width="100%"/>
</p>

### Now: the AI writes TextDSL

The AI writes [TextDSL](site/content/reference-text.md), a short text with one line per component. AGUI makes the JSON file from it. For a change the AI sends only the lines that differ. Your project holds only JSON, as before.

<p align="center">
  <img src="docs/assets/pipeline-dsl.svg" alt="A person asks an AI agent. The agent writes TextDSL. AGUI makes the JSON from it and checks it against your list of components; errors go back with the line until it is right. Then the browser runs it with your own components." width="100%"/>
</p>

### Try it

Everything happens with one command, `agui`:

```sh
agui init my-app   # create a new project
agui dev           # run it at http://localhost:4400 (the page updates when you save; click Edit to change it on the screen)
agui test          # make sure everything is correct
agui build         # make a folder you can put on any web host
```

In your project a screen is plain JSON. This is a counter with a button:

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

And this is what the AI writes for it, in TextDSL:

```text
spec 1
state count: number = 0
Column
  Text text=concat("Count: ", $count)
  Button label=Add
    on press: state.update target=count op=inc
```

Why not let the AI write React or HTML directly?

- **You choose the components.** The AI can only use the components on your list (the **registry**), so every screen looks like your app.
- **Mistakes are cheap.** Every error comes with a code, the exact place in the file and a hint such as `did you mean "Button"?`. The AI reads it and fixes it in the next try.
- **Safe by default.** A screen cannot run scripts, can only call the servers you allow, and cannot put a password in a link. See [Safety](site/content/safety.md).
- **Fast.** Checking a screen takes milliseconds. The part in the browser is Rust compiled to WebAssembly.
- **Tailwind built in.** Any Tailwind class works in a page (`bg-sky-500`, `hover:bg-sky-600`, `md:grid-cols-3`): `agui` writes its CSS. No npm, no Node. See [Styles](site/content/tutorial-pages.md#styles-srcstylescss-and-tailwind).
- **Change it on the screen.** Click a part of the page to change its text or props, drag parts to another place, add or remove components. It is written to your JSON files, checked by the compiler first. The people who run the site can do it too, after a login (`agui start --edit`). See [Edit the page on the screen](site/content/tutorial-edit.md).

## Install

AGUI works on macOS, Linux and Windows. One line installs it in a few seconds: it downloads the ready `agui` of the latest release and checks it, no Rust needed. On another computer (for example Linux on ARM) the same line builds it with Rust, which takes a few minutes, and installs Rust first if it is missing.

```sh
# macOS and Linux
curl -fsSL https://raw.githubusercontent.com/Frame-Square/agui/main/install.sh | bash
```

```powershell
# Windows (PowerShell)
irm https://raw.githubusercontent.com/Frame-Square/agui/main/install.ps1 | iex
```

Or build the newest code with cargo:

```sh
cargo install --git https://github.com/Frame-Square/agui agui-cli

# or, from a copy of this repository
git clone https://github.com/Frame-Square/agui.git
cd agui
cargo install --path crates/agui-cli
```

Then run `agui`. It shows the AGUI banner and the first commands to run.

> [!NOTE]
> Nothing is on npm or crates.io yet: AGUI comes from its repository on GitHub, `Frame-Square/agui`.

> [!TIP]
> `agui: command not found`? Open a new terminal. `agui` is in `~/.cargo/bin`, which must be on your `PATH`; the script prints the line to add when it is missing.

### Upgrade

```sh
agui update           # the newest agui in place of this one
agui update --check   # only says whether there is a newer one
```

It downloads the ready binary of the latest release (no Rust needed) and checks it. It shows how far it is in percent. When there is no release for your computer, it builds the newest code with cargo, which takes a few minutes. An older `agui` without this command: run the install line again.

```sh
# in your copy of the repository
git pull
cargo install --path crates/agui-cli --force
```

## Quick start

Create a project and run it (in a terminal, `agui init` asks for a template: basic, base, tailwind, landing or server):

```sh
agui init my-app
cd my-app
agui dev
```

Open **http://localhost:4400**. Every file in `src/pages/` is a page at its own address (`src/pages/about.json` is `/about`), and `src/pages/layout.json` is the top bar and footer around them. Components every page may use go in `src/components/`, global state in `src/state/`, API calls in `src/api/`, your CSS in `src/styles.css` and files served as they are in `public/`. Change some text in `src/pages/index.json` and save: the page updates by itself. Make a mistake on purpose (write `Buton` instead of `Button`) and save: the error shows in the terminal **and** on the page:

```
error[UI2001]: Component 'Buton' is not in registry 'solidui'
  --> /root/children/0/children/3/name
  = did you mean "Button"?
```

When you are happy with it:

```sh
agui test    # every page: no errors, no warnings, it runs, every link reaches a page (exit code 1 if not, for CI)
agui build   # dist/ is a finished website: try it with `npx serve dist`, then upload it anywhere
```

| `agui dev` option | What it does |
|---|---|
| (none) | Port **4400**, only on this computer. If 4400 is busy, it uses the next free port and tells you |
| `--port 8080` | Use exactly this port |
| `--host 0.0.0.0` | Also open it on other devices on your Wi-Fi (a phone): it prints a `Network:` address |

Stuck? The [step-by-step guide](site/content/getting-started.md) has every step with its output, and a list of common problems and their fixes.

## Quick links

- Intro
  - [What is AGUI?](site/content/introduction.md)
  - [Get started, step by step](site/content/getting-started.md)
  - [How AGUI works](site/content/concepts.md)
  - [When to use AGUI](site/content/when-to-use.md)
  - [Glossary (every word explained)](site/content/glossary.md)

- The `agui` command
  - [`agui init`, `agui dev`, `agui test`, `agui build`](site/content/reference-cli.md#a-project-dev-test-and-build)
  - [`agui check` and every option](site/content/reference-cli.md)
  - [Error codes](site/content/reference-diagnostics.md)

- Writing screens
  - [Document format](site/content/reference-document.md)
  - [State and actions](site/content/reference-actions.md)
  - [Functions (expressions)](site/content/reference-expressions.md)
  - [TextDSL, what AI agents write](site/content/reference-text.md)

- Components
  - [Use and create components](site/content/tutorial-components.md)
  - [Connect an external registry](site/content/registries.md)
  - [Use AGUI with solidUI](site/content/solidui.md)
  - [Write and check a registry](docs/REGISTRY.md)

- AI agents
  - [Use AGUI with an AI agent](site/content/ai-agents.md)
  - [The agent skill (what the AI reads)](skills/agui/SKILL.md)
  - [MCP server](tools/mcp/README.md)

- In your app
  - [Run AGUI in your own app](site/content/tutorial-embed.md)
  - [Example web app](examples/web-app/README.md)
  - [React example](packages/web/examples/react)

- About the project
  - [Safety](site/content/safety.md)
  - [Updates (what is new in every version)](site/content/updates.md)
  - [Roadmap](site/content/roadmap.md)
  - [Test results with AI models](eval/README.md)
  - [Architecture, explained from zero](docs/ARCHITECTURE.md)

## Guides

- First steps
  - [Make your first screen](site/content/tutorial-first-ui.md)
  - [Make a counter that remembers a number](site/content/tutorial-state.md)
  - [Show text that changes (functions)](site/content/tutorial-functions.md)

- Build screens
  - [Show or hide part of a screen](site/content/tutorial-visibility.md)
  - [Show a list](site/content/tutorial-lists.md)
  - [Make a form with checks](site/content/tutorial-forms.md)
  - [Load data from an API](site/content/tutorial-api.md)
  - [Edit the page on the screen (and let AI change a part)](site/content/tutorial-edit.md)
  - [Developer tools](site/content/tutorial-devtools.md)

- Work with AI
  - [Let Claude Code, Codex, Cursor or Gemini CLI write screens](site/content/ai-agents.md#claude-code-codex-cursor-and-gemini-cli)
  - [Connect Claude Desktop, Cursor or any MCP client](site/content/ai-agents.md#claude-desktop-cursor-and-other-mcp-clients)
  - [Use ChatGPT or another hosted model](site/content/ai-agents.md#chatgpt-and-other-hosted-models)
  - [Use a local model (Ollama, LM Studio)](site/content/ai-agents.md#a-local-model-ollama-lm-studio-llamacpp)
  - [Keep the AI inside your limits](site/content/ai-agents.md#keep-the-agent-inside-your-limits)

- Ship it
  - [Put a screen in your web page](site/content/tutorial-embed.md)
  - [Build a site and put it online](#quick-start)
  - [Add your own component](site/content/tutorial-components.md)

## Contributing

Want to change AGUI itself? Read [CONTRIBUTING.md](CONTRIBUTING.md): how to set it up, run every test, and where everything is.

## License

AGUI is licensed under the [Apache License 2.0](LICENSE).
