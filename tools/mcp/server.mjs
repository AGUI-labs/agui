#!/usr/bin/env node
// AGUI as an MCP server (stdio), for agents that cannot run the `agui` CLI themselves (Claude Desktop, Cursor, other chat apps).
// An agent with a shell does not need it: skills/agui/SKILL.md plus `agui check - --json` does the same.
//
//   agui_language()                      the guide an agent reads before writing AGUI (skills/agui/SKILL.md)
//   agui_components({registry?})         the components, props, events and children rules of a registry
//   agui_check({document, registry?})    check an AGUI document; returns the same report as `agui check --json`, with hints
//
// Registries are the bundled ones (solidui, minimal-ui). A link is accepted only when AGUI_MCP_ALLOW_LINKS=1 (then the CLI fetches it,
// https only, and honours #sha256= pins). The document is passed on stdin: nothing is written to disk, nothing is executed.
// Hand-written JSON-RPC over newline-delimited stdio: initialize, tools/list, tools/call, ping. No dependencies.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import { describeRegistry } from "../../eval/prompt.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const AGUI = process.env.AGUI_BIN || path.join(root, "target/release/agui");
const BUNDLED = fs.readdirSync(path.join(root, "registry")).filter((d) => fs.existsSync(path.join(root, "registry", d, "manifest.json")));
const ALLOW_LINKS = process.env.AGUI_MCP_ALLOW_LINKS === "1";
const MAX_DOC = 200_000;

const registryProp = { type: "string", description: `Registry to use. One of: ${BUNDLED.join(", ")}.${ALLOW_LINKS ? " Or an https link to a manifest, optionally pinned with #sha256=<hex>." : ""} Default: solidui.` };
const TOOLS = [
  { name: "agui_language", description: "The guide to writing AGUI, a JSON UI language: document shape, nodes, state, expressions, events and actions, lists (each), resources, common mistakes. Read it once before writing a document.", inputSchema: { type: "object", properties: {} } },
  { name: "agui_components", description: "The components of an AGUI registry: what each is for, its props (types, enums, defaults), events and what children it accepts. Only these can be used in a document.", inputSchema: { type: "object", properties: { registry: registryProp } } },
  { name: "agui_check", description: "Check an AGUI document (a JSON string) against a registry. Returns {ok, errors, warnings, diagnostics:[{code, message, pointer, hint}]}. pointer is a JSON Pointer to the problem; hint can hold didYouMean or allowed values. Fix every error and call again until ok is true. Warnings mean the UI will not behave as intended.", inputSchema: { type: "object", properties: { document: { type: "string", description: "The complete AGUI JSON document." }, registry: registryProp }, required: ["document"] } },
];

function manifestFor(registry = "solidui") {
  if (BUNDLED.includes(registry)) return path.join(root, "registry", registry, "manifest.json");
  if (ALLOW_LINKS && /^https:\/\//.test(registry)) return registry;
  throw new Error(`unknown registry '${registry}'. Available: ${BUNDLED.join(", ")}${ALLOW_LINKS ? " or an https link" : ""}`);
}

function runAGUI(args, stdin) {
  return new Promise((resolve) => {
    const p = spawn(AGUI, args, { stdio: ["pipe", "pipe", "pipe"] });
    let out = "", err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), 20_000);
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(timer); resolve({ code: -1, out: "", err: String(e.message) }); });
    p.on("close", (code) => { clearTimeout(timer); resolve({ code, out, err }); });
    p.stdin.on("error", () => {});
    p.stdin.end(stdin ?? "");
  });
}

const text = (t, isError = false) => ({ content: [{ type: "text", text: t }], isError });

async function callTool(name, a = {}) {
  try {
    if (name === "agui_language") return text(fs.readFileSync(path.join(root, "skills/agui/SKILL.md"), "utf8"));
    if (name === "agui_components") {
      const m = manifestFor(a.registry);
      if (m.startsWith("https://")) throw new Error("agui_components reads bundled registries only");
      const manifest = JSON.parse(fs.readFileSync(m, "utf8"));
      return text(`REGISTRY ${manifest.id}@${manifest.version}\n\n${describeRegistry(manifest)}`);
    }
    if (name === "agui_check") {
      if (typeof a.document !== "string" || !a.document.trim()) throw new Error("document must be a non-empty string");
      if (a.document.length > MAX_DOC) throw new Error(`document is larger than ${MAX_DOC} characters`);
      const r = await runAGUI(["check", "-", "--registry", manifestFor(a.registry), "--json"], a.document);
      if (r.code === -1 || (r.code !== 0 && r.code !== 1)) throw new Error(`agui failed: ${(r.err || "no output").slice(0, 300)}`);
      return text(r.out); // exit code 1 means the document has errors: that is an answer, not a tool failure
    }
    throw new Error(`unknown tool '${name}'`);
  } catch (e) {
    return text(String(e.message || e), true);
  }
}

const send = (m) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...m }) + "\n");

async function handle(msg) {
  const { id, method, params } = msg;
  if (id === undefined) return; // notifications (notifications/initialized, cancelled...) get no reply
  switch (method) {
    case "initialize":
      return send({ id, result: { protocolVersion: params?.protocolVersion || "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "agui", version: "0.1.0" }, instructions: "AGUI is a JSON UI language. Call agui_language once, agui_components to see what exists, write the document, then agui_check until ok." } });
    case "ping": return send({ id, result: {} });
    case "tools/list": return send({ id, result: { tools: TOOLS } });
    case "tools/call": return send({ id, result: await callTool(params?.name, params?.arguments) });
    default: return send({ id, error: { code: -32601, message: `method not found: ${method}` } });
  }
}

if (!fs.existsSync(AGUI)) { console.error(`agui binary not found at ${AGUI}: run cargo build --release`); process.exit(2); }
readline.createInterface({ input: process.stdin }).on("line", (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: "parse error" } }); }
  handle(msg).catch((e) => msg.id !== undefined && send({ id: msg.id, error: { code: -32603, message: String(e.message || e) } }));
});
