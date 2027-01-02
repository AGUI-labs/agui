// The project `agui init` makes: a site with src/pages/ (layout.json, index.json /, todos.json /todos, users.json /users, about.json /about),
// src/styles.css and public/. Every page compiles with the
// layout, a bad edit or a link to a page that does not exist comes back as an error, `agui dev` rebuilds on save and picks up new pages,
// in real Chrome the dev page draws it with the real solidUI components (dark, logo, counter) and moves between pages without a reload
// (top-bar links, nav.go, back button, opening /about directly), `agui build` writes an index.html per route. Old ui.json projects still work.
import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const agui = path.join(root, "target/release/agui"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-starter-")), proj = path.join(tmp, "my-shop");
const run = (args, cwd = proj) => spawnSync(agui, args, { cwd, encoding: "utf8" });
let r = run(["init", proj], tmp);
const P = (f) => path.join(proj, f), read = (f) => fs.readFileSync(P(f), "utf8");
ok(r.status === 0 && ["src/pages/layout.json", "src/pages/index.json", "src/pages/todos.json", "src/pages/users.json", "src/pages/about.json", "src/components/page-header.json", "src/state/todos.json", "src/api/users.json", "src/styles.css", "public/logo.png", "agui.json", "README.md", "registry/manifest.json"].every((f) => fs.existsSync(P(f))) && !fs.existsSync(P("ui.json")) && !fs.existsSync(P("pages")), "init writes the site: src/pages/ (layout and four pages), src/styles.css, public/logo.png");
ok(["AGENTS.md", "CLAUDE.md", "GEMINI.md", ".claude/settings.json", ".mcp.json", ".cursor/mcp.json", ".gemini/settings.json", ".codex/config.toml", ".claude/skills/agui/SKILL.md", ".agents/skills/agui/LAYOUT.md", ".agents/skills/agui/IMAGES.md", ".agents/skills/agui/SEO.md"].every((f) => fs.existsSync(P(f)))
  && read(".agents/skills/agui/SKILL.md") === fs.readFileSync(path.join(root, "skills/agui/SKILL.md"), "utf8")
  && read(".agents/skills/agui/SEO.md") === fs.readFileSync(path.join(root, "skills/agui/SEO.md"), "utf8") && /`SEO\.md`/.test(read("AGENTS.md"))
  && /src\/pages\/about\.json` is `\/about`/.test(read("AGENTS.md")) && /src\/styles\.css/.test(read("AGENTS.md")) && /allowHosts/.test(read("AGENTS.md")) && /kind\\": \\"slot|"kind": "slot"/.test(read("AGENTS.md"))
  && JSON.parse(read(".claude/settings.json")).permissions.allow.includes("Bash(agui check:*)")
  && JSON.parse(read(".mcp.json")).mcpServers.agui.args[0] === "mcp", "init adds the AGUI skill (same as skills/agui), the notes for AI agents (pages, links, layout) and the MCP config");
ok(run(["init", proj], tmp).status === 2 && read("src/pages/index.json").includes("Hello AGUI"), "a second init refuses and changes nothing");
ok(["index", "about", "todos", "users"].every((n) => run(["check", `src/pages/${n}.json`]).status === 0), "each page checks clean with the layout added");
r = run(["test"]);
ok(r.status === 0 && /src\/pages\/users\.json \(\/users\) runs/.test(r.stdout) && /9 passed, 0 failed/.test(r.stderr), "agui test checks the layout and runs every page");
r = run(["dev", "--once"]);
ok(r.status === 0 && fs.existsSync(P("dist/pages/index.artifact.json")) && fs.existsSync(P("dist/pages/about.artifact.json")), "dev --once builds every page into dist/pages/");
const good = read("src/pages/index.json");
fs.writeFileSync(P("src/pages/index.json"), good.replace('"Button"', '"Buton"'));
fs.rmSync(P("dist"), { recursive: true });
r = run(["dev", "--once"]);
ok(r.status === 1 && /Buton/.test(r.stdout + r.stderr) && /Button/.test(r.stdout + r.stderr) && /\/root\/children\/0\/children\/3\/name/.test(r.stdout) && !fs.existsSync(P("dist/pages/index.artifact.json")), "a bad edit comes back as an error with a suggestion and its path, nothing written");
fs.writeFileSync(P("src/pages/index.json"), good);
const about = read("src/pages/about.json");
fs.writeFileSync(P("src/pages/about.json"), about.replace('"to": "/"', '"to": "/hom"'));
r = run(["check", "src/pages/about.json", "--json"]);
const rep = JSON.parse(r.stdout).diagnostics[0];
ok(r.status === 1 && rep.code === "UI4010" && rep.hint.didYouMean === "/" && rep.hint.allowed.includes("/about"), `a link to a page that does not exist is UI4010 with the pages that exist (${rep.code} ${rep.hint.didYouMean})`);
fs.writeFileSync(P("src/pages/about.json"), about);
// watch mode: save a page, it is rebuilt; add a page, it is built too
const { spawn } = await import("node:child_process");
const w = spawn(agui, ["dev", "--port", String(4600 + Math.floor(Math.random() * 300))], { cwd: proj, stdio: "ignore" });
await new Promise((x) => setTimeout(x, 1200));
fs.writeFileSync(P("src/pages/index.json"), good.replace("Hello AGUI", "Renamed by a save"));
fs.mkdirSync(P("src/pages/docs"));
fs.writeFileSync(P("src/pages/docs/start.json"), about.replace('"About"', '"Start here"'));
await new Promise((x) => setTimeout(x, 1500));
w.kill();
ok(read("dist/pages/index.artifact.json").includes("Renamed by a save") && fs.existsSync(P("dist/pages/docs/start.artifact.json")), "dev rebuilds a page when it is saved and builds a new page (src/pages/docs/start.json)");
fs.writeFileSync(P("src/pages/index.json"), good);
// build: an index.html per route, so a static host serves /about and /docs/start as they are
r = run(["build"]);
ok(r.status === 0 && ["dist/index.html", "dist/about/index.html", "dist/docs/start/index.html", "dist/routes.json", "dist/pages/docs/start.artifact.json"].every((f) => fs.existsSync(P(f)))
  && JSON.parse(read("dist/routes.json")).routes["/docs/start"] === "pages/docs/start.artifact.json" && JSON.parse(read("dist/routes.json")).sharedState.includes("todos"), "build writes an index.html per route, routes.json (routes and the global states) and every page");
// Chrome: the dev page draws the site with the real solidUI components, dark on #0E0A0C, and moves between pages without a reload
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const port = 4600 + Math.floor(Math.random() * 300);
const d = spawn(agui, ["dev", "--port", String(port)], { cwd: proj, stdio: "ignore" });
try {
  const dp = await browser.newPage(); const errs = []; dp.on("pageerror", (e) => errs.push(e.message)); await dp.setViewport({ width: 1200, height: 800 });
  for (let i = 0; i < 40; i++) { try { await dp.goto(`http://localhost:${port}/`); break; } catch { await new Promise((x) => setTimeout(x, 250)); } }
  await dp.waitForSelector("#app h1", { timeout: 20000 });
  await dp.waitForFunction(() => document.querySelector("#app img")?.complete, { timeout: 10000 });
  const text = () => dp.evaluate(() => document.getElementById("app").innerText);
  ok(/Hello AGUI/.test(await text()) && /Clicks: 0/.test(await text()) && /My Shop/.test(await text()) && /Made with AGUI/.test(await text()), "the home page shows inside the layout: top bar, Hello AGUI and the counter, footer");
  const solid = await dp.evaluate(() => ({ kit: !!document.querySelector('link[href$="/kit/agui-kit.css"]'), button: [...document.querySelectorAll("#app button")].find((b) => /Click me/.test(b.textContent))?.dataset.variant, font: getComputedStyle(document.querySelector("#app h1")).fontFamily }));
  ok(solid.kit && solid.button === "primary" && /system-ui/.test(solid.font) && !/allo/i.test(solid.font), `it is drawn with solidUI's components and CSS, in the computer's own font (${solid.button}, ${solid.font.slice(0, 30)})`);
  for (let k = 0; k < 2; k++) await dp.evaluate(() => [...document.querySelectorAll("#app button")].find((b) => /Click me/.test(b.textContent)).click());
  await new Promise((x) => setTimeout(x, 200));
  ok(/Clicks: 2/.test(await text()), "the button counts");
  const look = await dp.evaluate(() => {
    const img = document.querySelector("#app img"), h = document.querySelector("#app h1"), r = h.getBoundingClientRect(), ir = img.getBoundingClientRect();
    return { theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, logo: img.naturalWidth, logoW: ir.width, logoLeft: ir.left, h1: h.textContent, left: r.left, bar: document.querySelector("#app header a").getBoundingClientRect().left, foot: (() => { const g = document.createRange(); g.selectNodeContents(document.querySelector("#app footer")); return g.getBoundingClientRect().left; })(), column: innerWidth / 2 - 24 * 16 + 24, wide: document.getElementById("app").getBoundingClientRect().width };
  });
  ok(look.theme === "dark" && look.bg === "rgb(14, 10, 12)", `the dev page is dark on #0E0A0C (${look.theme}, ${look.bg})`);
  ok(look.logo > 0 && look.logoW > 40 && look.logoW < 140 && Math.abs(look.logoLeft - look.column) < 2, `the AGUI logo loads from /logo.png, logo-sized, at the left of the page's column (${look.logoW}px, at ${look.logoLeft} of ${look.column})`);
  ok(look.h1 === "Hello AGUI" && [look.left, look.bar, look.foot].every((x) => Math.abs(x - look.column) < 2), `the top bar, "Hello AGUI" and the footer start at the same line (${look.bar}, ${look.left}, ${look.foot} of ${look.column})`);
  ok(look.wide === 1200, `the site fills the window (${look.wide}px of 1200)`);
  // the footer sits at the bottom of the window on a short page; src/styles.css and the solidUI Tailwind classes style the page
  const extra = await dp.evaluate(() => { const f = document.querySelector("#app footer");
    const p = document.querySelector("#app .panel"), g = p.querySelector("h2"), t = document.querySelector("#app footer.flex.items-center");
    return { footBottom: Math.round(f.getBoundingClientRect().bottom), win: Math.max(innerHeight, document.documentElement.scrollHeight), line: getComputedStyle(p).borderTopWidth, display: getComputedStyle(p).display, size: getComputedStyle(g).fontSize, flex: getComputedStyle(t).display, firstCss: document.head.querySelector("link[rel=stylesheet]")?.getAttribute("href") ?? "" }; });
  ok(extra.footBottom === extra.win, `the footer is at the bottom of the page (${extra.footBottom} of ${extra.win})`);
  ok(extra.line === "1px" && extra.display === "grid" && extra.size === "16px" && extra.flex === "flex" && extra.firstCss.startsWith("/styles.css"), `src/styles.css (panel) and Tailwind classes (flex) style the page, the project's CSS first and stronger than the kit's (${extra.line}, ${extra.display}, ${extra.size}, ${extra.flex})`);
  // a phone: every page can be reached from the top bar, and nothing sticks out sideways
  await dp.setViewport({ width: 390, height: 844 }); await new Promise((x) => setTimeout(x, 300));
  const phone = await dp.evaluate(() => ({ links: [...document.querySelectorAll("#app header nav a")].filter((a) => { const r = a.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth; }).map((a) => a.textContent), wide: document.documentElement.scrollWidth }));
  ok(phone.links.join() === "Home,Todos,Users,About" && phone.wide <= 390, `on a phone the top bar shows every page (${phone.links}, ${phone.wide}px wide)`);
  await dp.setViewport({ width: 1200, height: 800 });
  // a top-bar link: no reload (a marker on window survives), the address changes, the About page shows
  await dp.evaluate(() => { window.__still = 1; });
  await dp.evaluate(() => [...document.querySelectorAll("#app a")].find((a) => a.textContent.trim() === "About").click());
  await dp.waitForFunction(() => /^About$/.test(document.querySelector("#app h1")?.textContent ?? ""), { timeout: 10000 });
  ok((await dp.title()) === "About | My Shop" && (await dp.evaluate(() => /How this site is made/.test(document.querySelector('meta[name="description"]')?.content || ""))), `the tab's title and the description follow the page (${await dp.title()})`);
  ok(new URL(dp.url()).pathname === "/about" && (await dp.evaluate(() => window.__still)) === 1 && /My Shop/.test(await text()), `the About link opens /about inside the same layout, without a reload (${new URL(dp.url()).pathname})`);
  // a link to the page that is shown: the page is not drawn again (its elements stay, nothing is fetched, no new step back); another ?query is drawn again
  const again = await dp.evaluate(async () => {
    const wait = (ms) => new Promise((x) => setTimeout(x, ms)), h1 = document.querySelector("#app h1"), steps = history.length;
    const link = (href) => { const a = document.createElement("a"); a.href = href; a.textContent = href; document.querySelector("#app main").append(a); a.click(); };
    performance.clearResourceTimings(); link("/about"); await wait(600);
    const same = [document.querySelector("#app h1") === h1, performance.getEntriesByType("resource").map((r) => r.name).filter((n) => /routes\.json|artifact/.test(n)).length, history.length - steps];
    link("/about?x=1"); await wait(1500);
    return [...same, document.querySelector("#app h1") !== h1, location.search];
  });
  ok(again.join() === "true,0,0,true,?x=1", `a link to the page that is shown keeps it as it is; another ?query draws it again (${again.join(", ")})`);
  await dp.evaluate(() => { history.replaceState(null, "", "/about"); });
  // while another page loads, or after it failed, a link to the page on the screen draws it again: the page, its title and the address agree
  const late = await dp.evaluate(async () => {
    const wait = (ms) => new Promise((x) => setTimeout(x, ms)), of = window.fetch, link = (href) => { const a = document.createElement("a"); a.href = href; document.querySelector("#app main").append(a); a.click(); };
    const got = () => [location.pathname, document.querySelector("#app h1")?.textContent, document.title].join("|");
    window.fetch = async (u, o) => { if (String(u).includes("users.artifact")) await wait(1200); return of(u, o); };
    link("/users"); await wait(300); link("/about"); await wait(2500);
    const slow = got();
    window.fetch = async (u, o) => (String(u).includes("users.artifact") ? new Response("", { status: 500 }) : of(u, o));
    link("/users"); await wait(800); link("/about"); await wait(1200);
    window.fetch = of;
    return [slow, got()];
  });
  ok(late.every((x) => x === "/about|About|About | My Shop"), `a link to the page on the screen while another loads, or after it failed, draws it with its own title (${late.join(", ")})`);
  const short = await dp.evaluate(() => { const f = document.querySelector("#app footer"); return [Math.round(f.getBoundingClientRect().bottom), innerHeight, document.documentElement.scrollHeight]; });
  ok(short[0] === short[1] && short[2] === short[1], `on a short page (/about) the footer is at the bottom of the window, no scroll (${short.join(", ")})`);
  // nav.go from a button goes back to /
  await dp.evaluate(() => [...document.querySelectorAll("#app button")].find((b) => /Back home/.test(b.textContent)).click());
  await dp.waitForFunction(() => /Hello AGUI/.test(document.querySelector("#app h1")?.textContent ?? ""), { timeout: 10000 });
  ok((await dp.title()) === "My Shop", `back home the title is the home page's (${await dp.title()})`);
  ok(new URL(dp.url()).pathname === "/" && (await dp.evaluate(() => window.__still)) === 1, "the Back home button (nav.go to /) opens / without a reload");
  // the browser's back button
  await dp.goBack();
  await dp.waitForFunction(() => /^About$/.test(document.querySelector("#app h1")?.textContent ?? ""), { timeout: 10000 });
  ok(new URL(dp.url()).pathname === "/about", "the back button goes back to /about");
  // opening an address directly (a page from a folder) and an address with no page
  await dp.goto(`http://localhost:${port}/docs/start`);
  await dp.waitForFunction(() => /Start here/.test(document.querySelector("#app h1")?.textContent ?? ""), { timeout: 10000 });
  ok(/My Shop/.test(await text()), "opening /docs/start directly shows src/pages/docs/start.json in the layout");
  await dp.goto(`http://localhost:${port}/nope`);
  await dp.waitForFunction(() => /No page for \/nope/.test(document.getElementById("app").innerText), { timeout: 10000 });
  ok(/\/about/.test(await text()), "an address with no page says so and lists the pages");
  ok((await dp.title()) === "AGUI app" && !(await dp.$('meta[name="description"]')), `and has no page's title (${await dp.title()})`);
  // state: add a todo
  await dp.goto(`http://localhost:${port}/todos`);
  await dp.waitForFunction(() => /Todos/.test(document.querySelector("#app h1")?.textContent ?? ""), { timeout: 10000 });
  await (await dp.$("#app input")).type("Ship it");
  await dp.evaluate(() => [...document.querySelectorAll("#app button")].find((b) => b.textContent.trim() === "Add").click());
  await dp.waitForFunction(() => /3 items/.test(document.getElementById("app").innerText), { timeout: 5000 }).catch(() => {});
  ok(/3 items/.test(await text()) && /Ship it/.test(await text()), "the Todos page adds a todo (state)");
  // global state (src/state/todos.json): the home page sees the new todo, and the list is still there on the way back
  await dp.evaluate(() => [...document.querySelectorAll("#app a")].find((a) => a.textContent.trim() === "Home").click());
  await dp.waitForFunction(() => /You have \d+ todos/.test(document.getElementById("app").innerText), { timeout: 10000 });
  const homeCount = /You have (\d+) todos/.exec(await text())?.[1];
  await dp.evaluate(() => [...document.querySelectorAll("#app a")].find((a) => a.textContent.trim() === "Todos").click());
  await dp.waitForFunction(() => /Todos/.test(document.querySelector("#app h1")?.textContent ?? ""), { timeout: 10000 });
  ok(homeCount === "3" && /Ship it/.test(await text()) && /3 items/.test(await text()), `global state is kept between pages: home shows ${homeCount} todos, the new todo is still on /todos`);
  // API calls: the Users page reads the list (GET) and sends a new user (POST); needs the network
  await dp.goto(`http://localhost:${port}/users`);
  const got = await dp.waitForFunction(() => document.querySelectorAll("#app table tbody tr").length >= 10, { timeout: 20000 }).then(() => true, () => false);
  if (got) {
    await (await dp.$("#app input")).type("Ada Lovelace");
    await dp.evaluate(() => [...document.querySelectorAll("#app button")].find((b) => b.textContent.trim() === "Add").click());
    const saved = await dp.waitForFunction(() => /Saved on the server with id \d+/.test(document.getElementById("app").innerText), { timeout: 20000 }).then(() => true, () => false);
    ok(saved && /Ada Lovelace/.test(await text()), "the Users page loads users (GET) and adds one (POST)");
  } else console.log("skip the Users page: jsonplaceholder.typicode.com did not answer (no network?)");
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { d.kill(); await browser.close(); }
// agui start with the site's address: canonical and og:url follow the page, and an address with no page has none
{
  const cfg = read("agui.json");
  fs.writeFileSync(P("agui.json"), JSON.stringify({ ...JSON.parse(cfg), url: "https://shop.example.com" }));
  ok(run(["build"]).status === 0, "the site builds with its address in agui.json");
  const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
  const port2 = 4900 + Math.floor(Math.random() * 40), srv = spawn(agui, ["start", "--port", String(port2)], { cwd: proj, stdio: "ignore" });
  try {
    const pg = await b.newPage();
    for (let i = 0; i < 40; i++) { try { await pg.goto(`http://localhost:${port2}/`); break; } catch { await new Promise((x) => setTimeout(x, 250)); } }
    const at = () => pg.evaluate(() => [...document.querySelectorAll('link[rel="canonical"], meta[property="og:url"]')].map((e) => e.getAttribute("href") ?? e.content).join(" "));
    const shows = (t) => pg.waitForFunction((x) => document.title === x, { timeout: 20000 }, t).catch(() => {});
    await pg.waitForSelector("#app h1", { timeout: 20000 });
    const seen = [await at()];
    await pg.evaluate(() => [...document.querySelectorAll("#app a")].find((a) => a.textContent.trim() === "About").click());
    await shows("About | My Shop"); seen.push(await at());
    await pg.evaluate(() => { history.pushState(null, "", "/nope"); dispatchEvent(new PopStateEvent("popstate")); });
    await shows("AGUI app"); seen.push(await at());
    await pg.goBack(); await shows("About | My Shop"); seen.push(await at());
    const u = "https://shop.example.com";
    ok(JSON.stringify(seen) === JSON.stringify([`${u}/ ${u}/`, `${u}/about ${u}/about`, "", `${u}/about ${u}/about`]), `the page's own address follows it (${JSON.stringify(seen)})`);
  } finally { srv.kill(); await b.close(); fs.writeFileSync(P("agui.json"), cfg); }
}
// a project from before pages/ (one ui.json) still checks, tests and builds as it did
const old = path.join(tmp, "old");
fs.mkdirSync(old);
fs.cpSync(P("registry"), path.join(old, "registry"), { recursive: true });
fs.writeFileSync(path.join(old, "agui.json"), JSON.stringify({ document: "ui.json", registry: "registry/manifest.json", out: "dist/ui.artifact.json" }));
fs.writeFileSync(path.join(old, "ui.json"), JSON.stringify({ specVersion: "1", root: { kind: "component", name: "Text", props: { text: "old" } } }));
ok(run(["test"], old).status === 0 && run(["build"], old).status === 0 && fs.existsSync(path.join(old, "dist/ui.artifact.json")) && fs.readFileSync(path.join(old, "dist/index.html"), "utf8").includes("./ui.artifact.json"), "an old one-document project (ui.json) still tests and builds");
// its title follows a save in agui dev, and public/ is served
{
  const one = (title) => fs.writeFileSync(path.join(old, "ui.json"), JSON.stringify({ specVersion: "1", meta: { title, description: `About ${title}`, image: "/share.png" }, root: { kind: "component", name: "Text", props: { text: title } } }));
  fs.mkdirSync(path.join(old, "public")); fs.copyFileSync(P("public/logo.png"), path.join(old, "public/share.png")); one("First");
  const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
  const port1 = 4950 + Math.floor(Math.random() * 40), dev = spawn(agui, ["dev", "--port", String(port1)], { cwd: old, stdio: "ignore" });
  try {
    const pg = await b.newPage();
    for (let i = 0; i < 40; i++) { try { await pg.goto(`http://localhost:${port1}/`); break; } catch { await new Promise((x) => setTimeout(x, 250)); } }
    await pg.waitForFunction(() => /First/.test(document.getElementById("app").innerText), { timeout: 20000 });
    const first = await pg.title(); one("Second");
    await pg.waitForFunction(() => document.title === "Second" && /Second/.test(document.getElementById("app").innerText), { timeout: 10000 }).catch(() => {});
    const now = await pg.evaluate(async () => [document.title, document.querySelector('meta[name="description"]')?.content, (await fetch("/share.png")).headers.get("content-type")]);
    ok(first === "First" && now.join() === "Second,About Second,image/png", `a one-document project: the title and description follow a save, public/ is served (${first}, ${now.join(", ")})`);
  } finally { dev.kill(); await b.close(); }
}
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
