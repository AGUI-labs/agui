#!/usr/bin/env node
// Builds the AGUI docs site into site/dist: a static folder you can open with `node site/serve.ts` or host anywhere.
//   node site/build.ts        (run ./packages/web/build.sh first so packages/web/pkg-esm and compiler-esm exist)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { highlight } from "./src/hl.js";
import { HERO, HERO_TYPO, FEATURES, COMMANDS, AGENTS, TOOLS, APP, BENCH, COMPARE, EDITING } from "./data/home.ts";

// ---- what the build reads: the registry manifests, the galleries and solidUI's component catalog ----
type PropSpec = { type?: string; enum?: unknown[]; required?: boolean; default?: unknown; description?: string };
type ManifestComponent = { semantics?: string; props?: Record<string, PropSpec>; events?: Record<string, { description?: string; payload?: Record<string, string> }>; children?: { allow?: string | string[] } };
type Gallery = { groups?: string[]; items: { name: string; code: string }[] };
/** One solidUI library component, as site/data/solid-catalog.json has it (from solidUI's src/inspector/catalog.ts). */
type CatalogEntry = {
  name: string; category: string; slug: string; summary?: string; sourcePath?: string; importStatement: string; exports: string[];
  usageCode: string; jsonCode?: unknown; details: string[]; props: { name: string; type: string; defaultVal?: string; description: string }[];
};
type Registry = { key: string; label: string; registry: string; gallery: Gallery; manifest: Record<string, ManifestComponent>; blurb: string };
/** A component page: a library component (cd), an AGUI registry component (agui), or both. */
type Entry = { key: string; name: string; cat: string; cd?: CatalogEntry; agui?: string };
/** A live example on a page: the document, and the prop switches shown next to it. */
type Live = { code: string; title?: string; mock?: string; reg: string; controls?: { prop: string; options: unknown[]; def: unknown }[] };
type Page = { slug: string; title: string; desc: string; group: string; order: number; body: string };

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const dist = path.join(here, "dist");
// the version everywhere on the site is the one of the agui command
const VERSION = /^version = "(.+)"$/m.exec(fs.readFileSync(path.join(here, "../Cargo.toml"), "utf8"))![1];
const read = (p: string) => fs.readFileSync(path.join(here, p), "utf8");
// the AGUI mark for a dark background (top bar, footer) and the app icon (the tab)
const ICON = "data:image/svg+xml;base64," + fs.readFileSync(path.join(here, "../docs/assets/agui-mark-dark.svg")).toString("base64");
// the light theme draws the A dark (agui-mark.svg); CSS shows the one that fits the theme
const ICON_LIGHT = "data:image/svg+xml;base64," + fs.readFileSync(path.join(here, "../docs/assets/agui-mark.svg")).toString("base64");
const FAVICON = "data:image/png;base64," + fs.readFileSync(path.join(here, "../docs/assets/agui-icon-64.png")).toString("base64");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const lives: Live[] = [];
const MOCKS: Record<string, Record<string, unknown>> = {
  weather: { "https://api.example.com/weather?city=Pune": { delayMs: 700, body: { data: { city: "Pune", temperature: 31, sky: "Sunny" } } }, "https://api.example.com/weather?city=Delhi": { delayMs: 700, body: { data: { city: "Delhi", temperature: 24, sky: "Hazy" } } }, "https://api.example.com/weather?city=Mumbai": { delayMs: 700, body: { data: { city: "Mumbai", temperature: 29, sky: "Humid" } } } },
  prices: { "https://api.example.com/prices": { delayMs: 600, body: { items: [{ name: "Tea", price: 120 }, { name: "Coffee", price: 340 }, { name: "Cocoa", price: 210 }] } } },
  users: { "https://api.example.com/users?role=admin": { delayMs: 500, body: { users: [{ name: "Asha" }, { name: "Dev" }] } }, "https://api.example.com/users?role=guest": { delayMs: 500, body: { users: [{ name: "Sam" }] } } },
};
const lists: { items: { name: string; code: string }[]; mocks?: Record<string, unknown> } = JSON.parse(read("data/lists.json"));
const { NATIVE } = await import("./data/native-gallery.ts");
MOCKS.lists = lists.mocks ?? {};
// requests that send data are keyed "METHOD url" (the preview answers the demo; a real host talks to a real server)
MOCKS.send = { "POST https://api.example.com/login": { delayMs: 600, body: { data: { token: "demo-token-123" } } }, "POST https://api.example.com/subscribe": { delayMs: 500, body: { ok: true } } };

