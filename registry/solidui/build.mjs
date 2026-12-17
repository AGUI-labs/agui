#!/usr/bin/env node
// Builds registry/solidui/manifest.json from source.json and checks every mapped Solid prop against solidUI's catalog.ts.
// Usage: node build.mjs [--catalog <path to catalog.ts>] [--publish-to <dir>]
// A mapped prop whose name is missing from the catalog fails the build (drift check). "$children", "$class" and "$none"
// are implementation instructions (text child / utility classes / composed by the kit), not catalog props.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const catalogPath = path.resolve(arg("--catalog", "/Users/shekhars/Documents/Projects/solidUI/src/inspector/catalog.ts"));
const { COMPONENT_CATALOG } = await import(catalogPath);
const bySlug = new Map(COMPONENT_CATALOG.map((c) => [c.slug, c]));
const src = JSON.parse(fs.readFileSync(path.join(here, "source.json"), "utf8"));
const problems = [];
const names = (p) => p.name.replace(/\([^)]*\)/g, "").split("/").map((s) => s.trim()).filter(Boolean);
for (const [comp, m] of Object.entries(src.implementations["web/solid"].components)) {
  if (!src.components[comp]) { problems.push(`${comp}: mapped but not in components`); continue; }
  for (const p of Object.keys(src.components[comp].props)) if (!(p in m.props)) problems.push(`${comp}.${p}: no mapping (use "$none" if the kit composes it)`);
  if (m.slug === null) continue;
  const entry = bySlug.get(m.slug);
  if (!entry) { problems.push(`${comp}: slug '${m.slug}' not in catalog`); continue; }
  const known = new Set(entry.props.flatMap(names));
  for (const [lp, sp] of Object.entries(m.props)) {
    if (sp.startsWith("$")) continue;
    if (!known.has(sp) && !m.note) problems.push(`${comp}.${lp} -> ${sp}: not a documented prop of '${m.slug}' (known: ${[...known].join(", ") || "none"})`);
  }
}
for (const c of Object.keys(src.components)) if (!src.implementations["web/solid"].components[c]) problems.push(`${c}: no web/solid mapping`);
if (problems.length) { console.error("catalog drift / mapping problems:\n - " + problems.join("\n - ")); process.exit(1); }
const out = JSON.stringify(src, null, 2) + "\n";
fs.writeFileSync(path.join(here, "manifest.json"), out);
const hash = crypto.createHash("sha256").update(out).digest("hex");
const pub = arg("--publish-to", null);
if (pub) { fs.mkdirSync(pub, { recursive: true }); fs.writeFileSync(path.join(pub, "manifest.json"), out); }
console.log(`${Object.keys(src.components).length} components, catalog entries checked: ${COMPONENT_CATALOG.length}`);
console.log(`sha256 ${hash}`);
console.log(`pin: https://solid-ui-eta.vercel.app/luna/manifest.json#sha256=${hash}${pub ? "   (written to " + pub + ")" : ""}`);
