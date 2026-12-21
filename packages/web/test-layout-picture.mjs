// Picture analysis -> fills from pixels -> engine tree and AGUI document. No browser, no model: a synthetic picture and analysis.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { pixelFills, pictureTree, pictureDocument } from "./layout-picture.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const manifest = JSON.parse(fs.readFileSync(path.join(root, "vendor/solidui/manifest.json"), "utf8"));

// a 200 x 100 picture: white page, left card solid #1d4ed8, right card a left-to-right gradient #ff0000 -> #0000ff, a noisy photo strip at the bottom
const W = 200, H = 100;
const pixel = (x, y) => {
  if (y >= 80) return [(x * 37 + y * 11) % 256, (x * 53 + y * 7) % 256, (x * 29 + y * 91) % 256];
  if (x >= 20 && x < 90 && y >= 10 && y < 70) return [0x1d, 0x4e, 0xd8];
  if (x >= 110 && x < 180 && y >= 10 && y < 70) { const t = (x - 110) / 70; return [255 * (1 - t), 0, 255 * t]; }
  return [255, 255, 255];
};
const analysis = () => ({ regions: [
  { id: "left", box: { x: 10, y: 10, w: 35, h: 60 }, style: { radius: "medium" }, items: [
    { kind: "heading", text: "Title", box: { x: 12, y: 14, w: 20, h: 8 }, style: { textColor: "#ffffff", fontSize: 30, fontWeight: 700 }, component: { name: "Heading", props: { text: "Title" } } },
    { kind: "button", text: "Go", box: { x: 12, y: 50, w: 12, h: 8 }, style: { background: "#ffffff", textColor: "#1d4ed8", radius: "pill" }, component: { name: "Button", props: { label: "Go", variant: "nonsense" } } },
  ] },
  { id: "right", box: { x: 55, y: 10, w: 35, h: 60 }, items: [{ kind: "select", text: "Pick", box: { x: 57, y: 14, w: 20, h: 8 }, component: { name: "Select", props: { options: ["a", "b"] } } }] },
  { id: "strip", box: { x: 0, y: 80, w: 100, h: 20 }, items: [] },
] });

const a = pixelFills(analysis(), (x, y) => pixel(x, y), W, H);
ok(a.regions[0].fill.type === "solid" && a.regions[0].fill.color === "#1d4ed8", `solid card read as ${JSON.stringify(a.regions[0].fill)}`);
ok(a.regions[1].fill.type === "gradient" && a.regions[1].fill.angle === 90 && a.regions[1].fill.from.startsWith("#f") && a.regions[1].fill.to.endsWith("ee"), `gradient card read as ${JSON.stringify(a.regions[1].fill)}`);
ok(a.regions[2].fill.type === "photo", `noisy strip read as ${a.regions[2].fill.type}`);
ok(a.pageFill && a.pageFill.type === "solid" && a.pageFill.color === "#ffffff", `page colour from the edges: ${JSON.stringify(a.pageFill)}`);

const tree = pictureTree(a, { manifest });
const left = tree.children.find((n) => n.style.background === "#1d4ed8");
ok(left && Math.abs(left.layout.left - 0.1) < 1e-9 && Math.abs(left.layout.width - 0.35) < 1e-9, "engine tree: the card is placed in fractions of the page");
const btn = left.children[1];
ok(btn.component?.name === "Button" && Math.abs(btn.layout.left - (12 - 10) / 35) < 1e-9, "engine tree: the button is a registry component placed in fractions of its card");
ok(btn.component.props.variant === undefined, "engine tree: a prop value the manifest does not allow is dropped");

