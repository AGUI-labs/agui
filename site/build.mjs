#!/usr/bin/env node
// Builds the Luna docs site into site/dist: a static folder you can open with `node site/serve.mjs` or host anywhere.
//   node site/build.mjs        (run ./packages/web/build.sh first so packages/web/pkg-esm and compiler-esm exist)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const dist = path.join(here, "dist");
const read = (p) => fs.readFileSync(path.join(here, p), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const lives = [];
const MOCKS = {
  weather: { "https://api.example.com/weather?city=Pune": { delayMs: 700, body: { data: { city: "Pune", temperature: 31, sky: "Sunny" } } }, "https://api.example.com/weather?city=Delhi": { delayMs: 700, body: { data: { city: "Delhi", temperature: 24, sky: "Hazy" } } }, "https://api.example.com/weather?city=Mumbai": { delayMs: 700, body: { data: { city: "Mumbai", temperature: 29, sky: "Humid" } } } },
  prices: { "https://api.example.com/prices": { delayMs: 600, body: { items: [{ name: "Tea", price: 120 }, { name: "Coffee", price: 340 }, { name: "Cocoa", price: 210 }] } } },
  users: { "https://api.example.com/users?role=admin": { delayMs: 500, body: { users: [{ name: "Asha" }, { name: "Dev" }] } }, "https://api.example.com/users?role=guest": { delayMs: 500, body: { users: [{ name: "Sam" }] } } },
};
const lists = JSON.parse(read("data/lists.json"));
MOCKS.lists = lists.mocks ?? {};

const link = (l, h) => {
  const comp = h.match(/^\/luna-docs\/components\/(\w+)$/), page = h.match(/^\/luna-docs\/([\w-]+)$/);
  if (comp) return `<a href="#/components/${comp[1]}">${l}</a>`;
  if (page) return `<a href="#/${page[1]}">${l}</a>`;
  if (h.startsWith("#/")) return `<a href="${h}">${l}</a>`;
  return `<a href="${h}" target="_blank" rel="noopener">${l}</a>`;
};
const inline = (t) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*\s][^*]*)\*/g, "<i>$1</i>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, l, h) => link(l, h));

