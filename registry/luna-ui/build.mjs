#!/usr/bin/env node
// registry/luna-ui/manifest.json = every primitive of minimal-ui + the composites in composites.json (components written in JSON from those primitives).
// A composite is expanded by the compiler where a document uses it, so the artifact holds only minimal-ui primitives and the Native kit draws them.
//   node registry/luna-ui/build.mjs        (then: luna registry check registry/luna-ui/manifest.json)
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const base = JSON.parse(fs.readFileSync(path.join(here, "../minimal-ui/manifest.json"), "utf8"));
const composites = JSON.parse(fs.readFileSync(path.join(here, "composites.json"), "utf8"));
const clash = Object.keys(composites).filter((n) => base.components[n]);
if (clash.length) { console.error(`composite names that are already primitives: ${clash.join(", ")}`); process.exit(1); }
const manifest = { id: "luna-ui", version: "0.1.0", compat: base.compat, components: { ...base.components, ...composites }, tokens: base.tokens };
const out = JSON.stringify(manifest, null, 2) + "\n";
fs.writeFileSync(path.join(here, "manifest.json"), out);
console.log(`${Object.keys(base.components).length} primitives + ${Object.keys(composites).length} composites, sha256 ${crypto.createHash("sha256").update(out).digest("hex")}`);
