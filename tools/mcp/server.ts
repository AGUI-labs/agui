#!/usr/bin/env node
// AGUI as an MCP server (stdio), for agents that cannot run the `agui` CLI themselves (Claude Desktop, Cursor, other chat apps).
// An agent with a shell does not need it: skills/agui/SKILL.md plus `agui check - --json` does the same.
//
//   agui_language()                      the guide an agent reads before writing AGUI (skills/agui/SKILL.md)
//   agui_components({registry?})         the components, props, events and children rules of a registry
//   agui_check({document, registry?})    check an AGUI document; returns the same report as `agui check --json`, with hints
//
// AGUI_SOLIDUI_MANIFEST=<path or https link> makes the `solidui` registry come straight from the library's own built manifest
// (solidUI's public/agui/manifest.json) instead of the pinned copy in vendor/: a path is read on every call, so a rebuilt manifest shows at
// once; a link is fetched (https only, 8 MB at most, kept 30 s), and if it cannot be read the vendor copy answers and says so.
// Registries are the bundled ones (solidui, minimal-ui). A link is accepted only when AGUI_MCP_ALLOW_LINKS=1 (then the CLI fetches it,
// https only, and honours #sha256= pins). The document is passed on stdin: nothing is written to disk, nothing is executed.
// Hand-written JSON-RPC over newline-delimited stdio: initialize, tools/list, tools/call, ping. No dependencies.
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import { describeRegistryShort, SHORT_LEGEND } from "../../eval/prompt.ts";
import { describeComponent, exampleFor, indexOf, type Manifest } from "./describe.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const AGUI = process.env.AGUI_BIN || path.join(root, "target/release/agui");
// minimal-ui is the reference registry here; solidui is a pinned copy of solidUI's own registry (vendor/)
const bundledFile = (n: string): string | undefined => ["registry", "vendor"].map((d) => path.join(root, d, n, "manifest.json")).find((f) => fs.existsSync(f));
const BUNDLED = ["registry", "vendor"].flatMap((d) => (fs.existsSync(path.join(root, d)) ? fs.readdirSync(path.join(root, d)) : [])).filter((n, i, a) => a.indexOf(n) === i && bundledFile(n));
const ALLOW_LINKS = process.env.AGUI_MCP_ALLOW_LINKS === "1";
const MAX_DOC = 200_000;

const registryProp = { type: "string", description: `Registry to use. One of: ${BUNDLED.join(", ")}.${ALLOW_LINKS ? " Or an https link to a manifest, optionally pinned with #sha256=<hex>." : ""} Default: solidui.` };
const TOOLS = [
  { name: "agui_language", description: "The guide to writing AGUI, a JSON UI language: document shape, nodes, state, expressions, events and actions, lists (each), resources, common mistakes. Read it once before writing a document.", inputSchema: { type: "object", properties: {} } },
  { name: "agui_components", description: "The components of an AGUI registry: what each is for, its props (types, enums, defaults), events and what children it accepts. Only these can be used in a document.", inputSchema: { type: "object", properties: { registry: registryProp, index: { type: "boolean", description: "true: only the names and a one-line purpose of every component (short). Then ask for the ones you need with agui_component." } } } },
  { name: "agui_component", description: "One or more components of a registry in full: every prop (type, enum values, default, nested item fields), events with payloads, the children rule and a working example document. Use it for the components you are about to put in a document; call agui_components with index:true first to see what exists.", inputSchema: { type: "object", properties: { name: { description: "A component name, or an array of up to 10 names.", oneOf: [{ type: "string" }, { type: "array", items: { type: "string" }, maxItems: 10 }] }, registry: registryProp }, required: ["name"] } },
  { name: "agui_check", description: "Check an AGUI document (a JSON string) against a registry. Returns {ok, errors, warnings, diagnostics:[{code, message, pointer, hint}]}. pointer is a JSON Pointer to the problem; hint can hold didYouMean or allowed values. Fix every error and call again until ok is true. Warnings mean the UI will not behave as intended.", inputSchema: { type: "object", properties: { document: { type: "string", description: "The complete AGUI JSON document." }, registry: registryProp }, required: ["document"] } },
];

