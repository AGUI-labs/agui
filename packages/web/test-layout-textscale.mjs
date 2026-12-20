// Text that scales with its frame: a Box with textScale is a percent of the nearest frame's width (container query units).
// Real Chrome: the same document at 800px and at 400px wide gives half the font size; a nested frame measures against itself;
// and a picture document (pictureDocument) keeps the text size relative to the picture when the picture is shown narrow.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
import { pictureDocument } from "./layout-picture.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const near = (a, b) => Math.abs(a - b) < 0.6;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-ts-"));
const build = (doc, name) => { const f = path.join(tmp, name + ".json"); fs.writeFileSync(f, JSON.stringify(doc)); const r = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" }); ok(r.status === 0, `${name} compiles` + (r.status ? r.stdout + r.stderr : "")); return r.status ? null : fs.readFileSync(f + ".art", "utf8"); };
const doc = { specVersion: "1", root: { kind: "component", name: "Box", props: { positioned: true, width: "full", ratio: 2 }, children: [
  { kind: "component", name: "Box", props: { x: 5, y: 5, textScale: 5 }, children: [{ kind: "text", value: "outer" }] },
  { kind: "component", name: "Box", props: { x: 50, y: 0, w: 50, h: 100, positioned: true }, children: [{ kind: "component", name: "Box", props: { x: 0, y: 0, textScale: 10 }, children: [{ kind: "text", value: "inner" }] }] }] } };
const art = build(doc, "scale");
const pic = pictureDocument({ regions: [{ box: { x: 50, y: 0, w: 50, h: 100 }, items: [{ kind: "heading", text: "Big", box: { x: 55, y: 10, w: 30, h: 10 }, style: { fontSize: 48, fontWeight: 700 } }] }, { box: { x: 0, y: 0, w: 100, h: 100 }, items: [{ kind: "text", text: "Small", box: { x: 5, y: 5, w: 20, h: 5 }, style: { fontSize: 24 } }] }] }, { aspect: 1.5 });
const txt = JSON.stringify(pic);
ok(txt.includes("textScale") && !txt.includes("textSize"), "a picture document gives text sizes as textScale, not fixed tokens");
const picArt = build(pic, "picture");
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><body style="margin:0"><div id="a" style="width:800px"></div><div id="b" style="width:400px"></div><div id="c" style="width:1200px"></div><div id="d" style="width:600px"></div><script type="module">
    import { mount, minimalUi } from "/index.mjs";
    await mount(document.getElementById("a"), ${art}, minimalUi, {}); await mount(document.getElementById("b"), ${art}, minimalUi, {});
    await mount(document.getElementById("c"), ${picArt}, minimalUi, {}); await mount(document.getElementById("d"), ${picArt}, minimalUi, {});
    window.ready = true;</script>`);
  const p = path.join(here, req.url.split("?")[0]); if (!p.startsWith(here) || !fs.existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction("window.ready", { timeout: 20000 });
  const size = (host, word) => page.evaluate((h, w) => { const t = [...document.querySelectorAll(`#${h} *`)].find((e) => e.childNodes.length === 1 && e.firstChild.nodeType === 3 && e.textContent === w); return t ? parseFloat(getComputedStyle(t).fontSize) : null; }, host, word);
  ok(near(await size("a", "outer"), 40) && near(await size("b", "outer"), 20), `textScale 5 is 40px in an 800px frame and 20px in a 400px frame (${await size("a", "outer")}, ${await size("b", "outer")})`);
  ok(near(await size("a", "inner"), 40) && near(await size("b", "inner"), 20), `inside a nested frame (half as wide) textScale 10 measures against the nested frame (${await size("a", "inner")}, ${await size("b", "inner")})`);
  const big12 = await size("c", "Big"), big6 = await size("d", "Big"), small12 = await size("c", "Small"), small6 = await size("d", "Small");
  ok(near(small12, 24) && near(small6, 12), `a 24px line of a 1200px picture is 24px at 1200 and 12px at 600 (${small12}, ${small6})`);
  ok(near(big12, 48) && near(big6, 24), `text inside a nested region also follows the picture width: 48px at 1200, 24px at 600 (${big12}, ${big6})`);
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
