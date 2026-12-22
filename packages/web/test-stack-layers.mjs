// Stack as layers, in Chrome, with the solidUI kit and with the plain-DOM solidui implementation: the front child sits inside the back
// child's box (top right for align topRight, centred by default), the back child fills the Stack, and Column still lays out one under another.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), site = path.join(root, "site");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const layer = (align, id) => ({ kind: "component", name: "Stack", props: align ? { align } : {}, children: [
  { kind: "component", name: "Card", props: { title: "Back " + id }, children: [{ kind: "component", name: "Text", props: { text: "A panel with some room in it. A panel with some room in it. A panel with some room in it." } }] },
  { kind: "component", name: "Badge", props: { label: "Front" + id } }] });
// C: align from state (a button moves it), a front layer that a button hides; then a Stack per item inside an each
const dyn = { kind: "component", name: "Stack", props: { align: { bind: "state.corner" } }, children: [
  { kind: "component", name: "Card", props: { title: "Back C" }, children: [{ kind: "component", name: "Text", props: { text: "Room for the badge to move around in. Room for the badge to move around in." } }] },
  { kind: "component", name: "Badge", props: { label: "FrontC" }, visible: { bind: "state.show" } }] };
const perItem = { kind: "each", of: { bind: "state.plans" }, as: "plan", children: [{ kind: "component", name: "Stack", props: { align: "topLeft" }, children: [
  { kind: "component", name: "Card", props: { title: { bind: "plan.title" } }, children: [{ kind: "component", name: "Text", props: { text: "A plan with some words in it, enough to give the card height." } }] },
  { kind: "component", name: "Badge", props: { label: { bind: "plan.tag" } } }] }] };