const doc = pictureDocument(a, { manifest, aspect: W / H });
const dleft = doc.root.children.find((n) => n.props.background === "#1d4ed8");
ok(doc.root.props.positioned === true && doc.root.props.ratio === 2 && dleft.props.x === 10 && dleft.props.w === 35, "document: a positioned frame with the picture's shape, cards placed in percent");
ok(dleft.children[0].children[0].name === "Heading" && dleft.children[0].children[0].props.level === 2, "document: the heading component sits in a placed Box, its level from the font size");
ok(doc.root.children[1].props.gradientFrom && doc.root.children[1].props.gradientAngle === 90, "document: the gradient is Box gradient props");
const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "agui-picture-")), "doc.json");
fs.writeFileSync(f, JSON.stringify(doc));
const b = spawnSync(path.join(root, "target/release/agui"), ["build", f, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", f + ".art"], { encoding: "utf8" });
ok(b.status === 0, "the compiler accepts the document with the solidUI registry" + (b.status ? ": " + b.stdout + b.stderr : ""));
// a model's boxes are estimates: an item outside its region, a region with no size, boxes off the picture must not produce an invalid document
const bad = { regions: [
  { id: "a", box: { x: 10, y: 10, w: 0, h: 0 }, items: [{ kind: "text", text: "outside", box: { x: 50, y: 60, w: 30, h: 5 } }] },
  { id: "b", box: { x: 90, y: 90, w: 40, h: 40 }, items: [{ kind: "button", text: "off", box: { x: 95, y: 95, w: 50, h: 50 }, component: { name: "Button", props: { label: "off" } } }, { kind: "text", text: "nobox" }] },
  { id: "nobox", items: [{ kind: "text", text: "in a region with no box", box: { x: 10, y: 10, w: 20, h: 5 } }], regions: [{ id: "inner", items: [{ kind: "text", text: "nested, no box", box: { x: 10, y: 20, w: 20, h: 5 } }] }] },
  { id: "c", box: { x: 20, y: 20, w: 0.01, h: 0.01 }, items: [{ kind: "text", text: "tiny parent", box: { x: 20, y: 20, w: 10, h: 3 } }] },
] };
const bf = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "agui-picture-bad-")), "doc.json");
fs.writeFileSync(bf, JSON.stringify(pictureDocument(bad, { manifest, aspect: 1.5 })));
const bb = spawnSync(path.join(root, "target/release/agui"), ["build", bf, "--registry", path.join(root, "vendor/solidui/manifest.json"), "--offline", "-o", bf + ".art"], { encoding: "utf8" });
ok(bb.status === 0, "boxes that are off the picture, too small or outside their region still give a valid document" + (bb.status ? ": " + bb.stdout.slice(0, 600) : ""));
// a registry control draws its own box and its own text colour. A Box colour around it is inherited and can turn white-on-dark into dark-on-dark,
// so the Box carries no colour; the picture's colours reach the control through the registry's hooks (accent, onAccent) instead.
{
  const dark = pixelFills({ regions: [{ id: "r", box: { x: 0, y: 0, w: 100, h: 100 }, items: [{ kind: "button", text: "Continue", box: { x: 10, y: 10, w: 30, h: 10 }, style: { background: "#2f4a3c", textColor: "#ffffff" }, component: { name: "Button", props: { label: "Continue" } } }] }] }, (x, y) => [47, 74, 60, 255], W, H);
  const boxesOf = (d) => { const out = []; (function walk(n) { if (n?.children?.some((c) => c.name === "Button")) out.push(n); for (const c of n?.children || []) walk(c); })(d.root); return out; };
  const hooked = { ...manifest, hooks: { accent: { "--color-primary-600": "{c}" }, onAccent: { "--color-on-primary": "{c}" } } };
  const withHooks = boxesOf(pictureDocument(dark, { manifest: hooked, aspect: 1.5 }));
  ok(withHooks.length === 1 && withHooks[0].props.color === undefined && withHooks[0].props.background === undefined, "no Box colour or fill around a Button: " + JSON.stringify(withHooks[0]?.props));
  ok(withHooks[0].props.accent !== undefined && withHooks[0].props.onAccent === "#ffffff", "with registry hooks the picture's colours go through accent and onAccent: " + JSON.stringify(withHooks[0]?.props));
  ok(withHooks[0].children[0].props.variant === "primary", "the recoloured Button is the primary variant");
  const without = boxesOf(pictureDocument(dark, { manifest: { ...manifest, hooks: undefined }, aspect: 1.5 }));
  ok(without[0].props.accent === undefined && without[0].props.color === undefined, "a registry without hooks gets no accent, and still no Box colour");
}

