// node tools/test-registry-import.mjs : the link -> manifest tool, with a local "design system" and a stand-in model.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { fromCatalog, fromCustomElements } from "./registry-import.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const tool = path.join(here, "registry-import.mjs"), agui = path.join(here, "../target/release/agui");
let fails = 0; const ok = (c, m) => { if (c) console.log("ok  ", m); else { fails++; console.log("FAIL", m); } };

const CEM = { schemaVersion: "1.0.0", modules: [{ declarations: [
  { kind: "class", customElement: true, tagName: "ds-button", description: "A button that triggers an action.", attributes: [
      { name: "variant", type: { text: "'primary' | 'neutral' | 'danger'" }, default: "'neutral'", description: "Visual style." },
      { name: "disabled", type: { text: "boolean" }, default: "false" }, { name: "loading", type: { text: "boolean" } }],
    events: [{ name: "ds-click", description: "Clicked.", type: { text: "CustomEvent<{ id: string }>" } }], slots: [{ name: "", description: "Label" }] },
  { kind: "class", customElement: true, tagName: "ds-rating", description: "Star rating.", attributes: [
      { name: "value", type: { text: "number" }, default: "3" }, { name: "size", type: { text: "'sm' | 'lg'" }, default: "'huge'" }] },
  { kind: "class", tagName: "not-an-element" }, { kind: "function", name: "helper" }] }] };
const BAD_MANIFEST = { id: "x", version: "0.1.0", components: { Foo: { semantics: "s", props: { a: { type: "string", default: 5, description: "d" } }, children: { allow: "none" } } } };
const GOOD_MANIFEST = { id: "x", version: "0.1.0", compat: { spec: "^1" }, components: { Foo: { semantics: "Shows foo.", props: { a: { type: "string", default: "z", description: "d" } }, children: { allow: "none" } } } };

// pure conversion
{
  const { manifest } = fromCustomElements(CEM, { id: "ds", stripPrefix: "ds-" });
  const c = manifest.components;
  ok(Object.keys(c).join() === "Button,Rating", "only real custom elements become components, prefix stripped");
  ok(JSON.stringify(c.Button.props.variant.enum) === '["primary","neutral","danger"]' && c.Button.props.variant.default === "neutral", "a string union becomes an enum with its default");
  ok(c.Button.props.disabled.type === "boolean" && c.Button.props.disabled.default === false && c.Button.props.loading.default === undefined, "booleans and defaults are read");
  ok(c.Button.events.click.payload?.id === "string" && !c.Button.events["ds-click"] && c.Button.children.allow === "any" && c.Rating.children.allow === "none", "event payload from CustomEvent<{...}>, event name camelCased without the library prefix; slots decide children");
  ok(c.Rating.props.size.default === undefined, "a default that is not in the enum is dropped, not kept wrong");
}

// TypeScript catalog (solidUI's catalog.ts shape)
{
  const cat = [
    { name: "Switch", category: "Inputs & Controls", summary: "A toggle.", props: [
      { name: "checked", type: "boolean / (val: boolean) => void", defaultVal: "false", description: "On or off." },
      { name: "size", type: '"sm" | "md"', defaultVal: '"md"', description: "Size." },
      { name: "onChange", type: "(checked: boolean) => void", description: "Fired on toggle." },
      { name: "class", type: "string", description: "Extra class." },
      { name: "icon", type: "JSX.Element", description: "Custom icon." }] },
    { name: "Skeleton & Presets", category: "Data & Feedback", summary: "Placeholders.", props: [{ name: "lines", type: "number", defaultVal: "3", description: "Lines." }] },
    { name: "Hooks", category: "Icons & Utilities", summary: "Helpers.", props: [{ name: "createX(a)", type: "string => void", description: "no" }] },
    { name: "WasmThing", category: "Wasm", summary: "x", props: [] },
    { name: "Card", category: "Layout & Surfaces", summary: "Existing.", props: [{ name: "children", type: "JSX.Element", description: "c" }] },
    { name: "Box", category: "Layout & Surfaces", summary: "Wraps content.", props: [{ name: "children", type: "JSX.Element", description: "c" }, { name: "weird / one", type: "string", description: "x" }] },
  ];
  const keep = { Card: { semantics: "mine", props: {}, children: { allow: "any" } } };
  const { manifest, notes } = fromCatalog(cat, { id: "ds", keep });
  const c = manifest.components;
  ok(Object.keys(c).join() === "Card,Switch,SkeletonPresets,Box", "catalog: kept components stay, new ones are added, Wasm and nothing-settable ones are left out");
  ok(c.Card.semantics === "mine", "--merge: an existing entry is never overwritten");
  ok(c.Switch.props.checked.default === false && c.Switch.props.size.enum.join() === "sm,md" && c.Switch.props.size.default === "md", "catalog: boolean, enum and defaults read; \"boolean / (fn)\" is a boolean prop");
  ok(c.Switch.events.change.payload.checked === "boolean" && !c.Switch.props.icon && !c.Switch.props.class && !c.Switch.props.onChange, "catalog: onChange becomes event 'change' with its payload; JSX and class props are left out");
  ok(c.Box.children.allow === "any" && !c.Box.props["weird / one"], "catalog: a children prop means the component takes children; odd prop names are not kept");
  ok(notes.some((n) => /Hooks: skipped/.test(n)) && notes.some((n) => /Switch: left out/.test(n)), "catalog: what was left out is reported");
}

