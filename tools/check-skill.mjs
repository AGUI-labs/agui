#!/usr/bin/env node
// Every complete AGUI document inside skills/agui/SKILL.md must compile against minimal-ui with no errors and no warnings,
// so the skill never teaches something the compiler rejects.   node tools/check-skill.mjs
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const md = fs.readFileSync(path.join(root, "skills/agui/SKILL.md"), "utf8");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-skill-"));
let checked = 0, bad = 0;
for (const [, block] of md.matchAll(/```json\n([\s\S]*?)```/g)) {
  let doc; try { doc = JSON.parse(block); } catch { continue; }
  if (doc.specVersion !== "1" || !doc.root) continue;
  const f = path.join(tmp, `d${checked}.json`); fs.writeFileSync(f, block); checked++;
  const r = spawnSync(path.join(root, "target/release/agui"), ["check", f, "--registry", path.join(root, "registry/minimal-ui/manifest.json"), "--json"], { encoding: "utf8" });
  const diags = JSON.parse(r.stdout || "[]");
  if (diags.length) { bad++; console.log(`FAIL document ${checked}:`, JSON.stringify(diags.slice(0, 3))); }
}
console.log(`${checked} documents in SKILL.md, ${bad} with diagnostics`);
process.exit(bad || !checked ? 1 : 0);
