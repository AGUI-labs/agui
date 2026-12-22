#!/usr/bin/env node
// Turns a Tailwind v4 theme into the class vocabulary an AI may use in an element's `class`, and the CSS for exactly those classes.
//
//   node tools/tailwind-classes.ts <theme.css> --tailwind <path to the tailwindcss package> --into <source.json> --css-out <file.css>
//
// Why: Tailwind makes CSS at build time from class names it finds in source files. A class the AI writes in an AGUI document is never in
// the host's source, so its CSS does not exist and the class silently does nothing. Here the vocabulary is fixed up front: every
// candidate is run through Tailwind's own `compile().build()`, only the ones that really produce a rule are kept, the manifest lists
// them (`styles.classes`, so the compiler can refuse any other name, UI2016) and the CSS for the same list is written for the host to ship.
// Arbitrary values (`w-[13px]`, `bg-[url(...)]`) are never candidates. Colours come from the theme, so they follow its themes.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SIZES = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16];
const FRACS = ["1/2", "1/3", "2/3", "1/4", "3/4"];

/** Every class name worth offering, before Tailwind says which ones exist. */
export function candidates(themeCss: string): string[] {
  const out = new Set<string>();
  const tokens = (ns: string) => [...themeCss.matchAll(new RegExp(`--${ns}-([a-zA-Z0-9-]+)\\s*:`, "g"))].map((m) => m[1]);
  // Colours: the semantic names (danger, primary, bg-surface, text-secondary...), not the numbered shades or hover/active states, which would
  // triple the list. A text colour is never a "-bg"/"-border" token and a border colour is never a "-text" one.
  const colors = [...new Set(tokens("color"))].filter((c) => !/-(\d+|hover|active)$/.test(c) && !/^(sidebar|code)-/.test(c));
  for (const c of colors) {
    if (!/(^|-)bg(-|$)/.test(c) || c.startsWith("bg-")) out.add(`bg-${c}`);
    if (!/-(bg|border)$/.test(c) && !c.startsWith("bg-") && !c.startsWith("border")) out.add(`text-${c}`);
    if (c.startsWith("border") || /-border$/.test(c) || ["primary", "danger", "success", "warning", "info"].includes(c)) out.add(`border-${c}`);
  }
  for (const c of ["white", "black", "transparent", "current"]) for (const p of ["bg", "text", "border"]) out.add(`${p}-${c}`);
  for (const r of new Set(tokens("radius"))) out.add(`rounded-${r}`);
  for (const r of ["", "none", "sm", "md", "lg", "xl", "2xl", "full"]) out.add(r ? `rounded-${r}` : "rounded");
  for (const s of new Set(tokens("shadow"))) out.add(`shadow-${s}`);
  out.add("shadow-none");
  for (const s of new Set(tokens("text"))) out.add(`text-${s}`);
  for (const p of ["p", "px", "py", "pt", "pb", "pl", "pr", "m", "mx", "my", "mt", "mb", "ml", "mr", "gap", "gap-x", "gap-y", "space-x", "space-y"]) for (const n of SIZES) out.add(`${p}-${n}`);
  out.add("mx-auto");
  for (const n of [...SIZES, 20, 24, 32, 40, 48, 64]) { out.add(`w-${n}`); out.add(`h-${n}`); }
  for (const f of FRACS) out.add(`w-${f}`);
  for (const v of ["full", "auto", "screen", "min", "max", "fit"]) { out.add(`w-${v}`); out.add(`h-${v}`); }
  for (const v of ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "full"]) out.add(`max-w-${v}`);
  for (const c of ["flex", "inline-flex", "grid", "block", "inline-block", "hidden", "flex-row", "flex-col", "flex-wrap", "flex-1", "shrink-0", "grow",
    "items-start", "items-center", "items-end", "items-stretch", "justify-start", "justify-center", "justify-end", "justify-between", "justify-around",
    "grid-cols-1", "grid-cols-2", "grid-cols-3", "grid-cols-4", "col-span-2", "relative", "overflow-hidden", "overflow-auto", "truncate",
    "font-normal", "font-medium", "font-semibold", "font-bold", "italic", "underline", "no-underline", "uppercase", "lowercase", "capitalize",
    "text-left", "text-center", "text-right", "leading-tight", "leading-normal", "leading-relaxed", "tracking-tight", "tracking-wide",
    "border", "border-0", "border-2", "border-t", "border-b", "border-l", "border-r", "border-dashed", "opacity-0", "opacity-50", "opacity-75", "opacity-100",
    "cursor-pointer", "cursor-not-allowed", "select-none", "whitespace-nowrap"]) out.add(c);
  for (const c of ["primary", "secondary", "danger", "success", "warning", "info"]) out.add(`hover:bg-${c}`);
  return [...out];
}

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\/:]/g, "\\$&");
const cssEsc = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "\\$&");

