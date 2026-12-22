#!/usr/bin/env node
// node tools/vendor-solidui.ts [--from ../solidUI] [--build]
// solidUI owns its registry: agui/registry/source.json in the solidUI repo builds public/agui/manifest.json, gallery.json and lists.json.
// This repo only keeps a pinned COPY in vendor/solidui/ (for the docs site, tests and benchmarks, so they run without a solidUI checkout).
// Never edit vendor/solidui by hand: change solidUI, then run this. --build runs solidUI's own `agui:registry` script first.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (n: string, d: string): string => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const from = path.resolve(arg("--from", path.join(root, "../solidUI")));
if (!fs.existsSync(path.join(from, "agui/registry/source.json"))) { console.error(`not a solidUI checkout with agui/registry: ${from}`); process.exit(1); }
if (process.argv.includes("--build")) {
  const r = spawnSync("bun", ["run", "agui:registry"], { cwd: from, stdio: "inherit", env: { ...process.env, AGUI_DIR: root } });
  if (r.status) process.exit(r.status);
}
const dest = path.join(root, "vendor/solidui");
fs.mkdirSync(dest, { recursive: true });
for (const [src, name] of [["public/agui/manifest.json", "manifest.json"], ["src/agui/gallery.json", "gallery.json"], ["src/agui/lists.json", "lists.json"]]) fs.copyFileSync(path.join(from, src), path.join(dest, name));
const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(dest, "manifest.json"))).digest("hex");
fs.writeFileSync(path.join(dest, "README.md"), `A pinned copy of solidUI's AGUI registry, taken from the solidUI repo by tools/vendor-solidui.ts. Do not edit here.\n\nsha256 of manifest.json: ${hash}\n`);
console.log(`vendored solidUI registry -> vendor/solidui (manifest sha256 ${hash.slice(0, 16)}…)`);
