// mergeBy end to end in Chrome with the solidUI kit: the list loads slowly (a mock fetch that waits); the user adds a row and edits one
// while it loads; when the answer arrives both stay. Without mergeBy (second document) the answer replaces them.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), site = path.join(root, "site");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const make = (merge) => ({ specVersion: "1",
  state: { todos: { type: "array", items: { fields: { id: "number", title: "string" } }, initial: [{ id: 1, title: "first" }] }, busy: { type: "boolean", initial: false } },
  resources: { list: { url: "https://api.example.com/todos", into: "todos", path: "items", loading: "busy", ...(merge ? { mergeBy: "id" } : {}) } },
  root: { kind: "component", name: "Column", children: [
    { kind: "component", name: "Text", props: { text: { fn: "if", args: [{ bind: "state.busy" }, "loading", "idle"] } } },
    { kind: "each", of: { bind: "state.todos" }, as: "t", children: [{ kind: "component", name: "Text", props: { text: { fn: "concat", args: ["todo:", { bind: "t.title" }] } } }] },
    { kind: "component", name: "Button", props: { label: "Add mine" }, on: { press: [{ action: "list.append", target: "todos", value: { id: 99, title: "mine" } }] } },
    { kind: "component", name: "Button", props: { label: "Edit first" }, on: { press: [{ action: "list.set", target: "todos", where: { id: 1 }, field: "title", value: "edited" }] } },
  ] } });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-merge-"));
const arts = [true, false].map((m) => {
  const f = path.join(tmp, `d${m}.json`); fs.writeFileSync(f, JSON.stringify(make(m)));
  const r = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
  ok(r.status === 0, `document (mergeBy ${m}) compiles ` + (r.status ? r.stdout + r.stderr : ""));
  return fs.readFileSync(f + ".art", "utf8");
});
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const u = req.url.split("?")[0];
  const m = u.match(/^\/doc(\d)$/);
  if (m) return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><head><meta charset="utf-8"><link rel="stylesheet" href="/kit/agui-kit.css"></head><body><div id="a"></div><script type="module">
    import { mount } from "/index.mjs"; import { solidKit } from "/kit/agui-kit.js";
    let release; const gate = new Promise((r) => (release = r)); window.release = release;
    const slow = async () => { await gate; return new Response(JSON.stringify({ items: [{ id: 1, title: "first from server" }, { id: 2, title: "second" }] }), { status: 200, headers: { "content-type": "application/json" } }); };
    await mount(document.getElementById("a"), ${arts[Number(m[1])]}, solidKit, { fetch: slow }); window.ready = true;</script>`);
  const p = u.startsWith("/kit/") ? path.join(site, u) : path.join(here, u);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const wait = (ms) => new Promise((x) => setTimeout(x, ms));
try {
  for (const [n, merge] of [[0, true], [1, false]]) {
    const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
    await page.goto(`http://localhost:${server.address().port}/doc${n}`); await page.waitForFunction("window.ready", { timeout: 30000 });
    const text = () => page.evaluate(() => document.getElementById("a").innerText.replace(/\s+/g, " "));
    const press = (label) => page.evaluate((l) => [...document.querySelectorAll("#a button")].find((b) => b.textContent.trim() === l).click(), label);
    ok(/loading/.test(await text()), `mergeBy ${merge}: the list is loading`);
    await press("Add mine"); await press("Edit first"); await wait(150);
    ok(/todo:edited/.test(await text()) && /todo:mine/.test(await text()), `mergeBy ${merge}: the user's add and edit show while it loads`);
    await page.evaluate(() => window.release()); await wait(400);
    const t = await text();
    if (merge) ok(/idle todo:edited todo:second todo:mine/.test(t), "mergeBy: the edit and the added row stay, the server's new row comes in: " + t);
    else ok(/idle todo:first from server todo:second Add/.test(t), "without mergeBy the answer replaces the list (the old behaviour): " + t);
    ok(errs.length === 0, "no page errors " + errs.join("; "));
    await page.close();
  }
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
