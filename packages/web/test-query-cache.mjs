// The resource cache (like TanStack Query), in Chrome with the solidUI kit and a counting fetch:
//   one cache shared by two mounts: the second mount shows the last answer at once (no loading) and fetches again behind it;
//   keep "60s": no request at all; two resources with one URL: one request; resource.refetch: always a request;
//   a mutation that succeeds makes the answers under its path old and the resource on screen fetches again, once;
//   a tab that comes back into view fetches old answers again; a mount without a shared cache starts empty.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), site = path.join(root, "site");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const URL_ = "https://api.example.com/items";
const make = (keep) => ({ specVersion: "1",
  state: { items: { type: "array", items: { fields: { id: "number", title: "string" } }, initial: [] }, more: { type: "array", items: { fields: { id: "number", title: "string" } }, initial: [] },
    busy: { type: "boolean", initial: false }, t: { type: "string", initial: "new" } },
  resources: { list: { url: URL_, into: "items", path: "items", loading: "busy", ...(keep ? { keep } : {}) }, same: { url: URL_, into: "more", path: "items", ...(keep ? { keep } : {}) } },
  mutations: { add: { method: "POST", url: URL_, body: { title: "t" } } },
  root: { kind: "component", name: "Column", children: [
    { kind: "component", name: "Text", props: { text: { fn: "if", args: [{ bind: "state.busy" }, "loading", "idle"] } } },
    { kind: "component", name: "Text", props: { text: { fn: "concat", args: ["rows:", { fn: "length", args: [{ bind: "state.items" }] }, " more:", { fn: "length", args: [{ bind: "state.more" }] }] } } },
    { kind: "component", name: "Button", props: { label: "Reload" }, on: { press: [{ action: "resource.refetch", resource: "list" }] } },
    { kind: "component", name: "Button", props: { label: "Add" }, on: { press: [{ action: "mutation.run", mutation: "add" }] } },
  ] } });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-cache-"));
const arts = ["", "60s"].map((keep, i) => {
  const f = path.join(tmp, `d${i}.json`); fs.writeFileSync(f, JSON.stringify(make(keep)));
  const r = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
  ok(r.status === 0, `document (keep ${keep || "0s"}) compiles ` + (r.status ? r.stdout + r.stderr : ""));
  return fs.readFileSync(f + ".art", "utf8");
});
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const u = req.url.split("?")[0];
  if (u === "/page") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><head><meta charset="utf-8"><link rel="stylesheet" href="/kit/agui-kit.css"></head><body><div id="a"></div><script type="module">
    import { mount, createQueryCache } from "/index.mjs"; import { solidKit } from "/kit/agui-kit.js";
    const docs = [${arts.join(",")}];
    // the server: counts requests, answers after window.delay ms with as many rows as requests so far
    window.gets = 0; window.posts = 0; window.delay = 0;
    const fetchFake = async (url, init) => {
      if (init && init.method === "POST") { window.posts++; return new Response("{}", { status: 201 }); }
      const n = ++window.gets; await new Promise((r) => setTimeout(r, window.delay));
      return new Response(JSON.stringify({ items: Array.from({ length: n }, (_, i) => ({ id: i + 1, title: "r" + i })) }), { status: 200 });
    };
    const shared = createQueryCache(); let app;
    window.show = async (doc, own) => { app?.dispose(); app = await mount(document.getElementById("a"), docs[doc], solidKit, { fetch: fetchFake, queryCache: own ? undefined : shared }); };
    /** @type {any} */ (window).text = () => document.getElementById("a").innerText;
    window.ready = true;</script>`);
  const p = u.startsWith("/kit/") ? path.join(site, u) : path.join(here, u);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const wait = (ms) => new Promise((x) => setTimeout(x, ms));
try {
  const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/page`); await page.waitForFunction(() => window.ready);
  const gets = () => page.evaluate(() => window.gets);
  const text = () => page.evaluate(() => window.text());
  const press = (l) => page.evaluate((l) => [...document.querySelectorAll("#a button")].find((b) => b.textContent.trim() === l).click(), l);

  await page.evaluate(() => window.show(0)); await wait(300);
  ok((await gets()) === 1 && /idle/.test(await text()) && /rows:1 more:1/.test(await text()), `two resources with one URL send one request (${await gets()}): ${await text()}`);

  // the page again, keep 0s: the last answer at once, no loading, then the new one from behind
  await page.evaluate(() => { window.delay = 400; return window.show(0); }); await wait(30);
  const early = await text();
  ok(/idle/.test(early) && /rows:1/.test(early), `opened again: the cached answer shows at once with no loading: ${early.replace(/\n/g, " ")}`);
  await wait(600);
  ok((await gets()) === 2 && /rows:2/.test(await text()), `and it was fetched again behind it (${await gets()} requests): ${(await text()).replace(/\n/g, " ")}`);

  // keep 60s: within it, no request
  await page.evaluate(() => { window.delay = 0; return window.show(1); }); await wait(300);
  ok((await gets()) === 2 && /rows:2/.test(await text()), `keep "60s": opened again within it, no request (${await gets()})`);

  // a tab coming back: a fresh answer is not fetched again
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await wait(300);
  ok((await gets()) === 2, `keep "60s": a tab coming back into view fetches nothing while fresh (${await gets()})`);

  // resource.refetch always asks the server
  await press("Reload"); await wait(300);
  ok((await gets()) === 3 && /rows:3/.test(await text()), `Reload (resource.refetch) skips the cache (${await gets()})`);

  // a mutation makes the answers under its path old: the list on screen fetches again, once
  await press("Add"); await wait(400);
  ok((await page.evaluate(() => window.posts)) === 1 && (await gets()) === 4 && /rows:4/.test(await text()), `a POST made /items old: one new request (${await gets()}), the list shows it: ${(await text()).replace(/\n/g, " ")}`);

  // keep 0s and the tab coming back: fetched again
  await page.evaluate(() => window.show(0)); await wait(300);
  const before = await gets();
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await wait(300);
  ok((await gets()) === before + 1, `keep 0s: a tab coming back into view fetches again (${before} -> ${await gets()})`);

  // a mount with its own cache starts empty: loading first
  await page.evaluate(() => { window.delay = 300; return window.show(0, true); }); await wait(30);
  ok(/loading/.test(await text()), `a mount without the shared cache shows loading: ${(await text()).replace(/\n/g, " ")}`);
  await wait(500);
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
