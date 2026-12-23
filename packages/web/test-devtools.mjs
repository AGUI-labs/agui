// The developer tools of agui dev, in Chrome, on a new project from the server template: the toolbar and its tools (Edit has its own test, test-editor.mjs)
// (errors, server calls, reactivity graph, components, events), changing a state from the graph, and the errors of a bad save.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import net from "node:net";
import { fileURLToPath } from "node:url"; import { spawn, spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), agui = path.join(root, "target/release/agui");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-devtools-"));
ok(spawnSync(agui, ["init", "app", "--template", "server", "--yes"], { cwd: tmp }).status === 0, "agui init (server template)");
const app = path.join(tmp, "app");
const port = await new Promise((r) => { const s = net.createServer().listen(0, () => { const p = /** @type {any} */ (s.address()).port; s.close(() => r(p)); }); });
const dev = spawn(agui, ["dev", "--port", String(port)], { cwd: app, stdio: "ignore" });
const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  for (let i = 0; i < 50; i++) { try { await fetch(`http://localhost:${port}/__agui/status`); break; } catch { await sleep(100); } }
  const p = await browser.newPage(); await p.setViewport({ width: 1300, height: 820 });
  /** @type {string[]} */ const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  /** @param {string} src @param {...unknown} a */
  const sh = (src, ...a) => p.evaluate((src, ...a) => new Function("root", "...a", src)(/** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot, ...a), src, ...a);
  const open = (/** @type {string} */ t) => sh(`root.querySelector('.ic[title="' + a[0] + '"]').click()`, t);
  await p.goto(`http://localhost:${port}/users`, { waitUntil: "load" });
  await p.waitForFunction(() => /Grace Hopper/.test(document.getElementById("app")?.innerText || ""), { timeout: 15000 });
  await sleep(500);
  const bar = await sh(`return [...root.querySelectorAll(".ic:not(.x)")].map((x) => x.title).join(",") + "|" + root.querySelector(".ver").textContent`);
  ok(/^Edit the page,Errors,Server calls,Reactivity graph,Components,Events\|v\d/.test(bar), `the toolbar has the six tools and the version: ${bar}`);

  const inputs = await p.$$("#app input"); await inputs[0].type("Linus"); await inputs[1].type("linus@example.com");
  await p.evaluate(() => /** @type {HTMLElement} */ ([...document.querySelectorAll("#app button")].find((x) => x.textContent?.trim() === "Add")).click());
  await p.waitForFunction(() => /linus@example.com/.test(document.getElementById("app")?.innerText || ""), { timeout: 10000 });
  await sleep(300);

  await open("Server calls"); await sleep(200);
  const calls = await sh(`return [...root.querySelectorAll(".item .l1")].map((x) => x.textContent).join(" | ")`);
  ok(/GET\/api\/users/.test(calls) && /POST\/api\/users/.test(calls), `Server calls lists the GET of the page and the POST: ${calls}`);
  await sh(`[...root.querySelectorAll(".item")].find((x) => x.textContent.includes("POST")).click()`); await sleep(150);
  const detail = await sh(`return root.querySelector(".detail").innerText`);
  ok(/REQUEST BODY/i.test(detail) && /"name": "Linus"/.test(detail) && /"id": 4/.test(detail), "a call shows its request body and its answer");

  await open("Reactivity graph"); await sleep(400);
  const counts = await sh(`return root.querySelector(".head .muted").textContent`);
  ok(/\d+ nodes \/ \d+ edges/.test(counts) && !/ 0 edges/.test(counts), `the graph has nodes and lines: ${counts}`);
  await sh(`root.querySelector('[data-id="st:newName"]').click()`); await sleep(200);
  const side = await sh(`return root.querySelector(".detail").innerText`);
  ok(/Input\.change/.test(side) && /Button prop disabled/.test(side), "a state shows who writes it (Input.change) and who reads it (Button disabled)");
  await sh(`root.querySelector(".detail pre").click()`); await sleep(100);
  await sh(`root.getElementById("edit").value = '"Zed"'; [...root.querySelectorAll(".btn")].find((b) => b.textContent === "Set").click()`); await sleep(300);
  ok((await p.evaluate(() => /** @type {HTMLInputElement} */ (document.querySelector("#app input")).value)) === "Zed", "changing newName in the graph changes the input on the page");
  await sh(`root.querySelector('[data-id="st:saving"]').click()`); await sleep(200);
  await sh(`root.querySelector(".detail pre").click()`); await sleep(100);
  await sh(`root.getElementById("edit").value = '"yes"'; [...root.querySelectorAll(".btn")].find((b) => b.textContent === "Set").click()`); await sleep(200);
  ok(/boolean/.test(await sh(`return root.querySelector(".detail pre.no")?.textContent || ""`)), "a value of another type is refused with the reason (a boolean given text)");

  await open("Components"); await sleep(300);
  const tree = await sh(`return root.querySelector(".tree").innerText`);
  ok(/<Navbar>/.test(tree) && /<Table>/.test(tree) && /<Button>\s*Add/.test(tree), "Components shows the tree with names and labels");
  await sh(`const r = [...root.querySelectorAll(".row")].find((x) => x.textContent.includes("<Table>")); r.dispatchEvent(new MouseEvent("mouseenter")); r.click()`); await sleep(200);
  ok(await sh(`return !root.querySelector(".hl").hidden && root.querySelector(".hl").textContent === "Table"`), "hovering a row outlines it on the page");
  ok(/"columns"/.test(await sh(`return root.querySelector(".detail").innerText`)), "clicking a row shows its props");

  await open("Events"); await sleep(200);
  const evs = await sh(`return root.querySelector("table")?.innerText || ""`);
  ok(/Input\s+change/.test(evs) && /Button\s+press/.test(evs), "Events lists the typing and the press");

  const f = path.join(app, "src/pages/about.json"), good = fs.readFileSync(f, "utf8");
  fs.writeFileSync(f, good.replace('"name": "Button"', '"name": "Buton"'));
  await p.waitForFunction(() => /** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot.querySelector(".b.bad"), { timeout: 10000 }).catch(() => {});
  await sleep(200);
  const err = await sh(`return root.querySelector(".head .title")?.textContent + "|" + (root.querySelector(".err")?.textContent || "")`);
  ok(err.startsWith("Errors|") && /Buton/.test(err), "a bad save opens Errors by itself with the message");
  fs.writeFileSync(f, good);
  await p.waitForFunction(() => !/** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot.querySelector(".b.bad"), { timeout: 10000 }).catch(() => {});
  ok(await sh(`return getComputedStyle(root.querySelector(".win")).display === "none"`), "a good save again closes it");
  await open("Events"); await sleep(100);
  ok(await sh(`return getComputedStyle(root.querySelector(".win")).display !== "none"`), "a tool's window shows on the screen");
  await sh(`root.querySelector('.head button[title="Close"]').click()`); await sleep(100);
  ok(await sh(`return getComputedStyle(root.querySelector(".win")).display === "none"`), "the × of the window closes it on the screen");
  await open("Events"); await sleep(100);
  await p.keyboard.press("Escape"); await sleep(100);
  ok(await sh(`return getComputedStyle(root.querySelector(".win")).display === "none"`), "Esc closes the open tool");
  await sh(`root.querySelector('.ic.x').click()`); await sleep(100);
  ok(await sh(`return root.querySelectorAll(".ic").length === 0 && !!root.querySelector(".ver.btnish")`), "the × puts the toolbar away and leaves the AGUI mark");
  await p.reload({ waitUntil: "load" }); await sleep(1200);
  ok(await sh(`return root.querySelectorAll(".ic").length === 0`), "it stays away after a reload");
  await sh(`root.querySelector('.ver.btnish').click()`); await sleep(100);
  ok(await sh(`return root.querySelectorAll(".ic").length === 7`), "the mark brings the toolbar back");
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); dev.kill(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
