// End to end in real Chrome with the solidUI kit: a table's selection arrives as a list (event.selected) and goes into a set and a list;
// an upload's first file arrives as an object (event.first) and fills an object state; event.first.name fills text.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), site = path.join(root, "site");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const el = (name, props, on) => ({ kind: "component", name, props, ...(on ? { on } : {}) });
const len = (b) => ({ fn: "length", args: [{ bind: b }] });
const doc = { specVersion: "1",
  state: { picked: { type: "set", items: "string", initial: [] }, order: { type: "array", items: "string", initial: [] },
    file: { type: "object", fields: { name: "string", size: "number" } }, label: { type: "string", initial: "none" } },
  root: { kind: "component", name: "Column", children: [
    el("Text", { text: { fn: "concat", args: ["picked ", len("state.picked"), " order ", len("state.order"), " file ", { bind: "state.file.name" }, " ", { bind: "state.file.size" }, " label ", { bind: "state.label" }] } }),
    el("VirtualizedTable", { columns: [{ key: "name", label: "Name" }], rows: [{ id: "r1", name: "Asha" }, { id: "r2", name: "Dev" }], selectable: true, height: 200, selected: { bind: "state.picked" } },
      { select: [{ action: "set.replace", target: "picked", value: { bind: "event.selected" } }, { action: "list.replace", target: "order", value: { bind: "event.selected" } }] }),
    el("Button", { label: "Clear" }, { press: [{ action: "set.clear", target: "picked" }] }),
    el("FileUpload", { title: "Upload", files: [] },
      { add: [{ action: "state.set", target: "file", value: { bind: "event.first" } }, { action: "state.set", target: "label", value: { bind: "event.first.name" } }] }),
  ] } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-ev-")), f = path.join(tmp, "d.json"); fs.writeFileSync(f, JSON.stringify(doc));
const r = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "-o", f + ".art"], { encoding: "utf8" });
ok(r.status === 0, "document compiles " + (r.status ? r.stdout + r.stderr : ""));
const art = fs.readFileSync(f + ".art", "utf8");
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const u = req.url.split("?")[0];
  if (u === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><head><meta charset="utf-8"><link rel="stylesheet" href="/kit/agui-kit.css"></head><body><div id="a"></div><script type="module">
    import { mount } from "/index.mjs"; import { solidKit } from "/kit/agui-kit.js"; await mount(document.getElementById("a"), ${art}, solidKit, {}); window.ready = true;</script>`);
  const p = u.startsWith("/kit/") ? path.join(site, u) : path.join(here, u);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction("window.ready", { timeout: 30000 });
  const text = () => page.evaluate(() => document.getElementById("a").innerText.replace(/\s+/g, " "));
  ok(/picked 0 order 0 file 0 label none/.test(await text()), "first screen: " + (await text()).slice(0, 80));
  const boxes = await page.$$('#a input[type="checkbox"]');
  ok(boxes.length >= 2, `the table draws row checkboxes (${boxes.length})`);
  await page.evaluate(() => { const b = [...document.querySelectorAll('#a input[type="checkbox"]')]; b[b.length - 2].click(); });
  await new Promise((x) => setTimeout(x, 300));
  ok(/picked 1 order 1/.test(await text()), "choosing a row: the list goes into a set and a list: " + (await text()).slice(0, 80));
  await page.evaluate(() => { const b = [...document.querySelectorAll('#a input[type="checkbox"]')]; b[b.length - 1].click(); });
  await new Promise((x) => setTimeout(x, 300));
  ok(/picked 2 order 2/.test(await text()), "a second row: " + (await text()).slice(0, 80));
  await page.evaluate(() => [...document.querySelectorAll("#a button")].find((b) => b.textContent.trim() === "Clear").click());
  await new Promise((x) => setTimeout(x, 300));
  const ticked = await page.evaluate(() => [...document.querySelectorAll('#a input[type="checkbox"]')].filter((b) => b.checked).length);
  ok(/picked 0/.test(await text()) && ticked === 0 && !/selected/.test((await text()).split("SELECT")[0].replace(/picked \d/, "")), `set.clear on the bound set unticks the table's rows (ticked ${ticked}): ` + (await text()).slice(0, 90));
  await page.evaluate(() => {
    const input = document.querySelector('#a input[type="file"]'); const dt = new DataTransfer();
    dt.items.add(new File(["hello"], "cv.pdf")); dt.items.add(new File(["x"], "b.png")); input.files = dt.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await new Promise((x) => setTimeout(x, 300));
  ok(/file cv\.pdf 5 label cv\.pdf/.test(await text()), "an upload: the first file as an object fills the object state, event.first.name fills text: " + (await text()).slice(0, 90));
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