/** Which candidates Tailwind turns into a rule, and the CSS for them all. */
export async function build({ themeCss, tailwindDir }: { themeCss: string; tailwindDir: string }): Promise<{ classes: string[]; css: string }> {
  const { compile } = await import(pathToFileURL(path.join(tailwindDir, "dist/lib.mjs")).href);
  // Only the @theme blocks: other rules in the file (a light theme override...) would be copied into the output.
  const themeOnly = [...themeCss.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/@theme\b[^{]*\{[^}]*\}/g)].map((m) => m[0]).join("\n");
  // white and black: every model writes text-white, and a theme of semantic names has neither
  const extra = [["spacing", "0.25rem"], ["color-white", "#fff"], ["color-black", "#000"]].filter(([n]) => !new RegExp(`--${n}\\s*:`).test(themeOnly));
  const base = `${themeOnly}\n@theme { ${extra.map(([n, v]) => `--${n}: ${v};`).join(" ")} }\n@tailwind utilities;`;
  const c = await compile(base);
  const good: string[] = [];
  for (const cand of candidates(themeCss)) {
    if (!/^[a-zA-Z0-9_:/.-]+$/.test(cand)) continue;
    if (new RegExp(`\\.${escRe(cssEsc(cand))}[\\s{:,]`).test(c.build([cand]))) good.push(cand);
  }
  good.sort();
  // Only the utilities: the theme's own variables belong to the host (and its theme switch), so they are cut from this file.
  // Everything goes inside `@layer components`. Plain (unlayered) rules beat the host's own Tailwind utilities, so a `.hidden` here would
  // hide a sidebar that the host marks `hidden md:flex`. In this layer the host's utilities always win and these only fill the gaps.
  let css = `:where(:root) { ${[["spacing", "0.25rem"], ["color-white", "#fff"], ["color-black", "#000"]].filter(([n]) => !new RegExp(`--${n}\\s*:`).test(themeOnly)).map(([n, v]) => `--${n}: ${v};`).join(" ")} }\n` + c.build(good).replace(/\/\*![\s\S]*?\*\/\s*/, "").replace(/:root, :host \{[\s\S]*?\n\}\n?/, "").replace(/@layer properties;\n?/, "");
  css = `${css.split("\n")[0]}\n@layer components {\n${css.split("\n").slice(1).join("\n")}\n}\n`;
  return { classes: good, css };
}

async function main() {
  const a = process.argv.slice(2);
  const flag = (n: string) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : null; };
  const file = a.find((x) => !x.startsWith("--") && ![flag("--tailwind"), flag("--into"), flag("--css-out")].includes(x));
  const tw = flag("--tailwind"), into = flag("--into"), cssOut = flag("--css-out");
  if (!file || !tw || !into) { console.error("usage: node tools/tailwind-classes.ts <theme.css> --tailwind <tailwindcss dir> --into <source.json> [--css-out file.css]"); process.exit(2); }
  const { classes, css } = await build({ themeCss: fs.readFileSync(file, "utf8"), tailwindDir: path.resolve(tw) });
  const manifest = JSON.parse(fs.readFileSync(into, "utf8"));
  manifest.styles = { classes };
  fs.writeFileSync(into, JSON.stringify(manifest, null, 2) + "\n");
  if (cssOut) fs.writeFileSync(cssOut, css);
  console.log(`${classes.length} classes -> ${into}${cssOut ? `, ${css.length} bytes of CSS -> ${cssOut}` : ""}`);
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main();
