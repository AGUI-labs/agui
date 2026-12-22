#!/usr/bin/env node
// AGUI eval harness. No dependencies. Calls the model through the `claude` CLI in headless mode
// (uses the logged-in account; no API key needed).
//
//   node eval/run.ts [--model sonnet] [--limit 6] [--tasks id1,id2] [--tasks-file tasks.stretch.json]
//                     [--gens agui,html] [--max-fix 3] [--concurrency 3] [--render]
//   --registry <name>  default minimal-ui (registry/minimal-ui); solidui uses vendor/solidui (a copy of solidUI's own registry)
//   --behave  after rendering, run eval/behaviour.json click/type/assert scenarios (agui only)
//   --fix-warnings  feed validator warnings into the fix loop too, not only errors
//   --render  also screenshots every output (agui via tools/preview, html in Chrome) and writes gallery.html
//
// Generators (same model, same task text):
//   agui : system prompt built from the registry manifest; output checked by `agui build`; on errors the
//          diagnostics are sent back, up to --max-fix times.
//   html : plain HTML + Tailwind (CDN). No validator exists, so "valid" only means "looks like a full HTML file".
//   jsx  : one React component file (JSX, hooks, Tailwind classes). No compiler runs, so "valid" only means "a default-exported component returning JSX".
//
// What this measures: AGUI validity and fix-loop cost, and output size/cost versus plain HTML.
// What it does NOT measure yet: how good the rendered UI looks. That needs a renderer (not built).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildAguiSystem } from "./prompt.ts";
import type { Diagnostic, EvalResult, GenSummary, Task } from "./types.ts";

/** One model call. */
type Call = { text: string; isError: boolean; error?: string; inTok: number; outTok: number; cost: number; ms: number };
/** What a generator gives back for one task. */
type Generated = { output: string; ext: string; valid: boolean; firstTryValid: boolean; fixRounds: number; fenced: boolean; remainingErrors: string[]; firstErrors?: string[]; warnings?: string[]; nodes: number; calls: Call[] };
type Check = { errors: Diagnostic[]; warnings: Diagnostic[]; nodes: number };

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const AGUI = path.join(root, "target/release/agui");

const arg = (n: string, d: string): string => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
const REG = arg("--registry", "minimal-ui");
const MANIFEST = path.join(root, `${REG === "solidui" ? "vendor" : "registry"}/${REG}/manifest.json`);
const MODEL = arg("--model", "sonnet");
const LIMIT = Number(arg("--limit", "0"));
const ONLY = arg("--tasks", "");
const GENS = arg("--gens", "agui,html").split(",");
const MAX_FIX = Number(arg("--max-fix", "3"));
const CONC = Number(arg("--concurrency", "3"));
const TASKS_FILE = arg("--tasks-file", "tasks.json");
const RENDER = process.argv.includes("--render") || process.argv.includes("--behave");
const BEHAVE = process.argv.includes("--behave");
const FIXW = process.argv.includes("--fix-warnings");

if (!fs.existsSync(AGUI)) { console.error("build first: cargo build --release"); process.exit(2); }
let tasks: Task[] = JSON.parse(fs.readFileSync(path.join(here, TASKS_FILE), "utf8"));
if (ONLY) tasks = tasks.filter((t) => ONLY.split(",").includes(t.id));
if (LIMIT) tasks = tasks.slice(0, LIMIT);

const runId = new Date().toISOString().replace(/[:.]/g, "-");
const outDir = path.join(here, "results", runId);
fs.mkdirSync(outDir, { recursive: true });
const work = fs.mkdtempSync(path.join(os.tmpdir(), "agui-eval-"));

// ---------- prompts ----------
const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const example = fs.readFileSync(path.join(root, REG === "solidui" ? "spec/examples/solidui-counter.json" : "spec/examples/counter.json"), "utf8");

const PROMPT_ARM = arg("--prompt", "base"); // base | terse | skill: see prompt.ts
const AGUI_SYSTEM = buildAguiSystem({ root, reg: REG, arm: PROMPT_ARM, indent: !process.argv.includes("--no-indent") }); // 2-space JSON is the default: fewer lost brackets and fewer fix rounds (README, 17 Dec 2026)

const HTML_SYSTEM = `You write user interfaces as one complete, self-contained HTML file. Use Tailwind CSS through the CDN script <script src="https://cdn.tailwindcss.com"></script>. Make it look clean and professional. Reply with the HTML file only: no markdown fences, no commentary.`;

