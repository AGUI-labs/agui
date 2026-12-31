#!/usr/bin/env node
// GEMINI_API_KEY=... node eval/dsl.ts [--model gemini-3.5-flash-lite] [--reps 2] [--limit 24] [--sum]
// textDSL against JSON: the same tasks, the same model, the same (short) component list. New pages: the model writes the
// whole page. Changes: it writes the whole page as JSON, or only what differs in textDSL (agui_edit). A page that does not
// compile goes back to the model with the compiler's messages, up to 3 times; those tokens are counted.
// Writes eval/results/dsl-<model>/ (rows.json, every answer, and docs/ with the valid pages). --sum only prints the table.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { buildAguiSystem } from "./prompt.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..") + "/";
const opt = (k: string, d: string) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const model = opt("--model", "gemini-3.5-flash-lite"), KEY = process.env.GEMINI_API_KEY ?? "";
const AGUI = root + "target/release/agui", out = `${root}eval/results/dsl-${model}/`;
const J = (f: string) => JSON.parse(fs.readFileSync(root + f, "utf8"));
type Node = { kind?: string; name?: string; props?: Record<string, any>; on?: Record<string, any[]>; children?: Node[] };
type Doc = { specVersion: string; state?: Record<string, unknown>; root: Node };
type Task = { id: string; prompt: string; type: "create" | "edit"; doc?: Doc; ok?: (d: any, o: any) => boolean };
type Call = { in: number; out: number; ms: number; why?: string };
type Row = { id: string; type: string; arm: string; rep: number; valid: boolean; right: boolean | null; calls: Call[] };

// ---------- the table ----------
const PRICE: Record<string, [number, number]> = { "gemini-3.5-flash-lite": [0.3, 2.5], "gemini-3.1-flash-lite": [0.25, 1.5] }; // $ per million tokens, in and out (December 2026)
function sum() {
  const all: Row[] = JSON.parse(fs.readFileSync(out + "rows.json", "utf8")), p = PRICE[model];
  // a run that stopped early (the daily limit of a free key): only the tasks that both arms finished are compared
  const rows = all.filter((r) => all.some((q) => q.id === r.id && q.rep === r.rep && q.arm !== r.arm));
  if (rows.length < all.length) console.error(`${all.length - rows.length} of ${all.length} rows left out: the other arm is missing`);
  console.log("| " + model + " | first try | valid | right | input | output | seconds | $ per 1,000 |\n|---|---|---|---|---|---|---|---|");
  for (const type of ["create", "edit"]) for (const arm of ["json", "dsl"]) {
    const x = rows.filter((r) => r.type === type && r.arm === arm); if (!x.length) continue;
    const av = (k: "in" | "out" | "ms") => x.reduce((a, r) => a + r.calls.reduce((b, c) => b + c[k], 0), 0) / x.length;
    console.log(`| ${type} ${arm} | ${x.filter((r) => r.valid && r.calls.length === 1).length}/${x.length} | ${x.filter((r) => r.valid).length} | ${type === "edit" ? x.filter((r) => r.right).length : "-"} | ${Math.round(av("in"))} | ${Math.round(av("out"))} | ${(av("ms") / 1000).toFixed(2)} | ${p ? ((av("in") * p[0] + av("out") * p[1]) / 1000).toFixed(2) : "?"} |`);
  }
}
if (process.argv.includes("--sum")) { sum(); process.exit(); }
if (!KEY) { console.error("set GEMINI_API_KEY"); process.exit(1); }

