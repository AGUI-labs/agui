// What the MCP tools tell an agent about a registry. agui_component gives ONE component in full (so an agent need not carry the whole manifest):
// every prop with its type, enum values, default and nested item fields, the events with their payloads, the children rule, and, when
// the registry has a gallery, a working example document. agui_components with index:true is the short menu (name + first sentence).
import fs from "node:fs";
import path from "node:path";

const firstSentence = (s = "") => (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim();
export function indexOf(m) {
  return Object.entries(m.components).map(([n, c]) => `${n}: ${firstSentence(c.semantics)}`).join("\n");
}

function typeOf(s) {
  if (s.enum) return s.enum.map((v) => JSON.stringify(v)).join(" | ");
  if (s.type === "array" && s.items) {
    if (typeof s.items === "string") return `${s.items}[]`;
    if (s.items.fields) return `{ ${Object.entries(s.items.fields).map(([k, f]) => `${k}${f.required ? "" : "?"}: ${typeOf(f)}`).join(", ")} }[]`;
    return "array";
  }
  return s.type;
}

export function describeComponent(m, name, example) {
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

export function exampleFor(root, registryName, name) {
  const f = path.join(root, registryName === "solidui" ? "vendor" : "registry", registryName, "gallery.json");
  if (!fs.existsSync(f)) return null;
  const item = JSON.parse(fs.readFileSync(f, "utf8")).items?.find((i) => i.name === name);
  return item?.code ?? null;
}
