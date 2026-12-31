// @agui/web layout: place a tree of coordinate-layout nodes in the DOM with the Rust layout engine (wasm).
//   import { mountLayout } from "@agui/web/layout";
//   const view = await mountLayout(el, tree);   // tree: {id, layout, text?, style?, children?}
// The engine only computes rectangles; this file creates the elements, measures what is content-sized, applies the rectangles
// in px and recomputes when the container resizes. Hit testing and the accessibility tree stay the browser's own.
import init, { layout_solve, layout_hit, LayoutSession } from "./pkg-esm/full/agui_runtime.js";

const wasmUrl = new URL("./pkg-esm/full/agui_runtime_bg.wasm", import.meta.url);
let started;
const ready = (wasm) => (started ??= init({ module_or_path: wasm ?? wasmUrl }));

const isIntrinsic = (v) => v === "intrinsic" || v === "auto" || (v && typeof v === "object" && v.unit === "intrinsic");

/**
 * @param {Element} root a container; its size is the viewport of the layout. Give it a size (height too) from outside.
 * @param {object} tree `{id, layout, text?, tag?, style?, children?}`: `text` is the node's words, `style` a plain object of CSS (colour, font, background...) that does not move or size the node.
 * A node may name a registry component instead of being a plain box: `component: {name: "Button", props: {label: "Go"}, target?: "input"}`.
 * It is created from `opts.impl` (the registry's web implementation, same contract as `mount`), placed in the node's rectangle, and the
 * node's `style` is applied on top of it, so the part is the registry's own and the look can still follow a picture. `target` is a CSS
 * selector inside the component that receives the style (an Input's field). A name `impl` does not have falls back to a plain box.
 * @param {{wasm?: BufferSource|URL|Response, impl?: Record<string, Function>, fitText?: boolean, onDiagnostics?: (d: object[]) => void}} [opts]
 * A node's `layout` may also say `overflow: "hidden"` (its children are clipped to it, in the page too), and `mode: "stack" | "grid"`
 * (with `direction`, `gap`, `padding`, `align`, `columns`) to place its children in a flow instead of by coordinates.
 * @returns {Promise<{update(tree: object): void, patch(id: string, layout: object): void, hitTest(x: number, y: number): string|null, revision(): number, result(): object, dispose(): void}>}
 *   `patch` changes one node's layout; any number of patches in one frame are solved together, and only the subtrees that changed are solved again.
 *   `hitTest` takes a point in the container's pixels and gives the id of the front-most visible node there. `revision` goes up when a solve moved something.
 */
/** The element of a mounted registry component that carries its visible box: an explicit selector, else its first control
 *  (button, input, select, textarea), else the first descendant that is not display: contents. */
export function styleTarget(wrapper, selector) {
  if (selector) { const t = wrapper.querySelector(selector); if (t) return t; }
  const ctl = wrapper.querySelector("button, input, select, textarea");
  if (ctl) return ctl;
  for (const d of wrapper.querySelectorAll("*")) if (getComputedStyle(d).display !== "contents") return d;
  return wrapper;
}

