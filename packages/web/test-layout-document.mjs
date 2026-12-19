// A document that places Boxes by coordinates (x, y, w, h, right, bottom, centerX, centerY) compiles to plain CSS (no position:absolute).
// In a real browser the rectangles must equal what the Rust layout engine computes for the same coordinates.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const agui = path.join(root, "target/release/agui");
const manifest = path.join(root, "registry/minimal-ui/manifest.json");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-layout-doc-"));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const near = (a, b) => Math.abs(a - b) < 1.01;

// [props of the placed Box, the same placement for the engine as fractions]
const cases = {
  a: [{ x: 10, y: 5, w: 30, h: 20 }, { left: 0.1, top: 0.05, width: 0.3, height: 0.2 }],
  b: [{ right: 4, w: 20, bottom: 6, h: 10 }, { right: 0.04, width: 0.2, bottom: 0.06, height: 0.1 }],
  c: [{ centerX: 10, centerY: -10, w: 20, h: 10 }, { centerX: 0.1, centerY: -0.1, width: 0.2, height: 0.1 }],
  d: [{ x: 5, right: 5, y: 60, h: 15 }, { left: 0.05, right: 0.05, top: 0.6, height: 0.15 }],
  e: [{ x: 10, w: 30, right: 5, y: 80, h: 10 }, { left: 0.1, width: 0.3, right: 0.05, top: 0.8, height: 0.1 }],
};
const box = (props) => ({ kind: "component", name: "Box", props: { background: "#cde", ...props }, children: [{ kind: "text", value: "x" }] });
const doc = { specVersion: "1", root: { kind: "component", name: "Box", props: { positioned: true, width: "full", ratio: 2 }, children: Object.entries(cases).map(([id, [p]]) => ({ ...box(p), key: id })) } };
const f = path.join(tmp, "doc.json");
fs.writeFileSync(f, JSON.stringify(doc));
const b = spawnSync(agui, ["build", f, "--registry", manifest, "-o", f + ".art"], { encoding: "utf8" });
ok(b.status === 0, "the document compiles" + (b.status ? ": " + b.stdout + b.stderr : ""));
const art = fs.readFileSync(f + ".art", "utf8");
ok(!/position:\s*absolute|position:\s*fixed/.test(art), "the artifact holds no position:absolute or fixed");

const engineTree = { id: "page", layout: { left: 0, top: 0, width: 1, height: 1 }, children: Object.entries(cases).map(([id, [, l]]) => ({ id, layout: l })) };
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><body style="margin:0"><div id="app" style="width:800px"></div><script type="module">
    import { mount, minimalUi } from "/index.mjs"; import { mountLayout } from "/layout.mjs";
    await mount(document.getElementById("app"), ${art}, minimalUi, {});
    const el = document.createElement("div"); el.style.cssText = "width:800px;height:400px;position:relative"; document.body.append(el);
    window.view = await mountLayout(el, ${JSON.stringify(engineTree)});
    window.ready = true;</script>`);
  const p = path.join(here, req.url.split("?")[0]);
  if (!p.startsWith(here) || !fs.existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage();
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.waitForFunction("window.ready", { timeout: 20000 });
  const frame = await page.evaluate(() => { const r = document.querySelector("#app > div").getBoundingClientRect(); return [r.width, r.height]; });
  ok(near(frame[0], 800) && near(frame[1], 400), `the frame is 800 x 400 from width full and ratio 2 (${frame})`);
  for (const id of Object.keys(cases)) {
    const css = await page.evaluate((i) => { const fr = document.querySelector("#app > div"), kids = [...fr.children], k = kids["abcde".indexOf(i)], r = k.getBoundingClientRect(), p = fr.getBoundingClientRect(); return [r.x - p.x, r.y - p.y, r.width, r.height]; }, id);
    const eng = await page.evaluate((i) => { const r = document.querySelector(`[data-layout-id="${i}"]`).getBoundingClientRect(), p = document.querySelector('[data-layout-id="page"]').getBoundingClientRect(); return [r.x - p.x, r.y - p.y, r.width, r.height]; }, id);
    ok(css.every((v, i) => near(v, eng[i])), `${id}: document placement ${css.map((v) => v.toFixed(0))} = engine ${eng.map((v) => v.toFixed(0))}`);
  }
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
