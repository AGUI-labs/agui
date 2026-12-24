// The data API's query, in Chrome, on a new project from the server template: a shop page whose list comes from
// data/products.json through /api/products?q={query}&category={category}&sort={sort}. Typing searches, a category filters, a
// sort orders, with no server code; a field name that no item has is a clear error; and the screen editor changes one product
// (its name in data/products.json), never the others.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import net from "node:net";
import { fileURLToPath } from "node:url"; import { spawn, spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), agui = path.join(root, "target/release/agui");
let fails = 0; const ok = (/** @type {unknown} */ c, /** @type {string} */ m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-data-query-"));
ok(spawnSync(agui, ["init", "app", "--template", "server", "--yes"], { cwd: tmp }).status === 0, "agui init --template server");
const app = path.join(tmp, "app"), P = (/** @type {string} */ f) => path.join(app, f);
const products = [
  { id: 1, name: "Aura Headphones", category: "Audio", price: 7999 },
  { id: 2, name: "Lumen Lamp", category: "Home", price: 2499 },
  { id: 3, name: "Drift Mug", category: "Home", price: 699 },
  { id: 4, name: "Desk Lamp", category: "Home", price: 1499 },
  { id: 5, name: "Pulse Earbuds", category: "Audio", price: 3499 },
];
fs.writeFileSync(P("data/products.json"), JSON.stringify(products, null, 2) + "\n");
const refetch = { action: "resource.refetch", resource: "products" };
/** a button that sets a state of the query and fetches again @param {string} target @param {string} value @param {string} label */
const pick = (target, value, label) => ({ kind: "component", name: "Button", props: { label },
  on: { press: [{ action: "state.set", target, value }, refetch] } });
fs.writeFileSync(P("src/pages/shop.json"), JSON.stringify({
  specVersion: "1",
  state: {
    query: { type: "string", initial: "" }, category: { type: "string", initial: "" }, sort: { type: "string", initial: "" },
    products: { type: "array", items: { fields: { id: "number", name: "string", category: "string", price: "number" } }, initial: [] },
    loading: { type: "boolean", initial: false }, failed: { type: "string", initial: "" },
  },
  resources: { products: { url: "/api/products?q={query}&category={category}&sort={sort}", into: "products", loading: "loading", error: "failed" } },
  root: { kind: "component", name: "Layout", children: [
    { kind: "component", name: "Input", props: { label: "Search", value: { bind: "state.query" } },
      on: { change: [{ action: "state.set", target: "query", value: { bind: "event.value" } }, refetch] } },
    pick("category", "Home", "Home only"), pick("sort", "price", "Price: low to high"), pick("sort", "-price", "Price: high to low"),
    { kind: "component", name: "Text", props: { text: { bind: "state.failed" } } },
    { kind: "component", name: "Spinner", visible: { bind: "state.loading" } },
    { kind: "element", tag: "ul", children: [{ kind: "each", of: { bind: "state.products" }, as: "p", key: "id", children: [
      { kind: "element", tag: "li", props: { class: "row" }, children: [{ kind: "text", value: { bind: "p.name" } }] },
    ] }] },
  ] },
}, null, 2));
fs.appendFileSync(P("src/styles.css"), "\n.row { padding: 2px 0; }\n");
const test = spawnSync(agui, ["test"], { cwd: app, encoding: "utf8" });
ok(test.status === 0, "agui test passes " + (test.status ? test.stdout + test.stderr : ""));
const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, () => { const p = /** @type {any} */ (s.address()).port; s.close(() => r(p)); }); });
const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));
const port = await freePort();
const server = spawn(agui, ["dev", "--port", String(port)], { cwd: app, stdio: "ignore" });
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  for (let i = 0; i < 80; i++) { try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await sleep(100); } }
  const api = async (/** @type {string} */ q) => { const r = await fetch(`http://127.0.0.1:${port}/api/products?${q}`); return { status: r.status, body: await r.json() }; };
  ok(JSON.stringify((await api("q=lamp&sort=price")).body.map((/** @type {any} */ p) => p.id)) === "[4,2]", "GET ?q=lamp&sort=price searches and sorts");
  const bad = await api("categry=Home");
  ok(bad.status === 400 && /no item has a field "categry"; the fields are category, id, name, price/.test(bad.body.error), "a field no item has is a 400 that names the fields");
  const p = await browser.newPage(); await p.setViewport({ width: 1200, height: 900 });
  /** @type {string[]} */ const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/shop`, { waitUntil: "load" });
  const rows = () => p.evaluate(() => [...document.querySelectorAll("#app li.row")].map((li) => li.textContent?.trim()));
  const wait = async (/** @type {string} */ want) => { for (let i = 0; i < 60; i++) { if (JSON.stringify(await rows()) === want) return true; await sleep(100); } return false; };
  ok(await wait(JSON.stringify(products.map((x) => x.name))), "the page opens with the whole list (empty values filter nothing)");
  await p.type("#app input", "lamp");
  ok(await wait('["Lumen Lamp","Desk Lamp"]'), "typing searches: " + JSON.stringify(await rows()));
  await p.click("#app input", { clickCount: 3 }); await p.keyboard.press("Backspace");
  ok(await wait(JSON.stringify(products.map((x) => x.name))), "an empty search shows all again");
  const press = (/** @type {string} */ label) => p.evaluate((label) => /** @type {HTMLElement} */ ([...document.querySelectorAll("#app button")].find((b) => b.textContent?.trim() === label))?.click(), label);
  await press("Home only");
  ok(await wait('["Lumen Lamp","Drift Mug","Desk Lamp"]'), "a category filters: " + JSON.stringify(await rows()));
  await press("Price: low to high");
  ok(await wait('["Drift Mug","Desk Lamp","Lumen Lamp"]'), "a sort orders, with the filter: " + JSON.stringify(await rows()));
  await press("Price: high to low");
  ok(await wait('["Lumen Lamp","Desk Lamp","Drift Mug"]'), "-price is high to low: " + JSON.stringify(await rows()));
  // the screen editor: one product's name, in data/products.json, the others as they were
  const html = await (await fetch(`http://127.0.0.1:${port}/shop`)).text();
  const token = /agui-edit" content="([^"]+)/.exec(html)?.[1] || "";
  const edit = async (/** @type {object} */ body) => (await fetch(`http://127.0.0.1:${port}/__agui/edit`, { method: "POST", headers: { "x-agui-edit": token }, body: JSON.stringify(body) })).json();
  const where = await edit({ op: "item", route: "/shop", list: "products", check: true });
  ok(where.ok && where.where === "data" && where.file === "data/products.json", "the editor finds the list in data/products.json " + JSON.stringify(where));
  const done = await edit({ op: "item", route: "/shop", list: "products", id: 4, field: "name", value: "Study Lamp" });
  const saved = JSON.parse(fs.readFileSync(P("data/products.json"), "utf8"));
  ok(done.ok && saved.find((/** @type {any} */ x) => x.id === 4).name === "Study Lamp" && saved.filter((/** @type {any} */ x) => x.name !== products.find((y) => y.id === x.id)?.name).length === 1, "the editor changes that one product only " + JSON.stringify(done));
  await p.reload({ waitUntil: "load" });
  ok(await wait('["Aura Headphones","Lumen Lamp","Drift Mug","Study Lamp","Pulse Earbuds"]'), "the page shows the new name: " + JSON.stringify(await rows()));
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); server.kill(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
