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
// two pages with a list of cards: one list written in the page (state "initial"), one from the data API (data/items.json)
const tile = { props: { name: { type: "string" } }, template: { kind: "element", tag: "div", props: { class: "tile" }, children: [{ kind: "text", value: { bind: "props.name" } }] } };
const listPage = (state, extra = {}) => ({ specVersion: "1", components: { Tile: tile }, state, ...extra, root: { kind: "element", tag: "div", props: { class: "tiles" }, children: [{ kind: "each", of: { bind: "state." + Object.keys(state)[0] }, as: "p", children: [{ kind: "component", name: "Tile", props: { name: { bind: "p.name" } } }] }] } });
const items = { type: "array", items: { fields: { id: "number", name: "string" } } };
fs.writeFileSync(path.join(app, "src/pages/shop.json"), JSON.stringify(listPage({ products: { ...items, initial: [{ id: 1, name: "Alpha" }, { id: 2, name: "Beta" }, { id: 3, name: "Gamma" }] } }), null, 2));
fs.appendFileSync(path.join(app, "src/styles.css"), "\n.tiles { display: flex; gap: 8px; }\n.tile { padding: 12px; border: 1px solid #444; }\n");
fs.mkdirSync(path.join(app, "data"), { recursive: true });
fs.writeFileSync(path.join(app, "data/items.json"), JSON.stringify([{ id: 1, name: "Pen" }, { id: 2, name: "Ink" }], null, 2));
fs.writeFileSync(path.join(app, "src/pages/stock.json"), JSON.stringify(listPage({ items: { ...items, initial: [] } }, { resources: { items: { url: "/api/items", into: "items" } } }), null, 2));
// a page to type on, and a global list whose items have no id
const button = (label, press) => ({ kind: "component", name: "Button", props: { label }, ...(press ? { on: { press } } : {}) });
fs.writeFileSync(path.join(app, "src/pages/typing.json"), JSON.stringify({ specVersion: "1", root: { kind: "element", tag: "div", children: [{ kind: "element", tag: "h2", children: [{ kind: "text", value: "Heading" }] }, button("One"), button("Two")] } }, null, 2));
fs.writeFileSync(path.join(app, "src/state/rows.json"), JSON.stringify({ state: { rows: { type: "array", items: { fields: { name: "string" } }, initial: [{ name: "Ra" }, { name: "Rb" }, { name: "Rc" }] } } }, null, 2));
fs.writeFileSync(path.join(app, "src/pages/rows.json"), JSON.stringify({ specVersion: "1", components: { Tile: tile }, root: { kind: "element", tag: "div", children: [{ kind: "each", of: { bind: "state.rows" }, as: "p", children: [{ kind: "component", name: "Tile", props: { name: { bind: "p.name" } } }] }, button("Drop first", [{ action: "list.remove", target: "rows", index: 0 }])] } }, null, 2));
// a component of the project that is refused when it is added: its example address is not one a picture may have
fs.writeFileSync(path.join(app, "src/components/pic.json"), JSON.stringify({ components: { Pic: { props: { kind: { type: "string", enum: ["javascript:x"] } }, template: { kind: "element", tag: "a", props: { href: { bind: "props.kind" } }, children: [{ kind: "text", value: "x" }] } } } }, null, 2));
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
  await sleep(500);
  const groups = /** @type {string[]} */ (await sh(`return [...root.querySelectorAll(".pal .items > h5")].map((x) => x.textContent)`));
  ok(/^Your components/.test(groups[0] || "") && groups.some((g) => /^Inputs/.test(g)) && await sh(`return !!root.querySelector('.pal [data-name="PageHeader"]') && !root.querySelector('.pal [data-name="Layout"]')`), "the components are listed in groups, the project's own first: " + groups.join(", "));
  // nothing selected: a component goes at the end of the page
  const before = JSON.parse(fs.readFileSync(about, "utf8")).root.children.length;
  await sh(`root.querySelector('.pal [data-name="PageHeader"] .plus').click()`);
  const added = await settled(), kids0 = JSON.parse(fs.readFileSync(about, "utf8")).root.children;
  ok(/Saved/.test(added) && kids0.length === before + 1 && kids0.at(-1).name === "PageHeader", "the project's own component is added at the end of the page: " + added);
  await sh(`root.querySelector('.win .btn[title^="Undo"]')?.click()`); await sleep(1500);
  ok(JSON.parse(fs.readFileSync(about, "utf8")).root.children.length === before, "undo takes it away");

  // a text shown from a prop of a shared component (PageHeader's title): changed where it is, written on the page
  await (await p.$("#app h1"))?.click({ count: 2 }); await sleep(900);
  ok(await sh(`return root.querySelector(".inl input")?.value`) === "About", "double-clicking the heading opens its text");
  await sh(`const i = root.querySelector(".inl input"); i.value = "About us"; i.dispatchEvent(new KeyboardEvent("keydown", {key: "Enter"}))`);
  ok(/Saved in src\/pages\/about.json/.test(await settled()), "the new title is saved in the page's file");
  const h1 = await p.evaluate(() => document.querySelector("#app h1")?.textContent);
  ok(h1 === "About us", "the page shows it: " + h1);
  ok(/Part of PageHeader/.test(await sh(`return root.querySelector(".ed").innerText`)), "the heading says it is part of PageHeader, and offers this PageHeader's props");

  // a prop in the form
  await (await p.evaluateHandle(() => [...document.querySelectorAll("#app button")].find((x) => /Back home/.test(x.textContent || ""))))?.asElement()?.click(); await sleep(900);
  await sh(`const l = [...root.querySelectorAll(".f label")].find((x) => x.textContent === "label"); l.nextSibling.value = "Go home"; l.nextSibling.dispatchEvent(new Event("change"))`);
  const st = await settled(), bs = await buttons();
  ok(/Saved/.test(st) && /Go home/.test(bs), `a prop changed in the form shows on the page: ${st} / ${bs}`);

  // add after, move up, duplicate, delete
  await click("+ Add"); await sleep(200);
  await sh(`const i = root.querySelector(".pal input"); i.value = "badge"; i.dispatchEvent(new Event("input"))`); await sleep(200);
  ok(await sh(`return root.querySelector(".pal .it b").textContent`) === "Badge", "the palette finds a component by its name first");
  await sh(`root.querySelector(".pal .it .nmb").click()`); await sleep(200);
  const refText = String(await sh(`return root.querySelector(".pal .it.open .ref")?.innerText || ""`));
  ok(/Props/.test(refText) && /after the selected Button/.test(refText), "its name opens its reference: what it is for, its props: " + refText.slice(0, 160).replace(/\n/g, " / "));
  await sh(`root.querySelector(".pal .it .plus").click()`);
  ok(/Saved/.test(await settled()) && JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children[3]?.name === "Badge", "a Badge is added after the button");
  await click("↑ Move up"); await settled();
  ok(JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children[2]?.name === "Badge", "moved up");
  await click("Copy"); await settled();
  ok(JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children.filter((/** @type {any} */ n) => n.name === "Badge").length === 2, "duplicated");
  await p.keyboard.press("Delete"); await settled();
  ok(JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children.filter((/** @type {any} */ n) => n.name === "Badge").length === 1, "the Delete key removes the selected part");

  // a disabled button (it takes no clicks itself) is selected and changed like any other
  const was = fs.readFileSync(about, "utf8"), doc2 = JSON.parse(was);
  doc2.root.children[0].children.push({ kind: "component", name: "Button", props: { label: "Locked", disabled: true } }, { kind: "element", tag: "button", props: { id: "raw" }, children: [{ kind: "text", value: "Raw" }] });
  fs.writeFileSync(about, JSON.stringify(doc2, null, 2)); await sleep(1500);
  await p.evaluate(() => { /** @type {any} */ (document.getElementById("raw")).disabled = true; });
  const spot = (/** @type {string} */ t) => p.evaluate((t) => { const r = /** @type {any} */ ([...document.querySelectorAll("#app button")].find((b) => b.textContent.trim() === t)).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, t);
  let [bx, by] = await spot("Locked"); await p.mouse.click(bx, by); await sleep(900);
  ok(await sh(`return root.querySelector(".ed .nm").textContent`) === "Button" && await sh(`return !!root.querySelector('[data-style="border-radius"]')`), "a disabled Button can be selected and styled");
  [bx, by] = await spot("Raw"); await p.mouse.click(bx, by); await sleep(900);
  ok(await sh(`return root.querySelector(".ed .nm").textContent`) === "<button>", "a plain disabled <button> too");
  fs.writeFileSync(about, was); await sleep(1500);
  [bx, by] = await spot("Go home"); await p.mouse.click(bx, by); await sleep(900);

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
    await click("Change it"); const asked = Date.now();
    // another part is changed while the AI is still working
    await sleep(300); const during = await sh(`return root.querySelector(".ed").innerText`);
    const other = JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children.length;
    const early = await p.evaluate(async () => { const t = document.querySelector('meta[name="agui-edit"]')?.getAttribute("content") || ""; const r = await fetch("/__agui/edit", { method: "POST", headers: { "content-type": "application/json", "x-agui-edit": t }, body: JSON.stringify({ op: "insert", route: "/about", at: "/root/children/0/children/0", where: "before", node: { kind: "text", value: "Added meanwhile" } }) }); return r.json(); });
    const took = Date.now() - asked;
    ok(early.ok && /You can go on/.test(during) && /AI is changing/.test(await sh(`return root.querySelector(".ed").innerText`)), `another change is saved while the AI works (after ${took} ms)`);
    for (let i = 0; i < 200 && /AI is changing/.test(await sh(`return root.querySelector(".ed")?.innerText || ""`)); i++) await sleep(300);
    await sleep(1200);
    const b = JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children.find((/** @type {any} */ n) => n.name === "Button");
    ok(b?.props?.label === "Leave" && b?.props?.variant === "danger" && b?.on?.press, "Ask AI changed the button and kept its action: " + JSON.stringify(b) + " / " + await status());
    ok(JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children.length === other + 1, "the change made meanwhile is still there, and the AI's landed on the part that had moved");
  } else console.log("skip Ask AI (no GEMINI_API_KEY)");

  // undo, back to the file as it was
  for (let i = 0; i < (ai ? 8 : 6); i++) { await p.keyboard.down("Meta"); await p.keyboard.press("z"); await p.keyboard.up("Meta"); await sleep(500); }
  await sleep(1000);
  ok(fs.readFileSync(about, "utf8") === original, "Cmd/Ctrl+Z undoes every change: the file is as it was");
  await p.keyboard.press("Escape"); await sleep(100); await p.keyboard.press("Escape"); await sleep(200);
  await (await p.$("#app h1"))?.click(); await sleep(300);
  ok(await sh(`return getComputedStyle(root.querySelector(".win")).display === "none"`), "Esc closes Edit; the page's clicks are its own again");
  // ---- a card of a list: only that item changes, not every card ----
  const tiles = () => p.evaluate(() => [...document.querySelectorAll(".tile")].map((t) => t.textContent).join(","));
  const shop = path.join(app, "src/pages/shop.json"), shopBefore = fs.readFileSync(shop, "utf8");
  await p.goto(`http://localhost:${port}/shop`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelectorAll(".tile").length === 3 && document.querySelector("agui-devtools")?.shadowRoot?.querySelector('.ic[title="Edit the page"]'), { timeout: 15000 });
  await sh(`root.querySelector(".ed") || root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(500);
  const tile2 = (await p.$$(".tile"))[1];
  await tile2.click(); await sleep(1500);
  const panel = await sh(`return root.querySelector(".ed").innerText`);
  ok(/This item: products\[1\]/i.test(panel) && /only this item changes/.test(panel), "a card of a list offers that one item's fields");
  ok(!/Move up|Remove/.test(panel) && /Change the design of every Tile/.test(panel), "the design (the same for every card) waits behind its own button");
  const outline = await p.evaluate(() => Math.round(document.querySelector("agui-devtools").shadowRoot.querySelector(".sl").getBoundingClientRect().top));
  ok(Math.abs(outline - await tile2.evaluate((e) => Math.round(e.getBoundingClientRect().top))) < 4, "the outline is on the card clicked, not the first one");
  await sh(`const l = [...root.querySelectorAll(".f label")].find((x) => x.textContent === "name"); l.nextSibling.value = "Beta 2"; l.nextSibling.dispatchEvent(new Event("change"))`);
  await settled();
  const shopNow = JSON.parse(fs.readFileSync(shop, "utf8"));
  ok(shopNow.state.products.initial.map((/** @type {any} */ x) => x.name).join(",") === "Alpha,Beta 2,Gamma" && JSON.stringify(shopNow.components) === JSON.stringify(JSON.parse(shopBefore).components), "only that item changed in the file; the card's design did not");
  ok(await tiles() === "Alpha,Beta 2,Gamma", "the page shows only that card changed");
  const tile3 = (await p.$$(".tile"))[2];
  await tile3.click({ count: 2 }); await sleep(1200);
  ok(await sh(`return root.querySelector(".inl input")?.value`) === "Gamma", "double-clicking a card's text opens that item's value");
  await sh(`const i = root.querySelector(".inl input"); i.value = "Gamma X"; i.dispatchEvent(new KeyboardEvent("keydown", {key: "Enter"}))`);
  await settled();
  ok(await tiles() === "Alpha,Beta 2,Gamma X", "and saves it to that item only");
  await p.keyboard.press("Delete"); await sleep(300);
  ok(/repeats/.test(await status()) && fs.readFileSync(shop, "utf8").includes("Gamma X"), "the Delete key does not remove a part every card has");
  await sh(`[...root.querySelectorAll(".ed .btn")].find((b) => /Change the design/.test(b.textContent)).click()`); await sleep(200);
  ok(/Changing the design of every Tile/.test(await sh(`return root.querySelector(".ed").innerText`)), "the design can still be changed, on purpose");
  // ---- typing with the real keyboard and mouse: it is saved in the part it was typed for ----
  const typingFile = path.join(app, "src/pages/typing.json"), labels = () => JSON.parse(fs.readFileSync(typingFile, "utf8")).root.children.map((/** @type {any} */ n) => n.props?.label || n.name || n.tag).join(",");
  const open = async (/** @type {string} */ to, /** @type {string} */ sel) => {
    await p.goto(`http://localhost:${port}${to}`, { waitUntil: "load" });
    await p.waitForFunction((sel) => document.querySelector(sel) && document.querySelector("agui-devtools")?.shadowRoot?.querySelector('.ic[title="Edit the page"]'), { timeout: 15000 }, sel);
    await sh(`root.querySelector(".ed") || root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(700);
  };
  const pick = async (/** @type {string} */ t) => { const [x, y] = await spot(t); await p.mouse.click(x, y); await sleep(1100); };
  const at = async (/** @type {string} */ find) => { const r = /** @type {number[]} */ (await sh(`const e = ${find}; e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]`)); await p.mouse.click(r[0], r[1]); };
  const LABEL = `[...root.querySelectorAll(".f label")].find((x) => x.textContent === "label").nextSibling`;
  const typeLabel = async (/** @type {string} */ v) => { await at(LABEL); await sh(`${LABEL}.select()`); await p.keyboard.type(v); };
  await open("/typing", "#app h2");
  await pick("One"); await typeLabel("Uno"); await pick("Two"); await sleep(1500);
  ok(labels() === "h2,Uno,Two", "typed, then another part clicked: saved in the part it was typed for: " + labels());
  ok(await sh(`return ${LABEL}.value`) === "Two", "and the part clicked is the one selected");
  await typeLabel("Nope"); await p.keyboard.press("Escape"); await sleep(1000);
  ok(labels() === "h2,Uno,Two" && await sh(`return ${LABEL}.value`) === "Two", "Esc gives a field its old value back and saves nothing: " + labels());
  await typeLabel("Dos"); await at(`[...root.querySelectorAll(".ed .btn")].find((b) => b.textContent === "↑ Move up")`); await sleep(4000);
  ok(labels() === "h2,Dos,Uno", "typed, then a button of the panel clicked once: saved and moved: " + labels());
  await pick("Uno"); await typeLabel("Un"); await p.keyboard.press("Enter"); await sleep(1500);
  for (let i = 0; i < 4; i++) { await p.keyboard.press("Backspace"); await sleep(150); }
  await sleep(1200);
  ok(labels().split(",").length === 3, "Backspace after a field was saved never removes the part: " + labels());
  const [hx, hy] = await spot("Dos"); await p.mouse.move(hx, hy); await sleep(150);
  const lit = await sh(`return !root.querySelector(".hl").hidden`); await p.mouse.move(1200, 400); await sleep(150);
  ok(lit && await sh(`return root.querySelector(".hl").hidden`), "the hover outline goes when the mouse is over the panel");
  // the next field keeps the focus and what is typed in it, by Tab and by mouse; and the palette's + adds the one pressed
  await pick("Dos"); const nLabels = () => labels().split(",");
  await typeLabel("Dos"); await sh(`${LABEL}.select()`); await p.keyboard.type("Dox"); await p.keyboard.press("Tab"); await sleep(1500);
  ok(await sh(`return !!root.activeElement?.closest(".f") && root.activeElement !== ${LABEL}`), "Tab saves a field and the next one keeps the focus");
  await typeLabel("Doz"); await at(`root.querySelector('[data-style="class"]')`); await p.keyboard.type("rotate-3", { delay: 60 }); await p.keyboard.press("Enter"); await sleep(2500);
  const doz = JSON.parse(fs.readFileSync(typingFile, "utf8")).root.children[1].props;
  ok(doz.label === "Doz" && doz.class === "rotate-3", "a second field clicked and typed in while the first is saved: both are there: " + JSON.stringify(doz));
  await typeLabel("Dos"); const rm = /** @type {number[]} */ (await sh(`const r = [...root.querySelectorAll(".ed .btn")].find((b) => b.textContent === "Remove").getBoundingClientRect(); return [r.left + 5, r.top + 5]`));
  await p.mouse.move(rm[0], rm[1]); await p.mouse.down(); await sleep(400); await p.mouse.move(300, 600); await p.mouse.up(); await sleep(1800);
  ok(nLabels().length === 3 && nLabels()[1] === "Dos", "pressed Remove and dragged away: the field is saved, nothing is removed: " + labels());
  await click("+ Add"); await sleep(300); await typeLabel("Do"); await at(`root.querySelector('.pal [data-name="Card"] .plus')`); await sleep(2500);
  ok(/^h2,Do,Card,/.test(labels()), "typed, then + on Card: the Card is added, once: " + labels() + " / " + await status());
  await click("Remove"); await sleep(1800); await pick("Do"); await typeLabel("Dos"); await p.keyboard.press("Enter"); await sleep(1500);
  // a text opened where it is, then another part clicked: saved, and closed
  await (await p.$("#app h2"))?.click({ count: 2 }); await sleep(900); await p.keyboard.type("Heading 2"); await pick("Un"); await sleep(1200);
  ok(!(await sh(`return !!root.querySelector(".inl")`)) && fs.readFileSync(typingFile, "utf8").includes("Heading 2"), "a text changed where it is is saved when another part is clicked");
  await (await p.$("#app h2"))?.click({ count: 2 }); await sleep(900); await p.keyboard.type("Heading 3"); await at(`[...root.querySelectorAll(".ed .btn")].find((b) => b.textContent === "+ Add")`); await sleep(1800);
  ok(!(await sh(`return !!root.querySelector(".inl")`)) && fs.readFileSync(typingFile, "utf8").includes("Heading 3"), "and when a button of the panel is pressed");
  await pick("Dos"); await typeLabel("Dot"); await at(`[...root.querySelectorAll(".ed .btn")].find((b) => b.textContent === "+ Add")`); await sleep(1800);
  ok(/Dot/.test(labels()) && await sh(`return !!root.querySelector(".pal [data-name=Card]") && [...root.querySelectorAll(".ed .btn")].find((b) => b.textContent === "+ Add") !== undefined && root.querySelector(".ed .pal").getBoundingClientRect().top < root.querySelector(".ed .f").getBoundingClientRect().top`), "typed, then + Add: saved, and the components are open");
  await pick("Dot"); await typeLabel("Dos"); await sh(`window.__sel = root.querySelector('[data-style="font-weight"]'); return 0`);
  await at(`root.querySelector('[data-style="font-weight"]')`); await sleep(1500);
  ok(/Dos/.test(labels()) && await sh(`return window.__sel.isConnected`), "typed, then a list of choices opened: saved, and the open list is not drawn again");
  await p.keyboard.press("Escape"); await sleep(300); await pick("Un"); await sleep(300);
  // Undo and Remove select the right part, so a second Delete never takes another one
  const nm = () => sh(`return root.querySelector(".ed .nm")?.textContent || ""`), labelNow = () => sh(`return ${LABEL}?.value`);
  const undoKey = async () => { await p.keyboard.down("Meta"); await p.keyboard.press("z"); await p.keyboard.up("Meta"); await sleep(1600); };
  const start = labels(); await pick("Un");
  await click("↑ Move up"); await sleep(1500); await undoKey();
  ok(labels() === start && await labelNow() === "Un", "undo of a move: the part that was moved is still the one selected: " + await labelNow());
  await click("Copy"); await sleep(1500); await undoKey();
  ok(labels() === start && await labelNow() === "Un", "undo of a copy: the part copied is selected again");
  await pick("Un"); await p.keyboard.press("Delete"); await sleep(1800);
  ok(!labels().includes("Un") && await nm() === "" && /Undo brings/.test(await status()), "after Delete nothing is selected: " + await status());
  const less = labels(); await p.keyboard.press("Delete"); await sleep(1200);
  ok(labels() === less, "so Delete once more removes nothing");
  await undoKey();
  ok(labels() === start && await labelNow() === "Un", "undo brings the part back, selected");
  // another page opened with Edit closed: nothing of the page before stays selected (its place is another part here)
  await pick("Un"); await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(200);
  const aboutNow = fs.readFileSync(about, "utf8"), typingNow = fs.readFileSync(typingFile, "utf8");
  await p.evaluate(() => { const a = document.createElement("a"); a.href = "/about"; document.querySelector("#app h2")?.append(a); a.click(); }); await sleep(1500);
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(700);
  ok(await p.evaluate(() => location.pathname) === "/about" && await nm() === "" && /Click a part/.test(await sh(`return root.querySelector(".ed").innerText`)), "after a link to another page nothing is selected");
  await p.keyboard.press("Delete"); await sleep(1200);
  ok(fs.readFileSync(about, "utf8") === aboutNow && fs.readFileSync(typingFile, "utf8") === typingNow, "and Delete removes nothing there");
  // typed and not saved, then the browser's back: saved on the page it was typed on, nothing on the page that opens
  await open("/about", "#app h1"); await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(200);
  await p.evaluate(() => { const a = document.createElement("a"); a.href = "/typing"; document.querySelector("#app")?.append(a); a.click(); }); await sleep(1800);
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(400);
  const kept = labels();
  await pick("Un"); await typeLabel("Unu"); await p.evaluate(() => history.back()); await sleep(2500);
  ok(await p.evaluate(() => location.pathname) === "/about" && labels() === kept.replace("Un", "Unu") && fs.readFileSync(about, "utf8") === aboutNow, "text typed before the browser's back is saved on its own page: " + labels());
  await p.evaluate(() => history.forward()); await sleep(1800);
  await p.mouse.click(5, 5); await (await p.$("#app h2"))?.click({ count: 2 }); await sleep(900); await p.keyboard.type("Back"); await p.evaluate(() => history.back()); await sleep(2500);
  ok(/"Back"/.test(fs.readFileSync(typingFile, "utf8")) && fs.readFileSync(about, "utf8") === aboutNow, "so is a text open on the page");
  await open("/typing", "#app h2"); await pick("Unu"); await typeLabel("Un"); await p.keyboard.press("Enter"); await sleep(1500);
  // a list of choices has the focus, then the browser's back: the panel shows nothing of the page before
  await open("/about", "#app h1"); await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(200);
  await p.evaluate(() => { const a = document.createElement("a"); a.href = "/typing"; document.querySelector("#app")?.append(a); a.click(); }); await sleep(1800);
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(400);
  await pick("Un");
  await at(`root.querySelector('[data-style="font-weight"]')`); await sleep(400);
  ok(await sh(`return root.activeElement?.localName`) === "select" && await nm() !== "", "a list of choices has the focus");
  await p.evaluate(() => history.back()); await sleep(1800);
  ok(await p.evaluate(() => location.pathname) === "/about" && await nm() === "" && /Click a part/.test(await sh(`return root.querySelector(".ed").innerText`)), "the browser's back with a list of choices open: the panel is the new page's: " + JSON.stringify(await nm()));
  await open("/typing", "#app h2");
  if (ai) {
    // two parts just alike, the second is asked about; meanwhile the first is copied and a part is added above both
    const keepFile = fs.readFileSync(typingFile, "utf8"), doc3 = JSON.parse(keepFile), twin = { kind: "component", name: "Button", props: { label: "Twin" } };
    doc3.root = { kind: "component", name: "Box", children: [twin, twin] };
    fs.writeFileSync(typingFile, JSON.stringify(doc3, null, 2)); await sleep(1500);
    const [answer, meanwhile] = await p.evaluate(async () => {
      const t = document.querySelector('meta[name="agui-edit"]')?.getAttribute("content") || "";
      const send = async (/** @type {any} */ b) => (await fetch("/__agui/edit", { method: "POST", headers: { "content-type": "application/json", "x-agui-edit": t }, body: JSON.stringify({ route: "/typing", ...b }) })).json();
      const asked = send({ op: "ai", at: "/root/children/1", prompt: "Change the label to Chosen" });
      await new Promise((r) => setTimeout(r, 200));
      const a = [await send({ op: "duplicate", at: "/root/children/0" }), await send({ op: "insert", at: "/root/children/0", where: "before", node: { kind: "text", value: "Above" } })];
      return [await asked, a.every((x) => x.ok)];
    });
    const after3 = JSON.parse(fs.readFileSync(typingFile, "utf8")).root.children.map((/** @type {any} */ n) => n.props?.label || n.value).join(",");
    ok(meanwhile && answer.ok && after3 === "Above,Twin,Twin,Chosen", "the AI changes the one of the twins it was asked about: " + after3 + " " + (answer.error || ""));
    fs.writeFileSync(typingFile, keepFile); await sleep(1500);
  }
  // add with nothing selected, and after a component: the new part is selected
  await open("/typing", "#app h2");
  await sh(`root.querySelector('.pal [data-name="Image"] .plus').click()`); await sleep(2500);
  ok(labels().endsWith(",Image") && await sh(`return root.querySelector(".ed .nm")?.textContent`) === "Image", "an Image can be added, and is selected: " + labels() + " / " + await status());
  // refused with nothing selected: the reason is there
  await open("/typing", "#app h2");
  const good = fs.readFileSync(typingFile, "utf8");
  await sh(`root.querySelector('.pal [data-name="Pic"] .plus').click()`); await sleep(2000);
  ok(/refused.*: ./.test(await status()) && fs.readFileSync(typingFile, "utf8") === good, "a refused add says why: " + (await status()).slice(0, 180));
  // a second field typed while the first is still being saved: both are saved
  await pick("Dos"); await typeLabel("Dos 2"); await p.keyboard.press("Enter"); await pick("Un"); await typeLabel("Un 2"); await p.keyboard.press("Enter"); await sleep(3000);
  ok(/Dos 2,Un 2/.test(labels()), "two values typed one after the other are both saved: " + labels());
  // a global list whose items have no id: the first one dropped on the page only, then the new first one changed
  await p.goto(`http://localhost:${port}/rows`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelectorAll(".tile").length === 3 && document.querySelector("agui-devtools")?.shadowRoot?.querySelector('.ic[title="Edit the page"]'), { timeout: 15000 });
  if (await sh(`return !!root.querySelector(".ed")`)) { await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(300); }
  await pick("Drop first");
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(500);
  ok(await tiles() === "Rb,Rc", "an item is dropped on the page");
  await (await p.$$(".tile"))[0].click(); await sleep(1500);
  await sh(`const l = [...root.querySelectorAll(".f label")].find((x) => x.textContent === "name"); l.nextSibling.value = "Rb 2"; l.nextSibling.dispatchEvent(new Event("change"))`); await sleep(2500);
  const rows = JSON.parse(fs.readFileSync(path.join(app, "src/state/rows.json"), "utf8")).state.rows.initial.map((/** @type {any} */ r) => r.name).join(",");
  ok(rows === "Ra,Rb 2,Rc", "the item the person saw is the one changed, not the one at its place: " + rows);
  ok((await tiles()).includes("Rb 2"), "a changed item of global state shows at once: " + await tiles());
  // a phone: the panel leaves the page in reach
  await p.setViewport({ width: 390, height: 844 }); await sleep(400);
  const box = /** @type {number[]} */ (await sh(`const r = root.querySelector(".win").getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]`));
  ok(box[0] >= 0 && box[2] <= 390 && box[1] > 350 && box[3] <= 844, "on a phone the panel is the lower half: " + box.map(Math.round).join(","));
  await p.setViewport({ width: 1300, height: 820 }); await sleep(300);

  // from the data API: the item in data/
  await p.goto(`http://localhost:${port}/stock`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelectorAll(".tile").length === 2 && document.querySelector("agui-devtools")?.shadowRoot?.querySelector(".ed"), { timeout: 15000 }); await sleep(500);
  await (await p.$$(".tile"))[1].click(); await sleep(1500);
  ok(/data\/items.json \(the data API\)/.test(await sh(`return root.querySelector(".ed").innerText`)), "a list from the data API is changed in data/");
  await sh(`const l = [...root.querySelectorAll(".f label")].find((x) => x.textContent === "name"); l.nextSibling.value = "Ink 2"; l.nextSibling.dispatchEvent(new Event("change"))`);
  await settled();
  ok(JSON.parse(fs.readFileSync(path.join(app, "data/items.json"), "utf8")).map((/** @type {any} */ x) => x.name).join(",") === "Pen,Ink 2", "only that item changed in data/items.json");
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
  await es(`if (root.querySelector(".fold").getAttribute("aria-expanded") !== "true") root.querySelector(".fold").click()`); await sleep(200);
  await es(`root.querySelector('[data-theme-set="preset:ocean"]').click()`); await sleep(2500);
  await visitor.reload({ waitUntil: "load" }); await sleep(1500);
  ok(await visitor.evaluate(() => document.documentElement.dataset.preset) === "ocean", "a theme the editor picks reaches every visitor");
  await es(`[...root.querySelectorAll(".btn")].find((b) => b.textContent === "Log out").click()`); await sleep(1500);
  ok(!(await e.evaluate(() => !!document.querySelector("agui-devtools"))), "after Log out the editor is gone");
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); server?.kill(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
