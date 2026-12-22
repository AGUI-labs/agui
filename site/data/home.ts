// The words and examples of the docs site's home page. Every JSON example here is a whole AGUI document:
// tools/check-docs.ts compiles each one with the real compiler (verify-all runs it), so the home page never shows a broken example.

/** The document in the hero: written, checked, then run in the browser. */
export const HERO = `{
  "specVersion": "1",
  "state": { "count": { "type": "number", "initial": 0 } },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Counter" },
    "children": [
      { "kind": "component", "name": "Heading",
        "props": { "text": { "bind": "state.count" }, "level": 2 } },
      { "kind": "component", "name": "Button",
        "props": { "label": "Add one", "variant": "primary" },
        "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc" }] } }
    ]
  }
}`;
/** The same document with one typo, to show what the compiler says (exactly one error, with a suggestion). */
export const HERO_TYPO = HERO.replace('"variant": "primary"', '"variant": "primry"');

/** What a screen can do: one short, whole document each. `ok: false` marks an example that must fail to compile. */
export const FEATURES: { title: string; text: string; file: string; code: string; href: string; ok?: boolean }[] = [
  {
    title: "Remember values",
    text: "State is a value the screen remembers. A click changes it, and everything that shows it updates by itself.",
    file: "counter.json",
    href: "#/tutorial-state",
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
    href: "#/tutorial-lists",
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
    href: "#/tutorial-visibility",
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
    href: "#/tutorial-api",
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
    href: "#/tutorial-forms",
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
  {
    title: "Use only your components",
    text: "The registry is the list of components the AI may use. Anything else is an error, with a suggestion.",
    file: "terminal",
    href: "#/registries",
    ok: false,
    code: `{
  "specVersion": "1",
  "root": { "kind": "component", "name": "Buton", "props": { "label": "Save" } }
}`,
  },
];

/** The terminal output shown for the last feature: what `agui check` prints for its document (check-docs compares). */
export const REGISTRY_ERROR = `$ agui check save.json
error[UI2001]: Component 'Buton' is not in registry 'solidui'
  --> /root/name
  = did you mean "Button"?`;

/** The four commands of the agui tool. */
export const COMMANDS: { cmd: string; text: string; lines: string[] }[] = [
  { cmd: "agui init", text: "Make a new project with a first screen, ready to run.", lines: ["agui init my-app", "cd my-app"] },
  { cmd: "agui dev", text: "Open your screen at localhost:4400. The page updates when you save, and mistakes show on the page.", lines: ["agui dev", "agui dev --port 8080"] },
  { cmd: "agui test", text: "Check that there are no errors or warnings and that the first screen runs. Use it in CI.", lines: ["agui test"] },
  { cmd: "agui build", text: "Make a dist/ folder with your screen in it. Put it on any static web host.", lines: ["agui build", "npx serve dist"] },
];

/** Where AGUI meets the AI the reader already uses. */
export const AGENTS: { title: string; text: string; href: string; cta: string }[] = [
  { title: "Claude Code, Codex and other agents with a shell", text: "Give the agent the AGUI skill. It writes the JSON, runs agui check and fixes its own mistakes.", href: "#/ai-agents", cta: "Set it up" },
  { title: "Claude Desktop, Cursor and other MCP apps", text: "Add the AGUI MCP server. The agent can see your components and check its work with tools.", href: "#/ai-agents", cta: "Set it up" },
  { title: "ChatGPT, Gemini and other hosted models", text: "Try it in the AI Playground with your own API key. The key stays in your browser tab.", href: "#/ai", cta: "Open the AI Playground" },
  { title: "Local models", text: "Ollama, LM Studio and llama.cpp work too, with the same check-and-fix loop.", href: "#/ai-agents", cta: "Set it up" },
];

/** Headline numbers from the benchmarks page (eval/README.md and eval/results). */
export const STATS: { value: string; label: string; note: string }[] = [
  { value: "−50%", label: "output tokens", note: "per screen, against HTML + Tailwind (30 tasks, Sonnet)" },
  { value: "−34%", label: "cost", note: "per task, with AGUI's longer prompt counted" },
  { value: "−29%", label: "waiting time", note: "per task, same 30 tasks" },
  { value: "45 / 45", label: "screens work", note: "clicked in a real browser (HTML + JS: 39 / 45, Haiku)" },
];

/** The comparison table: what changes when the AI writes AGUI instead of code. */
export const COMPARE: [string, string, string][] = [
  ["What the AI writes", "Code that runs inside your app", "Data that describes the screen"],
  ["When a mistake is found", "When someone sees a broken screen", "Before the screen runs, with the place and the fix"],
  ["Which components it uses", "Whatever it picks", "Only the ones in your registry"],
  ["Scripts and network", "Can run any script and call any address", "No scripts. You can limit which servers it calls"],
  ["Output per screen", "About 1,321 tokens", "About 654 tokens"],
];
