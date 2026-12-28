// The browser host's copy of the rule the compiler applies to `element` attributes (crates/agui-types/src/attrs.rs). An artifact can be
// written by hand and never meet the compiler, so the host checks again before it touches the DOM. tests/attrs-cases.json runs on both.
export const ELEMENT_ATTRS = ["class", "id", "style", "title", "alt", "role", "lang", "dir", "tabindex", "hidden", "href", "src", "width", "height", "target", "rel", "colspan", "rowspan", "scope", "start", "for", "disabled", "open", "loading"];
const STYLE_FNS = new Set(["var", "calc", "rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color", "color-mix", "min", "max", "clamp", "repeat", "minmax", "fit-content", "translate", "translatex", "translatey", "scale", "rotate", "skew", "skewx", "skewy", "blur", "polygon", "linear-gradient", "radial-gradient", "conic-gradient", "cubic-bezier", "steps"]);

/** @param {string} name */
export const isDataOrAria = (name) => /^(data|aria)-[a-zA-Z0-9-]+$/.test(name);

/**
 * The reason a literal style is refused, or null.
 * @param {unknown} style
 * @returns {string | null}
 */
export function styleProblem(style) {
  let text = "", rest = String(style);
  for (;;) {
    const i = rest.indexOf("/*");
    if (i < 0) break;
    const j = rest.indexOf("*/", i + 2);
    if (j < 0) return "an unterminated comment";
    text += rest.slice(0, i); rest = rest.slice(j + 2);
  }
  text += rest;
  const low = text.toLowerCase();
  for (const bad of ["\\", "<", ">", "@", "javascript:", "expression", "behavior", "-moz-binding"]) if (low.includes(bad)) return `'${bad}' is not allowed in a style`;
  for (let i = 0; i < low.length; i++) {
    if (low[i] !== "(") continue;
    let s = i; while (s > 0 && /[a-z0-9-]/.test(low[s - 1])) s--;
    const f = low.slice(s, i);
    if (!STYLE_FNS.has(f)) return `the function '${f}()' is not allowed in a style`;
  }
  for (let at = low.indexOf("var("); at >= 0; at = low.indexOf("var(", at + 1)) {
    let depth = 0, comma = false;
    for (let j = at + 3; j < low.length; j++) { const ch = low[j]; if (ch === "(") depth++; else if (ch === ")") { depth--; if (depth === 0) break; } else if (ch === "," && depth === 1) comma = true; }
    if (!comma) return "var() needs a fallback, for example var(--color-danger, #dc2626): a variable the page does not define makes the declaration do nothing";
  }
  for (const decl of low.split(";").map((d) => d.trim()).filter(Boolean)) {
    const k = decl.indexOf(":");
    if (k < 0) return `'${decl}' is not a declaration`;
    const prop = decl.slice(0, k).trim(), value = decl.slice(k + 1).trim().replace(/!important$/, "").trim();
    if (!/^[a-z0-9-]+$/.test(prop)) return `'${prop}' is not a CSS property name`;
    if (prop === "position" && !["static", "relative"].includes(value)) return "position can only be static or relative";
  }
  return null;
}

/**
 * May an element's href or src be this address? The web, mail, phone, or a place on the site; a picture may be a data: image.
 * The compiler refuses the others when they are written in the document; one that comes from state is checked here.
 * @param {string} name
 * @param {unknown} value
 */
export function urlAllowed(name, value) {
  // a browser ignores spaces and line breaks in a scheme, so they are ignored here too
  const s = String(value ?? "").replace(/[\u0000-\u0020]/g, "").toLowerCase(), scheme = /^([^/?#:]*):/.exec(s)?.[1];
  return scheme === undefined || ["https", "http", "mailto", "tel"].includes(scheme) || (name === "src" && s.startsWith("data:image/"));
}

/**
 * May this attribute with this value be set on an element?
 * @param {string} name
 * @param {unknown} value
 */
export function attrAllowed(name, value) {
  const lower = String(name).toLowerCase();
  if (lower.startsWith("on")) return false;
  if (!(ELEMENT_ATTRS.includes(name) || isDataOrAria(lower))) return false;
  if (name === "style") return typeof value === "string" && styleProblem(value) === null;
  if (name === "href" || name === "src") return urlAllowed(name, value);
  return true;
}
