#!/usr/bin/env node
// Reads a Tailwind theme and puts its design tokens into an AGUI manifest, so a prop can accept "danger" or "primary-600" (a name from the
// theme) and nothing else: the compiler then rejects "#ff0000" or "red-123", and the model learns the real names from the error.
//
//   node tools/theme-tokens.ts <theme.css | tailwind.config.js> --into <manifest.json> [--group color] [--only primary,danger,text-]
//        [--apply Button.color,Badge.tone] [--out <file>]
//
// Sources: Tailwind v4 CSS (`@theme { --color-primary-600: #...; }`, also `@theme inline`), or a Tailwind v3 config file. A config is JavaScript:
// reading it RUNS it, so use only a file you trust (your own repo); a CSS theme is only read as text.
// --only keeps the names that start with one of the given prefixes (a whole theme is too long for a prompt).
// --apply sets (or replaces) a prop on a component: type string, `tokens: <group>`, enum = the chosen names.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

// Tailwind namespace -> manifest group
const GROUPS: Record<string, string> = { color: "color", radius: "radius", spacing: "space", space: "space", font: "font", text: "text", shadow: "shadow" };
const SAFE = /^[^;{}]*$/;
const SAFE_NAME = /^[a-zA-Z0-9][a-zA-Z0-9-]*$/;
const noUrl = (v: string) => !/url\s*\(|expression\s*\(|javascript:/i.test(v);

/** `@theme { --color-primary-600: #abc; }` -> { "color.primary-600": "#abc" } and what was left out. */
/** Tokens by "group.name", and how many were left out per group (unsafe or unknown). */
export type Theme = { tokens: Record<string, string>; skipped: Record<string, number> };

export function parseThemeCss(css: string): Theme {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const tokens: Theme["tokens"] = {}, skipped: Theme["skipped"] = {};
  for (const m of text.matchAll(/@theme\b[^{]*\{([\s\S]*?)\n?\}/g)) {
    for (const d of m[1].matchAll(/--([a-zA-Z0-9-]+)\s*:\s*([^;]+);/g)) {
      const [, name, raw] = d, value = raw.trim().replace(/\s+/g, " ");
      const ns = name.split("-")[0], group = GROUPS[ns], rest = name.slice(ns.length + 1);
      if (!group || !rest || !SAFE_NAME.test(rest) || !SAFE.test(value) || !noUrl(value)) { skipped[ns] = (skipped[ns] || 0) + 1; continue; }
      tokens[`${group}.${rest}`] = value;
    }
  }
  return { tokens, skipped };
}

// a Tailwind v3 theme section: nested objects of strings (or [size, options] pairs for fontSize)
type ThemeTree = { [k: string]: unknown };
const flat = (obj: ThemeTree | undefined, prefix = ""): [string, unknown][] => Object.entries(obj || {}).flatMap(([k, v]): [string, unknown][] => {
  const key = k === "DEFAULT" ? prefix : prefix ? `${prefix}-${k}` : k;
  return v && typeof v === "object" && !Array.isArray(v) ? flat(v as ThemeTree, key) : [[key, v]];
});

/** A Tailwind v3 `theme` object (or `{theme}` config): colors, borderRadius, spacing, fontSize. `extend` wins over the base. */
type TailwindTheme = { colors?: ThemeTree; borderRadius?: ThemeTree; spacing?: ThemeTree; fontSize?: ThemeTree };
export function fromTailwindConfig(cfg: { theme?: TailwindTheme & { extend?: TailwindTheme } } & TailwindTheme & { extend?: TailwindTheme }): Theme {
  const theme = cfg.theme || cfg, ext = theme.extend || {};
  const tokens: Theme["tokens"] = {}, skipped: Theme["skipped"] = {};
  const take = (group: string, ...objs: (ThemeTree | undefined)[]) => {
    for (const o of objs) for (const [k, v] of flat(o)) {
      const value = Array.isArray(v) ? String(v[0]) : String(v);
      if (!k || !SAFE_NAME.test(k) || !SAFE.test(value) || !noUrl(value)) { skipped[group] = (skipped[group] || 0) + 1; continue; }
      tokens[`${group}.${k}`] = value;
    }
  };
  take("color", theme.colors, ext.colors);
  take("radius", theme.borderRadius, ext.borderRadius);
  take("space", theme.spacing, ext.spacing);
  take("text", theme.fontSize, ext.fontSize);
  return { tokens, skipped };
}

export async function readTheme(file: string): Promise<Theme> {
  const abs = path.resolve(file);
  if (/\.css$/i.test(abs)) return parseThemeCss(fs.readFileSync(abs, "utf8"));
  if (/\.(c|m)?js$/i.test(abs)) {
    const mod = await import(pathToFileURL(abs).href);
    return fromTailwindConfig(mod.default || mod);
  }
  throw new Error(`${file}: expected a .css theme or a .js Tailwind config`);
}

/** Puts tokens into a manifest object and sets the token props asked for. Returns a summary. */
type TokenProp = { type?: string; tokens?: string; enum?: string[]; description?: string; default?: string };
type TokenManifest = { tokens?: Record<string, string>; components?: Record<string, { props?: Record<string, TokenProp> }> };
export function applyTokens(manifest: TokenManifest, tokens: Record<string, string>, { group = "color", only = [] as string[], apply = [] as string[] } = {}) {
  manifest.tokens = { ...(manifest.tokens || {}) };
  for (const [k, v] of Object.entries(tokens)) manifest.tokens[k] = v;
  const names = Object.keys(tokens).filter((k) => k.startsWith(group + ".")).map((k) => k.slice(group.length + 1))
    .filter((n) => !only.length || only.some((p) => n === p || n.startsWith(p)));
  const set: string[] = [];
  for (const target of apply) {
    const [comp, prop] = target.split(".");
    const c = manifest.components?.[comp];
    if (!c || !prop) throw new Error(`--apply ${target}: use Component.prop, and the component must be in the manifest`);
    if (!names.length) throw new Error(`no '${group}' tokens left after --only: nothing for ${target} to accept`);
    c.props = c.props || {};
    const old = c.props[prop] || {};
    c.props[prop] = { type: "string", tokens: group, enum: names, description: old.description || `A ${group} from the theme, by name. Only these names are accepted; a hex value or any other name is an error.`, ...(old.default && names.includes(old.default) ? { default: old.default } : {}) };
    set.push(target);
  }
  return { tokens: Object.keys(tokens).length, names: names.length, set };
}

async function main() {
  const a = process.argv.slice(2);
  const flag = (n: string) => (a.includes(n) ? a[a.indexOf(n) + 1] : undefined);
  const file = a.find((x) => !x.startsWith("--") && ![flag("--into"), flag("--group"), flag("--only"), flag("--apply"), flag("--out")].includes(x));
  const into = flag("--into");
  if (!file || !into) { console.error("usage: node tools/theme-tokens.ts <theme.css | tailwind.config.js> --into <manifest.json> [--group color] [--only a,b] [--apply Button.color] [--out file]"); process.exit(2); }
  if (/\.(c|m)?js$/i.test(file)) console.error("note: a Tailwind config is JavaScript and was run to be read; use only files you trust.");
  const { tokens, skipped } = await readTheme(file);
  const manifest = JSON.parse(fs.readFileSync(into, "utf8"));
  const list = (s: string | undefined) => (s ? s.split(",").map((x) => x.trim()).filter(Boolean) : []);
  const group = flag("--group") || "color";
  const r = applyTokens(manifest, tokens, { group, only: list(flag("--only")), apply: list(flag("--apply")) });
  const out = flag("--out") || into;
  fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`${r.tokens} tokens read (${Object.entries(skipped).map(([k, n]) => `${n} ${k} left out`).join(", ") || "none left out"}); ${r.names} '${group}' names${r.set.length ? `; set on ${r.set.join(", ")}` : ""}; wrote ${out}`);
  if (r.names > 40 && r.set.length) console.log(`warning: ${r.names} names in one enum is a long list for a prompt; narrow it with --only`);
  const bin = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../target/release/agui");
  if (fs.existsSync(bin)) { const c = spawnSync(bin, ["registry", "check", out], { encoding: "utf8" }); process.stdout.write(c.stdout + c.stderr); process.exit(c.status ?? 0); }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e: Error) => { console.error(e.message); process.exit(1); });
