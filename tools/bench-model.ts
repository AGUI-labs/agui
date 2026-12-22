#!/usr/bin/env node
// How well does a real model write AGUI? Runs the AI Playground's own loop (site/src/ai-llm.js: same system prompt, same fix loop) for a
// list of prompts against the real compiler (the `agui` binary), and reports first-try validity, validity after fixes, attempts, latency
// and the error codes the model ran into.
//
//   AGUI_BENCH_KEY=<key> node tools/bench-model.ts --provider anthropic --model claude-sonnet-5-5 [--registry solidui|native]
//        [--prompts tools/bench-prompts.json] [--limit 10] [--fixes 3] [--out results.json] [--docs-dir dir]
//   providers: anthropic | openai | gemini | ollama (no key)
//
// The key is read from the environment only and is sent only to that provider. Each prompt is one fresh conversation, so a run costs about
// (prompts x attempts) model calls: start with --limit 5. Compare modes or models by running it twice and diffing the two result files.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as aiLlm from "../site/src/ai-llm.js";

// site/src/ai-llm.js is plain browser JS with no types: this is the part of it this file uses, as it behaves
type Report = { ok: boolean; error?: string; diagnostics: unknown[] };
type Compile = (doc: string) => Promise<Report>;
type Ask = (messages: unknown[], opts?: { system?: string }) => Promise<string>;
type Attachment = { mime: string; data: string };
type AiLlm = {
  generate(o: {
    prompt: string; images?: Attachment[]; pdfs?: { name: string; data: string }[]; texts?: { name: string; text: string }[];
    layoutSkill?: string; ask: Ask; compile: Compile; maxFixes?: number; onStep?: (s: { ok: boolean; text: string }) => void;
  }): Promise<{ ok: boolean; doc: string | null; attempts: number }>;
  makeAsk(o: { provider: string; model: string; key: string; system: string; effort?: string; host?: string }): Ask;
  PROVIDERS: Record<string, { needsKey?: boolean }>;
  systemPrompt(skill: string, manifest: string, registryId: string, imageSkill?: string): string;
  withCore(manifest: string, core: string): string;
};
const { generate, makeAsk, PROVIDERS, systemPrompt, withCore } = aiLlm as unknown as AiLlm;

/** A bench prompt: an id, the text, and files to attach. */
export type BenchPrompt = { id: string; prompt: string; images?: string[]; pdfs?: string[]; files?: string[] };
/** One prompt's result: either it could not ask (error), or how it went. */
export type BenchRow = { id: string; ms: number; error?: string; firstTry?: boolean; ok?: boolean; attempts?: number; codes?: string[]; docChars?: number };

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST: Record<string, string> = { solidui: "vendor/solidui/manifest.json", native: "registry/minimal-ui/manifest.json" };
const REGISTRY_ID: Record<string, string> = { solidui: "solidui", native: "minimal-ui" };

/** The compiler as the loop's `compile` function: the real binary, the same JSON report the playground gets. */
export function cliCompile(registryFile: string, bin = path.join(root, "target/release/agui")): Compile {
  return async (doc) => {
    const r = spawnSync(bin, ["check", "-", "--registry", registryFile, "--json"], { input: doc, encoding: "utf8" });
    try { return JSON.parse(r.stdout); } catch { return { ok: false, error: (r.stderr || "the compiler gave no answer").trim(), diagnostics: [] }; }
  };
}

const median = (a: number[]) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)] : 0);

/** A prompt may carry pictures: {"prompt": "...", "images": ["path/to.png"]}. */
const loadImage = (file: string): Attachment => ({ mime: /\.jpe?g$/i.test(file) ? "image/jpeg" : /\.webp$/i.test(file) ? "image/webp" : "image/png", data: fs.readFileSync(file).toString("base64") });

export async function runBench({ layoutSkill = "", ask, compile, prompts, fixes = 3, onResult = () => {}, docsDir = null }: {
  layoutSkill?: string; ask: Ask; compile: Compile; prompts: BenchPrompt[]; fixes?: number; onResult?: (row: BenchRow) => void; docsDir?: string | null;
}) {
  const rows: BenchRow[] = [];
  for (const p of prompts) {
    const t0 = Date.now();
    let r: Awaited<ReturnType<AiLlm["generate"]>> | undefined, err: string | null = null;
    const codes: string[] = [];
    try {
      r = await generate({ prompt: p.prompt, images: (p.images || []).map(loadImage), pdfs: (p.pdfs || []).map((f) => ({ name: path.basename(f), data: fs.readFileSync(f).toString("base64") })), texts: (p.files || []).map((f) => ({ name: path.basename(f), text: fs.readFileSync(f, "utf8") })), layoutSkill, ask, compile, maxFixes: fixes, onStep: (s) => { if (!s.ok) for (const m of String(s.text).matchAll(/\bUI\d{4}\b/g)) codes.push(m[0]); } });
    } catch (e) { err = String((e as Error)?.message || e); }
    if (!err && docsDir && r?.doc) fs.writeFileSync(path.join(docsDir, `${p.id}.json`), r.doc);
    const row: BenchRow = err || !r
      ? { id: p.id, error: err ?? "no answer", ms: Date.now() - t0 }
      : { id: p.id, firstTry: r.ok && r.attempts === 1, ok: r.ok, attempts: r.attempts, ms: Date.now() - t0, codes: [...new Set(codes)], docChars: r.doc ? r.doc.length : 0 };
    rows.push(row); onResult(row);
  }
  return { rows, summary: summarize(rows) };
}

