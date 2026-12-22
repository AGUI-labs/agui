// Nested state end to end in Chrome with the solidUI kit: Footer columns come from a list of rows that each hold a list of links;
// a button appends a column with its links; a nested object field is shown through dots.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), site = path.join(root, "site");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const doc = { specVersion: "1",
  state: {
    cols: { type: "array", items: { fields: { title: "string", links: { type: "array", items: { fields: { label: "string", href: "string" } } } } },
      initial: [{ title: "Product", links: [{ label: "Pricing", href: "/pricing" }, { label: "Changelog", href: "/changelog" }] }] },
    org: { type: "object", fields: { name: "string", owner: { type: "object", fields: { name: "string" } } }, initial: { name: "Acme", owner: { name: "Asha" } } },
  },
  root: { kind: "component", name: "Column", children: [
    { kind: "component", name: "Text", props: { text: { fn: "concat", args: ["owner ", { bind: "state.org.owner.name" }, " columns ", { fn: "length", args: [{ bind: "state.cols" }] }] } } },
    { kind: "component", name: "Button", props: { label: "Add column" }, on: { press: [{ action: "list.append", target: "cols", value: { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Jobs", href: "/jobs" }] } }] } },
    { kind: "component", name: "Footer", props: { brand: "Acme", columns: { bind: "state.cols" }, copyright: "2026 Acme" } },
  ] } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-nested-")), f = path.join(tmp, "d.json"); fs.writeFileSync(f, JSON.stringify(doc));
const r = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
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
  const links = () => page.evaluate(() => [...document.querySelectorAll("#a footer a, #a a")].map((a) => a.textContent.trim() + "=" + a.getAttribute("href")));
  ok(/owner Asha columns 1/.test(await text()), "a nested object field through dots: " + (await text()).slice(0, 60));
  ok(/Product/i.test(await text()) && (await links()).includes("Pricing=/pricing"), "the footer draws the column and its links from state: " + (await links()).join(", "));
  await page.evaluate(() => [...document.querySelectorAll("#a button")].find((b) => b.textContent.trim() === "Add column").click());
  await new Promise((x) => setTimeout(x, 300));
  ok(/columns 2/.test(await text()) && /Company/i.test(await text()) && (await links()).includes("Jobs=/jobs"), "an appended column with its links shows up: " + (await links()).join(", "));
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
