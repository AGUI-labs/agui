// Picture analysis -> layout tree for mountLayout. Pure functions (no DOM), so Node tests and the Playground share them.
//   pixelFills(analysis, readPixel, width, height)   reads solid / gradient / photo fills off the picture's pixels into the analysis
//   pictureTree(analysis, {aspect, manifest})        the tree: every box as fractions of its parent, registry components where named
// What the picture shows decides the look; a registry component only supplies the part (see layout-registry.mjs).
import { componentNode, leafComponents } from "./layout-registry.mjs";

// ---------- colour from pixels ----------
const N = 9;
const hexc = (c) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const inside = (px, py, b, pad = 0.8) => b.x - pad <= px && px <= b.x + b.w + pad && b.y - pad <= py && py <= b.y + b.h + pad;

function sample(read, W, H, b, holes, ring, round) {
  const pts = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (ring && i >= 2 && i <= N - 3 && j >= 2 && j <= N - 3) continue;
    const px = b.x + b.w * (0.06 + 0.88 * i / (N - 1)), py = b.y + b.h * (0.06 + 0.88 * j / (N - 1));
    if (holes.some((h) => inside(px, py, h))) continue;
    if (round && ((px - b.x - b.w / 2) / (b.w / 2)) ** 2 + ((py - b.y - b.h / 2) / (b.h / 2)) ** 2 > 0.95) continue; // pills and avatars: the corners show what is behind
    const x = Math.min(W - 1, Math.max(0, Math.floor(px / 100 * W))), y = Math.min(H - 1, Math.max(0, Math.floor(py / 100 * H)));
    const acc = [0, 0, 0]; let k = 0;
    for (const dx of [-2, 0, 2]) for (const dy of [-2, 0, 2]) { const c = read(Math.min(W - 1, Math.max(0, x + dx)), Math.min(H - 1, Math.max(0, y + dy))); acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]; k++; } // a 3x3 mean so thin text strokes do not decide
    pts.push([i / (N - 1), j / (N - 1), acc.map((v) => v / k)]);
  }
  return pts;
}
const median = (cols) => [0, 1, 2].map((k) => cols.map((c) => c[k]).sort((a, b) => a - b)[Math.floor(cols.length / 2)]);

function fit(pts) {
  let best = null;
  for (let ang = 0; ang < 360; ang += 45) {
    const r = ang * Math.PI / 180, dx = Math.sin(r), dy = -Math.cos(r); // css angle: 0 = to top, 90 = to right
    let ts = pts.map(([x, y]) => (x - 0.5) * dx + (y - 0.5) * dy);
    const lo = Math.min(...ts), hi = Math.max(...ts), span = hi - lo || 1;
    ts = ts.map((t) => (t - lo) / span);
    let res = 0; const ends = [];
    for (let k = 0; k < 3; k++) {
      const vs = pts.map((p) => p[2][k]), n = vs.length, mt = ts.reduce((a, b) => a + b, 0) / n, mv = vs.reduce((a, b) => a + b, 0) / n;
      const vr = ts.reduce((a, t) => a + (t - mt) ** 2, 0) || 1;
      const slope = ts.reduce((a, t, i) => a + (t - mt) * (vs[i] - mv), 0) / vr, icp = mv - slope * mt;
      res += ts.reduce((a, t, i) => a + (vs[i] - (icp + slope * t)) ** 2, 0) / n;
      ends.push([icp, icp + slope]);
    }
    res = Math.sqrt(res / 3);
    if (!best || res < best[0]) best = [res, ang, ends];
  }
  const [res, ang, ends] = best;
  const out = { res, ang, c0: ends.map((e) => e[0]), c1: ends.map((e) => e[1]) };
  // a gradient with three colours: along the best direction, the middle of the picture is far from the straight line between the ends
  const r = ang * Math.PI / 180, dx = Math.sin(r), dy = -Math.cos(r);
  let ts = pts.map(([x, y]) => (x - 0.5) * dx + (y - 0.5) * dy); const lo = Math.min(...ts), span = Math.max(...ts) - lo || 1; ts = ts.map((t) => (t - lo) / span);
  const band = (a, b) => pts.filter((_, i) => ts[i] >= a && ts[i] <= b).map((p) => p[2]);
  const [e0, em, e1] = [band(0, 0.12), band(0.42, 0.58), band(0.88, 1)];
  if (e0.length >= 3 && em.length >= 3 && e1.length >= 3) {
    const [m0, mm, m1] = [median(e0), median(em), median(e1)], straight = m0.map((v, k) => (v + m1[k]) / 2);
    if (dist(mm, straight) > 40) {
      const at = (t) => (t < 0.5 ? m0.map((v, k) => v + (mm[k] - v) * (t / 0.5)) : mm.map((v, k) => v + (m1[k] - v) * ((t - 0.5) / 0.5)));
      const res3 = Math.sqrt(pts.reduce((acc, p, i) => { const q = at(ts[i]); return acc + ((p[2][0] - q[0]) ** 2 + (p[2][1] - q[1]) ** 2 + (p[2][2] - q[2]) ** 2) / 3; }, 0) / pts.length);
      if (res3 < res * 0.75) return { res: res3, ang, c0: m0, c1: m1, via: mm };
    }
  }
  return out;
}