// Pages link to each other as files (tutorial-state.md), so the same link works on GitHub and here, where it becomes the page's address.
// A #/route in the Markdown is a page that only this site has (the playgrounds, the components).
const link = (l: string, h: string) => {
  const file = h.match(/^([\w-]+)\.md(#[\w-]+)?$/);
  if (file) return `<a href="/${file[1]}${file[2] ?? ""}">${l}</a>`;
  if (/^#[\w-]+$/.test(h)) return `<a href="${h}">${l}</a>`;
  const comp = h.match(/^\/agui-docs\/components\/(\w+)$/), page = h.match(/^\/agui-docs\/([\w-]+)$/);
  if (comp) return `<a href="/components/solidui/${comp[1]}">${l}</a>`;
  if (page) return `<a href="/${page[1]}">${l}</a>`;
  if (h.startsWith("#/")) return `<a href="${h.slice(1)}">${l}</a>`;
  return `<a href="${h}" target="_blank" rel="noopener">${l}</a>`;
};
/** A heading's address, the same as GitHub makes (tools/check-docs.ts checks the links to it). */
const anchorOf = (t: string) => t.trim().toLowerCase().replace(/[^\w\- ]/g, "").replace(/ /g, "-");
const inline = (t: string) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*\s][^*]*)\*/g, "<i>$1</i>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_: string, l: string, h: string) => link(l, h));


// The two "From prompt to UI" diagrams of concepts.md, as static SVG: ```agui-flow before and ```agui-flow now.
// A box: x, y, number, title, text, kind. An arrow: points and kind ("side": what flows in from the registry or a file; "loop": errors going back to the agent).
type Flow = { height: number; label: string; boxes: [number, number, string, string, string, string][]; arrows: [string, string?][]; keys: [string, string][] };
const FLOWS: Record<string, Flow> = {
  before: {
    height: 508,
    label: "The old flow, before 0.3.0: the prompt goes to an AI agent that writes AGUI JSON, the Rust compiler checks it against the registry and sends errors back to the agent, the artifact runs on the Rust runtime, a DOM host applies the changes using the registry's components, and the UI appears.",
    boxes: [
      [8, 44, "1", "Prompt", "You describe the UI in words", "plain"], [268, 44, "2", "AI agent", "Writes the whole page, also for a small change", "plain"], [528, 44, "3", "AGUI JSON", "State, nodes, actions. No code", "plain"],
      [268, 164, "", "Registry manifest", "Components, props, events. Pinned by sha256", "host"], [528, 284, "4", "Compiler (Rust)", "Parse, resolve, validate, host policy", "rust"],
      [268, 284, "5", "Artifact", "Pinned and hashed. A flat node table", "rust"], [8, 284, "6", "Runtime (Rust, wasm)", "State, each, resources. Says what changed", "rust"],
      [8, 410, "7", "Host (DOM)", "Applies those changes to the page", "plain"], [268, 410, "8", "Components", "solidUI kit now. Plain DOM. Other registries later", "host"], [528, 410, "9", "UI", "What the user sees and clicks", "plain"],
    ],
    arrows: [["224,89 266,89"], ["484,89 526,89"], ["670,134 670,282"], ["528,329 486,329"], ["268,329 226,329"], ["116,374 116,408"], ["224,455 266,455"], ["484,455 526,455"],
      ["376,164 376,136", "side"], ["484,209 602,209 602,282", "side"], ["744,329 764,329 764,18 376,18 376,42", "loop"]],
    keys: [["rust", "Made by AGUI"], ["host", "Chosen by your app"], ["loop", "Errors go back to the AI"]],
  },
  now: {
    height: 628,
    label: "The new flow: the AI agent writes TextDSL, a new page with agui_dsl, or only the lines that differ of a page it read with agui_read, with agui_edit. AGUI makes the JSON from it, and the Rust compiler checks it against the registry and sends errors back to the agent. The file that is kept is JSON. The artifact runs on the Rust runtime, a DOM host applies the changes using the registry's components, and the UI appears.",
    boxes: [
      [8, 44, "1", "Prompt", "You describe the UI in words", "plain"], [268, 44, "2", "AI agent", "Reads the AGUI skill or MCP tools", "plain"], [528, 44, "", "Registry manifest", "Components, props, events. Pinned by sha256", "host"],
      [8, 164, "3b", "Change a page", "Only what differs, in TextDSL: agui_edit", "new"], [268, 164, "3a", "New page", "The whole page in TextDSL: agui_dsl", "new"],
      [8, 284, "5", "JSON file", "The page you keep. TextDSL is never saved", "plain"], [268, 284, "4", "Compiler (Rust)", "Makes the JSON, then validates it. Host policy", "rust"],
      [268, 410, "6", "Artifact", "Pinned and hashed. A flat node table", "rust"], [528, 410, "7", "Runtime (Rust, wasm)", "State, each, resources. Says what changed", "rust"],
      [528, 530, "8", "Host (DOM)", "Applies those changes to the page", "plain"], [268, 530, "9", "Components", "solidUI kit now. Plain DOM. Other registries later", "host"], [8, 530, "10", "UI", "What the user sees and clicks", "plain"],
    ],
    arrows: [["224,89 266,89"], ["376,134 376,162", "new"], ["300,134 300,149 116,149 116,162", "new"], ["376,254 376,282", "new"], ["224,209 246,209 246,314 266,314", "new"], ["268,344 226,344"], ["376,374 376,408"], ["484,455 526,455"], ["636,500 636,528"], ["528,575 486,575"], ["268,575 226,575"],
      ["116,284 116,256", "side"], ["528,89 486,89", "side"], ["636,134 636,314 486,314", "side"], ["484,344 764,344 764,18 376,18 376,42", "loop"]],
    keys: [["new", "TextDSL"], ["rust", "Made by AGUI"], ["host", "Chosen by your app"], ["loop", "Errors go back to the AI"]],
  },
};
const flowchart = (name: string) => {
  const f = FLOWS[name];
  if (!f) throw new Error(`no flow diagram '${name}': ${Object.keys(FLOWS).join(", ")}`);
  const head = (k: string) => `<marker id="flow-${name}-${k}" class="${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker>`;
  const end = (k?: string) => `url(#flow-${name}-${k === "loop" || k === "new" ? k : "arrow"})`;
  return `<figure class="flow"><div class="flow-box"><svg viewBox="0 0 772 ${f.height}" role="img" aria-label="${f.label}"><defs>${["arrow", "loop", "new"].map(head).join("")}</defs>${f.arrows.map(([p, k]) => `<polyline class="${k ?? ""}" points="${p}" marker-end="${end(k)}"/>`).join("")}<text class="fl" x="570" y="22" text-anchor="middle">errors with a hint: fix loop</text>${f.boxes.map(([x, y, n, t, d, k]) => `<g class="fb ${k}"><rect x="${x}" y="${y}" width="216" height="90" rx="2"/><text class="ft" x="${x + 14}" y="${y + 27}">${t}</text>${n ? `<text class="fn" x="${x + 202}" y="${y + 26}" text-anchor="end">${n}</text>` : ""}<foreignObject x="${x + 14}" y="${y + 38}" width="190" height="44"><p xmlns="http://www.w3.org/1999/xhtml">${d}</p></foreignObject></g>`).join("")}</svg></div><figcaption>${f.keys.map(([k, t]) => `<span class="k ${k}">${t}</span>`).join("")}</figcaption></figure>`;
};
function md(src: string): string {
  const L = src.split(/\r?\n/);
  let o = "", i = 0; const ids = new Map<string, number>();
  while (i < L.length) {
    const s = L[i].trim();
    if (!s) { i++; continue; }
    if (s.startsWith("```")) {
      const info = s.slice(3).trim(); const b: string[] = []; i++;
      while (i < L.length && !L[i].trim().startsWith("```")) b.push(L[i++]);
      i++;
      if (info.startsWith("agui-flow")) o += flowchart(info.split(/\s+/)[1] ?? "now");
      else if (info.startsWith("agui-live")) {
        const opt: Record<string, string> = {}; for (const m of info.matchAll(/(\w+)=(\S+)/g)) opt[m[1]] = m[2];
        lives.push({ code: b.join("\n"), title: opt.title, mock: opt.mock, reg: opt.reg || "solidui" });
        o += `<div data-live="${lives.length - 1}" data-kind="doc"></div>`;
      } else o += `<div class="code"><div class="cb"><button class="cbtn" type="button">Copy</button></div><pre><code>${highlight(b.join("\n"), info.split(/\s/)[0])}</code></pre></div>`;
      continue;
    }
    const h = s.match(/^(#{1,3})\s+(.*)$/);
    if (h) { const a = anchorOf(h[2]), n = ids.get(a) ?? 0, id = n ? `${a}-${n}` : a; ids.set(a, n + 1); if (h[1].length > 1) o += `<h${h[1].length} id="${id}">${inline(h[2])}</h${h[1].length}>`; i++; continue; }
    if (s.startsWith("|") && L[i + 1]?.trim().startsWith("|")) {
      const c = (r: string) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((x) => x.trim());
      const hd = c(s); i += 2; const rows: string[][] = [];
      while (i < L.length && L[i].trim().startsWith("|")) rows.push(c(L[i++]));
      o += `<div class="tw"><table><thead><tr>${hd.map((x) => `<th>${inline(x)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${inline(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      continue;
    }
    if (s.startsWith(">")) { const p: string[] = []; while (i < L.length && L[i].trim().startsWith(">")) p.push(L[i++].trim().replace(/^>\s?/, "")); { const t = p.join(" "), kind = /^\**(warning|caution|careful|never|danger)/i.test(t) ? "amber" : /^\**(tip|short answer|good to know)/i.test(t) ? "green" : /^\**(honest|limit|not yet|caveat)/i.test(t) ? "rose" : "blue"; o += `<aside class="note" data-hue="${kind}">${inline(t)}</aside>`; } continue; }
    // a picture on its own line: ![what it shows](images/name.webp), a file of site/content/images
    { const m = /^!\[([^\]]*)\]\((images\/[\w.-]+\.(?:png|webp|jpg))\)$/.exec(s); if (m) { o += `<figure class="shot"><img src="/${m[2]}" alt="${esc(m[1])}" loading="lazy"><figcaption>${inline(m[1])}</figcaption></figure>`; i++; continue; } }
    if (/^[-*]\s+/.test(s)) { const it: string[] = []; while (i < L.length && /^[-*]\s+/.test(L[i].trim())) it.push(L[i++].trim().replace(/^[-*]\s+/, "")); o += `<ul>${it.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`; continue; }
    if (/^\d+\.\s+/.test(s)) { const from = parseInt(s), it: string[] = []; while (i < L.length && /^\d+\.\s+/.test(L[i].trim())) it.push(L[i++].trim().replace(/^\d+\.\s+/, "")); o += `<ol${from > 1 ? ` start="${from}"` : ""}>${it.map((x) => `<li>${inline(x)}</li>`).join("")}</ol>`; continue; }
    const p = [s]; i++;
    while (i < L.length && L[i].trim() && !/^(#|```|\||>|[-*]\s|\d+\.\s)/.test(L[i].trim())) p.push(L[i++].trim());
    o += `<p>${inline(p.join(" "))}</p>`;
  }
  return o;
}


// the Agent skill page is generated from skills/agui/SKILL.md, so the site and the file agents read never differ
{
  const skill = fs.readFileSync(path.join(root, "skills/agui/SKILL.md"), "utf8").split("---").slice(2).join("---").replace(/^\s+/, "").replace("# Writing AGUI", "# Agent skill: Writing AGUI");
  fs.writeFileSync(path.join(here, "content/agent-skill.md"), "---\ntitle: Agent skill (SKILL.md)\ndescription: The exact text an AI agent reads to write AGUI. Copy it into your agent. Same file as skills/agui/SKILL.md.\ngroup: For AI agents\norder: 20\n---\n\n" + skill);
}
const pages: Page[] = fs.readdirSync(path.join(here, "content")).filter((f) => f.endsWith(".md")).map((f) => {
  const raw = read(`content/${f}`); const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`content/${f} has no front matter (--- title: ... ---)`);
  // a missing field reads as undefined, as it always did in the .mjs version
  const g = (k: string) => m[1].match(new RegExp(`^${k}:\\s*(.+)$`, "m"))?.[1].trim() as string;
  return { slug: f.replace(/\.md$/, ""), title: g("title"), desc: g("description"), group: g("group"), order: +g("order"), body: m[2] };
}).sort((a, b) => a.order - b.order);

const gallery: Gallery = JSON.parse(read("data/gallery.json"));
const REGS: Record<"native" | "solidui", Registry> = {
  native: { key: "native", label: "Native", registry: "minimal-ui", gallery: { groups: NATIVE.groups, items: NATIVE.items }, manifest: JSON.parse(read("data/manifest-native.json")).components,
    blurb: "The small reference registry (minimal-ui): the AGUI components drawn with plain DOM and system styling, no library. It looks like the platform's own controls." },
  solidui: { key: "solidui", label: "solidUI", registry: "solidui", gallery, manifest: JSON.parse(read("data/manifest.json")).components,
    blurb: "The whole solidUI library, grouped in categories (inputs, layout, overlays, navigation, data, icons, AI, Wasm, WebGPU, accessibility). Every component has its import, notes and props; the ones in the AGUI registry also run live here." },
};
const groups = ["Start here", "Tutorials", "Reference", "For AI agents", "Updates"];
// ---- component sets: every solidUI library component (catalog) and the AGUI registry components, grouped in the same categories ----
const CATS = ["Inputs & Controls", "Layout & Surfaces", "Overlays & Floating", "Navigation & Disclosure", "Data & Feedback", "Icons & Utilities", "AI", "Wasm", "WebGPU", "Accessibility"];
const catalog: CatalogEntry[] = JSON.parse(read("data/solid-catalog.json"));
const AGUI_CAT: Record<string, number> = { Button: 0, Checkbox: 0, Select: 0, Switch: 0, Input: 0, MultiSelect: 0, DatePicker: 0, TimePicker: 0, Stack: 1, Column: 1, Row: 1, Grid: 1, Card: 1, Divider: 1, Heading: 1, Text: 1, Modal: 2, Tooltip: 2, Tabs: 3, Accordion: 3, Navbar: 1, Hero: 1, Section: 1, Feature: 1, PricingPlan: 1, Testimonial: 1, CallToAction: 1, SidebarListItem: 1, SidebarEmptyState: 1, Table: 4, Badge: 4, Avatar: 4, Image: 4, EmptyState: 4, Progress: 4, Spinner: 4, Skeleton: 4, Copyable: 4, CodeBlock: 4, StatusDot: 4 };
const CAT_OF_AGUI_ALIAS: Record<string, string> = { ResizableSplit: "Resizable", Badge: "Pills", Skeleton: "Skeleton & Presets", Toast: "Sooner", FileUpload: "UploadMedia" };
const COVERED_BY: Record<string, string> = {};
const slugify = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const aguiNames = (r: Registry) => r.gallery.items.map((i) => i.name);
const ENTRIES: Record<string, Entry[]> = { solidui: [], native: [] };
{
  const aguiSolid = new Set(aguiNames(REGS.solidui)), used = new Set();
  for (const cat of CATS) {
    for (const cd of catalog.filter((x) => x.category === cat)) {
      const agui = [...aguiSolid].find((n) => n === cd.name || CAT_OF_AGUI_ALIAS[n] === cd.name);
      if (agui) used.add(agui);
      ENTRIES.solidui.push({ key: slugify(cd.name), name: cd.name, cat, cd, agui });
    }
    for (const n of aguiSolid) if (!used.has(n) && CATS[AGUI_CAT[n]] === cat && !catalog.some((x) => x.name === n || CAT_OF_AGUI_ALIAS[n] === x.name)) { used.add(n); ENTRIES.solidui.push({ key: slugify(n), name: n, cat, agui: n }); }
  }
  for (const cat of CATS) for (const n of aguiNames(REGS.native)) if (CATS[AGUI_CAT[n]] === cat) ENTRIES.native.push({ key: slugify(n), name: n, cat, agui: n });
}
const hrefOf = (set: string, aguiName: string) => { const e = ENTRIES[set].find((x) => x.agui === aguiName); return `/components/${set}/${e!.key}`; };
const nSolid = ENTRIES.solidui.length, nNative = ENTRIES.native.length;

const I: Record<string, string> = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>', play: '<path d="m6 3 14 9-14 9z"/>', book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/>',
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>', bot: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4M9 14h.01M15 14h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', sidebar: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
};
const ic = (n: string, s = 15) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
const COPY_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const CHUE = ["blue", "teal", "rose", "violet", "amber", "green", "violet", "teal", "rose", "blue"];
// The docs are split in sections, like tabs: the row under the top bar picks one, and the sidebar lists only that section's pages.
const SECTIONS: { key: string; label: string; icon: string; groups: string[] }[] = [
  { key: "start", label: "Get started", icon: "home", groups: ["Start here"] },
  { key: "tutorials", label: "Tutorials", icon: "book", groups: ["Tutorials"] },
  { key: "reference", label: "Reference", icon: "list", groups: ["Reference"] },
  { key: "agents", label: "AI agents", icon: "bot", groups: ["For AI agents"] },
  { key: "components", label: "Components", icon: "grid", groups: [] },
  { key: "updates", label: "Updates", icon: "clock", groups: ["Updates"] },
];
const SEC_OF: Record<string, string> = Object.fromEntries(SECTIONS.flatMap((s) => s.groups.map((g) => [g, s.key])));
const SEC_LABEL: Record<string, string> = Object.fromEntries(SECTIONS.map((s) => [s.key, s.label]));

let nav = "", html = "";
const q = (...a: string[]) => esc(a.join(" ").toLowerCase());
const navLink = (href: string, v: string, title: string, icon: string | null, pill: string | number | null, extra = "", tone = "") => `<a href="${href}" data-v="${v}" data-title="${esc(title)}" data-q="${q(title)}" ${extra}>${icon ? ic(icon, 17) : ""}<span class="t">${esc(title)}</span>${pill != null ? `<span class="pill ${tone}">${pill}</span>` : ""}</a>`;
const nComp = nSolid + nNative;

// the home page and the two playgrounds have no sidebar: their links are here for search and the phone menu
nav += `<div class="sec" data-sec="tools"><span>AGUI</span></div>`;
nav += navLink("/", "overview", "Home", "home", null, 'data-sec="tools"');
nav += navLink("/playground", "playground", "Playground", "play", null, 'data-sec="tools"');
nav += navLink("/ai", "ai", "AI Playground", "bot", null, 'data-sec="tools"');
for (const s of SECTIONS.filter((x) => x.groups.length)) {
  for (const g of s.groups) {
    nav += `<div class="sec" data-sec="${s.key}"><span>${g}</span></div>`;
    for (const p of pages.filter((x) => x.group === g)) nav += navLink(`/${p.slug}`, p.slug, p.title, null, null, `data-grp="${g}" data-sec="${s.key}"`);
  }
  if (s.key === "start") nav += navLink("/benchmarks", "benchmarks", "Benchmarks", null, null, 'data-sec="start"');
}
nav += `<div class="sec" data-sec="components"><span>Components</span></div>`;
nav += navLink("/components", "components", "Native vs solidUI", null, null, 'data-sec="components"');
nav += `@@ACC@@`;
let navAcc = "";
const firstOf = (key: string) => key === "components" ? "components" : pages.find((p) => SEC_OF[p.group] === key)!.slug;
const tabrow = SECTIONS.map((s) => `<a href="/${firstOf(s.key)}" data-tab="${s.key}">${ic(s.icon, 15)}<span>${s.label}</span></a>`).join("");

// ---- the home page ----
const AGENT_ICONS = [
  '<path d="M4 17l6-5-6-5"/><path d="M12 19h8"/>',
  '<path d="M9 2v6"/><path d="M15 2v6"/><path d="M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v4"/>',
  '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z"/>',
  '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
];
/** Editing: the pointer, and the four arrows of a drag. */
const EDIT_ICONS = [
  '<path d="M5 3.5l14 7-6 2-2 6z"/>',
  '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
];
const mark = (path: string, cls: string) => `<svg class="${cls}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const CHECK = mark('<path d="M5 12.5l4.5 4.5L19 7.5"/>', "yes"), CROSS = mark('<path d="M7 7l10 10M17 7L7 17"/>', "no");
const cardIcon = (path: string) => `<span class="agent-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`;
const installBox = (id: string) => `<div class="inst" data-inst="${id}"><div class="inst-code"><pre data-os="unix"><span class="pr">$</span> curl -fsSL https://raw.githubusercontent.com/Frame-Square/agui/main/install.sh | bash</pre><pre data-os="win" hidden><span class="pr">&gt;</span> irm https://raw.githubusercontent.com/Frame-Square/agui/main/install.ps1 | iex</pre><button class="inst-copy" type="button" aria-label="Copy the install command">${COPY_ICON}</button></div>
<div class="inst-foot"><div class="inst-tabs" role="tablist"><button type="button" class="on" data-os="unix" role="tab" aria-selected="true">macOS &amp; Linux</button><button type="button" data-os="win" role="tab" aria-selected="false">Windows</button></div><span>Ready in seconds, no Rust needed</span></div></div>`;
const ARROW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
/** The small label over a heading: a square and the part's name. */
const tag = (text: string) => `<span class="tag">${text}</span>`;
/** A part's opening: the heading on the left, what it means on the right. */
const head = (label: string, title: string, text: string, more = "") => `<div class="band-h"><div>${tag(label)}<h2>${title}</h2>${more}</div><p>${text}</p></div>`;
/** A dark button with small letters, for the way out of a part. */
const ink = (href: string, text: string) => `<a class="btn-ink" href="${href}">${text}</a>`;
/** What a command prints, coloured: the command, the errors and the ok lines. */
const term = (out: string) => `<div class="term"><div class="term-bar" aria-hidden="true"><i></i><i></i><i></i><span>Terminal</span></div><pre>${esc(out).replace(/^(\$ .*)$/gm, '<span class="pr">$1</span>').replace(/(error\[UI\d+\])/g, '<span class="err">$1</span>').replace(/^(ok\b.*)$/gm, '<span class="okl">$1</span>')}</pre></div>`;
/** The commands told step by step, each with its terminal; the others are a row of small cells under them. */
const STEPS = ["agui init", "agui dev", "agui check", "agui start"].map((c) => COMMANDS.find((x) => x.cmd === c)!);
const OTHERS = COMMANDS.filter((c) => !STEPS.includes(c));
const num = (i: number) => String(i + 1).padStart(2, "0");
/** The benchmark's numbers for the row of figures: AGUI against the slowest or longest way in the same test. */
const benchOf = (tab: string) => { const rows = BENCH.find((b) => b.tab === tab)!.rows; return { agui: rows[0], html: rows[rows.length - 1] }; };
const less = (tab: string) => { const { agui, html } = benchOf(tab); return `${Math.round((1 - agui.value / html.value) * 100)}%`; };
const FIGURES: [string, string][] = [
  [`${less("Output tokens")} fewer tokens`, "To write a screen, compared with HTML"],
  [`${less("Time")} less waiting`, "From the request to the last word, compared with HTML"],
  [`${benchOf("Screens that work").agui.shown.replace(/ /g, "")} screens work`, `Clicked in a real browser. HTML: ${benchOf("Screens that work").html.shown.replace(/ /g, "")}`],
];
const go = (href: string, text: string) => `<a class="btn-go" href="${href}"><span>${text}</span><i aria-hidden="true">${ARROW}</i></a>`;
const home = `<section class="page home" data-page="overview" data-title="AGUI: let AI build screens, safely">
<div class="hero dk"><div class="hero-c">
<a class="eyebrow" href="/updates">v${VERSION} pre-alpha: see what is new</a>
<h1>AI writes the screen.<br>AGUI checks it.</h1>
<div class="cta">${go("/getting-started", "Quickstart")}<a class="btn-s" href="/introduction">Read the docs</a></div>
${installBox("top")}</div>
<div class="hero-b"><div class="hero-t"><p>A small JSON language for user interfaces. Your app draws every screen with your own components, and no code from the AI ever runs.</p><small>Open source</small><span>Apache License 2.0</span></div>
<a class="hero-v" href="/tutorial-edit"><span><b>Change any part of a page on the screen, without code</b><small>See the editor</small></span><img src="/images/home-edit.webp" width="1489" height="940" alt=""></a></div></div>
<div class="tools"><p>Works with the AI you already use</p><ul>${TOOLS.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
<div class="band how"><div class="how-l">${tag("How it works")}<h2>Write, check, run.</h2><p>The AI writes a screen as JSON. The compiler says exactly what is wrong and how to fix it. Only a screen that passes reaches your app.</p>
${installBox("hero")}</div>
<div class="soft s1 how-r"><div class="demo" id="hero-demo"><div class="demo-tabs" role="tablist" aria-label="Write, check, run">${["Write", "Check", "Run"].map((t, i) => `<button type="button"${i ? "" : ' class="on"'} data-step="${t.toLowerCase()}" role="tab" aria-selected="${!i}"><i>${num(i)}</i>${t}</button>`).join("")}</div>
<div class="demo-pane" data-step="write"><p class="demo-cap">An AI agent writes the screen as JSON: a card, a number and a button.</p><pre><code>${highlight(HERO, "json")}</code></pre></div>
<div class="demo-pane" data-step="check" hidden><p class="demo-cap">The AI misspelled one word (<code>primry</code>). The compiler stops the screen before it runs, says where the mistake is, and suggests the fix.</p><div class="demo-diag"></div></div>
<div class="demo-pane" data-step="run" hidden><p class="demo-cap">The checked screen runs in the page with real components. Press the button.</p><div class="demo-run"></div></div>
<div class="demo-foot">This is the real AGUI compiler and runtime, running in your browser.</div></div></div></div>
<div class="band arts">${head("What you get", "Whole apps, not only screens.", "Pages, data, themes and tools come with the same command.")}
<div class="arts-row" id="arts" tabindex="0" role="group" aria-label="What a whole app gets">${APP.map((a, i) => `<a class="art${i === 1 ? " lt" : ""}" href="${a.href}" style="background-image:url(/images/home-art-${i + 1}.webp)"><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p><span>${esc(a.cta)}</span></a>`).join("")}</div>
<div class="arts-nav" hidden><button type="button" data-d="-1" aria-label="Earlier cards">${ARROW}</button><button type="button" data-d="1" aria-label="More cards">${ARROW}</button></div></div>
<div class="figs">${FIGURES.map(([n, t]) => `<div><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join("")}</div>
<div class="band">${head("The editor", "Change it<br>on the screen.", "Run <code>agui dev</code>, press Edit and click any part of the page. No code, and no design tool to keep in step.", ink("/tutorial-edit", "How to edit"))}
<div class="soft s2 shop"><div class="mac"><img src="/images/home-edit.webp" width="1489" height="940" loading="lazy" alt="The editor of agui dev on the landing page of a shop: the heading of the first slide is selected, and the panel beside the page shows its title, text, button, image and price"></div></div>
<div class="duo"><div class="soft s5 duo-c"><div class="chat" aria-hidden="true"><p class="me">Make this heading shorter</p><p>Done. Only the heading changed.</p><p class="me">Now a little bigger</p><p>Done. The compiler checked it.</p></div><div class="duo-t"><h3>${esc(EDITING[2].title)}</h3><p>${esc(EDITING[2].text)}</p></div></div>
<div class="duo-c plain"><div class="said" aria-hidden="true"><b>The compiler refused the change</b><p>src/pages/about.json was not changed: Component 'Bage' is not in registry 'solidui'.</p><p class="said-f"><span>Did you mean</span><code>Badge</code></p></div><div class="duo-t"><h3>${esc(EDITING[3].title)}</h3><p>${esc(EDITING[3].text)}</p></div></div></div>
<div class="cells two">${EDITING.slice(0, 2).map((e, i) => `<div class="cell">${cardIcon(EDIT_ICONS[i])}<h3>${esc(e.title)}</h3><p>${esc(e.text)}</p></div>`).join("")}</div></div>
<div class="band"><div class="split"><div class="split-l"><div>${tag("The command")}<h2>One tool for the whole job.</h2><p>The <code>agui</code> command makes a project, shows it while you work, finds mistakes, tests, builds, runs and updates it. There is nothing else to set up.</p>${ink("/reference-cli", "Every command")}</div></div>
<div class="split-r">${STEPS.map((c, i) => `<section class="step"><div class="step-h"><div><h3>${esc(c.title)}</h3><code>${esc(c.cmd)}</code></div><span>${num(i)}</span></div><p>${esc(c.text)} <a href="${c.href}">Learn more</a></p><div class="soft s${i + 1}">${term(c.out)}</div></section>`).join("")}
<div class="cells mini">${OTHERS.map((c) => `<a class="cell" href="${c.href}"><code>${esc(c.cmd)}</code><h3>${esc(c.title)}</h3></a>`).join("")}</div></div></div></div>
<div class="band">${head("The language", "A screen is data,<br>not code.", "Still, it can remember values, react to clicks, show lists, load data and check forms. Pick one to see the whole screen.")}
<div class="show" id="show"><div class="show-list" role="tablist" aria-label="What a screen can do">${FEATURES.map((f, i) => `<button type="button" class="show-tab${i ? "" : " on"}" role="tab" id="show-t${i}" aria-controls="show-p${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}"><span class="show-h">${esc(f.title)}</span><span class="show-n">${num(i)}</span><span class="show-p">${esc(f.text)}</span><span class="show-bar" aria-hidden="true"></span></button>`).join("")}</div>
<div class="soft s3"><div class="show-code">${FEATURES.map((f, i) => `<div class="show-pane" role="tabpanel" id="show-p${i}" aria-labelledby="show-t${i}"${i ? " hidden" : ""}><div class="fname"><span class="show-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="show-file">${esc(f.file)}</span><a href="${f.href}">Learn how ${ARROW}</a></div><pre><code>${highlight(f.code, "json")}</code></pre></div>`).join("")}</div></div></div></div>
<div class="band"><div class="split"><div class="split-l"><div>${tag("Your AI")}<h2>Set it up with the AI you use.</h2><p>Any model that can write JSON can write AGUI. The agent reads one skill file, and the compiler tells it how to fix its mistakes.</p>${ink("/ai-agents", "Set it up")}</div></div>
<div class="split-r cells quad">${AGENTS.map((a, i) => `<a class="cell" href="${a.href}">${cardIcon(AGENT_ICONS[i % AGENT_ICONS.length])}<h3>${esc(a.title)}</h3><p>${esc(a.text)}</p><b>${esc(a.cta)}</b></a>`).join("")}</div></div></div>
<div class="band"><div class="soft s4 bench dk">${tag("Benchmarks")}<h2>Less to write. Less to wait for.</h2><p>The same UI tasks, written by the same model as AGUI, as React JSX and as HTML. Every number comes from a script in this repository.</p>
<div class="bx" id="bx"><div class="bx-tabs" role="tablist" aria-label="Benchmarks">${BENCH.map((b, i) => `<button type="button" class="bx-tab${i ? "" : " on"}" role="tab" id="bx-t${i}" aria-controls="bx-p${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${esc(b.tab)}</button>`).join("")}</div>
${BENCH.map((b, i) => { const max = Math.max(...b.rows.map((r) => r.value)); return `<div class="bx-pane" role="tabpanel" id="bx-p${i}" aria-labelledby="bx-t${i}"${i ? " hidden" : ""}><div class="bx-title">${esc(b.title)} <span>${b.better === "lower" ? "Lower is better" : "Higher is better"}</span></div>${b.rows.map((r, k) => `<div class="bx-row${k ? "" : " win"}"><span class="bx-name">${esc(r.name)}</span><span class="bx-track"><i style="--w:${(r.value / max * 100).toFixed(1)}%"></i></span><span class="bx-val">${esc(r.shown)}</span></div>`).join("")}<p class="bx-note">${esc(b.note)}</p></div>`; }).join("")}</div>
<a class="more" href="/benchmarks">How we measured, and where AGUI is not better ${ARROW}</a></div></div>
<div class="band">${head("The difference", "What changes when<br>the AI writes AGUI.", "Instead of asking the AI for React or HTML code.", ink("/when-to-use", "When it is a good fit"))}
<div class="vs"><table><thead><tr><th><span class="sr">What</span></th><th>AI writes HTML or React</th><th>AI writes AGUI</th></tr></thead><tbody>${COMPARE.map(([a, b, c]) => `<tr><th scope="row">${esc(a)}</th><td><div>${CROSS}<span>${esc(b)}</span></div></td><td><div>${CHECK}<span>${esc(c)}</span></div></td></tr>`).join("")}</tbody></table></div></div>
<div class="end dk"><h2>Make your first screen<br>in five minutes.</h2><p>Install the <code>agui</code> command, then run <code>agui init my-app</code>.</p>
${installBox("end")}
<div class="cta">${go("/getting-started", "Quickstart")}<a class="btn-s" href="/playground">Try it in the browser</a></div></div>
</section>`;
html += home;

for (const g of groups) for (const p of pages.filter((x) => x.group === g)) {
  const src = p.slug === "agent-skill" ? "skills/agui/SKILL.md" : `site/content/${p.slug}.md`;
  html += `<section class="page doc" data-page="${p.slug}" data-cat="${SEC_LABEL[SEC_OF[g]]}" data-sec="${SEC_OF[g]}" data-title="${esc(p.title)}" data-src="${src}"><div class="ph"><h1>${esc(p.title)}</h1><p class="d">${esc(p.desc)}</p></div><div class="prose">${md(p.body)}</div></section>`;
}
// ---- benchmarks (numbers measured in this repo; sources are named on the page) ----
// One chart per group of measures, like the home benchmark: every measure is scaled on its own, AGUI is drawn in the brand
// gradient and the others in grey, each bar named. The winner of each measure is the brightest value.
type Arm = { name: string; value: number; shown: string; agui?: boolean };
const chart = (title: string, better: "lower" | "higher", metrics: { label: string; rows: Arm[] }[], note = "") =>
  `<div class="bx bx-doc"><div class="bx-title">${title} <span>${better === "lower" ? "Lower is better" : "Higher is better"}</span></div>${metrics.map((m) => {
    const max = Math.max(...m.rows.map((r) => r.value)), best = better === "lower" ? Math.min(...m.rows.map((r) => r.value)) : max;
    return `<div class="bx-m">${metrics.length > 1 ? `<div class="bx-ml">${m.label}</div>` : ""}${m.rows.map((r) => `<div class="bx-row${r.agui ? " win" : ""}${r.value === best ? " best" : ""}"><span class="bx-name">${esc(r.name)}</span><span class="bx-track"><i style="--w:${Math.max(1.5, r.value / max * 100).toFixed(1)}%"></i></span><span class="bx-val">${esc(r.shown)}</span></div>`).join("")}</div>`;
  }).join("")}${note ? `<p class="bx-note">${note}</p>` : ""}</div>`;
const A = (value: number, shown: string): Arm => ({ name: "AGUI", value, shown, agui: true });
const T = (value: number, shown: string): Arm => ({ ...A(value, shown), name: "TextDSL" });
const O = (name: string, value: number, shown: string): Arm => ({ name, value, shown });

const bp = `<section class="page" data-page="benchmarks" data-cat="Get started" data-sec="start" data-title="Benchmarks" data-path="eval/README.md · eval/dsl.ts · tools/bench-runtime.ts"><div class="ph"><div class="stats">measured in this repository</div><h1>Benchmarks</h1><p class="d">Does AGUI really save tokens, time and money? And how does the runtime behave in the browser? Every number on this page was measured by a script in this repository. Where AGUI is not better, this page says so.</p></div>
<div class="prose"><h2 class="rh">In plain words</h2>
<ul><li><b>Tokens</b> are the pieces of text an AI model reads and writes. You pay for them, and writing them takes time. Fewer tokens means a cheaper and faster answer.</li><li><b>Speed</b> here is how long the browser takes to build a screen and to react to a click. It is measured in milliseconds (1 ms = a thousandth of a second).</li><li><b>Memory</b> is how much of the browser's JavaScript heap the screen uses, in MB.</li></ul>
<aside class="note" data-hue="green"><b>Short answer.</b> AGUI wins on what an AI agent writes. In the newest run (22 Dec, Sonnet, 30 tasks) AGUI wrote <b>24% fewer output tokens than HTML and 18% fewer than React JSX</b>, and the answer came about 16% sooner. Cost fell less (8% and 5%), because AGUI's prompt carries the list of components. An earlier run (16 Dec, against HTML only, with an older prompt) showed about half the tokens; both are below. With <b>TextDSL</b>, the short way an agent writes AGUI now, the model wrote <b>72% fewer output tokens than with AGUI JSON for a new page and 93% fewer for a change</b> (31 Dec, two small Gemini models), and about as many pages worked. The browser runtime is <b>slower than a plain JavaScript renderer</b> on a screen of 10,000 parts (70 against 57 ms) and uses more memory; it is built to be a small download, and one click still takes 0.3 ms. AGUI does not claim to be a faster UI engine than React or Solid, and no benchmark here compares against them.</aside></div>
<div class="gap">
<div class="prose"><h2 class="rh">1. Tokens, cost and time: AGUI vs React JSX vs HTML (22 Dec 2026)</h2><p>Same 30 UI tasks, same model (Sonnet), one run, all three arms side by side. AGUI answers with an AGUI JSON document (checked by the compiler; all 30 were valid on the first try), JSX with one React component file using hooks and Tailwind classes, HTML with a full page using Tailwind. Nothing compiles the JSX or HTML answers, so for them "valid" only means the right kind of file came back. Command: <code>node eval/run.ts --gens agui,html,jsx --model sonnet</code>.</p></div>
${chart("Per task, average", "lower", [
  { label: "Output tokens (what the model writes)", rows: [A(998, "998"), O("React JSX", 1218, "1,218"), O("HTML + Tailwind", 1311, "1,311")] },
  { label: "Time per task", rows: [A(9.8, "9.8 s"), O("React JSX", 11.6, "11.6 s"), O("HTML + Tailwind", 11.7, "11.7 s")] },
  { label: "Cost per task", rows: [A(0.0181, "$0.0181"), O("React JSX", 0.019, "$0.0190"), O("HTML + Tailwind", 0.0197, "$0.0197")] },
], "Real averages of the 30 runs. Cost includes AGUI's longer prompt.")}
<div class="tw"><table><thead><tr><th>Measure, per task</th><th>AGUI</th><th>React JSX</th><th>HTML + Tailwind</th></tr></thead><tbody>
<tr><td>Output tokens</td><td><b>998</b></td><td>1,218 (AGUI −18%)</td><td>1,311 (AGUI −24%)</td></tr>
<tr><td>Cost</td><td><b>$0.0181</b></td><td>$0.0190 (AGUI −5%)</td><td>$0.0197 (AGUI −8%)</td></tr>
<tr><td>Seconds</td><td><b>9.8</b></td><td>11.6 (AGUI −16%)</td><td>11.7 (AGUI −16%)</td></tr></tbody></table></div>
<div class="prose"><h2 class="rh">2. Tokens, cost and time: AGUI JSON vs HTML + Tailwind (16 Dec 2026)</h2><p>Same 30 UI tasks, same model (Sonnet), run through the <code>claude</code> command. AGUI answers with an AGUI JSON document, the other arm with a full HTML page using Tailwind. Source: <code>eval/results/2026-12-16T23-52-51-401Z/summary.md</code>.</p></div>

${chart("Per task, average", "lower", [
  { label: "Output tokens (what the model writes)", rows: [A(654, "654"), O("HTML + Tailwind", 1321, "1,321")] },
  { label: "Time per task", rows: [A(8.7, "8.7 s"), O("HTML + Tailwind", 12.2, "12.2 s")] },
  { label: "Cost per task", rows: [A(0.0127, "$0.0127"), O("HTML + Tailwind", 0.0192, "$0.0192")] },
], "Real averages of the 30 runs.")}
<div class="tw"><table><thead><tr><th>Measure</th><th>AGUI</th><th>HTML + Tailwind</th><th>Difference</th></tr></thead><tbody>
<tr><td>Output tokens per task</td><td>654</td><td>1,321</td><td><b>−50%</b></td></tr>
<tr><td>Cost per task</td><td>$0.0127</td><td>$0.0192</td><td><b>−34%</b></td></tr>
<tr><td>Seconds per task</td><td>8.7</td><td>12.2</td><td><b>−29%</b></td></tr>
<tr><td>Input tokens per task (the prompt)</td><td>about 6.0k</td><td>about 4.4k</td><td>+36% (AGUI must describe its components)</td></tr></tbody></table></div>
<aside class="note" data-hue="amber">AGUI's prompt is longer because the model needs the list of components. That cost is already inside the cost row above. Output is what is slow and expensive, so the saving still wins.</aside>
<div class="prose"><h2 class="rh">3. TextDSL against JSON: two ways to write the same AGUI page (31 Dec 2026)</h2><p>An agent can write AGUI as JSON, or as <a href="/reference-text">TextDSL</a>, which AGUI turns into the same JSON file. Here the same model got the same task and the same list of components, and answered in both. When the compiler refused an answer, the model got the messages and tried again, up to 3 times; those tokens are counted. 24 new pages and 10 changes, with <code>gemini-3.1-flash-lite</code> (every task twice) and <code>gemini-3.5-flash-lite</code> (stopped early by the daily limit of a free key: 42 of 48 new pages and 10 of 20 changes). For a change, the JSON side writes the whole page again and the TextDSL side writes only what differs, as <code>agui_edit</code> does.</p></div>
${chart("A new page, average", "lower", [
  { label: "Output tokens (what the model writes)", rows: [T(214, "214"), O("JSON", 761, "761")] },
  { label: "Time until the page compiles", rows: [T(2.65, "2.7 s"), O("JSON", 3.95, "4.0 s")] },
  { label: "Cost of 1,000 pages", rows: [T(3.0, "$3.00"), O("JSON", 3.92, "$3.92")] },
], "90 pages for each side, both models together. Retries and the whole prompt are counted.")}
${chart("A change to a page, average", "lower", [
  { label: "Output tokens (what the model writes)", rows: [T(102, "102"), O("JSON", 1558, "1,558")] },
  { label: "Time until the change is accepted", rows: [T(1.16, "1.2 s"), O("JSON", 2.84, "2.8 s")] },
  { label: "Cost of 1,000 changes", rows: [T(2.34, "$2.34"), O("JSON", 5.13, "$5.13")] },
], "30 changes for each side, both models together.")}
<div class="tw"><table><thead><tr><th>Measure</th><th>New page: TextDSL</th><th>New page: JSON</th><th>Change: TextDSL</th><th>Change: JSON</th></tr></thead><tbody>
<tr><td>Accepted on the first try</td><td>67 / 90</td><td><b>68 / 90</b></td><td>29 / 30</td><td><b>30 / 30</b></td></tr>
<tr><td>Accepted in the end</td><td>89 / 90</td><td><b>90 / 90</b></td><td>30 / 30</td><td>30 / 30</td></tr>
<tr><td>The change is the one that was asked for</td><td>–</td><td>–</td><td>29 / 30</td><td><b>30 / 30</b></td></tr>
<tr><td>Works when a script clicks it</td><td>73 / 81</td><td>70 / 81</td><td>–</td><td>–</td></tr>
<tr><td>Output tokens</td><td><b>214</b> (−72%)</td><td>761</td><td><b>102</b> (−93%)</td><td>1,558</td></tr>
<tr><td>Input tokens</td><td>9,593 (+8%)</td><td><b>8,868</b></td><td><b>8,033</b> (−6%)</td><td>8,537</td></tr>
<tr><td>Seconds</td><td><b>2.7</b> (−33%)</td><td>4.0</td><td><b>1.2</b> (−59%)</td><td>2.8</td></tr>
<tr><td>Cost of 1,000</td><td><b>$3.00</b> (−23%)</td><td>$3.92</td><td><b>$2.34</b> (−54%)</td><td>$5.13</td></tr></tbody></table></div>
<div class="tw"><table><thead><tr><th>Each model alone</th><th>First try: TextDSL</th><th>First try: JSON</th><th>Output: TextDSL</th><th>Output: JSON</th><th>Cost of 1,000: TextDSL</th><th>Cost of 1,000: JSON</th></tr></thead><tbody>
<tr><td>3.1, new page</td><td>31 / 48</td><td>33 / 48</td><td>224</td><td>746</td><td>$3.05</td><td>$3.47</td></tr>
<tr><td>3.5, new page</td><td>36 / 42</td><td>35 / 42</td><td>202</td><td>779</td><td>$2.95</td><td>$4.42</td></tr>
<tr><td>3.1, change</td><td>20 / 20</td><td>20 / 20</td><td>97</td><td>1,558</td><td>$2.09</td><td>$4.47</td></tr>
<tr><td>3.5, change</td><td>9 / 10</td><td>10 / 10</td><td>111</td><td>1,558</td><td>$2.84</td><td>$6.46</td></tr></tbody></table></div>
<aside class="note" data-hue="amber"><b>Where TextDSL is not better.</b> It does not make the model more correct: about as many pages are accepted on the first try, one page never compiled, and one change put a line in the wrong place. A new page needs a little more input. The saving is in what the model writes, and so in time and cost. The cost falls less than the output because most of it is the prompt.</aside>
<div class="prose"><p><b>What this test leaves out.</b> Two small models from one company, one or two runs for each task, and a free key whose waiting times go up and down. Each try is one call with the whole prompt, not a real agent that calls tools many times. An agent that edits a JSON file with its own editor writes less than the whole page, so for changes the gap would be smaller there. The click test uses the scenarios of <code>eval/behaviour.json</code> and <code>eval/behaviour.lists.json</code> on pages that compiled in both ways; two tasks (a dialog and a side menu) are left out, because the script cannot see their panel in either. A difference of 3 in 81 is too small to mean anything. Command: <code>node eval/dsl.ts --model gemini-3.1-flash-lite --reps 2</code>, with a Gemini key in <code>GEMINI_API_KEY</code>; <code>--sum</code> prints the table again.</p></div>
<div class="prose"><h2 class="rh">4. Correctness: does the screen actually work?</h2><p>A smaller test with the Haiku model: 15 UI scenarios, 3 runs each, then a script clicks and types in a real browser and checks what happens (source: README, Evidence).</p></div>

${chart("Scenarios that behave correctly, out of 45", "higher", [{ label: "Correct behaviour", rows: [A(45, "45 / 45"), O("HTML + JS", 39, "39 / 45")] }], "In this test AGUI used about 27% fewer output tokens as well.")}
<div class="prose"><h2 class="rh">5. Speed and memory in the browser</h2><p>One screen with 10,000 text nodes and 1,000 pieces of state, in headless Chrome, median of 7 runs, script time only (no layout or painting). Both start from the text of the built file. It compares the Rust runtime (wasm) with <code>tools/preview/render.js</code>, a <b>simple reference renderer written in JavaScript, not a tuned one</b>. Command: <code>node tools/bench-runtime.ts 10000 7</code>. Measured on 31 December 2026 with AGUI 0.3.2 on one laptop: the middle one of three such measurements. The one click is the average of 20, and memory is counted after the browser has cleaned up.</p><p><b>JSON or TextDSL makes no difference here.</b> AGUI turns TextDSL into the same JSON file before anything is built. We built a page of 1,502 nodes from both: the two built files are the same, byte for byte. So the numbers below are for both.</p></div>

${chart("Browser work", "lower", [
  { label: "Build the 10,000-node screen", rows: [{ ...A(70.4, "70.4 ms"), name: "AGUI (wasm)" }, O("JS reference", 57.4, "57.4 ms")] },
  { label: "1,000 state changes from one click", rows: [{ ...A(15.5, "15.5 ms"), name: "AGUI (wasm)" }, O("JS reference", 9.8, "9.8 ms")] },
  { label: "One click, one state change", rows: [{ ...A(0.29, "0.29 ms"), name: "AGUI (wasm)" }, O("JS reference", 0.01, "0.01 ms")] },
], "Here AGUI is slower than the simple JavaScript. Since 0.3.0 its runtime is built to be small, not fast: a page downloads less and shows sooner, but a screen this big takes longer to build. 0.3.2 reads the built file once instead of twice: the same measurement gave 83.2 ms with 0.3.1. For a small screen of 200 nodes there is no difference.")}
${chart("Memory", "lower", [{ label: "JS heap after build and clicks", rows: [{ ...A(8.5, "8.5 MB"), name: "AGUI (wasm)" }, O("JS reference", 4.4, "4.4 MB")] }], "This counts the JavaScript heap only. The wasm module's own memory is separate and is not included.")}
<div class="tw"><table><thead><tr><th>Measure</th><th>JS reference</th><th>AGUI runtime</th><th>Reading</th></tr></thead><tbody>
<tr><td>Build the screen</td><td>57.4 ms</td><td>70.4 ms</td><td>AGUI about 23% slower with 10,000 nodes, about 1 thousandth of a millisecond for each</td></tr>
<tr><td>1,000 state writes in one handler</td><td>9.8 ms</td><td>15.5 ms</td><td>AGUI about 58% slower on this extreme case</td></tr>
<tr><td>Single update</td><td>0.01 ms</td><td>0.29 ms</td><td>Both far below one frame (16 ms)</td></tr>
<tr><td>JS heap</td><td>4.4 MB</td><td>8.5 MB</td><td>AGUI uses more</td></tr>
<tr><td>Runtime download</td><td>small script</td><td>114 KB gzip (wasm), or 159 KB with the function <code>matches</code>; this test used the bigger one</td><td>One-time download, cached after that</td></tr></tbody></table></div>
<div class="prose"><h2 class="rh">What these numbers do not show</h2>
<ul><li>The speed test compares AGUI with a simple JavaScript renderer, <b>not with React, Solid or Svelte</b>. Those comparisons are planned and not done.</li><li>The memory number is the JS heap only. Wasm memory and the browser's own DOM memory are not included.</li><li>The token tests against JSX and HTML use one model and one registry (9 components). The harder 20-task set and the Haiku runs are in <code>eval/README.md</code>; read them as evidence, not proof.</li><li>Fewer tokens only matter if the result is as good. That is why sections 3 and 4 check behaviour, and the compiler checks every document before it runs.</li><li>"Valid" for the HTML arm only means an HTML page came back. Nothing can check it the way the AGUI compiler checks AGUI.</li></ul>
<h2 class="rh">Run it yourself</h2></div>
<div class="code"><div class="cb"><button class="cbtn" type="button">Copy</button></div><pre><code>cargo build --release
./packages/web/build.sh
node tools/bench-runtime.ts 10000 7      # speed + memory in Chrome
node eval/run.ts --limit 3               # tokens, cost, time (needs the claude CLI)
GEMINI_API_KEY=... node eval/dsl.ts --model gemini-3.1-flash-lite --reps 2   # TextDSL against JSON</code></pre></div>
</div></section>`;

html += bp;
html += `<section class="page" data-page="playground" data-title="Playground"><div class="ph"><div class="stats">compiler + runtime in your browser</div><h1>Playground</h1><p class="d">Write AGUI JSON on the left and see the real UI on the right. The same Rust compiler that powers the <code>agui</code> command checks every keystroke, and nothing is sent anywhere.</p></div><div id="pg-host"></div></section>`;

html += `<section class="page" data-page="ai" data-title="AI Playground"><div class="ph"><div class="stats">prompt in, AGUI JSON and a live UI out</div><h1>AI Playground</h1><p class="d">Describe a screen in words. A model writes the AGUI JSON, the real compiler checks it, and when it finds a mistake the model gets the errors and fixes its own document. You get the preview and the JSON.</p></div><div id="ai-host"></div></section>`;

html += `<section class="page" data-page="components" data-cat="Components" data-sec="components" data-title="Native vs solidUI"><div class="ph"><div class="stats">2 component sets</div><h1>Native vs solidUI</h1><p class="d">AGUI ships two component sets. A document is written for one of them, and the compiler checks it against that set. Pick the one that matches the look you want.</p></div><div class="gap">
<div class="two">${Object.values(REGS).map((r) => `<a class="setcard" href="/components/${r.key}"><span class="chip ${r.key}">${r.label}</span><b>${ENTRIES[r.key].length} components</b><p>${esc(r.blurb)}</p><div class="mini">${ENTRIES[r.key].slice(0, 14).map((e) => `<code>${e.name}</code>`).join(" ")} …</div></a>`).join("")}</div>
<div class="prose"><h2>How they differ</h2><div class="tw"><table><thead><tr><th></th><th>Native (<code>minimal-ui</code>)</th><th>solidUI (<code>solidui</code>)</th></tr></thead><tbody>
<tr><td>Components listed</td><td>${nNative}, all drawn live</td><td>${nSolid}, the whole solidUI library; ${REGS.solidui.gallery.items.length} of them drawn live through AGUI</td></tr>
<tr><td>Look</td><td>Plain system look: system font, blue accent, platform-style controls</td><td>solidUI look: tokens, themes, rounded surfaces, animations</td></tr>
<tr><td>Drawn with</td><td>Plain DOM (<code>impl-minimal.js</code>), no library</td><td>The real solidUI Solid components</td></tr>
<tr><td>Text components</td><td><code>content</code> prop (<code>Text</code>, <code>Heading</code>)</td><td><code>text</code> prop</td></tr>
<tr><td>Good for</td><td>Apps with no component library, tests, a registry to copy from</td><td>Real product UI on top of an existing library</td></tr></tbody></table></div>
<aside class="note">Both use the same language: state, bindings, expressions, actions, lists and API calls are identical. Only the component names, props and look differ. A document written for <code>solidui</code> will not compile against <code>minimal-ui</code> (the error says so), because the registry is what an agent is allowed to use.</aside></div></div></section>`;

const codeBlock = (code: string, lang = "js") => `<div class="code"><div class="cb"><button class="cbtn" type="button">Copy</button></div><pre><code>${highlight(code, lang)}</code></pre></div>`;
const md1 = (t: string) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>");
const TYPE_CHIPS = (props: CatalogEntry["props"]) => props.slice(0, 6).map((p) => `<span class="chipx">${esc(p.name)}: ${esc(p.type.length > 26 ? p.type.slice(0, 24) + "…" : p.type)}</span>`).join("");
const COPY_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const LIVE_SITE = "https://solid-ui-eta.vercel.app/components/";

for (const r of Object.values(REGS)) {
  const es = ENTRIES[r.key];
  navAcc += `<details class="acc" data-set="${r.key}" data-sec="components"><summary><span class="sumt">${r.key === "solidui" ? `<svg width="16" height="16" viewBox="0 0 32 32" fill="none" aria-hidden="true"><defs><linearGradient id="sulg" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="var(--color-primary-500)"/><stop offset="100%" stop-color="var(--color-primary-700)"/></linearGradient></defs><rect x="1.5" y="1.5" width="29" height="29" rx="7.5" fill="url(#sulg)"/><path d="M 21.5 11 C 21.5 8.8 19.2 7.5 16 7.5 C 12.6 7.5 10.5 9.2 10.5 11.7 C 10.5 14.3 13 15.4 16 16.2 C 19.2 17 21.7 18.2 21.7 21 C 21.7 23.6 19.3 25 15.8 25 C 12.5 25 10.3 23.7 10.3 21.5" stroke="#fcfaf5" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22.5" cy="9.5" r="1.4" fill="#fcfaf5" fill-opacity=".85"/></svg>` : ic("grid", 16)}<span>${r.label}</span></span><span class="pill ${r.key === "native" ? "teal" : "green"}">${es.length}</span><svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg></summary>`;
  navAcc += navLink(`/components/${r.key}`, `components/${r.key}`, `${r.label} overview`, null, es.length, `data-grp="${r.key}" hidden`, "");
  let ovp = `<section class="page" data-page="components/${r.key}" data-cat="Components" data-sec="components" data-title="${r.label} overview"><div class="ph"><div class="row"><div><div class="stats">${es.length} components · ${new Set(es.map((e) => e.cat)).size} categories · registry ${r.registry}</div><h1>${r.label} components</h1><p class="d">${esc(r.blurb)}</p></div><input class="filter" data-filter placeholder="Filter ${r.label} components…" aria-label="Filter"></div></div><div class="catalog">`;
  for (const cat of CATS) {
    const inCat = es.filter((e) => e.cat === cat); if (!inCat.length) continue;
    navAcc += `<div class="cat" data-hue="${CHUE[CATS.indexOf(cat)]}" data-grp="${r.key}"><span>${cat}</span><span class="pill">${inCat.length}</span></div>`;
    ovp += `<h2 class="cat-grp rh" data-hue="${CHUE[CATS.indexOf(cat)]}" data-count="${inCat.length}">${esc(cat)}</h2><div class="cgrid">`;
    for (const e of inCat) {
      navAcc += `<a class="leaf" href="/components/${r.key}/${e.key}" data-v="components/${r.key}/${e.key}" data-title="${esc(e.name)}" data-q="${q(e.name, e.agui ?? "", r.label, cat)}" data-grp="${r.key}"><span class="t">${esc(e.name)}</span>${e.agui ? '<i class="dotlive" title="Runs live through AGUI"></i>' : ""}</a>`;
      const lc = e.agui ? r.manifest[e.agui] : null, it = e.agui ? r.gallery.items.find((x) => x.name === e.agui) : null;
      const summary = e.cd?.summary ?? lc?.semantics ?? "";
      const lprops = Object.entries(lc?.props ?? {}), evs = Object.entries(lc?.events ?? {});
      const chipHtml = r.key === "solidui" && e.cd ? TYPE_CHIPS(e.cd.props) : lprops.map(([n, p]) => `<span class="chipx">${n}: ${p.enum ? "enum" : p.type ?? "any"}${p.required ? "" : "?"}</span>`).join("");
      const nProps = e.cd ? e.cd.props.length : lprops.length;
      ovp += `<a href="/components/${r.key}/${e.key}" data-q="${q(e.name, summary, r.label)}" class="cat-wrap ccard"><div class="cc-top"><span class="cc-name">${esc(e.name)}</span><span class="cc-n">${nProps}</span></div><p>${md1(summary)}</p><div class="cc-foot">${e.agui ? '<i class="dotlive"></i>live in AGUI' : esc(e.cd?.sourcePath ?? "")}</div></a>`;

      // ---- the component page ----
      const other = REGS[r.key === "native" ? "solidui" : "native"], otherE = e.agui ? ENTRIES[other.key].find((x) => x.agui === e.agui) : null;
      const allow = lc?.children?.allow;
      const childRule = allow === undefined || allow === "none" ? "cannot contain other components" : allow === "any" ? "can contain any components" : "can contain: " + ([] as string[]).concat(allow).join(", ");
      const solidMan = r.key === "native" ? "registry/minimal-ui/manifest.json" : "vendor/solidui/manifest.json";
      let livePart;
      if (it) { const controls = lprops.filter(([n, p]) => (p.enum || p.type === "boolean") && !["open", "checked", "value", "indeterminate", "align"].includes(n)).slice(0, 3).map(([n, p]) => ({ prop: n, options: p.enum ?? [false, true], def: p.default })); lives.push({ code: it.code, title: it.name, reg: r.key, controls }); livePart = `<div data-live="${lives.length - 1}" data-kind="comp"></div><template class="cat"><div class="gap"><div class="cat-item"><div class="cat-name mono">${esc(e.agui!)}</div><p>${esc(lc!.semantics ?? "")}</p><div class="chips">${lprops.map(([n, p]) => `<span class="chipx">${n}: ${p.enum ? "enum" : p.type ?? "any"}${p.required ? "" : "?"}</span>`).join("")}${evs.map(([n]) => `<span class="chipx ev">on ${n}</span>`).join("")}</div></div>${e.cd ? `<div class="nh2">Usage in solidUI (TypeScript)</div>${codeBlock(e.cd.usageCode)}` : ""}</div></template>`; }
      else {
        // no live example: this is a solidUI library component, so it has a catalog entry
        const cd = e.cd!;
        const jc = e.cd?.jsonCode ? (typeof e.cd.jsonCode === "string" ? e.cd.jsonCode : JSON.stringify(e.cd.jsonCode, null, 2)) : null;
        livePart = `<div class="stabs"><div class="tabbar"><div class="tabs"><button class="on" type="button">JSON</button><button type="button">Catalog</button><button type="button">Preview Catalog</button></div><span class="hint"><a href="${LIVE_SITE}${cd.slug}" target="_blank" rel="noopener">Open in solidUI ↗</a> &nbsp; &lt;${esc(e.name)} /&gt;</span></div>
<div class="panel sp">${jc ? `<div class="jnote">This is the JSON the solidUI JSON renderer reads. It is not an AGUI document: AGUI documents use <code>kind</code> and <code>name</code> (see the components that show <b>live in AGUI</b>).</div>${codeBlock(jc, "json")}` : `<div class="empty-note"><b>No JSON example yet.</b><p>${esc(e.name)} is part of the solidUI library but has no AGUI registry entry under this name, so there is no AGUI JSON document for it.</p>${COVERED_BY[e.name] ? `<p>${COVERED_BY[e.name]}</p>` : ""}</div>`}</div>
<div class="panel sp" hidden><div class="nh2" style="padding:12px 16px 0">Usage in solidUI (TypeScript)</div>${codeBlock(cd.usageCode)}</div>
<div class="panel sp" hidden><div class="empty-note"><b>Not in the AGUI registry yet</b><p>A live preview here needs a registry entry: a short description of ${esc(e.name)}'s props, plus a plain-DOM or solidUI implementation. Until then this page documents the real component: how to import it, how it behaves and every prop.</p><p><a class="btn-o" href="${LIVE_SITE}${cd.slug}" target="_blank" rel="noopener">See it running on the solidUI site ↗</a></p></div></div></div>`;
      }
      const reqs = lprops.filter(([, p]) => p.required).map(([n]) => n), opts = lprops.filter(([, p]) => !p.required).map(([n]) => n);
      const aguiNotes = lc ? [
        `In an AGUI document: ${reqs.length ? `set <code>${reqs.join("</code>, <code>")}</code> (required)` : "no prop is required"}${opts.length ? `${reqs.length ? "; optional: " : "; optional props: "}<code>${opts.join("</code>, <code>")}</code>` : ""}. Props can be plain values, bindings to state or expressions.`,
        `In an AGUI document ${e.agui} ${childRule}.`,
        ...(evs.length ? evs.map(([n, ev]) => `AGUI event <code>${n}</code>: ${esc(ev.description ?? "")}${Object.keys(ev.payload ?? {}).length ? ` Read it with <code>{"bind": "event.${Object.keys(ev.payload!)[0]}"}</code>.` : ""}`) : [`${e.agui} sends no events in AGUI.`]),
        ...(otherE ? [`Also in ${other.label}: <a href="/components/${other.key}/${otherE.key}">${esc(otherE.name)} (${other.label})</a>, with its own look.`] : []),
      ] : [];
      const notes = [...(e.cd ? e.cd.details.map(md1) : [esc(lc?.semantics ?? "")]), ...aguiNotes];
      const snippet = e.agui ? `{ "kind": "component", "name": "${e.agui}" }` : null;
      const importSec = `<div class="notes"><div class="nh"><h2 class="rh"><span>Import</span></h2><i style="font-style:normal">Click icon to copy</i></div><div class="nb" style="padding:14px 18px">${e.cd ? `<div class="impl"><code>${highlight(e.cd.importStatement, "js")}</code><button class="cbtn imp-copy" type="button" aria-label="Copy" data-copy="${esc(e.cd.importStatement)}">${COPY_SVG}</button></div><div class="chips" style="margin-top:12px">${e.cd.exports.map((x) => `<span class="chipx g">${esc(x)}</span>`).join("")}</div>` : ""}${snippet ? `<div class="lab2">In an AGUI document</div><div class="impl"><code>${esc(snippet)}</code><button class="cbtn imp-copy" type="button" aria-label="Copy" data-copy='${esc(snippet)}'>${COPY_SVG}</button></div>` : ""}</div></div>`;
      const detailSec = `<div class="notes"><div class="nh"><h2 class="rh" data-count="${notes.length}"><span>Details &amp; Behavior</span></h2><span class="pill">${notes.length} notes</span><i style="margin-left:auto;font-style:normal;font-family:var(--font-mono);font-size:12px;color:var(--color-text-tertiary)">${esc(e.cat)}</i></div><div class="nb">${notes.map((n, k) => `<div class="nr"><span class="n">${k + 1}</span><span>${n}</span></div>`).join("")}<div class="three" style="margin:14px 0 4px"><div class="box"><small>Reactivity</small><b>${r.key === "native" ? "Rust runtime" : "Solid 2.0 Fine-Grained"}</b><span>${r.key === "native" ? "Changes only the props that changed; no page re-render." : "Reads props lazily in JSX and memos without destructuring."}</span></div><div class="box"><small>Theming</small><b>${r.key === "native" ? "System look" : "7 Presets · Dark &amp; Light"}</b><span>${r.key === "native" ? "Plain DOM with system fonts and controls." : "Uses semantic CSS variables and _CN merging."}</span></div><div class="box"><small>Source path</small><b class="mono" style="font-size:12.5px;word-break:break-all">${esc(e.cd?.sourcePath ?? solidMan)}</b><span>${e.cd ? `${e.cd.exports.length} exported symbols.` : "components." + e.agui}</span></div></div></div></div>`;
      const apiTable = (rows: string[], head: string) => `<div class="tw" style="border:0;border-radius:0"><table><thead><tr><th>${head}</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
      const catRows = (e.cd?.props ?? []).map((p) => `<tr><td class="mono">${esc(p.name)}</td><td class="mono ty">${esc(p.type)}</td><td class="mono">${p.defaultVal ? esc(p.defaultVal) : "–"}</td><td>${md1(p.description)}</td></tr>`);
      const aguiRows = lprops.map(([n, p]) => `<tr><td class="mono">${n}${p.required ? " *" : ""}</td><td class="mono ty">${esc(p.enum ? p.enum.map((x) => JSON.stringify(x)).join(" | ") : p.type ?? "")}</td><td class="mono">${p.default === undefined ? "–" : esc(JSON.stringify(p.default))}</td><td>${esc(p.description ?? "")}</td></tr>`);
      const apiCount = catRows.length || aguiRows.length;
      const apiSec = `<div class="notes"><div class="nh"><h2 class="rh" data-count="${apiCount}"><span>API &amp; Props</span></h2><i></i></div>${catRows.length ? apiTable(catRows, "Prop / Member") : ""}${aguiRows.length ? `<div class="nh2">${catRows.length ? "Props an AGUI document can set" : "Props"}</div>${apiTable(aguiRows, "Prop")}<p class="muted" style="padding:0 18px 12px;margin:0">* required. A prop can also be a binding to state or an expression.</p>` : ""}${apiCount ? "" : `<p class="muted" style="padding:14px 18px">${esc(e.name)} has no documented props.</p>`}</div>`;
      const prevNext = es.indexOf(e);
      html += `<section class="page" data-page="components/${r.key}/${e.key}" data-cat="${r.label} components" data-sec="components" data-title="${esc(e.name)}" data-path="${esc(e.cd?.sourcePath ?? solidMan)}" data-set="${r.key}"><div class="ph"><div class="row"><div><div class="stats" data-hue="${CHUE[CATS.indexOf(e.cat)]}">${esc(e.cat)} · ${r.label}</div><h1>${esc(e.name)}</h1><p class="d">${md1(summary)}</p></div><div class="pnb"></div></div></div>
<h2 class="rh sr"><span>Preview &amp; Code</span></h2>${livePart}
<div class="gap" style="margin-top:20px">${importSec}${detailSec}${apiSec}</div>
<div class="railx" hidden><h6>Quick info</h6><div>Category <b>${esc(e.cat)}</b></div>${e.cd ? `<div>Exports <b>${e.cd.exports.length}</b></div><div>Props <b>${e.cd.props.length}</b></div>` : `<div>Props <b>${lprops.length}</b></div>`}<div>Live in AGUI <b>${e.agui ? "yes" : "not yet"}</b></div></div></section>`;
    }
    ovp += `</div>`;
  }
  navAcc += `</details>`;
  html += ovp + `</div></section>`;
}
html += `<section class="page" data-page="notfound" data-title="Not found"><div class="ph"><h1>Page not found</h1><p class="d">There is no such page. <a href="/">Back to the home page</a>.</p></div></section>`;

const samples = [
  { reg: "solidui", name: "A button", code: '{\n  "specVersion": "1",\n  "root": {\n    "kind": "component",\n    "name": "Button",\n    "props": { "label": "Press me" }\n  }\n}' },
  ...lists.items.map((d) => ({ reg: "solidui", name: d.name, code: d.code })),
  ...REGS.solidui.gallery.items.map((i) => ({ reg: "solidui", name: `${i.name} (component)`, code: i.code })),
  { reg: "native", name: "A button", code: '{\n  "specVersion": "1",\n  "root": {\n    "kind": "component",\n    "name": "Button",\n    "props": { "label": "Press me" }\n  }\n}' },
  ...REGS.native.gallery.items.map((i) => ({ reg: "native", name: `${i.name} (component)`, code: i.code })),
];

const GITHUB = "https://github.com/Frame-Square/agui";
const GH_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.3 4.4 18.3 4.7 18.3 4.7c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z"/></svg>';
const FOOT_COLS: [string, [string, string][]][] = [
  ["Docs", [["Introduction", "/introduction"], ["Get started", "/getting-started"], ["Tutorials", "/tutorial-first-ui"], ["Reference", "/reference-document"], ["Error codes", "/reference-diagnostics"]]],
  ["Try it", [["Playground", "/playground"], ["AI Playground", "/ai"], ["Components", "/components"], ["Benchmarks", "/benchmarks"]]],
  ["For AI agents", [["Use AGUI with an AI agent", "/ai-agents"], ["Agent skill", "/agent-skill"], ["llms.txt", "/llms.txt"], ["MCP server", `${GITHUB}/tree/main/tools/mcp`]]],
  ["Project", [["GitHub", GITHUB], ["Updates", "/updates"], ["Roadmap", "/roadmap"], ["Contributing", `${GITHUB}/blob/main/CONTRIBUTING.md`], ["License (Apache-2.0)", `${GITHUB}/blob/main/LICENSE`]]],
];
// the Frame Square logo with its name; it takes the colour of the text around it
const FRAME_SQUARE = fs.readFileSync(path.join(here, "../docs/assets/frame-square.svg"), "utf8").trim().replace("<svg ", '<svg role="img" aria-label="Frame Square" width="171" height="28" ');
const footer = `<footer class="foot"><div class="foot-in"><div class="foot-brand"><a class="brand" href="/"><img class="logo logo-dark" width="28" height="28" src="${ICON}" alt="" aria-hidden="true"><img class="logo logo-light" width="28" height="28" src="${ICON_LIGHT}" alt="" aria-hidden="true">AGUI</a><p>The AI writes JSON. A compiler checks it. Your components draw it.</p><a class="foot-gh" href="${GITHUB}" target="_blank" rel="noopener">${GH_ICON}<span>View on GitHub</span></a></div>
${FOOT_COLS.map(([h, ls]) => `<div class="foot-col"><h4>${h}</h4>${ls.map(([t, u]) => `<a href="${u}"${u.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${esc(t)}</a>`).join("")}</div>`).join("")}</div>
<div class="foot-bar"><span>Open source, Apache License 2.0</span><a class="made" href="https://github.com/Frame-Square" target="_blank" rel="noopener"><span>Made by </span>${FRAME_SQUARE}</a><a class="foot-v" href="/updates">v${VERSION} pre-alpha</a></div></footer>`;

// Set SITE_URL (https://your.site) when the site is hosted somewhere else: it is in the canonical links, the sitemap and llms.txt.
const SITE_URL = (process.env.SITE_URL || "https://agui-site.vercel.app").replace(/\/+$/, "");
const abs = (u: string) => SITE_URL + u;
/** The address of a page: the home page is /, every other page is /<its name>. */
const addressOf = (v: string) => v === "overview" ? "/" : `/${v}`;
const HOME_DESC = `AGUI is a JSON UI language that AI agents write, a Rust compiler that checks it and explains every mistake, and a Rust runtime that runs it. Documentation, ${nComp} components with live preview, and a playground.`;
const attr = (s: string) => esc(s).replace(/"/g, "&quot;");
const plain = (s: string) => s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
/** One page of the site: its name, its part of the document, and what goes in its head. */
type View = { v: string; section: string; sec: string; title: string; desc: string };
const views: View[] = html.split(/(?=<section class="page[ "])/).filter(Boolean).map((section) => {
  const at = (k: string) => new RegExp(`^<section [^>]*data-${k}="([^"]*)"`).exec(section)?.[1] ?? "";
  const v = at("page"), sec = at("sec"), name = at("title");
  const title = v === "overview" ? name : `${name}${v.startsWith("components/") && !v.endsWith("solidui") && !v.endsWith("native") ? ` (${REGS[v.split("/")[1] as "native" | "solidui"].label} component)` : ""} | AGUI`;
  // the text is escaped already: only the quotes are left to do
  return { v, sec, title, section: section.replace(/^<section class="page/, () => `<section data-doctitle="${title}" class="page on`), desc: (v === "overview" ? attr(HOME_DESC) : plain(/<p class="d">([\s\S]*?)<\/p>/.exec(section)?.[1] ?? "").replace(/"/g, "&quot;")) };
});
/** What app.js needs on this page: its live examples, the playground's list, the home page's demo. */
const dataOf = ({ v, section }: View) => JSON.stringify({
  lives: Object.fromEntries([...section.matchAll(/data-live="(\d+)"/g)].map((m) => [m[1], lives[+m[1]]])),
  mocks: MOCKS, ...(v === "playground" ? { samples } : {}), ...(v === "overview" ? { hero: { code: HERO, typo: HERO_TYPO } } : {}),
}).replace(/</g, "\\u003c");

const navHtml = nav.replace("@@ACC@@", navAcc);
const pageHtml = (p: View) => `<!DOCTYPE html>
<html lang="en" data-theme="dark" data-preset="ink"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>try{if(localStorage.getItem("agui-theme")==="light")document.documentElement.dataset.theme="light"}catch{}if(location.hash.startsWith("#/"))location.replace("/"+location.hash.replace(/^[#/\\\\]+/,""))</script>
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
${p.v === "notfound" ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(addressOf(p.v))}"><meta property="og:type" content="website"><meta property="og:site_name" content="AGUI"><meta property="og:url" content="${abs(addressOf(p.v))}"><meta property="og:title" content="${p.title}"><meta property="og:description" content="${p.desc}"><meta property="og:image" content="${abs("/share.png")}"><meta name="twitter:card" content="summary">`}
<link rel="icon" href="${FAVICON}">
<link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/style.css">
</head><body class="${p.v === "overview" ? "home-on wide" : p.sec ? "" : "wide"}" data-sec="${p.sec || "tools"}">
<header class="topbar"><button class="ibtn" id="menu" aria-label="Menu">${ic("menu")}</button><a class="brand" href="/"><img class="logo logo-dark" width="28" height="28" src="${ICON}" alt="" aria-hidden="true"><img class="logo logo-light" width="28" height="28" src="${ICON_LIGHT}" alt="" aria-hidden="true">AGUI</a>
<nav class="tnav" aria-label="Main"><a href="/introduction" data-top="docs">Docs</a><a href="/components" data-top="components">Components</a><a href="/playground" data-top="playground">Playground</a><a href="/ai" data-top="ai">AI Playground</a></nav>
<div class="tsearch"><label class="search">${ic("search", 15)}<input id="q" placeholder="Search" aria-label="Search docs and components" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="qres"><kbd>/</kbd></label><div class="qres" id="qres" role="listbox" hidden></div></div>
<div class="tr"><a class="ibtn" href="${GITHUB}" target="_blank" rel="noopener" aria-label="AGUI on GitHub">${GH_ICON}</a><button class="ibtn" id="theme" type="button" aria-label="Switch between dark and light">${ic("sun")}</button><a class="top-cta" href="/getting-started">Get started</a></div></header>
<nav class="tabrow" id="tabrow" aria-label="Sections">${tabrow}</nav>
<div class="app" id="app">
<aside class="side"><nav class="nav" id="nav" data-cur="${p.sec || "tools"}" aria-label="Documentation">${navHtml}</nav></aside>
<div class="scrim"></div>
<div class="col"><main id="scroll"><div class="shell"><div class="body"><nav class="crumbs" id="crumbs" aria-label="Breadcrumb"></nav>${p.section}<div class="pn" id="pn"></div><div class="pfoot" id="pfoot"></div></div><aside class="rail" id="rail"></aside></div>${footer}</main></div></div>
<script>window.SITE=${dataOf(p)}</script>
<script type="module" src="/app.js"></script>
</body></html>`;

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, "vendor/web"), { recursive: true });
for (const f of ["style.css", "tokens.css", "app.js", "hl.js", "ai-llm.js", "preview.html", "native.css"]) fs.copyFileSync(path.join(here, "src", f), path.join(dist, f));
fs.copyFileSync(path.join(here, "data/manifest.json"), path.join(dist, "manifest.json"));
fs.copyFileSync(path.join(here, "data/manifest-native.json"), path.join(dist, "manifest-native.json"));
for (const d of ["kit", "fonts"]) fs.cpSync(path.join(here, d), path.join(dist, d), { recursive: true });
if (fs.existsSync(path.join(here, "content/images"))) fs.cpSync(path.join(here, "content/images"), path.join(dist, "images"), { recursive: true });
for (const f of ["index.mjs", "mount.mjs", "layout-registry.mjs", "layout-picture.mjs", "src", "pkg-esm", "compiler-esm"]) {
  const from = path.join(root, "packages/web", f);
  if (!fs.existsSync(from)) { console.error(`missing ${from}: run ./packages/web/build.sh first`); process.exit(1); }
  fs.cpSync(from, path.join(dist, "vendor/web", f), { recursive: true, filter: (p) => !p.endsWith(".d.ts") });
}

// Every page is a file of its own: /introduction is introduction/index.html. A page may not take the place of a file above.
let largest = 0;
for (const p of views) {
  const out = pageHtml(p); largest = Math.max(largest, out.length);
  if (p.v === "notfound") { fs.writeFileSync(path.join(dist, "404.html"), out); continue; }
  const dir = path.join(dist, addressOf(p.v)), file = path.join(dir, "index.html");
  if (p.v !== "overview" && !p.v.includes("/") && (p.v === "docs" || fs.existsSync(dir))) throw new Error(`the page ${p.v} has the name of a folder of the site`);
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, out);
}
fs.copyFileSync(path.join(here, "../docs/assets/agui-avatar-512.png"), path.join(dist, "share.png"));
fs.writeFileSync(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${views.filter((p) => p.v !== "notfound").map((p) => `<url><loc>${abs(addressOf(p.v))}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${abs("/sitemap.xml")}\n`);

// For LLMs and tools: plain Markdown pages, the agent skill, and an index.
fs.mkdirSync(path.join(dist, "docs"), { recursive: true });
// a #/route in the Markdown is a page of this site: whole addresses, for readers that have only the file
for (const p of pages) p.body = p.body.replace(/\]\(#\/([\w/-]*)\)/g, (_, to: string) => `](${abs("/" + to)})`);
for (const p of pages) fs.writeFileSync(path.join(dist, "docs", `${p.slug}.md`), `# ${p.title}\n\n${p.desc ? `> ${p.desc}\n\n` : ""}${p.body.replace(/^\s*# .*\n+/, "")}`);
fs.copyFileSync(path.join(root, "skills/agui/SKILL.md"), path.join(dist, "SKILL.md"));
fs.copyFileSync(path.join(root, "skills/agui/IMAGES.md"), path.join(dist, "IMAGES.md"));
fs.copyFileSync(path.join(root, "skills/agui/DSL.md"), path.join(dist, "DSL.md"));
fs.copyFileSync(path.join(root, "skills/agui/LAYOUT.md"), path.join(dist, "LAYOUT.md"));
fs.copyFileSync(path.join(root, "skills/agui/SEO.md"), path.join(dist, "SEO.md"));
fs.copyFileSync(path.join(root, "registry/core/components.json"), path.join(dist, "core.json"));
const llms = `# AGUI

> AGUI is a versioned JSON UI language that AI agents write. A Rust compiler checks it against a component registry and returns errors with a JSON Pointer and a hint, so the agent can fix its own mistakes; a Rust runtime (wasm) draws the result.

To write AGUI, read the skill first: ${abs("/SKILL.md")}

## Agent
- [Agent skill (SKILL.md)](${abs("/SKILL.md")}): the exact instructions for writing AGUI JSON
- [TextDSL (DSL.md)](${abs("/DSL.md")}): the short way to write a page; agui dsl (or the MCP tool agui_dsl) makes the JSON file from it
- [Registry: solidUI (manifest)](${abs("/manifest.json")}): the components an agent may use (solidUI kit)
- [Registry: Native (manifest)](${abs("/manifest-native.json")}): the components of the small plain-DOM kit

## Docs
${["Start here", "Tutorials", "Reference", "For AI agents", "Updates"].map((g) => pages.filter((p) => p.group === g).map((p) => `- [${p.title}](${abs(`/docs/${p.slug}.md`)}): ${p.desc || ""}`).join("\n")).filter(Boolean).join("\n")}

## Optional
- [Everything in one file](${abs("/llms-full.txt")})
`;
fs.writeFileSync(path.join(dist, "llms.txt"), llms);
fs.writeFileSync(path.join(dist, "llms-full.txt"), llms.split("## Optional")[0] + "\n---\n\n" + pages.map((p) => `# ${p.title}\n\n${p.body.replace(/^\s*# .*\n+/, "")}`).join("\n\n---\n\n"));
fs.writeFileSync(path.join(dist, "_headers"), `/*\n  Access-Control-Allow-Origin: *\n/*.wasm\n  Content-Type: application/wasm\n/*.md\n  Content-Type: text/markdown; charset=utf-8\n/llms*.txt\n  Content-Type: text/plain; charset=utf-8\n`);
fs.writeFileSync(path.join(dist, ".nojekyll"), "");
console.log(`site/dist built: ${pages.length} pages + ${nSolid} solidUI + ${nNative} native components, ${lives.length} live examples, ${views.length} html files, the largest ${(largest / 1024).toFixed(0)} KB`);
