// Field checks with one message per rule, end to end: a login form (document) is compiled with the solidUI registry and run with the real
// solidUI kit in Chrome. Typing and leaving a field shows the failing rule's own message; Sign in stays disabled until both fields pass.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const set = (target, value) => ({ action: "state.set", target, value: { bind: value } });
const input = (label, type, checks, field, flag) => ({ kind: "component", name: "Input", props: { label, inputType: type, value: { bind: `state.${field}` }, checks }, on: { change: [set(field, "event.value"), set(flag, "event.valid")] } });
const doc = { specVersion: "1",
  state: { email: { type: "string", initial: "" }, password: { type: "string", initial: "" }, emailOk: { type: "boolean", initial: false }, passwordOk: { type: "boolean", initial: false } },
  root: { kind: "component", name: "Column", props: { gap: "md" }, children: [
    input("Email address", "email", [{ rule: "required", message: "Email address is required" }, { rule: "email", message: "Enter a valid email address" }], "email", "emailOk"),
    input("Password", "password", [{ rule: "required", message: "Password is required" }, { rule: "minLength", value: 8, message: "Password must be at least 8 characters" }], "password", "passwordOk"),
    { kind: "component", name: "Button", props: { label: "Sign in", variant: "primary", disabled: { fn: "not", args: [{ fn: "and", args: [{ bind: "state.emailOk" }, { bind: "state.passwordOk" }] }] } } },
  ] } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-checks-"));
const f = path.join(tmp, "doc.json");
fs.writeFileSync(f, JSON.stringify(doc));
const b = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
ok(b.status === 0 && !/warning/.test(b.stdout + b.stderr), "the login form compiles with no warnings" + (b.status ? ": " + b.stdout + b.stderr : ""));
const bad = { specVersion: "1", root: { kind: "component", name: "Input", props: { checks: [{ rule: "nonsense" }] } } };
fs.writeFileSync(f + ".bad", JSON.stringify(bad));
const bb = spawnSync(path.join(root, "target/release/agui"), ["build", f + ".bad", "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".bad.art"], { encoding: "utf8" });
ok(bb.status !== 0 && /UI2009/.test(bb.stdout + bb.stderr), "a rule name that does not exist is refused by the compiler (UI2009)");
const art = fs.readFileSync(f + ".art", "utf8");

const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const u = req.url.split("?")[0];
  if (u === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><head><meta charset="utf-8"><link rel="stylesheet" href="/kit/agui-kit.css"></head><body style="margin:20px;width:420px"><div id="root"></div><script type="module">
    import { mount } from "/index.mjs"; import { solidKit } from "/kit/agui-kit.js";
    await mount(document.getElementById("root"), ${art}, solidKit, {}); window.ready = true;</script>`);
  const p = u.startsWith("/kit/") ? path.join(root, "site", u) : path.join(here, u);
  if (!fs.existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage();
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.waitForFunction("window.ready", { timeout: 20000 });
  const text = () => page.evaluate(() => document.getElementById("root").textContent);
  const inputs = await page.$$("input");
  const signIn = () => page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent.includes("Sign in")).disabled);
  ok(await signIn(), "Sign in starts disabled");
  await inputs[0].focus(); await page.keyboard.press("Tab");
  ok((await text()).includes("Email address is required"), "empty email, after leaving it: the required message");
  await inputs[0].focus(); await page.keyboard.type("nope"); await page.keyboard.press("Tab");
  let t = await text();
  ok(t.includes("Enter a valid email address") && !t.includes("Email address is required"), "a wrong email: the email message, not the required one");
  await inputs[0].click({ clickCount: 3 }); await page.keyboard.type("ada@example.com"); await inputs[1].focus(); await page.keyboard.type("short"); await page.keyboard.press("Tab");
  t = await text();
  ok(t.includes("Password must be at least 8 characters") && !t.includes("Enter a valid email address"), "short password: its own message; the email error is gone");
  ok(await signIn(), "Sign in is still disabled while the password fails");
  await inputs[1].focus(); await page.keyboard.type("longenough1");
  ok(!(await signIn()), "Sign in is enabled when both fields pass");
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
