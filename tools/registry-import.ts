#!/usr/bin/env node
// Builds a registry manifest from a design system's link and saves it.
//
//   node tools/registry-import.ts <link or file> --id my-ds [--out registry/my-ds/manifest.json]
//        [--version 0.1.0] [--strip-prefix sl-] [--merge <manifest>] [--skip-category Wasm,WebGPU] [--ai anthropic|openai|gemini|ollama --model <name> [--key-env VAR] [--host URL]]
//
// What the link can be:
//   * a Custom Elements Manifest (custom-elements.json: Shoelace, Web Awesome, Material Web, Lit kits...). Read exactly, no AI.
//   * a TypeScript component catalog (a .ts file exporting a list of {name, summary, props:[{name,type,defaultVal,description}], category}, like solidUI's
//     src/inspector/catalog.ts). Needs Node 22.18+, like every .ts tool here (it loads the .ts catalog directly). Props a person can set from JSON become props, `onX` callbacks become events,
//     JSX/store/object-typed props are left out and listed as notes. --merge <manifest> keeps that manifest's components untouched and adds only the new ones.
//   * an AGUI manifest (it already has "components"): copied, given your id and checked.
//   * anything else (docs page, .d.ts, README, a component file): needs --ai. A model reads the text and drafts the manifest,
//     then the real checker's errors go back to it until the manifest is valid. The key comes from an environment variable
//     (--key-env, default ANTHROPIC_API_KEY / OPENAI_API_KEY / GEMINI_API_KEY) and goes only to that provider.
//
// --out can point anywhere, including the design system's own repo (for example ../solidUI/public/agui/manifest.json),
// so the design system can ship its manifest next to its components. The result is always checked with `agui registry check`.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as aiLlm from "../site/src/ai-llm.js";

// site/src/ai-llm.js is plain browser JS with no types: this is the part of it this file uses
type Ask = (messages: { role: string; content: string }[]) => Promise<string>;
const { PROVIDERS, extractJson, makeAsk } = aiLlm as unknown as {
  PROVIDERS: Record<string, { needsKey?: boolean }>;
  extractJson(text: string): string | null;
  makeAsk(o: { provider: string; model: string; key: string; host?: string; system: string; fetchImpl?: typeof fetch }): Ask;
};

/** A prop, event and component as this tool writes them into a manifest. */
type Prop = { type: string; enum?: string[]; items?: string; description?: string; default?: unknown };
type Event = { description: string; payload?: Record<string, string> };
type Component = { semantics: string; props: Record<string, Prop>; children?: { allow: string }; events?: Record<string, Event> };
export type Manifest = { id: string; version: string; compat?: { spec: string }; components: Record<string, Component> };
type Imported = { manifest: Manifest; notes: string[] };

// a Custom Elements Manifest, the parts read here
type CemDecl = {
  customElement?: boolean; tagName?: string; summary?: string; description?: string; slots?: unknown[];
  attributes?: { name: string; type?: { text?: string }; description?: string; default?: string }[];
  members?: { attribute?: string; default?: string }[];
  events?: { name: string; description?: string; type?: { text?: string } }[];
};
type Cem = { schemaVersion?: string; modules?: { declarations?: CemDecl[] }[] };
// one entry of a TypeScript component catalog
type CatalogEntry = { name: string; summary?: string; category?: string; props: { name: string; type?: string; defaultVal?: unknown; description?: string }[] };
/** Everything importManifest can be told (the CLI flags). */
export type ImportOptions = {
  id: string; version?: string; stripPrefix?: string; merge?: string; skipCategories?: string[];
  ai?: string; model?: string; key?: string; host?: string; maxFixes?: number; fetchImpl?: typeof fetch; log?: (m: string) => void;
};
type CheckReport = { ok: boolean; errors?: number; warnings?: number; error?: string; findings?: { severity: string; at: string; message: string }[] };

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const AGUI = process.env.AGUI_BIN || path.join(root, "target/release/agui");

