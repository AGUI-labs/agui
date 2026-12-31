// The words and examples of the docs site's home page. Every JSON example here is a whole AGUI document:
// tools/check-docs.ts compiles each one with the real compiler (verify-all runs it), so the home page never shows a broken example.

/** The document in the hero: written, checked, then run in the browser. */
export const HERO = `{
  "specVersion": "1",
  "state": { "count": { "type": "number", "initial": 0 } },
  "root": {
    "kind": "component", "name": "Card",
    "props": { "title": "Counter" },
    "children": [
      { "kind": "component", "name": "Heading",
        "props": { "text": { "bind": "state.count" }, "level": 2 } },
      { "kind": "component", "name": "Button",
        "props": { "label": "Add one", "variant": "primary" },
        "on": { "press": [
          { "action": "state.update", "target": "count", "op": "inc" }
        ] } }
    ]
  }
}`;
/** The same document with one typo, to show what the compiler says (exactly one error, with a suggestion). */
export const HERO_TYPO = HERO.replace('"variant": "primary"', '"variant": "primry"');

/** What a screen can do: one short, whole document each. */
export const FEATURES: { title: string; text: string; file: string; code: string; href: string }[] = [
  {
    title: "Remember values",
    text: "State is a value the screen remembers. A click changes it, and everything that shows it updates by itself.",
    file: "counter.json",
    href: "/tutorial-state",
    code: `{
  "specVersion": "1",
  "state": { "count": { "type": "number", "initial": 0 } },
  "root": {
    "kind": "component", "name": "Button",
    "props": { "label": { "fn": "concat", "args": ["Clicked ", { "bind": "state.count" }] } },
    "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc" }] }
  }
}`,
  },
  {
    title: "Show lists",
    text: "Repeat a part of the screen for every item in a list. Add, change and remove items with ready actions.",
    file: "fruits.json",
    href: "/tutorial-lists",
    code: `{
  "specVersion": "1",
  "state": { "fruits": { "type": "array", "items": "string", "initial": ["Apple", "Mango"] } },
  "root": {
    "kind": "component", "name": "Column",
    "children": [
      { "kind": "each", "of": { "bind": "state.fruits" }, "as": "fruit", "children": [
        { "kind": "component", "name": "Text", "props": { "text": { "bind": "fruit" } } }
      ] },
      { "kind": "component", "name": "Button", "props": { "label": "Add a banana" },
        "on": { "press": [{ "action": "list.append", "target": "fruits", "value": "Banana" }] } }
    ]
  }
}`,
  },
  {
    title: "Show and hide",
    text: "Show a part of the screen only when a condition is true, like a button that appears after you tick a box.",
    file: "terms.json",
    href: "/tutorial-visibility",
    code: `{
  "specVersion": "1",
  "state": { "agree": { "type": "boolean", "initial": false } },
  "root": {
    "kind": "component", "name": "Column",
    "children": [
      { "kind": "component", "name": "Checkbox",
        "props": { "label": "I agree", "checked": { "bind": "state.agree" } },
        "on": { "change": [{ "action": "state.set", "target": "agree", "value": { "bind": "event.checked" } }] } },
      { "kind": "component", "name": "Button", "props": { "label": "Continue" },
        "visible": { "bind": "state.agree" } }
    ]
  }
}`,
  },
  {
    title: "Load data from an API",
    text: "Read JSON from a server into state. The screen can show a loading message and an error by itself.",
    file: "weather.json",
    href: "/tutorial-api",
    code: `{
  "specVersion": "1",
  "state": {
    "temp": { "type": "number", "initial": 0 },
    "busy": { "type": "boolean", "initial": false }
  },
  "resources": {
    "weather": { "url": "https://api.example.com/weather?city=Pune",
      "fields": { "temp": "data.temperature" }, "loading": "busy" }
  },
  "root": { "kind": "component", "name": "Text",
    "props": { "text": { "fn": "if", "args": [{ "bind": "state.busy" }, "Loading…",
      { "fn": "concat", "args": [{ "bind": "state.temp" }, " °C"] }] } } }
}`,
  },
  {
    title: "Check forms",
    text: "Write the rules for a field, and the message for each rule. The field shows the message while it is wrong.",
    file: "password.json",
    href: "/tutorial-forms",
    code: `{
  "specVersion": "1",
  "state": { "password": { "type": "string", "initial": "" } },
  "root": {
    "kind": "component", "name": "Input",
    "props": { "label": "Password", "inputType": "password", "value": { "bind": "state.password" },
      "checks": [
        { "rule": "required", "message": "Password is required" },
        { "rule": "minLength", "value": 8, "message": "At least 8 characters" }
      ] },
    "on": { "change": [{ "action": "state.set", "target": "password", "value": { "bind": "event.value" } }] }
  }
}`,
  },
];

/** The four commands of the agui tool. */
/**
 * The commands, shown like a terminal: what you type and what agui prints (copied from real runs of the agui command on the
 * starter project; the long hashes are cut).
 */
