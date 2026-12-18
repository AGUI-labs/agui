#!/usr/bin/env node
// How well does a real model write Luna? Runs the AI Playground's own loop (site/src/ai-llm.js: same system prompt, same fix loop) for a
// list of prompts against the real compiler (the `luna` binary), and reports first-try validity, validity after fixes, attempts, latency
// and the error codes the model ran into.
//
//   LUNA_BENCH_KEY=<key> node tools/bench-model.mjs --provider anthropic --model claude-sonnet-5-5 [--registry solidui|native]
//        [--prompts tools/bench-prompts.json] [--limit 10] [--fixes 3] [--out results.json] [--docs-dir dir]
//   providers: anthropic | openai | gemini | ollama (no key)
//
// The key is read from the environment only and is sent only to that provider. Each prompt is one fresh conversation, so a run costs about
// (prompts x attempts) model calls: start with --limit 5. Compare modes or models by running it twice and diffing the two result files.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { generate, makeAsk, PROVIDERS, systemPrompt } from "../site/src/ai-llm.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = { solidui: "registry/solidui/manifest.json", native: "registry/minimal-ui/manifest.json" };
const REGISTRY_ID = { solidui: "solidui", native: "minimal-ui" };

/** The compiler as the loop's `compile` function: the real binary, the same JSON report the playground gets. */
export function cliCompile(registryFile, bin = path.join(root, "target/release/luna")) {
  return async (doc) => {
    const r = spawnSync(bin, ["check", "-", "--registry", registryFile, "--json"], { input: doc, encoding: "utf8" });
    try { return JSON.parse(r.stdout); } catch { return { ok: false, error: (r.stderr || "the compiler gave no answer").trim(), diagnostics: [] }; }
  };
}

const median = (a) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)] : 0);

export async function runBench({ ask, compile, prompts, fixes = 3, onResult = () => {}, docsDir = null }) {
  const rows = [];
  for (const p of prompts) {
    const t0 = Date.now();
    let r, err = null;
    const codes = [];
    try {
      r = await generate({ prompt: p.prompt, ask, compile, maxFixes: fixes, onStep: (s) => { if (!s.ok) for (const m of String(s.text).matchAll(/\bUI\d{4}\b/g)) codes.push(m[0]); } });
    } catch (e) { err = String(e.message || e); }
    if (!err && docsDir && r.doc) fs.writeFileSync(path.join(docsDir, `${p.id}.json`), r.doc);
    const row = err
      ? { id: p.id, error: err, ms: Date.now() - t0 }
      : { id: p.id, firstTry: r.ok && r.attempts === 1, ok: r.ok, attempts: r.attempts, ms: Date.now() - t0, codes: [...new Set(codes)], docChars: r.doc ? r.doc.length : 0 };
    rows.push(row); onResult(row);
  }
  return { rows, summary: summarize(rows) };
}

export function summarize(rows) {
  const ran = rows.filter((r) => !r.error), n = ran.length;
  const count = {};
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

export const table = (rows, s) => [
  "| prompt | first try | valid | attempts | ms | error codes |", "|---|---|---|---|---|---|",
  ...rows.map((r) => (r.error ? `| ${r.id} | - | - | - | ${r.ms} | could not ask: ${r.error} |` : `| ${r.id} | ${r.firstTry ? "yes" : "no"} | ${r.ok ? "yes" : "NO"} | ${r.attempts} | ${r.ms} | ${r.codes.join(" ")} |`)),
  "",
  `first try valid: ${(s.firstTryValid * 100).toFixed(0)}%   valid after fixes: ${(s.validAfterFixes * 100).toFixed(0)}%   mean attempts: ${s.meanAttempts.toFixed(2)}   median ms: ${s.medianMs}   (${s.answered}/${s.prompts} answered)`,
  `error codes met: ${Object.entries(s.errorCodes).map(([k, v]) => `${k}x${v}`).join(" ") || "none"}`,
].join("\n");

async function main() {
  const a = process.argv.slice(2);
  const flag = (n, d) => (a.includes(n) ? a[a.indexOf(n) + 1] : d);
  const provider = flag("--provider"), model = flag("--model");
  if (!provider || !PROVIDERS[provider] || !model) { console.error("usage: LUNA_BENCH_KEY=<key> node tools/bench-model.mjs --provider anthropic|openai|gemini|ollama --model <name> [--registry solidui|native] [--limit N] [--fixes 3] [--out file]"); process.exit(2); }
  const key = process.env.LUNA_BENCH_KEY || "";
  if (PROVIDERS[provider].needsKey && !key) { console.error(`${provider} needs a key: set LUNA_BENCH_KEY in the environment (it is never taken from an argument, so it stays out of shell history).`); process.exit(2); }
  const reg = flag("--registry", "solidui");
  if (!MANIFEST[reg]) { console.error("--registry is solidui or native"); process.exit(2); }
  const manifestFile = path.join(root, MANIFEST[reg]);
  const skill = fs.readFileSync(path.join(root, "skills/luna/SKILL.md"), "utf8").split("---").slice(2).join("---").trim();
  const system = systemPrompt(skill, fs.readFileSync(manifestFile, "utf8"), REGISTRY_ID[reg]);
  let prompts = JSON.parse(fs.readFileSync(path.resolve(flag("--prompts", path.join(root, "tools/bench-prompts.json"))), "utf8"));
  if (flag("--limit")) prompts = prompts.slice(0, +flag("--limit"));
  const ask = makeAsk({ provider, model, key, system, effort: flag("--effort"), host: flag("--host") });
  console.log(`${prompts.length} prompts, ${provider} ${model}, registry ${reg}, up to ${1 + +flag("--fixes", 3)} attempts each`);
  const { rows, summary } = await runBench({ ask, compile: cliCompile(manifestFile), prompts, fixes: +flag("--fixes", 3), docsDir: flag("--docs-dir") ? (fs.mkdirSync(flag("--docs-dir"), { recursive: true }), flag("--docs-dir")) : null, onResult: (r) => console.log(r.error ? `  ${r.id}: could not ask (${r.error})` : `  ${r.id}: ${r.ok ? "valid" : "NOT valid"} in ${r.attempts} attempt(s), ${r.ms} ms`) });
  console.log("\n" + table(rows, summary));
  const out = flag("--out");
  if (out) { fs.writeFileSync(out, JSON.stringify({ provider, model, registry: reg, fixes: +flag("--fixes", 3), date: new Date().toISOString().slice(0, 10), summary, rows }, null, 2) + "\n"); console.log(`\nwrote ${out}`); }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e.message); process.exit(1); });
