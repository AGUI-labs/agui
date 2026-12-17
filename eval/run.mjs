#!/usr/bin/env node
// Luna eval harness. No dependencies. Calls the model through the `claude` CLI in headless mode
// (uses the logged-in account; no API key needed).
//
//   node eval/run.mjs [--model sonnet] [--limit 6] [--tasks id1,id2] [--tasks-file tasks.stretch.json]
//                     [--gens luna,html] [--max-fix 3] [--concurrency 3] [--render]
//   --registry <dir under registry/>  default minimal-ui; solidui uses registry/solidui
//   --behave  after rendering, run eval/behaviour.json click/type/assert scenarios (luna only)
//   --fix-warnings  feed validator warnings into the fix loop too, not only errors
//   --render  also screenshots every output (luna via tools/preview, html in Chrome) and writes gallery.html
//
// Generators (same model, same task text):
//   luna : system prompt built from the registry manifest; output checked by `luna build`; on errors the
//          diagnostics are sent back, up to --max-fix times.
//   html : plain HTML + Tailwind (CDN). No validator exists, so "valid" only means "looks like a full HTML file".
//
// What this measures: Luna validity and fix-loop cost, and output size/cost versus plain HTML.
// What it does NOT measure yet: how good the rendered UI looks. That needs a renderer (not built).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const LUNA = path.join(root, "target/release/luna");

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
const REG = arg("--registry", "minimal-ui");
const MANIFEST = path.join(root, `registry/${REG}/manifest.json`);
const MODEL = arg("--model", "sonnet");
const LIMIT = Number(arg("--limit", "0"));
const ONLY = arg("--tasks", "");
const GENS = arg("--gens", "luna,html").split(",");
const MAX_FIX = Number(arg("--max-fix", "3"));
const CONC = Number(arg("--concurrency", "3"));
const TASKS_FILE = arg("--tasks-file", "tasks.json");
const RENDER = process.argv.includes("--render") || process.argv.includes("--behave");
const BEHAVE = process.argv.includes("--behave");
const FIXW = process.argv.includes("--fix-warnings");

if (!fs.existsSync(LUNA)) { console.error("build first: cargo build --release"); process.exit(2); }
let tasks = JSON.parse(fs.readFileSync(path.join(here, TASKS_FILE), "utf8"));
if (ONLY) tasks = tasks.filter((t) => ONLY.split(",").includes(t.id));
if (LIMIT) tasks = tasks.slice(0, LIMIT);

const runId = new Date().toISOString().replace(/[:.]/g, "-");
const outDir = path.join(here, "results", runId);
fs.mkdirSync(outDir, { recursive: true });
const work = fs.mkdtempSync(path.join(os.tmpdir(), "luna-eval-"));

// ---------- prompts ----------
const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const example = fs.readFileSync(path.join(root, REG === "solidui" ? "spec/examples/solidui-counter.json" : "spec/examples/counter.json"), "utf8");

function describeRegistry(m) {
  return Object.entries(m.components).map(([name, c]) => {
    const props = Object.entries(c.props || {}).map(([p, s]) => {
      const t = s.enum ? s.enum.map((v) => JSON.stringify(v)).join("|") : s.type;
      const bits = [`${p}: ${t}`];
      if (s.required) bits.push("required");
      if ("default" in s) bits.push(`default ${JSON.stringify(s.default)}`);
      return `    - ${bits.join(", ")}${s.description ? ` (${s.description})` : ""}`;
    });
    const ch = c.children?.allow ?? "any";
    const events = Object.keys(c.events || {});
    return [`${name}: ${c.semantics}`, props.length ? "  props:\n" + props.join("\n") : "  props: none",
      `  events: ${events.length ? events.join(", ") : "none"}`, `  children: ${Array.isArray(ch) ? ch.join(", ") : ch}`].join("\n");
  }).join("\n\n");
}