export const COMMANDS: { cmd: string; title: string; text: string; href: string; out: string }[] = [
  { cmd: "agui init", title: "Start a project", href: "/getting-started", text: "Make a new site that compiles at once: src/pages/ (each file is a page at its own address), a shared layout, components, global state, an API file, your CSS and public/. Pick a template: basic, base, tailwind, landing or server.",
    out: `$ agui init my-app

  Created my-app/ (basic template)
    src/pages/        layout.json (top bar, footer), index.json /, todos.json /todos (state), users.json /users (API calls), about.json /about
    src/components/   shared components (PageHeader), on every page
    src/state/        global state (todos), kept while moving between pages
    src/api/          servers: GET (resources) and POST (mutations) for users
    src/styles.css    your CSS and classes (Tailwind too)
    public/           files served as they are (logo.png is /logo.png)
    agui.json, registry/manifest.json (solidUI), README.md

  Next:
    cd my-app
    agui dev      then open the address it prints` },
  { cmd: "agui dev", title: "See it while you work", href: "/getting-started", text: "Open the site at localhost:4400. The pages build again every time you save, a mistake shows on the page and in the terminal, and Edit changes a part right on the page.",
    out: `$ agui dev
ok: 4 page(s) -> dist/pages/ (/, /about, /todos, /users)

  Dev server
  Local:    http://localhost:4400/
  Network:  use --host 0.0.0.0 to open it to other devices

  watching src/ and registry/manifest.json: the page updates on every save` },
  { cmd: "agui check", title: "Find the mistake", href: "/reference-diagnostics", text: "Check one document. Every error says where it is in the JSON and how to fix it, so an AI agent can correct itself.",
    out: `$ agui check src/pages/index.json
error[UI2001]: Component 'Buton' is not in registry 'solidui'
  --> /root/children/0/children/3/name
  = did you mean "Button"?

1 error(s). Nothing written.` },
  { cmd: "agui test", title: "Test it in CI", href: "/reference-cli", text: "Every page must compile with no errors and no warnings and run, and every link must reach a page. Exit code 1 if not.",
    out: `$ agui test
ok   src/pages/layout.json compiles against solidui@0.7.0: no errors, no warnings
ok   src/pages/index.json (/) compiles against solidui@0.7.0: no errors, no warnings
ok   src/pages/index.json (/) runs: the runtime built the first screen
ok   src/pages/about.json (/about) compiles against solidui@0.7.0: no errors, no warnings
ok   src/pages/about.json (/about) runs: the runtime built the first screen
ok   src/pages/todos.json (/todos) compiles against solidui@0.7.0: no errors, no warnings
ok   src/pages/todos.json (/todos) runs: the runtime built the first screen
ok   src/pages/users.json (/users) compiles against solidui@0.7.0: no errors, no warnings
ok   src/pages/users.json (/users) runs: the runtime built the first screen

9 passed, 0 failed` },
  { cmd: "agui build", title: "Ship it", href: "/reference-cli", text: "Write a dist/ folder with an index.html per page, the checked pages and the runtime. Put it on any static web host.",
    out: `$ agui build
ok: built dist/ (4 page(s): /, /about, /todos, /users; 3046 KB): an index.html per page, routes.json, pages/ and agui/ (the runtime).
    Host the folder on any static server, for example: npx serve dist` },
  { cmd: "agui start", title: "Run it for real", href: "/reference-cli", text: "Serve the built site and its data API with one command: compressed, cached, with no Node and no other server. Add --edit and people with the password can change the pages in the browser.",
    out: `$ agui start
  App server
  Local:    http://localhost:4400/   (the site in dist/)

  Ctrl-C to stop` },
  { cmd: "agui update", title: "Get the newest AGUI", href: "/updates", text: "Download the newest version, check it and put it in place of the old one. No Rust needed on macOS, Linux (x64) and Windows (x64).",
    out: `$ agui update
Downloading agui 0.3.0...
agui 0.2.2 -> 0.3.0. Start agui dev again if it is running.
What is new: https://github.com/Frame-Square/agui/releases/tag/v0.3.0` },
  { cmd: "agui ssr", title: "First screen as HTML", href: "/reference-cli", text: "Run a built document once and write its first screen as HTML, so the page shows something before any script loads. For now it works with the Native components (registry minimal-ui), not yet with solidUI.",
    out: `$ agui ssr native.artifact.json -o first.html
ok: 458 bytes of HTML -> first.html` },
  { cmd: "agui registry check", title: "Check your components", href: "/registries", text: "Is your list of components something an AI can rely on? Wrong types, bad defaults and missing descriptions are reported.",
    out: `$ agui registry check registry/manifest.json
solidui@0.7.0: 86 component(s), 0 example(s) checked, 0 error(s), 0 warning(s)` },
];

/** Editing on the screen: the points under the picture. */
export const EDITING: { title: string; text: string }[] = [
  { title: "Click and change", text: "Text, pictures, colours, sizes. The change is saved in your own JSON file, not in a copy." },
  { title: "Drag, add, remove", text: "Move a part to another place, or add one from the list, also inside a Card, an Accordion or a Modal." },
  { title: "See where it goes", text: "A part you drag goes with the mouse, the others make room, and everything glides to its new place." },
  { title: "Nothing breaks", text: "The compiler checks every change to a page first. A wrong one is refused, and Undo takes back the others." },
];

