// The project `agui init` makes: a site with pages/ (layout.json, index.json at /, about.json at /about). Every page compiles with the
// layout, a bad edit or a link to a page that does not exist comes back as an error, `agui dev` rebuilds on save and picks up new pages,
// in real Chrome the dev page draws it with the real solidUI components (dark, logo, counter) and moves between pages without a reload
// (top-bar links, nav.go, back button, opening /about directly), `agui build` writes an index.html per route. Old ui.json projects still work.
import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const agui = path.join(root, "target/release/agui"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-starter-")), proj = path.join(tmp, "app");
const run = (args, cwd = proj) => spawnSync(agui, args, { cwd, encoding: "utf8" });
let r = run(["init", proj], tmp);
const P = (f) => path.join(proj, f), read = (f) => fs.readFileSync(P(f), "utf8");
ok(r.status === 0 && ["pages/layout.json", "pages/index.json", "pages/about.json", "agui.json", "README.md", "registry/manifest.json"].every((f) => fs.existsSync(P(f))) && !fs.existsSync(P("ui.json")), "init writes the site: pages/layout.json, pages/index.json, pages/about.json");
ok(["AGENTS.md", "CLAUDE.md", "GEMINI.md", ".claude/settings.json", ".mcp.json", ".cursor/mcp.json", ".gemini/settings.json", ".claude/skills/agui/LAYOUT.md", ".claude/skills/agui/IMAGES.md"].every((f) => fs.existsSync(P(f)))
  && read(".claude/skills/agui/SKILL.md") === fs.readFileSync(path.join(root, "skills/agui/SKILL.md"), "utf8")
  && /pages\/about\.json` is `\/about`/.test(read("AGENTS.md")) && /kind\\": \\"slot|"kind": "slot"/.test(read("AGENTS.md"))
  && JSON.parse(read(".claude/settings.json")).permissions.allow.includes("Bash(agui check:*)")
  && JSON.parse(read(".mcp.json")).mcpServers.agui.args[0] === "mcp", "init adds the AGUI skill (same as skills/agui), the notes for AI agents (pages, links, layout) and the MCP config");
ok(run(["init", proj], tmp).status === 2 && read("pages/index.json").includes("Hello AGUI"), "a second init refuses and changes nothing");
ok(run(["check", "pages/index.json"]).status === 0 && run(["check", "pages/about.json"]).status === 0, "each page checks clean with the layout added");
r = run(["test"]);
ok(r.status === 0 && /pages\/about\.json \(\/about\) runs/.test(r.stdout) && /5 passed, 0 failed/.test(r.stderr), "agui test checks the layout and runs every page");
r = run(["dev", "--once"]);
ok(r.status === 0 && fs.existsSync(P("dist/pages/index.artifact.json")) && fs.existsSync(P("dist/pages/about.artifact.json")), "dev --once builds every page into dist/pages/");
const good = read("pages/index.json");
fs.writeFileSync(P("pages/index.json"), good.replace('"Button"', '"Buton"'));
fs.rmSync(P("dist"), { recursive: true });
r = run(["dev", "--once"]);
ok(r.status === 1 && /Buton/.test(r.stdout + r.stderr) && /Button/.test(r.stdout + r.stderr) && /\/root\/children\/0\/children\/3\/name/.test(r.stdout) && !fs.existsSync(P("dist/pages/index.artifact.json")), "a bad edit comes back as an error with a suggestion and its path, nothing written");
fs.writeFileSync(P("pages/index.json"), good);
const about = read("pages/about.json");
fs.writeFileSync(P("pages/about.json"), about.replace('"to": "/"', '"to": "/hom"'));
r = run(["check", "pages/about.json", "--json"]);
const rep = JSON.parse(r.stdout).diagnostics[0];
ok(r.status === 1 && rep.code === "UI4010" && rep.hint.didYouMean === "/" && rep.hint.allowed.includes("/about"), `a link to a page that does not exist is UI4010 with the pages that exist (${rep.code} ${rep.hint.didYouMean})`);
fs.writeFileSync(P("pages/about.json"), about);
// watch mode: save a page, it is rebuilt; add a page, it is built too
const { spawn } = await import("node:child_process");
const w = spawn(agui, ["dev", "--port", String(4600 + Math.floor(Math.random() * 300))], { cwd: proj, stdio: "ignore" });
await new Promise((x) => setTimeout(x, 1200));
fs.writeFileSync(P("pages/index.json"), good.replace("Hello AGUI", "Renamed by a save"));
fs.mkdirSync(P("pages/docs"));
fs.writeFileSync(P("pages/docs/start.json"), about.replace('"About"', '"Start here"'));
await new Promise((x) => setTimeout(x, 1500));
w.kill();
ok(read("dist/pages/index.artifact.json").includes("Renamed by a save") && fs.existsSync(P("dist/pages/docs/start.artifact.json")), "dev rebuilds a page when it is saved and builds a new page (pages/docs/start.json)");
fs.writeFileSync(P("pages/index.json"), good);
// build: an index.html per route, so a static host serves /about and /docs/start as they are
r = run(["build"]);
ok(r.status === 0 && ["dist/index.html", "dist/about/index.html", "dist/docs/start/index.html", "dist/routes.json", "dist/pages/docs/start.artifact.json"].every((f) => fs.existsSync(P(f)))
  && JSON.parse(read("dist/routes.json"))["/docs/start"] === "pages/docs/start.artifact.json", "build writes an index.html per route, routes.json and every page");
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
  ok(/Hello AGUI/.test(await text()) && /Clicks: 0/.test(await text()) && /My AGUI app/.test(await text()) && /Made with AGUI/.test(await text()), "the home page shows inside the layout: top bar, Hello AGUI and the counter, footer");
  const solid = await dp.evaluate(() => ({ kit: !!document.querySelector('link[href="/agui/kit/agui-kit.css"]'), button: [...document.querySelectorAll("#app button")].find((b) => /Click me/.test(b.textContent))?.dataset.variant, font: getComputedStyle(document.querySelector("#app h1")).fontFamily }));
  ok(solid.kit && solid.button === "primary" && /allo/i.test(solid.font), `it is drawn with solidUI's components, CSS and font (${solid.button}, ${solid.font.slice(0, 30)})`);
  for (let k = 0; k < 2; k++) await dp.evaluate(() => [...document.querySelectorAll("#app button")].find((b) => /Click me/.test(b.textContent)).click());
  await new Promise((x) => setTimeout(x, 200));
  ok(/Clicks: 2/.test(await text()), "the button counts");
  const look = await dp.evaluate(() => {
    const img = document.querySelector("#app img"), h = document.querySelector("#app h1"), r = h.getBoundingClientRect(), ir = img.getBoundingClientRect();
    return { theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, logo: img.naturalWidth, logoW: ir.width, logoMid: Math.abs(ir.left + ir.width / 2 - innerWidth / 2), h1: h.textContent, mid: Math.abs(r.left + r.width / 2 - innerWidth / 2), wide: document.getElementById("app").getBoundingClientRect().width };
  });
  ok(look.theme === "dark" && look.bg === "rgb(14, 10, 12)", `the dev page is dark on #0E0A0C (${look.theme}, ${look.bg})`);
  ok(look.logo > 0 && look.logoW > 40 && look.logoW < 140 && look.logoMid < 4, `the AGUI logo loads from /agui/logo.png, logo-sized and centred (${look.logoW}px, ${look.logoMid}px off)`);
  ok(look.h1 === "Hello AGUI" && look.mid < 4, `"Hello AGUI" is centred (${look.h1}, ${look.mid}px off)`);
  ok(look.wide === 1200, `the site fills the window (${look.wide}px of 1200)`);
  // a top-bar link: no reload (a marker on window survives), the address changes, the About page shows
  await dp.evaluate(() => { window.__still = 1; });
  await dp.evaluate(() => [...document.querySelectorAll("#app a")].find((a) => a.textContent.trim() === "About").click());
  await dp.waitForFunction(() => /^About$/.test(document.querySelector("#app h1")?.textContent ?? ""), { timeout: 10000 });
  ok(new URL(dp.url()).pathname === "/about" && (await dp.evaluate(() => window.__still)) === 1 && /My AGUI app/.test(await text()), `the About link opens /about inside the same layout, without a reload (${new URL(dp.url()).pathname})`);
  // nav.go from a button goes back to /
  await dp.evaluate(() => [...document.querySelectorAll("#app button")].find((b) => /Back home/.test(b.textContent)).click());
  await dp.waitForFunction(() => /Hello AGUI/.test(document.querySelector("#app h1")?.textContent ?? ""), { timeout: 10000 });
  ok(new URL(dp.url()).pathname === "/" && (await dp.evaluate(() => window.__still)) === 1, "the Back home button (nav.go to /) opens / without a reload");
  // the browser's back button
  await dp.goBack();
  await dp.waitForFunction(() => /^About$/.test(document.querySelector("#app h1")?.textContent ?? ""), { timeout: 10000 });
  ok(new URL(dp.url()).pathname === "/about", "the back button goes back to /about");
  // opening an address directly (a page from a folder) and an address with no page
  await dp.goto(`http://localhost:${port}/docs/start`);
  await dp.waitForFunction(() => /Start here/.test(document.querySelector("#app h1")?.textContent ?? ""), { timeout: 10000 });
  ok(/My AGUI app/.test(await text()), "opening /docs/start directly shows pages/docs/start.json in the layout");
  await dp.goto(`http://localhost:${port}/nope`);
  await dp.waitForFunction(() => /No page for \/nope/.test(document.getElementById("app").innerText), { timeout: 10000 });
  ok(/\/about/.test(await text()), "an address with no page says so and lists the pages");
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { d.kill(); await browser.close(); }
// a project from before pages/ (one ui.json) still checks, tests and builds as it did
const old = path.join(tmp, "old");
fs.mkdirSync(old);
fs.cpSync(P("registry"), path.join(old, "registry"), { recursive: true });
fs.writeFileSync(path.join(old, "agui.json"), JSON.stringify({ document: "ui.json", registry: "registry/manifest.json", out: "dist/ui.artifact.json" }));
fs.writeFileSync(path.join(old, "ui.json"), JSON.stringify({ specVersion: "1", root: { kind: "component", name: "Text", props: { text: "old" } } }));
ok(run(["test"], old).status === 0 && run(["build"], old).status === 0 && fs.existsSync(path.join(old, "dist/ui.artifact.json")) && fs.readFileSync(path.join(old, "dist/index.html"), "utf8").includes("./ui.artifact.json"), "an old one-document project (ui.json) still tests and builds");
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
