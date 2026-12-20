// The landing components (Navbar, Hero) draw their own buttons: their labels must stay readable in any theme and preset, also inside a Box.
// (A Button must stay readable inside any Box: whatever fill or text colour the Box has, the label contrasts with the Button's own fill
// (the Box's tone used to force the theme's dark text onto every control, so a primary Button became dark on dark). Real solidUI kit in Chrome.
// Also: a Box accent/onAccent recolours the Button through the registry's hooks.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const doc = { specVersion: "1", root: { kind: "component", name: "Column", children: [
  { kind: "component", name: "Navbar", props: { brand: "Acme", links: [{ label: "Overview", href: "#a" }], actionLabel: "New Project" } },
  { kind: "component", name: "Hero", props: { title: "Hello", primaryLabel: "Get started", secondaryLabel: "Learn more" } },
  { kind: "component", name: "Box", props: { background: "#ffffff", padding: "md" }, children: [{ kind: "component", name: "Navbar", props: { brand: "Inside a light Box", links: [{ label: "A", href: "#a" }], actionLabel: "Inside Box" } }] },
  { kind: "component", name: "Box", props: { background: "#111111", padding: "md" }, children: [{ kind: "component", name: "Hero", props: { title: "Dark", primaryLabel: "Dark primary", secondaryLabel: "Dark secondary" } }] },
  { kind: "component", name: "PricingPlan", props: { name: "Pro", price: "$20", period: "/mo", description: "For teams", features: ["One", "Two"], ctaLabel: "Choose Pro", highlighted: true, badge: "Popular" } },
  { kind: "component", name: "PricingPlan", props: { name: "Free", price: "$0", features: ["One"], ctaLabel: "Choose Free" } },
  { kind: "component", name: "CallToAction", props: { title: "Ready?", text: "Join us", buttonLabel: "Join now", secondaryLabel: "Talk to sales" } },
  { kind: "component", name: "Section", props: { title: "Brand section", subtitle: "On the brand colour", tone: "brand" }, children: [{ kind: "component", name: "Button", props: { label: "In brand", variant: "primary" } }] },
  { kind: "component", name: "Box", props: { background: "#ffffff", padding: "md" }, children: [{ kind: "component", name: "PricingPlan", props: { name: "In Box", price: "$5", ctaLabel: "Choose in Box", highlighted: true, badge: "Box badge" } }, { kind: "component", name: "CallToAction", props: { title: "CTA in Box", buttonLabel: "Join in Box" } }] },
  { kind: "component", name: "Footer", props: { brand: "Acme", tagline: "Small tools", copyright: "2026 Acme", columns: [{ title: "Product", links: [{ label: "Pricing", href: "#p" }] }] } },
] } };
const boxes = [];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-lb-")), f = path.join(tmp, "d.json");
fs.writeFileSync(f, JSON.stringify(doc));
const b = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
ok(b.status === 0, "the document compiles" + (b.status ? b.stdout + b.stderr : ""));
const art = fs.readFileSync(f + ".art", "utf8");
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const u = req.url.split("?")[0];
  if (u === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><head><meta charset="utf-8"><link rel="stylesheet" href="/kit/agui-kit.css"></head><body style="margin:0"><div id="root"></div><script type="module">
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
    await new Promise((r) => setTimeout(r, 600));
    const rows = await page.evaluate(() => {
      // any CSS colour (rgb, color(srgb ...), oklab from color-mix) to [r, g, b, a] by drawing it
      const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
      const rgb = (s) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const behind = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0.5) return c; } return [255, 255, 255]; };
      // every element that has text of its own, against the nearest opaque background behind it (its own or an ancestor's)
      const out = [];
      for (const x of document.querySelectorAll("#root *")) {
        const own = [...x.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(" ");
        if (!own) continue;
        const cs = getComputedStyle(x);
        if (cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) < 0.5 || x.closest("[aria-hidden=true]")) continue; // decorative marks are not read
        const fg = rgb(cs.color), bg = behind(x), L1 = lum(fg), L2 = lum(bg);
        out.push({ label: own.slice(0, 28), tag: x.tagName.toLowerCase(), fg: fg.slice(0, 3).join(","), bg: bg.slice(0, 3).join(","), ratio: (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05) });
      }
      return out;
    });
    ok(rows.length >= 40, `[${theme}/${preset || "default"}] found ${rows.length} text elements`);
    for (const r of rows) ok(r.ratio >= 3, `[${theme}/${preset || "default"}] <${r.tag}> "${r.label}": text rgb(${r.fg}) on rgb(${r.bg}) contrast ${r.ratio.toFixed(1)}`);
  }
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