function md(src) {
  const L = src.split(/\r?\n/);
  let o = "", i = 0;
  while (i < L.length) {
    const s = L[i].trim();
    if (!s) { i++; continue; }
    if (s.startsWith("```")) {
      const info = s.slice(3).trim(); const b = []; i++;
      while (i < L.length && !L[i].trim().startsWith("```")) b.push(L[i++]);
      i++;
      if (info.startsWith("luna-live")) {
        const opt = {}; for (const m of info.matchAll(/(\w+)=(\S+)/g)) opt[m[1]] = m[2];
        lives.push({ code: b.join("\n"), title: opt.title, mock: opt.mock });
        o += `<div data-live="${lives.length - 1}"></div>`;
      } else o += `<div class="code"><button class="cp">Copy</button><pre><code>${esc(b.join("\n"))}</code></pre></div>`;
      continue;
    }
    const h = s.match(/^(#{1,3})\s+(.*)$/);
    if (h) { if (h[1].length > 1) o += `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`; i++; continue; }
    if (s.startsWith("|") && L[i + 1]?.trim().startsWith("|")) {
      const c = (r) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((x) => x.trim());
      const hd = c(s); i += 2; const rows = [];
      while (i < L.length && L[i].trim().startsWith("|")) rows.push(c(L[i++]));
      o += `<div class="tw"><table><thead><tr>${hd.map((x) => `<th>${inline(x)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${inline(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      continue;
    }
    if (s.startsWith(">")) { const p = []; while (i < L.length && L[i].trim().startsWith(">")) p.push(L[i++].trim().replace(/^>\s?/, "")); o += `<aside class="note">${inline(p.join(" "))}</aside>`; continue; }
    if (/^[-*]\s+/.test(s)) { const it = []; while (i < L.length && /^[-*]\s+/.test(L[i].trim())) it.push(L[i++].trim().replace(/^[-*]\s+/, "")); o += `<ul>${it.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`; continue; }
    if (/^\d+\.\s+/.test(s)) { const it = []; while (i < L.length && /^\d+\.\s+/.test(L[i].trim())) it.push(L[i++].trim().replace(/^\d+\.\s+/, "")); o += `<ol>${it.map((x) => `<li>${inline(x)}</li>`).join("")}</ol>`; continue; }
    const p = [s]; i++;
    while (i < L.length && L[i].trim() && !/^(#|```|\||>|[-*]\s|\d+\.\s)/.test(L[i].trim())) p.push(L[i++].trim());
    o += `<p>${inline(p.join(" "))}</p>`;
  }
  return o;
}

const pages = fs.readdirSync(path.join(here, "content")).filter((f) => f.endsWith(".md")).map((f) => {
  const raw = read(`content/${f}`); const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const g = (k) => m[1].match(new RegExp(`^${k}:\\s*(.+)$`, "m"))?.[1].trim();
  return { slug: f.replace(/\.md$/, ""), title: g("title"), desc: g("description"), group: g("group"), order: +g("order"), body: m[2] };
}).sort((a, b) => a.order - b.order);

const gallery = JSON.parse(read("data/gallery.json"));
const manifest = JSON.parse(read("data/manifest.json")).components;
const groups = ["Start here", "Tutorials", "Reference", "For AI agents"];
let nav = "", html = "";

for (const g of groups) {
  nav += `<h4>${g}</h4>`;
  for (const p of pages.filter((x) => x.group === g)) {
    nav += `<a href="#/${p.slug}" data-v="${p.slug}">${esc(p.title)}</a>`;
    html += `<section class="page" data-page="${p.slug}"><div class="eyebrow">${g}</div><h1>${esc(p.title)}</h1><p class="lead">${esc(p.desc)}</p>${md(p.body)}</section>`;
  }
}
nav += `<h4>Playground</h4><a href="#/playground" data-v="playground">Try Luna JSON</a>`;
html += `<section class="page" data-page="playground"><div class="eyebrow">Playground</div><h1>Playground</h1><p class="lead">Write or paste Luna JSON. The real compiler (the Rust code behind the <code>luna</code> command, compiled to wasm) checks it as you type and a valid document runs on the Rust runtime. Nothing is sent anywhere: API calls use fake servers.</p><div class="pg-head"><label>Load an example <select id="pg-select"></select></label></div><div id="pg-host"></div></section>`;

nav += `<h4>Components</h4><a href="#/components" data-v="components">All ${gallery.items.length} components</a>`;
let idx = `<section class="page" data-page="components"><div class="eyebrow">Components</div><h1>Components</h1><p class="lead">The ${gallery.items.length} components of the <code>solidui</code> registry. An agent can only use these. Each page has the Luna JSON, an editable live preview, and every prop, event and children rule.</p>`;
for (const grp of gallery.groups) {
  nav += `<div class="sub">${esc(grp)}</div>`; idx += `<h2>${esc(grp)}</h2><div class="cards">`;
  for (const it of gallery.items.filter((x) => x.group === grp)) {
    nav += `<a class="mono ind" href="#/components/${it.name}" data-v="components/${it.name}">${it.name}</a>`;
    idx += `<a class="card-l" href="#/components/${it.name}"><b class="mono">${it.name}</b><span>${esc(it.about)}</span></a>`;
    const c = manifest[it.name] ?? {}; const allow = c.children?.allow;
    const ch = allow === "none" || allow === undefined ? "cannot contain other components" : allow === "any" ? "can contain any components" : "can contain: " + [].concat(allow).join(", ");
    const props = Object.entries(c.props ?? {}), evs = Object.entries(c.events ?? {});
    lives.push({ code: it.code, title: it.name });
    html += `<section class="page" data-page="components/${it.name}"><div class="eyebrow">${esc(grp)}</div><h1 class="mono">${it.name}</h1><p class="lead">${esc(c.semantics ?? it.about)}</p>
<h2>Try it</h2><p>This is the Luna JSON an agent writes for ${it.name}. Edit it: the compiler checks every keystroke.</p><div data-live="${lives.length - 1}"></div>
<h2>Props</h2>${props.length ? `<div class="tw"><table><thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>What it does</th></tr></thead><tbody>${props.map(([n, p]) => `<tr><td class="mono">${n}${p.required ? " *" : ""}</td><td class="mono">${esc(p.enum ? p.enum.map((e) => JSON.stringify(e)).join(" | ") : p.type ?? "")}</td><td class="mono">${p.default === undefined ? "" : esc(JSON.stringify(p.default))}</td><td>${esc(p.description ?? "")}</td></tr>`).join("")}</tbody></table></div><p class="muted">* required. A prop can also be a binding to state or an expression.</p>` : `<p>${it.name} has no props.</p>`}
<h2>Events</h2>${evs.length ? `<ul>${evs.map(([n, e]) => `<li><code>${n}</code> ${esc(e.description ?? "")}${Object.keys(e.payload ?? {}).length ? ` Carries: <code>${Object.keys(e.payload).map((k) => "event." + k).join(", ")}</code> (read with <code>{"bind": "event.&lt;field&gt;"}</code>).` : ""}</li>`).join("")}</ul>` : `<p>${it.name} sends no events.</p>`}
<h2>Children</h2><p>${it.name} ${ch}.</p></section>`;
  }
  idx += "</div>";
}
html += idx + "</section>";
html += `<section class="page" data-page="notfound"><h1>Page not found</h1><p>There is no such page. <a href="#/introduction">Start at the introduction</a>.</p></section>`;

const samples = [
  { name: "Start with a typo", code: '{\n  "specVersion": "1",\n  "root": {\n    "kind": "component",\n    "name": "Buton",\n    "props": { "label": "Press me" }\n  }\n}' },
  ...lists.items.map((d) => ({ name: d.name, code: d.code })),
  ...gallery.items.map((i) => ({ name: `${i.name} (component)`, code: i.code })),
];

const page = `<!DOCTYPE html>
<html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Luna: JSON UI language for AI agents</title>
<meta name="description" content="Luna is a JSON UI language that AI agents write, a Rust compiler that checks it and explains every mistake, and a Rust runtime that runs it. Documentation, 24 components with live preview, and a playground.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%230f172a%27/%3E%3Ctext x=%2716%27 y=%2722%27 font-size=%2717%27 font-family=%27sans-serif%27 font-weight=%27700%27 text-anchor=%27middle%27 fill=%27white%27%3EL%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="style.css">
</head><body>
<header class="top"><button id="menu" aria-label="Menu">Menu</button><a class="logo" href="#/introduction"><i>L</i>Luna <span>docs</span></a><span class="sp"></span>
<a class="l" href="#/getting-started">Get started</a><a class="l" href="#/playground">Playground</a><a class="l" href="#/components">Components</a><button id="theme" aria-label="Toggle theme">Theme</button></header>
<div class="wrap"><nav id="nav" aria-label="Documentation">${nav}</nav><main>${html}<div class="pn" id="pn"></div></main></div>
<script>window.SITE=${JSON.stringify({ lives, samples, mocks: MOCKS }).replace(/</g, "\\u003c")}</script>
<script type="module" src="app.js"></script>
</body></html>`;

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, "vendor/web"), { recursive: true });
fs.writeFileSync(path.join(dist, "index.html"), page);
fs.copyFileSync(path.join(here, "src/style.css"), path.join(dist, "style.css"));
fs.copyFileSync(path.join(here, "src/app.js"), path.join(dist, "app.js"));
fs.copyFileSync(path.join(here, "data/manifest.json"), path.join(dist, "manifest.json"));
for (const f of ["index.mjs", "src", "pkg-esm", "compiler-esm"]) {
  const from = path.join(root, "packages/web", f);
  if (!fs.existsSync(from)) { console.error(`missing ${from}: run ./packages/web/build.sh first`); process.exit(1); }
  fs.cpSync(from, path.join(dist, "vendor/web", f), { recursive: true, filter: (p) => !p.endsWith(".d.ts") });
}
console.log(`site/dist built: ${pages.length} pages + ${gallery.items.length} components, ${lives.length} live examples, ${(page.length / 1024).toFixed(0)} KB html`);
