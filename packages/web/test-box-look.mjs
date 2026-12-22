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
  box({ width: "quarter", padding: "md", rotate: -8, skewX: 4, background: "#d4ea8c" }, [txt("tilted")]),
  box({ padding: "md", border: "thin", borderStyle: "dashed", borderColor: "#333333", radius: "xl", radiusTopRight: "none" }, [txt("dashed")]),
  box({ height: "md", background: "#0f141b", shape: "vcutTop", shapeDepth: 30 }, [txt("vcut")]),
  box({ padding: "md", background: "#101010" }, [box({ textGradientFrom: "#ffffff", textGradientTo: "#555555", textSize: "6xl", weight: "bold" }, [txt("wordmark")])]),
  box({ padding: "md", shadow: "glow", shadowColor: "#22c55e", blur: 1, backdropBlur: 8, background: "#ffffff99" }, [txt("glowing")]),
  box({ height: "md", background: "#c5ef74", outline: [0, 0, 100, 0, 100, 55, 72, 70, 70, 100, 0, 100], outlineRound: 6 }, [txt("notched")]),
  box({ height: "md", photoColors: ["#1e7828", "#1e7828", "#d2dcf0", "#d2dcf0"], photoCols: 2 }, [txt("meshed")]),
  box({ height: "sm", background: "#0a1020", pattern: "streaks", patternColor: "#7aa7ff" }, [txt("streaks")]),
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
  const cs = (word, props) => page.evaluate((w, ps) => { const t = [...document.querySelectorAll("#a *")].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() === w)); const c = getComputedStyle(t); return ps.map((p) => c[p]); }, word, props);
  const [tr] = await cs("tilted", ["transform"]);
  const m = tr.match(/matrix\(([^)]+)\)/)?.[1].split(",").map(Number);
  ok(m && Math.abs(Math.atan2(m[1], m[0]) * 180 / Math.PI + 8) < 3, `rotate -8deg with a skew is a real transform (${tr})`);
  const [bs, tlr, trr] = await cs("dashed", ["borderTopStyle", "borderTopLeftRadius", "borderTopRightRadius"]);
  ok(bs === "dashed" && trr === "0px" && parseFloat(tlr) > 10, `dashed outline, one square corner (${bs}, ${tlr}, ${trr})`);
  const [cp] = await cs("vcut", ["clipPath"]);
  ok(/^polygon\(/.test(cp) && cp.split(",").length > 40, `the cut edge is a polygon clip (${cp.slice(0, 60)}...)`);
  const vcutBox = await page.evaluate(() => { const t = [...document.querySelectorAll("#a *")].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() === "vcut")); t.scrollIntoView({ block: "center" }); const r = t.getBoundingClientRect(); const x = r.left + r.width / 2; return [(document.elementFromPoint(x, r.top + r.height * 0.05) === t ? "hit" : "empty"), (() => { const e = document.elementFromPoint(x, r.top + r.height * 0.9); return e === t || (e ? e.tagName + ":" + (e.textContent || "").slice(0, 20) + ":" + Math.round(r.height) : "none"); })(), document.elementFromPoint(r.left + 5, r.top + r.height * 0.1) === t]; });
  ok(vcutBox[0] === "empty" && vcutBox[1] === true && vcutBox[2] === true, `inside the V cut nothing of the Box is hit, below and at the sides it is (${JSON.stringify(vcutBox)})`);
  const [cpn] = await cs("notched", ["clipPath"]);
  const hitN = await page.evaluate(() => { const t = [...document.querySelectorAll("#a *")].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() === "notched")); t.scrollIntoView({ block: "center" }); const r = t.getBoundingClientRect(); return [document.elementFromPoint(r.left + r.width * 0.9, r.top + r.height * 0.9) === t, document.elementFromPoint(r.left + r.width * 0.1, r.top + r.height * 0.9) === t]; });
  ok(/^polygon\(/.test(cpn) && cpn.split(",").length > 20 && hitN[0] === false && hitN[1] === true, `outline: the bitten out corner is empty, the rest is the Box (${JSON.stringify(hitN)})`);
  const [mbg] = await cs("meshed", ["backgroundImage"]);
  ok((mbg.match(/linear-gradient\(90deg/g) || []).length === 2 && /rgb\(30, 120, 40\)/.test(mbg) && /rgb\(210, 220, 240\)/.test(mbg), `photo colours draw bands (${mbg.slice(0, 80)})`);
  const [bc, fill] = await cs("wordmark", ["backgroundClip", "webkitTextFillColor"]);
  ok(bc === "text" && /rgba\(0, 0, 0, 0\)|transparent/.test(fill), `gradient letters (${bc}, ${fill})`);
  const [sh, fl, bf] = await cs("glowing", ["boxShadow", "filter", "backdropFilter"]);
  ok(/rgb\(34, 197, 94\)/.test(sh) && /blur\(1px\)/.test(fl) && /blur\(8px\)/.test(bf), `glow, blur and frosted glass (${sh}; ${fl}; ${bf})`);
  const [sbg, sbs] = await cs("streaks", ["backgroundImage", "backgroundSize"]);
  ok(/linear-gradient\(90deg/.test(sbg) && /56px/.test(sbs), "streaks pattern");
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
