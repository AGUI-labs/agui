// Tailwind built into agui, with no npm: a new project from the tailwind template, in Chrome. The classes the pages use get
// their CSS (/tailwind.css): breakpoints, hover, arbitrary values, dark: with the theme toggle; the components keep their
// own look (a page's `hidden` does not hide the Navbar's links); a class added while agui dev runs works after the save;
// agui build and agui start serve it; a word that is no class is still UI2016, and "tailwind": false turns it off.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import net from "node:net";
import { fileURLToPath } from "node:url"; import { spawn, spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), agui = path.join(root, "target/release/agui");
let fails = 0; const ok = (/** @type {unknown} */ c, /** @type {string} */ m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-tailwind-"));
ok(spawnSync(agui, ["init", "app", "--template", "tailwind", "--yes"], { cwd: tmp }).status === 0, "agui init --template tailwind");
const app = path.join(tmp, "app");
ok(!fs.existsSync(path.join(app, "package.json")) && !fs.existsSync(path.join(app, "src/app.css")), "no package.json, no npm");
const page = path.join(app, "src/pages/tw.json");
fs.appendFileSync(path.join(app, "src/styles.css"), "\n.tw-a { font-weight: 700; }\n");
/** @param {string} cls */
const write = (cls) => fs.writeFileSync(page, JSON.stringify({ specVersion: "1", root: { kind: "component", name: "Layout", children: [
  { kind: "element", tag: "div", props: { class: cls }, children: [{ kind: "text", value: "Tailwind, no npm" }] },
  { kind: "element", tag: "p", props: { class: "hidden" }, children: [{ kind: "text", value: "never shown" }] },
] } }, null, 2));
write("tw-a p-10 md:p-16 bg-sky-500 hover:bg-sky-700 w-[320px] text-black dark:text-white translate-x-2 rounded-3xl");
const test = spawnSync(agui, ["test"], { cwd: app, encoding: "utf8" });
ok(test.status === 0, "agui test passes with Tailwind classes no registry lists " + (test.status ? test.stdout + test.stderr : ""));
const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, () => { const p = /** @type {any} */ (s.address()).port; s.close(() => r(p)); }); });
const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));
const up = async (/** @type {number} */ port) => { for (let i = 0; i < 80; i++) { try { await fetch(`http://localhost:${port}/`); return; } catch { await sleep(100); } } };
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
/** @type {import("node:child_process").ChildProcess | null} */ let server = null;
try {
  const port = await freePort();
  server = spawn(agui, ["dev", "--port", String(port)], { cwd: app, stdio: "ignore" });
  await up(port);
  const p = await browser.newPage(); await p.setViewport({ width: 1300, height: 820 });
  /** @type {string[]} */ const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  // the template's home page: its cards are Tailwind classes
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector('#app main a[href="/todos"]'), { timeout: 15000 }); await sleep(500);
  const card = () => p.evaluate(() => { const e = /** @type {Element} */ (document.querySelector('#app main a[href="/todos"]')), s = getComputedStyle(e); return { r: s.borderRadius, pad: s.padding, bg: s.backgroundColor, cols: getComputedStyle(/** @type {Element} */ (e.closest(".grid"))).gridTemplateColumns.split(" ").length }; });
  // rounded-lg is one of the kit's classes: the kit's value (its theme) stays
  const rest = await card(); await p.hover('#app main a[href="/todos"]'); await sleep(400); const over = await card();
  ok(rest.r === "5px" && rest.pad === "20px" && rest.cols === 3 && over.bg !== rest.bg, "the home page's cards have their Tailwind look, three in a row, another colour on hover: " + JSON.stringify([rest, over]));
  await p.setViewport({ width: 390, height: 820 }); await sleep(300);
  ok((await card()).cols === 1, "one under the other on a phone"); await p.setViewport({ width: 1300, height: 820 });
  const box = () => p.evaluate(() => { const s = getComputedStyle(/** @type {Element} */ (document.querySelector(".tw-a"))); return { pad: s.padding, bg: s.backgroundColor, w: s.width, color: s.color, t: s.transform, r: s.borderRadius }; });
  await p.goto(`http://localhost:${port}/tw`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector(".tw-a"), { timeout: 15000 }); await sleep(500);
  let b = await box();
  ok(b.pad === "64px" && b.w === "320px" && b.r === "24px" && b.t === "matrix(1, 0, 0, 1, 8, 0)", "md:p-16, w-[320px], rounded-3xl, translate-x-2 on a laptop: " + JSON.stringify(b));
  ok(b.color === "rgb(255, 255, 255)", "dark:text-white in the dark theme");
  const links = await p.evaluate(() => [...document.querySelectorAll("#app nav a, #app header a")].filter((a) => /Todos|About/.test(a.textContent || "")).every((a) => /** @type {HTMLElement} */ (a).offsetWidth > 0));
  ok(links && await p.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector("p.hidden"))).display === "none"), "a page's hidden hides its own p, never the Navbar's links");
  const before = b.bg;
  await p.hover(".tw-a"); await sleep(300);
  ok((await box()).bg !== before, "hover:bg-sky-700 on hover");
  await p.setViewport({ width: 500, height: 820 }); await sleep(300);
  ok((await box()).pad === "40px", "p-10 on a phone");
  await p.setViewport({ width: 1300, height: 820 });
  await p.evaluate(() => localStorage.setItem("agui-theme", "light")); await p.reload({ waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector(".tw-a"), { timeout: 15000 }); await sleep(400);
  ok((await box()).color === "rgb(0, 0, 0)", "text-black in the light theme (dark: follows the toggle)");
  // a class no page used before, while agui dev runs
  write("tw-a p-10 md:p-16 bg-[#10b981] w-[320px] text-black dark:text-white translate-x-2 rounded-3xl");
  await sleep(2500);
  ok((await box()).bg === "rgb(16, 185, 129)", "a class added while agui dev runs works after the save: " + (await box()).bg);
  ok(errs.length === 0, "no page errors " + errs.join("; "));
  server.kill(); server = null;
  // build and start
  ok(spawnSync(agui, ["build"], { cwd: app }).status === 0, "agui build");
  const tw = fs.readFileSync(path.join(app, "dist/tailwind.css"), "utf8");
  ok(/md\\:p-16/.test(tw) && tw.includes("background-color: #10b981") && !/^\s*\.hidden \{/m.test(tw), "dist/tailwind.css has the page's classes, not the ones the kit has (hidden)");
  const sport = await freePort();
  server = spawn(agui, ["start", "--port", String(sport)], { cwd: app, stdio: "ignore" });
  await up(sport);
  const r = await fetch(`http://localhost:${sport}/tailwind.css`);
  ok(r.ok && /md\\:p-16/.test(await r.text()), "agui start serves /tailwind.css");
  server.kill(); server = null;
  // still checked: a word that is no class; and off with "tailwind": false
  write("tw-a bg-sky-5000");
  ok(/UI2016[^\n]*bg-sky-5000/.test(spawnSync(agui, ["test"], { cwd: app, encoding: "utf8" }).stdout), "bg-sky-5000 is still UI2016");
  write("tw-a md:p-16");
  const cfg = path.join(app, "agui.json"); fs.writeFileSync(cfg, JSON.stringify({ ...JSON.parse(fs.readFileSync(cfg, "utf8")), tailwind: false }, null, 2));
  ok(/UI2016[^\n]*md:p-16/.test(spawnSync(agui, ["test"], { cwd: app, encoding: "utf8" }).stdout), "\"tailwind\": false turns it off");
} finally { await browser.close(); server?.kill(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