// What an agent would write without AGUI: one self-contained file with plain JavaScript for behaviour.
const HTMLJS_SYSTEM = `You write user interfaces as one complete, self-contained HTML file. Use Tailwind CSS through the CDN script <script src="https://cdn.tailwindcss.com"></script> for styling and plain JavaScript in an inline <script> for behaviour. Make it work, not just look right. Reply with the HTML file only: no markdown fences, no commentary.`;

// What an agent writes for a React app: one component file in JSX, styled with Tailwind classes, state with hooks.
const JSX_SYSTEM = `You write user interfaces as one React component file in JSX (React 18, function components and hooks, Tailwind CSS classes for styling). Export the screen as the default export. Make it work, not just look right. Reply with the file only: no markdown fences, no commentary.`;

// ---------- model call ----------
function callModel(system: string, prompt: string): Promise<Call> {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const p = spawn("claude", ["-p", prompt, "--model", MODEL, "--tools", "", "--system-prompt", system, "--no-session-persistence", "--output-format", "json", "--setting-sources", ""], { cwd: work });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("close", () => {
      try {
        const j = JSON.parse(out);
        const u = j.usage || {};
        resolve({
          text: j.result ?? "", isError: !!j.is_error,
          inTok: (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0),
          outTok: u.output_tokens || 0, cost: j.total_cost_usd || 0, ms: Date.now() - t0,
        });
      } catch {
        resolve({ text: "", isError: true, error: (err || out).slice(0, 300), inTok: 0, outTok: 0, cost: 0, ms: Date.now() - t0 });
      }
    });
  });
}

function stripFences(s: string) {
  const m = s.trim().match(/^```[a-zA-Z]*\n([\s\S]*?)\n```$/);
  return { text: m ? m[1] : s.trim(), fenced: !!m };
}

function aguiCheck(id: string, doc: string): Check {
  const f = path.join(work, `${id}.json`), a = path.join(work, `${id}.artifact.json`);
  fs.writeFileSync(f, doc);
  const r = spawnSync(AGUI, ["build", f, "--registry", MANIFEST, "-o", a, "--json"], { encoding: "utf8" });
  let diags: Diagnostic[] = [];
  try { const j = JSON.parse(r.stdout || "{}"); diags = j.diagnostics ?? []; } catch { diags = [{ code: "UI1001", message: "agui output unreadable", pointer: "" }]; }
  const errors = diags.filter((d) => d.severity !== "warning");
  const warnings = diags.filter((d) => d.severity === "warning");
  let nodes = 0;
  if (!errors.length && fs.existsSync(a)) nodes = JSON.parse(fs.readFileSync(a, "utf8")).nodes.length;
  return { errors, warnings, nodes };
}

// ---------- generators ----------
async function genAGUI(task: Task): Promise<Generated> {
  const calls: Call[] = [];
  let prompt = `Build this UI:\n${task.prompt}`;
  let last = "", check: Check | null = null, fenced = false, firstErrors: string[] = [];
  for (let round = 0; round <= MAX_FIX; round++) {
    const r = await callModel(AGUI_SYSTEM, prompt);
    calls.push(r);
    if (r.isError) break;
    const s = stripFences(r.text);
    if (round === 0) fenced = s.fenced;
    last = s.text;
    check = aguiCheck(task.id, last);
    if (round === 0) firstErrors = check.errors.map((e) => e.code);
    if (round === 0 && firstErrors.length && process.env.AGUI_EVAL_KEEP_FIRST) { fs.mkdirSync(path.join(outDir, "first"), { recursive: true }); fs.writeFileSync(path.join(outDir, "first", `${task.id}.txt`), r.text); }
    const pending = FIXW ? [...check.errors, ...check.warnings] : check.errors;
    if (!pending.length) break;
    prompt = `Build this UI:\n${task.prompt}\n\nYour previous answer:\n${last}\n\nThe validator ${check.errors.length ? "rejected it with these errors" : "accepted it but reports these warnings (the UI will not behave as intended)"}:\n${JSON.stringify(pending, null, 1)}\n\nReturn the complete corrected JSON document only.`;
  }
  const valid = !!check && !check.errors.length && !calls.at(-1)!.isError;
  return {
    output: last, ext: "json", valid, firstTryValid: calls.length === 1 && valid, fixRounds: calls.length - 1, fenced,
    remainingErrors: valid ? [] : (check?.errors ?? []).map((e) => e.code), firstErrors, warnings: (check?.warnings ?? []).map((w) => w.code), nodes: check?.nodes ?? 0, calls,
  };
}