const SOLID_SRC = process.env.AGUI_SOLIDUI_MANIFEST || "";
const SOLID_TTL_MS = Number(process.env.AGUI_SOLIDUI_TTL_MS || 30_000);
let fetched = { at: 0, file: "", note: "" };
/**
 * Where the manifest of a registry really is, and a short note that tells the agent how fresh it is.
 * `file` is a path, or an https link when links are allowed.
 */
async function sourceFor(registry = "solidui"): Promise<{ file: string; note: string }> {
  const local = manifestFor(registry);
  if (registry !== "solidui" || !SOLID_SRC) return { file: local, note: "bundled copy" };
  const vendor = (why: string) => ({ file: local, note: `vendor copy (the live source could not be used: ${why})` });
  try {
    if (!/^https:\/\//.test(SOLID_SRC)) {
      const f = path.resolve(SOLID_SRC);
      JSON.parse(fs.readFileSync(f, "utf8")).components; // readable and shaped like a manifest
      return { file: f, note: `read now from ${f}` };
    }
    if (Date.now() - fetched.at < SOLID_TTL_MS && fetched.file) return { file: fetched.file, note: fetched.note };
    const res = await fetch(SOLID_SRC, { signal: AbortSignal.timeout(8000), headers: { accept: "application/json" } });
    if (!res.ok || !res.url.startsWith("https://")) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 8 * 1024 * 1024) throw new Error("larger than 8 MB");
    const m = JSON.parse(buf.toString("utf8"));
    if (!m || typeof m.components !== "object") throw new Error("not a manifest");
    const dir = path.join(os.tmpdir(), "agui-mcp-cache");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `solidui-${crypto.createHash("sha256").update(SOLID_SRC).digest("hex").slice(0, 12)}.json`);
    fs.writeFileSync(file + ".tmp", buf);
    fs.renameSync(file + ".tmp", file);
    fetched = { at: Date.now(), file, note: `fetched from ${new URL(SOLID_SRC).host} at ${new Date().toISOString()}` };
    return { file, note: fetched.note };
  } catch (e) {
    return vendor(errorText(e).slice(0, 120));
  }
}

