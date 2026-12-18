#!/usr/bin/env node
// node tools/preview/preview.mjs <spec.json> <out.html> [--registry manifest.json]
// compile with the agui CLI, then write the preview page.
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const a = process.argv.slice(2);
const [spec, out] = a;
const ri = a.indexOf("--registry");
const registry = ri > -1 ? a[ri + 1] : path.join(root, "registry/minimal-ui/manifest.json");
if (!spec || !out) { console.error("usage: preview.mjs <spec.json> <out.html> [--registry m.json]"); process.exit(2); }
const artifact = path.join(os.tmpdir(), `agui-${process.pid}.artifact.json`);
const b = spawnSync(path.join(root, "target/release/agui"), ["build", spec, "--registry", registry, "-o", artifact], { stdio: ["ignore", "inherit", "inherit"] });
if (b.status !== 0) process.exit(b.status || 1);
const m = spawnSync("node", [path.join(root, "tools/preview/make.mjs"), artifact, out], { stdio: "inherit" });
process.exit(m.status || 0);
