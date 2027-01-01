// What is inside a part, in the Edit panel: every component of the registry that holds other parts takes a text, a picture, a
// video and a button there and shows them (closed ones are opened while they are edited); every prop that is a list is changed
// item by item. Usage: node packages/web/test-editor-inside.mjs [path to agui]
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs"; import net from "node:net"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), agui = path.resolve(process.argv[2] || path.join(here, "../../target/release/agui"));
let bad = 0; const ok = (/** @type {unknown} */ c, /** @type {string} */ m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) bad++; };
const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agui-inside-")), app = path.join(dir, "App");
execFileSync(agui, ["init", "App", "--template", "basic", "--yes"], { cwd: dir, stdio: "ignore" });
const reg = JSON.parse(fs.readFileSync(path.join(here, "../../vendor/solidui/manifest.json"), "utf8")).components;
const holders = Object.keys(reg).filter((n) => reg[n].children?.allow !== "none"), lists = Object.keys(reg).flatMap((n) => Object.entries(reg[n].props).filter(([, p]) => p.type === "array").map(([k]) => [n, k]));
const file = path.join(app, "src/pages/inside.json"), read = () => {
  // agui may be writing the file at this moment: then read it again
  for (let i = 0; ; i++) { try { return JSON.parse(fs.readFileSync(file, "utf8")).root; } catch (e) { if (i > 50) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10); } }
};
/** @type {Record<string, any>} */ const state = {};
const needed = (/** @type {string} */ n) => Object.fromEntries(Object.entries(reg[n].props).filter(([, p]) => p.required || p.type === "array").map(([k, p]) => [k, p.enum ? p.enum[0] : p.type === "array" ? [] : p.type === "number" ? 1 : p.type === "boolean" ? false : n]));
const page = (/** @type {any[]} */ children) => fs.writeFileSync(file, JSON.stringify({ specVersion: "1", state, root: { kind: "element", tag: "div", children: [{ kind: "element", tag: "h2", children: [{ kind: "text", value: "Inside" }] }, ...children] } }, null, 2));
for (const n of ["Modal", "Drawer", "BottomSheet"]) state["show" + n] = { type: "boolean", initial: false };
page(holders.map((n) => ({ kind: "component", name: n, props: { ...needed(n), ...(state["show" + n] ? { open: { bind: "state.show" + n } } : {}), ...(reg[n].props.title ? { title: n + " title" } : {}) } })));
const port = await new Promise((res) => { const s = net.createServer(); s.listen(0, () => { const { port } = /** @type {net.AddressInfo} */ (s.address()); s.close(() => res(port)); }); });
const server = spawn(agui, ["dev", "--port", String(port)], { cwd: app, stdio: "ignore" });
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://localhost:${port}/inside`)).ok) break; } catch { /* not up yet */ } await sleep(100); }
  const p = await browser.newPage(); await p.setViewport({ width: 1300, height: 900 });
  /** @type {string[]} */ const errs = []; p.on("pageerror", (e) => errs.push(String(e.stack).slice(0, 600)));
  const sh = (/** @type {string} */ src, /** @type {unknown[]} */ ...a) => p.evaluate((src, ...a) => new Function("root", "...a", src)(/** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot, ...a), src, ...a);
  const status = () => sh(`return root.querySelector(".win .tip.st")?.textContent || ""`), name = () => sh(`return root.querySelector(".ed .nm")?.textContent || ""`);
  const until = async (/** @type {() => Promise<unknown> | unknown} */ f, ms = 6000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(60)) if (await f()) return true; return false; };
  /** a real click, on a control of the panel (it must be reachable: not under a dialog of the page) */
  /** @type {(q: string, again?: number) => Promise<void>} */ const press = async (q, again = 3) => {
    if (!await until(() => sh(`const b = root.querySelector(a[0]); return b && !b.disabled`, q))) throw new Error("not there: " + q);
    // (the panel is drawn again after a change: not while it moves)
    for (let was = "", now = "-"; was !== now; await sleep(60)) { was = now; now = await sh(`const r = root.querySelector(a[0])?.getBoundingClientRect(); return r ? r.left + "," + r.top : "?"`, q); }
    const [x, y, hit] = await sh(`const b = root.querySelector(a[0]); b.scrollIntoView({ block: "center" }); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return [x, y, b.contains(root.elementFromPoint(x, y))]`, q);
    if (!hit) throw new Error("covered: " + q);
    await p.mouse.click(x, y);
    // (a field may move away between the two, when the panel is drawn again: then the press was not on it)
    if (again && await sh(`const b = root.querySelector(a[0]); return !!b && b.matches("input, textarea") && root.activeElement !== b`, q)) await press(q, again - 1);
  };
  const open = async () => { await p.goto(`http://localhost:${port}/inside`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelector("#app h2") && document.querySelector("agui-devtools")?.shadowRoot?.querySelector('.ic[title="Edit the page"]'), { timeout: 15000 }); await sh(`root.querySelector(".ed") || root.querySelector('.ic[title="Edit the page"]').click()`); await until(() => sh(`return !!root.querySelector('[data-act="all-parts"]')`)); };
  const root = async () => { await sh(`root.activeElement?.blur()`); if (await name()) await p.keyboard.press("Escape"); await press('[data-act="all-parts"]'); await until(() => sh(`return !!root.querySelector('[data-kid="1"]')`)); };
  /** the text is on the page and can be seen */
  const seen = (/** @type {string} */ t) => p.evaluate((t) => { const e = [...document.querySelectorAll("body *")].find((x) => x.childElementCount === 0 && x.textContent?.trim() === t); if (!e) return false; e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.left < innerWidth && r.top < innerHeight && !e.closest("details:not([open])") && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); }, t);
  await open();

  // ---- every component that holds other parts ----
  for (const [i, n] of holders.entries()) {
    try {
      await root(); await press(`[data-kid="${i + 1}"]`); await until(async () => await name() === n);
      const at = () => read().children[i + 1].children || [], words = "Words in " + n;
      for (const [j, add] of ["Text", "Image", "VideoPlayer", "Button"].entries()) {
        if (j) { await root(); await press(`[data-kid="${i + 1}"]`); await until(async () => await name() === n); }
        await press(`[data-add="${add}"]`);
        if (!await until(() => at().length === j + 1)) throw new Error(`${add} was not added: ${await status()}`);
        if (!await until(async () => await name() === add)) throw new Error(`the new ${add} is not selected: ${await name()}`);
        if (add !== "Text") continue;
        await until(() => sh(`return !!root.querySelector('[data-prop="text"]')`)); await press('[data-prop="text"]'); await until(() => sh(`const e = root.activeElement; e?.select?.(); return !!e?.select`)); await p.keyboard.type(words); await p.keyboard.press("Enter");
        if (!await until(() => at()[0].props.text === words)) throw new Error("the text was not saved: " + JSON.stringify(at()[0]) + await status());
        if (!await until(() => seen(words))) throw new Error("the text is not to be seen on the page");
      }
      const names = at().map((/** @type {any} */ c) => c.name).join();
      ok(names === "Text,Image,VideoPlayer,Button", `${n}: a text, a picture, a video and a button inside, the text shows`);
    } catch (e) { ok(false, `${n}: ${/** @type {Error} */ (e).message}`); }
  }
  // a part is added: its fields are where they stay, so a press on one lands on it, not on what was there a moment before
  await root(); await press(`[data-kid="${holders.indexOf("Grid") + 1}"]`); await until(async () => await name() === "Grid"); await press('[data-add="Text"]');
  const tops = /** @type {number[]} */ (await p.evaluate(() => new Promise((done) => {
    const r = /** @type {ShadowRoot} */ (document.querySelector("agui-devtools")?.shadowRoot), tops = new Set(), t0 = performance.now(); let first = 0;
    const look = () => { const f = r.querySelector(".ed .nm")?.textContent === "Text" && r.querySelector('[data-prop="text"]'); if (f) { first ||= performance.now(); tops.add(Math.round(f.getBoundingClientRect().top)); } if (first ? performance.now() - first > 1500 : performance.now() - t0 > 8000) done([...tops]); else requestAnimationFrame(look); };
    look();
  })));
  ok(tops.length === 1, "the fields of a part just added do not move: " + tops.join());
  ok(await sh(`return root.querySelector(".crumbs")?.textContent`) === "divGrid", "and the parts around it are named");
  // what a state opened is closed again, and nothing of it is in the file
  await sh(`root.activeElement?.blur()`); await p.keyboard.press("Escape"); await sleep(700);
  ok(!await seen("Words in Modal") && !await seen("Words in Drawer") && !await seen("Words in Popover"), "what was opened to edit it is closed again");
  ok(Object.values(JSON.parse(fs.readFileSync(file, "utf8")).state).every((/** @type {any} */ s) => s.initial === false), "and the file still says closed");
  // a click on the accordion opens it, and then what is in it can be clicked
  const acc = async (/** @type {string} */ t) => { const [x, y] = await p.evaluate((t) => { const e = /** @type {Element} */ ([...document.querySelectorAll("#app *")].find((x) => x.childElementCount === 0 && x.textContent?.trim() === t)); e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return [r.left + 10, r.top + r.height / 2]; }, t); await p.mouse.click(x, y); await sleep(700); };
  // a press on the panel closes a popover (it is outside it): it opens again, to see what is being changed
  await root(); await press(`[data-kid="${holders.indexOf("Popover") + 1}"]`); await until(() => seen("Words in Popover")); await press('[data-prop="label"]'); await sleep(600);
  ok(await seen("Words in Popover"), "a popover stays open while its fields are used"); await sh(`root.activeElement?.blur()`); await p.keyboard.press("Escape"); await sleep(400);
  await acc("Accordion title"); ok(await name() === "Accordion" && await seen("Words in Accordion"), "a click on an accordion opens it");
  await acc("Words in Accordion"); ok(await name() === "Text", "a click on the text in it selects the text: " + await name());
  await press(".crumbs button:last-child"); ok(await until(async () => await name() === "Accordion"), "and the name above goes back to the accordion");

  await p.keyboard.press("Escape"); await sleep(500);
  ok(!await seen("Words in Accordion"), "let go of, the accordion closes again");
  // an open dialog takes the focus when the page is drawn again after a save: the field in use keeps it, and what is typed
  for (const n of ["Modal", "Drawer"]) {
    const i = holders.indexOf(n) + 1; await root(); await press(`[data-kid="${i}"]`); await until(async () => await name() === n); await press('[data-kid="0"]'); await until(async () => await name() === "Text");
    await press('[data-prop="text"]'); await until(() => sh(`const e = root.activeElement; e?.select?.(); return !!e?.select`)); await p.keyboard.type(n + " typed"); await press('[data-style="font-size"]');
    for (const c of "123") { await sleep(500); await p.keyboard.type(c); }
    await p.keyboard.press("Enter");
    ok(await until(() => { const t = read().children[i].children[0].props; return t.text === n + " typed" && /font-size: 123px/.test(t.style || ""); }), `typed in the panel with a ${n} open: all of it is saved ` + JSON.stringify(read().children[i].children[0].props));
  }
  // a phone: the dialog is above the panel, not behind it
  await p.setViewport({ width: 390, height: 844 }); await sleep(500);
  for (const n of ["Modal", "BottomSheet"]) {
    await root(); await press(`[data-kid="${holders.indexOf(n) + 1}"]`); await until(async () => await name() === n); await sleep(900);
    const [high, low, top] = await p.evaluate((t) => { const e = [...document.querySelectorAll("body *")].find((x) => x.childElementCount === 0 && x.textContent === t), w = /** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot.querySelector(".win"); const r = e?.getBoundingClientRect(); return [r?.top ?? -1, r?.bottom ?? 9999, w.getBoundingClientRect().top]; }, n + " title");
    ok(high >= 0 && low <= top, `on a phone the ${n} is above the panel: ${Math.round(high)}-${Math.round(low)} <= ${Math.round(top)}`);
  }
  await p.setViewport({ width: 1300, height: 900 }); await sleep(400);
  // the pages of a new project, inside their layout; and a list from state
  await p.goto(`http://localhost:${port}/todos`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelector("agui-devtools")?.shadowRoot?.querySelector(".ed")); await until(() => sh(`return !!root.querySelector('[data-act="all-parts"]')`)); await press('[data-act="all-parts"]');
  ok(await until(() => sh(`return root.querySelectorAll(".kid").length > 0`)), "List all parts on a page with a layout: " + await sh(`return [...root.querySelectorAll(".kid")].map((k) => k.textContent).join()`));
  await open();

  // two panes with a divider, one of them split again
  page([]); await sleep(1500); await open(); await root(); await press('[data-tab="insert"]'); await press('.pal [data-name="ResizableSplit"] .plus');
  ok(await until(() => read().children[1]?.children?.length === 2) && await until(() => seen("One")) && await until(() => seen("Two")), "a new ResizableSplit has two panes");
  await press('[data-kid="1"]'); await until(async () => await name() === "Box"); await press('[data-add="more"]'); await press('.pal [data-name="ResizableSplit"] .plus');
  ok(await until(() => read().children[1].children[1].children?.[1]?.name === "ResizableSplit"), "and one goes inside a pane");

  // ---- every prop that is a list ----
  page(lists.map(([n]) => ({ kind: "component", name: n, props: { ...needed(n), ...(n.endsWith("able") ? { columns: [{ key: "item", label: "Item" }] } : {}) } }))); await sleep(1500); await open();
  for (const [i, [n, k]] of lists.entries()) {
    try {
      await root(); await press(`[data-kid="${i + 1}"]`); await until(async () => await name() === n);
      if (!await sh(`return !!root.querySelector('[data-list="' + a[0] + '"]')`, k)) { await press('[data-act="more"]'); }
      const now = () => read().children[i + 1].props[k] || [], n0 = now().length;
      for (let j = 1; j <= 2; j++) { await press(`[data-act="${k}/add"]`); if (!await until(() => now().length === n0 + j)) throw new Error(`item ${j} was not added: ${await status()}`); }
      const two = JSON.stringify(now()), last = n0 + 1;
      await press(`[data-act="${k}/${last}/up"]`);
      const swapped = now, want = JSON.parse(two); [want[last], want[last - 1]] = [want[last - 1], want[last]];
      if (!await until(() => JSON.stringify(swapped()) === JSON.stringify(want))) throw new Error("not moved up: " + JSON.stringify(now()) + await status());
      await press(`[data-act="${k}/${last}/remove"]`);
      if (!await until(() => now().length === last)) throw new Error("not removed: " + await status());
      ok(true, `${n}: ${k} added, moved and removed one by one`);
    } catch (e) { ok(false, `${n} ${k}: ${/** @type {Error} */ (e).message}`); }
  }
  // the fields of one item, a list in a list, and quick changes one after the other
  const val = async (/** @type {string} */ q, /** @type {string} */ v) => { await press(`[data-prop="${q}"]`); await until(() => sh(`const e = root.activeElement; e?.select?.(); return !!e?.select`)); await p.keyboard.type(v); };
  const of = (/** @type {string} */ n) => lists.findIndex(([x]) => x === n) + 1, go = async (/** @type {string} */ n) => { await root(); await press(`[data-kid="${of(n)}"]`); await until(async () => await name() === n); };
  await go("Carousel"); if (!await sh(`return !!root.querySelector('[data-prop="slides/0/title"]')`)) await press('[data-act="slides/0"]');
  await val("slides/0/title", "First"); await val("slides/0/text", "Words"); await val("slides/0/image", "/logo.png"); await press('[data-act="slides/add"]');
  ok(await until(() => { const s = read().children[of("Carousel")].props.slides; return s.length === 2 && s[0].title === "First" && s[0].text === "Words" && s[0].image === "/logo.png"; }), "a slide's title, text and picture, then one more at once: all saved " + JSON.stringify(read().children[of("Carousel")].props.slides));
  ok(read().children[of("Carousel")].props.slides[1].title === "New title", "a new slide has a title to change"); ok(await until(() => seen("First")), "the slide shows it");
  await go("Footer"); await sh(`root.querySelector('[data-prop="columns/0/title"]') || root.querySelector('[data-act="columns/0"]').click()`); await press('[data-act="columns/0/links/add"]'); await val("columns/0/links/0/label", "Help"); await p.keyboard.press("Enter");
  ok(await until(() => read().children[of("Footer")].props.columns[0].links[0]?.label === "Help"), "a link in a column of the Footer (a list in a list)");
  await go("Tabs"); await val("tabs/0", "Overview"); await p.keyboard.press("Enter"); ok(await until(() => read().children[of("Tabs")].props.tabs[0] === "Overview") && await until(() => seen("Overview")), "a tab gets its name");
  await go("Table"); if (!await sh(`return !!root.querySelector('[data-list="rows"]')`)) await press('[data-act="more"]');
  { const doc = JSON.parse(fs.readFileSync(file, "utf8")); doc.root.children[of("Table")].props = { columns: [{ key: "age", label: "Age" }], rows: [{ age: 30 }] }; fs.writeFileSync(file, JSON.stringify(doc, null, 2)); await sleep(1500); await go("Table"); }
  if (!await sh(`return !!root.querySelector('[data-list="rows"]')`)) await press('[data-act="more"]');
  await press('[data-act="rows/0"]'); await press('[data-prop="rows/0/age"]'); await until(() => sh(`const e = root.activeElement; e?.select?.(); return !!e?.select`)); await p.keyboard.press("Backspace"); await p.keyboard.press("Enter"); await sleep(1200);
  ok(read().children[of("Table")].props.rows[0].age === 30 && /needs a number/.test(await status()), "a number of a row left empty is not lost: " + await status());
  // Undo, then a change to the same list at once: what was undone stays undone
  const slides = () => read().children[of("Carousel")].props.slides.map((/** @type {any} */ x) => x.title).join();
  await go("Carousel"); await press('[data-act="slides/0/remove"]'); await until(() => slides() === "New title"); await press('[data-act="undo"]'); await until(async () => /Undone/.test(await status())); await sh(`root.querySelector('[data-act="slides/add"]').click()`);
  ok(await until(() => slides() === "First,New title,New title"), "one more right after Undo: the slide that came back is still there: " + slides());
  // two presses with no wait, and a refused value before one: each does its own
  await sh(`root.querySelector('[data-act="slides/0/remove"]').click(); root.querySelector('[data-act="slides/add"]').click()`); ok(await until(() => slides() === "New title,New title,New title"), "removed and added at once: " + slides());
  // a list of the project's own component, its fields named by their type only
  fs.writeFileSync(path.join(app, "src/components/Dots.json"), JSON.stringify({ components: { Dots: { props: { dots: { type: "array", items: { fields: { name: "string", size: "number" } } } }, template: { kind: "element", tag: "p", children: [{ kind: "text", value: "Dots" }] } } } }));
  page([{ kind: "component", name: "Dots", props: { dots: [{ name: "a", size: 1 }] } }]); await sleep(1500); await open(); await root(); await press('[data-kid="1"]'); await until(async () => await name() === "Dots");
  if (await sh(`return !!root.querySelector('[data-act="more"]') && !root.querySelector('[data-list="dots"]')`)) await press('[data-act="more"]');
  await press('[data-act="dots/0"]'); await val("dots/0/size", "7"); await press('[data-act="dots/add"]');
  ok(await until(() => { const d = read().children[1].props.dots; return d.length === 2 && d[0].size === 7 && d[1].size === 0 && typeof d[1].name === "string"; }), "a list of the project's own component: a number, and a new item with all it needs: " + JSON.stringify(read().children[1].props.dots) + await status());
  // code has several lines: they stay when it is changed, and Enter makes one more
  page([{ kind: "component", name: "CodeBlock", props: { code: "const a = 1;\nconst b = 2;", language: "js" } }]); await sleep(1500); await open(); await root(); await press('[data-kid="1"]'); await until(async () => await name() === "CodeBlock");
  await press('[data-prop="code"]'); await sh(`const e = root.querySelector('[data-prop="code"]'); e.focus(); e.setSelectionRange(e.value.length, e.value.length)`); await p.keyboard.press("Enter"); await p.keyboard.type("// end"); await press('[data-prop="title"]');
  ok(await until(() => read().children[1].props.code === "const a = 1;\nconst b = 2;\n// end") && await until(() => seen("// end")), "code keeps its lines: " + JSON.stringify(read().children[1].props.code) + await status());
  await press('[data-prop="code"]'); await p.keyboard.type("lost"); await p.keyboard.press("Escape"); await sleep(1200);
  ok(read().children[1].props.code === "const a = 1;\nconst b = 2;\n// end", "Esc in the code: it is as it was: " + JSON.stringify(read().children[1].props.code));
  page([{ kind: "component", name: "Text", props: { text: "Line A\nLine B" } }]); await until(() => seen("Line B")); await sleep(1200);
  { const [x, y] = /** @type {number[]} */ (await p.evaluate(() => { const e = [...document.querySelectorAll("#app *")].find((x) => !x.children.length && /Line B/.test(x.textContent || "")), r = /** @type {Element} */ (e).getBoundingClientRect(); return [r.left + 15, r.top + 8]; })); await p.mouse.click(x, y, { count: 2 }); await sleep(900); await p.mouse.click(x, y + 300); await sleep(1200); }
  ok(read().children[1].props.text === "Line A\nLine B", "a text with two lines, pressed twice: its lines stay: " + JSON.stringify(read().children[1].props.text) + await status());
  // the same in a list of texts, and in a prop that a component of the project gives on ("Change every ...")
  const addTo = async (/** @type {string} */ q) => { await press(q); await sh(`const e = root.querySelector(${JSON.stringify(q)}); e.focus(); e.setSelectionRange?.(e.value.length, e.value.length)`); await p.keyboard.type("X"); };
  page([{ kind: "component", name: "PricingPlan", props: { name: "Pro", price: "$9", features: ["first\nsecond", "b"] } }]); await sleep(1500); await open(); await root(); await press('[data-kid="1"]'); await until(async () => await name() === "PricingPlan");
  if (!await sh(`return !!root.querySelector('[data-prop="features/0"]')`)) await press('[data-act="more"]');
  await addTo('[data-prop="features/0"]'); await press('[data-prop="features/1"]'); ok(await until(() => read().children[1].props.features[0] === "first\nsecondX"), "a text with two lines in a list keeps them: " + JSON.stringify(read().children[1].props.features) + await status());
  fs.writeFileSync(path.join(app, "src/components/Snip.json"), JSON.stringify({ components: { Snip: { props: { snippet: { type: "string" } }, template: { kind: "component", name: "CodeBlock", props: { code: { bind: "props.snippet" } } } } } }));
  page([{ kind: "component", name: "Snip", props: { snippet: "one\ntwo\nthree" } }]); await sleep(1500); await open(); await root(); { const [x, y] = /** @type {number[]} */ (await p.evaluate(() => { const r = /** @type {Element} */ (document.querySelector("#app pre")).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })); await p.mouse.click(x, y); }
  await press('[data-act="design"]'); await until(() => sh(`return !!root.querySelector('[data-prop="code"]')`));
  await addTo('[data-prop="code"]'); await press('[data-prop="title"]'); ok(await until(() => read().children[1].props.snippet === "one\ntwo\nthreeX"), "and code that comes from a component's prop: " + JSON.stringify(read().children[1].props) + await status());
  ok(errs.length === 0, "no page errors " + [...new Set(errs)].join("; "));
} catch (e) { ok(false, String(/** @type {Error} */ (e).stack)); } finally { await browser.close(); server.kill(); }
console.log(bad ? bad + " failed" : "all passed"); process.exit(bad ? 1 : 0);
