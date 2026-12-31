// before / after / matches end to end in Chrome with the solidUI kit: an end date before the start shows an error, a code that does
// not match the pattern shows an error, and Save is disabled until both are fine.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), site = path.join(root, "site");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const bind = (n) => ({ bind: "state." + n });
const set = (t) => ({ change: [{ action: "state.set", target: t, value: { bind: "event.value" } }] });
const badRange = { fn: "before", args: [bind("end"), bind("start")] };
const badCode = { fn: "and", args: [{ fn: "gt", args: [{ fn: "length", args: [bind("code")] }, 0] }, { fn: "not", args: [{ fn: "matches", args: [bind("code"), "[A-Z]{3}-\\d{4}"] }] }] };
const doc = { specVersion: "1",
  state: { start: { type: "string", initial: "2026-12-22" }, end: { type: "string", initial: "" }, code: { type: "string", initial: "" } },
  root: { kind: "component", name: "Column", children: [
    { kind: "component", name: "Input", props: { label: "Start", value: bind("start") }, on: set("start") },
    { kind: "component", name: "Input", props: { label: "End", value: bind("end") }, on: set("end") },
    { kind: "component", name: "Text", props: { text: "RANGE-ERROR end is before start" }, visible: badRange },
    { kind: "component", name: "Input", props: { label: "Code", value: bind("code") }, on: set("code") },
    { kind: "component", name: "Text", props: { text: "CODE-ERROR use ABC-1234" }, visible: badCode },
    { kind: "component", name: "Button", props: { label: "Save", disabled: { fn: "or", args: [badRange, badCode, { fn: "not", args: [{ fn: "after", args: [bind("end"), "2000-01-01"] }] }] } } },
  ] } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-dp-")), f = path.join(tmp, "d.json"); fs.writeFileSync(f, JSON.stringify(doc));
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
  const page = await browser.newPage(); const errs = [], wasm = []; page.on("request", (q) => { if (q.url().endsWith(".wasm")) wasm.push(new URL(q.url()).pathname); }); page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction("window.ready", { timeout: 30000 });
  const text = () => page.evaluate(() => document.getElementById("a").innerText.replace(/\s+/g, " "));
  const saveDisabled = () => page.evaluate(() => [...document.querySelectorAll("#a button")].find((b) => b.textContent.trim() === "Save").disabled);
  const order = { Start: 0, End: 1, Code: 2 };
  const type = async (label, v) => {
    const el = (await page.$$("#a input"))[order[label]];
    await el.click({ clickCount: 3 }); await page.keyboard.press("Backspace"); await el.type(v); await new Promise((x) => setTimeout(x, 150));
  };
  ok(!/RANGE-ERROR|CODE-ERROR/.test(await text()) && (await saveDisabled()), "empty end date: no error shown (empty is false both ways), Save is off");
  await type("End", "2026-12-01");
  ok(/RANGE-ERROR/.test(await text()) && (await saveDisabled()), "an end date before the start shows the error");
  await type("End", "2027-01-15");
  ok(!/RANGE-ERROR/.test(await text()) && !(await saveDisabled()), "a later end date clears it and Save turns on");
  await type("Code", "abc-12");
  ok(/CODE-ERROR/.test(await text()) && (await saveDisabled()), "a code that does not match the pattern shows the error");
  await type("Code", "ABC-1234");
  ok(!/CODE-ERROR/.test(await text()) && !(await saveDisabled()), "a matching code clears it");
  ok(wasm.join() === "/pkg-esm/full/agui_runtime_bg.wasm", "a page with matches loads the full runtime and not the small one: " + wasm.join());
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