// whole tool against a local server
const calls = [];
const srv = http.createServer((q, r) => {
  let body = ""; q.on("data", (d) => (body += d)); q.on("end", () => {
    if (q.url === "/custom-elements.json") return r.end(JSON.stringify(CEM));
    if (q.url === "/docs.html") return r.end("<h1>DS</h1> Button: variant (primary|neutral), disabled");
    if (q.url === "/api/chat") { // stand-in for Ollama: first answer wrong, second right
      calls.push(JSON.parse(body)); r.setHeader("content-type", "application/json");
      return r.end(JSON.stringify({ message: { content: JSON.stringify(calls.length === 1 ? BAD_MANIFEST : GOOD_MANIFEST) } }));
    }
    r.statusCode = 404; r.end();
  });
}).listen(0);
const port = srv.address().port, tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-ri-"));
// async: the test server lives in this process, so the tool must run beside it, not block it
const run = (args, env = {}) => new Promise((res) => {
  const t = performance.now(); const p = spawn("node", [tool, ...args], { env: { ...process.env, ...env } });
  let stdout = "", stderr = ""; p.stdout.on("data", (d) => (stdout += d)); p.stderr.on("data", (d) => (stderr += d));
  p.on("close", (status) => res({ status, stdout, stderr, ms: Math.round(performance.now() - t) }));
});

let out = path.join(tmp, "ds/manifest.json");
let r = await run([`http://localhost:${port}/custom-elements.json`, "--id", "ds", "--strip-prefix", "ds-", "--out", out]);
ok(r.status === 0 && fs.existsSync(out) && JSON.parse(fs.readFileSync(out, "utf8")).id === "ds", `link -> manifest saved and checked (${r.ms} ms)`);
ok(/2 component/.test(r.stdout) && /0 error/.test(r.stdout), "it reports how many components and the check result");
const chk = spawnSync(agui, ["registry", "check", out], { encoding: "utf8" });
ok(chk.status === 0, "the saved file passes `agui registry check` by itself");

r = await run([`http://localhost:${port}/docs.html`, "--id", "ds", "--out", path.join(tmp, "x.json")]);
ok(r.status === 1 && /--ai/.test(r.stderr) && !fs.existsSync(path.join(tmp, "x.json")), "a docs page without --ai: clear message, nothing saved");

out = path.join(tmp, "ai/manifest.json");
r = await run([`http://localhost:${port}/docs.html`, "--id", "ds", "--ai", "ollama", "--model", "m", "--host", `http://localhost:${port}`, "--out", out]);
ok(r.status === 0 && calls.length === 2 && fs.existsSync(out), `model path: wrong draft, checker errors sent back, second draft saved (${r.ms} ms)`);
console.log("     shown to model:", calls[1].messages.at(-1).content.split("\n").slice(0, 3).join(" / "));
ok(/Writing an AGUI registry manifest/.test(calls[0].messages[0].content) && /An AGUI registry manifest|Shape/.test(JSON.stringify(calls[0])), "the model is given the registry skill as its rules");
ok(/default 5 is not a string/.test(JSON.stringify(calls[1])), "the checker's error text is what the model is shown");

r = await run([`http://localhost:${port}/nothing`, "--id", "ds", "--out", path.join(tmp, "y.json")]);
ok(r.status === 1 && /404/.test(r.stderr), "a dead link says so");
r = await run([`http://localhost:${port}/docs.html`, "--id", "ds", "--ai", "anthropic", "--model", "m", "--out", path.join(tmp, "z.json")], { ANTHROPIC_API_KEY: "" });
ok(r.status === 2 && /ANTHROPIC_API_KEY/.test(r.stderr), "no key in the environment: stops before sending anything");

// speed on a big design system: 300 components
const big = { schemaVersion: "1.0.0", modules: [{ declarations: Array.from({ length: 300 }, (_, i) => ({ kind: "class", customElement: true, tagName: `big-c${i}`, description: `Component ${i}.`, attributes: Array.from({ length: 8 }, (_, k) => ({ name: `p${k}`, type: { text: k % 2 ? "boolean" : "'a' | 'b'" }, default: k % 2 ? "false" : "'a'" })), events: [{ name: "change" }] })) }] };
fs.writeFileSync(path.join(tmp, "big.json"), JSON.stringify(big));
r = await run([path.join(tmp, "big.json"), "--id", "big", "--out", path.join(tmp, "big-out.json")]);
console.log(`     300 components x 8 props, from a file: ${r.ms} ms in total (includes node start and the checker)`);
ok(r.status === 0 && /300 component/.test(r.stdout), "300 components convert and pass the checker");

srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `${fails} FAILED` : "all ok"); process.exit(fails ? 1 : 0);
