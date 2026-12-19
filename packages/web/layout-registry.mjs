// Picture -> registry components, driven by the registry's manifest (no table kept by hand).
//   catalog(manifest)           text for the analysis prompt: which components a picture item may name
//   componentNode(item, manifest)   validates an analysis item's `component` against the manifest, or null
// Composite components (children allowed) are not offered, except Card, which is used as a surface: its title/subtitle only.

const SURFACES = new Set(["Card"]);

/** Components a picture item can be: those that take no children (a Button, a Select, Tabs ...) and the surfaces. */
export function leafComponents(manifest) {
  const out = {};
  for (const [name, c] of Object.entries(manifest.components || {})) {
    if (c.children?.allow === "none" || SURFACES.has(name)) out[name] = c;
  }
  return out;
}

const typeOf = (p) => (p.type === "array" ? "array of strings" : p.type === "enum" ? (p.values || []).join("|") : p.type);

export function catalog(manifest) {
  return Object.entries(leafComponents(manifest)).map(([name, c]) => {
    const props = Object.entries(c.props || {}).slice(0, 8).map(([k, p]) => `${k}${p.required ? "*" : ""}:${typeOf(p)}`).join(", ");
    return `- ${name}: ${(c.semantics || "").split(". ")[0].replace(/\.$/, "")}. props ${props || "none"}`;
  }).join("\n");
}

// A picture has no real addresses: a model's invented picture or link address (an avatar's src) is refused by the compiler's host policy, so it is not kept.
const addressLike = (v) => typeof v === "string" && /^\s*(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(v) && !/^\s*(?:mailto|tel):/i.test(v);
const fits = (p, v) => {
  if (typeof v === "string" && addressLike(v)) return false;
  if (p.enum && !p.enum.includes(v)) return false;
  if (p.type === "array") return Array.isArray(v) && (p.items === "string" ? v.every((x) => typeof x === "string") : p.items === "number" ? v.every((x) => typeof x === "number") : false);
  if (p.type === "boolean") return typeof v === "boolean";
  if (p.type === "number") return typeof v === "number" && Number.isFinite(v);
  if (p.type === "string") return typeof v === "string";
  return false; // objects and anything else cannot be checked here: left to the plain box
};

/** {name, props} when `item.component` names a real leaf component and everything required can be given; props the manifest does not
 *  have or whose value does not fit (type, enum, item type) are dropped. A component that would miss a required prop gives null: the item stays a plain box. */
export function componentNode(item, manifest) {
  const want = item?.component;
  const name = typeof want === "string" ? want : want?.name;
  const def = name && leafComponents(manifest)[name];
  if (!def) return null;
  const props = {};
  for (const [k, v] of Object.entries((typeof want === "object" && want.props) || {})) {
    const p = def.props?.[k];
    if (p && !/^(src|href|url|image|icon)$/i.test(k) && fits(p, v)) props[k] = v;
  }
  // an item's visible words fill the first text prop when the model gave none
  if (item.text && !Object.keys(props).length) {
    const first = Object.entries(def.props || {}).find(([, p]) => p.type === "string" && !p.enum);
    if (first) props[first[0]] = String(item.text);
  }
  for (const [k, p] of Object.entries(def.props || {})) if (p.required && !(k in props)) return null;
  return { name, props };
}
