// The shared half of a generic adapter. It reads a manifest's `implementations[target].components` table and says, for one component,
// which library prop each AGUI prop goes to, which library callback fires which AGUI event, and what payload it carries.
// It knows no framework: a thin layer per framework (Solid, React, ...) turns a plan into an actual component. See docs/REGISTRY.md.

/**
 * @typedef {{ props?: Record<string, { type: string }>, events?: Record<string, { payload?: Record<string, unknown> } | undefined> }} ManifestComponent
 * @typedef {{ adapter?: string, import?: string, export?: string, props?: Record<string, string>, events?: Record<string, string>, fixed?: Record<string, unknown> }} MappingEntry
 * @typedef {import("./mapping.d.ts").Plan} Plan
 */

/**
 * A value as the library expects it, by the manifest's prop type. Nothing set stays unset, so the library's own default applies.
 * @param {string} type
 * @param {unknown} v
 */
export function coerce(type, v) {
  if (v == null) return undefined;
  if (type === "boolean") return v === true;
  if (type === "number") { const n = Number(v); return Number.isFinite(n) ? n : undefined; }
  if (type === "string") return String(v);
  return v;
}

/**
 * @param {string} name component name
 * @param {ManifestComponent|undefined} comp the manifest's component
 * @param {MappingEntry|undefined} entry implementations[target].components[name]
 * @returns {{ok:true, name:string, module:string, export:string, props:{agui:string,to:string,type:string}[], childrenFrom:string|null,
 *   fixed:Record<string,unknown>, events:{agui:string,callback:string,fields:string[]}[]} | {ok:false, name:string, custom?:boolean, reason:string}}
 */
export function planFor(name, comp, entry) {
  if (!comp) return { ok: false, name, reason: "not in the manifest" };
  if (!entry) return { ok: false, name, reason: "no mapping" };
  if (entry.adapter === "custom") return { ok: false, name, custom: true, reason: "adapter: custom, written by hand" };
  if (!entry.import) return { ok: false, name, reason: "no 'import': say where the library component lives" };
  const props = [];
  let childrenFrom = null;
  for (const [agui, spec] of Object.entries(comp.props || {})) {
    const to = entry.props?.[agui];
    if (to === undefined || to === "$none") continue;
    if (to === "$class") return { ok: false, name, reason: `'${agui}' maps to $class: a class table belongs to one library, write that adapter by hand` };
    if (to === "$children") { childrenFrom = agui; continue; }
    props.push({ agui, to, type: spec.type });
  }
  const events = [];
  for (const [agui, spec] of Object.entries(comp.events || {})) {
    const callback = entry.events?.[agui];
    if (!callback || callback === "$none") continue;
    events.push({ agui, callback, fields: Object.keys(spec?.payload || {}) });
  }
  return { ok: true, name, module: entry.import, export: entry.export || name, props, childrenFrom, fixed: entry.fixed || {}, events };
}

/**
 * Plans for every component of a manifest on one target, by name.
 * @param {{ components: Record<string, ManifestComponent>, implementations?: Record<string, { components?: Record<string, MappingEntry> } | undefined> }} manifest
 * @param {string} target
 * @returns {Record<string, Plan>}
 */
export function plansFor(manifest, target) {
  const table = manifest.implementations?.[target]?.components || {};
  return Object.fromEntries(Object.entries(manifest.components).map(([n, c]) => [n, planFor(n, c, table[n])]));
}

/**
 * The payload an AGUI event carries, from what the library's callback was called with.
 * No declared field: no payload. One field: the first argument (or, for a DOM event, that field of its target; for an object argument, that field of it). Several fields: read from an object argument.
 * @param {string[]} fields
 * @param {any[]} args what the callback got: anything the library passes
 * @returns {Record<string, unknown> | undefined}
 */
export function payloadFor(fields, args) {
  if (!fields.length) return undefined;
  const a = args[0];
  const isDomEvent = a && typeof a === "object" && "target" in a && "type" in a;
  if (fields.length === 1) {
    const f = fields[0];
    // a callback that hands over an item ({label, prompt}) when the event carries one of its fields
    if (a && typeof a === "object" && !isDomEvent && !Array.isArray(a) && f in a) return { [f]: a[f] };
    return { [f]: isDomEvent ? (a.currentTarget?.[f] ?? a.target?.[f]) : a };
  }
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const f of fields) out[f] = a?.[f];
  return out;
}

/**
 * `Skeleton.Text` or `default` or `Button`: the export a mapping names, from a loaded module.
 * @param {unknown} mod
 * @param {string} path
 * @returns {unknown}
 */
export function resolveExport(mod, path) {
  return String(path).split(".").reduce((/** @type {any} */ o, k) => (o == null ? o : o[k]), mod);
}