// ---------- prompts ----------
const GUIDE = fs.readFileSync(root + "crates/agui-cli/src/text.rs", "utf8").match(/GUIDE: &str = r#"([\s\S]*?)"#;/)![1];
const agui = (args: string[], input: string, cwd = root) => spawnSync(AGUI, args, { cwd, input, encoding: "utf8" });
const jsonSys = buildAguiSystem({ root, reg: "solidui", arm: "terse", indent: true, short: true });
const from = jsonSys.indexOf('REGISTRY "'), to = jsonSys.indexOf("EXAMPLE (a counter)");
if (from < 0 || to < from) throw new Error("the prompt has no component list");
const list = jsonSys.slice(from, to).replace('{ "bind": "event.value" }', "$event.value");
const example = agui(["dsl", "-"], fs.readFileSync(root + "spec/examples/solidui-counter.json", "utf8")).stdout.trim();
const dslSys = `You write user interfaces in textDSL, a small line based UI language. Reply with ONE document in this language and nothing else: no markdown fences, no commentary, no JSON.

DOCUMENT (one item per line; children are indented by 2 spaces under their parent)
spec 1
state <name>: string|number|boolean = <initial>
<root node>
State lines are optional. Declare every state name you use.

NODES
- component: <Component> <prop>=<value> <prop>=<value>
- element: <tag> <prop>=<value>   (a lowercase name is a plain html tag such as div, p, a, ul, ol, li, table, thead, tbody, tr, th, td, strong, em, hr; prefer components when one fits)
- text: text <value>   (a text node)
- fragment: fragment   (groups its children)
- events: a line "on <event>: <action> <key>=<value>; <action> <key>=<value>" indented under the component, before its children
Every node except a fragment may end with "if <condition>": a boolean state or a boolean expression. The node exists only while it is true. Use it for panels that open and close, error messages, tabs, steps.

VALUES
- text: a single plain word needs no quotes (primary, md); everything else is quoted: "Hello, world". Numbers: 12, 3.5. Booleans: true, false.
- state: $name (for example $count). In a handler the payload of the event: $event.value, $event.checked.
- lists and objects: ["Free", "Pro"]   [{key: name, label: "Full name"}, {key: age, label: Age}]   (they may go over several lines)

EXPRESSIONS
name(arg, arg) where an argument is a value or another expression. There are no operators such as == or +. Use them in props, text, after "if" and in the value of state.set. They are pure functions of state, there is nothing else.
- eq, neq (2 args, same type) -> boolean.  gt, gte, lt, lte (2 numbers) -> boolean.
- not (1 boolean), and, or (2+ booleans) -> boolean.
- add, mul, min, max (2+ numbers), sub (2 numbers) -> number.
- concat (2+ values of any type) -> string.  length (1 string) -> number.
- if (condition boolean, then, else; both branches the same type) -> that type.
Examples: gt($count, 0)   concat("Total: ", mul($qty, 5))
Props that are booleans (for example disabled) accept an expression, so a button can be disabled while a field is empty: disabled=eq(length($name), 0)

RULES
- Use only components, props and events listed in the registry below. Do not invent props.
- Read state with $name wherever a prop or text value is expected. Compute derived values (totals, lengths, comparisons) with expressions instead of adding extra state.
- Make the UI actually behave: whatever the task says should appear, hide, enable, disable or change must be driven by state through $name, "if" and expressions.
- Allowed actions: state.set target=<state> value=<value>; state.update target=<state> op=inc|dec|toggle; nav.go to="/path"; resource.refetch resource=<name>.
- No scripts, no inline handler props (onclick...), no style or className props. URLs must be https:, mailto:, a relative path starting with /, or #anchor.

${list}EXAMPLE (a counter)
${example}

ARRAYS, LISTS AND RESOURCES
- Array state: state tags: array of string = [a, b]   or, for objects, state todos: array of {text: string, done: boolean} = [{text: "Buy milk", done: false}]
- each <name> in $<array>   repeats its indented children once per item, in place. In the children: $<name>.<field> (object items), $<name> (plain items), $index (position from 0).
- Actions: list.append target=<array> value=<item> (object items: every field, value={text: $draft, done: false}), list.remove target=<array> index=$index  (or where={field: value}), list.set target=<array> index=$index field=<field> value=<value> (or where=), list.clear target=<array>. where picks the first item whose fields all equal the values, for events that carry an id but no position.
- length($<array>) counts items. An array state cannot be shown or compared directly. No each inside each.
- resource <name> url="https://..." into=<state> path="a.b" loading=<boolean state> error=<string state> auto=true   fetches JSON when the page opens; the value at path goes into the state (a string, number, boolean or array state). To fill several states from one answer use fields={<state>: "<path>", ...} instead of into/path (one request, all or nothing). resource.refetch resource=<name> fetches again. The url may contain {state} placeholders after the host ("https://api.example.com/search?q={query}"): the current value of that string/number/boolean state, URL-encoded, at the time of each request. Changing the state does not fetch by itself: set it and resource.refetch in the same handler.

THE SAME IN SHORT
${GUIDE}`;
const editSys = jsonSys.replace(/Reply with ONE JSON document[^\n]*/, `You change a page that exists. You see the page in textDSL; its file is JSON. Reply with ONE JSON object and nothing else: {"changes": [{"old": "...", "new": "..."}]}. old is a piece of the page's text, copied exactly, that is there only once (take a whole line, or two when needed); new is what stands there instead, in textDSL too. Keep old short: only the lines that change.\n\nTEXTDSL\n${GUIDE}`);

// ---------- tasks ----------
const known = { ...J("eval/behaviour.json"), ...J("eval/behaviour.lists.json") };
const create: Task[] = [...J("eval/tasks.stretch.json"), ...J("eval/tasks.lists.json")].filter((t: Task) => known[t.id]).map((t: Task) => ({ ...t, type: "create" }));
const X = (n: string): Doc => J(`spec/examples/solidui-${n}.json`);
const big: Doc = { specVersion: "1", state: { ...X("dashboard").state, ...X("form").state, ...X("kit-demo").state }, root: { kind: "component", name: "Column", children: [X("dashboard").root, X("form").root, X("kit-demo").root, X("table").root] } };
const all = (d: Doc) => { const r: Node[] = []; (function w(n: Node) { if (!n || typeof n !== "object") return; r.push(n); (n.children || []).forEach(w); })(d.root); return r; };
const count = (d: Doc) => all(d).length, by = (d: Doc, name: string, f: (p: any, n: any) => boolean = () => true) => all(d).filter((n) => (n.name === name) && f(n.props || {}, n));
const E = (id: string, doc: Doc, prompt: string, ok: Task["ok"]): Task => ({ id, type: "edit", doc, prompt, ok });
const edits = [
  E("rename-button", X("dashboard"), 'Change the label of the "Send invite" button to "Invite".', (d, o) => count(d) === count(o) && by(d, "Button", (p) => p.label === "Invite").length === 1),
  E("add-card", X("dashboard"), 'Add a third card titled "Revenue" with the heading "$9,300" to the grid, after the Storage card.', (d, o) => { const g = by(d, "Grid")[0]; return g?.children?.length === 3 && g.children[2].props?.title === "Revenue" && /9,300/.test(JSON.stringify(g.children[2])) && count(d) === count(o) + 2; }),
  E("remove-field", X("form"), "Remove the plan select and its state.", (d, o) => !by(d, "Select").length && !d.state.plan && count(d) === count(o) - 1),
  E("add-option", X("form"), 'Add "Enterprise" as the last plan option.', (d, o) => count(d) === count(o) && JSON.stringify(by(d, "Select")[0]?.props?.options) === '["Free","Pro","Team","Enterprise"]'),
  E("add-row", X("table"), "Add a row: Sugar, quantity 5, at the end.", (d) => { const r = by(d, "Table")[0]?.props?.rows; return r?.length === 3 && r[2].item === "Sugar" && String(r[2].qty) === "5"; }),
  E("reset-button", X("counter"), 'Add a "Reset" button next to Add that sets the count to 0.', (d, o) => count(d) === count(o) + 1 && by(d, "Button", (p, n) => p.label === "Reset" && n.on?.press?.[0]?.action === "state.set" && n.on.press[0].value === 0).length === 1),
  E("move-up", X("kit-demo"), "Move the progress bar to be the first thing inside the card.", (d, o) => count(d) === count(o) && d.root.children[0].name === "Progress"),
  E("big-title", big, 'Change the title of the "Create account" card to "Join us".', (d, o) => count(d) === count(o) && by(d, "Card", (p) => p.title === "Join us").length === 1 && !by(d, "Card", (p) => p.title === "Create account").length),
  E("big-steps", big, "The step progress has 4 steps now. Make it 5 steps, so that Next stops at 5 and the bar is full at step 5.", (d, o) => { const s = JSON.stringify(d); return count(d) === count(o) && s.includes(JSON.stringify([{ bind: "state.step" }, 5])) && s.includes(JSON.stringify([{ bind: "state.step" }, 20])); }),
  E("big-column", big, 'Add a "Price" column to the order table: Tea costs $3 and Rice costs $4.', (d, o) => { const t = by(d, "Table")[0]?.props; return count(d) === count(o) && t?.columns?.length === 3 && t.columns[2].label === "Price" && t.rows.every((r: object) => Object.keys(r).length === 3); }),
];
const tasks = [...create, ...edits].slice(0, +opt("--limit", "99"));

// ---------- model ----------
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let next = 0; // (the free plan allows 15 calls a minute)
async function ask(system: string, messages: { role: string; content: string }[], json: boolean): Promise<Call & { text: string }> {
  for (let k = 0; ; k++) {
    const now = Date.now(), at = Math.max(now, next); next = at + 4400; await sleep(at - now);
    const t0 = performance.now();
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": KEY }, signal: AbortSignal.timeout(180000),
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.content }] })), generationConfig: { maxOutputTokens: 32768, ...(json ? { responseMimeType: "application/json" } : {}) } }) });
      if (!r.ok) throw new Error(r.status + " " + (await r.text()).slice(0, 2000).replaceAll(KEY, "***"));
      const d: any = await r.json(), text = (d.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? "").join("");
      if (!text) throw new Error("empty answer");
      return { text, ms: performance.now() - t0, in: d.usageMetadata?.promptTokenCount ?? 0, out: (d.usageMetadata?.candidatesTokenCount ?? 0) + (d.usageMetadata?.thoughtsTokenCount ?? 0) };
    } catch (e: any) { if (k >= 11 || /PerDay|per day/i.test(e.message)) throw e; await sleep(Math.min(30000, 4000 * (k + 1))); }
  }
}
const unfence = (s: string) => (s.match(/```[a-zA-Z]*\n([\s\S]*?)\n?```/)?.[1] ?? s).trim();
/** The page's JSON, or what is wrong with it. */
function compile(raw: string, dsl: boolean): { doc?: string; why?: string } {
  if (dsl) { const r = agui(["dsl", "-"], raw, os.tmpdir()); return r.status ? { why: r.stderr.trim() } : { doc: r.stdout }; }
  const j = JSON.parse(agui(["check", "-", "--registry", "vendor/solidui/manifest.json", "--json"], raw).stdout || '{"diagnostics":[{"severity":"error","code":"READ","pointer":"","message":"not JSON"}]}');
  const bad = j.diagnostics.filter((d: any) => d.severity === "error").slice(0, 12);
  return bad.length ? { why: bad.map((d: any) => `- ${d.code} at ${d.pointer}: ${d.message}${d.hint ? " " + JSON.stringify(d.hint) : ""}`).join("\n") } : { doc: raw };
}
// a project for the changes: agui_read and agui_edit as an agent calls them
const base = fs.mkdtempSync(path.join(os.tmpdir(), "agui-dsl-")); agui(["init", "p", "--template", "base", "--yes"], "", base); fs.rmSync(base + "/p/src/pages/layout.json", { force: true });
const page = base + "/p/src/pages/index.json", F = { file: "src/pages/index.json" };
const tool = (name: string, args: object) => { const v = JSON.parse(agui(["mcp"], JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }) + "\n", base + "/p").stdout).result; return { bad: v.isError as boolean, text: v.content[0].text as string }; };

