#!/usr/bin/env node
// node tools/preview/make-wasm.ts <artifact.json> <out.html>
// One self-contained page that runs the Rust runtime (wasm, inlined) and the web host with the registry's implementation.
// Build the wasm first: packages/web/build.sh
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.resolve(here, "../../packages/web");
export function pageFor(artifactText: string): string {
  const art = JSON.parse(artifactText);
  const reg = Object.keys(art.pins.registry)[0];
  const implName = reg === "solidui" ? "AguiWebSolidUi" : "AguiWebMinimalUi";
  const read = (p: string) => fs.readFileSync(path.join(web, p), "utf8");
  const wasm = fs.readFileSync(path.join(web, "pkg/agui_runtime_bg.wasm")).toString("base64");
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AGUI (wasm runtime)</title><style>${fs.readFileSync(path.join(here, "style.css"), "utf8")}</style></head>
<body><div id="agui-root"></div><div id="agui-status">agui wasm runtime</div>
<script>${read("pkg/agui_runtime.js")}</script>
<script>${read("src/host.js")}</script>
<script>${read("src/impl-minimal.js")}</script>
<script>${read("src/impl-solidui.js")}</script>
<script>
const wasmBytes = Uint8Array.from(atob("${wasm}"), (c) => c.charCodeAt(0));
const artifact = ${artifactText.replace(/</g, "\\u003c")};
window.__AGUI_READY__ = AguiWeb.mount(document.getElementById("agui-root"), artifact, window.${implName}, { wasm: wasmBytes });
</script></body></html>
`;
}
if (process.argv[1] && process.argv[1].endsWith("make-wasm.ts")) {
  const [a, out] = process.argv.slice(2);
  if (!a || !out) { console.error("usage: make-wasm.ts <artifact.json> <out.html>"); process.exit(2); }
  fs.writeFileSync(out, pageFor(fs.readFileSync(a, "utf8")));
}
