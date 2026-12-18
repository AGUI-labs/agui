// The compiler wasm must answer exactly like the Rust compiler: every conformance fixture, same error codes, same artifact presence,
// and the artifact it returns must be the one the CLI builds (content hash). Node, no browser.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import os from "node:os";
import { initSync, check } from "./compiler-esm/agui_compiler_wasm.js";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
initSync({ module: fs.readFileSync(path.join(here, "compiler-esm/agui_compiler_wasm_bg.wasm")) });
const manifestPath = path.join(root, "registry/minimal-ui/manifest.json"), manifest = fs.readFileSync(manifestPath, "utf8");
const dir = path.join(root, "tests/conformance"), files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-wasm-parity-"));
let bad = 0, hashChecked = 0;
for (const f of files) {
  const fx = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const src = fx.raw ?? JSON.stringify(fx.input);
  const r = JSON.parse(check(src, manifest, false));
  const got = r.diagnostics.filter((d) => d.severity === "error").map((d) => d.code).sort();
  const want = [...fx.expect].sort();
  if (JSON.stringify(got) !== JSON.stringify(want) || !!r.artifact !== (want.length === 0)) { bad++; console.log(`FAIL ${f}: expected ${want}, got ${got}`); continue; }
  if (r.artifact && hashChecked < 20) {
    const inp = path.join(tmp, "in.json"), out = path.join(tmp, "out.json");
    fs.writeFileSync(inp, src);
    const c = spawnSync(path.join(root, "target/release/agui"), ["build", inp, "--registry", manifestPath, "-o", out], { encoding: "utf8" });
    const cli = JSON.parse(fs.readFileSync(out, "utf8"));
    if (cli.contentHash !== r.artifact.contentHash) { bad++; console.log(`FAIL ${f}: artifact hash differs from the CLI`); }
    hashChecked++;
  }
}
const huge = JSON.parse(check("{", manifest, false));
if (huge.diagnostics[0].code !== "UI1001") { bad++; console.log("FAIL broken json"); }
console.log(`${files.length} fixtures through the wasm compiler, ${hashChecked} artifact hashes compared with the CLI, ${bad} failure(s)`);
process.exit(bad ? 1 : 0);
