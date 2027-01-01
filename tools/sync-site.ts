#!/usr/bin/env node
// node tools/sync-site.ts [--from ../solidUI]
// Refreshes what the docs site (site/) shows about solidUI, so it never lags behind the registry:
//   site/data/manifest.json, gallery.json, lists.json   from vendor/solidui (solidUI's registry, pulled by tools/vendor-solidui.ts)
//   site/data/solid-catalog.json                        solidUI's own component catalog (src/inspector/catalog.ts, read with bun)
//   site/kit/agui-kit.js + .css + chunks/               the real solidUI components, bundled (vite.agui-kit.config.ts in solidUI)
//   vendor/solidui/kit-ssr.js, kit-icons.txt            the same components as HTML text (vite.agui-ssr.config.ts in solidUI)
// Run it after changing solidUI's agui/registry or any solidUI component, then `node site/build.ts`.
// (tools/sync-solidui.ts is the other direction: AGUI -> solidUI's own /agui pages.) Needs bun and a built agui binary.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const from = path.resolve(process.argv.includes("--from") ? process.argv[process.argv.indexOf("--from") + 1] : path.join(root, "../solidUI"));
if (!fs.existsSync(path.join(from, "src/agui"))) { console.error(`not a solidUI checkout: ${from}`); process.exit(1); }
const run = (cmd: string, args: string[], opts: { capture?: boolean; cwd?: string } = {}): string => { const r = spawnSync(cmd, args, { stdio: opts.capture ? ["ignore", "pipe", "inherit"] : "inherit", cwd: opts.cwd, encoding: "utf8", maxBuffer: 64 << 20 }); if (r.status) { console.error(`${cmd} ${args.join(" ")} failed`); process.exit(r.status || 1); } return r.stdout; };
const data = path.join(root, "site/data");
run("node", [path.join(root, "tools/vendor-solidui.ts"), "--from", from, "--build"]);
fs.copyFileSync(path.join(root, "vendor/solidui/manifest.json"), path.join(data, "manifest.json"));
for (const f of ["gallery.json", "lists.json"]) fs.copyFileSync(path.join(root, "vendor/solidui", f), path.join(data, f));
// the catalog: a throwaway script in a temp folder, so nothing is left in either repo
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-catalog-"));
const script = path.join(tmp, "cat.ts");
fs.writeFileSync(script, `import { COMPONENT_CATALOG } from ${JSON.stringify(path.join(from, "src/inspector/catalog"))};\nconsole.log(JSON.stringify(COMPONENT_CATALOG));\n`);
const catalog = run("bun", ["run", script], { capture: true, cwd: from });
fs.rmSync(tmp, { recursive: true, force: true });
const parsed = JSON.parse(catalog);
if (!Array.isArray(parsed) || parsed.length < 50) { console.error("the catalog looks wrong, not writing it"); process.exit(1); }
fs.writeFileSync(path.join(data, "solid-catalog.json"), JSON.stringify(parsed));
run("bunx", ["vite", "build", "-c", "vite.agui-kit.config.ts"], { cwd: from });
for (const f of ["js", "css"]) fs.copyFileSync(path.join(from, "dist-agui-kit", `agui-kit.${f}`), path.join(root, "site/kit", `agui-kit.${f}`));
// each component's code is a chunk of its own (loaded when a page uses it): replace the whole folder, so no old chunk stays behind
fs.rmSync(path.join(root, "site/kit/chunks"), { recursive: true, force: true });
fs.cpSync(path.join(from, "dist-agui-kit/chunks"), path.join(root, "site/kit/chunks"), { recursive: true });
// the same components as HTML text, for the page `agui build` writes (crates/agui-cli/src/look.rs); no page loads it
run("bunx", ["vite", "build", "-c", "vite.agui-ssr.config.ts"], { cwd: from });
for (const f of ["kit-ssr.js", "kit-icons.txt"]) fs.copyFileSync(path.join(from, "dist-agui-ssr", f), path.join(root, "vendor/solidui", f));
const reg = Object.keys(JSON.parse(fs.readFileSync(path.join(data, "manifest.json"), "utf8")).components).length;
console.log(`site refreshed: ${reg} registry components, ${parsed.length} catalog entries, kit rebuilt. Now: node site/build.ts`);
