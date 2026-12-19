// The layout engine in a real browser: rectangles from the Rust solver applied to DOM elements, resize, intrinsic text, updates.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm" };
const tree = {
  id: "page", layout: { left: 0, top: 0, width: 1, height: 1 }, children: [
    { id: "card", layout: { position: { x: 0.05, y: 0.1 }, size: { width: { unit: "fraction", value: 0.42 }, height: { unit: "logical", value: 220 } }, constraints: { minWidth: 260, maxWidth: 640 }, zIndex: 2 },
      style: { background: "#eef" }, children: [
        { id: "title", text: "Account", layout: { left: { unit: "logical", value: 12 }, top: { unit: "logical", value: 10 }, width: "intrinsic", height: "intrinsic" } },
        { id: "badge", layout: { right: { unit: "logical", value: 12 }, top: { unit: "logical", value: 10 }, width: { unit: "logical", value: 40 }, height: { unit: "logical", value: 20 } }, style: { background: "#c33" } }] },
    { id: "side", layout: { right: { unit: "logical", value: 24 }, top: 0.1, width: { unit: "logical", value: 280 }, height: 0.5 }, style: { background: "#cec" } }] };
const server = http.createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><body style="margin:0"><div id="root" style="width:900px;height:600px"></div><script type="module">
    import { mountLayout } from "/layout.mjs";
    window.diag = [];
    window.view = await mountLayout(document.getElementById("root"), ${JSON.stringify(tree)}, { onDiagnostics: (d) => window.diag.push(...d) });
    window.ready = true;</script>`);
  const f = path.join(here, req.url.split("?")[0]);
  if (!f.startsWith(here) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }).end(fs.readFileSync(f));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const near = (a, b) => Math.abs(a - b) < 0.6;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1300, height: 800 });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.waitForFunction("window.ready", { timeout: 15000 });
  const rect = (id) => page.$eval(`[data-layout-id="${id}"]`, (e) => { const r = e.getBoundingClientRect(), p = document.getElementById("root").getBoundingClientRect(); return { x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height, z: getComputedStyle(e).zIndex }; });
  let c = await rect("card"), s = await rect("side");
  ok(near(c.x, 45) && near(c.y, 60) && near(c.w, 378) && near(c.h, 220) && c.z === "2", `card at 5% / 10%, 42% wide, 220 high, z 2 (${JSON.stringify(c)})`);
  ok(near(s.x, 900 - 24 - 280) && near(s.w, 280) && near(s.y, 60), `right-anchored panel: x ${s.x}, width ${s.w}`);
  const t = await rect("title");
  ok(t.w > 20 && t.h > 8 && near(t.x - c.x, 12), `intrinsic title measured by the browser: ${t.w} x ${t.h}`);
  const b = await rect("badge");
  ok(near(b.x + b.w, c.x + c.w - 12), "badge keeps 12px from the card's right edge");
  await page.$eval("#root", (e) => { e.style.width = "1100px"; });
  await page.waitForFunction(() => document.querySelector('[data-layout-id="side"]').getBoundingClientRect().left - document.getElementById("root").getBoundingClientRect().left > 700, { timeout: 5000 });
  c = await rect("card"); s = await rect("side");
  ok(near(s.x, 1100 - 24 - 280) && near(s.w, 280), `after resize to 1100: panel x ${s.x}, width ${s.w} unchanged`);
  ok(near(c.w, 462), `card is 42% of the new width (${c.w})`);
  await page.$eval("#root", (e) => { e.style.width = "400px"; });
  await page.waitForFunction(() => Math.abs(document.querySelector('[data-layout-id="side"]').getBoundingClientRect().left - document.getElementById("root").getBoundingClientRect().left - 96) < 1, { timeout: 5000 });
  c = await rect("card");
  ok(near(c.w, 260), `min width holds on a narrow container (${c.w})`);
  const next = JSON.parse(JSON.stringify(await page.evaluate(() => window.view.result().nodes.length ? 1 : 0)));
  ok(next === 1, "the result is available to the host");
  await page.evaluate((tree) => { tree.children.pop(); tree.children[0].text = undefined; window.view.update(tree); }, tree);
  ok((await page.$('[data-layout-id="side"]')) === null, "update removes a node that left the tree");
  await page.evaluate(() => window.view.dispose());
  ok((await page.$('[data-layout-id="card"]')) === null, "dispose removes the elements");
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
