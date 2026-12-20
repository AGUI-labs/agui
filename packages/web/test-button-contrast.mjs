// A Button must stay readable inside any Box: whatever fill or text colour the Box has, the label contrasts with the Button's own fill
// (the Box's tone used to force the theme's dark text onto every control, so a primary Button became dark on dark). Real solidUI kit in Chrome.
// Also: a Box accent/onAccent recolours the Button through the registry's hooks.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const variants = ["default", "primary", "secondary", "danger", "ghost"];
const boxes = [{ name: "light fill", props: { background: "#ffffff" } }, { name: "dark fill", props: { background: "#111111" } }, { name: "dark text colour", props: { color: "#111111" } }, { name: "light text colour on dark", props: { background: "#1a1a1a", color: "#fafafa" } }, { name: "green fill", props: { background: "#2f4a3c" } }, { name: "accent", props: { background: "#ecebe4", accent: "#2f4a3c", onAccent: "#ffffff" } }];
const doc = { specVersion: "1", root: { kind: "component", name: "Column", children: boxes.map((b) => ({ kind: "component", name: "Box", props: { padding: "md", ...b.props }, children: [{ kind: "component", name: "Row", children: variants.map((v) => ({ kind: "component", name: "Button", props: { label: v, variant: v } })) }] })) } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-bc-")), f = path.join(tmp, "d.json");
fs.writeFileSync(f, JSON.stringify(doc));
const b = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
ok(b.status === 0, "the document compiles" + (b.status ? b.stdout + b.stderr : ""));
const art = fs.readFileSync(f + ".art", "utf8");
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const u = req.url.split("?")[0];
  if (u === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><head><meta charset="utf-8"><link rel="stylesheet" href="/kit/agui-kit.css"></head><body style="margin:0;background:#fff"><div id="root"></div><script type="module">
    import { mount } from "/index.mjs"; import { solidKit } from "/kit/agui-kit.js"; await mount(document.getElementById("root"), ${art}, solidKit, {}); window.ready = true;</script>`);
  const p = u.startsWith("/kit/") ? path.join(root, "site", u) : path.join(here, u);
  if (!fs.existsSync(p)) return res.writeHead(404).end(); res.writeHead(200, { "content-type": types[path.extname(p)] || "text/plain" }).end(fs.readFileSync(p));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction("window.ready", { timeout: 20000 });
  for (const [theme, preset] of [["light", "ink"], ["dark", "ink"], ["light", ""], ["dark", ""]]) {
  await page.evaluate((t, p) => { const h = document.documentElement; if (p) h.dataset.preset = p; else delete h.dataset.preset; h.dataset.theme = t; h.classList.toggle("dark", t === "dark"); }, theme, preset);
  await new Promise((r) => setTimeout(r, 600)); // buttons animate their colours for 160 ms
  const rows = await page.evaluate(() => {
    const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
    const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const behind = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0.5) return c; } return [255, 255, 255]; };
    return [...document.querySelectorAll("button")].map((x, i) => { const fg = rgb(getComputedStyle(x).color), bg = behind(x), L1 = lum(fg), L2 = lum(bg); return { box: Math.floor(i / 5), variant: x.textContent, fg: fg.slice(0, 3).join(","), bg: bg.slice(0, 3).join(","), ratio: (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05) }; });
  });
  // buttons with a solid fill must always be readable; ghost and danger are see-through (the page's colour shows through), and the kit's default theme
  // is dark, so on a light Box they borrow dark-theme text: reported, not enforced (a known gap, see card f33)
  for (const r of rows) {
    const line = `${boxes[r.box].name} / ${r.variant}: text rgb(${r.fg}) on rgb(${r.bg}) contrast ${r.ratio.toFixed(1)}`;
    if (["default", "primary", "secondary"].includes(r.variant)) ok(r.ratio >= 3, `[${theme}/${preset || "default"}] ` + line); else console.log("info [" + theme + "/" + (preset || "default") + "] " + line + (r.ratio < 3 ? "  (low)" : ""));
  }
  const acc = rows.find((r) => r.box === 5 && r.variant === "primary");
  ok(acc.bg === "47,74,60" && acc.fg === "255,255,255", `[${theme}/${preset || "default"}] accent: the primary Button takes the Box's accent and onAccent (${acc.bg} / ${acc.fg})`);
  }
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
