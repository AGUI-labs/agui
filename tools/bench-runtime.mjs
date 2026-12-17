#!/usr/bin/env node
// 10,000-node benchmark: JS reference renderer (tools/preview/render.js) vs the Rust runtime in wasm (+ web host).
// Script time only (no layout/paint), headless Chrome, median of N runs. The JS renderer is a simple reference, not a tuned runtime.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { pageFor } from "./preview/make-wasm.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const N = Number(process.argv[2] || 10000), STATES = 1000, RUNS = Number(process.argv[3] || 7);
const state = {}; const kids = [];
for (let s = 0; s < STATES; s++) state["s" + s] = { type: "number", initial: 0 };
for (let i = 0; i < N; i++) kids.push({ kind: "component", name: "Text", props: { content: { bind: `state.s${i % STATES}` } } });
const all = []; for (let s = 0; s < STATES; s++) all.push({ action: "state.update", target: "s" + s, op: "inc" });
kids.push({ kind: "component", name: "Button", props: { label: "burst" }, on: { press: all } });
kids.push({ kind: "component", name: "Button", props: { label: "one" }, on: { press: [{ action: "state.update", target: "s0", op: "inc" }] } });
const doc = { specVersion: "1", state, root: { kind: "component", name: "Stack", children: kids } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "luna-bench-"));
fs.writeFileSync(path.join(tmp, "doc.json"), JSON.stringify(doc));
const b = spawnSync(path.join(root, "target/release/luna"), ["build", path.join(tmp, "doc.json"), "--registry", path.join(root, "registry/minimal-ui/manifest.json"), "-o", path.join(tmp, "art.json"), ...(process.argv.includes("--full") ? [] : ["--strip"])], { encoding: "utf8" });
if (b.status) { console.error(b.stdout, b.stderr); process.exit(1); }
const artText = fs.readFileSync(path.join(tmp, "art.json"), "utf8");
const css = fs.readFileSync(path.join(here, "preview/style.css"), "utf8");
const jsPage = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div id="luna-root"></div><div id="luna-status"></div>
<script>const __TXT__ = ${JSON.stringify(artText).replace(/</g, "\\u003c")};window.__T0__ = performance.now();window.__LUNA_ARTIFACT__ = JSON.parse(__TXT__);</script>
<script>${fs.readFileSync(path.join(here, "preview/render.js"), "utf8")}</script><script>window.__MOUNT_MS__ = performance.now() - window.__T0__;window.__LUNA_READY__ = true;</script></body></html>`;
let wasmPage = pageFor(artText).replace("window.__LUNA_READY__ = LunaWeb.mount(", "window.__T0__ = performance.now();\nwindow.__LUNA_READY__ = LunaWeb.mount(").replace(/\{ wasm: wasmBytes \}\);/, "{ wasm: wasmBytes, timings: (window.__TIMINGS__ = {}) }).then((r) => { window.__MOUNT_MS__ = performance.now() - window.__T0__; return r; });");
fs.writeFileSync(path.join(tmp, "js.html"), jsPage); fs.writeFileSync(path.join(tmp, "wasm.html"), wasmPage);
const median = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
async function run(file) {
  const page = await browser.newPage();
  await page.goto("file://" + path.join(tmp, file));
  await page.waitForFunction("window.__LUNA_READY__ && window.__MOUNT_MS__ !== undefined", { timeout: 60000 });
  await page.evaluate("window.__LUNA_READY__");
  const r = await page.evaluate(() => {
    const btn = (l) => [...document.querySelectorAll("button")].find((b) => b.textContent === l);
    const time = (f) => { const t = performance.now(); f(); return performance.now() - t; };
    const burst = time(() => btn("burst").click());
    const one = [];
    for (let i = 0; i < 20; i++) one.push(time(() => btn("one").click()));
    one.sort((a, b) => a - b);
    return { timings: window.__TIMINGS__, mount: window.__MOUNT_MS__, burst, one: one[10], dom: document.querySelectorAll("p").length };
  });
  r.heap = (await page.metrics()).JSHeapUsedSize;
  await page.close();
  return r;
}
const res = { js: [], wasm: [] };
for (let i = 0; i < RUNS; i++) { res.js.push(await run("js.html")); res.wasm.push(await run("wasm.html")); }
await browser.close();
const f = (k, v) => median(res[k].map((r) => r[v])).toFixed(2);
console.log(`${N} nodes, ${STATES} states, median of ${RUNS} runs (ms, script only)`);
console.log("| metric | JS reference | Rust wasm + host |\n|---|---|---|");
console.log(`| mount (parse + build + apply) | ${f("js", "mount")} | ${f("wasm", "mount")} |`);
console.log(`| burst: 1,000 state writes in one handler | ${f("js", "burst")} | ${f("wasm", "burst")} |`);
console.log(`| single update (1 state, 10 nodes bound) | ${f("js", "one")} | ${f("wasm", "one")} |`);
console.log(`| JS heap used after mount + updates (MB) | ${(median(res.js.map((r) => r.heap)) / 1048576).toFixed(1)} | ${(median(res.wasm.map((r) => r.heap)) / 1048576).toFixed(1)} |`);
if (process.argv.includes("--phases")) console.log("wasm mount phases (ms, last run):", JSON.stringify(Object.fromEntries(Object.entries(res.wasm.at(-1).timings || {}).map(([k, v]) => [k, +v.toFixed(1)]))));
console.log(`dom nodes: js ${res.js[0].dom}, wasm ${res.wasm[0].dom}; wasm gzip ${spawnSync("sh", ["-c", `gzip -c ${root}/packages/web/pkg/luna_runtime_bg.wasm | wc -c`], { encoding: "utf8" }).stdout.trim()} bytes`);
