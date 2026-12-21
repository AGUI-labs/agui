// Box font, three-colour gradient and pattern, in real Chrome: the typeface really changes, the gradient has three stops,
// the hatch is drawn over the fill, and a Box nested in a serif Box inherits the serif.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-look-"));
const box = (props, children) => ({ kind: "component", name: "Box", props, children });
const txt = (value) => ({ kind: "text", value });
const doc = { specVersion: "1", root: box({ gap: "md" }, [
  box({ font: "serif" }, [txt("serif words")]),
  box({ font: "mono" }, [txt("mono words")]),
  box({ font: "serif" }, [box({ padding: "sm" }, [txt("Nested words")])]),
  box({ height: "sm", gradientFrom: "#111111", gradientVia: "#ec4899", gradientTo: "#f59e0b", gradientAngle: 90 }, [txt("three")]),
  box({ height: "sm", background: "#ffffff", pattern: "hatch", patternColor: "#999999" }, [txt("hatch")]),
]) };
const f = path.join(tmp, "look.json"); fs.writeFileSync(f, JSON.stringify(doc));
const r = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
ok(r.status === 0, "document compiles" + (r.status ? r.stdout + r.stderr : ""));
const art = fs.readFileSync(f + ".art", "utf8");
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><body style="margin:0"><div id="a" style="width:600px"></div><script type="module">
    import { mount, minimalUi } from "/index.mjs"; await mount(document.getElementById("a"), ${art}, minimalUi, {}); window.ready = true;</script>`);
  const p = path.join(here, req.url.split("?")[0]); if (!p.startsWith(here) || !fs.existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction("window.ready", { timeout: 20000 });
  const css = (word, prop) => page.evaluate((w, p) => { const t = [...document.querySelectorAll("#a *")].find((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() === w)); return t ? getComputedStyle(t)[p] : null; }, word, prop);
  ok(/serif|Georgia/i.test(await css("serif words", "fontFamily")) && !/ui-sans/.test(await css("serif words", "fontFamily").then((v) => v.split(",")[0])), `serif Box: ${await css("serif words", "fontFamily")}`);
  ok(/mono/i.test(await css("mono words", "fontFamily")), `mono Box: ${await css("mono words", "fontFamily")}`);
  const hf = await css("Nested words", "fontFamily");
  ok(/serif|Georgia/i.test(hf), `a Box nested inside a serif Box is serif too: ${hf}`);
  const bg = await page.evaluate(() => { const t = [...document.querySelectorAll("#a *")].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() === "three")); return getComputedStyle(t).backgroundImage; });
  ok((bg.match(/rgb\(/g) || []).length === 3 && /90deg/.test(bg), `gradient has three colour stops at 90deg: ${bg}`);
  const hatch = await page.evaluate(() => { const t = [...document.querySelectorAll("#a *")].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() === "hatch")); const c = getComputedStyle(t); return [c.backgroundImage, c.backgroundColor, c.backgroundSize]; });
  ok(/linear-gradient\(45deg/.test(hatch[0]) && /8px 8px/.test(hatch[2]) && hatch[1] === "rgb(255, 255, 255)", `hatch drawn over a white fill: ${hatch.join(" | ")}`);
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
