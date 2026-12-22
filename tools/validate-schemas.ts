#!/usr/bin/env node
// Checks the JSON Schemas agree with the compiler.
//  1. registry manifest validates against registry-manifest.schema.json
//  2. every conformance fixture that the compiler accepts is also accepted by ui-spec.schema.json
//  3. fixtures whose only errors are structural (UI1003..UI1006) are rejected by the schema
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: false });
const vSpec = ajv.compile(read("spec/ui-spec.schema.json"));
const vManifest = ajv.compile(read("spec/registry-manifest.schema.json"));

let bad = 0;
const fail = (m: string) => { bad++; console.log("FAIL", m); };
const show = (v: ValidateFunction) => JSON.stringify((v.errors || []).slice(0, 3).map((e) => `${e.instancePath} ${e.message}`));

for (const r of ["minimal-ui", "solidui"]) if (!vManifest(read(r === "solidui" ? "vendor/solidui/manifest.json" : `registry/${r}/manifest.json`))) fail(`manifest ${r}: ` + show(vManifest));
// the schema is strict on purpose (it is also what a model is held to): these must be rejected
const goodComp = { semantics: "s", props: { label: { type: "string", description: "d" } }, children: { allow: "none" } };
for (const [why, m] of Object.entries({
  "a prop type 'object'": { components: { A: { ...goodComp, props: { x: { type: "object", description: "d" } } } } },
  "a prop without a description": { components: { A: { ...goodComp, props: { x: { type: "string" } } } } },
  "a component without semantics": { components: { A: { props: {}, children: { allow: "none" } } } },
  "a lowercase component name": { components: { button: goodComp } },
  "a kebab-case prop": { components: { A: { ...goodComp, props: { "data-x": { type: "string", description: "d" } } } } },
  "an 'onClick' style event": { components: { A: { ...goodComp, events: { "on-click": { description: "d" } } } } },
  "an event payload that is an object": { components: { A: { ...goodComp, events: { change: { description: "d", payload: { v: "object" } } } } } },
  "an unknown field on a component": { components: { A: { ...goodComp, className: "x" } } },
})) if (vManifest({ id: "x", version: "1.0.0", ...m })) fail(`strict manifest schema accepted ${why}`);
for (const ex of ["counter.json"]) if (!vSpec(read("spec/examples/" + ex))) fail(ex + ": " + show(vSpec));

const structural = new Set(["UI1003", "UI1004", "UI1005", "UI1006", "UI1007", "UI1008", "UI1009", "UI1010", "UI1011"]);
let accepted = 0, rejected = 0;
for (const f of fs.readdirSync(path.join(root, "tests/conformance")).sort()) {
  const fx = read("tests/conformance/" + f);
  if (!fx.input) continue;
  const ok = vSpec(fx.input);
  if (fx.expect.length === 0) {
    if (!ok) fail(`${f}: compiler accepts it but schema rejects: ${show(vSpec)}`); else accepted++;
  } else if (fx.expect.every((c: string) => structural.has(c))) {
    if (ok) fail(`${f}: structural error ${fx.expect} but schema accepts it`); else rejected++;
  }
}
console.log(`schema check: manifest + example ok=${bad === 0}; ${accepted} valid fixtures accepted, ${rejected} structurally invalid fixtures rejected, ${bad} failure(s)`);
process.exit(bad ? 1 : 0);