const btn = (label, target, value) => ({ kind: "component", name: "Button", props: { label }, on: { press: [{ action: "state.set", target, value }] } });
const doc = { specVersion: "1",
  state: { corner: { type: "string", initial: "topRight" }, show: { type: "boolean", initial: true },
    plans: { type: "array", items: { fields: { title: "string", tag: "string" } }, initial: [{ title: "Plan P", tag: "TagP" }, { title: "Plan Q", tag: "TagQ" }] } },
  root: { kind: "component", name: "Column", children: [layer("topRight", "A"), layer(null, "B"),
  { kind: "component", name: "Column", children: [{ kind: "component", name: "Badge", props: { label: "Col1" } }, { kind: "component", name: "Badge", props: { label: "Col2" } }] },
  dyn, btn("Move", "corner", "bottomLeft"),
  { kind: "component", name: "Stack", props: { align: "bottomLeft" }, children: [
    { kind: "component", name: "Image", props: { src: "https://example.invalid/never-loads.jpg", alt: "Mountains", aspectRatio: "16/9" } },
    { kind: "component", name: "Button", props: { label: "OverImage" } }] }, btn("Hide", "show", false), { kind: "component", name: "Button", props: { label: "AddPlan" }, on: { press: [{ action: "list.append", target: "plans", value: { title: "Plan R", tag: "TagR" } }] } }, perItem] } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-stack-")), f = path.join(tmp, "d.json"); fs.writeFileSync(f, JSON.stringify(doc));
const r = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
ok(r.status === 0, "document compiles " + (r.status ? r.stdout + r.stderr : ""));
const art = fs.readFileSync(f + ".art", "utf8");
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css" };
const page = (kit) => kit === "solid"
  ? `<link rel="stylesheet" href="/kit/agui-kit.css"></head><body style="width:700px"><div id="a"></div><script type="module">import { mount } from "/index.mjs"; import { solidKit } from "/kit/agui-kit.js"; await mount(document.getElementById("a"), ${art}, solidKit, {}); window.ready = true;</script>`
  : `<link rel="stylesheet" href="/native.css"></head><body style="width:700px"><div id="a"></div><script type="module">import { mount, solidUi } from "/index.mjs"; await mount(document.getElementById("a"), ${art}, solidUi, {}); window.ready = true;</script>`;
const server = http.createServer((req, res) => {
  const u = req.url.split("?")[0];
  if (u === "/solid" || u === "/native") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><head><meta charset="utf-8">${page(u.slice(1))}`);
  const p = u.startsWith("/kit/") ? path.join(site, u) : u === "/native.css" ? path.join(site, "src/native.css") : path.join(here, u);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  for (const kit of ["solid", "native"]) {
    const pg = await browser.newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto(`http://localhost:${server.address().port}/${kit}`); await pg.waitForFunction("window.ready", { timeout: 30000 });
    const g = await pg.evaluate(() => {
      const box = (re) => { const el = [...document.querySelectorAll("#a *")].filter((e) => re.test(e.textContent) && e.children.length === 0)[0]; let n = el; return n; };
      const rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
      const stacks = [...document.querySelectorAll("#a .agui-layers, #a .layers")];
      return stacks.map((s) => ({ stack: rect(s), back: rect(s.children[0]), front: rect(s.children[1]) })).concat([{ c1: rect(box(/^Col1$/)), c2: rect(box(/^Col2$/)) }]);
    });
    const [a, b] = g, col = g[g.length - 1];
    const inside = (x, y) => x.l >= y.l - 1 && x.r <= y.r + 1 && x.t >= y.t - 1 && x.b <= y.b + 1;
    ok(g.length === 7, `${kit}: six Stacks drawn as layers (two fixed, one bound, one over an image, two from each)`);
    ok(a && inside(a.front, a.back) && Math.abs(a.back.l - a.stack.l) < 1 && Math.abs(a.back.r - a.stack.r) < 1, `${kit}: the front child is inside the back one, which fills the Stack`);
    ok(a && a.stack.r - a.front.r < 12 && a.front.t - a.stack.t < 12 && a.front.t - a.stack.t > 4, `${kit}: align topRight puts it in the top right corner`);
    ok(b && Math.abs((b.front.l + b.front.r) / 2 - (b.back.l + b.back.r) / 2) < 2 && Math.abs((b.front.t + b.front.b) / 2 - (b.back.t + b.back.b) / 2) < 2, `${kit}: no align: centred`);
    ok(col && col.c2.t >= col.c1.b - 1, `${kit}: Column still puts children one under another`);
    // the bound Stack (index 2), the each Stacks (3, 4)
    const geo = (i) => pg.evaluate((i) => { const s = [...document.querySelectorAll("#a .agui-layers, #a .layers")][i]; if (!s) return null; const r = (e) => e.getBoundingClientRect();
      const kids = [...s.children].filter((k) => r(k).height > 0 && k.textContent.trim()); return { s: r(s).toJSON(), n: kids.length, f: kids[1] ? r(kids[1]).toJSON() : null, text: s.textContent }; }, i);
    const press = async (label) => { await pg.evaluate((l) => [...document.querySelectorAll("#a button")].find((b) => b.textContent.trim() === l).click(), label); await new Promise((x) => setTimeout(x, 150)); };
    let c = await geo(2);
    ok(c && c.f && c.s.right - c.f.right < 12 && c.f.top - c.s.top < 12, `${kit}: bound align starts top right`);
    await press("Move"); c = await geo(2);
    ok(c && c.f && c.f.left - c.s.left < 12 && c.s.bottom - c.f.bottom < 12, `${kit}: after Move, state moves it to bottom left`);
    await press("Hide"); c = await geo(2);
    ok(c && !/FrontC/.test(c.text) && /Back C/.test(c.text) && c.n === 1, `${kit}: a hidden front layer goes, the back stays`);
    const p = await geo(4), q = await geo(5);
    ok(p && q && /Plan P/.test(p.text) && /TagP/.test(p.text) && /TagQ/.test(q.text) && p.f && p.f.left - p.s.left < 12 && p.f.top - p.s.top < 12, `${kit}: a Stack per item in each, badge top left of its own card`);
    await press("AddPlan"); const r3 = await geo(6);
    ok(r3 && /Plan R/.test(r3.text) && /TagR/.test(r3.text) && r3.f && r3.f.top - r3.s.top < 12, `${kit}: an added item gets its own layered card`);
    // an image keeps a raised overlay (its loading shimmer, z-10): the front layer must still be the thing under the pointer
    const hit = await pg.evaluate(() => { const b = [...document.querySelectorAll("#a button")].find((x) => x.textContent.trim() === "OverImage"); if (!b) return "no button"; b.scrollIntoView({ block: "center" });
      const r = b.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return b.contains(top) ? "button" : (top && top.outerHTML.slice(0, 120)); });
    ok(hit === "button", `${kit}: a button layered over an Image is on top (clickable), got ${hit}`);
    // and each layer is its own stacking context, so a raised piece inside the back layer (an image's loading shimmer, z-10, while
    // the picture loads) stays under the front: the back layer has z-index 0, the front ones 1
    const z = await pg.evaluate(() => [...document.querySelectorAll("#a .agui-layers, #a .layers")].slice(0, 1).flatMap((s) => [...s.children].map((k) => getComputedStyle(k).zIndex)));
    ok(z[0] === "0" && z[1] === "1", `${kit}: back layer z-index 0, front 1 (own stacking contexts), got ${z}`);
    ok(errs.length === 0, `${kit}: no page errors ` + errs.join("; "));
    if (process.env.SHOT) await pg.screenshot({ path: `${process.env.SHOT}-${kit}.png`, fullPage: true });
    await pg.close();
  }
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
