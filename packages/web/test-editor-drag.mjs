// Dragging parts in the screen editor, in Chrome with the real mouse, on a new project in agui dev: above and below, beside
// (a row is made, and goes again), into a Box, out of the window's view, Esc, the handle and the bin on the page, what cannot be
// dragged and why, and undo.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import net from "node:net";
import { fileURLToPath } from "node:url"; import { spawn, spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), agui = path.join(root, "target/release/agui");
let fails = 0; const ok = (/** @type {unknown} */ c, /** @type {string} */ m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-drag-")), app = path.join(tmp, "app");
ok(spawnSync(agui, ["init", "app", "--template", "basic", "--yes"], { cwd: tmp }).status === 0, "agui init (basic template)");
const file = path.join(app, "src/pages/drag.json");
const block = (/** @type {string} */ id, h = 90) => ({ kind: "element", tag: "div", props: { id, style: `height: ${h}px; background: #ddd` }, children: [{ kind: "text", value: id }] });
fs.writeFileSync(file, JSON.stringify({
  specVersion: "1", state: { items: { type: "array", items: { fields: { id: "number", name: "string" } }, initial: [{ id: 1, name: "First" }, { id: 2, name: "Second" }] } },
  components: { Tile: { props: { name: { type: "string" } }, template: { kind: "element", tag: "div", props: { class: "tile", style: "height: 60px" }, children: [{ kind: "element", tag: "strong", children: [{ kind: "text", value: { bind: "props.name" } }] }] } } },
  root: { kind: "component", name: "Layout", children: [{ kind: "element", tag: "div", props: { id: "page", style: "width: 700px" }, children: [
    block("a"), block("b"), { kind: "component", name: "Tile", props: { name: "Solo" } },
    { kind: "element", tag: "div", props: { id: "holder", style: "padding: 40px; background: #eef" }, children: [block("c")] },
    { kind: "element", tag: "div", props: { id: "list" }, children: [{ kind: "each", of: { bind: "state.items" }, as: "p", children: [{ kind: "component", name: "Tile", props: { name: { bind: "p.name" } } }] }] },
    { kind: "element", tag: "div", props: { id: "small", style: "display: flex; flex-direction: column; align-items: flex-start; gap: 12px" }, children: ["s1", "s2", "s3"].map((id) => ({ kind: "element", tag: "button", props: { id, style: "padding: 12px 24px" }, children: [{ kind: "text", value: "Go " + id }] })) },
    block("tall", 900), block("z"),
  ] }] },
}, null, 2));
fs.appendFileSync(path.join(app, "src/styles.css"), "\n.tile { border: 1px solid #444; }\n.twin { color: #222; }\n");
const port = await new Promise((res) => { const s = net.createServer(); s.listen(0, () => { const { port } = /** @type {net.AddressInfo} */ (s.address()); s.close(() => res(port)); }); });
const server = spawn(agui, ["dev", "--port", String(port)], { cwd: app, stdio: "ignore" });
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://localhost:${port}/drag`)).ok) break; } catch { /* not up yet */ } await sleep(100); }
  const p = await browser.newPage(); await p.setViewport({ width: 1300, height: 820 });
  /** @type {string[]} */ const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  /** @param {string} src @param {...unknown} a */
  const sh = (src, ...a) => p.evaluate((src, ...a) => new Function("root", "...a", src)(/** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot, ...a), src, ...a);
  /** the page's parts as one line: a b Tile holder(c) */
  const parts = () => {
    /** @type {(n: any) => string} */ const show = (n) => {
      const kids = (n.children || []).filter((/** @type {any} */ k) => k.kind !== "text").map(show).join(" ");
      return (n.props?.id || n.name || (/^display: (grid|flex)/.test(n.props?.style || "") ? "row" : n.kind)) + (kids ? `(${kids})` : "");
    };
    return show(JSON.parse(fs.readFileSync(file, "utf8")).root.children[0]).replace(/^page\((.*)\)$/, "$1");
  };
  const start = parts(), text = fs.readFileSync(file, "utf8");
  await p.goto(`http://localhost:${port}/drag`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector("#z") && document.querySelector("agui-devtools")?.shadowRoot?.querySelector('.ic[title="Edit the page"]'), { timeout: 15000 });
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(700);
  /** a place in a part: 0..1 of its width and height @param {string} sel @returns {Promise<number[]>} */
  const at = (sel, fx = 0.5, fy = 0.5) => p.evaluate((sel, fx, fy) => { const r = /** @type {Element} */ (document.querySelector(sel)).getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; }, sel, fx, fy);
  const words = () => sh(`const t = root.querySelector(".dt"); return t.hidden ? "" : t.textContent + (root.querySelector(".dl").hidden ? " (no line)" : "")`);
  const status = () => sh(`return root.querySelector(".win .tip.st.good, .win .tip.st.bad, .win .tip.st.warn")?.textContent || ""`);
  const name = () => sh(`return root.querySelector(".ed .nm")?.textContent || ""`);
  /** @param {number[]} from @param {number[]} to */
  const pull = async (from, to) => { await p.mouse.move(from[0], from[1]); await p.mouse.down(); await p.mouse.move(from[0] + 5, from[1] + 5); await p.mouse.move(from[0] + 12, from[1] + 4); await sleep(300); await p.mouse.move(to[0], to[1], { steps: 4 }); await sleep(150); return words(); };
  /** @param {number[]} from @param {number[]} to */
  const drag = async (from, to) => { const w = await pull(from, to); await p.mouse.up(); await sleep(1500); return w; };
  const spot = (/** @type {string} */ q) => sh(`const r = root.querySelector(a[0]).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]`, q);
  const undo = async () => { await p.keyboard.down("Meta"); await p.keyboard.press("z"); await p.keyboard.up("Meta"); await sleep(1300); };
  const top = async () => { await p.evaluate(() => scrollTo(0, 0)); await sleep(100); };

  // smooth: a picture of the part goes with the mouse, the parts beside the line stand aside, and all glide to the new place
  const lifted = () => p.evaluate(() => { const g = document.querySelector("[data-agui-lift]"), r = g?.getBoundingClientRect(); return r ? [r.left, r.top, r.right, r.bottom] : null; });
  const tops = (/** @type {string[]} */ ...ids) => p.evaluate((ids) => ids.map((i) => Math.round(document.querySelector("#app " + i)?.getBoundingClientRect().top ?? -1)), ids);
  {
    const before = await tops("#a", "#b", ".tile"), to = await at("#b", 0.5, 0.8), inPage = () => p.evaluate(() => document.getElementById("app")?.querySelectorAll("*").length), many = await inPage();
    await pull(await at("#a"), to); await sleep(500);
    const g = await lifted(), room = await tops("#a", "#b", ".tile");
    ok(g && to[0] > g[0] && to[0] < g[2] && to[1] > g[1] && to[1] < g[3] && await inPage() === many, "the part is seen under the mouse while it is dragged, and nothing is added to the page itself: " + JSON.stringify(g?.map(Math.round)));
    ok(room[1] === before[1] - 10 && room[2] === before[2] + 10, `the parts beside the line make room: ${before} -> ${room}`);
    const [x, y] = await at("#b", 0.5, 0.99); await p.mouse.move(x, y + 6); await sleep(250); ok(/below div/.test(String(await words())), "in the room that was made the place stays the same: " + await words());
    await p.evaluate(() => { const w = /** @type {any} */ (window); w.seen = []; w.lands = []; const f = () => { const g = document.querySelector("[data-agui-lift]"), l = (g || document.querySelector("#app #a"))?.getBoundingClientRect(); w.lands.push([g ? 1 : 0, l?.left ?? 0, l?.top ?? 0]); const e = document.querySelector("#app #b"); w.seen.push(e ? Math.round(e.getBoundingClientRect().top) : -1); if (w.seen.length < 120) requestAnimationFrame(f); }; f(); });
    await p.mouse.up(); await sleep(2300);
    const seen = /** @type {number[]} */ (await p.evaluate(() => /** @type {any} */ (window).seen)), end = seen[seen.length - 1], steps = new Set(seen.filter((v) => v > end + 1 && v < room[1] - 1)).size;
    ok(end === before[0] && steps >= 4, `let go: the others glide to their new places: ${[...new Set(seen)].join(" ")}`);
    const lands = /** @type {number[][]} */ (await p.evaluate(() => /** @type {any} */ (window).lands)), n1 = lands.findLastIndex((v) => v[0] === 1), [g1, l1] = [lands[n1], lands[n1 + 1]];
    ok(n1 > 0 && Math.abs(g1[1] - l1[1]) < 12 && Math.abs(g1[2] - l1[2]) < 25, `it lands from where the picture was, a wide part too: ${[g1, l1].map((v) => v.map(Math.round))}`);
    ok(!(await lifted()) && await p.evaluate(() => document.getAnimations().every((a) => a.playState !== "running")) && parts() === start.replace("a b", "b a"), "and the picture is gone");
    await undo(); ok(fs.readFileSync(file, "utf8") === text, "undone");
    // let go of nothing: it goes back, and all is as it was
    await pull(await at("#a"), await at("#b", 0.5, 0.8)); await p.keyboard.press("Escape"); await sleep(900); await p.mouse.up(); await sleep(300);
    ok(!(await lifted()) && String(await tops("#a", "#b", ".tile")) === String(before) && await p.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector("#a"))).opacity) === "1", "Esc: the part goes back, everything is where it was");
    // the mouse moves a lot over the same place: the work for one frame stays small
    await pull(await at("#a"), await at("#b", 0.5, 0.8)); await sleep(500);
    await p.evaluate(() => { const w = /** @type {any} */ (window), real = w.requestAnimationFrame.bind(w); w.asked = 0; w.frames = 0; w.realFrame = real; w.requestAnimationFrame = (/** @type {any} */ f) => { w.asked++; return real(f); }; const f = () => { w.frames++; if (w.requestAnimationFrame !== real) real(f); }; real(f); });
    const over = await at("#b", 0.5, 0.8); for (let i = 0; i < 60; i++) await p.mouse.move(over[0] + i % 7, over[1] + i % 3);
    const [asked, frames] = await p.evaluate(() => { const w = /** @type {any} */ (window); w.requestAnimationFrame = w.realFrame; return [w.asked, w.frames]; });
    ok(asked < 6 * frames + 20, `the mouse moves a lot: the work for one frame stays small: ${asked} in ${frames} frames`);
    await p.keyboard.press("Escape"); await p.mouse.up(); await sleep(700);
    // in a grid (a component whose wrapper has no box of its own) they glide too
    const cards = JSON.parse(text); cards.root.children[0].children = [{ kind: "component", name: "Grid", props: {}, children: ["G1", "G2", "G3"].map((title) => ({ kind: "component", name: "Card", props: { title } })) }];
    fs.writeFileSync(file, JSON.stringify(cards, null, 2)); await sleep(1500);
    const title = (/** @type {string} */ t) => p.evaluate((t) => { const e = [...document.querySelectorAll("#page *")].find((x) => !x.children.length && x.textContent === t), r = /** @type {Element} */ (e).getBoundingClientRect(); return [r.left, r.top]; }, t);
    const g0 = await title("G1"), g2 = await title("G2"); await p.mouse.click(g0[0] + 3, g0[1] + 30); await sleep(900);
    await p.evaluate(() => { const w = /** @type {any} */ (window); w.way = []; let n = 0; const f = () => { const e = [...document.querySelectorAll("#page *")].find((x) => !x.children.length && x.textContent === "G1"), r = e?.getBoundingClientRect(); if (r) w.way.push(Math.round(r.left) + "," + Math.round(r.top)); if (++n < 150) requestAnimationFrame(f); }; f(); });
    await sh(`root.querySelector('.win [data-act="down"]')?.click()`); await sleep(2700);
    const way = new Set(/** @type {string[]} */ (await p.evaluate(() => /** @type {any} */ (window).way))), g1b = await title("G1");
    ok(Math.abs(g1b[0] - g2[0]) + Math.abs(g1b[1] - g2[1]) < 2 && way.size >= 6, `Down on a card of a grid: it glides to the next place: ${way.size} steps, ${await name()}`);
    // parts that look the same, one of them copied: none comes from the place of another one
    const twins = JSON.parse(text), page = twins.root.children[0], one = () => ({ kind: "element", tag: "div", props: { class: "twin", style: "height: 60px; background: #ccc" }, children: [{ kind: "element", tag: "p", children: [{ kind: "text", value: "Buy" }] }] });
    page.children = [one(), one(), one(), one(), one()]; fs.writeFileSync(file, JSON.stringify(twins, null, 2)); await sleep(1500);
    const [px, py] = await at(".twin:last-child p", 0.02); await p.mouse.click(px, py); await sleep(900);
    await p.evaluate(() => { const w = /** @type {any} */ (window); w.far = 0; let n = 0; const f = () => { for (const t of document.getElementById("app")?.querySelectorAll(".twin p") || []) { const a = t.getBoundingClientRect().top - /** @type {Element} */ (t.parentElement).getBoundingClientRect().top; w.far = Math.max(w.far, Math.abs(a)); } if (++n < 150) requestAnimationFrame(f); }; f(); });
    await sh(`root.querySelector('.win [data-act="copy"]')?.click()`); await sleep(2700);
    const far = Number(await p.evaluate(() => /** @type {any} */ (window).far)), copies = await p.evaluate(() => document.getElementById("app")?.querySelectorAll(".twin p").length);
    ok(copies === 6 && far < 60, `a part of the last of five that look the same is copied: nothing flies in from another one: ${copies}, ${Math.round(far)} px`);
    // the text of the first of them is deleted, and back with undo: nothing comes from the card beside it
    page.props.style = "width: 700px; display: flex; gap: 20px"; page.children = [one(), one(), one(), one()].map((x) => ({ ...x, props: { ...x.props, style: x.props.style + "; width: 150px" } }));
    fs.writeFileSync(file, JSON.stringify(twins, null, 2)); await sleep(1500);
    const [qx, qy] = await at(".twin p", 0.1); await p.mouse.click(qx, qy); await sleep(900); await p.keyboard.press("Delete"); await sleep(1800);
    const less = await p.evaluate(() => document.querySelectorAll("#app .twin p").length);
    await p.evaluate(() => { const w = /** @type {any} */ (window); w.side = 0; let n = 0; const f = () => { document.querySelectorAll("#app .twin").forEach((t, i) => { const q = t.querySelector("p"); for (const e of q ? [t, q] : [t]) w.side = Math.max(w.side, Math.abs(e.getBoundingClientRect().left - /** @type {Element} */ (document.querySelector("#page")).getBoundingClientRect().left - 170 * i)); }); if (++n < 150) requestAnimationFrame(f); }; f(); });
    await undo(); await sleep(1500);
    const side = Number(await p.evaluate(() => /** @type {any} */ (window).side)), again = await p.evaluate(() => document.querySelectorAll("#app .twin p").length);
    ok(less === 3 && again === 4 && side < 5, `undo of a delete in the first of four that look the same: nothing comes from the one beside it: ${less}, ${again}, ${Math.round(side)} px`);
    // the same cards in two places of the page: one is deleted, and back: none comes from the other place
    const deck = (/** @type {string} */ id, /** @type {string} */ style, /** @type {number} */ n) => ({ kind: "element", tag: "div", props: { id, style }, children: Array.from({ length: n }, one) });
    page.props.style = "width: 700px"; page.children = [deck("deck1", "display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 40px", 6), deck("deck2", "display: flex; flex-direction: column; gap: 20px", 4)];
    fs.writeFileSync(file, JSON.stringify(twins, null, 2)); await sleep(1500);
    for (const [sel, n] of /** @type {[string, number][]} */ ([["#deck1 .twin:nth-child(2)", 6], ["#deck2 .twin:nth-child(2)", 4]])) {
      const [cx, cy] = await at(sel, 0.95, 0.95); await p.mouse.click(cx, cy); await sleep(900); await p.keyboard.press("Delete"); await sleep(1800);
      const left = await p.evaluate(() => document.querySelectorAll("#app .twin").length);
      await p.evaluate(() => { const w = /** @type {any} */ (window); w.out = 0; let n = 0; const f = () => { for (const d of document.querySelectorAll("#deck1, #deck2")) { const q = d.getBoundingClientRect(); for (const t of d.querySelectorAll(".twin, .twin p")) { const r = t.getBoundingClientRect(); w.out = Math.max(w.out, q.left - r.left, r.right - q.right, q.top - r.top, r.bottom - q.bottom); } } if (++n < 150) requestAnimationFrame(f); }; f(); });
      await undo(); await sleep(1500); const out = Number(await p.evaluate(() => /** @type {any} */ (window).out)), back = await p.evaluate((q) => document.querySelectorAll(q).length, sel.split(" ")[0] + " .twin");
      ok(left === 9 && back === n && out < 20, `the same cards in two places, one of ${sel.split(" ")[0]} deleted and back: none comes from the other place: ${left}, ${back}, ${Math.round(out)} px`);
    }
    // in a dialog that is open (it opens again a moment after the page is there): the parts glide there too
    const dialog = JSON.parse(text); dialog.state = { open: { type: "boolean", initial: true } }; dialog.components = {};
    dialog.root.children[0].children = [block("a"), { kind: "component", name: "Modal", props: { open: { bind: "state.open" }, title: "Sure?" }, children: [block("m1", 60), block("m2", 60), block("m3", 60)] }];
    fs.writeFileSync(file, JSON.stringify(dialog, null, 2)); await p.waitForFunction(() => document.querySelector("#m3"), { timeout: 8000 }); await sleep(900);
    const mtop = (/** @type {string} */ q) => p.evaluate((q) => Math.round(document.querySelector(q + ":not([data-agui-lift] *)")?.getBoundingClientRect().top ?? -1), q);
    // (a message in a corner that stays is not the dialog)
    await p.evaluate(() => { const t = document.createElement("div"); t.innerHTML = '<p style="position: fixed; right: 8px; top: 8px">Saved</p>'; document.body.append(t); });
    const m1 = await mtop("#m1"), m2 = await mtop("#m2"); const said = await pull(await at("#m1"), await at("#m2", 0.5, 0.8)); await sleep(400);
    await p.evaluate(() => { const w = /** @type {any} */ (window); w.dlg = []; w.lost = []; w.apart = 0; let n = 0; const f = () => { const g = document.querySelector("[data-agui-lift]"), e = document.querySelector("#m2:not([data-agui-lift] *)"), a = document.querySelector("#m1:not([data-agui-lift] *)"); if (!g && e && a) { w.dlg.push(Math.round(e.getBoundingClientRect().top)); w.lost.push(Math.round(a.getBoundingClientRect().top)); const m3 = document.querySelector("#m3:not([data-agui-lift] *)"); if (m3 && w.dlg.length < 30) w.apart = Math.max(w.apart, Math.abs(m3.getBoundingClientRect().left + m3.getBoundingClientRect().width / 2 - e.getBoundingClientRect().left - e.getBoundingClientRect().width / 2)); } if (++n < 200) requestAnimationFrame(f); }; f(); });
    await p.mouse.up(); await sleep(3500);
    const [dlg, own] = /** @type {number[][]} */ (await p.evaluate(() => [/** @type {any} */ (window).dlg, /** @type {any} */ (window).lost]));
    ok(/Modal\(m2 m1 m3\)/.test(parts()) && dlg[dlg.length - 1] === m1 && new Set(dlg).size >= 4 && new Set(own).size >= 3 && await p.evaluate(() => /** @type {any} */ (window).apart) < 2 && !(await lifted()), `in an open dialog they glide too: ${said}: ${parts()}: ${m1} ${m2}: ${[...new Set(dlg)].join(" ")} / ${[...new Set(own)].join(" ")}`);
    fs.writeFileSync(file, text); await sleep(1500);
    // it is saved, but the page does not come back: the picture does not stay
    /** @type {string[]} */ const cut = []; await p.setRequestInterception(true);
    const stop = (/** @type {any} */ r) => { const u = new URL(r.url()); if (/\.(json|js|wasm)$|artifact/.test(u.pathname) && r.method() === "GET") { cut.push(u.pathname); void r.respond({ status: 500, contentType: "application/json", body: "{}" }); } else void r.continue(); };
    p.on("request", stop); await pull(await at("#a"), await at("#b", 0.5, 0.8)); await p.mouse.up();
    const t0 = Date.now(); while (parts() === start && Date.now() - t0 < 8000) await sleep(50);
    const t1 = Date.now(), held = !!(await lifted()); while (await lifted() && Date.now() - t1 < 15000) await sleep(100);
    const stayed = Date.now() - t1; p.off("request", stop); await p.setRequestInterception(false);
    ok(cut.length && held && stayed < 7000 && parts() !== start, `saved, and the page does not come back: the picture goes after ${stayed} ms (${[...new Set(cut)].join(" ")})`);
    fs.writeFileSync(file, text); await p.reload({ waitUntil: "load" }); await p.waitForFunction(() => document.querySelector("#z") && document.querySelector("agui-devtools")?.shadowRoot?.querySelector('.ic[title="Edit the page"]')); await sleep(500);
    if (!(await sh(`return !!root.querySelector(".win .ed, .win .tab, .win [data-tab]")`))) await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(700);
    fs.writeFileSync(file, text); await sleep(1500);
    // a part that is added comes in softly, and the ones below glide down
    const [ax, ay] = await at("#a"); await p.mouse.click(ax, ay); await sleep(900);
    await p.evaluate(() => { const w = /** @type {any} */ (window), app = /** @type {any} */ (document.getElementById("app")); w.soft = []; w.down = []; let n = 0; const f = () => { const e = document.querySelector("#app #b"), a = document.querySelector("#app #a")?.nextElementSibling; w.down.push(e ? Math.round(e.getBoundingClientRect().top) : -1); if (a && a !== e) w.soft.push(+getComputedStyle(a.id || getComputedStyle(a).display !== "contents" ? a : a.firstElementChild || a).opacity); if (++n < 150) requestAnimationFrame(f); }; f(); });
    await sh(`root.querySelector('.win [data-act="copy"]')?.click() ?? root.querySelector('.win [data-act="duplicate"]')?.click()`); await sleep(2700);
    const [soft, down] = /** @type {number[][]} */ (await p.evaluate(() => [/** @type {any} */ (window).soft, /** @type {any} */ (window).down])), low = down[down.length - 1];
    ok(low > before[1] + 50 && new Set(down.filter((v) => v > before[1] + 1 && v < low - 1)).size >= 4 && soft.some((v) => v < .9) && soft[soft.length - 1] === 1, `a part that is added comes in softly, and the ones below glide down: ${[...new Set(down)].join(" ")} / ${[...new Set(soft)].slice(0, 6).join(" ")}`);
    await undo(); ok(fs.readFileSync(file, "utf8") === text, "and undone");
    // with "reduce motion" nothing glides
    await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await pull(await at("#a"), await at("#b", 0.5, 0.8)); const still = await tops("#b"); await p.mouse.up(); await sleep(1500);
    ok(still[0] === before[1] && !(await lifted()) && parts() === start.replace("a b", "b a"), "with reduced motion the parts stay still, and it is moved all the same");
    await undo(); await p.emulateMediaFeatures([]);
  }
  let w = await drag(await at("#a"), await at("#b", 0.5, 0.8));
  ok(parts() === start.replace("a b", "b a") && /div: below div/.test(w), `dragged below the next part: ${w} / ${parts()}`);
  ok(await name() === "Group" && await p.evaluate(() => { const s = /** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot.querySelector(".sl").getBoundingClientRect(), r = /** @type {Element} */ (document.querySelector("#a")).getBoundingClientRect(); return Math.abs(s.top - r.top) < 4; }), "it is selected in its new place");
  await undo(); ok(fs.readFileSync(file, "utf8") === text, "undo: the file is as it was, to the letter");
  w = await drag(await at("#c"), await at("#a", 0.5, 0.2));
  ok(parts() === "c " + start.replace("(c)", ""), `out of a part, to the top of the page: ${w} / ${parts()}`);
  await undo();
  // beside: a row is made; taken out again, it goes
  w = await drag(await at("#a"), await at("#b", 0.96, 0.5));
  const [ra, rb] = [await at("#a"), await at("#b")];
  ok(parts() === start.replace("a b", "row(b a)") && /right of/.test(w) && ra[0] > rb[0] && Math.abs(ra[1] - rb[1]) < 4, `on the right side of a part: beside it, on the page too: ${w} / ${parts()}`);
  w = await drag(await at(".tile"), await at("#b", 0.1, 0.5));
  ok(/^row\(Tile b a\)/.test(parts()) && /Tile: left of/.test(w), `a third one into the row: ${w} / ${parts()}`);
  await undo();
  w = await drag(await at("#a"), await at("#holder", 0.5, 0.02));
  ok(parts() === start.replace("a b Tile", "b Tile a"), `out of the row again: the row is gone: ${w} / ${parts()}`);
  await undo(); await undo(); ok(fs.readFileSync(file, "utf8") === text, "and undone");
  // inside
  w = await drag(await at("#a"), await at("#c", 0.5, 0.8));
  ok(/holder\(c a\)/.test(parts()), `into a part, below the one in it: ${w} / ${parts()}`);
  await undo();
  // a part of a component moves the component
  w = await drag(await at(".tile strong"), await at("#a", 0.5, 0.2));
  ok(parts().startsWith("Tile a b") && await name() === "Tile", `a part of a component on the page: the component moves: ${w} / ${parts()}`);
  await undo();
  // what cannot be dragged says why
  w = await drag(await at("#list .tile"), await at("#a", 0.5, 0.2));
  ok(parts() === start && /one item of a list/.test(w) && /one item of a list/.test(await status()), "one item of a list stays, and says why: " + w);
  ok(/whole list is selected/.test(await status()), "the list around it is selected instead");
  w = await drag(/** @type {number[]} */ (await spot(".sl .grip")), await at("#a", 0.5, 0.2)); ok(parts().startsWith("list(each(Tile)) a b"), `and dragged by its handle: ${w} / ${parts()}`);
  await undo();
  // small parts: beside each other at their own size, a third one too
  w = await drag(await at("#s1"), await at("#s2", 0.92, 0.5)); const [s1, s2] = [await at("#s1"), await at("#s2")];
  ok(/small\(row\(s2 s1\) s3\)/.test(parts()) && s1[0] > s2[0] && s1[0] - s2[0] < 130 && Math.abs(s1[1] - s2[1]) < 6, `small parts beside each other: ${w} / ${parts()}`);
  w = await drag(await at("#s3"), await at("#s1", 0.92, 0.5)); const s3 = await at("#s3");
  ok(/small\(row\(s2 s1 s3\)\)/.test(parts()) && s3[0] > s1[0] && Math.abs(s3[1] - s2[1]) < 6, `and a third one: ${w} / ${parts()}`);
  await undo(); await undo();
  const nav = await p.evaluate(() => { const e = [...document.querySelectorAll("#app *")].find((x) => !x.contains(document.querySelector("#page")) && !x.closest("#page") && x.getBoundingClientRect().height > 10); const r = e?.getBoundingClientRect(); return r ? [r.left + 5, r.top + r.height / 2] : null; });
  w = nav ? await drag(nav, await at("#a", 0.5, 0.8)) : "no layout"; ok(nav && parts() === start && /layout that every page/.test(String(w)), "a part of the layout stays: " + w);
  // Esc, let go where it was, and a click that is only a click
  await pull(await at("#a"), await at("#b", 0.5, 0.8)); await p.keyboard.press("Escape"); const gone = await words(); await sleep(400); await p.mouse.up(); await sleep(900);
  ok(gone === "" && parts() === start && await sh(`return !!root.querySelector(".ed")`), "Esc while dragging changes nothing");
  const zero = await at("#c"); await p.mouse.click(zero[0], zero[1]); await sleep(900); const outline = () => sh(`const r = root.querySelector(".sl").getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join()`), chosen = await outline();
  await pull(await at("#a"), await at("#b", 0.5, 0.8)); await p.keyboard.press("Escape"); await sleep(400); await p.mouse.up(); await sleep(1200);
  const again = await outline(); ok(again === chosen, "and what was selected before is selected again: " + chosen + " / " + again);
  w = await drag(await at("#b"), await at("#a", 0.5, 0.8)); ok(parts() === start && /no line/.test(String(w)), "let go next to where it was: nothing changes");
  const [bx, by] = await at("#b"); await p.mouse.click(bx, by); await sleep(900); ok(parts() === start && await name() === "Group", "a click still selects");
  // the handle and the bin on the page itself
  w = await drag(/** @type {number[]} */ (await spot(".sl .grip")), await at("#a", 0.5, 0.2)); ok(parts().startsWith("b a"), `dragged by the handle on the page: ${w} / ${parts()}`);
  await undo(); await p.mouse.click(bx, by); await sleep(900);
  const bin = /** @type {number[]} */ (await spot(".sl .bin")); await p.mouse.click(bin[0], bin[1]); await sleep(1500);
  ok(parts() === start.replace("a b", "a") && /Undo brings the part back/.test(await status()), "the bin on the page removes the part: " + parts());
  await undo();
  // a tall part scrolled past the top of the window: its name and buttons stay in view
  await p.evaluate(() => scrollTo(0, /** @type {Element} */ (document.querySelector("#tall")).getBoundingClientRect().top + scrollY + 200)); await sleep(200);
  await p.mouse.click((await at("#tall"))[0], 400); await sleep(900);
  const high = /** @type {number[]} */ (await spot(".sl .bin")); ok(high[1] > 0 && high[1] < 60, "a tall part scrolled past the top: its buttons are in view: " + high); await top();
  // an outer part: the bin is not there for what cannot be removed on its own
  const [tx, ty] = await at("#list .tile"); await p.mouse.click(tx, ty); await sleep(900); ok(await sh(`return root.querySelector(".sl .bin").hidden`), "no bin on one item of a list");
  // far down: the page scrolls while the part is held at the bottom
  await pull(await at("#a"), [350, 815]);
  for (let i = 0; i < 60 && (await at("#z"))[1] > 700; i++) await sleep(100);
  // (away from the edge first: the page stops, and the place that is measured stays)
  await p.mouse.move(350, 450); await sleep(200);
  const z = await at("#z", 0.5, 0.8); await p.mouse.move(z[0], z[1]); await sleep(200); w = await words(); await p.mouse.up(); await sleep(1500);
  ok(parts().endsWith("tall z a"), `the page scrolls while dragging, to the very end: ${w} / ${parts()}`);
  await undo(); ok(fs.readFileSync(file, "utf8") === text, "undo: as it was");
  // the file changes while a part is held (a text editor, the AI): the places are old, so nothing moves
  await top(); await pull(await at("#a"), await at("#b", 0.5, 0.8)); fs.writeFileSync(file, text.replace("height: 900px", "height: 901px")); await p.mouse.up(); await sleep(1800);
  ok(parts() === start && /changed while you were dragging/.test(await status()), "the file changed while dragging: nothing is moved, and it says so: " + await status());
  fs.writeFileSync(file, text); await sleep(1500);
  // with Edit closed nothing can be dragged
  await top(); await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(300);
  await drag(await at("#a"), await at("#b", 0.5, 0.8)); ok(parts() === start && await words() === "", "with Edit closed the page is the page's own");
  ok(!errs.length, "no errors in the page" + (errs.length ? ": " + errs.join("; ") : ""));
} finally { await browser.close(); server.kill(); fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
