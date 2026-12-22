// The project `agui init` makes: it compiles, `agui dev --once` writes the artifact, a bad edit comes back as an error with nothing written,
// in real Chrome the dev page draws the starter with the real solidUI components (the hello screen, the button counts), dark (#0E0A0C) with the AGUI logo.
import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const agui = path.join(root, "target/release/agui"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-starter-")), proj = path.join(tmp, "app");
const run = (args, cwd = proj) => spawnSync(agui, args, { cwd, encoding: "utf8" });
let r = run(["init", proj], tmp);
ok(r.status === 0 && ["ui.json", "agui.json", "README.md", "registry/manifest.json"].every((f) => fs.existsSync(path.join(proj, f))), "init writes the project");
ok(["AGENTS.md", "CLAUDE.md", "GEMINI.md", ".claude/settings.json", ".mcp.json", ".cursor/mcp.json", ".gemini/settings.json", ".claude/skills/agui/LAYOUT.md", ".claude/skills/agui/IMAGES.md"].every((f) => fs.existsSync(path.join(proj, f)))
  && fs.readFileSync(path.join(proj, ".claude/skills/agui/SKILL.md"), "utf8") === fs.readFileSync(path.join(root, "skills/agui/SKILL.md"), "utf8")
  && JSON.parse(fs.readFileSync(path.join(proj, ".claude/settings.json"), "utf8")).permissions.allow.includes("Bash(agui check:*)")
  && JSON.parse(fs.readFileSync(path.join(proj, ".mcp.json"), "utf8")).mcpServers.agui.args[0] === "mcp", "init adds the AGUI skill (same as skills/agui), the notes for AI agents and the MCP config");
ok(run(["init", proj], tmp).status === 2 && fs.readFileSync(path.join(proj, "ui.json"), "utf8").includes("Hello AGUI"), "a second init refuses and changes nothing");
ok(run(["check", "ui.json"]).status === 0, "the starter document checks clean");
r = run(["dev", "--once"]);
ok(r.status === 0 && fs.existsSync(path.join(proj, "dist/ui.artifact.json")), "dev --once builds dist/ui.artifact.json");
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
// Chrome: the page agui dev serves draws the starter with the real solidUI components, dark on #0E0A0C, the logo loaded, all centred
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const port = 4600 + Math.floor(Math.random() * 300);
const d = spawn(agui, ["dev", "--port", String(port)], { cwd: proj, stdio: "ignore" });
try {
  const dp = await browser.newPage(); const errs = []; dp.on("pageerror", (e) => errs.push(e.message)); await dp.setViewport({ width: 1200, height: 800 });
  for (let i = 0; i < 40; i++) { try { await dp.goto(`http://localhost:${port}/`); break; } catch { await new Promise((x) => setTimeout(x, 250)); } }
  await dp.waitForSelector("#app h1", { timeout: 20000 });
  await dp.waitForFunction(() => document.querySelector("#app img")?.complete, { timeout: 10000 });
  const text = () => dp.evaluate(() => document.getElementById("app").innerText);
  ok(/Hello AGUI/.test(await text()) && /Clicks: 0/.test(await text()), "the starter shows its first screen: Hello AGUI and the counter");
  const solid = await dp.evaluate(() => ({ kit: !!document.querySelector('link[href="./agui/kit/agui-kit.css"]'), button: document.querySelector("#app button")?.dataset.variant, font: getComputedStyle(document.querySelector("#app h1")).fontFamily }));
  ok(solid.kit && solid.button === "primary" && /allo/i.test(solid.font), `it is drawn with solidUI's components, CSS and font (${solid.button}, ${solid.font.slice(0, 30)})`);
  for (let k = 0; k < 2; k++) await dp.evaluate(() => [...document.querySelectorAll("#app button")].find((b) => /Click me/.test(b.textContent)).click());
  await new Promise((x) => setTimeout(x, 200));
  ok(/Clicks: 2/.test(await text()), "the button counts");
  const look = await dp.evaluate(() => {
    const img = document.querySelector("#app img"), h = document.querySelector("#app h1"), r = h.getBoundingClientRect(), ir = img.getBoundingClientRect();
    return { theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, logo: img.naturalWidth, logoW: ir.width, logoMid: Math.abs(ir.left + ir.width / 2 - innerWidth / 2), h1: h.textContent, mid: Math.abs(r.left + r.width / 2 - innerWidth / 2) };
  });
  ok(look.theme === "dark" && look.bg === "rgb(14, 10, 12)", `the dev page is dark on #0E0A0C (${look.theme}, ${look.bg})`);
  ok(look.logo > 0 && look.logoW > 40 && look.logoW < 140 && look.logoMid < 4, `the AGUI logo loads from /agui/logo.png, logo-sized and centred (${look.logoW}px, ${look.logoMid}px off)`);
  ok(look.h1 === "Hello AGUI" && look.mid < 4, `"Hello AGUI" is centred (${look.h1}, ${look.mid}px off)`);
  ok(errs.length === 0, "no page errors " + errs.join("; "));
} finally { d.kill(); await browser.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
