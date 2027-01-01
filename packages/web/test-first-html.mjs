// The page `agui build` writes is on the screen before its script has run, and the live page takes its place (crates/agui-cli/src/look.rs,
// takeOver in src/host.js). For every example of solidUI's gallery, in a site made here: each element of the page as it first shows
// against the live one (the same tag, place, size, colours and words), at the moment of the change and half a second later, and the
// picture of the page before and after it. What moves by itself (a spinner) stands still here.
//   node packages/web/test-first-html.mjs [<component>]   (needs target/release/agui and Chrome)
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), agui = path.join(root, "target/release/agui"), only = process.argv[2]?.toLowerCase();
let fails = 0; const ok = (/** @type {unknown} */ c, /** @type {string} */ m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-first-")), app = path.join(tmp, "all"), pages = path.join(app, "src/pages");
const run = (/** @type {string[]} */ args, cwd = app) => spawnSync(agui, args, { cwd, encoding: "utf8", env: { ...process.env, AGUI_DEBUG: "1" } });
run(["init", app, "--template", "base", "--yes"], tmp);
/** @type {{ name: string, code: string }[]} */ const items = JSON.parse(fs.readFileSync(path.join(root, "vendor/solidui/gallery.json"), "utf8")).items;
for (const { name, code } of items) fs.writeFileSync(path.join(pages, `g-${name.toLowerCase()}.json`), code.replaceAll("https://picsum.photos/", "/pic.png?"));
// two fields that look the same, in a bar that the live page draws outside its root
fs.writeFileSync(path.join(pages, "bar.json"), JSON.stringify({ specVersion: "1", meta: { registry: "solidui" }, root: { kind: "component", name: "BottomActionBar", children: ["Code", "Name"].map((label) => ({ kind: "component", name: "Input", props: { label } })) } }));
// the pictures of the examples from this site itself: the test is about the page, not about another server
fs.mkdirSync(path.join(app, "public"), { recursive: true }); fs.copyFileSync(path.join(root, "docs/assets/agui-logo.png"), path.join(app, "public/pic.png"));
// the pages the examples link to
let out = run(["build"]);
for (let i = 0; i < 40 && out.status; i++) {
  const to = [...(out.stdout + out.stderr).matchAll(/Link to '(\/[^']+)'/g)].map((m) => m[1]);
  if (!to.length) break;
  for (const l of to) { const f = path.join(pages, l + ".json"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, '{"specVersion":"1","meta":{"registry":"solidui"},"root":{"kind":"component","name":"Heading","props":{"text":"A page"}}}'); }
  out = run(["build"]);
}
ok(!out.status && !/words only/.test(out.stderr), `the site builds and every page is drawn${out.status ? "\n" + out.stderr : (out.stderr.match(/note: a page.*/g) || []).map((l) => "\n       " + l).join("")}`);
const port = 4950 + Math.floor(Math.random() * 40), server = spawn(agui, ["start", "--port", String(port)], { cwd: app, stdio: "ignore" }), at = `http://localhost:${port}`;
for (let i = 0; i < 60; i++) { try { await fetch(at); break; } catch { await new Promise((x) => setTimeout(x, 100)); } }
/** A site made from a template, while `f` looks at it. @param {string} template @param {(url: string) => Promise<void>} f */
async function site(template, f) {
  const dir = path.join(tmp, template);
  if (!fs.existsSync(dir)) { run(["init", dir, "--template", template, "--yes"], tmp); run(["build"], dir); }
  const port = 5100 + Math.floor(Math.random() * 200), s = spawn(agui, ["start", "--port", String(port)], { cwd: dir, stdio: "ignore" }), url = `http://localhost:${port}`;
  for (let i = 0; i < 60; i++) { try { await fetch(url); break; } catch { await new Promise((x) => setTimeout(x, 100)); } }
  try { await f(url); } finally { s.kill(); }
}
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });

