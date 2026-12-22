// What the MCP tools tell an agent about a registry. agui_component gives ONE component in full (so an agent need not carry the whole manifest):
// every prop with its type, enum values, default and nested item fields, the events with their payloads, the children rule, and, when
// the registry has a gallery, a working example document. agui_components with index:true is the short menu (name + first sentence).
import fs from "node:fs";
import path from "node:path";

/** A prop (or an item field) as a manifest declares it. */
export type PropSpec = {
  type?: string;
  enum?: unknown[];
  items?: string | { fields?: Record<string, PropSpec> };
  required?: boolean;
  default?: unknown;
  description?: string;
};
export type ComponentSpec = {
  semantics?: string;
  props?: Record<string, PropSpec>;
  events?: Record<string, { payload?: unknown; description?: string }>;
  children?: { allow?: string | string[] };
};
/** The parts of a registry manifest the MCP tools read. */
export type Manifest = { id: string; version: string; components: Record<string, ComponentSpec> };

const firstSentence = (s = "") => (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim();
export function indexOf(m: Manifest): string {
  return Object.entries(m.components).map(([n, c]) => `${n}: ${firstSentence(c.semantics)}`).join("\n");
}

function typeOf(s: PropSpec): string {
  if (s.enum) return s.enum.map((v) => JSON.stringify(v)).join(" | ");
  if (s.type === "array" && s.items) {
    if (typeof s.items === "string") return `${s.items}[]`;
    if (s.items.fields) return `{ ${Object.entries(s.items.fields).map(([k, f]) => `${k}${f.required ? "" : "?"}: ${typeOf(f)}`).join(", ")} }[]`;
    return "array";
  }
  return String(s.type); // a prop with no type prints "undefined", as before
}

export function describeComponent(m: Manifest, name: string, example: string | null): string {
  const c = m.components[name];
  const lines = [`${name}: ${c.semantics}`];
  const props = Object.entries(c.props || {});
  lines.push(props.length ? "props:" : "props: none");
  for (const [p, s] of props) {
    const bits = [`${p}: ${typeOf(s)}`];
    if (s.required) bits.push("required");
    if ("default" in s) bits.push(`default ${JSON.stringify(s.default)}`);
    lines.push(`  - ${bits.join(", ")}${s.description ? ` (${s.description})` : ""}`);
  }
  const events = Object.entries(c.events || {});
  lines.push(events.length ? "events:" : "events: none");
  for (const [e, s] of events) lines.push(`  - ${e}${s.payload ? ` payload ${JSON.stringify(s.payload)}` : ""}${s.description ? ` (${s.description})` : ""}`);
  const ch = c.children?.allow ?? "any";
  lines.push(`children: ${Array.isArray(ch) ? ch.join(", ") : ch}`);
  if (example) lines.push("example document:", example);
  return lines.join("\n");
}

export function exampleFor(root: string, registryName: string, name: string): string | null {
  const f = path.join(root, registryName === "solidui" ? "vendor" : "registry", registryName, "gallery.json");
  if (!fs.existsSync(f)) return null;
  const gallery: { items?: { name: string; code?: string }[] } = JSON.parse(fs.readFileSync(f, "utf8"));
  const item = gallery.items?.find((i) => i.name === name);
  return item?.code ?? null;
}