/** What a whole app gets, next to its screens. */
export const APP: { title: string; text: string; href: string; cta: string }[] = [
  { title: "Many pages", text: "Each file in src/pages/ is a page at its own address, with a shared layout, components and state.", href: "/tutorial-pages", cta: "Pages and layout" },
  { title: "A data API with no code", text: "data/orders.json becomes /api/orders: list, add, change, delete, search, filter and sort.", href: "/reference-cli", cta: "How it works" },
  { title: "Themes and Tailwind", text: "Eight themes in dark and light, your own brand colour, and Tailwind classes built in, with no npm.", href: "/tutorial-pages", cta: "Style your app" },
  { title: "Developer tools", text: "See errors, server calls, what depends on what, components and events, right on the page.", href: "/tutorial-devtools", cta: "Take the tour" },
];

/** The row of names under the hero: the tools and models the cards of AGENTS speak of. */
export const TOOLS = ["Claude Code", "Codex", "Cursor", "ChatGPT", "Gemini", "Ollama", "LM Studio", "llama.cpp"];

/** Where AGUI meets the AI the reader already uses. */
export const AGENTS: { title: string; text: string; href: string; cta: string }[] = [
  { title: "Claude Code, Codex and other agents with a shell", text: "Give the agent the AGUI skill. It writes the JSON, runs agui check and fixes its own mistakes. A small change goes as short text and costs few tokens.", href: "/ai-agents", cta: "Set it up" },
  { title: "Claude Desktop, Cursor and other MCP apps", text: "Add the AGUI MCP server: it is inside the agui command, and agui init sets it up. The agent can see your components and check its work with tools.", href: "/ai-agents", cta: "Set it up" },
  { title: "ChatGPT, Gemini and other hosted models", text: "Try it in the AI Playground with your own API key. The key stays in your browser tab.", href: "/ai", cta: "Open the AI Playground" },
  { title: "Local models", text: "Ollama, LM Studio and llama.cpp work too, with the same check-and-fix loop.", href: "/ai-agents", cta: "Set it up" },
];

/** Headline numbers from the benchmarks page (eval/README.md and eval/results). */
/**
 * The benchmark on the home page, like Bun's: one tab per measure, one bar per way of writing the screen.
 * Tokens, cost and time: eval/run.ts --gens agui,html,jsx --model sonnet, 30 tasks, 22 Dec 2026 (eval/README.md).
 * Screens that work: 15 scenarios x 3 runs clicked in headless Chrome, Haiku, 17 Dec 2026 (no JSX arm in that test).
 */
export const BENCH: { tab: string; title: string; note: string; better: "lower" | "higher"; rows: { name: string; value: number; shown: string }[] }[] = [
  { tab: "Output tokens", title: "What the model writes, per screen", better: "lower", note: "Average output tokens per task. Sonnet, the same 30 UI tasks for each.",
    rows: [{ name: "AGUI", value: 998, shown: "998" }, { name: "JSX (React)", value: 1218, shown: "1,218" }, { name: "HTML + Tailwind", value: 1311, shown: "1,311" }] },
  { tab: "Time", title: "Waiting for the answer", better: "lower", note: "Average seconds per task, from the request to the last token. Same run.",
    rows: [{ name: "AGUI", value: 9.8, shown: "9.8 s" }, { name: "JSX (React)", value: 11.6, shown: "11.6 s" }, { name: "HTML + Tailwind", value: 11.7, shown: "11.7 s" }] },
  { tab: "Cost", title: "What a screen costs", better: "lower", note: "Average cost per task in US dollars, with AGUI's longer prompt (the list of components) counted. Same run.",
    rows: [{ name: "AGUI", value: 0.0181, shown: "$0.0181" }, { name: "JSX (React)", value: 0.019, shown: "$0.0190" }, { name: "HTML + Tailwind", value: 0.0197, shown: "$0.0197" }] },
  { tab: "Screens that work", title: "Screens that behave correctly", better: "higher", note: "15 scenarios, 3 runs each, clicked and typed in a real browser. Haiku, 17 Dec 2026. JSX was not in this test.",
    rows: [{ name: "AGUI", value: 45, shown: "45 / 45" }, { name: "HTML + JS", value: 39, shown: "39 / 45" }] },
];

/** The comparison table: what changes when the AI writes AGUI instead of code. */
export const COMPARE: [string, string, string][] = [
  ["What the AI writes", "Code that runs inside your app", "Data that describes the screen"],
  ["When a mistake is found", "When someone sees a broken screen", "Before the screen runs, with the place and the fix"],
  ["Which components it uses", "Whatever it picks", "Only the ones in your registry"],
  ["Scripts and network", "Can run any script and call any address", "No scripts. You can limit which servers it calls"],
  ["Output per screen", "About 1,218 tokens (JSX) or 1,311 (HTML)", "About 998 tokens"],
];