/** In the page: every element that has a box, as a line of text. Installed before the page's own scripts. */
function install() {
  const w = /** @type {any} */ (window);
  w.lines = () => {
    const out = [];
    const walk = (/** @type {Element} */ e) => {
      const c = getComputedStyle(e);
      if (c.display === "none") return;
      if (c.display !== "contents") {
        const r = e.getBoundingClientRect(), text = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join("").trim();
        out.push([e.localName, [r.x + scrollX, r.y + scrollY, r.width, r.height].map((n) => Math.round(n)).join(" "), c.color, c.backgroundColor, c.opacity === "1" ? "" : "o" + Number(c.opacity).toFixed(1), c.visibility, c.transform === "none" ? "" : c.transform, text.slice(0, 40), /** @type {any} */ (e).value ?? ""].join("|"));
      }
      if (e.localName === "svg") out.push("  " + [...e.querySelectorAll("path")].map((x) => x.getAttribute("d")).join(" ")); else for (const k of e.children) walk(k);
    };
    for (const k of document.getElementById("app")?.children || []) walk(k);
    return out;
  };
  // nothing turns or blinks while it is looked at
  new MutationObserver((_, o) => { if (!document.head) return; o.disconnect(); const s = document.createElement("style"); s.textContent = "*,*::before,*::after{animation-play-state:paused!important;animation-delay:0s!important;caret-color:transparent!important}"; document.head.append(s); }).observe(document, { childList: true, subtree: true });
  w.moved = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) w.moved += /** @type {any} */ (e).value; }).observe({ type: "layout-shift", buffered: true });
  // the live page at the moment it is in place, before the next frame is drawn
  new MutationObserver((_, o) => { const a = document.getElementById("app"); if (w.first && a && !a.hasAttribute("data-first")) { o.disconnect(); w.live = w.lines(); } }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-first"] });
}
try {
  const bad = { change: /** @type {string[]} */ ([]), later: /** @type {string[]} */ ([]), picture: /** @type {string[]} */ ([]), errors: /** @type {string[]} */ ([]) };
  const eye = await browser.newPage();
  /** how many of the page's points differ between two pictures of it, and where */
  const points = (/** @type {string} */ a, /** @type {string} */ b) => eye.evaluate(async (a, b) => {
    const read = async (/** @type {string} */ s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), x = /** @type {any} */ (c.getContext("2d")); x.drawImage(i, 0, 0); return { w: i.width, d: x.getImageData(0, 0, i.width, i.height).data }; };
    const [p, q] = [await read(a), await read(b)]; let n = 0, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    for (let i = 0; i < p.d.length; i += 4) if (Math.abs(p.d[i] - q.d[i]) + Math.abs(p.d[i + 1] - q.d[i + 1]) + Math.abs(p.d[i + 2] - q.d[i + 2]) > 24) { n++; const x = (i / 4) % p.w, y = Math.floor(i / 4 / p.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return n ? `${n} points between ${x0},${y0} and ${x1},${y1}` : "";
  }, a, b);
  // a point more or less is how the text is cut into pieces
  const near = (/** @type {string} */ a, /** @type {string} */ b) => { const [x, y] = [a, b].map((l) => (l || "").split("|")); return x.every((v, i) => v === y[i] || (i === 1 && v.split(" ").every((n, k) => Math.abs(+n - +(y[1].split(" ")[k])) <= 1))) && x.length === y.length; };
  const diff = (/** @type {string[]} */ a, /** @type {string[]} */ b) => { const i = a.findIndex((x, i) => !near(x, b[i])); return a.length === b.length && i < 0 ? "" : `${a.length} / ${b.length} elements, the first other one: ${a[i < 0 ? b.length : i]}  ->  ${b[i < 0 ? a.length : i]}`; };
  /**
   * A page with its script held back: `go` lets it run and waits for the live page.
   * @param {string} url @param {{ width?: number, theme?: string }} [o]
   */
  const visit = async (url, o = {}) => {
    // a browser of its own for each page: a script from the cache could not be held back
    const own = await browser.createBrowserContext(), p = await own.newPage(); await p.setViewport({ width: o.width || 1200, height: 900 }); await p.evaluateOnNewDocument(install);
    if (o.theme) await p.evaluateOnNewDocument((t) => { try { localStorage.setItem("agui-theme", t); } catch {} }, o.theme);
    // dates and numbers are written the American way until the visitor's own browser writes them
    await (await p.createCDPSession()).send("Emulation.setLocaleOverride", { locale: "en-US" });
    /** @type {(() => void)[]} */ const held = []; let hold = true;
    /** @type {string[]} */ const errors = [];
    await p.setRequestInterception(true); await p.setCacheEnabled(true);
    p.on("request", (r) => { const go = () => void r.continue().catch(() => {}); if (hold && /mount\.mjs/.test(r.url())) held.push(go); else go(); });
    p.on("pageerror", (e) => errors.push(/** @type {any} */ (e).message));
    // (the page's script is held back, so the page does not finish loading until it goes on)
    const loading = p.goto(url, { waitUntil: "domcontentloaded" }).catch(() => {});
    while (!held.length) await new Promise((x) => setTimeout(x, 20));
    await p.waitForFunction(() => /** @type {any} */ (window).AguiEarly && [...document.styleSheets].length > 3, { timeout: 5000 }).catch(() => {});
    await new Promise((x) => setTimeout(x, 100));
    await p.evaluate(() => { const w = /** @type {any} */ (window); w.first = w.lines(); });
    const go = async () => { hold = false; for (const f of held) f(); await loading; await p.waitForFunction(() => /** @type {any} */ (window).live, { timeout: 15000 }).catch(() => errors.push("the live page did not come")); };
    return { p, go, errors, close: () => own.close() };
  };
  /** One page before and after. @param {string} name @param {string} url @param {{ width?: number, theme?: string }} [o] */
  const compare = async (name, url, o) => {
    const v = await visit(url, o), { p } = v;
    const first = await p.evaluate(() => /** @type {any} */ (window).first), before = await p.screenshot({ encoding: "base64" });
    await v.go();
    const live = (await p.evaluate(() => /** @type {any} */ (window).live)) || [];
    await new Promise((x) => setTimeout(x, 500));
    const after = await p.screenshot({ encoding: "base64" }), later = await p.evaluate(() => /** @type {any} */ (window).lines());
    const moved = await p.evaluate(() => /** @type {any} */ (window).moved); if (moved > 0.005) bad.later.push(`${name}: the page moved while it loaded (${moved.toFixed(3)})`);
    await v.close();
    bad.errors.push(...v.errors.map((e) => `${name}: ${e}`));
    if (only) console.log(first.join("\n"));
    if (!first.length) bad.change.push(`${name}: nothing on the screen`);
    const c = diff(first, live), l = diff(live, later);
    const d = await points(before, after); if (parseInt(d) > 200 && name !== "VideoPlayer") bad.picture.push(`${name}: ${d}`);
    if (process.env.SHOTS && d) { fs.writeFileSync(path.join(process.env.SHOTS, name.replace(/\W+/g, "_") + "-1.png"), before, "base64"); fs.writeFileSync(path.join(process.env.SHOTS, name.replace(/\W+/g, "_") + "-2.png"), after, "base64"); }
    // (the mark of the active tab is measured: before that the tab itself has its colour, and the picture is the same)
    if (c && name !== "Tabs") bad.change.push(`${name}: ${c}`);
    // (a film says how long it is once it has loaded, and this spinner is made of letters that a timer changes)
    if (l && !["VideoPlayer", "UnicodeSpinner"].includes(name)) bad.later.push(`${name}: ${l}`);
  };
  for (const { name } of items) if (!only || name.toLowerCase() === only) await compare(name, `${at}/g-${name.toLowerCase()}`);
  const report = (/** @type {string} */ what) => {
  const list = (/** @type {string[]} */ l) => l.map((x) => "\n       " + x).join("");
  ok(!bad.change.length, `the live page is the page that was on the screen, for ${what}${list(bad.change)}`);
  ok(!bad.later.length, `and nothing moves after it${list(bad.later)}`);
  ok(!bad.picture.length, `the picture of the page is the same before and after${list(bad.picture)}`);
  ok(!bad.errors.length, `no errors in the pages${list(bad.errors)}`);
  for (const k of Object.values(bad)) k.length = 0;
  };
  report(`${items.length} components`);
  if (!only) {
    {
      const c = await visit(at + "/g-carousel"), slide = () => c.p.evaluate(() => document.getElementById("app")?.innerHTML.replace(/id="[^"]*"/g, "")); await c.p.evaluate(() => { const b = [...document.querySelectorAll("#app button")].find((b) => /next/i.test(b.getAttribute("aria-label") || "")); b?.querySelector("svg")?.dispatchEvent(new MouseEvent("click", { bubbles: true })); }); await c.go(); await new Promise((x) => setTimeout(x, 700)); const early = await slide(); await c.close();
      const d = await visit(at + "/g-carousel"); await d.go(); const never = await d.p.evaluate(() => document.getElementById("app")?.innerHTML.replace(/id="[^"]*"/g, "")); await d.close();
      ok(c.errors.length === 0 && early !== never, `a press on the icon of a button before the script is a press on the button ${c.errors.join()}`);
      const e = await visit(at + "/g-texteditor"); await e.p.click("#app [contenteditable]"); await e.p.keyboard.type("Dear all"); await e.go(); await e.p.keyboard.type("!");
      const text = await e.p.evaluate(() => /** @type {any} */ (document.querySelector("#app [contenteditable]")).innerText.trim()); await e.close();
      const a = await visit(at + "/g-accordion"), open = () => a.p.evaluate(() => /** @type {any} */ ([...document.querySelectorAll("#app details")]).map((d) => d.open)); const was = await open(); await a.p.click("#app summary"); await a.go(); await new Promise((x) => setTimeout(x, 400)); const now = await open(); await a.close();
      ok(text === "Dear all!" && now[0] === !was[0], `an editor keeps what was typed in it (${text}), and an accordion stays as it was put (${was} -> ${now})`);
    }
    // the templates: every page, on a computer and a phone, dark and light
    let n = 0;
    for (const t of ["basic", "landing", "tailwind"]) await site(t, async (url) => {
      const { routes } = await (await fetch(url + "/routes.json")).json();
      // (/users is about to show the answer of an API)
      for (const r of Object.keys(routes).filter((r) => r !== "/users")) for (const o of [{}, { width: 390 }, { theme: "light" }]) { n++; await compare(`${t} ${r} ${JSON.stringify(o)}`, url + r, o); }
    });
    report(`${n} pages of the templates (computer, phone, light)`);
    await site("basic", async (url) => {
      // what a person does before the script has run is not lost
      let v = await visit(url + "/todos"), { p } = v;
      await p.click("#app input[placeholder]"); await p.keyboard.type("Milk"); await p.evaluate(() => /** @type {any} */ (document.querySelectorAll("#app input[type=checkbox]")[1]).click());
      await v.go(); await p.keyboard.type("!");
      const todo = () => p.evaluate(() => ({ text: /** @type {any} */ (document.querySelector("#app input[placeholder]")).value, boxes: [...document.querySelectorAll("#app input[type=checkbox]")].map((b) => /** @type {any} */ (b).checked), add: ![...document.querySelectorAll("#app button")].find((b) => b.textContent === "Add")?.hasAttribute("disabled"), rows: document.querySelectorAll("#app input[type=checkbox]").length }));
      const typed = await todo(); await p.evaluate(() => /** @type {any} */ ([...document.querySelectorAll("#app button")].find((b) => b.textContent === "Add")).click()); const added = await todo();
      ok(typed.text === "Milk!" && typed.boxes[1] && typed.add && added.rows === typed.rows + 1 && added.text === "", `typing goes on over the change, a ticked box stays ticked, and the state knows both (${JSON.stringify(typed)}, then ${added.rows} rows)`);
      await v.close();
      v = await visit(url + "/todos"); p = v.p; const long = "a long line that is typed before the page is live, letter by letter, ".repeat(2).trim();
      await p.click("#app input[placeholder]"); await p.keyboard.type(long); await v.go(); const all = await todo();
      ok(all.text === long && all.add, `a long text is there to its last letter (${all.text.length} of ${long.length})`); await v.close();
      v = await visit(url + "/"); p = v.p;
      const button = "#app button[data-variant]", words = () => p.evaluate(() => document.getElementById("app")?.innerText);
      const was = await words(); await p.click(button); await p.click(button); const same = (await words()) === was; await v.go(); await new Promise((x) => setTimeout(x, 200)); const now = await words(); await v.close();
      const w = await visit(url + "/"); await w.go(); await w.p.click(button); await w.p.click(button); await new Promise((x) => setTimeout(x, 200)); const late = await w.p.evaluate(() => document.getElementById("app")?.innerText); await w.close();
      ok(same && now !== was && now === late, `two presses before the script do what two presses after it do`);
      v = await visit(url + "/"); await Promise.all([v.p.waitForNavigation({ waitUntil: "commit" }).catch(() => {}), v.p.click('#app a[href="/about"]')]).catch(() => {}); await v.go(); await v.p.waitForFunction(() => /** @type {any} */ (window).live, { timeout: 9000 }).catch(() => {});
      ok(await v.p.evaluate(() => location.pathname === "/about" && document.querySelector("#app h1")?.textContent === "About"), "a link works before the script"); await v.close();
    });
    {
      const v = await visit(at + "/bar"), fields = () => v.p.evaluate(() => [...document.querySelectorAll("input")].filter((x) => x.getClientRects().length).map((x) => x.value));
      const [one, two] = await v.p.$$("input"); await one.click(); await v.p.keyboard.type("first"); await v.p.evaluate(() => { for (let i = 0; i < 250; i++) /** @type {any} */ (document.querySelectorAll("input")[1]).click(); });
      await v.p.keyboard.type(" and more"); await two.click(); await v.p.keyboard.type("Ann"); await v.go(); await v.p.keyboard.type("a"); const has = await fields(); await v.close();
      ok(has.join() === "first and more,Anna", `two fields alike in a bar outside the root keep their own text and the focus, also after 250 clicks (${has})`);
    }
    for (let n = 1; n <= 4; n++) {
      const v = await visit(at + "/g-switch"), on = () => v.p.evaluate(() => [/** @type {any} */ (document.querySelector("#app input")).checked, /You will get/.test(document.getElementById("app")?.innerText || "")]);
      for (let i = 0; i < n; i++) await v.p.click("#app label[for]"); await v.go(); await new Promise((x) => setTimeout(x, 100)); const then = await on(); await v.p.click("#app label[for]"); await new Promise((x) => setTimeout(x, 100)); const next = await on(); await v.close();
      ok(then.every((x) => x === (n % 2 === 0)) && next.every((x) => x === (n % 2 === 1)), `a Switch turned ${n} times before the script is as it was left, and so is its state (${then}, then ${next})`);
    }
    await site("landing", async (url) => {
      const v = await visit(url + "/"); await v.p.evaluate(() => scrollTo(0, 700)); await v.go(); const y = await v.p.evaluate(() => [scrollY, document.querySelectorAll("#app").length, document.getElementById("app")?.getAttribute("style")]); await v.close();
      ok(y[0] === 700 && y[1] === 1 && !y[2], `a page that was scrolled stays where it is (${y})`);
      const h = await visit(url + "/#pricing"), top = () => h.p.evaluate(() => Math.round(document.querySelector("#pricing h2")?.getBoundingClientRect().top ?? 9999)); await h.go(); await new Promise((x) => setTimeout(x, 1300)); const t = await top(); await h.close();
      ok(t >= 60 && t < 350, `an address with a part of the page opens there (${t})`);
      const b = await visit(url + "/#pricing"), at2 = () => b.p.evaluate(() => Math.round(document.querySelector("#pricing h2")?.getBoundingClientRect().top ?? 9999)); const soon = await at2(); await b.p.mouse.move(600, 500); await b.p.mouse.wheel({ deltaY: 300 }); await new Promise((x) => setTimeout(x, 300)); const mine = await b.p.evaluate(() => scrollY); await b.go(); await new Promise((x) => setTimeout(x, 1300)); const still = await b.p.evaluate(() => scrollY); await b.close();
      ok(soon >= 60 && soon < 350 && Math.abs(still - mine) < 2, `it is there before the script too (${soon}), and a person who scrolled on is not pulled back (${mine} -> ${still})`);
      // the script waits for the page's data, and the browser goes to the part by itself when the rest has loaded: with and without a person who scrolls first
      for (const wheel of [false, true]) {
        const own = await browser.createBrowserContext(), p = await own.newPage(); await p.setViewport({ width: 1200, height: 900 }); await p.setRequestInterception(true);
        p.on("request", (r) => void setTimeout(() => void r.continue().catch(() => {}), /\.json/.test(r.url()) ? 2500 : /mount\.mjs/.test(r.url()) ? 1500 : 0));
        await p.evaluateOnNewDocument(() => { const w = /** @type {any} */ (window); w.tops = []; const look = () => { const e = document.querySelector("#features h2"); if (e) w.tops.push(Math.round(e.getBoundingClientRect().top)); requestAnimationFrame(look); }; requestAnimationFrame(look); });
        const loading = p.goto(url + "/#features", { waitUntil: "load" }); await p.waitForSelector("#features h2"); await new Promise((x) => setTimeout(x, 700));
        if (wheel) { await p.mouse.move(600, 500); await p.mouse.wheel({ deltaY: -200 }); await new Promise((x) => setTimeout(x, 300)); }
        await p.evaluate(() => { const w = /** @type {any} */ (window); w.from = w.tops.length; w.mine = w.tops.at(-1); });
        await loading; await p.waitForFunction(() => !document.querySelector("[data-first]")); await new Promise((x) => setTimeout(x, 900));
        const r = await p.evaluate(() => { const w = /** @type {any} */ (window), t = w.tops.slice(w.from); return { mine: w.mine, low: Math.min(...t), high: Math.max(...t), pad: document.documentElement.style.scrollPaddingTop }; }); await own.close();
        ok(r.mine >= 60 && Math.abs(r.low - r.mine) < 3 && Math.abs(r.high - r.mine) < 3 && !r.pad, `a part under a sticky bar does not move while late data comes${wheel ? ", nor does a person who scrolled before that" : ""} (${JSON.stringify(r)})`);
      }
      const l = await visit(url + "/"), dark = () => l.p.evaluate(() => document.documentElement.dataset.theme); const theme = await dark(); await l.p.click('#app button[aria-label^="Switch to"]'); await l.go(); await new Promise((x) => setTimeout(x, 200)); const other = await dark(); await l.close();
      ok(theme !== other && l.errors.length === 0, `the theme button pressed on its icon before the script works (${theme} -> ${other})${l.errors.join()}`);
      // nothing but the page: no JavaScript, or a script that does not come
      const own = await browser.createBrowserContext(), off = await own.newPage(); await off.setJavaScriptEnabled(false); await off.goto(url);
      ok(await off.evaluate(() => document.body.innerText.length > 500 && document.querySelectorAll("h1").length >= 1 && getComputedStyle(/** @type {Element} */ (document.querySelector("h1"))).fontSize !== "32px"), "with JavaScript off the page has its words and its look");
      const cut = await own.newPage(); await cut.setRequestInterception(true); cut.on("request", (r) => void (/mount\.mjs/.test(r.url()) ? r.abort() : r.continue())); await cut.goto(url);
      ok(await cut.evaluate(() => { const h = document.querySelector("#app h1"); return !!h && h.getBoundingClientRect().height > 10; }), "a script that cannot load leaves the page on the screen"); await own.close();
    });
  }
} finally { await browser.close(); server.kill(); fs.rmSync(tmp, { recursive: true, force: true }); }
process.exit(fails ? 1 : 0);