// How the model is told about lists, data and resources (what the arms of the experiment differ in):
//   base  : nothing (the original prompt)
//   terse : the facts, as a short reference, like a spec table
//   skill : skills/luna/SKILL.md "Lists, data and resources" section: JavaScript analogies, where the analogy breaks, examples, common errors
const PROMPT_ARM = arg("--prompt", "base");
const TERSE_LISTS = `
ARRAYS, LISTS AND RESOURCES
- State type "array": { "type": "array", "items": "string"|"number"|"boolean" | { "fields": { "<name>": "<scalar type>" } }, "initial": [...] }.
- Node { "kind": "each", "of": { "bind": "state.<array>" }, "as": "<name>", "children": [template nodes] } repeats the children once per item, in place. In the template: { "bind": "<as>.<field>" } (object items), { "bind": "<as>" } (plain items), { "bind": "index" } (position from 0).
- Actions: list.append { target, value } (object items: value is an object with every field), list.remove { target, index }, list.set { target, index, field?, value }, list.clear { target }.
- { "fn": "length", "args": [{ "bind": "state.<array>" }] } counts items. An array state cannot be shown or compared directly. No each inside each.
- Top-level "resources": { "<name>": { "url": "https://...", "into": "<state>", "path": "a.b", "loading": "<boolean state>", "error": "<string state>", "auto": true } } fetches JSON when the page opens; the value at path goes into the state (a string, number, boolean or array state). To fill several states from one answer use "fields": { "<state>": "<path>", ... } instead of into/path (one request, all or nothing). resource.refetch { resource } fetches again.`;
function skillLists() {
  const s = fs.readFileSync(path.join(root, "skills/luna/SKILL.md"), "utf8");
  const a = s.indexOf("## Lists, data and resources"), b = s.indexOf("## Common mistakes");
  const errors = s.slice(b);
  return "\n" + s.slice(a, b).replace("## Lists, data and resources", "LISTS, DATA AND RESOURCES (arrays, each, list actions, resources)") + "\n" + errors.replace("## Common mistakes and what the compiler says", "COMMON MISTAKES AND WHAT THE COMPILER SAYS");
}
const ARM_TEXT = PROMPT_ARM === "terse" ? TERSE_LISTS : PROMPT_ARM === "skill" ? skillLists() : "";
const LUNA_SYSTEM = `You write user interfaces in Luna, a JSON UI language. Reply with ONE JSON document and nothing else: no markdown fences, no commentary.

DOCUMENT
{ "specVersion": "1", "state": { "<name>": { "type": "string|number|boolean", "initial": <value> } }, "root": <node> }
"state" is optional. Declare every state name you bind to.

NODES (every node is an object with "kind")
- component: { "kind": "component", "name": "<registry component>", "key"?: string, "props"?: {...}, "on"?: {...}, "children"?: [nodes] }
- element: { "kind": "element", "tag": "<html tag>", "props"?: {...}, "on"?: {...}, "children"?: [nodes] }   (plain tags such as div, p, a, ul, ol, li, table, thead, tbody, tr, th, td, strong, em, hr; prefer components when one fits)
- text: { "kind": "text", "value": "<string>" or { "bind": "state.<name>" } or an expression }
- fragment: { "kind": "fragment", "children": [nodes] }   (a fragment cannot have "visible")
Every node except a fragment may have "visible": true/false, a { "bind": "state.<name>" } to a boolean state, or a boolean expression. The node exists only while it is true. Use it for panels that open and close, error messages, tabs, steps. Unknown fields on a node are errors, so do not invent any (there is no "if", "hidden" or "condition").

EXPRESSIONS
{ "fn": "<name>", "args": [operand, ...] }  where an operand is a string, number, boolean, { "bind": "state.<name>" } or another expression. Use them in props, text values, "visible" and in the "value" of state.set. They are pure functions of state, there is nothing else.
- eq, neq (2 args, same type) -> boolean.  gt, gte, lt, lte (2 numbers) -> boolean.
- not (1 boolean), and, or (2+ booleans) -> boolean.
- add, mul, min, max (2+ numbers), sub (2 numbers) -> number.
- concat (2+ values of any type) -> string.  length (1 string) -> number.
- if (condition boolean, then, else; both branches the same type) -> that type.
Examples: { "fn": "gt", "args": [{ "bind": "state.count" }, 0] }   { "fn": "concat", "args": ["Total: ", { "fn": "mul", "args": [{ "bind": "state.qty" }, 5] }] }
Props that are booleans (for example "disabled") accept an expression, so a button can be disabled while a field is empty: "disabled": { "fn": "eq", "args": [{ "fn": "length", "args": [{ "bind": "state.name" }] }, 0] }

RULES
- Use only components, props and events listed in the registry below. Do not invent props.
- Read state with { "bind": "state.<name>" } wherever a prop or text value is expected. Compute derived values (totals, lengths, comparisons) with expressions instead of adding extra state.
- Make the UI actually behave: whatever the task says should appear, hide, enable, disable or change must be driven by state through bindings, "visible" and expressions.
- Events go in "on": { "<event>": [ { "action": "<action>", ... } ] }. Allowed actions: state.set, state.update, nav.go, resource.refetch.
- No scripts, no inline handler props (onclick...), no style or className props. URLs must be https:, mailto:, a relative path starting with /, or #anchor.
- Keys are optional; if you give one it must be unique.

REGISTRY "${manifest.id}"
${describeRegistry(manifest)}

EXAMPLE (a counter)
${example.trim()}
${ARM_TEXT}`;

