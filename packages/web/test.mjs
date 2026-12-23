// Loads the SDK as a real ES module over http in headless Chrome: mount, click, update, dispose, two mounts share one wasm.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import os from "node:os";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const counter = fs.readFileSync(path.join(root, "eval/results/2026-12-17T00-48-13-666Z/artifacts/toggle-panel.artifact.json"), "utf8");
// resource document, compiled by the real CLI
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-web-test-"));
fs.writeFileSync(path.join(tmp, "res.json"), JSON.stringify({ specVersion: "1",
  state: { city: { type: "string", initial: "-" }, busy: { type: "boolean", initial: false }, err: { type: "string", initial: "" } },
  resources: { w: { url: "https://api.example.com/w", into: "city", path: "data.city", loading: "busy", error: "err" } },
  root: { kind: "component", name: "Stack", children: [
    { kind: "component", name: "Text", props: { content: { bind: "state.city" } } },
    { kind: "component", name: "Text", props: { content: { fn: "if", args: [{ bind: "state.busy" }, "loading", "idle"] } } },
    { kind: "component", name: "Text", props: { content: { bind: "state.err" } } },
    { kind: "component", name: "Button", props: { label: "Reload" }, on: { press: [{ action: "resource.refetch", resource: "w" }] } }] } }));
const b = spawnSync(path.join(root, "target/release/agui"), ["build", path.join(tmp, "res.json"), "--registry", path.join(root, "registry/minimal-ui/manifest.json"), "-o", path.join(tmp, "res.art.json")], { encoding: "utf8" });
if (b.status) { console.error(b.stdout, b.stderr); process.exit(1); }
const resArt = fs.readFileSync(path.join(tmp, "res.art.json"), "utf8");
// todo list document (array state, each, list actions)
fs.writeFileSync(path.join(tmp, "todo.json"), JSON.stringify({ specVersion: "1",
  state: { todos: { type: "array", items: { fields: { title: "string", done: "boolean" } }, initial: [{ title: "milk", done: false }] }, draft: { type: "string", initial: "" } },
  root: { kind: "component", name: "Stack", children: [
    { kind: "each", of: { bind: "state.todos" }, as: "todo", children: [
      { kind: "component", name: "Stack", children: [
        { kind: "component", name: "Text", props: { content: { bind: "todo.title" } } },
        { kind: "component", name: "Badge", props: { label: "done" }, visible: { bind: "todo.done" } },
        { kind: "component", name: "Button", props: { label: "toggle" }, on: { press: [{ action: "list.set", target: "todos", index: { bind: "index" }, field: "done", value: { fn: "not", args: [{ bind: "todo.done" }] } }] } },
        { kind: "component", name: "Button", props: { label: "delete" }, on: { press: [{ action: "list.remove", target: "todos", index: { bind: "index" } }] } }] }] },
    { kind: "component", name: "Input", props: { label: "New", value: { bind: "state.draft" } }, on: { change: [{ action: "state.set", target: "draft", value: { bind: "event.value" } }] } },
    { kind: "component", name: "Button", props: { label: "add" }, on: { press: [{ action: "list.append", target: "todos", value: { title: { bind: "state.draft" }, done: false } }, { action: "state.set", target: "draft", value: "" }] } },
    { kind: "component", name: "Text", props: { content: { fn: "concat", args: ["count: ", { fn: "length", args: [{ bind: "state.todos" }] }] } } }] } }));
