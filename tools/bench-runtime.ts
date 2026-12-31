#!/usr/bin/env node
// 10,000-node benchmark: JS reference renderer (tools/preview/render.js) vs the Rust runtime in wasm (+ web host).
// Script time only (no layout/paint), headless Chrome, median of N runs. The JS renderer is a simple reference, not a tuned runtime.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { pageFor } from "./preview/make-wasm.ts";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const N = Number(process.argv[2] || 10000), STATES = 1000, RUNS = Number(process.argv[3] || 7);
const state: Record<string, object> = {}; const kids: object[] = [];
for (let s = 0; s < STATES; s++) state["s" + s] = { type: "number", initial: 0 };
for (let i = 0; i < N; i++) kids.push({ kind: "component", name: "Text", props: { content: { bind: `state.s${i % STATES}` } } });
const all = []; for (let s = 0; s < STATES; s++) all.push({ action: "state.update", target: "s" + s, op: "inc" });
kids.push({ kind: "component", name: "Button", props: { label: "burst" }, on: { press: all } });
kids.push({ kind: "component", name: "Button", props: { label: "one" }, on: { press: [{ action: "state.update", target: "s0", op: "inc" }] } });
const doc = { specVersion: "1", state, root: { kind: "component", name: "Stack", children: kids } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-bench-"));
fs.writeFileSync(path.join(tmp, "doc.json"), JSON.stringify(doc));
const b = spawnSync(path.join(root, "target/release/agui"), ["build", path.join(tmp, "doc.json"), "--registry", path.join(root, "registry/minimal-ui/manifest.json"), "-o", path.join(tmp, "art.json"), ...(process.argv.includes("--full") ? [] : ["--strip"])], { encoding: "utf8" });
if (b.status) { console.error(b.stdout, b.stderr); process.exit(1); }
const artText = fs.readFileSync(path.join(tmp, "art.json"), "utf8");
const css = fs.readFileSync(path.join(here, "preview/style.css"), "utf8");
const jsPage = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div id="agui-root"></div><div id="agui-status"></div>
<script>const __TXT__ = ${JSON.stringify(artText).replace(/</g, "\\u003c")};window.__T0__ = performance.now();window.__AGUI_ARTIFACT__ = JSON.parse(__TXT__);</script>
<script>${fs.readFileSync(path.join(here, "preview/render.js"), "utf8")}</script><script>window.__MOUNT_MS__ = performance.now() - window.__T0__;window.__AGUI_READY__ = true;</script></body></html>`;
// both pages start from the artifact's text, as a page that fetched it does
let wasmPage = pageFor(artText).replace('window.__AGUI_READY__ = AguiWeb.mount(document.getElementById("agui-root"), artifact,', 'const text = JSON.stringify(artifact);\nwindow.__T0__ = performance.now();\nwindow.__AGUI_READY__ = AguiWeb.mount(document.getElementById("agui-root"), text,').replace(/\{ wasm: wasmBytes \}\);/, "{ wasm: wasmBytes, timings: (window.__TIMINGS__ = {}) }).then((r) => { window.__MOUNT_MS__ = performance.now() - window.__T0__; return r; });");
fs.writeFileSync(path.join(tmp, "js.html"), jsPage); fs.writeFileSync(path.join(tmp, "wasm.html"), wasmPage);
const median = (a: number[]) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true, args: ["--js-flags=--expose-gc"] });
/** One page load: mount time, update times, DOM size and heap; `timings` are the wasm runtime's mount phases. */
type Run = { timings?: Record<string, number>; mount: number; burst: number; one: number; dom: number; heap?: number };
// the bench pages set these on window
type BenchWindow = Window & { __TIMINGS__?: Record<string, number>; __MOUNT_MS__: number; gc(): void };
async function run(file: string): Promise<Run> {
  const page = await browser.newPage();
  await page.goto("file://" + path.join(tmp, file));
  await page.waitForFunction("window.__AGUI_READY__ && window.__MOUNT_MS__ !== undefined", { timeout: 60000 });
  await page.evaluate("window.__AGUI_READY__");
  const r: Run = await page.evaluate(() => {
    // the document above has both buttons
    const btn = (l: string) => [...document.querySelectorAll("button")].find((b) => b.textContent === l)!;
    const time = (f: () => void) => { const t = performance.now(); f(); return performance.now() - t; };
    const burst = time(() => btn("burst").click());
    // the browser's clock has steps of 0.1 ms: time 20 clicks together
    const b1 = btn("one");
    const one = time(() => { for (let i = 0; i < 20; i++) b1.click(); }) / 20;
    const w = window as unknown as BenchWindow;
    // the memory that is in use, without what the browser has not cleaned up yet
    w.gc(); w.gc();
    return { timings: w.__TIMINGS__, mount: w.__MOUNT_MS__, burst, one, dom: document.querySelectorAll("p").length };
  });
  r.heap = (await page.metrics()).JSHeapUsedSize;
  await page.close();
  return r;
}
const res: { js: Run[]; wasm: Run[] } = { js: [], wasm: [] };
for (let i = 0; i < RUNS; i++) { res.js.push(await run("js.html")); res.wasm.push(await run("wasm.html")); }
await browser.close();
const f = (k: "js" | "wasm", v: "mount" | "burst" | "one") => median(res[k].map((r) => r[v])).toFixed(2);
console.log(`${N} nodes, ${STATES} states, median of ${RUNS} runs (ms, script only)`);
console.log("| metric | JS reference | Rust wasm + host |\n|---|---|---|");
console.log(`| mount (parse + build + apply) | ${f("js", "mount")} | ${f("wasm", "mount")} |`);
console.log(`| burst: 1,000 state writes in one handler | ${f("js", "burst")} | ${f("wasm", "burst")} |`);
console.log(`| single update (1 state, 10 nodes bound) | ${f("js", "one")} | ${f("wasm", "one")} |`);
console.log(`| JS heap in use after mount + updates (MB) | ${(median(res.js.map((r) => r.heap ?? 0)) / 1048576).toFixed(1)} | ${(median(res.wasm.map((r) => r.heap ?? 0)) / 1048576).toFixed(1)} |`);
if (process.argv.includes("--phases")) console.log("wasm mount phases (ms, last run):", JSON.stringify(Object.fromEntries(Object.entries(res.wasm.at(-1)?.timings || {}).map(([k, v]) => [k, +v.toFixed(1)]))));
console.log(`dom nodes: js ${res.js[0].dom}, wasm ${res.wasm[0].dom}; wasm gzip ${spawnSync("sh", ["-c", `gzip -c ${root}/packages/web/pkg/agui_runtime_bg.wasm | wc -c`], { encoding: "utf8" }).stdout.trim()} bytes`);