export function summarize(rows: BenchRow[]) {
  // a row without an error has every field set (runBench makes it so)
  const ran = rows.filter((r) => !r.error) as Required<Omit<BenchRow, "error">>[], n = ran.length;
  const count: Record<string, number> = {};
  for (const r of ran) for (const c of r.codes) count[c] = (count[c] || 0) + 1;
  return {
    prompts: rows.length, answered: n, failedToAsk: rows.length - n,
    firstTryValid: n ? ran.filter((r) => r.firstTry).length / n : 0,
    validAfterFixes: n ? ran.filter((r) => r.ok).length / n : 0,
    meanAttempts: n ? ran.reduce((s, r) => s + r.attempts, 0) / n : 0,
    medianMs: median(ran.map((r) => r.ms)),
    medianDocChars: median(ran.map((r) => r.docChars)),
    errorCodes: Object.fromEntries(Object.entries(count).sort((a, b) => b[1] - a[1])),
  };
}

export const table = (rows: BenchRow[], s: ReturnType<typeof summarize>) => [
  "| prompt | first try | valid | attempts | ms | error codes |", "|---|---|---|---|---|---|",
  ...rows.map((r) => (r.error ? `| ${r.id} | - | - | - | ${r.ms} | could not ask: ${r.error} |` : `| ${r.id} | ${r.firstTry ? "yes" : "no"} | ${r.ok ? "yes" : "NO"} | ${r.attempts} | ${r.ms} | ${(r.codes ?? []).join(" ")} |`)),
  "",
  `first try valid: ${(s.firstTryValid * 100).toFixed(0)}%   valid after fixes: ${(s.validAfterFixes * 100).toFixed(0)}%   mean attempts: ${s.meanAttempts.toFixed(2)}   median ms: ${s.medianMs}   (${s.answered}/${s.prompts} answered)`,
  `error codes met: ${Object.entries(s.errorCodes).map(([k, v]) => `${k}x${v}`).join(" ") || "none"}`,
].join("\n");

async function main() {
  const a = process.argv.slice(2);
  function flag(n: string): string | undefined;
  function flag(n: string, d: string | number): string;
  function flag(n: string, d?: string | number) { return a.includes(n) ? a[a.indexOf(n) + 1] : d === undefined ? undefined : String(d); }
  const provider = flag("--provider"), model = flag("--model");
  if (!provider || !PROVIDERS[provider] || !model) { console.error("usage: AGUI_BENCH_KEY=<key> node tools/bench-model.ts --provider anthropic|openai|gemini|ollama --model <name> [--registry solidui|native] [--limit N] [--fixes 3] [--out file]"); process.exit(2); }
  const key = process.env.AGUI_BENCH_KEY || "";
  if (PROVIDERS[provider].needsKey && !key) { console.error(`${provider} needs a key: set AGUI_BENCH_KEY in the environment (it is never taken from an argument, so it stays out of shell history).`); process.exit(2); }
  const reg = flag("--registry", "solidui");
  if (!MANIFEST[reg]) { console.error("--registry is solidui or native"); process.exit(2); }
  const manifestFile = path.join(root, MANIFEST[reg]);
  const skill = fs.readFileSync(path.join(root, "skills/agui/SKILL.md"), "utf8").split("---").slice(2).join("---").trim();
  let prompts: BenchPrompt[] = JSON.parse(fs.readFileSync(path.resolve(flag("--prompts", path.join(root, "tools/bench-prompts.json"))), "utf8"));
  if (flag("--limit")) prompts = prompts.slice(0, +flag("--limit", 0));
  const attached = prompts.some((p) => p.images?.length || p.pdfs?.length || p.files?.length);
  // the layout-first pass (LAYOUT.md) is opt-in: measured on 3 pictures, a PDF and an HTML file it gave no better text coverage and worse component choices, and costs a second call
  const layoutSkill = attached && process.argv.includes("--layout") ? fs.readFileSync(path.join(root, "skills/agui/LAYOUT.md"), "utf8").trim() : "";
  const imageSkill = attached ? fs.readFileSync(path.join(root, "skills/agui/IMAGES.md"), "utf8").trim() : "";
  const system = systemPrompt(skill, withCore(fs.readFileSync(manifestFile, "utf8"), fs.readFileSync(path.join(root, "registry/core/components.json"), "utf8")), REGISTRY_ID[reg], imageSkill);
  const ask = makeAsk({ provider, model, key, system, effort: flag("--effort"), host: flag("--host") });
  const docsDir = flag("--docs-dir");
  console.log(`${prompts.length} prompts, ${provider} ${model}, registry ${reg}, up to ${1 + +flag("--fixes", 3)} attempts each`);
  const { rows, summary } = await runBench({ layoutSkill, ask, compile: cliCompile(manifestFile), prompts, fixes: +flag("--fixes", 3), docsDir: docsDir ? (fs.mkdirSync(docsDir, { recursive: true }), docsDir) : null, onResult: (r) => console.log(r.error ? `  ${r.id}: could not ask (${r.error})` : `  ${r.id}: ${r.ok ? "valid" : "NOT valid"} in ${r.attempts} attempt(s), ${r.ms} ms`) });
  console.log("\n" + table(rows, summary));
  const out = flag("--out");
  if (out) { fs.writeFileSync(out, JSON.stringify({ provider, model, registry: reg, fixes: +flag("--fixes", 3), date: new Date().toISOString().slice(0, 10), summary, rows }, null, 2) + "\n"); console.log(`\nwrote ${out}`); }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e: Error) => { console.error(e.message); process.exit(1); });