// BUNDLED only lists names that have a manifest file, so bundledFile finds one for them
function manifestFor(registry = "solidui"): string {
  if (BUNDLED.includes(registry)) return bundledFile(registry) as string;
  if (ALLOW_LINKS && /^https:\/\//.test(registry)) return registry;
  throw new Error(`unknown registry '${registry}'. Available: ${BUNDLED.join(", ")}${ALLOW_LINKS ? " or an https link" : ""}`);
}

function runAGUI(args: string[], stdin: string): Promise<{ code: number | null; out: string; err: string }> {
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

const errorText = (e: unknown) => String((e as Error)?.message || e);
const text = (t: string, isError = false) => ({ content: [{ type: "text", text: t }], isError });

/** The arguments of a tool call, as the client sent them: each tool checks the ones it uses before relying on them. */
type ToolArgs = { registry?: string; index?: boolean; name?: unknown; document?: unknown };

async function callTool(name: string, a: ToolArgs = {}) {
  try {
    if (name === "agui_language") return text(fs.readFileSync(path.join(root, "skills/agui/SKILL.md"), "utf8"));
    if (name === "agui_components") {
      const src = await sourceFor(a.registry);
      if (src.file.startsWith("https://")) throw new Error("agui_components reads bundled registries only");
      const manifest: Manifest = JSON.parse(fs.readFileSync(src.file, "utf8"));
      if (a.index === true) return text(`REGISTRY ${manifest.id}@${manifest.version} [${src.note}] (index; call agui_component for the details of any of these)\n\n${indexOf(manifest)}`);
      return text(`REGISTRY ${manifest.id}@${manifest.version} [${src.note}]\n\n${SHORT_LEGEND}\n\n${describeRegistryShort(manifest)}`);
    }
    if (name === "agui_component") {
      const src = await sourceFor(a.registry);
      if (src.file.startsWith("https://")) throw new Error("agui_component reads bundled registries only");
      const manifest: Manifest = JSON.parse(fs.readFileSync(src.file, "utf8"));
      const given: unknown[] = Array.isArray(a.name) ? a.name : [a.name];
      if (!given.length || given.length > 10 || given.some((n) => typeof n !== "string")) throw new Error("name must be a component name or an array of 1 to 10 names");
      const names = given as string[];
      const out = names.map((n) => {
        if (!Object.hasOwn(manifest.components, n)) {
          const near = Object.keys(manifest.components).filter((k) => k.toLowerCase().includes(n.toLowerCase()) || n.toLowerCase().includes(k.toLowerCase())).slice(0, 3);
          throw new Error(`no component '${n}' in registry '${manifest.id}'.${near.length ? ` Did you mean ${near.join(", ")}?` : ""} Call agui_components with index:true for the list.`);
        }
        return describeComponent(manifest, n, exampleFor(root, manifest.id, n));
      });
      return text(`REGISTRY ${manifest.id}@${manifest.version} [${src.note}]\n\n${out.join("\n\n---\n\n")}`);
    }
    if (name === "agui_check") {
      if (typeof a.document !== "string" || !a.document.trim()) throw new Error("document must be a non-empty string");
      if (a.document.length > MAX_DOC) throw new Error(`document is larger than ${MAX_DOC} characters`);
      const r = await runAGUI(["check", "-", "--registry", a.registry && /^https:\/\//.test(a.registry) ? manifestFor(a.registry) : (await sourceFor(a.registry)).file, "--json"], a.document);
      if (r.code === -1 || (r.code !== 0 && r.code !== 1)) throw new Error(`agui failed: ${(r.err || "no output").slice(0, 300)}`);
      return text(r.out); // exit code 1 means the document has errors: that is an answer, not a tool failure
    }
    throw new Error(`unknown tool '${name}'`);
  } catch (e) {
    return text(errorText(e), true);
  }
}

type RpcId = string | number | null;
const send = (m: { id: RpcId; result?: unknown; error?: { code: number; message: string } }) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...m }) + "\n");

type RpcMessage = { id?: RpcId; method?: string; params?: { protocolVersion?: string; name?: string; arguments?: ToolArgs } };

async function handle(msg: RpcMessage) {
  const { id, method, params } = msg;
  if (id === undefined) return; // notifications (notifications/initialized, cancelled...) get no reply
  switch (method) {
    case "initialize":
      return send({ id, result: { protocolVersion: params?.protocolVersion || "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "agui", version: "0.3.3" }, instructions: "AGUI is a JSON UI language. Call agui_language once, agui_components to see what exists, write the document, then agui_check until ok." } });
    case "ping": return send({ id, result: {} });
    case "tools/list": return send({ id, result: { tools: TOOLS } });
    case "tools/call": return send({ id, result: await callTool(params?.name as string, params?.arguments) });
    default: return send({ id, error: { code: -32601, message: `method not found: ${method}` } });
  }
}

if (!fs.existsSync(AGUI)) { console.error(`agui binary not found at ${AGUI}: run cargo build --release`); process.exit(2); }
readline.createInterface({ input: process.stdin }).on("line", (line) => {
  if (!line.trim()) return;
  let msg: RpcMessage;
  try { msg = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: "parse error" } }); }
  handle(msg).catch((e) => msg.id !== undefined && send({ id: msg.id, error: { code: -32603, message: errorText(e) } }));
});
