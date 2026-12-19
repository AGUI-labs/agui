// @agui/web layout: place a tree of coordinate-layout nodes in the DOM with the Rust layout engine (wasm).
//   import { mountLayout } from "@agui/web/layout";
//   const view = await mountLayout(el, tree);   // tree: {id, layout, text?, style?, children?}
// The engine only computes rectangles; this file creates the elements, measures what is content-sized, applies the rectangles
// in px and recomputes when the container resizes. Hit testing and the accessibility tree stay the browser's own.
import init, { layout_solve } from "./pkg-esm/agui_runtime.js";

const wasmUrl = new URL("./pkg-esm/agui_runtime_bg.wasm", import.meta.url);
let started;
const ready = (wasm) => (started ??= init({ module_or_path: wasm ?? wasmUrl }));

const isIntrinsic = (v) => v === "intrinsic" || v === "auto" || (v && typeof v === "object" && v.unit === "intrinsic");

/**
 * @param {Element} root a container; its size is the viewport of the layout. Give it a size (height too) from outside.
 * @param {object} tree `{id, layout, text?, tag?, style?, children?}`: `text` is the node's words, `style` a plain object of CSS (colour, font, background...) that does not move or size the node.
 * @param {{wasm?: BufferSource|URL|Response, onDiagnostics?: (d: object[]) => void}} [opts]
 * @returns {Promise<{update(tree: object): void, result(): object, dispose(): void}>}
 */
export async function mountLayout(root, tree, opts = {}) {
  await ready(opts.wasm);
  const els = new Map();
  let current = tree, last = { nodes: [], diagnostics: [] }, frame = 0, disposed = false;
  if (getComputedStyle(root).position === "static") root.style.position = "relative";

  const build = (n, parent) => {
    let el = els.get(n.id);
    if (!el) {
      el = document.createElement(n.tag || "div");
      el.dataset.layoutId = n.id;
      els.set(n.id, el);
    }
    el.style.position = "absolute";
    el.style.boxSizing = "border-box";
    el.style.margin = "0";
    if (n.text != null) el.textContent = n.text;
    if (n.style) Object.assign(el.style, n.style);
    if (el.parentNode !== parent) parent.appendChild(el);
    for (const c of n.children || []) build(c, el);
  };
  const forget = (n, keep) => { keep.add(n.id); for (const c of n.children || []) forget(c, keep); };

  const intrinsicIds = (n, out = []) => {
    const l = n.layout || {};
    if (isIntrinsic(l.width) || isIntrinsic(l.height) || isIntrinsic(l.size?.width) || isIntrinsic(l.size?.height)) out.push(n.id);
    for (const c of n.children || []) intrinsicIds(c, out);
    return out;
  };
  const measure = (ids, maxWidth) => {
    const m = {};
    for (const id of ids) {
      const el = els.get(id);
      if (!el) continue;
      const keep = [el.style.width, el.style.height, el.style.maxWidth, el.style.visibility];
      el.style.width = "max-content"; el.style.height = "auto"; el.style.maxWidth = `${maxWidth}px`; el.style.visibility = "hidden";
      m[id] = { width: Math.ceil(el.offsetWidth), height: Math.ceil(el.offsetHeight) };
      [el.style.width, el.style.height, el.style.maxWidth, el.style.visibility] = keep;
    }
    return m;
  };

  const run = () => {
    frame = 0;
    if (disposed) return;
    const w = root.clientWidth, h = root.clientHeight;
    const out = JSON.parse(layout_solve(JSON.stringify(current), w, h, JSON.stringify(measure(intrinsicIds(current), w))));
    if (out.error) throw new Error(`layout: ${out.error}`);
    last = out;
    for (const r of out.nodes) {
      const el = els.get(r.id);
      if (!el) continue;
      el.style.left = `${r.local.x}px`; el.style.top = `${r.local.y}px`;
      el.style.width = `${r.local.width}px`; el.style.height = `${r.local.height}px`;
      el.style.zIndex = String(r.z);
    }
    opts.onDiagnostics?.(out.diagnostics);
  };
  const schedule = () => { if (!frame && !disposed) frame = requestAnimationFrame(run); };

  const rebuild = () => {
    build(current, root);
    const keep = new Set(); forget(current, keep);
    for (const [id, el] of els) if (!keep.has(id)) { el.remove(); els.delete(id); }
  };
  rebuild();
  run();
  const ro = new ResizeObserver(schedule);
  ro.observe(root);
  return {
    update(next) { current = next; rebuild(); run(); },
    result: () => last,
    dispose() { disposed = true; ro.disconnect(); cancelAnimationFrame(frame); for (const el of els.values()) el.remove(); els.clear(); },
  };
}