// ---------- Custom Elements Manifest -> AGUI manifest ----------
const pascal = (s: string) => s.replace(/(^|[-_ ])+([a-zA-Z0-9])/g, (_: string, __: string, c: string) => c.toUpperCase()).replace(/[^A-Za-z0-9]/g, "");
const camel = (s: string) => { const p = pascal(s); return p.charAt(0).toLowerCase() + p.slice(1); };
const firstSentences = (t: unknown) => String(t || "").replace(/\s+/g, " ").trim();

/** 'a' | 'b' | "c"  ->  ["a","b","c"], else null */
function literalUnion(text: unknown): string[] | null {
  const parts = String(text || "").split("|").map((s) => s.trim()).filter((s) => s && s !== "undefined" && s !== "null");
  if (parts.length < 2) return null;
  const vals = parts.map((p) => p.match(/^(['"`])(.*)\1$/)?.[2]);
  return vals.every((v) => v !== undefined) ? (vals as string[]) : null;
}
function propType(text: unknown): Prop {
  const t = String(text || "").trim();
  const en = literalUnion(t);
  if (en) return { type: "string", enum: en };
  const lower = t.replace(/\s*\|\s*(undefined|null)/g, "").trim();
  if (/^boolean$/.test(lower)) return { type: "boolean" };
  if (/^number$/.test(lower)) return { type: "number" };
  if (/\[\]$|^Array</.test(lower)) return { type: "array", items: "string" };
  return { type: "string" };
}
function parseDefault(raw: unknown, p: Prop): unknown {
  if (raw === undefined || raw === null) return undefined;
  let s = String(raw).trim();
  if (s === "" || s === "undefined" || s === "null") return undefined;
  const q = s.match(/^(['"`])(.*)\1$/); if (q) s = q[2];
  let v: string | number | boolean | undefined;
  if (p.type === "boolean") v = s === "true" ? true : s === "false" ? false : undefined;
  else if (p.type === "number") v = Number.isFinite(Number(s)) ? Number(s) : undefined;
  else if (p.type === "string") v = s;
  if (v !== undefined && p.enum && !p.enum.includes(v as string)) return undefined;
  return v;
}
/** CustomEvent<{ value: string; checked: boolean }> -> {value:"string", checked:"boolean"} */
function eventPayload(typeText: unknown): Record<string, string> | undefined {
  const m = String(typeText || "").match(/CustomEvent<\s*\{([^}]*)\}\s*>/);
  if (!m) return undefined;
  const out: Record<string, string> = {};
  for (const part of m[1].split(/[;,]/)) {
    const f = part.trim().match(/^([A-Za-z_]\w*)\??\s*:\s*(string|number|boolean)$/);
    if (f) out[f[1]] = f[2];
  }
  return Object.keys(out).length ? out : undefined;
}

export function fromCustomElements(cem: Cem, { id, version = "0.1.0", stripPrefix = "" }: { id: string; version?: string; stripPrefix?: string }): Imported {
  const components: Record<string, Component> = {}, notes: string[] = [];
  for (const mod of cem.modules || []) {
    for (const d of mod.declarations || []) {
      if (!d.customElement || !d.tagName) continue;
      let tag = d.tagName;
      if (stripPrefix && tag.startsWith(stripPrefix)) tag = tag.slice(stripPrefix.length);
      const name = pascal(tag);
      if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) { notes.push(`skipped <${d.tagName}>: cannot make a component name`); continue; }
      const props: Record<string, Prop> = {};
      for (const a of d.attributes || []) {
        const key = camel(a.name); if (!key) continue;
        const p: Prop = { ...propType(a.type?.text), description: firstSentences(a.description) || `The ${a.name} attribute.` };
        const def = parseDefault(a.default ?? (d.members || []).find((m) => m.attribute === a.name)?.default, p);
        if (def !== undefined) p.default = def;
        props[key] = p;
      }
      const events: Record<string, Event> = {};
      for (const e of d.events || []) {
        const evName = camel(e.name.replace(/^[a-z0-9]+-(?=.)/, (m) => (stripPrefix && m === stripPrefix ? "" : m)));
        events[evName] = { description: firstSentences(e.description) || `Fired as ${e.name}.` };
        const pl = eventPayload(e.type?.text); if (pl) events[evName].payload = pl;
      }
      const entry: Component = { semantics: firstSentences(d.summary || d.description) || `TODO: say in one sentence when to use ${name}.`, props };
      entry.children = { allow: (d.slots || []).length ? "any" : "none" };
      if (Object.keys(events).length) entry.events = events;
      components[name] = entry;
    }
  }
  return { manifest: { id, version, compat: { spec: "^1" }, components }, notes };
}


// ---------- TypeScript component catalog -> AGUI manifest ----------
const SKIP_PROPS = new Set(["class", "className", "style", "ref", "as", "id", "key"]);
const PRIM = new Set(["string", "number", "boolean"]);
function tsProp(typeText: unknown): Prop | null {
  const t = String(typeText || "").trim();
  if (/\/\s*\(/.test(t)) { // "boolean / (val: boolean) => void": a value that can also be controlled; the value part is what a document sets
    const head = t.split("/")[0].trim(); return PRIM.has(head) ? { type: head } : null;
  }
  const en = literalUnion(t); if (en) return { type: "string", enum: en };
  if (PRIM.has(t)) return { type: t };
  if (/^(string \| number|number \| string)(\s*\|\s*(null|undefined))?$/.test(t)) return { type: "string" };
  if (/^string\s*\|\s*(null|undefined)$/.test(t)) return { type: "string" };
  if (t === "string[]") return { type: "array", items: "string" };
  if (t === "number[]") return { type: "array", items: "number" };
  return null;
}
function tsEvent(name: string, typeText: unknown): { ev: string; payload?: Record<string, string> } | null {
  if (!/^on[A-Z]/.test(name)) return null;
  const m = String(typeText || "").match(/^\(\s*([^)]*)\)\s*=>\s*void$/); if (!m) return null;
  const ev = name[2].toLowerCase() + name.slice(3);
  const payload: Record<string, string> = {}; const one = m[1].match(/^([A-Za-z_]\w*)\??\s*:\s*(string|number|boolean)$/);
  if (one) payload[one[1]] = one[2];
  return { ev, payload: Object.keys(payload).length ? payload : undefined };
}
export function fromCatalog(entries: CatalogEntry[], { id, version = "0.1.0", skipCategories = ["Wasm", "WebGPU"], keep = {} }: { id: string; version?: string; skipCategories?: string[]; keep?: Record<string, Component> }): Imported {
  const components: Record<string, Component> = { ...keep }, notes: string[] = [];
  for (const e of entries) {
    if (!e || !Array.isArray(e.props) || !e.name) continue;
    if (e.category && skipCategories.includes(e.category)) { notes.push(`${e.name}: skipped (category ${e.category})`); continue; }
    const name = pascal(e.name);
    if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) { notes.push(`${e.name}: cannot make a component name`); continue; }
    if (keep[name]) continue;
    const props: Record<string, Prop> = {}, events: Record<string, Event> = {}, left: string[] = []; let children = "none";
    for (const p of e.props) {
      if (p.name === "children") { children = "any"; continue; }
      if (SKIP_PROPS.has(p.name)) continue;
      if (!/^[A-Za-z_]\w*$/.test(p.name)) { left.push(`${p.name}: not a plain prop name`); continue; }
      const ev = tsEvent(p.name, p.type);
      if (ev) { events[ev.ev] = { description: firstSentences(p.description) || `Fired as ${ev.ev}.`, ...(ev.payload ? { payload: ev.payload } : {}) }; continue; }
      const base = tsProp(p.type);
      if (!base) { left.push(`${p.name}: ${String(p.type).slice(0, 40)}`); continue; }
      const prop: Prop = { ...base, description: firstSentences(p.description) || `The ${p.name} option.` };
      const def = parseDefault(p.defaultVal, prop); if (def !== undefined) prop.default = def;
      props[p.name] = prop;
    }
    if (left.length && !Object.keys(props).length && !Object.keys(events).length && children === "none") { notes.push(`${e.name}: skipped, nothing in it can be set from JSON (${left.length} prop(s) are code or objects)`); continue; }
    const entry: Component = { semantics: firstSentences(e.summary) || `TODO: say in one sentence when to use ${name}.`, props, children: { allow: children } };
    if (Object.keys(events).length) entry.events = events;
    components[name] = entry;
    if (left.length) notes.push(`${name}: left out (not JSON-settable): ${left.join(", ")}`);
  }
  return { manifest: { id, version, compat: { spec: "^1" }, components }, notes };
}

// ---------- AI fallback ----------
// the system prompt is the registry skill itself, so the tool and a person reading the skill follow the same rules
const FORMAT = fs.readFileSync(path.join(root, "skills/agui-registry/SKILL.md"), "utf8").replace(/^---[\s\S]*?---\s*/, "");

function checkFile(file: string): CheckReport {
  const r = spawnSync(AGUI, ["registry", "check", file, "--json", "--offline"], { encoding: "utf8" });
  try { return JSON.parse(r.stdout); } catch { return { ok: false, errors: 1, findings: [], error: (r.stderr || r.stdout || "agui registry check failed").trim() }; }
}
const errorsText = (rep: CheckReport) => rep.error || (rep.findings || []).filter((f) => f.severity === "error").map((f) => `${f.at}: ${f.message}`).join("\n");

export async function viaModel(text: string, { id, ai, model, key, host, maxFixes = 3, fetchImpl = fetch, log = () => {} }: ImportOptions): Promise<{ manifest: Manifest | null; attempts: number; failed?: boolean }> {
  // the CLI asks for --model and a key before it gets here
  const ask = makeAsk({ provider: ai ?? "", model: model ?? "", key: key ?? "", host, system: FORMAT, fetchImpl });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agui-import-"));
  const messages = [{ role: "user", content: `Make the manifest (id "${id}") for the design system described below.\n\n${text.slice(0, 60000)}` }];
  let last: Manifest | null = null;
  for (let attempt = 1; attempt <= 1 + maxFixes; attempt++) {
    const reply = await ask(messages);
    messages.push({ role: "assistant", content: reply });
    const body = extractJson(reply);
    let doc: Manifest | null = null; try { doc = body && JSON.parse(body); } catch {}
    if (!doc) { log(`attempt ${attempt}: not JSON`); messages.push({ role: "user", content: "That was not one JSON object. Reply with the manifest JSON only." }); continue; }
    doc.id = id; last = doc;
    const f = path.join(tmp, "m.json"); fs.writeFileSync(f, JSON.stringify(doc));
    const rep = checkFile(f);
    if (rep.ok) { log(`attempt ${attempt}: valid`); return { manifest: doc, attempts: attempt }; }
    const why = errorsText(rep); log(`attempt ${attempt}: ${why.split("\n").length} error(s)`);
    messages.push({ role: "user", content: `The checker rejected it:\n${why}\n\nFix every error and reply with the whole manifest JSON only.` });
  }
  return { manifest: last, attempts: 1 + maxFixes, failed: true };
}

// ---------- reading the link ----------
export async function readSource(src: string, fetchImpl: typeof fetch = fetch): Promise<string> {
  if (/^https?:\/\//i.test(src)) {
    const r = await fetchImpl(src);
    if (!r.ok) throw new Error(`${src} answered ${r.status}`);
    return await r.text();
  }
  return fs.readFileSync(src, "utf8");
}

export async function importManifest(src: string, opts: ImportOptions): Promise<{ how: string; manifest: Manifest | null; notes: string[]; failed?: boolean }> {
  if (/\.(m?ts|tsx)$/.test(src) && !/^https?:/i.test(src)) {
    const mod = await import(pathToFileURL(path.resolve(src)).href);
    const list = Object.values(mod).find((v): v is CatalogEntry[] => Array.isArray(v) && v.length > 0 && !!v[0] && Array.isArray(v[0].props));
    if (!list) throw new Error(`${src} exports no list of {name, props: [...]} entries`);
    const keep = opts.merge ? JSON.parse(fs.readFileSync(opts.merge, "utf8")).components : {};
    return { how: "catalog", ...fromCatalog(list, { ...opts, keep }) };
  }
  const text = await readSource(src, opts.fetchImpl);
  let json: any = null; try { json = JSON.parse(text); } catch {}
  if (json && Array.isArray(json.modules) && json.schemaVersion) return { how: "custom-elements", ...fromCustomElements(json, opts) };
  if (json && json.components && typeof json.components === "object" && !Array.isArray(json.components)) {
    return { how: "agui-manifest", manifest: { ...json, id: opts.id }, notes: [] };
  }
  if (!opts.ai) {
    throw new Error("I can read a custom-elements.json or an AGUI manifest exactly. This link is something else (docs page, types, source). Add --ai anthropic|openai|gemini|ollama --model <name> and a key in the environment, and a model will draft the manifest, checked by the real checker.");
  }
  const r = await viaModel(text, opts);
  return { how: "model", manifest: r.manifest, notes: r.failed ? [`the model could not make a valid manifest in ${r.attempts} attempts; the last draft is saved with its errors`] : [], failed: r.failed };
}

// ---------- CLI ----------
async function main() {
  const a = process.argv.slice(2);
  const flag = (n: string) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
  const src = a.find((x, i) => !x.startsWith("--") && !(i > 0 && a[i - 1].startsWith("--")));
  const id = flag("--id");
  if (!src || !id) { console.error("usage: node tools/registry-import.ts <link or file> --id <registry id> [--out <file>] [--version 0.1.0] [--strip-prefix sl-] [--ai <provider> --model <name>]"); process.exit(2); }
  const ai = flag("--ai"), model = flag("--model");
  let key: string | undefined;
  if (ai) {
    if (!PROVIDERS[ai]) { console.error(`unknown provider ${ai}: ${Object.keys(PROVIDERS).join(", ")}`); process.exit(2); }
    if (!model) { console.error("--ai needs --model <name>"); process.exit(2); }
    const envName = flag("--key-env") || ({ anthropic: "ANTHROPIC_API_KEY", openai: "OPENAI_API_KEY", gemini: "GEMINI_API_KEY" } as Record<string, string>)[ai];
    key = envName ? process.env[envName] : "";
    if (PROVIDERS[ai].needsKey && !key) { console.error(`no key: set ${envName} in the environment`); process.exit(2); }
  }
  const out = path.resolve(flag("--out") || path.join(root, "registry", id, "manifest.json"));
  let res;
  try {
    const merge = flag("--merge"), skip = flag("--skip-category");
    res = await importManifest(src, { id, version: flag("--version") || "0.1.0", stripPrefix: flag("--strip-prefix") || "", merge: merge ? path.resolve(merge) : undefined, skipCategories: skip !== undefined ? skip.split(",").filter(Boolean) : undefined, ai, model, key, host: flag("--host"), log: (m) => console.error(m) });
  } catch (e) { console.error((e as Error).message); process.exit(1); }
  if (!res.manifest || !Object.keys(res.manifest.components || {}).length) { console.error("no components found in that link"); process.exit(1); }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(res.manifest, null, 2) + "\n");
  const rep = checkFile(out);
  console.log(`${res.how}: ${Object.keys(res.manifest.components).length} component(s) -> ${out}`);
  for (const n of res.notes || []) console.log("note:", n);
  console.log(`check: ${rep.errors ?? "?"} error(s), ${rep.warnings ?? "?"} warning(s)`);
  for (const f of (rep.findings || []).slice(0, 12)) console.log(`  ${f.severity === "error" ? "error" : "warn "} ${f.at}: ${f.message}`);
  process.exit(rep.ok ? 0 : 1);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