// border and shadow only when the picture shows them. A Card always draws its own border, so a panel the picture shows flat is a Box.
{
  const mk = (style) => pixelFills({ regions: [{ id: "r", box: { x: 0, y: 0, w: 100, h: 100 }, items: [{ kind: "card", text: "Plan", box: { x: 10, y: 10, w: 40, h: 30 }, style, component: { name: "Card", props: { title: "Plan" } } }] }] }, (x, y) => [240, 240, 240, 255], W, H);
  const names = (d) => { const out = []; (function walk(n) { if (n?.name) out.push(n.name); for (const c of n?.children || []) walk(c); })(d.root); return out; };
  const flat = pictureDocument(mk({ background: "#f0f0f0" }), { manifest, aspect: 1.5 });
  ok(!names(flat).includes("Card") && !JSON.stringify(flat).includes('"border"') && !JSON.stringify(flat).includes('"shadow"'), "a flat panel in the picture: no Card, no border, no shadow in the document");
  const edged = pictureDocument(mk({ background: "#f0f0f0", border: "1px solid #cccccc" }), { manifest, aspect: 1.5 });
  ok(names(edged).includes("Card"), "a panel with a visible border may be a Card");
  const shadowed = JSON.stringify(pictureDocument(mk({ background: "#f0f0f0", shadow: "soft" }), { manifest, aspect: 1.5 }));
  ok(/"shadow":"md"/.test(shadowed), "a visible shadow is kept");
}

// three-colour gradient and a serif headline: read from pixels and from the analysis, and the document compiles
{
  const tri = (x, y) => { const t = x / 200; const stops = t < 0.5 ? [[17, 17, 17], [236, 72, 153], t / 0.5] : [[236, 72, 153], [245, 158, 11], (t - 0.5) / 0.5]; return stops[0].map((v, k) => v + (stops[1][k] - v) * stops[2]); };
  const a3 = pixelFills({ regions: [{ id: "bg", box: { x: 0, y: 0, w: 100, h: 100 }, items: [{ kind: "heading", text: "Plan your day", box: { x: 10, y: 40, w: 50, h: 10 }, style: { fontSize: 64, fontWeight: 700, fontFamily: "serif", textColor: "#ffffff" }, component: { name: "Heading", props: { text: "Plan your day" } } }] }] }, tri, 200, 100);
  const fl = a3.regions[0].fill;
  ok(fl.type === "gradient" && fl.via && fl.angle === 90 && fl.via.startsWith("#e") , `three colours read from pixels: ${JSON.stringify(fl)}`);
  const d3 = pictureDocument(a3, { manifest, aspect: 2 });
  const bg = d3.root.children[0];
  ok(bg.props.gradientVia === fl.via && bg.props.gradientFrom === fl.from, "document: gradientVia carried to the Box");
  const text = JSON.stringify(d3);
  ok(/"font":"serif"/.test(text), "document: a serif headline gets font serif");
  const f3 = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "agui-picture-")), "doc.json");
  fs.writeFileSync(f3, JSON.stringify(d3));
  const r3 = spawnSync(path.join(root, "target/release/agui"), ["check", f3, "--registry", path.join(root, "vendor/solidui/manifest.json")], { encoding: "utf8" });
  ok(r3.status === 0, "document with via and font compiles: " + (r3.stdout + r3.stderr).slice(0, 200));
}

// a hatched side band from the analysis becomes Box pattern props
{
  const ah = pixelFills({ regions: [{ id: "band", box: { x: 0, y: 0, w: 20, h: 100 }, style: { background: "#f3efe6", pattern: "hatch", patternColor: "#C9C2B0" }, items: [] }, { id: "odd", box: { x: 30, y: 0, w: 20, h: 100 }, style: { pattern: "zigzag" }, items: [] }] }, () => [243, 239, 230], 200, 100);
  const dh = pictureDocument(ah, { manifest, aspect: 2 });
  const band = dh.root.children[0].props;
  ok(band.pattern === "hatch" && band.patternColor === "#c9c2b0", `document: a hatch band keeps pattern and colour (${JSON.stringify(band)})`);
  ok(dh.root.children[1].props.pattern === undefined, "document: an unknown pattern is dropped");
}

console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
