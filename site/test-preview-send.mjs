// The Playground preview answers a POST from the site's demo mocks ("POST url" keys), and an unknown POST fails like an unknown GET.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import os from "node:os";
import { spawnSync } from "node:child_process";
import puppeteer from "../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const root = path.resolve(import.meta.dirname, ".."), dist = path.join(root, "site/dist");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const doc = { specVersion: "1", state: { token: { type: "string", initial: "" }, err: { type: "string", initial: "" }, bad: { type: "string", initial: "" } },
  mutations: { good: { method: "POST", url: "https://api.example.com/login", into: "token", path: "data.token", error: "err" }, nope: { method: "POST", url: "https://api.example.com/unknown", error: "bad" } },
  root: { kind: "component", name: "Column", children: [
    { kind: "component", name: "Button", props: { label: "Good" }, on: { press: [{ action: "mutation.run", mutation: "good" }] } },
    { kind: "component", name: "Button", props: { label: "Nope" }, on: { press: [{ action: "mutation.run", mutation: "nope" }] } },
    { kind: "component", name: "Text", props: { text: { fn: "concat", args: ["token=", { bind: "state.token" }, " bad=", { bind: "state.bad" }] } } }] } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-ps-")), f = path.join(tmp, "d.json");
fs.writeFileSync(f, JSON.stringify(doc));
const b = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
ok(b.status === 0, "document compiles" + (b.status ? b.stdout + b.stderr : ""));
const art = JSON.parse(fs.readFileSync(f + ".art", "utf8"));
const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const mocks = JSON.parse(html.match(/window\.SITE=(\{.*?\})<\/script>/s)[1].replace(/\\u003c/g, "<")).mocks.send;
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".json": "application/json" };
const server = http.createServer((req, res) => { let p = path.join(dist, req.url.split("?")[0]); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) return res.writeHead(404).end(); res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p)); }).listen(0);
const br = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await br.newPage();
  await page.goto(`http://localhost:${server.address().port}/preview.html`);
  await page.waitForFunction(() => document.readyState === "complete");
  await new Promise((r) => setTimeout(r, 800));
  await page.evaluate((artifact, mocks) => window.postMessage({ type: "run", artifact, mocks, theme: "light" }, "*"), art, mocks);
  await page.waitForFunction(() => document.querySelectorAll("button").length >= 2, { timeout: 10000 });
  const click = (l) => page.evaluate((x) => [...document.querySelectorAll("button")].find((b) => b.textContent.includes(x)).click(), l);
  const text = () => page.evaluate(() => document.body.textContent);
  await click("Good"); await page.waitForFunction(() => document.body.textContent.includes("token=demo-token-123"), { timeout: 5000 });
  ok(true, "a known POST gets its demo answer in the preview");
  await click("Nope"); await page.waitForFunction(() => /bad=\S/.test(document.body.textContent), { timeout: 5000 });
  ok((await text()).includes("bad=not found"), "an unknown POST fails with the server text, like an unknown GET");
} finally { await br.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