/** The picture of a part as a coarse grid of average colours (a stand-in for a photo): cols x rows cells, left to right, top to bottom.
 *  Cells under a child part are filled from the part's other cells. */
function gridOf(read, W, H, b, holes) {
  const cols = 8, rows = Math.max(3, Math.min(12, Math.round(cols * (b.h / 100 * H) / Math.max(1, b.w / 100 * W))));
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const acc = [0, 0, 0]; let k = 0;
    for (const fy of [0.2, 0.5, 0.8]) for (const fx of [0.2, 0.5, 0.8]) {
      const px = b.x + b.w * (c + fx) / cols, py = b.y + b.h * (r + fy) / rows;
      if (holes.some((h) => inside(px, py, h))) continue;
      const x = Math.min(W - 1, Math.max(0, Math.floor(px / 100 * W))), y = Math.min(H - 1, Math.max(0, Math.floor(py / 100 * H)));
      const v = read(x, y); acc[0] += v[0]; acc[1] += v[1]; acc[2] += v[2]; k++;
    }
    cells.push(k ? acc.map((v) => v / k) : null);
  }
  const known = cells.filter(Boolean);
  if (known.length < cells.length / 3) return null;
  const mean = [0, 1, 2].map((i) => known.reduce((a, c) => a + c[i], 0) / known.length);
  return { cols, rows, colors: cells.map((c) => hexc(c || mean)) };
}

function classify(read, W, H, b, holes, ring, round) {
  let pts = sample(read, W, H, b, holes, ring, round);
  if (pts.length < 4) pts = sample(read, W, H, b, [], ring, round); // everything is covered by children: look at all of it
  if (pts.length < 4) return null;
  const cols = pts.map((p) => p[2]), med = median(cols);
  if (cols.filter((c) => dist(c, med) < 26).length / cols.length >= 0.7) return { type: "solid", color: hexc(med) };
  const f = fit(pts);
  if (f.res < 34 && dist(f.c0, f.c1) > 45) return { type: "gradient", from: hexc(f.c0), to: hexc(f.c1), angle: f.ang, ...(f.via ? { via: hexc(f.via) } : {}) };
  const grid = gridOf(read, W, H, b, holes);
  return { type: "photo", color: hexc([0, 1, 2].map((k) => cols.reduce((a, c) => a + c[k], 0) / cols.length)), ...(grid ? { grid } : {}) };
}

const KIND_FILL = new Set(["button", "avatar", "badge", "card", "input", "select", "tabs", "message", "icon", "logo", "picture", "photo", "image", "chart", "screenshot", "mock", "illustration", "list item"]);
const PICTURE_KINDS = new Set(["picture", "photo", "image", "chart", "screenshot", "mock", "illustration", "avatar"]);
const kids = (n) => [...(n.items || []), ...(n.regions || [])].filter((c) => c.box).map((c) => c.box);

/** Adds `fill` to regions and items and `pageFill` to the analysis. `readPixel(x, y)` returns [r, g, b] for a pixel of the picture. */
export function pixelFills(a, readPixel, W, H) {
  const walk = (n, isItem) => {
    const kind = String(n.kind || "").toLowerCase();
    if (n.box && (!isItem || KIND_FILL.has(kind))) {
      const f = classify(readPixel, W, H, n.box, isItem ? [] : kids(n), !PICTURE_KINDS.has(kind), n.style?.radius === "pill" || kind === "avatar");
      if (f) n.fill = f;
    }
    for (const c of n.items || []) walk(c, true);
    for (const c of n.regions || []) walk(c, false);
  };
  for (const r of a.regions || []) walk(r, false);
  const edge = classify(readPixel, W, H, { x: 0, y: 0, w: 100, h: 100 }, (a.regions || []).filter((r) => r.box).map((r) => r.box), true);
  if (edge) a.pageFill = edge;
  return a;
}