async function genHtml(task: Task): Promise<Generated> {
  const r = await callModel(HTML_SYSTEM, `Build this UI:\n${task.prompt}`);
  const s = stripFences(r.text);
  const valid = !r.isError && /<html[\s>]/i.test(s.text) && /<\/html>/i.test(s.text);
  return { output: s.text, ext: "html", valid, firstTryValid: valid, fixRounds: 0, fenced: s.fenced, remainingErrors: [], nodes: 0, calls: [r] };
}

async function genHtmlJs(task: Task): Promise<Generated> {
  const r = await callModel(HTMLJS_SYSTEM, `Build this UI:\n${task.prompt}`);
  const s = stripFences(r.text);
  const valid = !r.isError && /<html[\s>]/i.test(s.text) && /<\/html>/i.test(s.text);
  return { output: s.text, ext: "html", valid, firstTryValid: valid, fixRounds: 0, fenced: s.fenced, remainingErrors: [], nodes: 0, calls: [r] };
}

async function genJsx(task: Task): Promise<Generated> {
  const r = await callModel(JSX_SYSTEM, `Build this UI:\n${task.prompt}`);
  const s = stripFences(r.text);
  // no compiler runs here: "valid" only means a default-exported component that returns JSX came back
  const valid = !r.isError && /export\s+default/.test(s.text) && /return\s*\(?\s*</.test(s.text);
  return { output: s.text, ext: "jsx", valid, firstTryValid: valid, fixRounds: 0, fenced: s.fenced, remainingErrors: [], nodes: 0, calls: [r] };
}

const GEN: Record<string, (t: Task) => Promise<Generated>> = { agui: genAGUI, html: genHtml, htmljs: genHtmlJs, jsx: genJsx };

// ---------- run ----------
const jobs: { t: Task; g: string }[] = [];
for (const t of tasks) for (const g of GENS) jobs.push({ t, g });
const results: EvalResult[] = [];
let next = 0, done = 0;
async function worker() {
  while (next < jobs.length) {
    const { t, g } = jobs[next++];
    const r = await GEN[g](t);
    fs.mkdirSync(path.join(outDir, g), { recursive: true });
    fs.writeFileSync(path.join(outDir, g, `${t.id}.${r.ext}`), r.output);
    if (g === "agui" && r.valid) {
      fs.mkdirSync(path.join(outDir, "artifacts"), { recursive: true });
      fs.copyFileSync(path.join(work, `${t.id}.artifact.json`), path.join(outDir, "artifacts", `${t.id}.artifact.json`));
    }
    const sum = (k: "outTok" | "inTok" | "cost" | "ms") => r.calls.reduce((a, c) => a + c[k], 0);
    results.push({
      task: t.id, gen: g, valid: r.valid, firstTryValid: r.firstTryValid, fixRounds: r.fixRounds, fenced: r.fenced,
      remainingErrors: r.remainingErrors, firstErrors: r.firstErrors ?? [], warnings: r.warnings ?? [], prompt: t.prompt, nodes: r.nodes, calls: r.calls.length, firstOutTok: r.calls[0].outTok,
      outTok: sum("outTok"), inTok: sum("inTok"), cost: sum("cost"), ms: sum("ms"), outBytes: Buffer.byteLength(r.output),
      modelError: r.calls.find((c) => c.isError) ? r.calls.find((c) => c.isError)!.error ?? "model error" : undefined,
    });
    done++;
    process.stderr.write(`\r${done}/${jobs.length} done`);
  }
}
await Promise.all(Array.from({ length: CONC }, worker));
process.stderr.write("\n");

// ---------- summary ----------
const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const pct = (n: number, d: number) => (d ? `${((100 * n) / d).toFixed(0)}% (${n}/${d})` : "-");
const summary: Record<string, GenSummary> = {};
for (const g of GENS) {
  const rs = results.filter((r) => r.gen === g);
  summary[g] = {
    tasks: rs.length,
    firstTryValid: rs.filter((r) => r.firstTryValid).length,
    finalValid: rs.filter((r) => r.valid).length,
    avgFixRounds: avg(rs.map((r) => r.fixRounds)),
    avgCalls: avg(rs.map((r) => r.calls)),
    avgFirstOutTok: avg(rs.map((r) => r.firstOutTok)),
    avgTotalOutTok: avg(rs.map((r) => r.outTok)),
    avgCostUsd: avg(rs.map((r) => r.cost)),
    avgSeconds: avg(rs.map((r) => r.ms)) / 1000,
    fencedOutputs: rs.filter((r) => r.fenced).length,
    modelErrors: rs.filter((r) => r.modelError).length,
    withWarnings: rs.filter((r) => r.warnings?.length).length,
  };
}
const line = (name: string, f: (s: GenSummary) => string) => `| ${name} | ${GENS.map((g) => f(summary[g])).join(" | ")} |`;
const md = [
  `# AGUI eval, ${runId}`,
  ``,
  `Model: ${MODEL}. Prompt arm: ${PROMPT_ARM}. Tasks: ${tasks.length}. Max fix rounds (agui): ${MAX_FIX}. Registry: ${manifest.id}@${manifest.version} (${Object.keys(manifest.components).length} components).`,
  ``,
  `| metric | ${GENS.join(" | ")} |`,
  `|---|${GENS.map(() => "---").join("|")}|`,
  line("valid on first try", (s) => pct(s.firstTryValid, s.tasks)),
  line("valid after fix loop", (s) => pct(s.finalValid, s.tasks)),
  line("avg fix rounds", (s) => s.avgFixRounds.toFixed(2)),
  line("avg model calls", (s) => s.avgCalls.toFixed(2)),
  line("avg output tokens, first call", (s) => s.avgFirstOutTok.toFixed(0)),
  line("avg output tokens, all calls", (s) => s.avgTotalOutTok.toFixed(0)),
  line("avg cost per task (USD)", (s) => s.avgCostUsd.toFixed(4)),
  line("avg seconds per task", (s) => s.avgSeconds.toFixed(1)),
  line("answers wrapped in ``` fences", (s) => String(s.fencedOutputs)),
  line("model/CLI errors", (s) => String(s.modelErrors)),
  line("valid but with warnings (e.g. state that does nothing)", (s) => (s.withWarnings ? String(s.withWarnings) : "-")),
  ``,
  `"valid" for html only means a full <html> document came back; there is no validator, so it is not comparable to agui's validity.`,
  ``,
  `First-attempt agui errors by code: ${JSON.stringify(Object.fromEntries(Object.entries(results.filter((r) => r.gen === "agui").flatMap((r) => r.firstErrors).reduce((m: Record<string, number>, c) => ((m[c] = (m[c] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1])))}`,
  ``,
  `AGUI tasks that never became valid:`,
  ...results.filter((r) => r.gen === "agui" && !r.valid).map((r) => `- ${r.task}: ${r.modelError ?? r.remainingErrors.join(", ")}`),
].join("\n");
fs.writeFileSync(path.join(outDir, "summary.md"), md + "\n");
fs.writeFileSync(path.join(outDir, "results.json"), JSON.stringify({ model: MODEL, runId, maxFix: MAX_FIX, promptArm: PROMPT_ARM, registry: REG, tasksFile: TASKS_FILE, summary, results }, null, 1));
console.log(md);
console.log(`\nraw outputs and results: ${path.relative(process.cwd(), outDir)}`);

if (RENDER) {
  const r = spawnSync("node", [path.join(root, "tools/render-results.ts"), outDir], { stdio: "inherit" });
  if (r.status) console.error("render step failed");
}
// behaviour runs on the Rust runtime (wasm), the reference implementation; the JS preview does not know lists or resources
if (BEHAVE && GENS.includes("htmljs")) {
  fs.mkdirSync(path.join(outDir, "pages"), { recursive: true });
  for (const r of results.filter((x) => x.gen === "htmljs" && x.valid)) fs.copyFileSync(path.join(outDir, "htmljs", `${r.task}.html`), path.join(outDir, "pages", `${r.task}.htmljs.html`));
  spawnSync("node", [path.join(root, "tools/behave.ts"), outDir, "--gen", "htmljs", "--scenarios", arg("--behaviour", "eval/behaviour.json")], { stdio: "inherit" });
}
if (BEHAVE && GENS.includes("agui")) {
  spawnSync("node", [path.join(root, "tools/wasm-pages.ts"), outDir], { stdio: "inherit" });
  spawnSync("node", [path.join(root, "tools/behave.ts"), outDir, "--gen", "agui", "--pages", "pages-wasm", "--scenarios", arg("--behaviour", "eval/behaviour.json")], { stdio: "inherit" });
}