export async function mountLayout(root, tree, opts = {}) {
  await ready(opts.wasm);
  const els = new Map(), insts = new Map();
  let current = tree, last = { nodes: [], diagnostics: [] }, frame = 0, disposed = false;
  let session = null, patches = new Map(), revision = 0, patchFrame = 0;
  if (getComputedStyle(root).position === "static") root.style.position = "relative";

  // A registry component's own look stays; the node's style (a picture's colours, corners, type) goes on its outer visible element.
  // Text properties also go on the wrapper so they are inherited by the inner parts (tab labels, options).
  const TEXT = ["color", "fontSize", "fontWeight", "fontFamily", "lineHeight", "letterSpacing", "textAlign"];
  const styleComponent = (el, n) => {
    const t = styleTarget(el, n.component.target);
    el.dataset.layoutTarget = t === el ? "" : "1";
    if (!n.style) return;
    // the registry's inner parts (a heading's own element) set their own colours and type, so the picture's text properties go on every part
    for (const k of TEXT) if (n.style[k] != null) for (const d of [el, ...el.querySelectorAll("*")]) if (!(d instanceof SVGElement)) d.style[k] = n.style[k];
    if (t !== el) Object.assign(t.style, { boxSizing: "border-box", margin: "0", width: "100%", height: "100%" });
    Object.assign((t === el ? el : t).style, n.style);
  };
  const build = (n, parent) => {
    nodes.set(n.id, n);
    let el = els.get(n.id);
    const make = n.component && opts.impl?.[n.component.name];
    if (!el) {
      if (make) {
        const inst = make({ props: n.component.props || {}, emit: () => {} });
        // the registry's element may have no box of its own (display: contents), so the engine's rectangle goes on a wrapper
        el = document.createElement("div");
        el.appendChild(inst.el);
        insts.set(n.id, inst);
      } else el = document.createElement(n.tag || "div");
      el.dataset.layoutId = n.id;
      els.set(n.id, el);
    }
    el.style.position = "absolute";
    el.style.boxSizing = "border-box";
    el.style.margin = "0";
    if (n.text != null && !make) el.textContent = n.text;
    if (make) styleComponent(el, n);
    else if (n.style) Object.assign(el.style, n.style);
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
    session?.free?.(); session = null; revision++;
    for (const r of out.nodes) {
      const el = els.get(r.id);
      if (!el) continue;
      el.style.left = `${r.local.x}px`; el.style.top = `${r.local.y}px`;
      el.style.width = `${r.local.width}px`; el.style.height = `${r.local.height}px`;
      el.style.zIndex = String(r.z);
      el.style.overflow = nodes.get(r.id)?.layout?.overflow === "hidden" || nodes.get(r.id)?.layout?.overflow === "clip" ? "hidden" : "";
    }
    if (opts.fitText) for (const [id, el] of els) fit(el, nodes.get(id));
    opts.onDiagnostics?.(out.diagnostics);
  };
  // fitText: text that does not fit its rectangle (a picture's font size on a different width) shrinks, never below 60% of what was asked
  const nodes = new Map();
  const fit = (el, n) => {
    const want = parseFloat(n?.style?.fontSize);
    if (!want || (n.text == null && !n.component)) return;
    const box = n.component ? styleTarget(el, n.component.target) : el;
    const all = [el, ...el.querySelectorAll("*")].filter((d) => !(d instanceof SVGElement));
    let size = want;
    for (const d of all) d.style.fontSize = `${size}px`;
    for (let i = 0; i < 40 && size > want * 0.6 && (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1); i++) {
      size *= 0.96;
      for (const d of all) d.style.fontSize = `${size}px`;
    }
  };
  const schedule = () => { if (!frame && !disposed) frame = requestAnimationFrame(run); };

  const rebuild = () => {
    build(current, root);
    const keep = new Set(); forget(current, keep);
    for (const [id, el] of els) if (!keep.has(id)) { insts.get(id)?.dispose?.(); insts.delete(id); el.remove(); els.delete(id); }
  };
  rebuild();
  run();
  const ro = new ResizeObserver(schedule);
  ro.observe(root);
  const findNode = (n, id) => (n.id === id ? n : (n.children || []).reduce((f, c) => f || findNode(c, id), null));
  const place = (r) => {
    const el = els.get(r.id);
    if (!el) return;
    el.style.left = `${r.local.x}px`; el.style.top = `${r.local.y}px`;
    el.style.width = `${r.local.width}px`; el.style.height = `${r.local.height}px`;
    el.style.zIndex = String(r.z);
    const l = nodes.get(r.id)?.layout;
    el.style.overflow = l?.overflow === "hidden" || l?.overflow === "clip" ? "hidden" : "";
  };
  // patches of one frame are applied together: a session solves only the subtrees whose layout changed
  const flushPatches = () => {
    patchFrame = 0;
    if (disposed || !patches.size) return;
    const w = root.clientWidth, h = root.clientHeight;
    session ??= new LayoutSession(JSON.stringify(current), w, h, JSON.stringify(measure(intrinsicIds(current), w)));
    session.set_viewport(w, h);
    for (const [id, layout] of patches) {
      session.set_layout(id, JSON.stringify(layout));
      const n = findNode(current, id);
      if (n && intrinsicIds(n).includes(id)) { const m = measure([id], w)[id]; if (m) session.set_measure(id, m.width, m.height); }
    }
    for (const [id, layout] of patches) findNode(current, id).layout = layout; // the tree follows the session, after the session was made from the old one
    patches.clear();
    const out = JSON.parse(session.flush());
    if (out.changed.length) revision++; // one per solve that moved something
    for (const r of out.changed) place(r);
    last = { nodes: last.nodes.map((n) => out.changed.find((c) => c.id === n.id) || n), diagnostics: out.diagnostics };
    opts.onDiagnostics?.(out.diagnostics);
  };
  return {
    update(next) { current = next; patches.clear(); session?.free?.(); session = null; rebuild(); run(); },
    patch(id, layout) {
      const n = findNode(current, id);
      if (!n) throw new Error(`layout: no node '${id}'`);
      patches.set(id, layout);
      if (!patchFrame && !disposed) patchFrame = requestAnimationFrame(flushPatches);
    },
    hitTest(x, y) {
      const w = root.clientWidth, h = root.clientHeight;
      const out = JSON.parse(layout_hit(JSON.stringify(current), w, h, JSON.stringify(measure(intrinsicIds(current), w)), x, y));
      if (out.error) throw new Error(`layout: ${out.error}`);
      return out.hit;
    },
    revision: () => revision,
    result: () => last,
    dispose() { disposed = true; cancelAnimationFrame(patchFrame); session?.free?.(); ro.disconnect(); cancelAnimationFrame(frame); for (const i of insts.values()) i.dispose?.(); for (const el of els.values()) el.remove(); els.clear(); insts.clear(); },
  };
}