// ---------- a model's boxes are estimates: make them usable ----------
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
function cleanBox(b) {
  if (!b || typeof b !== "object") return null;
  let [x, y, w, h] = [num(b.x), num(b.y), num(b.w), num(b.h)];
  if (x == null || y == null || w == null || h == null) return null;
  x = Math.min(100, Math.max(0, x)); y = Math.min(100, Math.max(0, y));
  w = Math.min(100 - x, w); h = Math.min(100 - y, h); // inside the picture
  return w >= 0.2 && h >= 0.2 ? { x, y, w, h } : null;
}
/** The look a picture's part has beyond fill, corners and thin shadow, as CSS for the engine's DOM: tilt, dashed outline, wide or glowing shadow, blur. */
function extraCss(st, style = {}) {
  const o = {};
  if (st.shadow === "diffuse") o.boxShadow = "0 24px 48px -12px rgba(0,0,0,.28)"; else if (st.shadow === "glow") o.boxShadow = `0 0 36px 6px ${hex(st.shadowColor) || "rgba(99,102,241,.45)"}`;
  if (style.border && /^(dashed|dotted)$/.test(st.borderStyle || "")) o.border = style.border.replace("solid", st.borderStyle);
  const tf = [Number.isFinite(st.rotate) && `rotate(${st.rotate}deg)`, Number.isFinite(st.skewX) && `skewX(${st.skewX}deg)`, Number.isFinite(st.skewY) && `skewY(${st.skewY}deg)`].filter(Boolean);
  if (tf.length) o.transform = tf.join(" ");
  const ol = outlineOf(st.outline);
  if (ol) { const pts = []; for (let i = 0; i < ol.length; i += 2) pts.push(`${ol[i]}% ${ol[i + 1]}%`); o.clipPath = `polygon(${pts.join(",")})`; }
  if (Number.isFinite(st.blur) && st.blur > 0) o.filter = `blur(${Math.min(40, st.blur)}px)`;
  if (Number.isFinite(st.backdropBlur) && st.backdropBlur > 0) o.backdropFilter = `blur(${Math.min(40, st.backdropBlur)}px)`;
  return o;
}