const tb = spawnSync(path.join(root, "target/release/agui"), ["build", path.join(tmp, "todo.json"), "--registry", path.join(root, "registry/minimal-ui/manifest.json"), "-o", path.join(tmp, "todo.art.json")], { encoding: "utf8" });
if (tb.status) { console.error(tb.stdout, tb.stderr); process.exit(1); }
const todoArt = fs.readFileSync(path.join(tmp, "todo.art.json"), "utf8");
const types = { ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".html": "text/html", ".json": "application/json" };
const server = http.createServer((req, res) => {
  if (req.url === "/todo.json") return res.writeHead(200, { "content-type": "application/json" }).end(todoArt);
  if (req.url === "/todo") return res.writeHead(200, { "content-type": "text/html" }).end(`<div id="t"></div><script type="module">
    import { mount, minimalUi } from "/index.mjs";
    window.app = await mount(document.getElementById("t"), await (await fetch("/todo.json")).text(), minimalUi);
    window.ready = true;</script>`);
  if (req.url === "/res.json") return res.writeHead(200, { "content-type": "application/json" }).end(resArt);
  if (req.url === "/res") return res.writeHead(200, { "content-type": "text/html" }).end(`<div id="r"></div><script type="module">
    import { mount, minimalUi } from "/index.mjs";
    window.pending = []; window.fetched = [];
    // a fetch we answer by hand: nothing is sent anywhere
    const fake = (url, init) => new Promise((resolve, reject) => { window.fetched.push({ url, creds: init.credentials }); window.pending.push({ resolve, reject }); });
    window.app = await mount(document.getElementById("r"), await (await fetch("/res.json")).text(), minimalUi, { fetch: fake });
    window.ready = true;</script>`);
  if (req.url === "/artifact.json") return res.writeHead(200, { "content-type": "application/json" }).end(counter);
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<div id="a"></div><div id="b"></div><script type="module">
    import { mount, minimalUi } from "/index.mjs";
    const art = await (await fetch("/artifact.json")).text();
    window.apps = [await mount(document.getElementById("a"), art, minimalUi), await mount(document.getElementById("b"), JSON.parse(art), minimalUi)];
    window.ready = true;</script>`);
  const f = path.join(here, req.url.split("?")[0]);
  if (!f.startsWith(here) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }).end(fs.readFileSync(f));
}).listen(0);
const port = server.address().port;
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
try {
  const page = await browser.newPage();
  const errs = []; page.on("pageerror", (e) => errs.push(e.message)); page.on("requestfailed", (r) => errs.push("failed " + r.url()));
  page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("favicon.ico") && errs.push(r.status() + " " + r.url()));
  await page.goto(`http://localhost:${port}/`);
  await page.waitForFunction("window.ready", { timeout: 15000 });
  const text = (sel) => page.$eval(sel, (e) => e.textContent);
  const before = await text("#a");
  ok(before.length > 0 && (await text("#b")) === before, "two mounts render the same UI");
  await page.evaluate(() => [...document.querySelectorAll("#a button")][0].click());
  const after = await text("#a");
  ok(after !== before, "click in #a changes #a");
  ok((await text("#b")) === before, "#b is independent (own state)");
  await page.evaluate(() => window.apps[0].dispose());
  ok((await text("#a")) === "", "dispose clears the root");
  ok(errs.length === 0, "no console errors" + (errs.length ? ": " + errs[0] : ""));

  // ---- resources ----
  const rp = await browser.newPage();
  const rerrs = []; rp.on("pageerror", (e) => rerrs.push(e.message));
  await rp.goto(`http://localhost:${port}/res`);
  await rp.waitForFunction("window.ready", { timeout: 15000 });
  const rt = () => rp.$eval("#r", (e) => e.innerText.replace(/\s+/g, " ").trim());
  const answer = (i, ok, body) => rp.evaluate((i, ok, body) => window.pending[i].resolve(ok ? new Response(body, { status: 200 }) : new Response("", { status: 503 })), i, ok, body);
  const tick = () => new Promise((r) => setTimeout(r, 80));
  ok((await rt()).includes("loading"), "first frame shows loading");
  ok(JSON.stringify(await rp.evaluate("window.fetched")) === JSON.stringify([{ url: "https://api.example.com/w", creds: "omit" }]), "one fetch, https, credentials omitted");
  await answer(0, true, '{"data":{"city":"Pune"}}'); await tick();
  ok((await rt()).startsWith("Pune idle"), "answer shows value and ends loading: " + (await rt()));
  await rp.click("#r button"); await tick();
  ok((await rt()).includes("loading"), "refetch shows loading again");
  await answer(1, false); await tick();
  ok((await rt()).includes("request failed: 503") && (await rt()).startsWith("Pune"), "failure shows error and keeps old value: " + (await rt()));
  // two quick reloads of one URL share the request in flight (the cache), and the latest one gets its answer
  await rp.click("#r button"); await rp.click("#r button"); await tick();
  ok((await rp.evaluate("window.pending.length")) === 3, "two quick reloads of one URL send one request");
  await answer(2, true, '{"data":{"city":"New"}}'); await tick();
  ok((await rt()).startsWith("New idle"), "the shared answer reaches the latest request: " + (await rt()));
  ok(rerrs.length === 0, "no page errors in resource page" + (rerrs.length ? ": " + rerrs[0] : ""));

  // ---- each / array state ----
  const tp = await browser.newPage();
  const terrs = []; tp.on("pageerror", (e) => terrs.push(e.message));
  await tp.goto(`http://localhost:${port}/todo`);
  await tp.waitForFunction("window.ready", { timeout: 15000 });
  const tt = () => tp.$eval("#t", (e) => [...e.querySelectorAll("*")].filter((x) => !x.children.length && x.textContent.trim()).map((x) => x.textContent.trim()).join(" "));
  const click = (label, nth = 0) => tp.evaluate((l, n) => [...document.querySelectorAll("#t button")].filter((b) => b.textContent === l)[n].click(), label, nth);
  const rows = () => tp.$$eval("#t .stack > .stack, #t .stack > div", (d) => d.length);
  ok((await tt()) === "milk toggle delete New add count: 1", "initial row from state, hidden badge not shown: " + (await tt()));
  await tp.type("#t input", "eggs"); await click("add");
  ok((await tt()).startsWith("milk toggle delete eggs toggle delete New") && (await tt()).endsWith("count: 2"), "append adds a row after the first: " + (await tt()));
  ok((await tp.$eval("#t input", (i) => i.value)) === "", "draft cleared after add");
  await click("toggle", 1);
  ok((await tt()).includes("eggs done toggle delete New"), "toggle shows the badge on the second row only: " + (await tt()));
  await click("delete", 0);
  ok((await tt()).startsWith("eggs done toggle delete New") && (await tt()).endsWith("count: 1"), "delete first row, values shift up: " + (await tt()));
  for (let i = 0; i < 40; i++) { await tp.type("#t input", "r" + i); await click("add"); }
  for (let i = 0; i < 40; i++) await click("delete", 0);
  ok((await tt()).endsWith("count: 1"), "40 adds and 40 deletes leave one row: " + (await tt()));
  const hostNodes = await tp.evaluate(() => document.querySelectorAll("#t *").length);
  ok(hostNodes < 40, "DOM is not leaking removed rows (" + hostNodes + " elements)");
  ok(terrs.length === 0, "no page errors in todo page" + (terrs.length ? ": " + terrs[0] : ""));
} finally { await browser.close(); server.close(); }
process.exit(fails ? 1 : 0);
