// The screen editor, in Chrome, on a new project from the basic template: in agui dev (select, change a prop, change a text
// where it is, add, move, duplicate, delete, a change the compiler refuses, undo) and in agui start --edit (the login, a change
// every visitor then sees, log out). With GEMINI_API_KEY set, "Ask AI" changes a part too (a live call to Gemini).
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import net from "node:net";
import { fileURLToPath } from "node:url"; import { spawn, spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), agui = path.join(root, "target/release/agui");
let fails = 0; const ok = (/** @type {unknown} */ c, /** @type {string} */ m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-editor-"));
ok(spawnSync(agui, ["init", "app", "--template", "basic", "--yes"], { cwd: tmp }).status === 0, "agui init (basic template)");
const app = path.join(tmp, "app"), about = path.join(app, "src/pages/about.json");
const original = fs.readFileSync(about, "utf8");
const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, () => { const p = /** @type {any} */ (s.address()).port; s.close(() => r(p)); }); });
const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));
const up = async (/** @type {number} */ port) => { for (let i = 0; i < 80; i++) { try { await fetch(`http://localhost:${port}/`); return; } catch { await sleep(100); } } };
const ai = !!process.env.GEMINI_API_KEY;
const env = { ...process.env }; if (!ai) { delete env.GEMINI_API_KEY; delete env.GOOGLE_API_KEY; }
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
/** @type {import("node:child_process").ChildProcess | null} */ let server = null;
try {
  // ---- agui dev ----
  const port = await freePort();
  server = spawn(agui, ["dev", "--port", String(port)], { cwd: app, stdio: "ignore", env });
  await up(port);
  const p = await browser.newPage(); await p.setViewport({ width: 1300, height: 820 });
  /** @type {string[]} */ const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  /** @param {string} src @param {...unknown} a */
  const sh = (src, ...a) => p.evaluate((src, ...a) => new Function("root", "...a", src)(/** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot, ...a), src, ...a);
  const status = () => sh(`return root.querySelector(".ed .tip.good, .ed .tip.bad, .ed .tip.warn")?.innerText || ""`);
  const settled = async () => { for (let i = 0; i < 60; i++) { await sleep(150); const s = await status(); if (s && !/…/.test(s)) { await sleep(900); return s; } } return "timeout"; };
  const buttons = () => p.evaluate(() => [...document.querySelectorAll("#app button")].map((x) => x.textContent?.trim()).join(","));
  const click = (/** @type {string} */ text) => sh(`[...root.querySelectorAll(".ed .btn")].find((b) => b.textContent === a[0]).click()`, text);
  await p.goto(`http://localhost:${port}/about`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector("#app h1") && document.querySelector("agui-devtools")?.shadowRoot?.querySelector('.ic[title="Edit the page"]'), { timeout: 15000 });
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(400);
  ok(/Click a part of the page/.test(await sh(`return root.querySelector(".ed").innerText`)), "Edit opens beside the page with what to do");

  // a text shown from a prop of a shared component (PageHeader's title): changed where it is, written on the page
  await (await p.$("#app h1"))?.click({ count: 2 }); await sleep(900);
  ok(await sh(`return root.querySelector(".inl input")?.value`) === "About", "double-clicking the heading opens its text");
  await sh(`const i = root.querySelector(".inl input"); i.value = "About us"; i.dispatchEvent(new KeyboardEvent("keydown", {key: "Enter"}))`);
  ok(/Saved in src\/pages\/about.json/.test(await settled()), "the new title is saved in the page's file");
  ok(await p.evaluate(() => document.querySelector("#app h1")?.textContent) === "About us", "the page shows it");
  ok(/This is inside the component PageHeader/.test(await sh(`return root.querySelector(".ed").innerText`)), "the heading says it is part of PageHeader");

  // a prop in the form
  await (await p.evaluateHandle(() => [...document.querySelectorAll("#app button")].find((x) => /Back home/.test(x.textContent || ""))))?.asElement()?.click(); await sleep(900);
  await sh(`const l = [...root.querySelectorAll(".f label")].find((x) => x.textContent === "label"); l.nextSibling.value = "Go home"; l.nextSibling.dispatchEvent(new Event("change"))`);
  ok(/Saved/.test(await settled()) && /Go home/.test(await buttons()), "a prop changed in the form shows on the page");

  // add after, move up, duplicate, delete
  await click("+ Add"); await sleep(200);
  await sh(`const i = root.querySelector(".pal input"); i.value = "badge"; i.dispatchEvent(new Event("input"))`); await sleep(200);
  ok(await sh(`return root.querySelector(".pal .it b").textContent`) === "Badge", "the palette finds a component by its name first");
  await sh(`root.querySelector(".pal .it").click()`);
  ok(/Saved/.test(await settled()) && JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children[3]?.name === "Badge", "a Badge is added after the button");
  await click("↑ Up"); await settled();
  ok(JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children[2]?.name === "Badge", "moved up");
  await click("Duplicate"); await settled();
  ok(JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children.filter((/** @type {any} */ n) => n.name === "Badge").length === 2, "duplicated");
  await p.keyboard.press("Delete"); await settled();
  ok(JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children.filter((/** @type {any} */ n) => n.name === "Badge").length === 1, "the Delete key removes the selected part");

  // the compiler says no: nothing written, its report shown
  await sh(`[...root.querySelectorAll(".ed h4")].find((x) => x.textContent.includes("JSON")).click()`); await sleep(100);
  await sh(`const t = root.getElementById("ed-json"); t.value = JSON.stringify({kind: "component", name: "Bage", props: {label: "x"}}); t.dispatchEvent(new Event("input"))`);
  await click("Save JSON");
  ok(/refused/.test(await settled()) && /UI2001/.test(await sh(`return root.querySelector(".ed").innerText`)) && !fs.readFileSync(about, "utf8").includes("Bage"), "a change the compiler refuses is not written, and its report shows");
  ok(/Bage/.test(await sh(`return root.getElementById("ed-json")?.value || ""`)), "what was typed stays in the JSON box, to fix it");

  if (ai) {
    // Ask AI: a live call; only the selected part changes, and the compiler checks it
    await (await p.evaluateHandle(() => [...document.querySelectorAll("#app button")].find((x) => /Go home/.test(x.textContent || ""))))?.asElement()?.click(); await sleep(900);
    await sh(`root.querySelector(".ed textarea:last-of-type").value = "Make this a danger button that says Leave"; root.querySelector(".ed textarea:last-of-type").dispatchEvent(new Event("input"))`);
    await click("Change it");
    for (let i = 0; i < 200 && /AI is changing/.test(await sh(`return root.querySelector(".ed .tip")?.innerText || ""`)); i++) await sleep(300);
    await sleep(1200);
    const b = JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children.find((/** @type {any} */ n) => n.name === "Button");
    ok(b?.props?.label === "Leave" && b?.props?.variant === "danger" && b?.on?.press, "Ask AI changed the button and kept its action: " + JSON.stringify(b));
  } else console.log("skip Ask AI (no GEMINI_API_KEY)");

  // undo, back to the file as it was
  for (let i = 0; i < (ai ? 7 : 6); i++) { await p.keyboard.down("Meta"); await p.keyboard.press("z"); await p.keyboard.up("Meta"); await sleep(500); }
  await sleep(1000);
  ok(fs.readFileSync(about, "utf8") === original, "Cmd/Ctrl+Z undoes every change: the file is as it was");
  await p.keyboard.press("Escape"); await sleep(100); await p.keyboard.press("Escape"); await sleep(200);
  await (await p.$("#app h1"))?.click(); await sleep(300);
  ok(await sh(`return getComputedStyle(root.querySelector(".win")).display === "none"`), "Esc closes Edit; the page's clicks are its own again");
  ok(errs.length === 0, "no page errors in agui dev " + errs.join("; "));
  server.kill(); server = null;

  // ---- agui start --edit ----
  const sport = await freePort();
  server = spawn(agui, ["start", "--edit", "--port", String(sport)], { cwd: app, stdio: "ignore", env: { ...env, AGUI_EDIT_PASSWORD: "a-long-test-password" } });
  await up(sport);
  const visitor = await (await browser.createBrowserContext()).newPage();
  await visitor.goto(`http://localhost:${sport}/about`, { waitUntil: "load" }); await sleep(1500);
  ok(!(await visitor.evaluate(() => !!document.querySelector("agui-devtools"))), "a visitor gets no tools");
  const e = await (await browser.createBrowserContext()).newPage(); await e.setViewport({ width: 1300, height: 820 });
  e.on("pageerror", (x) => errs.push(x.message));
  await e.goto(`http://localhost:${sport}/__agui/login`, { waitUntil: "load" });
  await e.type("#pw", "not-the-password"); await e.click("button"); await sleep(1600);
  ok(/wrong password/.test(await e.evaluate(() => document.getElementById("err")?.textContent || "")), "a wrong password is refused");
  await e.evaluate(() => { /** @type {HTMLInputElement} */ (document.getElementById("pw")).value = ""; });
  await e.type("#pw", "a-long-test-password"); await Promise.all([e.waitForNavigation(), e.click("button")]);
  await e.goto(`http://localhost:${sport}/about`, { waitUntil: "load" });
  await e.waitForFunction(() => document.querySelector("#app h1") && document.querySelector("agui-devtools")?.shadowRoot?.querySelector(".ic"), { timeout: 15000 });
  /** @param {string} src */
  const es = (src) => e.evaluate((src) => new Function("root", src)(/** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot), src);
  ok(await es(`return [...root.querySelectorAll(".ic:not(.x)")].map((x) => x.title).join(",")`) === "Edit the page", "an editor who logged in gets Edit only");
  await es(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(300);
  await (await e.$("#app h1"))?.click({ count: 2 }); await sleep(1000);
  await es(`const i = root.querySelector(".inl input"); i.value = "About the shop"; i.dispatchEvent(new KeyboardEvent("keydown", {key: "Enter"}))`);
  for (let i = 0; i < 40 && !(await es(`return root.querySelector(".ed .tip.good, .ed .tip.bad")?.innerText || ""`)); i++) await sleep(200);
  await sleep(800);
  ok(await e.evaluate(() => document.querySelector("#app h1")?.textContent) === "About the shop", "the editor's page shows the change");
  await visitor.reload({ waitUntil: "load" }); await sleep(1500);
  ok(await visitor.evaluate(() => document.querySelector("#app h1")?.textContent) === "About the shop", "a visitor sees it after a reload (the site was built again)");
  await es(`[...root.querySelectorAll(".btn")].find((b) => b.textContent === "Log out").click()`); await sleep(1500);
  ok(!(await e.evaluate(() => !!document.querySelector("agui-devtools"))), "after Log out the editor is gone");
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); server?.kill(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