/** Boxes inside the picture, no box without a size, and a region's box grown to hold everything placed in it (a region the model drew too small). Returns a copy. */
export function tidyAnalysis(a) {
  const copy = JSON.parse(JSON.stringify(a || {}));
  const walk = (n, isItem) => {
    n.box = cleanBox(n.box) || undefined;
    if (isItem) return;
    const kids = [];
    for (const c of n.items || []) { walk(c, true); if (c.box) kids.push(c.box); }
    for (const c of n.regions || []) { walk(c, false); if (c.box) kids.push(c.box); }
    if (n.box && kids.length) {
      const x0 = Math.min(n.box.x, ...kids.map((k) => k.x)), y0 = Math.min(n.box.y, ...kids.map((k) => k.y));
      const x1 = Math.max(n.box.x + n.box.w, ...kids.map((k) => k.x + k.w)), y1 = Math.max(n.box.y + n.box.h, ...kids.map((k) => k.y + k.h));
      n.box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
  };
  for (const r of copy.regions || []) walk(r, false);
  return copy;
}

// ---------- tree ----------
const hex = (c) => (typeof c === "string" && /^#[0-9a-f]{3,8}$/i.test(c.trim()) ? c.trim() : null);
const lum = (h) => { const m = /^#([0-9a-f]{6})$/i.exec(h || ""); if (!m) return null; const v = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); if (x == null || y == null) return 21; const [hi, lo] = x > y ? [x, y] : [y, x]; return (hi + 0.05) / (lo + 0.05); };
const fillCss = (f) => (!f ? null : f.type === "gradient" ? `linear-gradient(${f.angle}deg, ${f.from}, ${f.via ? f.via + ", " : ""}${f.to})` : f.color);
const fillBase = (f) => (!f ? null : f.type === "gradient" ? f.from : f.color);
const RAD = { small: 4, medium: 8, large: 16, pill: 999 };
const MESHY = new Set(["picture", "photo", "image", "screenshot", "mock", "illustration", "avatar", "map", "video"]);
const PIC = new Set(["picture", "photo", "image", "logo", "chart", "illustration", "screenshot", "mock", "icon", "avatar", "map", "video", "table"]);
const TEXTY = new Set(["text", "heading", "link", "label"]);
const rel = (b, p) => ({ left: (b.x - p.x) / p.w, top: (b.y - p.y) / p.h, width: b.w / p.w, height: b.h / p.h });

export function pictureTree(a0, { aspect = 1, manifest = null, fontFamily = "system-ui, sans-serif", baseWidth = 1200 } = {}) {
  const a = tidyAnalysis(a0);
  let id = 0;
  const K = 1; // sizes are given as if the picture were baseWidth wide; the host scales its container to baseWidth
  void aspect; void baseWidth;
  function item(it, p, under) {
    const b = it.box; if (!b) return null;
    const st = it.style || {}, kind = String(it.kind || "text").toLowerCase();
    const style = { overflow: "hidden", display: "flex", alignItems: "center", fontFamily };
    // a photo average is only a guess: for a control that the model gave a colour, the model's colour wins; solid and gradient are measured
    const measured = it.fill && (it.fill.type !== "photo" || PIC.has(kind) || !hex(st.background));
    const f = measured ? fillCss(it.fill) : null;
    if (f && !TEXTY.has(kind)) style.background = f; else if (hex(st.background)) style.background = hex(st.background);
    if (RAD[st.radius]) style.borderRadius = RAD[st.radius] + "px";
    if (st.shadow === "soft") style.boxShadow = "0 2px 8px rgba(0,0,0,.12)"; else if (st.shadow === "strong") style.boxShadow = "0 8px 24px rgba(0,0,0,.25)";
    if (typeof st.border === "string" && st.border !== "none") style.border = "1px solid " + (st.border.match(/#[0-9a-f]{3,8}/i)?.[0] || "#ddd");
    Object.assign(style, extraCss(st, style));
    const behind = (style.background && !style.background.startsWith("linear") ? style.background : fillBase(measured && !TEXTY.has(kind) ? it.fill : null)) || under;
    const readable = (c) => (contrast(c, behind) < 3 ? ((lum(behind) ?? 1) > 0.4 ? "#111111" : "#ffffff") : c);
    if (hex(st.textColor)) style.color = readable(hex(st.textColor));
    else if (behind) style.color = (lum(behind) ?? 1) > 0.4 ? "#111111" : "#ffffff";
    if (st.fontSize) style.fontSize = st.fontSize * K + "px";
    if (st.fontWeight) style.fontWeight = st.fontWeight;
    if (/^(serif|mono)$/.test(st.fontFamily || "")) style.fontFamily = st.fontFamily === "serif" ? "Georgia, serif" : "ui-monospace, monospace";
    style.lineHeight = st.lineHeight === "tight" ? "1.1" : st.lineHeight === "relaxed" ? "1.6" : "1.3";
    if (st.letterSpacing === "tight") style.letterSpacing = "-0.03em";
    if (kind === "button" || kind === "tabs" || kind === "select" || kind === "badge") style.justifyContent = "center";
    if (st.textAlign === "center") style.justifyContent = "center"; else if (st.textAlign === "end") style.justifyContent = "flex-end";
    let text = it.text;
    const node = { id: "n" + id++, layout: rel(b, p), children: [] };
    let comp = manifest ? componentNode(it, manifest) : null;
    // a Card always draws its own border: the picture shows this panel without one, so a plain Box (with the picture's fill) is used
    if (comp?.name === "Card" && !(typeof st.border === "string" && st.border !== "none")) comp = null;
    if (comp) {
      if (kind === "avatar") style.borderRadius = "999px";
      if ((kind === "button" || kind === "tabs" || kind === "badge") && !style.border) style.border = "none"; // the picture shows no border: the registry's theme border must not appear
      node.component = comp; node.style = style; return node;
    }
    if (PIC.has(kind)) { style.background ||= "#e5e7eb"; if (kind === "avatar") style.borderRadius = "999px"; text = ""; }
    node.style = style; node.text = text || undefined;
    return node;
  }
  function region(r, p, under) {
    const b = r.box, noKids = !(r.items || []).length && !(r.regions || []).length;
    const me = b ? { id: "n" + id++, style: { background: fillCss(r.fill) || hex(r.style?.background) || (noKids ? "#e5e7eb" : "transparent"), borderRadius: (RAD[r.style?.radius] || 0) + "px", boxShadow: r.style?.shadow === "soft" ? "0 2px 8px rgba(0,0,0,.12)" : r.style?.shadow === "strong" ? "0 8px 24px rgba(0,0,0,.25)" : "none", ...(typeof r.style?.border === "string" && r.style.border !== "none" ? { border: "1px solid " + (r.style.border.match(/#[0-9a-f]{3,8}/i)?.[0] || "#ddd") } : {}) }, layout: rel(b, p), children: [] } : null;
    if (me) Object.assign(me.style, extraCss(r.style || {}, me.style));
    const q = b || p, host = me || { children: [] }, here = fillBase(r.fill) || hex(r.style?.background) || under;
    for (const it of r.items || []) { const x = item(it, q, here); if (x) host.children.push(x); }
    for (const s of r.regions || []) { const x = region(s, q, here); if (x) host.children.push(x); }
    return me || { id: "n" + id++, layout: rel(p, p), children: host.children };
  }
  const P = { x: 0, y: 0, w: 100, h: 100 };
  const pf = a.pageFill;
  const page = (pf && pf.type !== "gradient" && pf.color) || hex(a.page?.background) || null;
  const root = { id: "page", layout: { left: 0, top: 0, width: 1, height: 1 }, style: { background: fillCss(pf) || page || "#ffffff" }, children: [] };
  for (const r of a.regions || []) { const x = region(r, P, page || "#ffffff"); if (x) root.children.push(x); }
  return root;
}

// ---------- document ----------
// The same analysis as an AGUI document: nested Boxes placed by coordinates (x, y, w, h in percent of the parent frame) with the picture's
// look written as Box tokens, and the registry's components inside the Boxes where the analysis names them. A compiler checks it like any document.
const near = (list, v) => list.reduce((a, b) => (Math.abs(b[1] - v) < Math.abs(a[1] - v) ? b : a))[0];
const SIZES = [["xs", 12], ["sm", 14], ["md", 16], ["lg", 18], ["xl", 20], ["2xl", 24], ["3xl", 30], ["4xl", 36], ["5xl", 48], ["6xl", 60], ["7xl", 72]];
const WEIGHTS = [["light", 300], ["normal", 400], ["medium", 500], ["semibold", 600], ["bold", 700], ["extrabold", 800]];
/** An outline from the analysis: points as [[x, y], ...] or {x, y} objects or a flat list, percents of the part's own box. A flat list for the Box, or null when it is not 3 to 40 usable points. */
function outlineOf(v) {
  if (!Array.isArray(v)) return null;
  const flat = v.every((q) => Array.isArray(q)) ? v.flat() : v.every((q) => q && typeof q === "object" && !Array.isArray(q)) ? v.flatMap((q) => [q.x, q.y]) : v;
  if (flat.length < 6 || flat.length > 80 || flat.length % 2 || !flat.every((n) => Number.isFinite(n))) return null;
  return flat.map((n) => Math.round(Math.max(-20, Math.min(120, n)) * 100) / 100);
}
const SHAPES = new Set(["vcutTop", "vcutBottom", "waveTop", "waveBottom", "slantTop", "slantBottom", "archTop"]);
const RADII = { small: "sm", medium: "md", large: "xl", pill: "full" };
const pct = (v) => Math.round(v * 100) / 100;

export function pictureDocument(a0, { aspect = 1.5, manifest = null } = {}) {
  const a = tidyAnalysis(a0);
  let key = 0;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const place = (b, p) => ({ x: pct(clamp((b.x - p.x) / p.w * 100, -100, 200)), y: pct(clamp((b.y - p.y) / p.h * 100, -100, 200)), w: pct(clamp(b.w / p.w * 100, 0.1, 100)), h: pct(clamp(b.h / p.h * 100, 0.1, 100)) });
  const fillProps = (f, st, kind, own) => {
    const out = {};
    const measured = f && (f.type !== "photo" || PIC.has(kind) || !hex(st.background));
    if (measured && !(own && TEXTY.has(kind))) {
      if (f.type === "gradient") Object.assign(out, { gradientFrom: f.from, gradientTo: f.to, gradientAngle: f.angle, ...(f.via ? { gradientVia: f.via } : {}) });
      else if (f.type === "photo" && f.grid && (MESHY.has(kind) || kind === "region")) { out.photoColors = f.grid.colors; out.photoCols = f.grid.cols; out.background = f.color; }
      else out.background = f.color;
    } else if (hex(st.background)) out.background = hex(st.background).toLowerCase();
    // a striped, dotted or gridded band the model saw: a pattern over the fill
    if (/^(hatch|dots|grid|streaks|stripes|lines)$/.test(st.pattern || "")) { out.pattern = st.pattern; if (hex(st.patternColor)) out.patternColor = hex(st.patternColor).toLowerCase(); }
    return out;
  };
  // Text scales with the frame: the analysis gives sizes as if the picture were 1200 wide, so a size is fontSize/12 percent of the picture width;
  // inside a nested frame the same text is a bigger percent of that frame (fw = the frame's width as a fraction of the picture's).
  const look = (st, kind, fw = 1) => {
    const o = {};
    if (RADII[st.radius]) o.radius = RADII[st.radius];
    if (st.shadow === "soft") o.shadow = "md"; else if (st.shadow === "strong") o.shadow = "lg"; else if (st.shadow === "diffuse") o.shadow = "soft";
    else if (st.shadow === "glow") { o.shadow = "glow"; if (hex(st.shadowColor)) o.shadowColor = hex(st.shadowColor).toLowerCase(); }
    if (typeof st.border === "string" && st.border !== "none") { o.border = "thin"; const c = st.border.match(/#[0-9a-f]{3,8}/i)?.[0]; if (c) o.borderColor = c.toLowerCase(); if (/^(dashed|dotted)$/.test(st.borderStyle || "")) o.borderStyle = st.borderStyle; }
    // a tilted or slanted box, unequal corners, a cut edge, a blur: only what the picture shows, as numbers and names the language checks
    const deg = (v, lim) => (Number.isFinite(v) ? Math.max(-lim, Math.min(lim, Math.round(v * 10) / 10)) : null);
    if (deg(st.rotate, 180) !== null && st.rotate !== 0) o.rotate = deg(st.rotate, 180);
    if (deg(st.skewX, 60) !== null && st.skewX !== 0) o.skewX = deg(st.skewX, 60);
    if (deg(st.skewY, 60) !== null && st.skewY !== 0) o.skewY = deg(st.skewY, 60);
    if (st.corners && typeof st.corners === "object") {
      const cr = { none: "none", ...RADII };
      for (const [k, prop] of [["tl", "radiusTopLeft"], ["tr", "radiusTopRight"], ["br", "radiusBottomRight"], ["bl", "radiusBottomLeft"]]) if (cr[st.corners[k]]) o[prop] = cr[st.corners[k]];
    }
    const ol = outlineOf(st.outline);
    if (ol) { o.outline = ol; if (Number.isFinite(st.outlineRound) && st.outlineRound > 0) o.outlineRound = Math.min(30, st.outlineRound); }
    else if (SHAPES.has(st.shape)) { o.shape = st.shape; if (Number.isFinite(st.shapeDepth)) o.shapeDepth = Math.max(1, Math.min(60, st.shapeDepth)); }
    if (Number.isFinite(st.blur) && st.blur > 0) o.blur = Math.min(40, st.blur);
    if (Number.isFinite(st.backdropBlur) && st.backdropBlur > 0) o.backdropBlur = Math.min(40, st.backdropBlur);
    if (st.fontSize) o.textScale = Math.min(30, Math.max(0.2, Math.round((st.fontSize / 12 / Math.max(fw, 0.05)) * 100) / 100));
    if (st.fontWeight) o.weight = near(WEIGHTS, st.fontWeight);
    if (/^(serif|mono)$/.test(st.fontFamily || "")) o.font = st.fontFamily;
    if (st.lineHeight) o.lineHeight = st.lineHeight === "relaxed" ? "relaxed" : st.lineHeight === "tight" ? "tight" : "normal";
    if (st.letterSpacing) o.letterSpacing = st.letterSpacing === "tight" ? "tight" : st.letterSpacing === "wide" ? "wide" : "normal";
    void kind;
    return o;
  };
  const placeholderOf = (kind) => ({ avatar: "avatar", logo: "logo", chart: "chart", screenshot: "screen", mock: "screen" }[kind] || "photo");

  function item(it, p, under, fw) {
    const b = it.box; if (!b) return null;
    let st = it.style || {}, kind = String(it.kind || "text").toLowerCase();
    // an icon the model names by a character (an arrow, a star, an asterisk): the character is drawn as text, sized to its box
    const glyph = kind === "icon" && [it.glyph, st.glyph, it.text].find((g) => typeof g === "string" && [...g.trim()].length > 0 && [...g.trim()].length <= 2);
    if (glyph) { it = { ...it, text: glyph.trim() }; kind = "text"; st = { ...st, fontSize: st.fontSize || Math.max(8, Math.round(((b.h / 100) * (1200 / aspect)) * 0.62)), fontWeight: st.fontWeight || 600 }; }
    const props = { ...place(b, p), ...look(st, kind, fw) };
    const f = fillProps(it.fill, st, kind, true);
    Object.assign(props, f);
    const behind = props.background && /^#/.test(props.background) ? props.background : (it.fill && it.fill.type !== "gradient" ? it.fill.color : null) || under;
    const tc = hex(st.textColor) ? hex(st.textColor) : null;
    const want = tc ? (contrast(tc, behind) < 3 ? ((lum(behind) ?? 1) > 0.4 ? "#111111" : "#ffffff") : tc) : behind ? ((lum(behind) ?? 1) > 0.4 ? "#111111" : "#ffffff") : null;
    if (want) props.color = want.toLowerCase();
    const centred = st.textAlign === "center" || kind === "button" || kind === "tabs" || kind === "select" || kind === "badge";
    props.justify = "center";
    props.align = centred ? "center" : st.textAlign === "end" ? "end" : "start";
    if (st.textAlign) props.textAlign = st.textAlign;
    // a label that is one line in the picture stays one line here (fonts differ a little, a wrap would break the part)
    const boxPx = (b.h / 100) * (1200 / aspect), oneLine = st.fontSize && boxPx < st.fontSize * 1.3 * 1.8;
    if (/^(button|link|badge|tabs|select|input|label|chip|tag|breadcrumb|metric)$/.test(kind) || (it.text && !/\n/.test(it.text) && String(it.text).length < 40 && oneLine && st.fontSize <= 24 && !/^heading$/.test(kind))) props.nowrap = true;
    const node = { kind: "component", name: "Box", key: "i" + key++, props };
    let comp = manifest ? componentNode(it, manifest) : null;
    if (comp?.name === "Card" && !(typeof st.border === "string" && st.border !== "none")) comp = null; // see above
    // A Badge draws its own small pill: a sticker the picture shows as a big circle, a tilted square or a coloured chip would lose its shape, size and colour.
    // Such a part stays a Box (with the picture's fill, corners and tilt) holding the words.
    // Heading, Text and Label draw their own font size, weight and leading: the picture's size (a 64 px headline, a light 12 px caption) cannot be put on them
    // from a document, so words with a measured size stay plain text in the Box, which carries the picture's size, weight and font.
    if (comp && ["Heading", "Text", "Label"].includes(comp.name) && st.fontSize && it.text) comp = null;
    // a face or a product shot: the Avatar component only knows initials, the Box carries the picture's colours
    if (comp?.name === "Avatar" && it.fill?.type === "photo" && it.fill.grid) comp = null;
    if (comp?.name === "Badge" && (Number.isFinite(st.rotate) || hex(st.background) || (it.fill && it.fill.type === "solid") || (b.h * 0.75 > 5 && b.w / Math.max(b.h, 0.1) < 3))) comp = null;
    if (comp) {
      // The registry's component draws its own box, so the picture's fill, corners and border cannot be put on it from a document:
      // the closest variant is chosen instead, and the Box only places it. Heading and Text have no box of their own and keep the picture's type.
      const own = !["Heading", "Text", "Label"].includes(comp.name);
      const def = leafComponents(manifest)[comp.name];
      if (own) {
        const fillHex = /^#[0-9a-f]{6}$/i.test(props.background || props.gradientFrom || "") ? (props.background || props.gradientFrom) : null, L = fillHex ? lum(fillHex) : null;
        const onText = props.color;
        for (const k of ["background", "gradientFrom", "gradientTo", "gradientVia", "gradientAngle", "pattern", "patternColor", "radius", "border", "borderColor", "shadow", "textSize", "textScale", "weight", "font", "lineHeight", "letterSpacing", "color"]) delete props[k]; // a Box colour is inherited by the control and would turn white-on-dark into dark-on-dark
        const variants = def?.props?.variant?.enum;
        const hooks = manifest?.hooks;
        if (fillHex && hooks?.accent && variants?.includes("primary")) {
          // the picture's colours win: the registry's primary variant, recoloured through the registry's own hooks, keeps the component's behaviour
          comp.props.variant = "primary";
          props.accent = fillHex.toLowerCase();
          if (onText) props.onAccent = onText;
        } else if (variants && !comp.props.variant) {
          // no hooks: the closest variant (the picture's colour cannot be copied onto this component)
          const want = fillHex ? (L < 0.35 ? "primary" : L > 0.9 ? "secondary" : "default") : "ghost";
          if (variants.includes(want)) comp.props.variant = want;
        }
      }
      if (comp.name === "Heading" && st.fontSize && def?.props?.level && !comp.props.level) { const want = st.fontSize >= 40 ? 1 : st.fontSize >= 24 ? 2 : 3, allowed = def.props.level.enum; comp.props.level = allowed ? allowed.reduce((x, y) => (Math.abs(y - want) < Math.abs(x - want) ? y : x)) : want; }
      node.children = [{ kind: "component", name: comp.name, ...(Object.keys(comp.props).length ? { props: comp.props } : {}) }];
    } else if (PIC.has(kind)) {
      props.placeholder = placeholderOf(kind);
    } else if (it.text) {
      // gradient letters: the Box that holds the text carries no fill, so the gradient sits in a Box of its own inside the filled one
      const tg = st.textGradient, a = hex(tg?.from), z = hex(tg?.to);
      if (a && z) node.children = [{ kind: "component", name: "Box", props: { textGradientFrom: a.toLowerCase(), textGradientTo: z.toLowerCase(), ...(Number.isFinite(tg.angle) ? { textGradientAngle: Math.max(0, Math.min(360, tg.angle)) } : {}) }, children: [{ kind: "text", value: String(it.text) }] }];
      else node.children = [{ kind: "text", value: String(it.text) }];
    }
    return node;
  }
  function region(r, p, under, fw = 1) {
    const b = r.box || p, st = r.style || {};
    const kids = [];
    const here = fillBase(r.fill) || hex(st.background) || under;
    const q = b, inner = r.box ? fw * (b.w / p.w) : fw; // a region with no box of its own makes no frame
    for (const it of r.items || []) { const x = item(it, q, here, inner); if (x) kids.push(x); }
    for (const s of r.regions || []) { const x = region(s, q, here, inner); if (Array.isArray(x)) kids.push(...x); else if (x) kids.push(x); }
    if (!r.box) return kids;
    const props = { ...place(b, p), positioned: true, ...look(st, "region") };
    Object.assign(props, fillProps(r.fill, st, "region", false));
    delete props.textSize; delete props.textScale; delete props.weight; delete props.font; delete props.lineHeight; delete props.letterSpacing;
    if (!kids.length) props.placeholder = "photo";
    return { kind: "component", name: "Box", key: "r" + key++, props, ...(kids.length ? { children: kids } : {}) };
  }
  const P = { x: 0, y: 0, w: 100, h: 100 };
  const pf = a.pageFill;
  const page = (pf && pf.type !== "gradient" && pf.color) || hex(a.page?.background) || "#ffffff";
  const rootProps = { positioned: true, width: "full", ratio: Math.round(aspect * 1000) / 1000, ...(pf?.type === "gradient" ? { gradientFrom: pf.from, gradientTo: pf.to, gradientAngle: pf.angle, ...(pf.via ? { gradientVia: pf.via } : {}) } : { background: page.toLowerCase() }), ...(pf?.type === "photo" && pf.grid ? { photoColors: pf.grid.colors, photoCols: pf.grid.cols } : {}) };
  const kids = [];
  for (const r of a.regions || []) { const x = region(r, P, page); if (Array.isArray(x)) kids.push(...x); else if (x) kids.push(x); }
  return { specVersion: "1", root: { kind: "component", name: "Box", key: "page", props: rootProps, children: kids } };
}
