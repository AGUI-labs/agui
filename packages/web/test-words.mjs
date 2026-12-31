// The words agui build puts in a page's HTML (for search engines and readers with no script) against what solidUI's real components
// show in Chrome: for every example of the gallery, each word of the document that is seen on the screen is in the HTML (not the
// words a component adds by itself: "Page 1 of 3", "Copy", the names of its buttons).
// Then a built site: the words with JavaScript off, no jump with it on, and a 404 for an address that is no page.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), agui = path.join(root, "target/release/agui");
let fails = 0; const ok = (/** @type {unknown} */ c, /** @type {string} */ m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-words-")), app = path.join(tmp, "shop");
const run = (/** @type {string[]} */ args, /** @type {object} */ o = {}) => spawnSync(agui, args, { cwd: app, encoding: "utf8", ...o });
run(["init", app, "--yes"], { cwd: tmp });
fs.writeFileSync(path.join(app, "agui.json"), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(app, "agui.json"), "utf8")), url: "https://shop.example.com" }));
ok(run(["build"]).status === 0, "the site builds");
/** @type {{ name: string, artifact: any, code: string }[]} */ const items = JSON.parse(fs.readFileSync(path.join(root, "vendor/solidui/gallery.json"), "utf8")).items;
const port = 4700 + Math.floor(Math.random() * 200), server = spawn(agui, ["start", "--port", String(port)], { cwd: app, stdio: "ignore" }), at = `http://localhost:${port}`;
for (let i = 0; i < 60; i++) { try { await fetch(at); break; } catch { await new Promise((x) => setTimeout(x, 100)); } }
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const p = await browser.newPage(); await p.setViewport({ width: 1300, height: 900 });
  await p.goto(at); await p.waitForSelector("#app h1", { timeout: 20000 });
  const words = (/** @type {string} */ s) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const base = await p.evaluate(() => document.querySelector('script[type="module"]')?.textContent?.match(/from "(.*)mount\.mjs"/)?.[1]);
  // the texts of a document: what its props say
  const said_by = (/** @type {any} */ n, inProps = false) => typeof n === "string" ? (inProps && !n.startsWith("https:") ? n + " " : "") : n && typeof n === "object" ? Object.entries(n).map(([k, v]) => k === "placeholder" || k === "status" ? "" : said_by(v, inProps || k === "props")).join("") : "";
  const bad = [];
  for (const { name, artifact, code } of items) {
    if (!artifact) continue;
    const s = spawnSync(agui, ["ssr", "-"], { input: JSON.stringify(artifact), encoding: "utf8" });
    if (s.status) { bad.push(`${name}: ${s.stderr}`); continue; }
    const [seen, said] = await p.evaluate(async (art, html, base) => {
      const { mount } = await import(base + "mount.mjs"), { solidKit } = await import(base + "kit/agui-kit.js");
      const el = document.createElement("div"); document.body.replaceChildren(el);
      const a = await mount(el, art, solidKit, {}); await new Promise((x) => setTimeout(x, 350));
      const seen = document.body.innerText; a.dispose();
      return [seen, new DOMParser().parseFromString(html, "text/html").body.textContent + " " + [...new DOMParser().parseFromString(html.replace(/</g, " <"), "text/html").body.querySelectorAll("*")].map((e) => e.textContent).join(" ")];
    }, artifact, s.stdout, base);
    const have = new Set(words(said)), all = words(said).join(""), doc = new Set(words(said_by(JSON.parse(code).root)));
    const missing = [...new Set(words(seen))].filter((w) => !have.has(w) && !all.includes(w) && doc.has(w));
    if (missing.length) bad.push(`${name}: ${missing.join(" ")}`);
  }
  ok(!bad.length, `every word of the document on the screen is in the HTML, for ${items.length} components${bad.length ? "\n       " + bad.join("\n       ") : ""}`);
  // a built site with JavaScript off: the words and links of the page, nothing hidden
  const off = await browser.newPage(); await off.setJavaScriptEnabled(false);
  await off.goto(at + "/about");
  const plain = await off.evaluate(() => ({ h1: [...document.querySelectorAll("h1")].map((e) => e.textContent), text: document.body.innerText, links: [...document.querySelectorAll("nav a")].map((a) => a.getAttribute("href")) }));
  ok(plain.h1.join() === "About" && /How this site is made|src\/pages/.test(plain.text) && plain.links.includes("/todos"), `with JavaScript off /about says what it is and links to the other pages (${plain.h1}, ${plain.links})`);
  // with JavaScript on: the plain words are never on the screen, not even while the script loads slowly
  const on = await browser.newPage(); await on.setViewport({ width: 1300, height: 900 });
  await on.evaluateOnNewDocument(() => { const w = /** @type {any} */ (window); w.plain = 0; const look = () => { const a = document.getElementById("app"); if (a && a.querySelector("nav > p") && getComputedStyle(a).display !== "none") w.plain++; requestAnimationFrame(look); }; requestAnimationFrame(look); });
  await on.setRequestInterception(true); on.on("request", (r) => { setTimeout(() => r.continue().catch(() => {}), /agui-kit\.js|wasm/.test(r.url()) ? 700 : 0); });
  await on.goto(at); await on.waitForSelector("#app button[data-variant]", { timeout: 20000 });
  const shown = await on.evaluate(() => ({ plain: /** @type {any} */ (window).plain, h1: document.querySelectorAll("h1").length, wait: document.documentElement.hasAttribute("data-wait") }));
  ok(shown.plain === 0 && shown.h1 === 1 && !shown.wait, `with JavaScript the real components come, the plain words are not seen before them (${JSON.stringify(shown)})`);
  // the script does not load: after five seconds the words are shown
  const broken = await browser.newPage(); await broken.setRequestInterception(true); broken.on("request", (r) => { void (/mount\.mjs/.test(r.url()) ? r.abort() : r.continue()); });
  await broken.goto(at + "/about"); const early = await broken.evaluate(() => getComputedStyle(/** @type {Element} */ (document.getElementById("app"))).display);
  await broken.waitForFunction(() => /About/.test(document.getElementById("app")?.innerText || ""), { timeout: 9000 }).catch(() => {});
  ok(early === "none" && /About/.test(await broken.evaluate(() => document.getElementById("app")?.innerText || "")), "when the script cannot load, the words are shown after five seconds");
  // an address that is no page: 404, out of the search results, and the page says so
  const res = await on.goto(at + "/nope"); await on.waitForFunction(() => /No page for/.test(document.body.innerText), { timeout: 20000 });
  ok(res?.status() === 404 && await on.evaluate(() => document.querySelector('meta[name="robots"]')?.getAttribute("content") === "noindex" && document.title === "AGUI app"), `an address that is no page answers ${res?.status()}`);
  // a link to a part of the page scrolls to it and keeps the page's state; so does the address opened directly
  {
    run(["init", path.join(tmp, "land"), "--template", "landing", "--yes"], { cwd: tmp }); spawnSync(agui, ["build"], { cwd: path.join(tmp, "land") });
    const port2 = port + 201, s2 = spawn(agui, ["start", "--port", String(port2)], { cwd: path.join(tmp, "land"), stdio: "ignore" }), u = `http://localhost:${port2}`;
    for (let i = 0; i < 60; i++) { try { await fetch(u); break; } catch { await new Promise((x) => setTimeout(x, 100)); } }
    try {
      const l = await browser.newPage(); await l.setViewport({ width: 1300, height: 700 });
      const top = () => l.evaluate(() => Math.round(document.querySelector("#pricing h2")?.getBoundingClientRect().top ?? 9999));
      const press = (/** @type {string} */ t) => l.evaluate((t) => /** @type {HTMLElement} */ ([...document.querySelectorAll("#app a")].find((a) => a.textContent?.trim() === t)).click(), t);
      const wait = (/** @type {number} */ ms) => new Promise((x) => setTimeout(x, ms));
      await l.goto(u + "/#pricing"); await l.waitForSelector("#pricing"); await wait(1300); const direct = await top();
      await l.goto(u + "/"); await l.waitForSelector("#pricing"); await wait(500); await l.evaluate(() => { /** @type {any} */ (document.getElementById("pricing")).kept = 1; });
      await press("Pricing"); await wait(1300); const clicked = await top(), kept = await l.evaluate(() => /** @type {any} */ (document.getElementById("pricing")).kept === 1);
      await l.goBack(); await wait(600); const back = await l.evaluate(() => scrollY);
      await press("About"); await l.waitForFunction(() => location.pathname === "/about" && !document.getElementById("pricing"), { timeout: 9000 }); await press("Pricing"); await l.waitForSelector("#pricing"); await wait(1300); const from = await top();
      ok([direct, clicked, from].every((y) => y >= 60 && y < 350) && kept && back === 0, `a link to a part of a page scrolls there, its title under the menu: opened ${direct}, clicked ${clicked} (state kept: ${kept}), back ${back}, from /about ${from}`);
    } finally { s2.kill(); }
  }
  const map = await (await fetch(at + "/sitemap.xml")).text(), robots = await (await fetch(at + "/robots.txt")).text();
  ok(["/", "/about", "/todos", "/users"].every((r) => map.includes(`<loc>https://shop.example.com${r}</loc>`)) && robots.includes("Sitemap: https://shop.example.com/sitemap.xml"), "sitemap.xml lists every page and robots.txt names it");
} finally { server.kill(); await browser.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
