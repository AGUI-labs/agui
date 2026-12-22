#!/usr/bin/env node
// Every complete manifest inside skills/agui-registry/SKILL.md must pass `agui registry check` with no errors and no warnings,
// so the skill never teaches something the checker rejects.   node tools/check-registry-skill.ts
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const md = fs.readFileSync(path.join(root, "skills/agui-registry/SKILL.md"), "utf8");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-regskill-"));
let n = 0, bad = 0;
const check = (doc: object, label: string) => {
  const f = path.join(tmp, `m${n++}.json`); fs.writeFileSync(f, JSON.stringify(doc));
  const r = spawnSync(path.join(root, "target/release/agui"), ["registry", "check", f, "--json", "--offline"], { encoding: "utf8" });
  const rep = JSON.parse(r.stdout || "{}");
  if (!rep.ok || rep.warnings) { bad++; console.log(`FAIL ${label}:`, JSON.stringify((rep.findings || []).slice(0, 4))); }
};
const BASE = { Button: { semantics: "Triggers an action.", props: { label: { type: "string", required: true, description: "Visible text." }, variant: { type: "string", description: "Emphasis." }, disabled: { type: "boolean", description: "Blocks pressing." } }, children: { allow: "none" } } };
for (const [, block] of md.matchAll(/```json\n([\s\S]*?)```/g)) {
  let v: Record<string, any>; try { v = JSON.parse(block); } catch { try { v = JSON.parse(`{${block}}`); } catch { console.log("FAIL: a json block does not parse:", block.slice(0, 60)); bad++; continue; } }
  if (v.components) check({ id: "t", version: "0.1.0", ...v }, "manifest");
  else if (v.implementations) check({ id: "t", version: "0.1.0", components: BASE, ...v }, "implementations");
  else if (v.semantics) check({ id: "t", version: "0.1.0", components: { Thing: v } }, "component");
  else if (Object.values(v).every((x) => x && x.semantics)) check({ id: "t", version: "0.1.0", components: v }, "components");
  else { console.log("FAIL: a json block is not a manifest, a component or implementations:", block.slice(0, 60)); bad++; }
}
console.log(`${n} manifests in the registry skill, ${bad} with problems`);
process.exit(bad || !n ? 1 : 0);
