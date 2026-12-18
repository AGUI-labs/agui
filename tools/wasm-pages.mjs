#!/usr/bin/env node
// node tools/wasm-pages.mjs <eval/results/<run>>  ->  <run>/pages-wasm/<task>.agui.html (same artifacts as the JS preview, Rust runtime)
import fs from "node:fs";
import path from "node:path";
import { pageFor } from "./preview/make-wasm.mjs";
const dir = path.resolve(process.argv[2]);
const out = path.join(dir, "pages-wasm");
fs.mkdirSync(out, { recursive: true });
let n = 0;
for (const f of fs.readdirSync(path.join(dir, "artifacts"))) {
  const id = f.replace(".artifact.json", "");
  fs.writeFileSync(path.join(out, `${id}.agui.html`), pageFor(fs.readFileSync(path.join(dir, "artifacts", f), "utf8")));
  n++;
}
console.log(`${n} wasm pages in ${out}`);
