// Luna with React components, end to end in real Chrome: compile a document against the example registry, bundle the React
// adapter, mount on the Rust runtime, click, and check that React drew what the runtime decided.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";
import puppeteer from "../../../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.resolve(here, "../..");
const luna = path.resolve(web, "../../target/release/luna");
fs.mkdirSync(path.join(here, "dist"), { recursive: true });
const c = spawnSync(luna, ["build", path.join(here, "counter.json"), "--registry", path.join(here, "registry.json"), "--strip", "-o", path.join(here, "dist/counter.artifact.json")], { encoding: "utf8" });
if (c.status) { console.error(c.stdout, c.stderr); process.exit(1); }
await build({ entryPoints: [path.join(here, "app.mjs")], bundle: true, format: "esm", outfile: path.join(here, "dist/app.js"), external: ["/index.mjs"], logLevel: "error", define: { "process.env.NODE_ENV": '"production"' } });
const types = { ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".html": "text/html", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<div id="app"></div><script type="module" src="/examples/react/dist/app.js"></script>`);
  const f = path.join(web, url);
  if (!f.startsWith(web) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }).end(fs.readFileSync(f));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? "ok   " : "FAIL ") + msg); if (!cond) fails++; };
try {
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && !/404/.test(m.text()) && errs.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("favicon.ico") && errs.push(r.status() + " " + r.url()));
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.waitForFunction("window.ready", { timeout: 20000 });
  const text = () => page.evaluate(() => document.getElementById("app").innerText.replace(/\s+/g, " ").trim());
  const click = (label) => page.evaluate((l) => [...document.querySelectorAll("button")].find((b) => b.textContent === l).click(), label);
  ok((await text()).startsWith("Count: 0"), `React draws the first state: "${await text()}"`);
  await click("Add"); await click("Add"); await click("Add");
  ok((await text()).startsWith("Count: 3"), `three clicks, the runtime counts: "${await text()}"`);
  await click("Reset");
  ok((await text()).startsWith("Count: 0"), "reset");
  ok(await page.evaluate(() => !!document.querySelector("#app button") && !document.querySelector("#app [data-reactroot]")), "plain DOM out of React roots");
  await page.evaluate(() => window.app.dispose());
  ok((await text()) === "", "dispose unmounts every React root");
  ok(errs.length === 0, "no console errors or warnings" + (errs.length ? ": " + errs[0] : ""));
} finally {
  await browser.close();
  server.close();
}
console.log(fails ? `${fails} failure(s)` : "all ok");
process.exit(fails ? 1 : 0);