async function one(t: Task, arm: string, rep: number): Promise<Row> {
  const dsl = arm === "dsl", change = dsl && t.type === "edit", calls: Call[] = [];
  let doc: string | undefined, now = t.doc && JSON.stringify(t.doc, null, 2);
  if (change) { fs.writeFileSync(page, now!); now = tool("agui_read", F).text.split("(the file is JSON; change it with agui_edit)\n\n")[1]; }
  const messages = [{ role: "user", content: !t.doc ? `Build this UI:\n${t.prompt}` : change ? `The page's text:\n${now}\nChange it as follows and keep everything else as it is: ${t.prompt}` : `Here is the current document:\n${now}\n\nChange it as follows, keep everything else as it is, and reply with the whole new document: ${t.prompt}` }];
  for (let i = 0; i < 4 && doc === undefined; i++) {
    const { text, ...call } = await ask(change ? editSys : dsl ? dslSys : jsonSys, messages, !dsl || change), raw = unfence(text);
    let r: { doc?: string; why?: string };
    if (change) { // (nothing is awaited between the two: the other worker cannot change the file in between)
      fs.writeFileSync(page, JSON.stringify(t.doc, null, 2));
      try { const a = JSON.parse(raw), said = tool("agui_edit", { ...F, changes: a.changes ?? a }); r = said.bad ? { why: said.text } : { doc: fs.readFileSync(page, "utf8") }; } catch (e: any) { r = { why: "not JSON: " + e.message }; }
    } else r = compile(raw, dsl);
    calls.push({ ...call, why: r.why }); doc = r.doc;
    fs.writeFileSync(`${out}${t.id}.${arm}.${rep}.${i}.${dsl ? "txt" : "json"}`, raw);
    messages.push({ role: "model", content: text }, { role: "user", content: `The AGUI compiler rejected that:\n${r.why}\n\nFix every error and reply with the ${change ? "corrected {\"changes\": [...]}" : "whole corrected document"} only.` });
  }
  if (doc) fs.writeFileSync(`${out}docs/${t.id}.${arm}.${rep}.json`, doc);
  let right: boolean | null = null; if (t.ok) try { right = !!doc && t.ok(JSON.parse(doc), t.doc); } catch { right = false; }
  return { id: t.id, type: t.type, arm, rep, valid: !!doc, right, calls };
}
fs.mkdirSync(out + "docs", { recursive: true });
const rows: Row[] = [], jobs: [Task, number, string[]][] = [];
for (let r = 1; r <= +opt("--reps", "2"); r++) tasks.forEach((t, i) => jobs.push([t, r, (i + r) % 2 ? ["dsl", "json"] : ["json", "dsl"]]));
const total = jobs.length * 2;
await Promise.all([1, 2].map(async () => { for (let j; (j = jobs.shift()); ) for (const arm of j[2]) { const r = await one(j[0], arm, j[1]); rows.push(r); console.log(`${rows.length}/${total}`, r.id, arm, r.valid ? "valid" : "NOT VALID", `x${r.calls.length}`, r.right === null ? "" : r.right ? "right" : "WRONG"); fs.writeFileSync(out + "rows.json", JSON.stringify(rows)); } }));
fs.rmSync(base, { recursive: true, force: true });
sum();
