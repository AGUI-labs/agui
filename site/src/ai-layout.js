// From a layout analysis (LAYOUT.md: regions and items with a box in percent of the picture, colours, type) to an AGUI document, with code.
// The model only looks at the picture; where things go is computed here, so every element keeps the place it has in the picture.
// Pure and deterministic: the same analysis gives the same document. No DOM, no network.

const PX = 12; // one percent of the picture's width is this many CSS pixels (the analysis measures against a 1200 px wide picture)
const SPACE = [["none", 0], ["xs", 4], ["sm", 8], ["md", 16], ["lg", 24], ["xl", 32]];
const SIZES = [["xs", 12], ["sm", 14], ["md", 16], ["lg", 18], ["xl", 20], ["2xl", 24], ["3xl", 30], ["4xl", 36], ["5xl", 48], ["6xl", 60], ["7xl", 72]];
const WEIGHTS = [["light", 300], ["normal", 400], ["medium", 500], ["semibold", 600], ["bold", 700], ["extrabold", 800]];
const WIDTHS = [["quarter", 0.25], ["third", 1 / 3], ["half", 0.5], ["twoThirds", 2 / 3], ["full", 1]];
const RADII = { none: "none", small: "sm", medium: "md", large: "lg", pill: "full" };
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
let PAGE_LIGHT = true;
const PICTURE = new Set(["picture", "photo", "image", "logo", "chart", "illustration", "screenshot", "mock", "icon", "map", "video", "table"]);

const nearest = (list, v) => list.reduce((a, b) => (Math.abs(b[1] - v) < Math.abs(a[1] - v) ? b : a))[0];
const hex = (c) => (typeof c === "string" && HEX.test(c.trim()) ? c.trim().toLowerCase() : undefined);
const num = (v) => (typeof v === "number" && isFinite(v) ? v : undefined);
const box = (n) => {
  const b = n?.box;
  if (!b || [b.x, b.y, b.w, b.h].some((v) => typeof v !== "number" || !isFinite(v))) return null;
  return { x: b.x, y: b.y, w: Math.max(b.w, 0.1), h: Math.max(b.h, 0.1) };
};
const space = (pct) => nearest(SPACE, Math.max(0, pct) * PX);

