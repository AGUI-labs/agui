// Registry components inside layout rectangles: manifest-driven catalog and validation, and real placement + styling in a browser.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "../../tools/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
import { catalog, componentNode, leafComponents } from "./layout-registry.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const near = (a, b) => Math.abs(a - b) < 0.6;

// manifest side
const manifest = JSON.parse(fs.readFileSync(path.join(here, "../../vendor/solidui/manifest.json"), "utf8"));
const leaves = Object.keys(leafComponents(manifest));
ok(["Button", "Input", "Select", "Tabs", "Card", "Checkbox", "Switch", "Avatar"].every((n) => leaves.includes(n)), `catalog offers ${leaves.length} components, including Select, Tabs, Card`);
ok(!leaves.includes("Column") && !leaves.includes("Grid") && !leaves.includes("Modal"), "layout and container components are not offered");
ok(catalog(manifest).split("\n").length === leaves.length, "one catalog line per component");
const sel = componentNode({ component: { name: "Select", props: { options: ["a", "b"], bogus: 1, label: 5 } } }, manifest);
ok(JSON.stringify(sel) === '{"name":"Select","props":{"options":["a","b"]}}', "unknown props and wrong types are dropped");
const av = componentNode({ component: { name: "Avatar", props: { name: "Ada", src: "https://example.com/a.png" } } }, manifest);
ok(av.props.name === "Ada" && !("src" in av.props), "an invented picture address (src) is dropped, so the host policy does not refuse the document");
ok(componentNode({ component: { name: "Text", props: { text: "see https://x.dev now" } } }, manifest).props.text.includes("https://x.dev"), "words that merely contain an address are kept");
ok(componentNode({ component: { name: "Nope" } }, manifest) === null && componentNode({ component: { name: "Column" } }, manifest) === null, "names that are not leaf components give null");
ok(componentNode({ component: "Button", text: "Go" }, manifest).props.label === "Go", "visible words fill the first text prop");

// browser side: a stand-in registry that behaves like the Solid kit (outer element is display: contents)
const tree = { id: "page", layout: { left: 0, top: 0, width: 1, height: 1 }, children: [
  { id: "b", component: { name: "Button", props: { label: "Go" } }, layout: { left: 0.1, top: 0.1, width: 0.3, height: 0.1 }, style: { background: "rgb(0, 0, 0)", color: "rgb(255, 255, 255)", borderRadius: "999px", fontSize: "20px" } },
  { id: "i", component: { name: "Input", props: { placeholder: "mail" } }, layout: { left: 0.1, top: 0.3, width: 0.5, height: 0.1 }, style: { borderRadius: "12px", background: "rgb(238, 238, 255)" } },
  { id: "s", component: { name: "Select", props: { options: ["x", "y"] } }, layout: { left: 0.1, top: 0.5, width: 0.4, height: 0.1 }, style: { borderRadius: "4px" } },
  { id: "u", component: { name: "Unknown" }, layout: { left: 0.6, top: 0.5, width: 0.2, height: 0.1 }, style: { background: "rgb(1, 2, 3)" }, text: "plain" }] };
const server = http.createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><body style="margin:0"><div id="root" style="width:800px;height:500px"></div><script type="module">
    import { mountLayout } from "/layout.mjs";
    const wrap = (inner) => { const o = document.createElement("div"); o.style.display = "contents"; o.appendChild(inner); return o; };
    const impl = {
      Button: ({ props }) => { const b = document.createElement("button"); b.textContent = props.label; return { el: wrap(b), set() {} }; },
      Input: ({ props }) => { const l = document.createElement("label"), i = document.createElement("input"); i.placeholder = props.placeholder; l.appendChild(i); return { el: wrap(l), set() {} }; },
      Select: ({ props }) => { const l = document.createElement("label"), s = document.createElement("select"); for (const o of props.options) s.add(new Option(o)); l.appendChild(s); return { el: wrap(l), set() {} }; },
    };
    window.view = await mountLayout(document.getElementById("root"), ${JSON.stringify(tree)}, { impl });
    window.ready = true;</script>`);
  const f = path.join(here, req.url.split("?")[0]);
  if (!f.startsWith(here) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": { ".mjs": "text/javascript", ".wasm": "application/wasm", ".js": "text/javascript" }[path.extname(f)] || "text/plain" }).end(fs.readFileSync(f));
}).listen(0);
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  const page = await browser.newPage();
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.waitForFunction("window.ready", { timeout: 15000 });
  const info = (sel) => page.$eval(sel, (e) => { const r = e.getBoundingClientRect(), p = document.getElementById("root").getBoundingClientRect(), c = getComputedStyle(e); return { x: r.x - p.x, y: r.y - p.y, w: r.width, h: r.height, bg: c.backgroundColor, color: c.color, radius: c.borderTopLeftRadius, tag: e.tagName }; });
  const b = await info('[data-layout-id="b"] button'), i = await info('[data-layout-id="i"] input'), s = await info('[data-layout-id="s"] select'), u = await info('[data-layout-id="u"]');
  ok(near(b.x, 80) && near(b.y, 50) && near(b.w, 240) && near(b.h, 50), `Button fills its rectangle (${JSON.stringify([b.x, b.y, b.w, b.h])})`);
  ok(b.bg === "rgb(0, 0, 0)" && b.color === "rgb(255, 255, 255)" && b.radius === "999px", "Button takes the picture's colours and corner");
  ok(near(i.w, 400) && near(i.h, 50) && i.bg === "rgb(238, 238, 255)" && i.radius === "12px", "Input: the field itself is styled and sized, not its label");
  ok(near(s.w, 320) && s.radius === "4px", "Select: the select element is styled and sized");
  ok(u.tag === "DIV" && u.bg === "rgb(1, 2, 3)" && near(u.x, 480), "a name the registry does not have falls back to a plain box");
  ok(errs.length === 0, `no page errors ${JSON.stringify(errs)}`);
} finally { await browser.close(); server.close(); }
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
