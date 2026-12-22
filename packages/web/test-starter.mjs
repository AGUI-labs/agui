// The project `agui init` makes: it compiles, `agui dev --once` writes the artifact, a bad edit comes back as an error with nothing written,
// in real Chrome the starter works (the hello screen, the button counts), and the dev page is dark (#0E0A0C) with the AGUI logo.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const agui = path.join(root, "target/release/agui"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-starter-")), proj = path.join(tmp, "app");
const run = (args, cwd = proj) => spawnSync(agui, args, { cwd, encoding: "utf8" });
let r = run(["init", proj], tmp);
ok(r.status === 0 && ["ui.json", "agui.json", "README.md", "registry/manifest.json"].every((f) => fs.existsSync(path.join(proj, f))), "init writes the project");
ok(run(["init", proj], tmp).status === 2 && fs.readFileSync(path.join(proj, "ui.json"), "utf8").includes("Hello AGUI"), "a second init refuses and changes nothing");
ok(run(["check", "ui.json"]).status === 0, "the starter document checks clean");
r = run(["dev", "--once"]);
ok(r.status === 0 && fs.existsSync(path.join(proj, "dist/ui.artifact.json")), "dev --once builds dist/ui.artifact.json");
const art = fs.readFileSync(path.join(proj, "dist/ui.artifact.json"), "utf8");
const good = fs.readFileSync(path.join(proj, "ui.json"), "utf8");
fs.writeFileSync(path.join(proj, "ui.json"), good.replace('"Button"', '"Buton"'));
fs.rmSync(path.join(proj, "dist"), { recursive: true });
r = run(["dev", "--once"]);
ok(r.status === 1 && /Buton/.test(r.stdout + r.stderr) && /Button/.test(r.stdout + r.stderr) && !fs.existsSync(path.join(proj, "dist/ui.artifact.json")), "a bad edit comes back as an error with a suggestion, nothing written");
fs.writeFileSync(path.join(proj, "ui.json"), good);
// watch mode: save the file, the artifact is rebuilt
const { spawn } = await import("node:child_process");
const w = spawn(agui, ["dev"], { cwd: proj, stdio: "ignore" });
await new Promise((x) => setTimeout(x, 1200));
fs.writeFileSync(path.join(proj, "ui.json"), good.replace("Hello AGUI", "Renamed by a save"));
await new Promise((x) => setTimeout(x, 1500));
w.kill();
ok(fs.readFileSync(path.join(proj, "dist/ui.artifact.json"), "utf8").includes("Renamed by a save"), "dev rebuilds when the document is saved");
fs.writeFileSync(path.join(proj, "ui.json"), good);
// Chrome
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><body><div id="a"></div><script type="module">
    import { mount, minimalUi } from "/index.mjs"; await mount(document.getElementById("a"), ${art}, minimalUi, {}); window.ready = true;</script>`);
  const p = path.join(here, req.url.split("?")[0]); if (!p.startsWith(here) || !fs.existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction("window.ready", { timeout: 20000 });
  const text = () => page.evaluate(() => document.getElementById("a").innerText);
  ok(/Hello AGUI/.test(await text()) && /Clicks: 0/.test(await text()), "the starter shows its first screen: Hello AGUI and the counter");
  await page.evaluate(() => [...document.querySelectorAll("#a button")].find((b) => /Click me/.test(b.textContent)).click());
  await page.evaluate(() => [...document.querySelectorAll("#a button")].find((b) => /Click me/.test(b.textContent)).click());
  await new Promise((x) => setTimeout(x, 200));
  const t = await text();
  ok(/Clicks: 2/.test(t), `the button counts (${t.replace(/\s+/g, " ").slice(0, 80)})`);
  ok(errs.length === 0, "no page errors " + errs.join("; "));
  // the page agui dev serves: dark, on #0E0A0C, with the logo loaded and the screen centred
  const port = 4600 + Math.floor(Math.random() * 300);
  const d = spawn(agui, ["dev", "--port", String(port)], { cwd: proj, stdio: "ignore" });
  try {
    await new Promise((x) => setTimeout(x, 1200));
    const dp = await browser.newPage(); await dp.setViewport({ width: 1200, height: 800 });
    await dp.goto(`http://localhost:${port}/`); await dp.waitForSelector("#app h1", { timeout: 15000 });
    await dp.waitForFunction(() => document.querySelector("#app img")?.complete, { timeout: 10000 });
    const look = await dp.evaluate(() => {
      const img = document.querySelector("#app img"), h = document.querySelector("#app h1"), r = h.getBoundingClientRect();
      return { theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, logo: img.naturalWidth, logoW: img.getBoundingClientRect().width, logoMid: Math.abs(img.getBoundingClientRect().left + img.getBoundingClientRect().width / 2 - innerWidth / 2), h1: h.textContent, mid: Math.abs(r.left + r.width / 2 - innerWidth / 2) };
    });
    ok(look.theme === "dark" && look.bg === "rgb(14, 10, 12)", `the dev page is dark on #0E0A0C (${look.theme}, ${look.bg})`);
    ok(look.logo > 0 && look.logoW > 40 && look.logoW < 140 && look.logoMid < 4, `the AGUI logo loads from /agui/logo.png, logo-sized and centred (${look.logoW}px, ${look.logoMid}px off)`);
    ok(look.h1 === "Hello AGUI" && look.mid < 4, `"Hello AGUI" is centred (${look.h1}, ${look.mid}px off)`);
  } finally { d.kill(); }
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