// ---------- a leaf: one word, button, field or picture ----------
function typeProps(st = {}) {
  const p = {};
  const fs = num(st.fontSize);
  if (fs && fs > 0) p.textSize = nearest(SIZES, fs);
  const fw = num(st.fontWeight);
  if (fw && fw !== 400) p.weight = nearest(WEIGHTS, fw);
  if (hex(st.textColor)) p.color = hex(st.textColor);
  if (["tight", "relaxed"].includes(st.lineHeight)) p.lineHeight = st.lineHeight;
  if (["tight", "wide"].includes(st.letterSpacing)) p.letterSpacing = st.letterSpacing;
  if (["center", "end"].includes(st.textAlign)) p.textAlign = st.textAlign;
  return p;
}
function fillProps(st = {}) {
  const p = {};
  if (hex(st.background)) p.background = hex(st.background);
  if (RADII[st.radius] && st.radius !== "none") p.radius = RADII[st.radius];
  if (st.shadow === "soft") p.shadow = "sm";
  else if (st.shadow === "strong") p.shadow = "lg";
  const border = typeof st.border === "string" ? st.border : "";
  if (border && border !== "none") {
    p.border = "thin";
    const c = border.match(/#[0-9a-f]{3,8}\b/i);
    if (c && hex(c[0])) p.borderColor = hex(c[0]);
  }
  return p;
}
const textNode = (value) => ({ kind: "text", value: String(value) });
const comp = (name, props, children) => ({ kind: "component", name, ...(props && Object.keys(props).length ? { props } : {}), ...(children ? { children } : {}) });

function leaf(item, picture) {
  const kind = String(item.kind || "text").toLowerCase();
  const text = typeof item.text === "string" ? item.text : "";
  const st = item.style || {};
  const b = box(item);
  if ((kind === "icon" || kind === "logo") && b && b.w < 12) {
    const pad = space(b.w / 2);
    return comp("Box", { padding: pad === "none" ? "xs" : pad, background: hex(st.background) || (PAGE_LIGHT ? "#111827" : "#e5e7eb"), radius: RADII[st.radius] || "md" }, [textNode(" ")]);
  }
  if (PICTURE.has(kind)) {
    const props = { placeholder: kind === "logo" ? "logo" : kind === "chart" ? "chart" : kind === "icon" ? "logo" : "photo" };
    if (kind === "table" || kind === "screenshot" || kind === "mock") props.placeholder = "screen";
    if (b && b.w >= 12) sizeProps(props, b, picture, true);
    else props.width = "fit";
    props.background = PAGE_LIGHT ? "#e5e7eb" : "#262626";
    Object.assign(props, fillProps(st));
    if (text && text.length < 40) props.label = text;
    return comp("Box", props);
  }
  if (kind === "avatar") {
    const props = { placeholder: "avatar", width: "fit" };
    return comp("Box", props);
  }
  if (kind === "button" || kind === "select" || kind === "tabs") {
    const bg = hex(st.background);
    const variant = bg && lightness(bg) < 0.45 ? "primary" : st.border && st.border !== "none" ? "secondary" : bg ? "secondary" : "ghost";
    return comp("Button", { label: text || "Button", variant, size: b && b.h * PX < 3.2 * 12 ? "sm" : "md" });
  }
  if (kind === "input") return comp("Input", { label: "", placeholder: text });
  if (kind === "checkbox") return comp("Checkbox", { label: text });
  // words: a heading, a paragraph, a label, a number, a badge text, a link, a message
  const props = typeProps(st);
  if (kind === "link" && !props.color) props.color = "brand";
  if (kind === "badge") Object.assign(props, fillProps(st), { paddingX: "sm", paddingY: "xs", radius: props.radius || "full" });
  return comp("Box", props, [textNode(text || " ")]);
}
function lightness(c) {
  const h = c.replace("#", "");
  const f = h.length === 3 ? h.split("").map((x) => x + x).join("") : h.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
function sizeProps(props, b, picture, fixedShape) {
  const share = b.w / 100;
  props.width = nearest(WIDTHS, Math.min(share, 1));
  if (fixedShape && picture?.w && picture?.h) {
    const ratio = (b.w * picture.w) / (b.h * picture.h);
    props.aspect = nearest([["1/1", 1], ["4/3", 4 / 3], ["3/2", 1.5], ["16/9", 16 / 9], ["21/9", 21 / 9]], ratio);
  }
}

// ---------- groups: cut the children into rows and columns by where they are ----------
// Each child: {n: analysis node, b: its box, build: () => document node}
function cut(children, _bounds, picture, tol = 0.2) {
  if (children.length === 1) return children[0].build();
  const hasBoxes = children.every((c) => c.b);
  if (!hasBoxes) return stack(children.map((c) => c.build()), "column", {});
  // a horizontal cut: a y that no child crosses
  const bands = split(children, "y", "h", tol);
  if (bands.length > 1) {
    const kids = bands.map((g) => cut(g, boundsOf(g), picture));
    const gap = gapOf(bands, "y", "h");
    return stack(kids, "column", { gap: space(gap) });
  }
  const cols = split(children, "x", "w");
  if (cols.length > 1) return row(cols, picture);
  // overlapping children: keep them in reading order
  const ordered = [...children].sort((a, b) => a.b.y - b.b.y || a.b.x - b.b.x);
  return stack(ordered.map((c) => c.build()), "column", {});
}
function boundsOf(g) {
  const x0 = Math.min(...g.map((c) => c.b.x)), y0 = Math.min(...g.map((c) => c.b.y));
  const x1 = Math.max(...g.map((c) => c.b.x + c.b.w)), y1 = Math.max(...g.map((c) => c.b.y + c.b.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
/** Split children into groups along one axis wherever no child crosses a line. */
function split(children, p, s, tol = 0.2) {
  const sorted = [...children].sort((a, b) => a.b[p] - b.b[p]);
  const groups = [];
  let end = -Infinity;
  for (const c of sorted) {
    const start = c.b[p], stop = start + c.b[s];
    if (groups.length && start >= end - tol) groups.push([c]);
    else if (groups.length) groups[groups.length - 1].push(c);
    else groups.push([c]);
    end = groups[groups.length - 1].length === 1 && groups.length ? Math.max(stop, groups.length === 1 ? stop : end) : Math.max(end, stop);
    if (groups[groups.length - 1].length === 1) end = stop;
  }
  return groups.length ? groups : [children];
}
function gapOf(bands, p, s) {
  const bs = bands.map(boundsOf);
  const gaps = [];
  for (let i = 1; i < bs.length; i++) gaps.push(bs[i][p] - (bs[i - 1][p] + bs[i - 1][s]));
  return gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
}
function stack(kids, direction, props) {
  if (kids.length === 1 && !Object.keys(props).length) return kids[0];
  return comp("Box", { ...(direction === "row" ? { direction: "row" } : {}), ...props }, kids);
}
function row(cols, picture) {
  // words and parts that sit close together stay one group; far apart groups go to the edges of the row
  const bs = cols.map(boundsOf);
  const clusters = [[0]];
  for (let i = 1; i < cols.length; i++) {
    if (bs[i].x - (bs[i - 1].x + bs[i - 1].w) < 5) clusters[clusters.length - 1].push(i);
    else clusters.push([i]);
  }
  const make = (idx) => {
    const g = idx.map((i) => cols[i]);
    if (g.length === 1) return cut(g[0], bs[idx[0]], picture);
    const gs = g.map((x) => boundsOf(x));
    const gap = gapOf(g, "x", "w");
    return comp("Box", { direction: "row", gap: space(gap), align: alignOf(gs) }, g.map((x, k) => cut(x, gs[k], picture)));
  };
  const cwid = clusters.map((idx) => boundsOf(idx.flatMap((i) => cols[i])).w);
  const widest = cwid.indexOf(Math.max(...cwid));
  const kids = clusters.map((idx, k) => (clusters.length > 1 && k !== widest ? withProps(make(idx), { shrink: 0 }) : make(idx)));
  if (kids.length === 1) return kids[0];
  const cb = clusters.map((idx) => boundsOf(idx.flatMap((i) => cols[i])));
  const props = { direction: "row", align: alignOf(cb) };
  const gaps = [];
  for (let i = 1; i < cb.length; i++) gaps.push(cb[i].x - (cb[i - 1].x + cb[i - 1].w));
  props.gap = space(Math.min(...gaps));
  props.justify = "between";
  return comp("Box", props, kids);
}
function alignOf(bs) {
  const spread = (a) => Math.max(...a) - Math.min(...a);
  if (spread(bs.map((b) => b.y + b.h / 2)) < 1.2) return "center";
  if (spread(bs.map((b) => b.y)) < 1.2) return "start";
  if (spread(bs.map((b) => b.y + b.h)) < 1.2) return "end";
  return "start";
}
function withProps(node, extra) {
  if (!Object.keys(extra).length) return node;
  if (node.kind === "component" && node.name === "Box") return { ...node, props: { ...(node.props || {}), ...extra } };
  return comp("Box", extra, [node]);
}

// ---------- regions ----------
function region(r, picture) {
  const items = (r.items || []).map((it) => ({ n: it, b: box(it), build: () => leaf(it, picture) }));
  const subs = (r.regions || []).map((s) => ({ n: s, b: box(s), build: () => region(s, picture) }));
  const kids = [...items, ...subs];
  const b = box(r);
  const st = r.style || {};
  let inner;
  if (!kids.length) inner = null;
  else inner = cut(kids, b, picture);
  const props = { ...fillProps(st) };
  // padding: how far the content sits from the region's edge
  if (b && kids.length && kids.every((k) => k.b) && (props.background || props.border || props.radius)) {
    const c = boundsOf(kids);
    const px = Math.max(0, Math.min(c.x - b.x, b.x + b.w - (c.x + c.w))), py = Math.max(0, Math.min(c.y - b.y, b.y + b.h - (c.y + c.h)));
    const padX = space(px), padY = space(py);
    if (padX === padY && padX !== "none") props.padding = padX;
    else {
      if (padX !== "none") props.paddingX = padX;
      if (padY !== "none") props.paddingY = padY;
    }
  }
  if (!inner) {
    if (!Object.keys(props).length) return comp("Box", { placeholder: "photo", background: PAGE_LIGHT ? "#e5e7eb" : "#262626" });
    return comp("Box", props);
  }
  if (!Object.keys(props).length) return inner;
  if (inner.kind === "component" && inner.name === "Box") {
    return { ...inner, props: { ...props, ...(inner.props || {}) } };
  }
  return comp("Box", props, [inner]);
}

/** The document for an analysis. `picture` is the picture's size in pixels, `{w, h}`, so a photo keeps its shape. */
export function buildFromAnalysis(analysis, { registry = "solidui", picture } = {}) {
  const regions = Array.isArray(analysis?.regions) ? analysis.regions : [];
  if (!regions.length) return null;
  const pg = hex(analysis?.page?.background) || hex(analysis?.pageBackground) || guessPage(analysis);
  PAGE_LIGHT = !pg || lightness(pg) > 0.5;
  const top = regions.map((r) => ({ n: r, b: box(r), build: () => region(r, picture) }));
  let root = cut(top, null, picture, 3);
  const page = hex(analysis?.page?.background) || hex(analysis?.pageBackground) || guessPage(analysis);
  const xs = regions.map((r) => box(r)?.x).filter((v) => typeof v === "number");
  const margin = xs.length ? Math.min(...xs) : 0;
  const outer = { direction: "column", ...(page ? { background: page } : {}), ...(margin >= 2 ? { paddingX: space(margin) } : {}), paddingY: "md" };
  if (root.kind === "component" && root.name === "Box" && !root.props?.gap && (root.props?.direction || "column") === "column") root = { ...root, props: { ...(root.props || {}), gap: "lg" } };
  root = root.kind === "component" && root.name === "Box" ? { ...root, props: { ...outer, ...(root.props || {}) } } : comp("Box", outer, [root]);
  return { specVersion: "1", meta: { registry }, state: {}, root };
}

/** When the analysis does not name the page colour: dark text means a light page, light text a dark one. */
function guessPage(a) {
  const seen = [];
  const walk = (r) => { for (const it of r.items || []) if (hex(it.style?.textColor)) seen.push(lightness(hex(it.style.textColor))); for (const x of r.regions || []) walk(x); };
  for (const r of a?.regions || []) walk(r);
  if (!seen.length) return undefined;
  const mean = seen.reduce((x, y) => x + y, 0) / seen.length;
  return mean < 0.5 ? "#ffffff" : "#0a0a0a";
}
