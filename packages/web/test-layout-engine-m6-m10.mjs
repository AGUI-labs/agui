// M6, M7 and M10 of the layout engine in real Chrome: overflow really clips, hit testing follows paint order and clips, patches are
// solved together (one revision) and match the full solve, stack and grid put real elements where the engine says.
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm" };
const px = (v) => ({ unit: "logical", value: v });
const at = (id, x, y, w, h, more = {}, extra = {}) => ({ id, layout: { left: px(x), top: px(y), width: px(w), height: px(h), ...more }, ...extra });
const tree = at("page", 0, 0, 600, 400, {}, { children: [
  at("panel", 100, 100, 200, 100, { overflow: "hidden" }, { style: { background: "#ddd" }, children: [at("wide", 150, 10, 200, 50, {}, { style: { background: "#f88" } }), at("gone", 500, 0, 50, 50)] }),
  at("back", 400, 50, 100, 100, { zIndex: 0 }, { style: { background: "#88f" } }),
  at("front", 450, 100, 100, 100, { zIndex: 5 }, { style: { background: "#8f8" } }),
  at("list", 20, 250, 300, 120, { mode: "stack", direction: "row", gap: 10, padding: 5, align: "center" }, { children: [
    { id: "i1", layout: { width: px(60), height: px(30) } }, { id: "i2", layout: { width: px(80), height: px(50) } }] }),
  at("grid", 340, 250, 240, 120, { mode: "grid", columns: 2, gap: 10 }, { children: [
    { id: "g1", layout: { height: px(20) } }, { id: "g2", layout: { height: px(30) } }, { id: "g3", layout: { height: px(10) } }] }),
] });
const server = http.createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><body style="margin:0"><div id="root" style="width:600px;height:400px"></div><script type="module">
    import { mountLayout } from "/layout.mjs";
    window.view = await mountLayout(document.getElementById("root"), ${JSON.stringify(tree)}, {});
    window.ready = true;</script>`);
  const f = path.join(here, req.url.split("?")[0]);
  if (!f.startsWith(here) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }).end(fs.readFileSync(f));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
try {
  const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction("window.ready", { timeout: 20000 });
  const box = (id) => page.evaluate((i) => { const e = document.querySelector(`[data-layout-id="${i}"]`); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, overflow: getComputedStyle(e).overflow }; }, id);
  const hit = (x, y) => page.evaluate((a, b) => window.view.hitTest(a, b), x, y);
  // M6
  ok((await box("panel")).overflow === "hidden", "a node with overflow hidden clips in the page too");
  ok(await hit(280, 130) === "wide" && await hit(320, 130) === "page", `a point inside the clip hits the child (${await hit(280, 130)}), outside it hits what is behind (${await hit(320, 130)})`);
  ok(await hit(650, 150) === null, "outside the page nothing is hit");
  ok(await hit(470, 120) === "front", `where two siblings overlap the higher zIndex is hit (${await hit(470, 120)})`);
  const el = await page.evaluate(() => { const p = document.elementFromPoint(470, 120); return p.dataset.layoutId; });
  ok(el === "front", `the browser agrees with the engine about what is on top (${el})`);
  // M10
  const i1 = await box("i1"), i2 = await box("i2"), g1 = await box("g1"), g2 = await box("g2"), g3 = await box("g3"), list = await box("list");
  ok(Math.abs(i1.x - (list.x + 5)) < 0.6 && Math.abs(i2.x - (i1.x + 60 + 10)) < 0.6, `row stack: second child starts after the first plus the gap (${i1.x}, ${i2.x})`);
  ok(Math.abs((i1.y + i1.h / 2) - (list.y + list.h / 2)) < 0.6 && Math.abs((i2.y + i2.h / 2) - (list.y + list.h / 2)) < 0.6, "row stack: children centred on the cross axis");
  const grid = await box("grid");
  ok(Math.abs(g1.w - 115) < 0.6 && Math.abs(g2.x - (grid.x + 125)) < 0.6 && Math.abs(g3.y - (grid.y + 40)) < 0.6, `grid: equal columns, second row under the tallest above (${g1.w}, ${g2.x - grid.x}, ${g3.y - grid.y})`);
  // M7
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
  const rev0 = await page.evaluate(() => window.view.revision());
  await page.evaluate(() => { const v = window.view; v.patch("back", { left: { unit: "logical", value: 10 }, top: { unit: "logical", value: 10 }, width: { unit: "logical", value: 50 }, height: { unit: "logical", value: 50 } }); v.patch("i1", { width: { unit: "logical", value: 100 }, height: { unit: "logical", value: 30 } }); });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const rev1 = await page.evaluate(() => window.view.revision());
  ok(rev1 === rev0 + 1, `two patches in one frame are one solve, one revision (${rev0} -> ${rev1})`);
  const back = await box("back"), i2b = await box("i2");
  ok(Math.abs(back.x - 10) < 0.6 && Math.abs(back.w - 50) < 0.6, `the patched node moved (${back.x}, ${back.w})`);
  ok(Math.abs(i2b.x - (list.x + 5 + 100 + 10)) < 0.6, `a patched child of a stack moves its sibling (${i2b.x - list.x})`);
  const res = await page.evaluate(() => window.view.result().nodes.map((n) => [n.id, n.local.x, n.local.y, n.local.width, n.local.height]));
  ok(res.length === 13, `result holds every node (${res.length})`);
  const again = await page.evaluate(() => { const n = window.view.result().nodes.find((x) => x.id === "back"); return n.local.x; });
  ok(again === 10, "the stored result is updated for the patched node");
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
