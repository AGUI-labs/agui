// The system prompt that teaches a model to write AGUI for one registry. Shared by the eval and the Studio server.
//   arm: base (nothing about lists/resources) | terse (short reference) | skill (skills/agui/SKILL.md section)
//   indent: ask for indented JSON (fewer lost brackets in small models)
import fs from "node:fs";
import path from "node:path";

type PropSpec = { type?: string; enum?: unknown[]; required?: boolean; default?: unknown; description?: string; items?: ItemSpec };
/** What a list holds: a plain type, an object with these fields, or an object with free keys (`values`). */
type ItemSpec = string | { type?: string; fields?: Record<string, PropSpec>; values?: string };
type ComponentSpec = { semantics?: string; deprecated?: unknown; props?: Record<string, PropSpec>; events?: Record<string, { payload?: unknown } | null>; children?: { allow?: string | string[] } };
/** The parts of a registry manifest the prompt reads. */
export type RegistryManifest = { id: string; version?: string; components: Record<string, ComponentSpec> };

/** The registry as text an agent can read: components, props, events, children rules. */
export function describeRegistry(m: RegistryManifest): string {
  return Object.entries(m.components).map(([name, c]) => {
    const props = Object.entries(c.props || {}).map(([p, s]) => {
      const t = s.enum ? s.enum.map((v) => JSON.stringify(v)).join("|") : s.type;
      const bits = [`${p}: ${t}`];
      if (s.required) bits.push("required");
      if ("default" in s) bits.push(`default ${JSON.stringify(s.default)}`);
      return `    - ${bits.join(", ")}${s.description ? ` (${s.description})` : ""}`;
    });
    const ch = c.children?.allow ?? "any";
    const events = Object.keys(c.events || {});
    return [`${name}: ${c.semantics}`, props.length ? "  props:\n" + props.join("\n") : "  props: none",
      `  events: ${events.length ? events.join(", ") : "none"}`, `  children: ${Array.isArray(ch) ? ch.join(", ") : ch}`].join("\n");
  }).join("\n\n");
}

/** How to read the short list (describeRegistryShort). Said once, above it. */
export const SHORT_LEGEND = `One line per component: Name(props) {children} on events - what it is for.
Props: name! must be given; name alone is a string; name=x has the default x (leave the prop out to get it); name: a|b|c is one of these (1|2|3: a number); name: T[] is a list, written out in props; {a!, b} is an object with these fields.
{any}: takes children; without it, none. on change(value): the event's payload, read with { "bind": "event.value" }.`;

/** Always the same order, so the binary's list is the same text: what must be given first, then by name. */
const byName = <T,>(o: Record<string, T> | undefined): [string, T][] => Object.entries(o || {}).sort(([a], [b]) => (a < b ? -1 : 1));
const requiredFirst = (o: Record<string, PropSpec> | undefined) => { const all = byName(o); return [...all.filter(([, s]) => s.required), ...all.filter(([, s]) => !s.required)]; };

const shortProp = (name: string, s: PropSpec): string => {
  const n = `${name}${s.required ? "!" : ""}`;
  const d = "default" in s && s.default !== "" ? `=${typeof s.default === "string" ? s.default : JSON.stringify(s.default)}` : "";
  // a default of true or 16 says the type by itself
  const plain = !s.enum && (s.type === "string" || (d !== "" && (s.type === "boolean" || s.type === "number")));
  return `${n}${plain ? "" : `: ${shortType(s)}`}${d}`;
};
const shortType = (s: PropSpec): string => {
  if (s.enum) return s.enum.map(String).join("|");
  if (s.type !== "array" || !s.items) return s.type ?? "any";
  if (typeof s.items === "string") return `${s.items}[]`;
  if (s.items.fields) return `{${requiredFirst(s.items.fields).map(([n, f]) => shortProp(n, f)).join(", ")}}[]`;
  return "{<key>: value}[]";
};
/** What a component is for, without the sentences the short form says in signs ("No children.", "written in props"). */
const shortPurpose = (s: string) => s.split(/(?<=\.) /).filter((x) => !/^(No children( and no events)?\.|No events and no children|Give \w+( and \w+)? as a literal array)/.test(x)).join(" ").replace(/\s+/g, " ").trim();

