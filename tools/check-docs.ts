#!/usr/bin/env node
// node tools/check-docs.ts   (verify-all runs it; needs a built target/release/agui)
// 1. Every example on the docs site's home page (site/data/home.ts) compiles with the real compiler: no error and no warning,
//    except the one that shows an error on purpose, which must fail with the error the page prints.
// 2. Every link between doc pages works on GitHub and on the docs site:
//    - site/content/*.md link to each other as files (tutorial-state.md); each file must exist, and an #anchor must be a heading in it.
//    - a #/route link opens a tool that runs only on the docs site (playground, AI playground, component pages); it must be one of those.
//    - README.md and CONTRIBUTING.md: every relative link points to a file or folder that exists.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HERO, HERO_TYPO, FEATURES, REGISTRY_ERROR } from "../site/data/home.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bin = path.join(root, "target/release/agui"), registry = path.join(root, "vendor/solidui/manifest.json");
const fails: string[] = [];
let checked = 0;

const compile = (code: string) => { const r = spawnSync(bin, ["check", "-", "--registry", registry], { input: code, encoding: "utf8" }); return { status: r.status, out: (r.stdout || "") + (r.stderr || "") }; };
if (!fs.existsSync(bin)) { console.error(`missing ${bin}: run cargo build --release first`); process.exit(1); }
for (const [name, code, good] of [["home hero", HERO, true], ...FEATURES.map((f) => [`home example ${f.file}`, f.code, f.ok !== false] as const)] as const) {
  const r = compile(code); checked++;
  if (good && !(r.status === 0 && r.out.includes("ok: no errors (0 warning(s))"))) fails.push(`${name} should compile with no warning:\n${r.out}`);
  if (!good && r.status === 0) fails.push(`${name} should fail to compile`);
}
{
  const r = compile(FEATURES.find((f) => f.ok === false)!.code); checked++;
  for (const line of REGISTRY_ERROR.split("\n").slice(1)) if (!r.out.includes(line)) fails.push(`the home page prints "${line}" but agui check says:\n${r.out}`);
  const t = compile(HERO_TYPO); checked++;
  if (t.status === 0 || !t.out.includes('error[UI2006]') || !t.out.includes('did you mean "primary"') || !t.out.includes("1 error(s)") || t.out.includes("warning[")) fails.push(`the hero's typo document should fail with one UI2006 error that suggests "primary":\n${t.out}`);
}

// GitHub's heading anchors: lower case, punctuation dropped, spaces to dashes
const anchors = (file: string) => {
  const out = new Set<string>(); let code = false;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (line.startsWith("```")) { code = !code; continue; }
    const m = !code && line.match(/^#{1,6}\s+(.*)$/);
    if (m) out.add(m[1].trim().toLowerCase().replace(/[^\w\- ]/g, "").replace(/ /g, "-"));
  }
  return out;
};
const SITE_ROUTES = /^#\/(playground|ai|benchmarks|components(\/(solidui|native)(\/[a-z0-9-]+)?)?)$/;
const linksOf = (text: string) => [...text.replace(/```[\s\S]*?```/g, "").matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
const content = path.join(root, "site/content");
for (const f of fs.readdirSync(content).filter((x) => x.endsWith(".md"))) {
  for (const h of linksOf(fs.readFileSync(path.join(content, f), "utf8"))) {
    if (/^(https?:|mailto:)/.test(h)) continue;
    checked++;
    if (h.startsWith("#/")) { if (!SITE_ROUTES.test(h)) fails.push(`site/content/${f}: ${h} is not a page of the docs site`); continue; }
    const [file, anchor] = h.split("#");
    const target = file ? path.join(content, file) : path.join(content, f);
    if (!/^[\w-]*\.md$/.test(file || f) || !fs.existsSync(target)) { fails.push(`site/content/${f}: ${h} is not a page in site/content (write pages as name.md)`); continue; }
    if (anchor && !anchors(target).has(anchor)) fails.push(`site/content/${f}: ${h} has no heading #${anchor}`);
  }
}
for (const f of ["README.md", "CONTRIBUTING.md"]) {
  for (const h of linksOf(fs.readFileSync(path.join(root, f), "utf8"))) {
    if (/^(https?:|mailto:|#)/.test(h)) continue;
    checked++;
    const [file, anchor] = h.split("#"), target = path.join(root, file);
    if (!fs.existsSync(target)) fails.push(`${f}: ${h} does not exist`);
    else if (anchor && target.endsWith(".md") && !anchors(target).has(anchor)) fails.push(`${f}: ${h} has no heading #${anchor}`);
  }
}
if (fails.length) { console.error(fails.join("\n\n")); console.error(`\n${fails.length} problem(s) in ${checked} checks`); process.exit(1); }
console.log(`ok: ${checked} checks (home page examples compile, doc links work on GitHub and on the site)`);
