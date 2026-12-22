#!/usr/bin/env node
// Every component named in skills/agui/IMAGES.md (a `PascalCase` word in backticks) must exist in the solidUI manifest, and every prop named
// as "prop" must be a real prop, so the picture skill never sends a model to a component that is not there.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const md = fs.readFileSync(path.join(root, "skills/agui/IMAGES.md"), "utf8");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "vendor/solidui/manifest.json"), "utf8"));
const core = JSON.parse(fs.readFileSync(path.join(root, "registry/core/components.json"), "utf8"));
type Comp = { deprecated?: boolean; props?: Record<string, unknown> };
const comps: Record<string, Comp> = { ...core.components, ...manifest.components };
const names = new Set<string>(), bad: string[] = [];
for (const [, w] of md.matchAll(/`([A-Z][A-Za-z0-9]+)`/g)) names.add(w);
for (const n of names) if (!comps[n]) bad.push(`\`${n}\` is not a component in the solidUI manifest`);
for (const n of names) if (comps[n]?.deprecated) bad.push(`\`${n}\` is deprecated`);
// `Component` ... `prop` pairs written as "`Hero` (... `subtitle`" are not parsed; check the props the text names with a known owner
const OWNED: Record<string, string[]> = { Section: ["tone"], PricingPlan: ["highlighted"], ResizableSplit: ["direction", "sizes", "height"], Hero: ["subtitle", "image"] };
for (const [c, props] of Object.entries(OWNED)) for (const p of props) if (!comps[c]?.props?.[p]) bad.push(`${c} has no prop '${p}'`);
if (!/Sidebar/.test(md)) bad.push("the Sidebar rule is missing");
console.log(`IMAGES.md names ${names.size} components, ${bad.length} problems`);
for (const b of bad) console.log("FAIL", b);
process.exit(bad.length ? 1 : 0);
