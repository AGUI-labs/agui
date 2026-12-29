// node site/test-pages.mjs : every page of the docs site is a file with its own address, words and head, and links open pages in place.
// Reads site/dist as it is: run  node site/build.ts  first.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const fileOf = (a) => { const f = path.join(dist, decodeURIComponent(a)); return fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, "index.html") : f; };

// ---- the files ----
const map = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8"), site = /<loc>(https:\/\/[^/<]+)\/<\/loc>/.exec(map)?.[1] ?? "";
const pages = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(site.length));
const bad = [], titles = new Set();
for (const p of pages) {
  const s = fs.readFileSync(fileOf(p), "utf8"), title = /<title>([^<]+)<\/title>/.exec(s)?.[1];
  if ((s.match(/ class="page on[ "]/g) || []).length !== 1 || (s.match(/<h1[ >]/g) || []).length !== 1) bad.push(`${p}: not one page with one h1`);
  if (!title || titles.has(title)) bad.push(`${p}: title "${title}" is missing or used twice`); titles.add(title);
  if (!/<meta name="description" content="[^"]+">/.test(s)) bad.push(`${p}: no description`);
  if (!s.includes(`<link rel="canonical" href="${site}${p}">`)) bad.push(`${p}: canonical`);
  for (const [, h] of s.matchAll(/ (?:href|src)="([^"]*)"/g)) {
    if (/^(https?:|data:|mailto:)/.test(h)) continue;
    const [to, id] = h.split("#");
    if (id && !fs.readFileSync(fileOf(to || p), "utf8").includes(` id="${id}"`)) bad.push(`${p}: ${h} has no such heading`);
    if (!to && id) continue;
    if (!h.startsWith("/") || !fs.existsSync(fileOf(h.split(/[?#]/)[0]))) bad.push(`${p}: ${h} leads nowhere`);
  }
}
ok(pages.length > 100 && !bad.length, `${pages.length} pages: own title, description, canonical link and one h1, and every link and picture is there ${[...new Set(bad)].slice(0, 5).join("; ")}`);
const lost = fs.readFileSync(path.join(dist, "404.html"), "utf8");
const copies = fs.readFileSync(path.join(dist, "llms-full.txt"), "utf8");
ok(!copies.includes("](#/") && copies.includes(`](${site}/playground)`), "the Markdown copies for AI tools link to whole addresses");
ok(/noindex/.test(lost) && !/rel="canonical"/.test(lost) && fs.readFileSync(path.join(dist, "robots.txt"), "utf8").includes(`${site}/sitemap.xml`), "404.html is not for search engines, robots.txt names the sitemap");

// ---- in the browser ----
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const f = fileOf(req.url.split("?")[0]), found = f.startsWith(dist) && fs.existsSync(f), file = found ? f : path.join(dist, "404.html");
  res.writeHead(found ? 200 : 404, { "content-type": types[path.extname(file)] || "application/octet-stream" }).end(fs.readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}`;
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage(); await page.setViewport({ width: 1400, height: 1000 });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  const now = () => page.evaluate(() => ({ at: location.pathname + location.hash, h1: [...document.querySelectorAll("h1")].filter((x) => x.offsetParent).map((x) => x.textContent).join("|"), title: document.title, canon: document.querySelector("link[rel=canonical]")?.getAttribute("href") }));
  const at = (p) => page.waitForFunction((x) => location.pathname === x && document.querySelector(".page.on")?.dataset.page === (x.slice(1) || "overview"), { timeout: 5000 }, p).then(() => true, () => false);
  await page.goto(`${base}/#/tutorial-state`); ok(await at("/tutorial-state"), "an address of before, /#/tutorial-state, goes to /tutorial-state");
  for (const h of ["#//example.invalid/x", "#/\\example.invalid/x"]) { await page.goto("about:blank"); await page.goto(`${base}/${h}`).catch(() => {}); await new Promise((r) => setTimeout(r, 300)); if (!page.url().startsWith(base + "/")) ok(false, `${h} leaves the site: ${page.url()}`); }
  await page.goto(`${base}/introduction`); await page.evaluate(() => { location.hash = "#//example.invalid/x"; }); await new Promise((r) => setTimeout(r, 500));
  ok(page.url().startsWith(base + "/"), "an address after # never leads to another site");
  await page.goto(`${base}/introduction`); const intro = await now();
  await page.evaluate(() => { window.__same = true; });
  await page.click('.tnav a[data-top="components"]'); ok(await at("/components"), "a link in the bar opens its page");
  await page.click('.setcard[href="/components/native"]'); await at("/components/native");
  await page.type(".page.on [data-filter]", "button");
  const cards = await page.$$eval(".page.on .cat-wrap[data-q]", (n) => [n.length, n.filter((x) => x.offsetParent).length]);
  ok(cards[1] > 0 && cards[1] < cards[0], `the filter works on a page opened in place (${cards[1]} of ${cards[0]})`);
  await page.click('.page.on a[href="/components/native/button"]'); await at("/components/native/button");
  ok(await page.waitForSelector(".page.on iframe", { timeout: 10000 }).then(() => true, () => false), "a live example starts on a page opened in place");
  const btn = await now(); ok(btn.canon === `${site}/components/native/button` && /Button/.test(btn.h1) && !btn.h1.includes("|") && btn.title === "Button (Native component) | AGUI", `title and canonical follow (${JSON.stringify(btn)})`);
  await page.click('.tnav a[data-top="playground"]'); await page.waitForSelector("#pg-host textarea");
  await page.$eval("#pg-host textarea", (t) => { t.value = '{"mine":1}'; t.dispatchEvent(new Event("input")); });
  await page.click('.topbar a.brand'); ok(await at("/"), "the name in the bar opens the home page");
  ok(await page.$eval("body", (b) => b.classList.contains("home-on")) && !!(await page.$(".page.on #hero-demo")), "the home page has its own look when it is opened in place");
  await page.goBack(); await at("/playground");
  ok(await page.$eval("#pg-host textarea", (t) => t.value) === '{"mine":1}', "what was typed in the playground is still there");
  for (const p of ["/components/native/button", "/components/native", "/components", "/introduction"]) { await page.goBack(); if (!(await at(p))) ok(false, `Back to ${p}`); }
  ok(JSON.stringify(await now()) === JSON.stringify(intro) && await page.evaluate(() => window.__same === true), "Back returns to the first page, without a reload");
  await page.goForward(); ok(await at("/components"), "Forward works");
  await page.focus("#q"); await page.type("#q", "expressions"); await page.keyboard.press("Enter"); ok(await page.waitForFunction(() => /expressions/.test(location.pathname), { timeout: 5000 }).then(() => true, () => false), "Enter in the search opens the first page found");
  const top = () => page.evaluate(() => { const h = [...document.querySelectorAll(".page.on [id='the-cache']")][0]; return h ? Math.round(h.getBoundingClientRect().top) : null; });
  const near = (n) => n !== null && n > 0 && n < 400;
  await page.goto(`${base}/tutorial-api#the-cache`); await new Promise((r) => setTimeout(r, 500)); const direct = await top();
  await page.goto(`${base}/tutorial-api`); await page.click('.page.on a[href="#the-cache"]'); await new Promise((r) => setTimeout(r, 500));
  ok(near(direct) && near(await top()) && (await now()).at === "/tutorial-api#the-cache", `a heading has an address: opened directly it is at ${direct} px, from a link at ${await top()} px`);
  const r = await page.goto(`${base}/no-such-page`); ok(r.status() === 404 && /not found/i.test((await now()).h1), "an address that is no page says so");
  await page.click(".page.on a[href='/']"); ok(await at("/"), "and leads back to the home page");
  await page.setJavaScriptEnabled(false); await page.goto(`${base}/introduction`);
  ok((await page.$eval(".page.on", (x) => x.offsetHeight)) > 500, "without JavaScript the words of a page are on the screen");
  ok(!errs.length, `no page errors (${errs.slice(0, 2).join(" | ")})`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} FAILED` : "all ok"); process.exit(fails ? 1 : 0);
