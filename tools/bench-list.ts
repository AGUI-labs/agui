#!/usr/bin/env node
// 5,000-row list in the Rust runtime (wasm + web host), headless Chrome. Script time only (no layout/paint), median of N.
// There is no JS reference for `each`, so there is nothing to compare with: these numbers say what a list costs.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { pageFor } from "./preview/make-wasm.ts";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const N = Number(process.argv[2] || 5000), RUNS = Number(process.argv[3] || 7);
const doc = { specVersion: "1",
  state: { rows: { type: "array", items: { fields: { title: "string", done: "boolean" } }, initial: Array.from({ length: N }, (_, i) => ({ title: "row " + i, done: false })) } },
  root: { kind: "component", name: "Stack", children: [
    { kind: "component", name: "Button", props: { label: "add" }, on: { press: [{ action: "list.append", target: "rows", value: { title: "new", done: false } }] } },
    { kind: "component", name: "Button", props: { label: "flip" }, on: { press: [{ action: "list.set", target: "rows", index: 2500, field: "done", value: true }] } },
    { kind: "component", name: "Button", props: { label: "drop" }, on: { press: [{ action: "list.remove", target: "rows", index: 0 }] } },
    { kind: "each", of: { bind: "state.rows" }, as: "r", children: [
      { kind: "component", name: "Stack", children: [
        { kind: "component", name: "Text", props: { content: { bind: "r.title" } } },
        { kind: "component", name: "Badge", props: { label: "done" }, visible: { bind: "r.done" } }] }] }] } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-bench-list-"));
fs.writeFileSync(path.join(tmp, "d.json"), JSON.stringify(doc));
const b = spawnSync(path.join(root, "target/release/agui"), ["build", path.join(tmp, "d.json"), "--registry", path.join(root, "registry/minimal-ui/manifest.json"), "-o", path.join(tmp, "a.json"), "--strip"], { encoding: "utf8" });
if (b.status) { console.error(b.stdout, b.stderr); process.exit(1); }
let page = pageFor(fs.readFileSync(path.join(tmp, "a.json"), "utf8"));
page = page.replace("window.__AGUI_READY__ = AguiWeb.mount(", "window.__T0__ = performance.now();\nwindow.__AGUI_READY__ = AguiWeb.mount(").replace(/\{ wasm: wasmBytes \}\);/, "{ wasm: wasmBytes }).then((r) => { window.__MOUNT_MS__ = performance.now() - window.__T0__; return r; });");
fs.writeFileSync(path.join(tmp, "p.html"), page);
const median = (a: number[]) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
type Run = { mount: number; add: number; flip: number; drop: number; dom: number };
const runs: Run[] = [];
for (let i = 0; i < RUNS; i++) {
  const p = await browser.newPage();
  await p.goto("file://" + path.join(tmp, "p.html"));
  await p.waitForFunction("window.__MOUNT_MS__ !== undefined", { timeout: 60000 });
  runs.push(await p.evaluate(() => {
    // the page has the three buttons: the document above puts them there
    const btn = (l: string) => [...document.querySelectorAll("button")].find((x) => x.textContent === l)!;
    const time = (f: () => void) => { const t = performance.now(); f(); return performance.now() - t; };
    const mount = (window as unknown as { __MOUNT_MS__: number }).__MOUNT_MS__;
    return { mount, add: time(() => btn("add").click()), flip: time(() => btn("flip").click()), drop: time(() => btn("drop").click()), dom: document.querySelectorAll("p").length };
  }));
  await p.close();
}
await browser.close();
const f = (k: keyof Run) => median(runs.map((r) => r[k])).toFixed(2);
console.log(`${N} rows (each row: Stack, Text, hidden Badge), median of ${RUNS} runs, ms script only`);
console.log(`mount ${f("mount")} | append one ${f("add")} | flip one row's field ${f("flip")} | delete first row ${f("drop")} | text nodes after: ${runs[0].dom}`);
