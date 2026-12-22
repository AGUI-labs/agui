#!/usr/bin/env node
// node tools/render-results.ts <eval/results/<run>>
// Screenshots every eval output and writes gallery.html: agui (via the preview renderer) next to html.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer, { type PuppeteerLifeCycleEvent } from "puppeteer-core";
import type { EvalRun } from "../eval/types.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(process.argv[2] || "");
const data: EvalRun = JSON.parse(fs.readFileSync(path.join(dir, "results.json"), "utf8"));
const shots = path.join(dir, "shots");
fs.mkdirSync(path.join(shots, "agui"), { recursive: true });
fs.mkdirSync(path.join(shots, "html"), { recursive: true });
const pages = path.join(dir, "pages");
fs.mkdirSync(pages, { recursive: true });

const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
async function shot(url: string, out: string, wait: PuppeteerLifeCycleEvent): Promise<boolean> {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 900, height: 600 });
    await page.goto(url, { waitUntil: wait, timeout: 25000 }).catch(() => {});
    await page.screenshot({ path: out, fullPage: true });
    return true;
  } catch { return false; } finally { await page.close(); }
}
const tasks = [...new Set(data.results.map((r) => r.task))];
const get = (t: string, g: string) => data.results.find((r) => r.task === t && r.gen === g);
const ok: Record<string, Record<string, boolean>> = { agui: {}, html: {} };
for (const t of tasks) {
  const l = get(t, "agui");
  if (l?.valid) {
    const html = path.join(pages, `${t}.agui.html`);
    const m = spawnSync("node", [path.join(here, "preview/make.ts"), path.join(dir, "artifacts", `${t}.artifact.json`), html]);
    if (!m.status) ok.agui[t] = await shot("file://" + html, path.join(shots, "agui", `${t}.png`), "load");
  }
  const h = get(t, "html");
  if (h?.valid) ok.html[t] = await shot("file://" + path.join(dir, "html", `${t}.html`), path.join(shots, "html", `${t}.png`), "networkidle2");
  process.stderr.write(`\rrendered ${t}        `);
}
await browser.close();
process.stderr.write("\n");

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
const esc = (s: unknown) => String(s).replace(/[&<>]/g, (c) => ESC[c]);
const cell = (t: string, g: string) => {
  const r = get(t, g);
  if (!r) return "<div class=n>not run</div>";
  if (ok[g][t]) return `<img src="shots/${g}/${t}.png" loading="lazy">`;
  return `<div class=n>${g === "agui" ? "never valid: " + esc((r.remainingErrors || []).join(", ") || r.modelError || "") : "no output"}</div>`;
};
const rows = tasks.map((t) => {
  const l = get(t, "agui");
  return `<section><h2>${esc(t)}</h2><p>${esc(l?.prompt || get(t, "html")?.prompt || "")}</p>
<p class=m>agui: ${l ? `${l.valid ? "valid" : "INVALID"}, ${l.fixRounds} fix round(s), ${l.outTok} out tokens` : "-"} | html: ${get(t, "html") ? get(t, "html")!.outTok + " out tokens" : "-"}</p>
<div class=pair><figure><figcaption>agui</figcaption>${cell(t, "agui")}</figure><figure><figcaption>html + tailwind</figcaption>${cell(t, "html")}</figure></div></section>`;
}).join("\n");
fs.writeFileSync(path.join(dir, "gallery.html"), `<!DOCTYPE html><meta charset="utf-8"><title>AGUI eval ${esc(data.runId)}</title>
<style>body{font:15px system-ui;margin:24px;background:#f6f7f9;color:#16202b}section{margin-bottom:36px}h2{margin:0}p{margin:4px 0}.m{color:#5a6776;font-size:13px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0;background:#fff;border:1px solid #d6dce4;border-radius:8px;padding:8px}figcaption{font-size:12px;color:#5a6776;margin-bottom:6px}
img{width:100%;height:auto;display:block;border:1px solid #eee}.n{padding:20px;color:#b3261e;font-size:13px}</style>
<h1>AGUI eval ${esc(data.runId)} (${esc(data.model)})</h1>${rows}`);
console.log("gallery:", path.join(dir, "gallery.html"));
