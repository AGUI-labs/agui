// node site/test-previews.mjs : every component of the solidUI registry has a docs page whose live preview draws (not "No implementation").
// This is what caught a stale kit bundle: the registry grew, site/kit/agui-kit.js did not, and new components showed "No implementation for X".
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import puppeteer from "../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
execFileSync("node", [path.join(here, "build.mjs")], { stdio: "ignore" });
const dist = path.join(here, "dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".md": "text/markdown", ".svg": "image/svg+xml" };
const server = http.createServer((req, res) => {
  const f = path.join(dist, decodeURIComponent(req.url.split("?")[0]));
  const file = fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, "index.html") : f;
  if (!file.startsWith(dist) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" }).end(fs.readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
const names = Object.keys(JSON.parse(fs.readFileSync(path.join(here, "data/manifest.json"), "utf8")).components);
// pages are named after solidUI's catalog; two registry names differ from their catalog page
const PAGE = { ResizableSplit: "resizable", Badge: "pills", Skeleton: "skeleton-presets", Toast: "sooner", FileUpload: "uploadmedia" };
const EMPTY_OK = new Set(["Spinner", "Skeleton"]); // draw shapes, no text
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage(); await page.setViewport({ width: 1400, height: 1000 });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  const bad = [];
  for (const n of names) {
    await page.goto(`${base}#/components/solidui/${PAGE[n] || n.toLowerCase()}`); await page.reload();
    await page.waitForSelector(".tabs button", { timeout: 10000 }).catch(() => {});
    await page.evaluate(() => [...document.querySelectorAll(".tabs button")].find((x) => /Preview Catalog/.test(x.textContent))?.click());
    await page.waitForFunction(() => { const f = [...document.querySelectorAll("iframe")].find((x) => x.offsetParent !== null); return f && f.contentDocument && f.contentDocument.body && f.contentDocument.body.children.length > 0; }, { timeout: 8000 }).catch(() => {});
    await new Promise((r) => setTimeout(r, 600));
    const r = await page.evaluate(() => { const f = [...document.querySelectorAll("iframe")].find((x) => x.offsetParent !== null); if (!f) return { frame: false }; const d = f.contentDocument; return { frame: true, unsupported: !!d.querySelector("[data-agui-unsupported]"), len: d.body.innerText.length, html: d.body.innerHTML.length }; });
    if (!r.frame || r.unsupported || (!EMPTY_OK.has(n) && r.len < 2) || r.html < 20) bad.push(`${n} ${JSON.stringify(r)}`);
  }
  ok(bad.length === 0, `all ${names.length} registry components draw in their docs page${bad.length ? ": " + bad.join("; ") : ""}`);
  ok(errs.length === 0, `no page errors (${errs.slice(0, 2).join(" | ")})`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} FAILED` : "all ok"); process.exit(fails ? 1 : 0);
