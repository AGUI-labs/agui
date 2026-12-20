// POST and mutations end to end: a document with a login and a todo list is compiled with the solidUI registry and run with the real kit in
// Chrome, against a mock server (the host's `fetch` option). Checks what is sent (method, headers, body, credentials), the loading and
// error states, one request for a double click, `then` with a refetch, and the host's confirm option for DELETE.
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
const set = (target, value) => ({ action: "state.set", target, value });
const bind = (n) => ({ bind: "state." + n });
const doc = { specVersion: "1",
  state: {
    email: { type: "string", initial: "" }, password: { type: "string", initial: "" }, token: { type: "string", initial: "" },
    signing: { type: "boolean", initial: false }, signErr: { type: "string", initial: "" },
    todos: { type: "array", items: { fields: { id: "number", title: "string" } }, initial: [] },
    title: { type: "string", initial: "" }, adding: { type: "boolean", initial: false }, addErr: { type: "string", initial: "" },
    pick: { type: "number", initial: 0 }, removeErr: { type: "string", initial: "" },
  },
  resources: { list: { url: "https://api.example.com/todos", into: "todos", path: "items" } },
  mutations: {
    signIn: { method: "POST", url: "https://api.example.com/login", body: { email: "email", password: "password", client: { literal: "web" } }, into: "token", path: "data.token", loading: "signing", error: "signErr" },
    add: { method: "POST", url: "https://api.example.com/todos", body: { title: "title" }, loading: "adding", error: "addErr", then: [set("title", ""), { action: "resource.refetch", resource: "list" }] },
    remove: { method: "DELETE", url: "https://api.example.com/todos/{pick}", error: "removeErr", then: [{ action: "resource.refetch", resource: "list" }] },
  },
  root: { kind: "component", name: "Column", props: { gap: "md" }, children: [
    { kind: "component", name: "Input", props: { label: "Email", value: bind("email") }, on: { change: [set("email", { bind: "event.value" })] } },
    { kind: "component", name: "Input", props: { label: "Password", inputType: "password", value: bind("password") }, on: { change: [set("password", { bind: "event.value" })] } },
    { kind: "component", name: "Button", props: { label: "Sign in", variant: "primary", disabled: bind("signing") }, on: { press: [{ action: "mutation.run", mutation: "signIn" }] } },
    { kind: "component", name: "Text", props: { text: { fn: "concat", args: ["token=", bind("token")] } } },
    { kind: "component", name: "Text", props: { text: { fn: "concat", args: ["signErr=", bind("signErr")] } } },
    { kind: "each", of: bind("todos"), as: "t", children: [{ kind: "component", name: "Text", props: { text: { fn: "concat", args: ["todo:", { bind: "t.title" }] } } }] },
    { kind: "component", name: "Input", props: { label: "New todo", value: bind("title") }, on: { change: [set("title", { bind: "event.value" })] } },
    { kind: "component", name: "Button", props: { label: "Add todo" }, on: { press: [{ action: "mutation.run", mutation: "add" }] } },
    { kind: "component", name: "Text", props: { text: { fn: "concat", args: ["addErr=", bind("addErr"), " adding=", bind("adding")] } } },
    { kind: "component", name: "Button", props: { label: "Remove first" }, on: { press: [set("pick", 7), { action: "mutation.run", mutation: "remove" }] } },
    { kind: "component", name: "Text", props: { text: { fn: "concat", args: ["removeErr=", bind("removeErr")] } } },
  ] } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-mut-"));
const f = path.join(tmp, "doc.json");
fs.writeFileSync(f, JSON.stringify(doc));
const cli = path.join(root, "target/release/agui");
const b = spawnSync(cli, ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
ok(b.status === 0, "the document compiles with the solidUI registry" + (b.status ? "\n" + b.stdout + b.stderr : ""));
if (b.status) process.exit(1);
const art = fs.readFileSync(f + ".art", "utf8");

const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const u = req.url.split("?")[0];
  if (u === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><head><meta charset="utf-8"><link rel="stylesheet" href="/kit/agui-kit.css"></head><body style="margin:20px;width:460px"><div id="root"></div><script type="module">
    import { mount } from "/index.mjs"; import { solidKit } from "/kit/agui-kit.js";
    // the mock server: every request is recorded; a rule per url decides the answer
    window.calls = []; window.todos = [{ id: 1, title: "first" }]; window.confirmAnswer = true; window.loginMode = "ok"; window.askedConfirm = [];
    const mock = async (url, init = {}) => {
      window.calls.push({ url, method: init.method || "GET", body: init.body || null, headers: init.headers || null, credentials: init.credentials });
      await new Promise((r) => setTimeout(r, 150));
      const json = (status, o) => ({ ok: status < 300, status, text: async () => JSON.stringify(o) });
      if (url === "https://api.example.com/login") return window.loginMode === "ok" ? json(200, { data: { token: "T-123" } }) : json(401, { message: "Wrong password" });
      if (url === "https://api.example.com/todos" && (init.method || "GET") === "GET") return json(200, { items: window.todos });
      if (url === "https://api.example.com/todos" && init.method === "POST") { window.todos.push({ id: 2, title: JSON.parse(init.body).title }); return json(201, {}); }
      if (url.startsWith("https://api.example.com/todos/") && init.method === "DELETE") { window.todos = []; return json(200, {}); }
      return json(404, { error: "no route" });
    };
    await mount(document.getElementById("root"), ${art}, solidKit, { fetch: mock, confirm: (m, u) => { window.askedConfirm.push(m + " " + u); return m === "DELETE" ? window.confirmAnswer : true; } }); window.ready = true;</script>`);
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
  const calls = () => page.evaluate(() => window.calls.filter((c) => c.method !== "GET"));
  const click = (label) => page.evaluate((l) => [...document.querySelectorAll("button")].find((b) => b.textContent.includes(l)).click(), label);
  const waitText = (s) => page.waitForFunction((x) => document.getElementById("root").textContent.includes(x), { timeout: 5000 }, s);
  const inputs = await page.$$("input");
  await waitText("todo:first");
  ok((await calls()).length === 0, "nothing is sent while the page loads (only the GET resource)");

  // 1. login: body, headers, credentials, double click
  await inputs[0].type("ada@example.com"); await inputs[1].type("s3cret!");
  await click("Sign in"); await click("Sign in");
  await waitText("token=T-123");
  let c = (await calls()).filter((x) => x.url.endsWith("/login"));
  ok(c.length === 1, "a double click on Sign in sent one request");
  ok(c[0].method === "POST" && JSON.parse(c[0].body).email === "ada@example.com" && JSON.parse(c[0].body).password === "s3cret!" && JSON.parse(c[0].body).client === "web", "POST body has the state values and the literal");
  ok(c[0].headers && c[0].headers["content-type"] === "application/json", "content-type is application/json");
  ok(c[0].credentials === "omit", "no cookies are sent by default");
  ok(await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent.includes("Sign in")).disabled === false), "Sign in is enabled again after the answer");

  // 2. login fails: the server's message is shown, the old token stays
  await page.evaluate(() => { window.loginMode = "bad"; });
  await click("Sign in");
  await waitText("signErr=Wrong password");
  ok((await text()).includes("token=T-123"), "a failed login keeps the old token");

  // 3. add a todo: POST, then clears the input and refetches the list
  await inputs[2].type("buy milk");
  await click("Add todo");
  await waitText("todo:buy milk");
  c = (await calls()).filter((x) => x.url.endsWith("/todos"));
  ok(c.length === 1 && JSON.parse(c[0].body).title === "buy milk", "Add todo posted the title");
  ok(await page.evaluate(() => window.calls.filter((x) => x.method === "GET" && x.url.endsWith("/todos")).length) === 2, "then refetched the list (a second GET)");
  ok(await inputs[2].evaluate((i) => i.value) === "", "then cleared the input");
  ok((await text()).includes("adding=false"), "loading is false at the end");

  // 4. DELETE: the host's confirm can cancel it
  await page.evaluate(() => { window.confirmAnswer = false; });
  await click("Remove first");
  await waitText("removeErr=cancelled");
  ok((await calls()).filter((x) => x.method === "DELETE").length === 0, "confirm said no: no DELETE was sent");
  await page.evaluate(() => { window.confirmAnswer = true; });
  await click("Remove first");
  await page.waitForFunction(() => !document.getElementById("root").textContent.includes("todo:"), { timeout: 5000 });
  const del = (await calls()).filter((x) => x.method === "DELETE");
  ok(del.length === 1 && del[0].url === "https://api.example.com/todos/7" && del[0].body === null, "confirm said yes: DELETE /todos/7 with no body, list refetched");
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
