#!/usr/bin/env node
// node tools/analyze-arms.ts   Summarises the list/resource eval runs (eval/tasks.lists.json) by model and prompt arm.
// Besides validity and behaviour it counts structure: does the document really use `each` (lists) and `resources` (fetch),
// or does it fake them (fixed slots, hard-coded text)? Behaviour scenarios alone cannot tell.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { EvalRun } from "../eval/types.ts";
type Row = { dir: string; n: number; first: number; final: number; fix: number; beh: number; each: number; res: number; real: number };
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const resDir = path.join(root, "eval/results");
const NEEDS_EACH = ["todo-add", "todo-complete", "contacts", "shopping-numbered", "tags", "scoreboard", "users-load"];
const NEEDS_RESOURCE = ["weather-load", "users-load", "quote-retry"];
const rows: Record<string, Row[]> = {};
const since = process.argv.includes("--since") ? process.argv[process.argv.indexOf("--since") + 1] : "";
for (const d of fs.readdirSync(resDir).sort()) {
  if (d < "2026-12-17T" + since) continue;
  const rp = path.join(resDir, d, "results.json");
  if (!fs.existsSync(rp)) continue;
  const r: EvalRun = JSON.parse(fs.readFileSync(rp, "utf8"));
  if (r.tasksFile !== "tasks.lists.json") continue;
  const agui = r.results.filter((x) => x.gen === "agui");
  if (agui.length < 9 || agui.some((x) => x.modelError)) continue; // incomplete runs (limits, errors) are not counted
  const key = `${r.model} | ${r.promptArm}`;
  const bf = fs.readdirSync(path.join(resDir, d)).find((f) => f.startsWith("behave.agui.pages-wasm") && f.endsWith("lists.json"));
  const beh: Record<string, { pass?: boolean }> = bf ? JSON.parse(fs.readFileSync(path.join(resDir, d, bf), "utf8")) : {};
  const doc = (t: string) => { try { return fs.readFileSync(path.join(resDir, d, "agui", `${t}.json`), "utf8"); } catch { return ""; } };
  const run: Row = {
    dir: d.slice(11, 19), n: agui.length, first: agui.filter((x) => x.firstTryValid).length, final: agui.filter((x) => x.valid).length,
    fix: agui.reduce((a, x) => a + x.fixRounds, 0) / agui.length,
    beh: Object.values(beh).filter((v) => v.pass).length,
    each: NEEDS_EACH.filter((t) => /"kind"\s*:\s*"each"/.test(doc(t))).length,
    res: NEEDS_RESOURCE.filter((t) => /"resources"\s*:/.test(doc(t))).length,
    real: NEEDS_EACH.filter((t) => /"kind"\s*:\s*"each"/.test(doc(t)) && (beh[t] || {}).pass).length,
  };
  (rows[key] ||= []).push(run);
}
console.log("| model / arm | runs | first-try valid | valid after fix | avg fix rounds | behaviour pass | uses each (of 7) | uses resources (of 3) | each AND behaviour pass (of 7) |");
console.log("|---|---|---|---|---|---|---|---|---|");
for (const [k, rs] of Object.entries(rows).sort()) {
  const f = (g: (r: Row) => string | number) => rs.map(g).join(", ");
  console.log(`| ${k} | ${rs.length} | ${f((r) => r.first + "/9")} | ${f((r) => r.final + "/9")} | ${f((r) => r.fix.toFixed(2))} | ${f((r) => r.beh + "/9")} | ${f((r) => r.each)} | ${f((r) => r.res)} | ${f((r) => r.real)} |`);
}
