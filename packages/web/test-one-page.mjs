// A project with one screen (agui.json "document", no src/pages/): its Tailwind classes compile and show, in agui dev and in the
// built site. And agui dev says a mistake in agui.json at once, and that it is gone when it is fixed.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import net from "node:net"; import http from "node:http";
import { fileURLToPath } from "node:url"; import { spawn, spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), agui = path.join(path.resolve(here, "../.."), "target/release/agui");
let fails = 0; const ok = (/** @type {unknown} */ c, /** @type {string} */ m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));
const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, () => { const p = /** @type {any} */ (s.address()).port; s.close(() => r(p)); }); });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-one-")), app = path.join(tmp, "app"), one = path.join(tmp, "one");
spawnSync(agui, ["init", "app", "--template", "basic", "--yes"], { cwd: tmp });
// the same registry, one screen
fs.mkdirSync(one); fs.cpSync(path.join(app, "registry"), path.join(one, "registry"), { recursive: true });
const conf = path.join(one, "agui.json"), good = JSON.stringify({ name: "one", document: "screen.json", registry: "registry/manifest.json" }, null, 2);
fs.writeFileSync(conf, good);
const screen = (/** @type {string} */ c) => fs.writeFileSync(path.join(one, "screen.json"), JSON.stringify({ specVersion: "1", root: { kind: "element", tag: "div", props: { id: "box", class: c }, children: [{ kind: "component", name: "Button", props: { label: "Go", class: "p-10" } }] } }, null, 2));
screen("rotatte-12");
const run = (/** @type {string[]} */ ...a) => { const r = spawnSync(agui, a, { cwd: one, encoding: "utf8" }); return { code: r.status, out: r.stdout + r.stderr }; };
ok(/UI2016/.test(run("check", "screen.json", "--registry", "registry/manifest.json").out), "a class that is not one is still refused");
screen("rotate-12");
for (const a of [["check", "screen.json", "--registry", "registry/manifest.json"], ["test"], ["build"]]) { const r = run(...a); ok(r.code === 0, `agui ${a.join(" ")} with a Tailwind class${r.code ? ": " + r.out.slice(0, 300) : ""}`); }
fs.writeFileSync(conf, good.replace('"name"', '"theme": "sea", "name"')); { const r = run("check", "screen.json", "--registry", "registry/manifest.json"); ok(r.code !== 0 && /sea/.test(r.out), "agui check says a wrong theme, as agui build does"); }
fs.writeFileSync(conf, good);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
/** @type {import("node:child_process").ChildProcess | null} */ let server = null; /** @type {http.Server | null} */ let host = null;
try {
  const p = await browser.newPage(); /** @type {string[]} */ const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const look = async (/** @type {string} */ url) => { await p.goto(url, { waitUntil: "load" }); await p.waitForSelector("#app button", { timeout: 15000 }); await sleep(500); return p.evaluate(() => { const b = document.querySelector("#box"), s = b && getComputedStyle(b); return { turned: !!s && (s.rotate !== "none" || s.transform !== "none"), pad: getComputedStyle(/** @type {Element} */ (document.querySelector("#app button"))).paddingTop }; }); };
  const port = await freePort();
  server = spawn(agui, ["dev", "--port", String(port)], { cwd: one, stdio: "ignore" });
  const status = async () => (await fetch(`http://127.0.0.1:${port}/__agui/status`)).json();
  for (let i = 0; i < 80; i++) { try { await status(); break; } catch { await sleep(100); } }
  let l = await look(`http://127.0.0.1:${port}/`);
  ok(l.turned && l.pad === "40px", "agui dev shows the classes, and p-10 wins over the Button's own: " + JSON.stringify(l));
  const v = (await status()).version;
  fs.writeFileSync(conf, good.replace('"name"', '"theme": "sea", "name"')); await sleep(1500);
  let st = await status(); ok(!st.ok && /sea/.test(st.report), "a wrong theme in agui.json shows at once: " + st.report.slice(0, 90));
  fs.writeFileSync(conf, "{ nope"); await sleep(1200);
  st = await status(); ok(!st.ok && /not valid JSON/.test(st.report), "so does an agui.json that is not JSON");
  fs.writeFileSync(conf, good); await sleep(1500);
  st = await status(); ok(st.ok, "and the error goes when it is fixed");
  const w = st.version; fs.writeFileSync(conf, good.replace('"name"', '"theme": "ocean", "name"')); await sleep(1200);
  ok((await status()).version === w && w > v, "a good change of agui.json does not start the page again");
  // the built folder, on a plain static server
  const types = /** @type {Record<string, string>} */ ({ ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" });
  host = http.createServer((q, r) => { const f = path.join(one, "dist", (q.url || "/").split("?")[0].replace(/\/$/, "/index.html")); if (!fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }).end(fs.readFileSync(f)); });
  const hp = await freePort(); await new Promise((r) => host?.listen(hp, () => r(0)));
  l = await look(`http://127.0.0.1:${hp}/`);
  ok(l.turned && l.pad === "40px", "the built site shows them too: " + JSON.stringify(l));
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); server?.kill(); host?.close(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