const HTML_SYSTEM = `You write user interfaces as one complete, self-contained HTML file. Use Tailwind CSS through the CDN script <script src="https://cdn.tailwindcss.com"></script>. Make it look clean and professional. Reply with the HTML file only: no markdown fences, no commentary.`;

// ---------- model call ----------
function callModel(system, prompt) {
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

function stripFences(s) {
  const m = s.trim().match(/^```[a-zA-Z]*\n([\s\S]*?)\n```$/);
  return { text: m ? m[1] : s.trim(), fenced: !!m };
}

function lunaCheck(id, doc) {
  const f = path.join(work, `${id}.json`), a = path.join(work, `${id}.artifact.json`);
  fs.writeFileSync(f, doc);
  const r = spawnSync(LUNA, ["build", f, "--registry", MANIFEST, "-o", a, "--json"], { encoding: "utf8" });
  let diags = [];
  try { diags = JSON.parse(r.stdout || "[]"); } catch { diags = [{ code: "UI1001", message: "luna output unreadable", pointer: "" }]; }
  const errors = diags.filter((d) => d.severity !== "warning");
  const warnings = diags.filter((d) => d.severity === "warning");
  let nodes = 0;
  if (!errors.length && fs.existsSync(a)) nodes = JSON.parse(fs.readFileSync(a, "utf8")).nodes.length;
  return { errors, warnings, nodes };
}

// ---------- generators ----------
async function genLuna(task) {
  const calls = [];
  let prompt = `Build this UI:\n${task.prompt}`;
  let last = "", check = null, fenced = false, firstErrors = [];
  for (let round = 0; round <= MAX_FIX; round++) {
    const r = await callModel(LUNA_SYSTEM, prompt);
    calls.push(r);
    if (r.isError) break;
    const s = stripFences(r.text);
    if (round === 0) fenced = s.fenced;
    last = s.text;
    check = lunaCheck(task.id, last);
    if (round === 0) firstErrors = check.errors.map((e) => e.code);
    if (round === 0 && firstErrors.length && process.env.LUNA_EVAL_KEEP_FIRST) { fs.mkdirSync(path.join(outDir, "first"), { recursive: true }); fs.writeFileSync(path.join(outDir, "first", `${task.id}.txt`), r.text); }
    const pending = FIXW ? [...check.errors, ...check.warnings] : check.errors;
    if (!pending.length) break;
    prompt = `Build this UI:\n${task.prompt}\n\nYour previous answer:\n${last}\n\nThe validator ${check.errors.length ? "rejected it with these errors" : "accepted it but reports these warnings (the UI will not behave as intended)"}:\n${JSON.stringify(pending, null, 1)}\n\nReturn the complete corrected JSON document only.`;
  }
  const valid = !!check && !check.errors.length && !calls.at(-1).isError;
  return {
    output: last, ext: "json", valid, firstTryValid: calls.length === 1 && valid, fixRounds: calls.length - 1, fenced,
    remainingErrors: valid ? [] : (check?.errors ?? []).map((e) => e.code), firstErrors, warnings: (check?.warnings ?? []).map((w) => w.code), nodes: check?.nodes ?? 0, calls,
  };
}

async function genHtml(task) {
  const r = await callModel(HTML_SYSTEM, `Build this UI:\n${task.prompt}`);
  const s = stripFences(r.text);
  const valid = !r.isError && /<html[\s>]/i.test(s.text) && /<\/html>/i.test(s.text);
  return { output: s.text, ext: "html", valid, firstTryValid: valid, fixRounds: 0, fenced: s.fenced, remainingErrors: [], nodes: 0, calls: [r] };
}

const GEN = { luna: genLuna, html: genHtml };

// ---------- run ----------
const jobs = [];
for (const t of tasks) for (const g of GENS) jobs.push({ t, g });
const results = [];
let next = 0, done = 0;
async function worker() {
  while (next < jobs.length) {
    const { t, g } = jobs[next++];
    const r = await GEN[g](t);
    fs.mkdirSync(path.join(outDir, g), { recursive: true });
    fs.writeFileSync(path.join(outDir, g, `${t.id}.${r.ext}`), r.output);
    if (g === "luna" && r.valid) {
      fs.mkdirSync(path.join(outDir, "artifacts"), { recursive: true });
      fs.copyFileSync(path.join(work, `${t.id}.artifact.json`), path.join(outDir, "artifacts", `${t.id}.artifact.json`));
    }
    const sum = (k) => r.calls.reduce((a, c) => a + c[k], 0);
    results.push({
      task: t.id, gen: g, valid: r.valid, firstTryValid: r.firstTryValid, fixRounds: r.fixRounds, fenced: r.fenced,
      remainingErrors: r.remainingErrors, firstErrors: r.firstErrors ?? [], warnings: r.warnings ?? [], prompt: t.prompt, nodes: r.nodes, calls: r.calls.length, firstOutTok: r.calls[0].outTok,
      outTok: sum("outTok"), inTok: sum("inTok"), cost: sum("cost"), ms: sum("ms"), outBytes: Buffer.byteLength(r.output),
      modelError: r.calls.some((c) => c.isError) ? r.calls.find((c) => c.isError).error ?? "model error" : undefined,
    });
    done++;
    process.stderr.write(`\r${done}/${jobs.length} done`);
  }
}
await Promise.all(Array.from({ length: CONC }, worker));
process.stderr.write("\n");

// ---------- summary ----------
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const pct = (n, d) => (d ? `${((100 * n) / d).toFixed(0)}% (${n}/${d})` : "-");
const summary = {};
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
const line = (name, f) => `| ${name} | ${GENS.map((g) => f(summary[g])).join(" | ")} |`;
const md = [
  `# Luna eval, ${runId}`,
  ``,
  `Model: ${MODEL}. Prompt arm: ${PROMPT_ARM}. Tasks: ${tasks.length}. Max fix rounds (luna): ${MAX_FIX}. Registry: ${manifest.id}@${manifest.version} (${Object.keys(manifest.components).length} components).`,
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
  `"valid" for html only means a full <html> document came back; there is no validator, so it is not comparable to luna's validity.`,
  ``,
  `First-attempt luna errors by code: ${JSON.stringify(Object.fromEntries(Object.entries(results.filter((r) => r.gen === "luna").flatMap((r) => r.firstErrors).reduce((m, c) => ((m[c] = (m[c] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1])))}`,
  ``,
  `Luna tasks that never became valid:`,
  ...results.filter((r) => r.gen === "luna" && !r.valid).map((r) => `- ${r.task}: ${r.modelError ?? r.remainingErrors.join(", ")}`),
].join("\n");
fs.writeFileSync(path.join(outDir, "summary.md"), md + "\n");
fs.writeFileSync(path.join(outDir, "results.json"), JSON.stringify({ model: MODEL, runId, maxFix: MAX_FIX, promptArm: PROMPT_ARM, registry: REG, tasksFile: TASKS_FILE, summary, results }, null, 1));
console.log(md);
console.log(`\nraw outputs and results: ${path.relative(process.cwd(), outDir)}`);

if (RENDER) {
  const r = spawnSync("node", [path.join(root, "tools/render-results.mjs"), outDir], { stdio: "inherit" });
  if (r.status) console.error("render step failed");
}
// behaviour runs on the Rust runtime (wasm), the reference implementation; the JS preview does not know lists or resources
if (BEHAVE) {
  spawnSync("node", [path.join(root, "tools/wasm-pages.mjs"), outDir], { stdio: "inherit" });
  spawnSync("node", [path.join(root, "tools/behave.mjs"), outDir, "--gen", "luna", "--pages", "pages-wasm", "--scenarios", arg("--behaviour", "eval/behaviour.json")], { stdio: "inherit" });
}
