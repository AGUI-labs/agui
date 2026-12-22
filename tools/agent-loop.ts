#!/usr/bin/env node
// Prompt -> checked AGUI document, with ANY chat model that speaks the OpenAI "chat completions" protocol:
// OpenAI (ChatGPT's API), Ollama, LM Studio, llama.cpp server, vLLM, OpenRouter, Together, Groq...
//
//   node tools/agent-loop.ts "a login form with email and password" -o login.json
//
// Settings (environment variables):
//   AGUI_LLM_URL    base URL, default http://localhost:11434/v1  (Ollama).  OpenAI: https://api.openai.com/v1
//   AGUI_LLM_MODEL  model name, default llama3.1               (OpenAI: gpt-4o-mini ...)
//   AGUI_LLM_KEY    API key, if the server wants one (local servers do not)
//   AGUI_REGISTRY   solidui (default) or minimal-ui
//   AGUI_MAX_FIX    how many times the model may repair its answer, default 3
// Needs: target/release/agui built (cargo build --release), Node 22.18+ (it runs this .ts file directly). No packages.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildAguiSystem } from "../eval/prompt.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const AGUI = process.env.AGUI_BIN || path.join(root, "target/release/agui");
const URL_ = (process.env.AGUI_LLM_URL || "http://localhost:11434/v1").replace(/\/+$/, "");
const MODEL = process.env.AGUI_LLM_MODEL || "llama3.1";
const REG = process.env.AGUI_REGISTRY || "solidui";
const MAX_FIX = Number(process.env.AGUI_MAX_FIX ?? 3);

const args = process.argv.slice(2);
const oi = args.indexOf("-o");
const out = oi >= 0 ? args.splice(oi, 2)[1] : "";
const prompt = args.join(" ").trim();
if (!prompt) { console.error('usage: node tools/agent-loop.ts "describe the UI" [-o file.json]'); process.exit(2); }
if (!fs.existsSync(AGUI)) { console.error("build the compiler first: cargo build --release"); process.exit(2); }

type Message = { role: "system" | "user" | "assistant"; content: string };
type Diagnostic = { code: string; message: string; pointer: string; severity?: string };

const unfence = (s: string) => { const m = s.trim().match(/^```[a-zA-Z]*\n([\s\S]*?)\n```$/); return m ? m[1] : s.trim(); };

async function ask(messages: Message[]): Promise<string> {
  const res = await fetch(`${URL_}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(process.env.AGUI_LLM_KEY ? { authorization: `Bearer ${process.env.AGUI_LLM_KEY}` } : {}) },
    body: JSON.stringify({ model: MODEL, messages, temperature: 0.2 }),
  });
  if (!res.ok) throw new Error(`${URL_} answered HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).choices?.[0]?.message?.content ?? "";
}

function check(doc: string): Diagnostic[] {
  // no manifest for an unknown registry: the compiler then says so, and that is the answer
  const manifest = ["registry", "vendor"].map((d) => path.join(root, d, REG, "manifest.json")).find((f) => fs.existsSync(f)) ?? REG;
  const r = spawnSync(AGUI, ["check", "-", "--registry", manifest, "--json"], { input: doc, encoding: "utf8" });
  try { return (JSON.parse(r.stdout).diagnostics as Diagnostic[]).filter((d) => d.severity === "error"); }
  catch { return [{ code: "UI0000", message: (r.stderr || "the compiler gave no answer").slice(0, 300), pointer: "" }]; }
}

const messages: Message[] = [
  { role: "system", content: buildAguiSystem({ root, reg: REG, arm: "skill", indent: true }) },
  { role: "user", content: `Build this UI:\n${prompt}` },
];
let doc = "", errors: Diagnostic[] = [];
for (let round = 0; round <= MAX_FIX; round++) {
  doc = unfence(await ask(messages));
  errors = check(doc);
  console.error(`round ${round}: ${errors.length ? `${errors.length} error(s): ${errors.map((e) => e.code).join(" ")}` : "valid"}`);
  if (!errors.length) break;
  messages.push({ role: "assistant", content: doc }, { role: "user", content: `The validator rejected it:\n${JSON.stringify(errors, null, 1)}\n\nReturn the corrected full JSON document only, no markdown, no commentary.` });
}
if (out) fs.writeFileSync(out, doc + "\n"); else console.log(doc);
process.exit(errors.length ? 1 : 0);
