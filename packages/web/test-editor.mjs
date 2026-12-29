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
/** what the checks use to reach the panel's controls, in the page: a tab, a button by what it does, a prop's or a look's control.
 *  A closed section, or a prop behind "More", is opened first. */
const LIB = `
  const tabOf = (t) => root.querySelector('.win button[data-tab="' + t + '"]');
  const tabNow = () => [...root.querySelectorAll(".win button[data-tab]")].filter((b) => b.getAttribute("aria-selected") === "true").map((b) => b.dataset.tab).join(",");
  const tab = (t) => { if (tabNow() !== t) tabOf(t).click(); };
  const act = (n) => root.querySelector('.win [data-act="' + n + '"]');
  const section = (n) => { const b = root.querySelector('.win [data-section="' + n + '"]'); if (b && b.getAttribute("aria-expanded") !== "true") b.click(); return !!b; };
  const propNow = (k) => root.querySelector('.ed [data-prop="' + k + '"]');
  const prop = (k) => { if (!propNow(k)) section("content"); if (!propNow(k)) act("more")?.click(); return propNow(k); };
  const lookNow = (k) => root.querySelector('.ed [data-style="' + k + '"]');
  const look = (k) => { for (const s of ["text", "layout", "fill", "border", "advanced"]) { if (lookNow(k)) break; section(s); } return lookNow(k); };
  const jsonBox = () => { if (!root.getElementById("ed-json")) section("advanced"); if (!root.getElementById("ed-json")) act("json")?.click(); return root.getElementById("ed-json"); };
  const said = () => root.querySelector(".win .tip.st.good, .win .tip.st.bad, .win .tip.st.warn")?.textContent || "";
  const put = (c, v) => { c.value = v; c.dispatchEvent(new Event("change")); };
`;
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
  // what the mouse was really on at the last click (the page may change between looking for a place and clicking there)
  await p.evaluateOnNewDocument(() => addEventListener("click", (e) => { const t = /** @type {any} */ (e.composedPath()[0]); /** @type {any} */ (window).clicked = String(t.closest?.("button")?.textContent || t.textContent || "").trim(); }, true));
  /** @type {string[]} */ const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  /** @param {string} src @param {...unknown} a */
  const sh = (src, ...a) => p.evaluate((src, ...a) => new Function("root", "...a", src)(/** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot, ...a), LIB + src, ...a);
  const status = () => sh(`return said()`);
  const settled = async () => { for (let i = 0; i < 60; i++) { await sleep(150); const s = await status(); if (s && !/…/.test(s)) { await sleep(900); return s; } } return "timeout"; };
  const buttons = () => p.evaluate(() => [...document.querySelectorAll("#app button")].map((x) => x.textContent?.trim()).join(","));
  /** a button of the panel, by what it does; a tab */
  const click = (/** @type {string} */ what) => sh(`act(a[0]).click()`, what);
  const tab = async (/** @type {string} */ t) => { await sh(`tab(a[0])`, t); await sleep(150); };
  const tabNow = () => sh(`return tabNow()`);
  await p.goto(`http://localhost:${port}/about`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector("#app h1") && document.querySelector("agui-devtools")?.shadowRoot?.querySelector('.ic[title="Edit the page"]'), { timeout: 15000 });
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(400);
  ok(/Click a part of the page/.test(await sh(`return root.querySelector(".ed").innerText`)), "Edit opens beside the page with what to do");
  await sleep(500); await tab("insert");
  const groups = /** @type {string[]} */ (await sh(`return [...root.querySelectorAll(".pal .items > h5")].map((x) => x.textContent)`));
  ok(/^Your components/.test(groups[0] || "") && groups.some((g) => /^Inputs/.test(g)) && await sh(`return !!root.querySelector('.pal [data-name="PageHeader"]') && !root.querySelector('.pal [data-name="Layout"]')`), "the components are listed in groups, the project's own first: " + groups.join(", "));
  // nothing selected: a component goes at the end of the page
  const before = JSON.parse(fs.readFileSync(about, "utf8")).root.children.length;
  await sh(`root.querySelector('.pal [data-name="PageHeader"] .plus').click()`);
  const added = await settled(), kids0 = JSON.parse(fs.readFileSync(about, "utf8")).root.children;
  ok(/Saved/.test(added) && kids0.length === before + 1 && kids0.at(-1).name === "PageHeader", "the project's own component is added at the end of the page: " + added);
  await click("undo"); await sleep(1500);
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
  await sh(`put(prop("label"), "Go home")`);
  const st = await settled(), bs = await buttons();
  ok(/Saved/.test(st) && /Go home/.test(bs), `a prop changed in the form shows on the page: ${st} / ${bs}`);

  // add after, move up, duplicate, delete
  await click("add"); await sleep(200);
  ok(await tabNow() === "insert", "the add button opens Insert");
  await sh(`const i = root.querySelector(".pal input"); i.value = "badge"; i.dispatchEvent(new Event("input"))`); await sleep(200);
  ok(await sh(`return root.querySelector(".pal .it b").textContent`) === "Badge", "the palette finds a component by its name first");
  await sh(`root.querySelector(".pal .it .nmb").click()`); await sleep(200);
  const refText = String(await sh(`return root.querySelector(".pal .it.open .ref")?.innerText || ""`));
  ok(/Its options/i.test(refText) && /after the selected Button/.test(refText), "its name opens its reference: what it is for, its props: " + refText.slice(0, 160).replace(/\n/g, " / "));
  await sh(`root.querySelector(".pal .it .plus").click()`);
  ok(/Saved/.test(await settled()) && JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children[3]?.name === "Badge", "a Badge is added after the button");
  ok(await tabNow() === "design" && await sh(`return root.querySelector(".ed .nm")?.textContent`) === "Badge", "then the panel is at Design, with the new Badge selected");
  await click("up"); await settled();
  ok(JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children[2]?.name === "Badge", "moved up");
  await click("copy"); await settled();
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
  ok(await sh(`return root.querySelector(".ed .nm").textContent`) === "Button" && await sh(`return !!look("border-radius")`), "a disabled Button can be selected and styled");
  [bx, by] = await spot("Raw"); await p.mouse.click(bx, by); await sleep(900);
  ok(await sh(`return root.querySelector(".ed .nm").textContent`) === "Button", "a plain disabled <button> too");
  fs.writeFileSync(about, was); await sleep(1500);
  [bx, by] = await spot("Go home"); await p.mouse.click(bx, by); await sleep(900);

  // the compiler says no: nothing written, its report shown
  await sh(`jsonBox()`); await sleep(100);
  await sh(`const t = jsonBox(); t.value = JSON.stringify({kind: "component", name: "Bage", props: {label: "x"}}); t.dispatchEvent(new Event("input"))`);
  await click("save-json");
  ok(/refused/.test(await settled()) && /UI2001/.test(await sh(`return [...root.querySelectorAll(".win .tip.bad")].map((x) => x.textContent).join(" ")`)) && !fs.readFileSync(about, "utf8").includes("Bage"), "a change the compiler refuses is not written, and its report shows");
  ok(/Bage/.test(await sh(`return root.getElementById("ed-json")?.value || ""`)), "what was typed stays in the JSON box, to fix it");

  if (ai) {
    // Ask AI: a live call; only the selected part changes, and the compiler checks it
    await (await p.evaluateHandle(() => [...document.querySelectorAll("#app button")].find((x) => /Go home/.test(x.textContent || ""))))?.asElement()?.click(); await sleep(900);
    await tab("ai");
    await sh(`const t = root.querySelector(".ed textarea"); t.value = "Make this a danger button that says Leave"; t.dispatchEvent(new Event("input"))`);
    await click("ask"); const asked = Date.now();
    // another part is changed while the AI is still working
    await sleep(300); const thinking = () => sh(`return root.querySelector(".win .tip.think")?.textContent || ""`), during = await thinking();
    const other = JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children.length;
    const early = await p.evaluate(async () => { const t = document.querySelector('meta[name="agui-edit"]')?.getAttribute("content") || ""; const r = await fetch("/__agui/edit", { method: "POST", headers: { "content-type": "application/json", "x-agui-edit": t }, body: JSON.stringify({ op: "insert", route: "/about", at: "/root/children/0/children/0", where: "before", node: { kind: "text", value: "Added meanwhile" } }) }); return r.json(); });
    const took = Date.now() - asked;
    ok(early.ok && /You can go on/.test(during) && /AI is changing/.test(await thinking()), `another change is saved while the AI works (after ${took} ms)`);
    // (Gemini takes 3 seconds or a minute; the server waits 120 s for it)
    for (let i = 0; i < 430 && /AI is changing/.test(await thinking()); i++) await sleep(300);
    await sleep(1200);
    const b = JSON.parse(fs.readFileSync(about, "utf8")).root.children[0].children.find((/** @type {any} */ n) => n.name === "Button");
    ok(b?.props?.label === "Leave" && b?.props?.variant === "danger" && b?.on?.press, "Ask AI changed the button and kept its action: " + JSON.stringify(b) + " / " + await status() + await thinking());
    await tab("design");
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
  await sh(`root.querySelector(".ed") || root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(500); await tab("design");
  const tile2 = (await p.$$(".tile"))[1];
  await tile2.click(); await sleep(1500);
  ok(await sh(`const i = root.querySelector('.ed [data-item="products[1]"]'); return !!i && !!i.querySelector('[data-prop="name"]') && !!root.querySelector('.ed [data-saved-in="src/pages/shop.json"]')`), "a card of a list offers that one item's fields");
  ok(await sh(`const d = act("design"); return ["up", "down", "copy", "remove"].every((n) => !act(n) || act(n).disabled) && !!d && /every Tile/.test(d.textContent + d.title + d.getAttribute("aria-label"))`), "the design (the same for every card) waits behind its own button");
  const outline = await p.evaluate(() => Math.round(document.querySelector("agui-devtools").shadowRoot.querySelector(".sl").getBoundingClientRect().top));
  ok(Math.abs(outline - await tile2.evaluate((e) => Math.round(e.getBoundingClientRect().top))) < 4, "the outline is on the card clicked, not the first one");
  await sh(`put(prop("name"), "Beta 2")`);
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
  await click("design"); await sleep(200);
  ok(/Changing the design of every Tile/.test(await sh(`return root.querySelector(".win").textContent`)) && await sh(`return !!act("design-done")`), "the design can still be changed, on purpose");
  // ---- typing with the real keyboard and mouse: it is saved in the part it was typed for ----
  const typingFile = path.join(app, "src/pages/typing.json"), labels = () => JSON.parse(fs.readFileSync(typingFile, "utf8")).root.children.map((/** @type {any} */ n) => n.props?.label || n.name || n.tag).join(",");
  const open = async (/** @type {string} */ to, /** @type {string} */ sel) => {
    await p.goto(`http://localhost:${port}${to}`, { waitUntil: "load" });
    await p.waitForFunction((sel) => document.querySelector(sel) && document.querySelector("agui-devtools")?.shadowRoot?.querySelector('.ic[title="Edit the page"]'), { timeout: 15000 }, sel);
    await sh(`root.querySelector(".ed") || root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(700); await tab("design");
  };
  const pick = async (/** @type {string} */ t) => { const [x, y] = await spot(t); await p.mouse.click(x, y); await sleep(1100); };
  const at = async (/** @type {string} */ find) => { const r = /** @type {number[]} */ (await sh(`const e = ${find}; e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]`)); await p.mouse.click(r[0], r[1]); };
  const LABEL = `prop("label")`;
  const typeLabel = async (/** @type {string} */ v) => { await at(LABEL); await sh(`${LABEL}.select()`); await p.keyboard.type(v); };
  await open("/typing", "#app h2");
  await pick("One"); await typeLabel("Uno"); await pick("Two"); await sleep(1500);
  ok(labels() === "h2,Uno,Two", "typed, then another part clicked: saved in the part it was typed for: " + labels());
  ok(await sh(`return ${LABEL}.value`) === "Two", "and the part clicked is the one selected");
  await typeLabel("Nope"); await p.keyboard.press("Escape"); await sleep(1000);
  ok(labels() === "h2,Uno,Two" && await sh(`return ${LABEL}.value`) === "Two", "Esc gives a field its old value back and saves nothing: " + labels());
  await typeLabel("Dos"); await at(`act("up")`); await sleep(4000);
  ok(labels() === "h2,Dos,Uno", "typed, then a button of the panel clicked once: saved and moved: " + labels());
  await pick("Uno"); await typeLabel("Un"); await p.keyboard.press("Enter"); await sleep(1500);
  for (let i = 0; i < 4; i++) { await p.keyboard.press("Backspace"); await sleep(150); }
  await sleep(1200);
  ok(labels().split(",").length === 3, "Backspace after a field was saved never removes the part: " + labels());
  const [hx, hy] = await spot("Dos"); await p.mouse.move(hx, hy); await sleep(150);
  const lit = await sh(`return !root.querySelector(".hl").hidden`); await p.mouse.move(1200, 400); await sleep(150);
  ok(lit && await sh(`return root.querySelector(".hl").hidden`), "the hover outline goes when the mouse is over the panel");
  // the next field keeps the focus and what is typed in it, by Tab and by mouse; and the palette's + adds the one pressed
  await pick("Dos"); await sh(`look("class")`); await sleep(100); const nLabels = () => labels().split(",");
  await typeLabel("Dos"); await sh(`${LABEL}.select()`); await p.keyboard.type("Dox"); await p.keyboard.press("Tab"); await sleep(1500);
  ok(await sh(`return !!root.activeElement?.matches(".ed input, .ed select, .ed textarea") && root.activeElement !== ${LABEL}`), "Tab saves a field and the next one keeps the focus");
  await typeLabel("Doz"); await at(`look("class")`); await p.keyboard.type("rotate-3", { delay: 60 }); await p.keyboard.press("Enter"); await sleep(2500);
  const doz = JSON.parse(fs.readFileSync(typingFile, "utf8")).root.children[1].props;
  ok(doz.label === "Doz" && doz.class === "rotate-3", "a second field clicked and typed in while the first is saved: both are there: " + JSON.stringify(doz));
  await typeLabel("Dos"); const rm = /** @type {number[]} */ (await sh(`const r = act("remove").getBoundingClientRect(); return [r.left + 5, r.top + 5]`));
  await p.mouse.move(rm[0], rm[1]); await p.mouse.down(); await sleep(400); await p.mouse.move(300, 600); await p.mouse.up(); await sleep(1800);
  ok(nLabels().length === 3 && nLabels()[1] === "Dos", "pressed Remove and dragged away: the field is saved, nothing is removed: " + labels());
  await typeLabel("Do"); await at(`act("add")`);
  for (let i = 0; i < 30 && !(await sh(`const b = root.querySelector('.pal [data-name="Card"] .plus'); return !!b && !b.disabled`)); i++) await sleep(100);
  // the list drawn again (a save that ends, a part that is read) at the moment it was scrolled: every row stays where it was, at once
  // (and after the panel was closed and opened again)
  const rowsAt = /** @type {number[]} */ (await sh(`const l = () => root.querySelector(".pal .items"), y = () => Math.round(root.querySelector('.pal [data-name="Table"] .plus').getBoundingClientRect().top);
    l().scrollTop = 300; const was = l(), y0 = y(); root.querySelector(".pal .seg .on").click(); const out = [y0, y(), l().scrollTop, was === l() ? 1 : 0]; const b = () => root.querySelector('.ic[title="Edit the page"]').click(); b(); b(); out.push(l().scrollTop); l().scrollTop = 0; return out`));
  ok(rowsAt[3] === 0 && rowsAt[0] === rowsAt[1] && rowsAt[2] === 300 && rowsAt[4] === 300, "the list of components drawn again right after it was scrolled: no row moves: " + rowsAt);
  await at(`root.querySelector(".pal input")`); await p.keyboard.type("crd"); await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowLeft"); await p.keyboard.type("a");
  const caret = await sh(`const f = root.querySelector(".pal input"); return f.value + " " + f.selectionStart + " " + (root.activeElement === f)`);
  await p.keyboard.press("End"); for (let i = 0; i < 4; i++) await p.keyboard.press("Backspace");
  ok(caret === "card 2 true", "a letter typed in the middle of the search: the cursor stays after it: " + caret);
  // a part with one place only (the page's own box: inside), then the button again: the row of places stays, so the list does not move
  const placed = () => sh(`return [Math.round(root.querySelector(".pal .items").getBoundingClientRect().top), root.querySelector(".pal .to").textContent, root.querySelectorAll(".pal .seg button:not(:disabled)").length].join("|")`);
  const two = await placed(); await tab("design"); await sh(`root.querySelector(".crumbs button").click()`); await sleep(1100); await tab("insert"); const one = await placed(); await pick("Do"); const back = await placed();
  ok(/<div>.*\|1$/.test(one) && one.split("|")[0] === two.split("|")[0] && back === two, "a part with one place selected, then one with more while the components are open: the list does not move: " + [two, one, back].join(" / "));
  await at(`root.querySelector('.pal [data-name="Card"] .plus')`); await sleep(2500);
  ok(/^h2,Do,Card,/.test(labels()), "typed, then add and + on Card: the text is saved and the Card is added, once: " + labels() + " / " + await status());
  await click("remove"); await sleep(1800); await pick("Do"); await typeLabel("Dos"); await p.keyboard.press("Enter"); await sleep(1500);
  // a text opened where it is, then another part clicked: saved, and closed
  await (await p.$("#app h2"))?.click({ count: 2 }); await sleep(900); await p.keyboard.type("Heading 2"); await pick("Un"); await sleep(1200);
  ok(!(await sh(`return !!root.querySelector(".inl")`)) && fs.readFileSync(typingFile, "utf8").includes("Heading 2"), "a text changed where it is is saved when another part is clicked");
  await (await p.$("#app h2"))?.click({ count: 2 }); await sleep(900); await p.keyboard.type("Heading 3"); await at(`act("add")`); await sleep(1800);
  ok(!(await sh(`return !!root.querySelector(".inl")`)) && fs.readFileSync(typingFile, "utf8").includes("Heading 3"), "and when a button of the panel is pressed");
  await tab("design"); await pick("Dos"); await typeLabel("Dot"); await at(`act("add")`); await sleep(1800);
  ok(/Dot/.test(labels()) && await sh(`const c = root.querySelector(".pal [data-name=Card]"), r = c?.getBoundingClientRect(); return tabNow() === "insert" && !!r && r.height > 0`), "typed, then the add button: saved, and the components are open");
  await tab("design"); await pick("Dot"); await sh(`look("font-weight")`); await typeLabel("Dos"); await sh(`window.__sel = look("font-weight"); return 0`);
  await at(`look("font-weight")`); await sleep(1500);
  ok(/Dos/.test(labels()) && await sh(`return window.__sel.isConnected`), "typed, then a list of choices opened: saved, and the open list is not drawn again");
  await p.keyboard.press("Escape"); await sleep(300); await pick("Un"); await sleep(300);
  // Undo and Remove select the right part, so a second Delete never takes another one
  const nm = () => sh(`return root.querySelector(".ed .nm")?.textContent || ""`), labelNow = () => sh(`return ${LABEL}?.value`);
  const undoKey = async () => { await p.keyboard.down("Meta"); await p.keyboard.press("z"); await p.keyboard.up("Meta"); await sleep(1600); };
  const start = labels(); await pick("Un");
  await click("up"); await sleep(1500); await undoKey();
  ok(labels() === start && await labelNow() === "Un", "undo of a move: the part that was moved is still the one selected: " + await labelNow());
  await click("copy"); await sleep(1500); await undoKey();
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
  await at(`look("font-weight")`); await sleep(400);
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
  await tab("insert"); await sh(`root.querySelector('.pal [data-name="Image"] .plus').click()`); await sleep(2500);
  ok(labels().endsWith(",Image") && await sh(`return root.querySelector(".ed .nm")?.textContent`) === "Image", "an Image can be added, and is selected: " + labels() + " / " + await status());
  // refused with nothing selected: the reason is there
  await open("/typing", "#app h2");
  const good = fs.readFileSync(typingFile, "utf8"); await tab("insert");
  await sh(`root.querySelector('.pal [data-name="Pic"] .plus').click()`); await sleep(2000);
  ok(/refused.*: ./.test(await status()) && fs.readFileSync(typingFile, "utf8") === good, "a refused add says why: " + (await status()).slice(0, 180));
  // a second field typed while the first is still being saved: both are saved
  await tab("design"); await pick("Dos"); await typeLabel("Dos 2"); await p.keyboard.press("Enter"); await pick("Un"); await typeLabel("Un 2"); await p.keyboard.press("Enter"); await sleep(3000);
  ok(/Dos 2,Un 2/.test(labels()), "two values typed one after the other are both saved: " + labels());
  // a global list whose items have no id: the first one dropped on the page only, then the new first one changed
  await p.goto(`http://localhost:${port}/rows`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelectorAll(".tile").length === 3 && document.querySelector("agui-devtools")?.shadowRoot?.querySelector('.ic[title="Edit the page"]'), { timeout: 15000 });
  if (await sh(`return !!root.querySelector(".ed")`)) { await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(300); }
  await pick("Drop first");
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(500);
  ok(await tiles() === "Rb,Rc", "an item is dropped on the page");
  await tab("design"); await (await p.$$(".tile"))[0].click(); await sleep(1500);
  await sh(`put(prop("name"), "Rb 2")`); await sleep(2500);
  const rows = JSON.parse(fs.readFileSync(path.join(app, "src/state/rows.json"), "utf8")).state.rows.initial.map((/** @type {any} */ r) => r.name).join(",");
  ok(rows === "Ra,Rb 2,Rc", "the item the person saw is the one changed, not the one at its place: " + rows);
  ok((await tiles()).includes("Rb 2"), "a changed item of global state shows at once: " + await tiles());
  // a phone: the panel leaves the page in reach
  await p.setViewport({ width: 390, height: 844 }); await sleep(400);
  const box = /** @type {number[]} */ (await sh(`const r = root.querySelector(".win").getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]`));
  ok(box[0] >= 0 && box[2] <= 390 && box[1] > 350 && box[3] <= 844, "on a phone the panel is the lower half: " + box.map(Math.round).join(","));
  await p.setViewport({ width: 1300, height: 820 }); await sleep(300);

  // ---- the panel itself: its tabs, its fields, and that everything in it can be read and reached ----
  const looksFile = path.join(app, "src/pages/looks.json"), lone = () => JSON.parse(fs.readFileSync(looksFile, "utf8")).root.children[1].props;
  fs.writeFileSync(looksFile, JSON.stringify({ specVersion: "1", root: { kind: "element", tag: "div", children: [{ kind: "element", tag: "h2", children: [{ kind: "text", value: "Looks" }] }, { kind: "component", name: "Button", props: { label: "Lone", class: "block w-72", style: "padding: 2rem" } }, button("Other")] } }, null, 2)); await sleep(1500);
  await open("/looks", "#app h2");
  const TABS = ["design", "insert", "theme", "ai"], seen = [];
  for (const t of [...TABS.slice(1), "design"]) { await at(`tabOf("${t}")`); await sleep(200); seen.push(await tabNow()); }
  ok(await sh(`return [...root.querySelectorAll(".win button[data-tab]")].map((b) => b.dataset.tab).join(",")`) === TABS.join(",") && seen.join(" ") === "insert theme ai design", "four tabs, each opens with a click, one at a time: " + seen.join(" "));
  /** @type {Record<string, unknown>} */ const stays = {};
  for (const t of ["theme", "insert", "ai"]) { await tab(t); await pick(t === "insert" ? "Other" : "Lone"); stays[t] = await tabNow(); }
  ok(stays.theme === "design" && stays.insert === "insert" && stays.ai === "ai", "a part clicked: Theme goes to Design, Insert and Ask AI stay: " + JSON.stringify(stays));
  await tab("design"); await pick("Lone"); await typeLabel("Lone 2"); await at(`tabOf("theme")`); await sleep(2000);
  ok(lone().label === "Lone 2" && await tabNow() === "theme", `typed, then a tab clicked: saved, and the tab is open: ${lone().label} / ${await tabNow()}`);
  // the app's own CSS covers the theme's colours: said, taken out with one click, back with undo
  const cssFile = path.join(app, "src/styles.css"), cssHad = fs.readFileSync(cssFile, "utf8"), bg = () => p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--color-bg-base").trim());
  fs.writeFileSync(cssFile, cssHad + "\n:root:root[data-preset][data-theme] {\n  --color-bg-base: #123456;\n  --mine: red;\n}\n"); await sleep(1500);
  await open("/looks", "#app h2"); await tab("theme"); await sleep(300);
  const covered = await sh(`return root.querySelector(".own-c")?.textContent || ""`), bgOwn = await bg();
  await sh(`act("theme-colors").click()`); await sleep(2500);
  const cssNow = fs.readFileSync(cssFile, "utf8"), bgTheme = await bg();
  ok(/src\/styles\.css/.test(String(covered)) && bgOwn === "#123456" && bgTheme !== "#123456" && !cssNow.includes("#123456") && cssNow.includes("--mine: red") && !(await sh(`return !!root.querySelector(".own-c")`)), `the app's own colours cover the theme: said, and taken out: ${bgOwn} -> ${bgTheme}`);
  await sh(`act("undo").click()`); await sleep(2500);
  ok(fs.readFileSync(cssFile, "utf8").includes("#123456") && await bg() === "#123456" && await sh(`return !!root.querySelector(".own-c")`), "undo puts them back, and the note with them");
  // the file changed by hand while the tab is open: the note goes and comes with it
  const noted = () => sh(`return !!root.querySelector(".own-c")`), presetNow = () => JSON.parse(fs.readFileSync(path.join(app, "agui.json"), "utf8")).theme;
  const cssMine = fs.readFileSync(cssFile, "utf8"), themeHad = JSON.stringify(presetNow());
  fs.writeFileSync(cssFile, cssHad); await sleep(2000); const without = await noted();
  fs.writeFileSync(cssFile, cssMine); await sleep(2000);
  ok(!without && await noted(), "the CSS changed by hand: the note goes, and comes back");
  // a double click on its button is one click: the theme that moves up to its place is not chosen
  const btn = /** @type {{ x: number, y: number }} */ (await sh(`const r = act("theme-colors").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }`));
  await p.mouse.click(btn.x, btn.y); await sleep(1500); await p.mouse.click(btn.x, btn.y); await sleep(2500);
  ok(!fs.readFileSync(cssFile, "utf8").includes("#123456") && JSON.stringify(presetNow()) === themeHad, "a second click at its place picks no theme");
  // agui.json changed by hand while the tab is open: a choice changes only its own part of it, and the page follows
  const confFile = path.join(app, "agui.json"), confHad = fs.readFileSync(confFile, "utf8");
  fs.writeFileSync(confFile, JSON.stringify({ ...JSON.parse(confHad), theme: { preset: "rose", mode: "light" } }, null, 2)); await sleep(800);
  await sh(`root.querySelector('[data-theme-set="preset:ocean"]').click()`); await sleep(2500);
  ok(presetNow().preset === "ocean" && presetNow().mode === "light" && await p.evaluate(() => document.documentElement.dataset.theme) === "light", "a theme picked after agui.json was changed by hand keeps the rest of it: " + JSON.stringify(presetNow()));
  fs.writeFileSync(confFile, confHad);
  fs.writeFileSync(cssFile, cssHad); await sleep(1500); await open("/looks", "#app h2");
  await tab("design"); await pick("Lone 2");
  // a value that is not in px, written by hand: shown, and kept when another look changes
  const shownPad = await sh(`const c = look("padding"); return c.value + " " + c.parentElement.textContent`);
  ok(/2\s*rem/.test(String(shownPad)) || (/^2 /.test(String(shownPad)) && /rem/.test(String(shownPad))), "a padding of 2rem is shown as it is: " + shownPad);
  await sh(`look("font-size")`); await at(`look("font-size")`); await sh(`look("font-size").select()`); await p.keyboard.type("13"); await p.keyboard.press("Enter"); await sleep(2000);
  ok(/font-size: 13px/.test(lone().style), "any number of px can be typed: 13 is saved as 13px: " + lone().style);
  ok(/padding: 2rem/.test(lone().style), "and the 2rem is still there");
  // text align: its Centre button, or the list of choices
  await sh(`const c = look("text-align"), b = [c, ...c.querySelectorAll("button"), ...c.parentElement.querySelectorAll("button")].find((x) => x.localName === "button" && /cent(re|er)/i.test([x.textContent, x.title, x.getAttribute("aria-label")].join(" "))); if (b) b.click(); else put(c, "center")`); await sleep(2000);
  ok(/text-align: center/.test(lone().style) && /padding: 2rem/.test(lone().style) && await p.evaluate(() => { const b = [...document.querySelectorAll("#app button")].find((x) => x.textContent === "Lone 2"); return !!b && getComputedStyle(b).textAlign === "center"; }), "text align is set from its control, on the page too: " + lone().style);
  await sh(`const b = root.querySelector('[data-icon="text-align:right"]'); b.focus(); b.click()`); await sleep(2000);
  ok(/text-align: right/.test(lone().style) && await sh(`return root.activeElement?.dataset.icon`) === "text-align:right", "an align button that was pressed keeps the focus");
  // several looks given at the same moment, again and again: every one is saved, and the last of the same one stays
  let lost = 0;
  for (let i = 0; i < 6; i++) {
    await sh(`const go = a[0]; const all = [["font-weight", go ? "700" : "500"], ["width", go ? "50%" : "100%"], ["margin", go ? "4" : "12"], ["font-size", go ? "20" : "24"], ["font-size", go ? "21" : "25"]];
      return (async () => { for (const [k, v] of all) { put(look(k), v); await new Promise((r) => setTimeout(r, 40)); } })()`, i % 2);
    await sleep(2500); const st = lone().style, w = i % 2 ? ["font-weight: 700", "width: 50%", "margin: 4px", "font-size: 21px"] : ["font-weight: 500", "width: 100%", "margin: 12px", "font-size: 25px"];
    if (!w.every((x) => st.includes(x))) { lost++; console.log("     lost: " + st); }
  }
  ok(!lost && /padding: 2rem/.test(lone().style), "looks given 40 ms apart are all saved, in their order: " + lone().style);
  // the compiler refuses one, the next one is good: the good one is saved
  await sh(`return (async () => { put(look("width"), "url(javascript:x)"); put(look("font-size"), "banana"); put(look("margin"), "8 16"); })()`); await sleep(2500);
  ok(/margin: 8px 16px/.test(lone().style) && !/banana|javascript/.test(lone().style), "two sides are two numbers, and a refused value takes no good one with it: " + lone().style);
  const styleWas = lone().style; await sh(`put(look("margin"), "1,5")`); await sleep(1200);
  ok(lone().style === styleWas && /not a value/.test(await status()) && await sh(`return look("margin").value`) === "1,5", "what is not a size is refused, and stays in the field to be fixed: " + await status());
  await sh(`section("advanced"); put(root.querySelector('[data-prop="style"]'), "padding: 2rem; opacity: 0.9")`); await sleep(2000);
  ok(lone().style === "padding: 2rem; opacity: 0.9", "the whole style can be written as CSS: " + lone().style);
  // CSS typed, then a look pressed with the mouse: both are saved
  await at(`root.querySelector('[data-prop="style"]')`); await sh(`root.querySelector('[data-prop="style"]').select()`); await p.keyboard.type("padding: 2rem; letter-spacing: 2px");
  await at(`root.querySelector('[data-icon="text-align:center"]')`); await sleep(2500);
  ok(lone().style === "padding: 2rem; letter-spacing: 2px; text-align: center", "CSS typed, then a look pressed: both are saved: " + lone().style);
  // another part clicked and back while looks are being saved, then one more look
  await sh(`put(look("font-weight"), "700"); put(look("width"), "50%"); put(look("margin"), "4")`); await pick("Other"); await pick("Lone 2"); await sh(`put(look("font-size"), "20")`); await sleep(2500);
  ok(["letter-spacing: 2px", "font-weight: 700", "width: 50%", "margin: 4px", "font-size: 20px"].every((x) => lone().style.includes(x)), "looks being saved are not lost when another part is clicked meanwhile: " + lone().style);
  // a value, Undo and a value, then a value, Move up and a value, with no wait between them
  await sh(`put(look("width"), "100%"); act("undo").click(); put(look("font-size"), "22")`); await sleep(2500);
  ok(/width: 50%/.test(lone().style) && /font-size: 22px/.test(lone().style), "a value given right after Undo is saved, and Undo took back only the one before it: " + lone().style);
  await sh(`const w = look("width"), f = look("font-size"); put(w, "100%"); act("up").click(); put(f, "23")`); await sleep(3000);
  const upNow = JSON.parse(fs.readFileSync(looksFile, "utf8")).root.children;
  ok(upNow[0].props?.label === "Lone 2" && /width: 100%/.test(upNow[0].props.style) && /font-size: 23px/.test(upNow[0].props.style) && !upNow[1].props?.style, "a value given right after Move up is saved in the part that moved: " + JSON.stringify(upNow.map((/** @type {any} */ n) => n.props || n.tag)));
  await click("down"); await sleep(2000);
  // saves that take a while: text typed while Move is being saved goes to the part it was typed for, also when it is given after
  await p.evaluate(() => { const w = /** @type {any} */ (window); w.fetchWas = window.fetch; window.fetch = async (...x) => { if (String(x[0]).includes("__agui/edit")) await new Promise((r) => setTimeout(r, 500)); return w.fetchWas(...x); }; });
  await typeLabel("Lone 3"); await at(`act("down")`); await sleep(100); await typeLabel("Lone 4"); await sleep(4000); await p.keyboard.press("Enter"); await sleep(3500);
  const slow = JSON.parse(fs.readFileSync(looksFile, "utf8")).root.children;
  ok(slow.map((/** @type {any} */ n) => n.props?.label || n.tag).join(",") === "h2,Other,Lone 4", "typed while Move is slow to save: in its own part: " + JSON.stringify(slow.map((/** @type {any} */ n) => n.props?.label || n.tag)) + " / " + await status());
  // a value waits while Move is saved: its field shows it, not the value before
  await typeLabel("Lone 5"); await at(`act("up")`); await sleep(200);
  ok(await sh(`return ${LABEL}.value`) === "Lone 5", "a value that waits to be saved stays in its field");
  await sleep(4000);
  // Undo is slow, a field that is off is clicked, then Backspace: the part stays
  await typeLabel("Lone 6"); await p.keyboard.press("Enter"); await sleep(2500); await click("undo"); await sleep(150); await at(LABEL); await p.keyboard.press("Backspace"); await sleep(3000);
  ok(JSON.parse(fs.readFileSync(looksFile, "utf8")).root.children.length === 3 && !/Undo brings/.test(await status()), "Backspace on a field that is off during Undo does not remove the part: " + await status());
  await p.evaluate(() => { window.fetch = /** @type {any} */ (window).fetchWas; }); await pick("Lone 5"); await typeLabel("Lone 2"); await p.keyboard.press("Enter"); await sleep(2000);
  // a text opened on the page right after a move, before the page shows it: the text of the part that was meant, never its neighbour's
  await click("down"); await sleep(60); const [dx, dy] = await spot("Lone 2"); await p.mouse.click(dx, dy, { count: 2 }); await sleep(1500);
  const opened = await sh(`return root.querySelector(".inl input")?.value ?? ""`), nowAt = await p.evaluate((x, y) => document.elementFromPoint(x, y)?.textContent, dx, dy);
  if (opened) { await p.keyboard.type("Typed"); await p.keyboard.press("Enter"); await sleep(2000); }
  const after = JSON.parse(fs.readFileSync(looksFile, "utf8")).root.children.map((/** @type {any} */ n) => n.props?.label || n.tag);
  ok(!opened || after.filter((x) => x === "Typed").length === 1 && !after.includes(opened), `a text opened right after a move is the one that changes: "${opened}" at a place that shows "${nowAt}": ${after}`);
  if (opened) { await p.keyboard.down("Meta"); await p.keyboard.press("z"); await p.keyboard.up("Meta"); await sleep(1500); }
  await pick("Lone 2"); await click("up"); await sleep(2000);
  // clicked right after a move or a remove, at many moments: the part that was clicked is selected, or none; never its neighbour
  /** @type {string[]} */ const wrong = []; let right = 0;
  for (const wait of [0, 60, 120, 200, 300, 450, 700]) {
    await pick("Lone 2"); await click("down"); await sleep(wait);
    const [qx, qy] = await spot("Lone 2"); await p.mouse.click(qx, qy); const on = await p.evaluate(() => /** @type {any} */ (window).clicked); await sleep(1900);
    const is = await sh(`return root.querySelector(".ed .nm") ? ${LABEL}?.value ?? root.querySelector(".ed .nm").textContent : ""`);
    if (is && is === on) right++; else if (is) wrong.push(`${wait} ms: ${is}, clicked on ${on}`);
    await pick("Lone 2"); await click("up"); await sleep(1700);
    await pick("Lone 2"); await click("remove"); await sleep(wait); const [ox, oy] = await spot("Other"); await p.mouse.click(ox, oy); const on2 = await p.evaluate(() => /** @type {any} */ (window).clicked); await sleep(1900);
    const then = await sh(`return root.querySelector(".ed .nm") ? ${LABEL}?.value ?? root.querySelector(".ed .nm").textContent : ""`);
    if (then && then === on2) right++; else if (then) wrong.push(`remove, ${wait} ms: ${then}, clicked on ${on2}`);
    await click("undo"); await sleep(1700);
  }
  ok(!wrong.length && right >= 10, `clicked right after a move or a remove: the part clicked, ${right} of 14, and never another: ${wrong.join("; ")}`);
  await pick("Lone 2");
  // what is opened comes into view
  await sh(`jsonBox()`); await sleep(400);
  ok(await sh(`const e = root.querySelector(".ed").getBoundingClientRect(), b = act("save-json").getBoundingClientRect(); return b.bottom <= e.bottom + 1 && b.top >= e.top`), "Edit as JSON: its Save button is in view");
  await sh(`act("json").click()`); await sleep(200);
  // the props that are set or needed are there; the others behind More
  await open("/looks", "#app h2"); await pick("Other"); await sh(`section("content")`);
  const less1 = await sh(`return [!!propNow("label"), !!propNow("disabled"), !!act("more")].join()`); await sh(`act("more")?.click()`); await sleep(200);
  ok(less1 === "true,false,true" && await sh(`return !!propNow("disabled") && !!propNow("label")`), "the label is shown, disabled is behind More: " + less1);
  // on every tab, with every section open: each button that is only an icon says what it does, and nothing sticks out sideways
  const nameless = () => sh(`return [...root.querySelectorAll(".win button")].filter((b) => !/[\\p{L}\\p{N}]/u.test(b.textContent) && !(b.getAttribute("aria-label") || b.title || "").trim()).map((b) => b.outerHTML.slice(0, 120)).join(" ")`);
  const wide = () => sh(`
    const w = root.querySelector(".win"), W = w.getBoundingClientRect(), out = [];
    for (const e of [w, ...w.querySelectorAll(".ed, .ed *, [data-tab], .tip")]) if (/(auto|scroll)/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1 && e.localName !== "textarea") out.push(e.localName + "." + e.className + " scrolls " + e.scrollWidth + ">" + e.clientWidth);
    for (const e of w.querySelectorAll("button, input, select, textarea, .tip, .nm")) { const r = e.getBoundingClientRect(); if (r.width && (r.left < W.left - 1 || r.right > W.right + 1)) out.push(e.localName + "." + e.className + " " + Math.round(r.left) + "-" + Math.round(r.right) + " outside " + Math.round(W.left) + "-" + Math.round(W.right)); }
    if (W.left < 0 || W.right > innerWidth) out.push("the panel is outside the window");
    return out.slice(0, 5).join("; ")`);
  for (const width of [1300, 390]) {
    await p.setViewport({ width, height: width === 390 ? 844 : 820 }); await sleep(400);
    for (const t of TABS) {
      await tab(t);
      if (t === "design") { await sh(`for (const n of ["content", "text", "layout", "fill", "border", "advanced"]) section(n); jsonBox()`); await sleep(200); }
      if (t === "insert") { await sh(`const r = root.querySelector('.pal [data-name="Button"]'); if (!r.classList.contains("open")) r.querySelector(".nmb").click()`); await sleep(200); }
      const no = await nameless(), over = await wide();
      ok(no === "" && over === "", `${t} at ${width}px: every icon button has a name, nothing sticks out sideways ${no} ${over}`);
    }
  }
  await tab("design"); await p.setViewport({ width: 1300, height: 820 }); await sleep(300);
  // the panel has the colour of the other tools, and the page is beside it, not under it; closed, the page has its width back
  const lie = () => sh(`const w = root.querySelector(".win"), r = w.getBoundingClientRect(), all = [...document.querySelectorAll("#app *")].map((e) => e.getBoundingClientRect().right); return { hidden: w.hidden, bg: getComputedStyle(w).backgroundColor, left: r.left, right: r.right, top: r.top, bottom: r.bottom, page: document.documentElement.getBoundingClientRect().right, far: Math.max(...all), wide: document.documentElement.scrollWidth }`);
  await sh(`root.querySelector('.win [title="Close"]').click()`); await sleep(300);
  const l0 = await lie(), out = l0.far - l0.page; // (how much this page's own parts stick out of it, with no panel)
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(500);
  const beside = (/** @type {any} */ l, /** @type {number} */ w) => Math.abs(l.right - 1300) < 1 && l.top === 0 && l.bottom === 820 && Math.abs(l.right - l.left - w) < 1 && l.page <= l.left + .5 && l.far - l.page <= out + .5 && l.wide <= 1300;
  const l1 = await lie(); ok(beside(l1, 328), "the panel is beside the page: " + JSON.stringify(l1));
  await sh(`root.querySelector('.win [title="Bigger"]').click()`); await sleep(200);
  const l2 = await lie(); ok(beside(l2, 480), "bigger, the page gives it more room: " + JSON.stringify(l2));
  await sh(`root.querySelector('.win [title="Smaller"]').click(); root.querySelector('.ic[title="Components"]').click()`); await sleep(300);
  const l3 = await lie(); ok(l3.bg === l1.bg && l3.page === 1300, "another tool: the same colour, and the page has its whole width: " + JSON.stringify(l3));
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(500);
  ok(beside(await lie(), 328), "Edit again: beside the page again");
  // the edge between them is dragged, moved with the arrow keys, and double-clicked to go back; it is kept after a reload
  const edge = async () => { const l = await lie(); return [l.left, 300]; }, wide1 = async () => { const l = await lie(); return Math.round(l.right - l.left); };
  const pull = async (/** @type {number} */ to) => { const [x, y] = await edge(); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 20, y); await p.mouse.move(to, y, { steps: 5 }); await p.mouse.up(); await sleep(300); };
  await pull(700); ok(beside(await lie(), 600), "the edge is dragged: the panel is wider, the page narrower: " + await wide1());
  await p.reload({ waitUntil: "load" }); await p.waitForFunction(() => document.querySelector("agui-devtools")?.shadowRoot?.querySelector(".ed")); await sleep(500);
  ok(await wide1() === 600, "the width is kept after a reload: " + await wide1());
  await pull(40); ok(await wide1() === 900, "the page keeps its room: " + await wide1()); await pull(1295); ok(await wide1() === 280, "and so does the panel: " + await wide1());
  await sh(`root.querySelector(".rz").focus()`); await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowLeft"); await sleep(200); ok(await wide1() === 312, "the arrow keys move it: " + await wide1());
  { const [x, y] = await edge(); await p.mouse.click(x, y, { count: 2 }); await sleep(300); } ok(await wide1() === 328, "a double-click: as it was: " + await wide1());
  await pull(500); await p.setViewport({ width: 900, height: 820 }); await sleep(400); { const l = await lie(); ok(l.left >= 319 && l.page <= l.left + .5, "a narrower window: the page still has its 320px: " + Math.round(l.left)); }
  await p.setViewport({ width: 1300, height: 820 }); await sleep(300); { const [x, y] = await edge(); await p.mouse.click(x, y, { count: 2 }); await sleep(300); }

  // ---- easy to read: only what works is offered, colours have names, the help line says what is pointed at ----
  const easyFile = path.join(app, "src/pages/easy.json"), easy = () => JSON.parse(fs.readFileSync(easyFile, "utf8")).root.children;
  fs.writeFileSync(easyFile, JSON.stringify({ specVersion: "1", root: { kind: "element", tag: "div", children: [
    { kind: "component", name: "Hero", props: { title: "Big words", subtitle: "Small words" } },
    { kind: "component", name: "Box", props: { padding: "lg" }, children: [{ kind: "text", value: "In a box" }] },
    { kind: "component", name: "Navbar", props: { brand: "Bar", links: [{ label: "One", href: "/" }] } },
    { kind: "component", name: "Box", props: { align: "center" }, children: [{ kind: "component", name: "Heading", props: { text: "Fits", class: "italic" } }] }, { kind: "component", name: "Heading", props: { text: "Wide", class: "underline" } } ] } }, null, 2)); await sleep(1500);
  await open("/easy", "#app h1");
  await tab("design"); await sh(`act("all-parts")?.focus()`);
  const allParts = await sh(`return !!act("all-parts")`); if (allParts) { await p.keyboard.press("Enter"); await sleep(1500); }
  ok(!allParts || await sh(`return root.activeElement?.dataset.tab`) === "design", "List all parts pressed with the keyboard: the focus stays in the panel");
  const partAt = async (/** @type {string} */ at) => { await sh(`document.activeElement?.blur()`); await p.evaluate((at) => { /** @type {HTMLElement} */ (document.querySelector(at)).click(); }, at); await sleep(1500); };
  await partAt("#app h1");
  const heroLooks = await sh(`section("text"); return ["font-size", "color", "text-align"].filter((k) => lookNow(k)).join()`);
  ok(await sh(`return root.querySelector(".nm").textContent`) === "Hero" && heroLooks === "" && !(await p.evaluate(() => document.querySelector("#app h1")?.closest("[style*='77px']"))), "a Hero sizes and colours its own words: those looks are not offered: " + heroLooks);
  // Align: only where the words can move
  const alignOn = async (/** @type {string} */ find) => { await partAt(find); return await sh(`section("text"); return !!lookNow("text-align")`); };
  ok(!(await alignOn("#app .italic")) && await alignOn("#app .underline"), "Align is offered where the words can move, not in a part as wide as its words");
  await partAt("#app > div > :nth-child(2)");
  // a picture that comes later makes the part taller: its outline follows
  await p.evaluate(() => { const i = document.createElement("img"); i.id = "late"; i.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"/>'); document.querySelector("#app > div > :nth-child(2)")?.append(i); }); await sleep(600);
  const tall = [await p.evaluate(() => Math.round(/** @type {Element} */ (document.querySelector("#app > div > :nth-child(2)")).getBoundingClientRect().height)), Math.round(Number(await sh(`return root.querySelector(".sl").getBoundingClientRect().height`)))];
  ok(tall[0] > 290 && Math.abs(tall[0] - tall[1]) <= 1, "the outline follows a picture that came later: " + tall.join(" / "));
  await p.evaluate(() => document.getElementById("late")?.remove());
  await sh(`section("fill"); put(prop("background"), "brand")`); await sleep(2000);
  ok(easy()[1].props.background === "brand" && await sh(`return prop("background").selectedOptions[0].textContent`) === "Brand", "a Box's colour is chosen by its name: " + JSON.stringify(easy()[1].props));
  await sh(`prop("background").dispatchEvent(new PointerEvent("pointerover", { bubbles: true }))`); const said1 = await sh(`return root.querySelector(".help").textContent`);
  await sh(`root.querySelector(".nm").dispatchEvent(new PointerEvent("pointerover", { bubbles: true }))`); const said2 = await sh(`return root.querySelector(".help").textContent`);
  ok(/^Background/.test(String(said1)) && /^Point at/.test(String(said2)), `the help line follows, and lets go: ${said1} / ${said2}`);
  await sh(`tab("insert")`); await sleep(200); await sh(`tab("design")`); await partAt("#app nav");
  // (a name typed just before stays: the list is open while it is saved)
  await sh(`prop("themeToggle"); const b = prop("brand"); b.focus(); b.select()`); await p.keyboard.type("New bar");
  await at(`prop("themeToggle")`); await sleep(1500);
  await sh(`put(prop("themeToggle"), "true")`); await sleep(2000);
  ok(easy()[2].props.brand === "New bar", "a name typed just before the button is switched on stays: " + JSON.stringify(easy()[2].props.brand));
  ok(easy()[2].props.themeToggle === true && easy()[2].on?.theme?.[0]?.action === "theme.toggle", "the dark/light button of a Navbar is connected when it is switched on: " + JSON.stringify(easy()[2].on));

  // from the data API: the item in data/
  await p.goto(`http://localhost:${port}/stock`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelectorAll(".tile").length === 2 && document.querySelector("agui-devtools")?.shadowRoot?.querySelector(".ed"), { timeout: 15000 }); await sleep(500); await tab("design");
  await (await p.$$(".tile"))[1].click(); await sleep(1500);
  ok(await sh(`return !!root.querySelector('.ed [data-saved-in="data/items.json"]')`), "a list from the data API is changed in data/");
  await sh(`put(prop("name"), "Ink 2")`);
  await settled();
  ok(JSON.parse(fs.readFileSync(path.join(app, "data/items.json"), "utf8")).map((/** @type {any} */ x) => x.name).join(",") === "Pen,Ink 2", "only that item changed in data/items.json");
  ok(errs.length === 0, "no page errors in agui dev " + errs.join("; "));
  server.kill(); server = null;

  // ---- agui start --edit ----
  const sport = await freePort();
  fs.appendFileSync(cssFile, "\n:root:root[data-preset][data-theme] { --color-bg-base: #123456; }\n");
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
  const es = (src) => e.evaluate((src) => new Function("root", src)(/** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot), LIB + src);
  ok(await es(`return [...root.querySelectorAll(".bar .ic:not(.x)")].map((x) => x.title).join(",")`) === "Edit the page", "an editor who logged in gets Edit only");
  await es(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(300);
  await (await e.$("#app h1"))?.click({ count: 2 }); await sleep(1000);
  await es(`const i = root.querySelector(".inl input"); i.value = "About the shop"; i.dispatchEvent(new KeyboardEvent("keydown", {key: "Enter"}))`);
  for (let i = 0; i < 40 && !(await es(`return root.querySelector(".win .tip.st.good, .win .tip.st.bad")?.textContent || ""`)); i++) await sleep(200);
  await sleep(800);
  ok(await e.evaluate(() => document.querySelector("#app h1")?.textContent) === "About the shop", "the editor's page shows the change");
  await visitor.reload({ waitUntil: "load" }); await sleep(1500);
  ok(await visitor.evaluate(() => document.querySelector("#app h1")?.textContent) === "About the shop", "a visitor sees it after a reload (the site was built again)");
  await es(`tab("theme")`); await sleep(200);
  await es(`root.querySelector('[data-theme-set="preset:ocean"]').click()`); await sleep(2500);
  await visitor.reload({ waitUntil: "load" }); await sleep(1500);
  ok(await visitor.evaluate(() => document.documentElement.dataset.preset) === "ocean", "a theme the editor picks reaches every visitor");
  const eBg = () => e.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--color-bg-base").trim()), bgWas = await eBg();
  await es(`act("theme-colors").click()`); await sleep(3000);
  const bgThen = await eBg();
  await es(`act("undo").click()`); await sleep(3000);
  ok(bgWas === "#123456" && bgThen !== "#123456" && await eBg() === "#123456", `the editor's own page shows the theme's colours at once, and the app's again after an undo: ${bgWas} ${bgThen}`);
  // Back while the CSS still loads: the editor goes on
  await e.setRequestInterception(true);
  let loads = 0; // (the first one is slow, the one after Back is not: it is done first)
  e.on("request", (r) => { setTimeout(() => r.continue().catch(() => {}), /styles\.css/.test(r.url()) && !loads++ ? 4000 : 0); });
  await e.evaluate(() => { history.pushState(null, "", location.pathname + "?x"); });
  await es(`act("theme-colors").click()`); for (let i = 0; i < 100 && !loads; i++) await sleep(50); await e.evaluate(() => history.back()); await sleep(7000);
  ok(!(await es(`return act("undo").disabled`)) && await eBg() !== "#123456", "Back while the CSS loads: nothing stays at Saving");
  await e.setRequestInterception(false);
  await es(`act("logout").click()`); await sleep(1500);
  ok(!(await e.evaluate(() => !!document.querySelector("agui-devtools"))), "after Log out the editor is gone");
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { await browser.close(); server?.kill(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
