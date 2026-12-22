// prompt -> AGUI document, with the compiler's fix loop. Used by server.ts (Studio) and usable on its own.
//   import { generate } from "./generate.ts";
//   for await (const ev of generate({ prompt: "a login form" })) console.log(ev);
// Events: { type: "draft", round, document } | { type: "diagnostics", round, errors, warnings } | { type: "done", ok, round, document, artifact, ... }
// The model is called through the `claude` CLI (logged-in account, no tools), like the eval. A hosted product would call an API here instead.
import { spawn, spawnSync } from "node:child_process";

// Studio previews run real fetches in the visitor's browser, so a generated document may not reach other servers unless the
// person who runs Studio says which: AGUI_ALLOW_HOSTS=api.example.com,*.example.org. Unset: no external host at all (UI4006).
const studioEnv = { ...process.env, ...(process.env.AGUI_ALLOW_HOSTS ? {} : { AGUI_DENY_EXTERNAL: "1" }) };
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildAguiSystem } from "../../eval/prompt.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const AGUI = path.join(root, "target/release/agui");
const work = fs.mkdtempSync(path.join(os.tmpdir(), "agui-studio-"));

type Diagnostic = { code: string; severity: string; message: string; pointer: string };
type ModelAnswer = { error: string } | { text: string; cost: number };
type Compiled = { errors: Diagnostic[]; warnings: Diagnostic[]; artifact?: unknown };

const stripFences = (s: string) => { const m = s.trim().match(/^```[a-zA-Z]*\n([\s\S]*?)\n```$/); return m ? m[1] : s.trim(); };

function callModel(system: string, prompt: string, model: string, signal?: AbortSignal): Promise<ModelAnswer> {
  return new Promise((resolve) => {
    const p = spawn("claude", ["-p", prompt, "--model", model, "--tools", "", "--system-prompt", system, "--no-session-persistence", "--output-format", "json", "--setting-sources", ""], { cwd: work, signal });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => resolve({ error: String(e.message || e) }));
    p.on("close", () => {
      try {
        const j = JSON.parse(out);
        resolve(j.is_error ? { error: String(j.result || "model error").slice(0, 300) } : { text: j.result ?? "", cost: j.total_cost_usd || 0 });
      } catch { resolve({ error: (err || out || "no answer").slice(0, 300) }); }
    });
  });
}

/** Compile with the real compiler. Returns { errors, warnings, artifact? } (artifact only without errors). */
export function compile(document: string, reg: string, id = "doc"): Compiled {
  const f = path.join(work, `${id}.json`), a = path.join(work, `${id}.artifact.json`);
  fs.writeFileSync(f, document);
  // the server only accepts known registries, so a manifest is found; if not, the compiler's own error is the answer
  const manifest = ["registry", "vendor"].map((d) => path.join(root, d, reg, "manifest.json")).find((f) => fs.existsSync(f)) ?? reg;
  const r = spawnSync(AGUI, ["build", f, "--registry", manifest, "--strip", "-o", a, "--json"], { encoding: "utf8", env: studioEnv });
  let diags: Diagnostic[] = [];
  try { diags = JSON.parse(r.stdout || "{}").diagnostics ?? []; } catch { /* not JSON: leave empty, the exit code decides */ }
  const errors = diags.filter((d) => d.severity === "error"), warnings = diags.filter((d) => d.severity === "warning");
  if (r.status !== 0 && !errors.length) errors.push({ code: "UI0000", severity: "error", message: (r.stderr || "compiler failed").slice(0, 300), pointer: "" });
  return { errors, warnings, artifact: errors.length ? undefined : JSON.parse(fs.readFileSync(a, "utf8")) };
}

export type GenerateOptions = { prompt: string; reg?: string; model?: string; maxFix?: number; arm?: string; indent?: boolean; signal?: AbortSignal };

export async function* generate({ prompt, reg = "solidui", model = "sonnet", maxFix = 2, arm = "skill", indent = true, signal }: GenerateOptions) {
  if (!fs.existsSync(AGUI)) throw new Error("build first: cargo build --release");
  const system = buildAguiSystem({ root, reg, arm, indent });
  let ask = `Build this UI:\n${prompt}`, cost = 0, last = "";
  let c: Compiled = { errors: [], warnings: [] };
  for (let round = 0; round <= maxFix; round++) {
    const r = await callModel(system, ask, model, signal);
    if ("error" in r) { yield { type: "done", ok: false, round, error: r.error, document: last, cost }; return; }
    cost += r.cost;
    last = stripFences(r.text);
    yield { type: "draft", round, document: last };
    c = compile(last, reg, `r${round}`);
    yield { type: "diagnostics", round, errors: c.errors, warnings: c.warnings };
    if (!c.errors.length) break;
    ask = `Build this UI:\n${prompt}\n\nYour previous answer:\n${last}\n\nThe validator rejected it with these errors:\n${JSON.stringify(c.errors, null, 1)}\n\nReturn the complete corrected JSON document only.`;
  }
  yield { type: "done", ok: !c.errors.length, document: last, artifact: c.artifact, errors: c.errors, warnings: c.warnings, cost };
}
