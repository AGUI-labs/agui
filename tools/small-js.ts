#!/usr/bin/env node
// node tools/small-js.ts [--check]     packages/web/min: the browser files of packages/web without comments and spaces (needs bun)
// `agui` puts these in the pages it makes; packages/web itself stays the source people read. packages/web/build.sh runs this.
// --check (verify-all): packages/web/min was made from the files as they are now. It reads sources.json and needs no bun.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../packages/web"), out = path.join(web, "min");
const FILES = ["index.mjs", "mount.mjs", "early.js", "src/host.js", "src/impl-minimal.js", "src/impl-solidui.js", "src/mapping.js", "src/attrs.js", "pkg-esm/agui_runtime.js", "pkg-esm/full/agui_runtime.js"];
const hashes = () => Object.fromEntries(FILES.map((f) => [f, crypto.createHash("sha256").update(fs.readFileSync(path.join(web, f))).digest("hex")]));
const list = path.join(out, "sources.json");
if (process.argv.includes("--check")) {
  const now = JSON.stringify(hashes()), then = fs.existsSync(list) ? JSON.stringify(JSON.parse(fs.readFileSync(list, "utf8"))) : "";
  if (now !== then) { console.error("packages/web/min is older than packages/web: run node tools/small-js.ts"); process.exit(1); }
  console.log("ok   packages/web/min is current"); process.exit(0);
}
fs.rmSync(out, { recursive: true, force: true });
for (const f of FILES) {
  const to = path.join(out, f); fs.mkdirSync(path.dirname(to), { recursive: true });
  // --no-bundle: one file in, one file out, the imports stay as they are
  const r = spawnSync("bun", ["build", "--no-bundle", "--minify", "--target=browser", path.join(web, f)], { encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.status || !r.stdout) { console.error(r.stderr || "bun is needed: https://bun.sh"); process.exit(1); }
  fs.writeFileSync(to, r.stdout);
}
fs.writeFileSync(list, JSON.stringify(hashes(), null, 2) + "\n");
console.log(`packages/web/min: ${FILES.length} files`);
