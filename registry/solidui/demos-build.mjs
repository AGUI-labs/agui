#!/usr/bin/env node
// node registry/solidui/demos-build.mjs [--out <path/to/lists.json>]
// Compiles every demo in demos.mjs with the agui CLI against manifest.json (a demo that stops compiling fails).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { demos, MOCKS } from "./demos.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const out = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : path.join(here, "lists.json");
const manifest = path.join(here, "manifest.json");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-demos-"));
const items = [];
let failed = 0;
for (const [i, d] of demos.entries()) {
  const src = path.join(tmp, `d${i}.json`), art = path.join(tmp, `d${i}.artifact.json`);
  fs.writeFileSync(src, JSON.stringify(d.doc));
  const r = spawnSync(path.join(root, "target/release/agui"), ["build", src, "--registry", manifest, "--strip", "-o", art], { encoding: "utf8" });
  if (r.status !== 0 || r.stdout.includes("warning")) { failed++; console.error(`FAIL ${d.name}\n${r.stdout}${r.stderr}`); continue; }
  items.push({ name: d.name, about: d.about, code: JSON.stringify(d.doc, null, 2), artifact: JSON.parse(fs.readFileSync(art, "utf8")) });
}
if (failed) process.exit(1);
fs.writeFileSync(out, JSON.stringify({ registry: JSON.parse(fs.readFileSync(manifest, "utf8")).id, mocks: MOCKS, items }));
console.log(`${items.length} demos compiled -> ${out}`);
