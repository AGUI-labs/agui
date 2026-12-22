// Object state in real Chrome (wasm runtime): fields read, one field changes at a time, others stay.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const el = (name, props, on, children) => ({ kind: "component", name, props, ...(on ? { on } : {}), ...(children ? { children } : {}) });
const doc = { specVersion: "1", state: { user: { type: "object", fields: { name: "string", age: "number", admin: "boolean" }, initial: { name: "Asha", age: 30 } }, picked: { type: "set", items: "string", initial: ["z"] } },
  root: el("Stack", {}, null, [
    el("Input", { label: "Name", value: { bind: "state.user.name" } }, { change: [{ action: "state.set", target: "user.name", value: { bind: "event.value" } }] }),
    el("Text", { content: { fn: "concat", args: [{ bind: "state.user.name" }, ", ", { bind: "state.user.age" }] } }),
    el("Text", { content: { fn: "if", args: [{ bind: "state.user.admin" }, "Admin", "Member"] } }),
    el("Button", { label: "Birthday" }, { press: [{ action: "state.update", target: "user.age", op: "inc" }] }),
    el("Button", { label: "Toggle admin" }, { press: [{ action: "state.update", target: "user.admin", op: "toggle" }] }),
    el("Text", { content: { fn: "concat", args: ["picked ", { fn: "length", args: [{ bind: "state.picked" }] }] } }),
    el("Button", { label: "Pick three" }, { press: [{ action: "set.replace", target: "picked", value: "a, b,,a ,c" }] }),
  ]) };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-obj-")), f = path.join(tmp, "d.json"); fs.writeFileSync(f, JSON.stringify(doc));
const r = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "registry/minimal-ui/manifest.json"), "-o", f + ".art"], { encoding: "utf8" });
ok(r.status === 0, "document compiles " + (r.status ? r.stdout + r.stderr : ""));
const art = fs.readFileSync(f + ".art", "utf8");
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><body><div id="a"></div><script type="module">
    import { mount, minimalUi } from "/index.mjs"; await mount(document.getElementById("a"), ${art}, minimalUi, {}); window.ready = true;</script>`);
  const p = path.join(here, req.url.split("?")[0]); if (!p.startsWith(here) || !fs.existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction("window.ready", { timeout: 20000 });
  const text = () => page.evaluate(() => document.getElementById("a").innerText.replace(/\s+/g, " "));
  const press = (label) => page.evaluate((l) => [...document.querySelectorAll("#a button")].find((b) => b.textContent.includes(l)).click(), label);
  ok(/Asha, 30/.test(await text()) && /Member/.test(await text()), "fields read: " + await text());
  await press("Birthday"); await press("Birthday");
  ok(/Asha, 32/.test(await text()), "one field changes (age 32): " + await text());
  await page.click("#a input", { clickCount: 3 }); await page.type("#a input", "Ravi");
  ok(/Ravi, 32/.test(await text()), "typing changes the name and keeps the age: " + await text());
  await press("Toggle admin");
  ok(/Ravi, 32 Admin/.test(await text()), "a boolean field toggles: " + await text());
  ok(/picked 1/.test(await text()), "set starts with one member");
  await press("Pick three");
  ok(/picked 3/.test(await text()), "set.replace makes the set a, b, c: " + await text());
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