/** The registry in one line per component: every prop with its type and default, events with their payload, what it is for. The
 *  sentences about single props are left out. */
export function describeRegistryShort(m: RegistryManifest): string {
  return byName(m.components).filter(([, c]) => !c.deprecated).map(([name, c]) => {
    const props = requiredFirst(c.props).map(([p, s]) => shortProp(p, s));
    const ch = c.children?.allow ?? "any";
    const events = byName(c.events).map(([e, d]) => {
      const pay = byName((d?.payload ?? {}) as Record<string, unknown>).map(([k, v]) => (v === "string" ? k : `${k}: ${typeof v === "string" ? v : "object"}`));
      return e + (pay.length ? `(${pay.join(", ")})` : "");
    });
    return `${name}(${props.join(", ")})${ch === "none" ? "" : ` {${Array.isArray(ch) ? ch.join(", ") : ch}}`}${events.length ? ` on ${events.join(", ")}` : ""} - ${shortPurpose(c.semantics ?? "")}`;
  }).join("\n");
}

/** Which prompt to build: the repo root, the registry, the arm of the experiment (base | terse | skill) and whether to ask for indented JSON. */
export type SystemOptions = { root: string; reg?: string; arm?: string; indent?: boolean; /** the short component list */ short?: boolean };

export function buildAguiSystem({ root, reg = "minimal-ui", arm = "base", indent = false, short = false }: SystemOptions): string {
const manifestFile = ["registry", "vendor"].map((d) => path.join(root, d, reg, "manifest.json")).find((f) => fs.existsSync(f));
if (!manifestFile) throw new Error(`no manifest for registry '${reg}' in registry/ or vendor/`);
const manifest: RegistryManifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
const example = fs.readFileSync(path.join(root, reg === "solidui" ? "spec/examples/solidui-counter.json" : "spec/examples/counter.json"), "utf8");

// How the model is told about lists, data and resources (what the arms of the experiment differ in):
//   base  : nothing (the original prompt)
//   terse : the facts, as a short reference, like a spec table
//   skill : skills/agui/SKILL.md "Lists, data and resources" section: JavaScript analogies, where the analogy breaks, examples, common errors
const PROMPT_ARM = arm;
const TERSE_LISTS = `
ARRAYS, LISTS AND RESOURCES
- State type "array": { "type": "array", "items": "string"|"number"|"boolean" | { "fields": { "<name>": "<scalar type>" } }, "initial": [...] }.
- Node { "kind": "each", "of": { "bind": "state.<array>" }, "as": "<name>", "children": [template nodes] } repeats the children once per item, in place. In the template: { "bind": "<as>.<field>" } (object items), { "bind": "<as>" } (plain items), { "bind": "index" } (position from 0).
- Actions: list.append { target, value } (object items: value is an object with every field), list.remove { target, index | where }, list.set { target, index | where, field?, value } (where: { "<field>": value } picks the first item whose fields all equal them, for events that carry an id but no position), list.clear { target }.
- { "fn": "length", "args": [{ "bind": "state.<array>" }] } counts items. An array state cannot be shown or compared directly. No each inside each.
- Top-level "resources": { "<name>": { "url": "https://...", "into": "<state>", "path": "a.b", "loading": "<boolean state>", "error": "<string state>", "auto": true } } fetches JSON when the page opens; the value at path goes into the state (a string, number, boolean or array state). To fill several states from one answer use "fields": { "<state>": "<path>", ... } instead of into/path (one request, all or nothing). resource.refetch { resource } fetches again. The url may contain {state} placeholders after the host ("https://api.example.com/search?q={query}"): the current value of that string/number/boolean state, URL-encoded, at the time of each request. Changing the state does not fetch by itself: set it and resource.refetch in the same handler.`;
function skillLists() {
  const s = fs.readFileSync(path.join(root, "skills/agui/SKILL.md"), "utf8");
  const a = s.indexOf("## Lists, data and resources"), b = s.indexOf("## Common mistakes");
  const errors = s.slice(b);
  return "\n" + s.slice(a, b).replace("## Lists, data and resources", "LISTS, DATA AND RESOURCES (arrays, each, list actions, resources)") + "\n" + errors.replace("## Common mistakes and what the compiler says", "COMMON MISTAKES AND WHAT THE COMPILER SAYS");
}
const ARM_TEXT = PROMPT_ARM === "terse" ? TERSE_LISTS : PROMPT_ARM === "skill" ? skillLists() : "";
const INDENT = indent ? " Write the JSON indented with 2 spaces, one property or array item per line, so every bracket can be matched by eye." : "";
return `You write user interfaces in AGUI, a JSON UI language. Reply with ONE JSON document and nothing else: no markdown fences, no commentary.${INDENT}

DOCUMENT
{ "specVersion": "1", "state": { "<name>": { "type": "string|number|boolean", "initial": <value> } }, "root": <node> }
"state" is optional. Declare every state name you bind to.

NODES (every node is an object with "kind")
- component: { "kind": "component", "name": "<registry component>", "key"?: string, "props"?: {...}, "on"?: {...}, "children"?: [nodes] }
- element: { "kind": "element", "tag": "<html tag>", "props"?: {...}, "on"?: {...}, "children"?: [nodes] }   (plain tags such as div, p, a, ul, ol, li, table, thead, tbody, tr, th, td, strong, em, hr; prefer components when one fits)
- text: { "kind": "text", "value": "<string>" or { "bind": "state.<name>" } or an expression }
- fragment: { "kind": "fragment", "children": [nodes] }   (a fragment cannot have "visible")
Every node except a fragment may have "visible": true/false, a { "bind": "state.<name>" } to a boolean state, or a boolean expression. The node exists only while it is true. Use it for panels that open and close, error messages, tabs, steps. Unknown fields on a node are errors, so do not invent any (there is no "if", "hidden" or "condition").

EXPRESSIONS
{ "fn": "<name>", "args": [operand, ...] }  where an operand is a string, number, boolean, { "bind": "state.<name>" } or another expression. Use them in props, text values, "visible" and in the "value" of state.set. They are pure functions of state, there is nothing else.
- eq, neq (2 args, same type) -> boolean.  gt, gte, lt, lte (2 numbers) -> boolean.
- not (1 boolean), and, or (2+ booleans) -> boolean.
- add, mul, min, max (2+ numbers), sub (2 numbers) -> number.
- concat (2+ values of any type) -> string.  length (1 string) -> number.
- if (condition boolean, then, else; both branches the same type) -> that type.
Examples: { "fn": "gt", "args": [{ "bind": "state.count" }, 0] }   { "fn": "concat", "args": ["Total: ", { "fn": "mul", "args": [{ "bind": "state.qty" }, 5] }] }
Props that are booleans (for example "disabled") accept an expression, so a button can be disabled while a field is empty: "disabled": { "fn": "eq", "args": [{ "fn": "length", "args": [{ "bind": "state.name" }] }, 0] }

RULES
- Use only components, props and events listed in the registry below. Do not invent props.
- Read state with { "bind": "state.<name>" } wherever a prop or text value is expected. Compute derived values (totals, lengths, comparisons) with expressions instead of adding extra state.
- Make the UI actually behave: whatever the task says should appear, hide, enable, disable or change must be driven by state through bindings, "visible" and expressions.
- Events go in "on": { "<event>": [ { "action": "<action>", ... } ] }. Allowed actions: state.set, state.update, nav.go, resource.refetch.
- No scripts, no inline handler props (onclick...), no style or className props. URLs must be https:, mailto:, a relative path starting with /, or #anchor.
- Keys are optional; if you give one it must be unique.

REGISTRY "${manifest.id}"
${short ? `${SHORT_LEGEND}\n${describeRegistryShort(manifest)}` : describeRegistry(manifest)}

EXAMPLE (a counter)
${example.trim()}
${ARM_TEXT}`;
}
