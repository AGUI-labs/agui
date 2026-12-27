// The look, in agui dev and Chrome: agui.json "theme" (solidUI's themes, Tailwind's brand and greys, corners, the mode a page opens in),
// the editor's Theme tab and its looks of one part (Design), and `class` / `style` on a component. Run: node packages/web/test-theme.mjs (needs target/release/agui).
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import net from "node:net";
import { fileURLToPath } from "node:url"; import { spawn, spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), agui = path.join(root, "target/release/agui");
let fails = 0; const ok = (/** @type {unknown} */ c, /** @type {string} */ m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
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
const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, () => { const p = /** @type {any} */ (s.address()).port; s.close(() => r(p)); }); });
const up = async (/** @type {number} */ port) => { for (let i = 0; i < 80; i++) { try { await fetch(`http://localhost:${port}/`); return; } catch { await sleep(100); } } };
const app = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "agui-theme-")), "site");
spawnSync(agui, ["init", app, "--template", "basic"], { encoding: "utf8" });
const page = path.join(app, "src/pages/look.json"), conf = path.join(app, "agui.json");
const C = (/** @type {string} */ name, /** @type {Record<string, unknown>} */ props, /** @type {any[]} */ children = []) => ({ kind: "component", name, props, ...(children.length ? { children } : {}) });
fs.writeFileSync(page, JSON.stringify({
  specVersion: "1", state: { n: { type: "number", initial: 0 } },
  root: C("Column", {}, [
    { ...C("Button", { label: "Plain", variant: "primary" }), on: { press: [{ action: "state.set", target: "n", value: 1 }] } },
    C("Button", { label: "Styled", variant: "primary", class: "rounded-full p-9 hover:bg-emerald-500", style: "background: #ff0055; border: 3px solid var(--agui-danger, #dc2626)", loading: { fn: "eq", args: [{ bind: "state.n" }, 1] } }),
    C("Card", { title: "A card", style: "background: rgb(1, 2, 3); padding: 40px" }, [C("Text", { text: "Inside" })]),
    C("Heading", { text: "Big", level: 2, style: "color: rgb(9, 8, 7)" }),
    C("Input", { label: "Name", class: "mt-8" }),
    C("Box", { background: "#ffffff", padding: "md" }, [C("Button", { label: "On white", variant: "primary" })]),
  ]),
}, null, 2));
const env = { ...process.env }; delete env.GEMINI_API_KEY; delete env.GOOGLE_API_KEY;
const check = spawnSync(agui, ["build"], { cwd: app, encoding: "utf8", env });
ok(check.status === 0, "class and style on components compile " + (check.status ? check.stdout + check.stderr : ""));
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
/** @type {import("node:child_process").ChildProcess[]} */ const kids = [];
try {
  const port = await freePort();
  kids.push(spawn(agui, ["dev", "--port", String(port)], { cwd: app, stdio: "ignore", env })); await up(port);
  const p = await browser.newPage(); await p.setViewport({ width: 1300, height: 900 });
  /** @type {string[]} */ const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const open = async () => { await p.goto(`http://localhost:${port}/look`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelectorAll("#app button").length >= 3 && document.querySelector("agui-devtools"), { timeout: 15000 }); await sleep(500); };
  const css = (/** @type {string} */ text, /** @type {string} */ prop, tag = "button") => p.evaluate((text, prop, tag) => { const e = [...document.querySelectorAll("#app " + tag)].find((x) => (x.textContent || "").includes(text)); return e ? getComputedStyle(e).getPropertyValue(prop) : "none"; }, text, prop, tag);
  const v = (/** @type {string} */ k) => p.evaluate((k) => getComputedStyle(document.documentElement).getPropertyValue(k).trim(), k);
  await open();
  const pill = parseFloat(await css("Styled", "border-top-left-radius")), plain = parseFloat(await css("Plain", "border-top-left-radius"));
  ok(await css("Styled", "background-color") === "rgb(255, 0, 85)" && await css("Styled", "border-top-width") === "3px", "style on a Button: background and border " + await css("Styled", "background-color"));
  ok(pill > 1000 && plain < 30 && await css("Styled", "padding-left") === "36px", `Tailwind classes on a Button win over its own, only on it: ${pill} / ${plain}`);
  ok(await css("Big", "color", "h2") === "rgb(9, 8, 7)", "style on a Heading");
  const card = await p.evaluate(() => { const e = [...document.querySelectorAll("#app *")].find((x) => getComputedStyle(x).backgroundColor === "rgb(1, 2, 3)"); return e ? [getComputedStyle(e).paddingTop, e.textContent] : []; });
  ok(card[0] === "40px" && /A card/.test(String(card[1])) && /Inside/.test(String(card[1])), "style on a Card: on the card itself, its children inside " + JSON.stringify(card));
  ok(await p.evaluate(() => !!document.querySelector("#app .mt-8 input")), "class on an Input: on the whole field");
  // the component draws itself again (loading): its class and style stay
  await p.evaluate(() => /** @type {any} */ ([...document.querySelectorAll("#app button")].find((x) => x.textContent === "Plain")).click()); await sleep(400);
  const st = await p.evaluate(() => { const e = document.querySelector("#app button.rounded-full"); return e && [getComputedStyle(e).backgroundColor, e.getAttribute("aria-busy"), e.hasAttribute("disabled")]; });
  ok(st && st[0] === "rgb(255, 0, 85)", "they stay when the component changes (loading): " + JSON.stringify(st));

  // ---- the editor's Theme tab ----
  /** @param {string} src @param {...unknown} a */
  const sh = (src, ...a) => p.evaluate((src, ...a) => new Function("root", "...a", src)(/** @type {any} */ (document.querySelector("agui-devtools")).shadowRoot, ...a), LIB + src, ...a);
  const set = async (/** @type {string} */ what) => { await sh(`root.querySelector('[data-theme-set="' + a[0] + '"]').click()`, what); await sleep(700); };
  const theme = () => JSON.parse(fs.readFileSync(conf, "utf8")).theme;
  const before = fs.readFileSync(conf, "utf8");
  await sh(`root.querySelector('.ic[title="Edit the page"]').click()`); await sleep(1200); await sh(`tab("theme")`); await sleep(200);
  ok(await sh(`return root.querySelectorAll('[data-theme-set^="preset:"]').length`) === 8, "solidUI's 8 themes are offered");
  await set("preset:ocean");
  ok(theme() === "ocean" && await v("--color-primary-600") === "#26959b", "ocean: in agui.json and on the page with no reload " + await v("--color-primary-600"));
  await set("brand:amber");
  const amber = await css("On white", "background-color"), label = await css("On white", "color");
  ok(theme().brand === "amber" && theme().preset === "ocean", "a Tailwind brand on top of it: " + JSON.stringify(theme()));
  ok(amber === await css("Plain", "background-color") && amber !== "rgb(38, 149, 155)", `every Button has it, on a white Box too: ${amber}, its label ${label}`);
  await set("gray:stone"); await set("corners:square");
  ok(await css("Plain", "border-top-left-radius") === "0px" && /oklch\(14/.test(await v("--color-bg-base")), "stone greys and square corners " + await v("--color-bg-base"));
  await set("mode:light");
  ok(await p.evaluate(() => document.documentElement.dataset.theme === "light" && !document.documentElement.classList.contains("dark")), "light at once");
  const want = [await v("--color-primary-600"), await v("--color-bg-base"), await p.evaluate(() => getComputedStyle(document.body).backgroundColor)];
  await open();
  ok(JSON.stringify([await v("--color-primary-600"), await v("--color-bg-base"), await p.evaluate(() => getComputedStyle(document.body).backgroundColor)]) === JSON.stringify(want) && await p.evaluate(() => document.documentElement.dataset.theme) === "light", "the same after a reload " + JSON.stringify(want));
  for (let i = 0; i < 5; i++) { await sh(`act("undo").click()`); await sleep(900); }
  ok(fs.readFileSync(conf, "utf8") === before && await v("--color-primary-600") === "#3f3f46" && await p.evaluate(() => document.documentElement.dataset.theme) === "dark", "undo takes the theme back, on the page too");

  // ---- the looks of one part, on the Design tab ----
  await (await p.evaluateHandle(() => [...document.querySelectorAll("#app button")].find((x) => x.textContent === "Plain"))).asElement()?.click(); await sleep(900); await sh(`tab("design")`);
  const pickStyle = async (/** @type {string} */ k, /** @type {string} */ v) => { await sh(`put(look(a[0]), a[1])`, k, v); await sleep(1800); };
  await pickStyle("border-radius", "9999px"); await pickStyle("background", "var(--agui-danger, #dc2626)"); await pickStyle("class", "uppercase tracking-widest");
  const props = JSON.parse(fs.readFileSync(page, "utf8")).root.children[0].props;
  ok(props.style === "border-radius: 9999px; background: var(--agui-danger, #dc2626)" && props.class === "uppercase tracking-widest", "the looks write style and class: " + JSON.stringify(props));
  ok(parseFloat(await css("Plain", "border-top-left-radius")) > 1000 && await css("Plain", "text-transform") === "uppercase", "and the Button shows them");
  await pickStyle("class", "no-such-class");
  ok(/refused|not in the registry/.test(await sh(`return root.querySelector(".win").textContent`)) && JSON.parse(fs.readFileSync(page, "utf8")).root.children[0].props.class === "uppercase tracking-widest", "a class that does not exist is refused");
  await pickStyle("border-radius", ""); await pickStyle("background", "");
  ok(JSON.parse(fs.readFileSync(page, "utf8")).root.children[0].props.style === undefined, "not set takes it away");

  // ---- the built site ----
  fs.writeFileSync(conf, JSON.stringify({ ...JSON.parse(before), theme: { preset: "rose", mode: "light", brand: "#123456" } }, null, 2));
  const b = spawnSync(agui, ["build"], { cwd: app, encoding: "utf8", env }), html = fs.readFileSync(path.join(app, "dist/index.html"), "utf8");
  ok(b.status === 0 && /data-theme="light" data-preset="rose">/.test(html) && html.includes("--color-primary-600:#123456"), "agui build writes the theme into every page");
  fs.writeFileSync(conf, JSON.stringify({ ...JSON.parse(before), theme: "sea" }, null, 2));
  const bad = spawnSync(agui, ["build"], { cwd: app, encoding: "utf8", env });
  ok(/ocean/.test(bad.stderr + bad.stdout) && /"theme"/.test(bad.stderr + bad.stdout), "a theme that does not exist is said in the terminal");
  ok(errs.length === 0, "no page errors " + JSON.stringify(errs));
} finally { await browser.close(); for (const k of kids) k.kill(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
