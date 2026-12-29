// AGUI docs site: a file for each page, opened in place, live examples (real compiler + real runtime, both wasm), playground. No framework.
import initCompiler, { check } from "./vendor/web/compiler-esm/agui_compiler_wasm.js";
import { highlight } from "./hl.js";
/**
 * Plain JS with JSDoc types: `tsc -p site` checks it (verify-all runs that). The SDK imports are typed in site/types/vendor/web.
 * @typedef {import("./ai-llm.js").Report} Report  what the compiler says (check() as JSON)
 * @typedef {import("./ai-llm.js").Step} Step
 * @typedef {{ el: HTMLIFrameElement, run: (artifact: object) => void, theme: () => void }} Frame  a preview iframe
 * @typedef {{ go: (src: string) => Promise<void>, edit: (src: string) => void, start: () => Promise<void> }} Engine
 * @typedef {{ el: HTMLElement, get: () => string, set: (v: string) => void }} Editor
 * @typedef {any} JsonNode  a node of a parsed AGUI document, read field by field
 * @typedef {{ kind: "image", name: string, mime: string, data: string, url: string }} ImageShot  data is base64, url a thumbnail
 * @typedef {{ kind: "pdf", name: string, mime: string, data: string, url?: undefined }} PdfShot
 * @typedef {{ kind: "text", name: string, text: string, url?: undefined }} TextShot
 * @typedef {ImageShot | PdfShot | TextShot} Shot  an attachment of the AI playground
 */
import { generateByPlacement, withCore, IMAGE_TYPES, LEVELS, MAX_IMAGES, MAX_PDF, MAX_TEXT, PDF_TYPE, PROVIDERS, TEXT_EXT, canReadImages, canReadPdf, expandRegistry, generate, listOpenAIModels, hasEffort, makeAsk, pickComponents, systemPrompt } from "./ai-llm.js";

const SITE = window.SITE; // { lives, samples, mocks }, of the pages opened so far: see site/types/globals.d.ts
/** The page's own element (route() checks the one that may be missing). @param {string} s @param {ParentNode} [r] */
const $ = (s, r = document) => /** @type {HTMLElement} */ (r.querySelector(s));
/** @param {string} s @param {ParentNode} [r] */
const $$ = (s, r = document) => /** @type {HTMLElement[]} */ ([...r.querySelectorAll(s)]);
/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag @param {string} [cls] @param {string | null} [text]
 * @returns {HTMLElementTagNameMap[K]}
 */
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const ICON_COPY = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';

// ---- compiler ----
/** @type {Promise<unknown> | undefined} */
let compilerReady;
/** @type {Record<string, string>} each registry's manifest, as text */
const manifests = {};
/** @type {string | undefined} */
let coreJson;
const coreText = async () => (coreJson ??= await (await fetch("/core.json")).text());
/** @type {Record<string, string>} */
const MANIFEST_FILE = { solidui: "/manifest.json", native: "/manifest-native.json" };
/** @param {string} doc @param {string} [reg] @returns {Promise<Report>} */
async function compile(doc, reg = "solidui") {
  compilerReady ??= initCompiler();
  await compilerReady;
  manifests[reg] ??= await (await fetch(MANIFEST_FILE[reg])).text();
  return JSON.parse(check(doc, manifests[reg], true));
}
const ALL_MOCKS = Object.assign({}, ...Object.values(SITE.mocks));

// ---- preview frame (real solidUI components, or the native plain-DOM ones: see preview.html) ----
const themeNow = () => document.documentElement.dataset.theme || "dark";
const frames = new Set();
/**
 * @param {Record<string, unknown>} table the mock API answers @param {boolean | undefined} tall @param {string} reg @param {boolean} [stage]
 * @returns {Frame}
 */
function makeFrame(table, tall, reg, stage) {
  const f = el("iframe", "pvframe" + (tall ? " tall" : "")); f.src = "/preview.html?kit=" + reg + (stage ? "&stage=1" : ""); f.title = "Preview"; f.setAttribute("loading", "lazy");
  let ready = false;
  /** @type {object | undefined} */
  let pending;
  const post = (/** @type {object} */ m) => f.contentWindow?.postMessage(m, "*");
  /** @type {Frame} */
  const api = {
    el: f,
    run(artifact) {
      pending = artifact;
      const j = JSON.stringify(artifact); f.style.minHeight = /"(Select|DatePicker|Tooltip|MultiSelect|TimePicker)"/.test(j) ? "340px" : /"Modal"/.test(j) ? "270px" : "";
      if (ready) { post({ type: "run", artifact, mocks: table, theme: themeNow() }); pending = undefined; }
    },
    theme() { if (ready) post({ type: "theme", theme: themeNow() }); },
  };
  addEventListener("message", (e) => {
    if (e.source !== f.contentWindow) return;
    if (e.data?.type === "ready") { ready = true; if (pending) api.run(pending); }
    if (e.data?.type === "height") f.style.height = Math.max(stage ? 244 : tall ? 240 : 56, e.data.h) + "px";
  });
  frames.add(api);
  return api;
}

// ---- pieces ----
function legend() {
  const box = el("div", "hlegend");
  [["--j-struct", "kind / name"], ["--j-block", "props, children, state, on"], ["--j-logic", "bind, fn, action"], ["--j-comp", "component"], ["--j-ref", "state.x / event.x"], ["--j-fn", "function"], ["--j-act", "action"], ["--j-num", "number"], ["--j-bool", "true / false"], ["--j-str", "text"]].forEach(([v, t]) => { const s = el("span"), d = el("i"); d.style.background = `var(${v})`; s.append(d, t); box.append(s); });
  return box;
}
/** @param {string} value @param {(text: string) => void} onInput @returns {Editor} */
function editor(value, onInput) {
  const wrap = el("div", "ed"), pre = el("pre"), ta = el("textarea");
  ta.spellcheck = false; ta.setAttribute("aria-label", "AGUI JSON"); ta.value = value;
  const paint = () => { pre.innerHTML = highlight(ta.value) + "\n"; };
  paint(); wrap.append(pre, ta);
  ta.addEventListener("input", () => { paint(); onInput(ta.value); });
  ta.addEventListener("keydown", (e) => { if (e.key === "Tab") { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("  ", s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); } });
  return { el: wrap, get: () => ta.value, set(v) { ta.value = v; paint(); } };
}
/** @param {HTMLElement} btn @param {string} text @param {string} [label] */
async function copyText(btn, text, label = "Copy") {
  try { await navigator.clipboard.writeText(text); btn.innerHTML = "Copied"; } catch { btn.textContent = "Copy failed"; }
  setTimeout(() => { btn.innerHTML = `${ICON_COPY} ${label}`; }, 1400);
}
const copyBtn = (label = "Copy") => { const b = el("button", "cbtn"); b.type = "button"; b.innerHTML = `${ICON_COPY} ${label}`; return b; };
/** @param {Report} r @param {HTMLElement} into */
function renderReport(r, into) {
  into.replaceChildren();
  if (r.error) { into.append(el("div", "diag", r.error)); return; }
  for (const d of r.diagnostics) {
    const b = el("div", "diag"); const c = el("div"); c.append(el("span", "c", d.code + " "), document.createTextNode(d.message)); b.append(c, el("div", "p", d.pointer || "(document)"));
    const h = d.hint ?? {}; if (h.didYouMean) b.append(el("div", "", "Did you mean " + h.didYouMean + "?"));
    into.append(b);
  }
}
const verdictText = (/** @type {Report} */ r) => (r.error ? "Error" : r.ok ? "Valid" : `${r.errors} error(s)`) + (r.warnings ? `, ${r.warnings} warning(s)` : "");

// compile-on-edit engine shared by both layouts
/** @param {{ code: string, reg: string, onReport: (r: Report, src: string) => void }} o @returns {Engine} */
function engine({ code, reg, onReport }) {
  let run = 0;
  /** @type {number | undefined} */
  let timer;
  async function go(/** @type {string} */ src) {
    const mine = ++run;
    /** @type {Report} */
    let r;
    try { r = await compile(src, reg); } catch (e) { r = { error: "The compiler could not load: " + /** @type {Error} */ (e).message, diagnostics: [] }; }
    if (mine === run) onReport(r, src);
  }
  return { go, edit(src) { clearTimeout(timer); timer = setTimeout(() => go(src), 220); }, start: () => go(code) };
}

// ---- component page: JSON | Catalog | Preview Catalog ----
/** @param {HTMLElement} host @param {SiteLive} o */
function buildComponent(host, { code, title, reg }) {
  host.innerHTML = "";
  const table = ALL_MOCKS;
  const frame = makeFrame(table, false, reg, true);
  const verdictP = el("span", "verdict"), verdictC = el("span", "verdict");
  const tabs = el("div", "tabs"); const names = ["JSON", "Catalog", "Preview Catalog"];
  const buttons = names.map((n) => { const b = el("button", "", n); b.type = "button"; tabs.append(b); return b; });
  const hint = el("span", "hint"); hint.innerHTML = `<a href="/playground">Open playground →</a> &nbsp; &lt;${title} /&gt;`;
  const bar = el("div", "tabbar"); bar.append(tabs, hint);

  // JSON: editable AGUI JSON, diagnostics, compiled artifact
  const codePanel = el("div", "panel tabpane");
  const ch = el("div"); ch.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:8px 12px 8px 16px;border-bottom:1px solid var(--color-border-subtle)";
  const fn = el("span", "mono", `${title}.json`); fn.style.cssText = "font-size:11.5px;color:var(--color-text-tertiary)";
  const acts = el("span"); acts.style.cssText = "display:flex;gap:8px;align-items:center"; const reset = copyBtn("Reset"); reset.textContent = "Reset"; const copy = copyBtn(); acts.append(verdictC, reset, copy); ch.append(fn, acts);
  const diags = el("div", "diags"); diags.style.padding = "0 16px 14px";
  const ed = editor(code, (v) => eng.edit(v));
  const art = el("details"); art.style.cssText = "border-top:1px solid var(--color-border-subtle)";
  const sum = el("summary", "", "Compiled artifact (what the runtime receives)"); sum.style.cssText = "cursor:pointer;padding:10px 16px;font:600 11px var(--font-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-tertiary)";
  const jwrap = el("div", "code"); jwrap.style.cssText = "border:0;border-radius:0"; const jpre = el("pre"), jcb = el("div", "cb"), jcopy = copyBtn(); jcb.append(jcopy); jwrap.append(jcb, jpre); art.append(sum, jwrap);
  codePanel.append(ch, ed.el, diags, art);
  let artifactText = ""; jpre.innerHTML = '<span class="tk-c">Compiling…</span>';

  // Catalog: this component's registry entry (from the page's <template>)
  const catPanel = el("div", "panel tabpane"); const tpl = host.nextElementSibling; const inner = el("div"); inner.style.padding = "4px 18px 18px";
  if (tpl && tpl.tagName === "TEMPLATE") inner.append(/** @type {HTMLTemplateElement} */ (tpl).content.cloneNode(true));
  catPanel.append(inner);

  // Preview Catalog: the running component
  const pvPanel = el("div", "panel stagepanel"); verdictP.classList.add("stv");
  const pvIn = el("div", "in"), box = el("div", "pvbox"); box.append(frame.el);
  // option controls (like solidUI): one segmented group per enum / boolean prop; each rewrites that prop in the example JSON
  const ctl = el("div", "pvctl");
  /** @type {{ c: NonNullable<SiteLive["controls"]>[number], btns: HTMLElement[] }[]} */
  const groups = [];
  const nodesOf = (/** @type {JsonNode} */ doc) => { const out = /** @type {JsonNode[]} */ ([]); const walk = (/** @type {JsonNode} */ n) => { if (n && typeof n === "object") { if (n.kind === "component" && n.name === title) out.push(n); for (const v of Object.values(n)) walk(v); } }; walk(doc); return out; };
  const readDoc = () => { try { return JSON.parse(ed.get()); } catch { return null; } };
  const syncCtl = () => { const doc = readDoc(); if (!doc) return; const ns = nodesOf(doc); for (const g of groups) { const v = ns[0]?.props?.[g.c.prop]; const cur = v === undefined || (typeof v === "object" && v !== null) ? g.c.def : v; g.btns.forEach((b, i) => b.classList.toggle("on", g.c.options[i] === cur)); } };
  for (const c of (SITE.lives[hostIdx(host)].controls || [])) {
    const g = el("div", "seg"), btns = /** @type {HTMLElement[]} */ ([]); g.title = c.prop; g.append(el("span", "seglab", c.prop));
    c.options.forEach((o, i) => { const b = el("button", "", String(o)); b.type = "button"; b.onclick = () => { const doc = readDoc(); if (!doc) return; for (const n of nodesOf(doc)) { const cur = n.props?.[c.prop]; if (cur && typeof cur === "object") continue; (n.props ??= {})[c.prop] = o; } const text = JSON.stringify(doc, null, 2); ed.set(text); eng.go(text); setTimeout(syncCtl, 0); }; btns.push(b); g.append(b); });
    groups.push({ c, btns }); ctl.append(g);
  }
  if (groups.length && nodesOf(JSON.parse(code)).length) pvIn.append(ctl);
  pvIn.append(box); pvIn.append(verdictP); pvPanel.append(pvIn);

  const panels = [codePanel, catPanel, pvPanel];
  const show = (/** @type {number} */ i) => { buttons.forEach((b, j) => b.classList.toggle("on", j === i)); panels.forEach((p, j) => (p.hidden = j !== i)); };
  buttons.forEach((b, i) => (b.onclick = () => show(i))); show(2);
  host.append(bar, ...panels);

  const eng = engine({ code, reg, onReport(r) {
    for (const v of [verdictP, verdictC]) { v.className = "verdict " + (r.ok ? "ok" : "bad"); v.textContent = verdictText(r); }
    renderReport(r, diags);
    if (r.ok && r.artifact) { frame.run(r.artifact); artifactText = JSON.stringify(r.artifact, null, 2); jpre.innerHTML = highlight(artifactText, "json"); }
    else { artifactText = ""; jpre.innerHTML = '<span class="tk-c">// fix the errors above to see the compiled artifact</span>'; }
  } });
  reset.onclick = () => { ed.set(code); eng.go(code); syncCtl(); };
  copy.onclick = () => copyText(copy, ed.get());
  jcopy.onclick = () => artifactText && copyText(jcopy, artifactText);
  eng.start(); syncCtl();
}
/** @param {HTMLElement} h */
function hostIdx(h) { return +(/** @type {string} */ (h.dataset.live)); }

// ---- documentation example: editor beside the preview ----
/** @param {HTMLElement} host @param {SiteLive} o */
function buildLive(host, { code, title, mock, tall, reg = "solidui" }) {
  host.innerHTML = ""; host.classList.add("live");
  const table = mock && SITE.mocks[mock] ? SITE.mocks[mock] : ALL_MOCKS;
  const bar = el("div", "bar"), fn = el("span", "fn", `${title || "example"}.json`), acts = el("span", "acts");
  const verdict = el("span", "verdict"), reset = copyBtn("Reset"), copy = copyBtn(); reset.textContent = "Reset"; acts.append(verdict, reset, copy); bar.append(fn, acts);
  const g = el("div", "g2"), out = el("div", "out"), diags = el("div", "diags"), slot = el("div"); slot.hidden = true; diags.style.margin = "0 0 10px";
  /** @type {Frame | undefined} */
  let frame;
  const ed = editor(code, (v) => eng.edit(v));
  out.append(diags, slot);
  const lp1 = el("div", "lp"), lh1 = el("div", "lph"), lp2 = el("div", "lp"), lh2 = el("div", "lph"); lh1.append(el("span", "", "AGUI document"), el("em", "", "JSON")); lh2.append(el("span", "", "Live preview"));
  lp1.append(lh1, ed.el); lp2.append(lh2, out); g.append(lp1, lp2); host.append(bar, g);
  const eng = engine({ code, reg, onReport(r) {
    verdict.className = "verdict " + (r.ok ? "ok" : "bad"); verdict.textContent = verdictText(r); renderReport(r, diags);
    slot.hidden = !(r.ok && r.artifact);
    if (r.ok && r.artifact) { if (!frame) { frame = makeFrame(table, tall, reg); slot.append(frame.el); } frame.run(r.artifact); }
  } });
  reset.onclick = () => { ed.set(code); eng.go(code); };
  copy.onclick = () => copyText(copy, ed.get());
  eng.start();
}

// lazy: start when an example is near the viewport
const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { /** @type {IntersectionObserver} */ (io).unobserve(e.target); hydrate(/** @type {HTMLElement} */ (e.target)); } }), { root: $("#scroll"), rootMargin: "500px" }) : null;
/** @param {HTMLElement} host */
function hydrate(host) { if (host.dataset.done) return; host.dataset.done = "1"; const o = SITE.lives[hostIdx(host)]; (host.dataset.kind === "comp" ? buildComponent : buildLive)(host, o); }

// ---- playground: clean two-column layout ----
let pgHost = $("#pg-host");
let pgReg = "solidui", pgStarted = false;
/** @type {Frame | undefined} */
let pgFrame;
/** @type {Engine} */
let pgEng;
/** @type {Editor} */
let pgEd;
/** @type {Record<string, string>} */
const regName = { solidui: "solidUI", native: "Native" };
/** The groups that are open in the Playground's examples rail (an accordion; more than one can be open). */
const pgOpen = new Set(["solidui"]);
function pgSamples() { return SITE.samples.map((s, i) => ({ ...s, i })).filter((s) => s.reg === pgReg); }
function buildPlayground(/** @type {number} */ start = -1) {
  pgHost.replaceChildren(); pgHost.parentElement?.querySelectorAll(":scope > .ai-rail").forEach((x) => x.remove());
  const card = el("div", "pgcard");
  // header: badge, title, one-line help, example chips
  const head = el("div", "pg-head2"), left = el("div");
  const badge = el("span", "pg-badge", "Playground"), title = el("h2", "", "Write AGUI JSON, see the UI");
  const help = el("p", "", "Pick a component set, load an example (or write your own) and read what the compiler says. A valid document runs on the right.");
  left.append(badge, title, help); head.append(left);
  const steps = el("ol", "pg-steps"); ["Choose the component set", "Load an example or edit the JSON", "Read the compiler message", "Use the live preview"].forEach((t) => steps.append(el("li", "", t)));
  // editor panel
  const grid = el("div", "pg-grid"), col = el("div", "pg-col");
  const edPanel = el("div", "pg-panel"), eh = el("div", "pg-ph"), et = el("span", "pg-pt"); et.append("AGUI document ", el("em", "", "JSON"));
  const eacts = el("span", "pg-acts"), verdict = el("span", "verdict"), reset = copyBtn("Reset"), copy = copyBtn(), run = el("button", "pg-run", "Run"); reset.textContent = "Reset"; run.type = "button"; eacts.append(verdict, reset, copy, run); eh.append(et, eacts);
  const dxPanel = el("div", "pg-panel"), dh = el("div", "pg-ph"), diags = el("div", "diags pg-diags"); dh.append(el("span", "pg-pt", "What the compiler says")); dxPanel.append(dh, diags);
  // preview panel
  const pvPanel = el("div", "pg-panel pg-pv"), ph = el("div", "pg-ph"), pvBody = el("div", "pg-pvbody"), slot = el("div"), empty = el("div", "pg-empty");
  ph.append(el("span", "pg-pt", "Live preview")); empty.innerHTML = "<b>Nothing to show yet</b><p>The document has an error. Fix it using the message on the left and the preview appears here.</p>"; slot.hidden = true; pvBody.append(empty, slot); pvPanel.append(ph, pvBody);
  // examples: a rail on the right, like the AI Playground. The two component sets are the groups; the open one lists its examples.
  const rail = el("aside", "ai-rail pg-rail"); rail.setAttribute("aria-label", "Examples");
  const rnav = el("nav", "ai-rnav"), info = el("div", "ai-qi");
  const rhead = el("div", "ai-rh"); rhead.append(el("span", "", "Examples"), el("span", "ai-cnt", String(SITE.samples.length)));
  rail.append(rhead, info, rnav); // 95 examples: Quick info goes first, so it is always on the screen
  const drawInfo = (/** @type {string} */ status) => {
    const row = (/** @type {string} */ k, /** @type {string} */ v) => { const d = el("div", "ai-qr"); d.append(el("span", "", k), el("b", "", v)); return d; };
    info.replaceChildren(el("div", "ai-qh", "Quick info"), row("Components", regName[pgReg]), row("Example", (SITE.samples[cur]?.name || "").replace(/ \(component\)$/, "")), row("Status", status));
  };
  const rebuildChips = () => {
    rnav.replaceChildren();
    for (const k of ["solidui", "native"]) {
      const list = SITE.samples.map((x, i) => ({ ...x, i })).filter((x) => x.reg === k), open = pgOpen.has(k);
      const g = el("button", "ai-rg" + (k === pgReg ? " on" : "") + (open ? " open" : "")); g.type = "button"; g.setAttribute("aria-expanded", String(open)); g.dataset.reg = k;
      const lab = el("span", "ai-rgl"); lab.insertAdjacentHTML("beforeend", ICON_CHEV); lab.append(regName[k]);
      g.append(lab, el("span", "ai-pill", String(list.length))); g.onclick = () => { if (open) pgOpen.delete(k); else pgOpen.add(k); rebuildChips(); }; rnav.append(g);
      if (open) for (const x of list) {
        const b = el("button", "ai-rp" + (x.i === cur ? " on" : ""), x.name.replace(/ \(component\)$/, "")); b.type = "button"; if (x.i === cur) b.setAttribute("aria-current", "true");
        // an example of the other set switches the components first
        b.onclick = () => { if (k === pgReg) load(x.i); else { pgReg = k; pgFrame = undefined; slot.replaceChildren(); buildPlayground(x.i); } }; rnav.append(b);
      }
    }
    drawInfo(verdict.textContent || "Checking…");
  };
  let cur = start >= 0 ? start : pgSamples()[0].i, code0 = SITE.samples[cur].code;
  pgEd = editor(code0, (v) => pgEng.edit(v));
  const table = ALL_MOCKS;
  function engineFor(/** @type {string} */ src) {
    pgEng = engine({ code: src, reg: pgReg, onReport(r) {
      verdict.className = "verdict " + (r.ok ? "ok" : "bad"); verdict.textContent = verdictText(r); renderReport(r, diags); drawInfo(verdictText(r));
      if (r.ok && !r.diagnostics.length) diags.append(el("div", "pg-ok", "No problems found. This document is valid for the " + regName[pgReg] + " components."));
      const good = r.ok && r.artifact; slot.hidden = !good; empty.hidden = !!good;
      if (good) { if (!pgFrame) { pgFrame = makeFrame(table, true, pgReg); slot.append(pgFrame.el); } pgFrame.run(/** @type {object} */ (r.artifact)); }
    } });
  }
  function load(/** @type {number} */ i) { cur = i; code0 = SITE.samples[i].code; pgEd.set(code0); engineFor(code0); pgEng.go(code0); rebuildChips(); }
  reset.onclick = () => { pgEd.set(code0); pgEng.go(code0); }; copy.onclick = () => copyText(copy, pgEd.get()); run.onclick = () => pgEng.go(pgEd.get());
  edPanel.append(eh, pgEd.el); col.append(edPanel, dxPanel); grid.append(col, pvPanel); card.append(head, grid); const wrap = el("div", "ai-wrap pg-wrap"); wrap.append(card); pgHost.append(wrap); /** @type {HTMLElement} */ (pgHost.parentElement).classList.add("has-rail"); pgHost.after(rail);
  engineFor(code0); rebuildChips(); pgEng.go(code0);
}


// ---- AI playground: prompt -> model -> AGUI JSON -> compiler (fix loop) -> preview + code ----
let aiHost = $("#ai-host");
let aiStarted = false, fitAi = () => {};
const AI_BASIC = ["A login form with email, password and a Remember me switch", "A pricing card with three plans and a Choose button on each", "A todo list where I can add and remove items", "A dashboard with three metric cards and a table of recent orders", "A counter with plus, minus and reset buttons", "A signup form with name, email, a country dropdown and a terms checkbox", "A settings page with switches for notifications, dark mode and email updates", "A profile card with an avatar, name, role and a Follow button", "A product page with an image, price, description and an Add to cart button", "A FAQ with four questions, each opening to show its answer"];
const AI_MEDIUM = ["A signup form with an error under each field: name required, a valid email, a password of at least 8 characters, and a Create account button that stays disabled until all are valid", "A shopping cart with three items, plus and minus buttons for each quantity, and the total price", "A tag picker where I can choose several tags and see how many are selected", "A page with Overview, Billing and Team tabs, each showing different content", "A newsletter box that shows Thanks, you are subscribed after I press Subscribe", "A pricing section with a Monthly and Yearly switch that changes the prices shown", "A todo list that shows how many items are left, with a Clear all button", "A three step form with Back and Next buttons and the step number shown"];
const AI_ADVANCED = ["A login form that sends the email and password to https://api.example.com/login with POST, disables the button while waiting and shows the server's error message", "A newsletter form that sends the email to https://api.example.com/subscribe with POST, clears the box and shows Subscribed after success, or the server's message if it fails", "A prices table loaded from https://api.example.com/prices with a Reload button and loading and error messages", "A weather card that loads https://api.example.com/weather?city=Pune with buttons to switch between Pune and Delhi", "A users page with Admin and Guest buttons that load https://api.example.com/users?role=admin or ?role=guest into a list and show Loading while it fetches", "A checkout form with card number, expiry and CVV checks (digits only, right length), an order summary card and a Pay button that stays disabled until everything is valid", "An admin table of users with checkboxes to select rows, a count of selected rows and a Delete selected button", "A dashboard laid out with a top navbar, a left sidebar menu, four metric cards in a grid and a table of recent orders"];
/** @type {[string, string[]][]} */
const AI_PROMPT_TABS = [["Basic", AI_BASIC], ["Medium", AI_MEDIUM], ["Advanced", AI_ADVANCED]];
const AI_EXAMPLES = ["A login form with email, password and a Remember me switch", "A pricing card with three plans and a Choose button on each", "A todo list where I can add and remove items", "A dashboard with three metric cards and a table of recent orders"];
const ICON_UP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
const ICON_STOP = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>';
const ICON_PLUS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const ICON_EYE = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const ICON_EYE_OFF = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 4.1-4.9M9.9 5.2A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2M1 1l22 22M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
const ICON_CHEV = '<svg class="sui-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
/**
 * A dropdown that looks and works like solidUI's Select (a button, then a list of options), on top of a real <select>.
 * The <select> stays the source of truth: its value, its options and its onchange keep working, so the code around it does not change.
 * @param {HTMLSelectElement} sel
 * @returns {{ box: HTMLElement, sync: () => void }}
 */
function solidSelect(sel) {
  const box = el("div", "sui-sel"), btn = el("button", "sui-trig"), val = el("span", "sui-val"), list = el("div", "sui-list");
  sel.classList.add("sui-native"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
  btn.type = "button"; btn.setAttribute("role", "combobox"); btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", sel.getAttribute("aria-label") || ""); if (sel.title) btn.title = sel.title;
  btn.append(val); btn.insertAdjacentHTML("beforeend", ICON_CHEV);
  list.setAttribute("role", "listbox"); list.hidden = true;
  let hi = 0;
  const sync = () => { const o = sel.selectedOptions[0]; val.textContent = o ? o.text : ""; };
  const items = () => /** @type {HTMLElement[]} */ ([...list.children]);
  const paint = () => items().forEach((it, k) => it.classList.toggle("hi", k === hi));
  const close = (/** @type {boolean} */ focus) => { list.hidden = true; btn.setAttribute("aria-expanded", "false"); box.classList.remove("open"); if (focus) btn.focus(); };
  const pick = (/** @type {number} */ k) => { const changed = sel.selectedIndex !== k; sel.selectedIndex = k; sync(); close(true); if (changed) sel.dispatchEvent(new Event("change")); };
  const open = () => {
    list.replaceChildren(...[...sel.options].map((o, k) => {
      const it = el("div", "sui-item" + (o.selected ? " sel" : ""), o.text); it.setAttribute("role", "option"); it.setAttribute("aria-selected", String(o.selected));
      it.onmouseenter = () => { hi = k; paint(); }; it.onmousedown = (e) => e.preventDefault(); it.onclick = () => pick(k); return it;
    }));
    hi = Math.max(0, sel.selectedIndex); paint(); list.hidden = false; btn.setAttribute("aria-expanded", "true"); box.classList.add("open"); items()[hi]?.scrollIntoView({ block: "nearest" });
  };
  btn.onclick = () => (list.hidden ? open() : close(false));
  btn.onkeydown = (e) => {
    if (list.hidden) { if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); open(); } return; }
    const n = sel.options.length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); hi = (hi + (e.key === "ArrowDown" ? 1 : n - 1)) % n; paint(); items()[hi]?.scrollIntoView({ block: "nearest" }); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(hi); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === "Tab") close(false);
  };
  btn.addEventListener("blur", () => setTimeout(() => { if (!box.contains(document.activeElement)) close(false); }, 0));
  document.addEventListener("pointerdown", (e) => { if (!box.contains(/** @type {Node} */ (e.target))) close(false); });
  sel.addEventListener("change", sync); new MutationObserver(sync).observe(sel, { childList: true });
  box.append(sel, btn, list); sync();
  return { box, sync };
}
/** @type {string | undefined} */
let skillText;
function buildAi() {
  aiHost.replaceChildren(); aiHost.parentElement?.querySelectorAll(":scope > .ai-rail").forEach((x) => x.remove());
  /** Reads (no v), forgets (v null) or saves a setting of this page in localStorage. @param {string} k @param {string | null} [v] @returns {string | null} */
  const store = (k, v) => { try { return /** @type {string | null} */ (v === undefined ? localStorage.getItem("agui.ai." + k) : v === null ? localStorage.removeItem("agui.ai." + k) : localStorage.setItem("agui.ai." + k, v)); } catch { return null; } };
  const card = el("div", "pgcard ai");
  // ---- tabs: Prompt | JSON | Preview
  const tabs = el("div", "ai-tabs"); tabs.setAttribute("role", "tablist");
  /** @type {Record<string, HTMLElement>} */
  const panes = {};
  /** @type {Record<string, HTMLElement>} */
  const tabBtns = {};
  const showTab = (/** @type {string} */ name) => { for (const k of Object.keys(panes)) { panes[k].hidden = k !== name; tabBtns[k].classList.toggle("on", k === name); tabBtns[k].setAttribute("aria-selected", String(k === name)); } if (name === "preview" && lastArtifact) showPreview(lastArtifact); };
  for (const [k, label] of [["prompt", "Prompt"], ["json", "JSON"], ["preview", "Preview"]]) { const b = el("button", "", label); b.type = "button"; b.setAttribute("role", "tab"); b.onclick = () => showTab(k); tabBtns[k] = b; tabs.append(b); panes[k] = el("div", "ai-pane"); panes[k].setAttribute("role", "tabpanel"); }
  // ---- composer
  const comp = el("div", "ai-comp");
  const chipModel = el("span", "ai-mchip"), hint = el("span", "ai-hint", "Press Enter to send, Shift+Enter for a new line");
  const eye = el("button", "ai-eye"); eye.type = "button"; eye.setAttribute("aria-label", "Show settings"); eye.setAttribute("aria-expanded", "false"); eye.title = "Show or hide settings: API key, components";
  const head = el("div", "ai-ch");
  head.append(chipModel, hint, eye);
  const shotsBar = el("div", "ai-shots"); shotsBar.hidden = true; const shotNote = el("p", "ai-shotnote"); shotNote.hidden = true; const fileIn = el("input"); fileIn.type = "file"; fileIn.accept = [...IMAGE_TYPES, PDF_TYPE, ...TEXT_EXT.map((e) => "." + e)].join(","); fileIn.multiple = true; fileIn.hidden = true; fileIn.setAttribute("aria-label", "Attach pictures");
  const ta = el("textarea"); ta.rows = 3; ta.placeholder = "Describe the screen you want, or attach a picture, PDF or file with +…"; ta.setAttribute("aria-label", "Prompt");
  const plus = el("button", "ai-sq ai-plus"); plus.type = "button"; plus.innerHTML = ICON_PLUS; plus.title = "Attach a picture, screenshot, PDF or file (you can also paste or drop one)"; plus.setAttribute("aria-label", "Attach a picture, PDF or file");
  const sel = (/** @type {string} */ cls, /** @type {string} */ label) => { const s = el("select", "ai-sel " + cls); s.setAttribute("aria-label", label); return s; };
  const prov = sel("ai-prov", "Platform"), model = sel("ai-model", "Model"), level = sel("ai-level", "Level");
  level.title = "Level: how hard to try. Higher allows more automatic fixes, and more reasoning on GPT-5.";
  for (const [k, p] of Object.entries(PROVIDERS)) prov.append(new Option(p.label, k));
  for (const [k, v] of Object.entries(LEVELS)) level.append(new Option("Level " + v.label, k)); level.value = store("level") && LEVELS[/** @type {string} */ (store("level"))] ? /** @type {string} */ (store("level")) : "medium"; level.onchange = () => { store("level", level.value); drawInfo(); };
  const send = el("button", "ai-sq ai-send"); send.type = "button"; send.innerHTML = ICON_UP; send.setAttribute("aria-label", "Generate");
  const dd = [prov, model, level].map(solidSelect); const syncDd = () => dd.forEach((d) => d.sync());
  const right = el("div", "ai-right"); right.append(...dd.map((d) => d.box), send);
  const foot = el("div", "ai-cf"); foot.append(plus, right);
  // settings drawer (opened by +)
  const settings = el("div", "ai-settings"); settings.hidden = true;
  const key = el("input"); key.type = "password"; key.autocomplete = "off"; key.spellcheck = false; key.setAttribute("aria-label", "API key");
  const reveal = el("button", "ai-reveal"); reveal.type = "button"; reveal.innerHTML = ICON_EYE; reveal.setAttribute("aria-label", "Show the key"); reveal.title = "Show or hide the key";
  reveal.onclick = () => { const on = key.type === "password"; key.type = on ? "text" : "password"; reveal.innerHTML = on ? ICON_EYE_OFF : ICON_EYE; reveal.setAttribute("aria-label", on ? "Hide the key" : "Show the key"); };
  const keyBox = el("span", "ai-keybox"); keyBox.append(key, reveal);
  const keyF = el("div", "ai-f"); keyF.append(el("span", "", "API key"), keyBox);
  const rem = el("input"); rem.type = "checkbox"; const remL = el("label", "ai-rem"); remL.append(rem, " Remember on this device");
  /** @type {string} */
  const reg = "solidui"; // the AI Playground writes for the solidUI registry
  const customF = el("label", "ai-f"); const custom = el("input"); custom.placeholder = "model name"; custom.spellcheck = false; customF.append(el("span", "", "Custom model name"), custom); customF.hidden = true;
  const note = el("p", "ai-note"); note.textContent = "Your key stays in this browser tab and is sent only to the platform you chose, in a request header. Nothing goes to AGUI or anyone else. Ollama needs no key. A picture, PDF or file you attach goes only to that same platform, with your prompt, and is not saved.";
  const place = el("input"); place.type = "checkbox"; place.checked = store("place") !== "0"; place.onchange = () => store("place", place.checked ? "1" : "0");
  const placeL = el("label", "ai-rem ai-place"); placeL.append(place, " Place a picture by its coordinates (the model reads where things are; works best with Gemini 3.5 Flash or a larger model)");
  const modelNote = el("p", "ai-note"); modelNote.setAttribute("aria-live", "polite");
  settings.append(keyF, remL, placeL, customF, modelNote, note);
  comp.append(head, shotsBar, shotNote, ta, settings, foot, fileIn);
  const dock = el("div", "ai-dock"); dock.append(comp);
  // ---- state of the selectors
  const CUSTOM = "__custom";
  const curModel = () => (model.value === CUSTOM ? custom.value.trim() : model.value);
  /** @type {Record<string, string>} */
  const keys = {};
  /** @type {string} */
  let keyFor;
  /** @type {Record<string, { id: string, label: string }[]>} */
  const live = {}; // models the account can really use, read from the platform once a key is typed (OpenAI)
  const syncModel = () => {
    const p = PROVIDERS[prov.value], list = live[prov.value] || p.models; model.replaceChildren(...list.map((x) => new Option(x.label, x.id)), new Option("Custom…", CUSTOM));
    const saved = store("model." + prov.value); model.value = saved && [...model.options].some((o) => o.value === saved) ? saved : list[0].id;
    refreshUi();
  };
  const refreshUi = () => { customF.hidden = model.value !== CUSTOM; chipModel.textContent = curModel() || "model"; syncDd(); drawInfo(); if (typeof shotWarn === "function") shotWarn(); };
  const syncProv = () => {
    const p = PROVIDERS[prov.value]; key.placeholder = p.keyHint || ""; keyF.hidden = remL.hidden = !p.needsKey; syncModel();
  };
  prov.value = store("provider") && PROVIDERS[/** @type {string} */ (store("provider"))] ? /** @type {string} */ (store("provider")) : "anthropic"; keyFor = prov.value;
  const savedKey = store("key." + prov.value); if (savedKey) { key.value = savedKey; rem.checked = true; }
  // one key per platform, so a key is never sent to a platform it does not belong to
  prov.onchange = () => { keys[keyFor] = key.value; keyFor = prov.value; const sk = store("key." + keyFor); key.value = keys[keyFor] || sk || ""; rem.checked = !!sk; store("provider", prov.value); syncProv(); loadModels(); };
  model.onchange = () => { if (model.value !== CUSTOM) store("model." + prov.value, model.value); refreshUi(); if (model.value === CUSTOM) { toggleSettings(true); custom.focus(); } };
  custom.oninput = refreshUi;
  rem.onchange = () => store("key." + prov.value, rem.checked ? key.value : null); key.oninput = () => { if (rem.checked) store("key." + prov.value, key.value); loadModels(); };
  /** @type {number | undefined} */
  let listTimer;
  function loadModels() {
    clearTimeout(listTimer); modelNote.textContent = "";
    if (prov.value !== "openai" || key.value.trim().length < 20) return;
    const forKey = key.value.trim();
    listTimer = setTimeout(async () => {
      try {
        const list = await listOpenAIModels({ key: forKey });
        if (prov.value !== "openai" || key.value.trim() !== forKey || !list.length) return;
        live.openai = list; const cur = curModel(); syncModel(); if (cur && [...model.options].some((o) => o.value === cur)) { model.value = cur; refreshUi(); }
        modelNote.textContent = `${list.length} OpenAI models available to this key.`;
      } catch (e) { modelNote.textContent = "Could not read the model list (" + (/** @type {Error} */ (e).message || e) + "). The built-in list is shown; use Custom… for any other model name."; }
    }, 600);
  }
  const toggleSettings = (/** @type {boolean} */ open) => { settings.hidden = !open; eye.setAttribute("aria-expanded", String(open)); eye.classList.toggle("on", open); eye.innerHTML = open ? ICON_EYE_OFF : ICON_EYE; eye.setAttribute("aria-label", open ? "Hide settings" : "Show settings"); };
  eye.onclick = () => toggleSettings(/** @type {boolean} */ (settings.hidden));
  eye.innerHTML = ICON_EYE;
  // ---- attachments: the + button, paste and drop. A picture is shrunk in the browser first, so a big screenshot does not become a huge request.
  // A PDF is sent as a file (to the models that read PDFs); a text file (HTML, CSS, SVG, JSON, Markdown...) is read here and goes into the prompt as data.
  /** @type {Shot[]} */
  const shots = []; // {kind: "image"|"pdf"|"text", name, mime, data (base64), text, url (thumbnail)}
  const MAX_SIDE = 1568, MAX_RAW = 12 * 1024 * 1024;
  const extOf = (/** @type {string} */ n) => (String(n).split(".").pop() || "").toLowerCase();
  const kindOf = (/** @type {File} */ f) => (IMAGE_TYPES.includes(f.type) ? "image" : f.type === PDF_TYPE || extOf(f.name) === "pdf" ? "pdf" : TEXT_EXT.includes(extOf(f.name)) ? "text" : null);
  /** @param {Blob} blob @returns {Promise<string>} */
  const toBase64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] || ""); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
  /** A picture, shrunk to MAX_SIDE when it is bigger. @param {File} file @returns {Promise<ImageShot>} */
  async function prepare(file) {
    const bmp = await createImageBitmap(file);
    const big = Math.max(bmp.width, bmp.height) > MAX_SIDE || file.size > 3 * 1024 * 1024 || file.type === "image/gif";
    /** @type {Blob} */
    let blob = file;
    let mime = file.type === "image/gif" ? "image/png" : file.type;
    if (big) {
      const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height)), cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(bmp.width * k)); cv.height = Math.max(1, Math.round(bmp.height * k)); /** @type {CanvasRenderingContext2D} */ (cv.getContext("2d")).drawImage(bmp, 0, 0, cv.width, cv.height);
      mime = file.type === "image/png" || file.type === "image/gif" ? "image/png" : "image/jpeg";
      blob = /** @type {Blob} */ (await new Promise((res) => cv.toBlob(/** @type {BlobCallback} */ (res), mime, 0.88)));
    }
    bmp.close?.();
    return { kind: "image", name: file.name || "picture", mime, data: await toBase64(blob), url: URL.createObjectURL(blob) };
  }
  const shotWarn = () => {
    const mid = curModel(); const need = (/** @type {string} */ k) => shots.some((x) => x.kind === k);
    let msg = "";
    if (mid && need("image") && !canReadImages(prov.value, mid)) msg = `${mid} cannot read pictures. Pick another model${prov.value === "ollama" ? ", for example llava" : ""}, or remove the picture.`;
    else if (mid && need("pdf") && !canReadPdf(prov.value, mid)) msg = `${mid} cannot read PDFs. Pick another model, or attach the pages as pictures.`;
    shotNote.hidden = !msg; shotNote.textContent = msg;
  };
  const drawShots = () => {
    shotsBar.replaceChildren(); shotsBar.hidden = !shots.length;
    shots.forEach((sh, i) => {
      const w = el("span", "ai-shot"), x = el("button", "ai-shotx", "×"); x.type = "button"; x.setAttribute("aria-label", `Remove ${sh.name}`);
      x.onclick = () => { if (sh.url) URL.revokeObjectURL(sh.url); shots.splice(i, 1); drawShots(); };
      if (sh.kind === "image") { const im = el("img"); im.src = sh.url; im.alt = `Attached picture ${i + 1}`; w.append(im); }
      else { const c = el("span", "ai-file"); c.append(el("b", "", sh.kind === "pdf" ? "PDF" : extOf(sh.name).toUpperCase()), el("span", "", sh.name.length > 22 ? sh.name.slice(0, 20) + "…" : sh.name)); c.title = sh.name; w.append(c); }
      w.append(x); shotsBar.append(w);
    });
    shotWarn();
  };
  /** @param {FileList | File[]} list */
  async function addFiles(list) {
    const all = [...list], files = all.filter(kindOf);
    if (!files.length) { if (all.length) say("bad", "Attach a picture (PNG, JPEG, WebP, GIF), a PDF, or a text file (HTML, CSS, SVG, JSON, Markdown, TXT)."); return; }
    for (const f of files) {
      if (shots.length >= MAX_IMAGES) { say("bad", `You can attach up to ${MAX_IMAGES} files.`); break; }
      const k = kindOf(f);
      try {
        if (k === "image") { if (f.size > MAX_RAW) { say("bad", `${f.name || "That picture"} is over 12 MB. Use a smaller one.`); continue; } shots.push(await prepare(f)); }
        else if (k === "pdf") { if (f.size > MAX_PDF) { say("bad", `${f.name} is over 15 MB. Attach fewer pages.`); continue; } shots.push({ kind: "pdf", name: f.name, mime: PDF_TYPE, data: await toBase64(f) }); }
        else { if (f.size > MAX_TEXT) { say("bad", `${f.name} is over 200 KB. Attach a smaller file.`); continue; } shots.push({ kind: "text", name: f.name, text: await f.text() }); }
      } catch { say("bad", `${f.name || "That file"} could not be read.`); }
    }
    drawShots();
  }
  plus.onclick = () => fileIn.click();
  fileIn.onchange = async () => { await addFiles(/** @type {FileList} */ (fileIn.files)); fileIn.value = ""; };
  comp.addEventListener("paste", (e) => { const fs = [...(e.clipboardData?.files || [])].filter(kindOf); if (fs.length) { e.preventDefault(); addFiles(fs); } });
  comp.addEventListener("dragover", (e) => { if ([...(e.dataTransfer?.types || [])].includes("Files")) { e.preventDefault(); comp.classList.add("drag"); } });
  comp.addEventListener("dragleave", (e) => { if (!comp.contains(/** @type {Node | null} */ (e.relatedTarget))) comp.classList.remove("drag"); });
  comp.addEventListener("drop", (e) => { comp.classList.remove("drag"); if (e.dataTransfer?.files?.length) { e.preventDefault(); addFiles(e.dataTransfer.files); } });
  // ---- prompt pane
  const ex = el("div", "ai-chips"); for (const t of AI_EXAMPLES) { const b = el("button", "pgchip", t.length > 44 ? t.slice(0, 42) + "…" : t); b.title = t; b.type = "button"; b.onclick = () => { ta.value = t; ta.focus(); }; ex.append(b); }
  // the conversation: what you asked, how it went, and the attempts behind a "Details" fold
  const chat = el("div", "ai-chat");
  const notice = el("div", "ai-status"); notice.setAttribute("role", "status"); notice.setAttribute("aria-live", "polite");
  let status = notice;
  /** @type {HTMLDetailsElement} the Details fold of the current turn (startTurn sets it before anything is logged) */
  let log = /** @type {HTMLDetailsElement} */ (/** @type {unknown} */ (null));
  const fresh = el("button", "pgchip ai-fresh", "Start over"); fresh.type = "button"; fresh.hidden = true;
  panes.prompt.append(fresh, ex, notice, chat);
  /** @param {string} prompt @param {Shot[]} [pics] */
  const startTurn = (prompt, pics = []) => {
    ex.hidden = true; notice.textContent = ""; notice.className = "ai-status";
    const t = el("div", "ai-turn"), u = el("div", "ai-user"), bot = el("div", "ai-status"), det = el("details", "ai-log");
    u.textContent = prompt; if (pics.length) { const row = el("span", "ai-ushots"); for (const pc of pics) { if (pc.kind === "image") { const im = el("img"); im.src = pc.url; im.alt = "Attached picture"; row.append(im); } else row.append(el("span", "ai-chip-file", pc.name)); } u.prepend(row); } bot.setAttribute("role", "status"); bot.setAttribute("aria-live", "polite"); det.hidden = true; det.append(el("summary", "", "Details"));
    t.append(u, bot, det); chat.append(t); status = bot; log = det; t.scrollIntoView({ block: "nearest" });
  };
  // ---- JSON pane
  const codePanel = el("div", "pg-panel"), ch = el("div", "pg-ph"), cbtn = copyBtn(), body = el("div", "ai-code");
  const ct = el("span", "pg-pt"); ct.append("AGUI document ", el("em", "", "JSON")); ch.append(ct, cbtn);
  const noDoc = '<div class="pg-empty"><b>No document yet</b><p>Write a prompt on the Prompt tab and press send.</p></div>';
  body.innerHTML = noDoc; codePanel.append(ch, body); panes.json.append(codePanel);
  // ---- Preview pane
  const pvPanel = el("div", "pg-panel pg-pv"), ph = el("div", "pg-ph"), pvBody = el("div", "pg-pvbody"), slot = el("div"), empty = el("div", "pg-empty");
  ph.append(el("span", "pg-pt", "Live preview")); empty.innerHTML = "<b>Nothing to show yet</b><p>The preview appears when the compiler accepts the document.</p>"; slot.hidden = true; pvBody.append(empty, slot); pvPanel.append(ph, pvBody); panes.preview.append(pvPanel);
  card.append(tabs, panes.prompt, panes.json, panes.preview, dock);
  // example prompts: a rail on the right, like "On this page" on a solidUI component page. A group opens its prompts under it; picking one puts it in the box.
  const rail = el("aside", "ai-rail"); rail.setAttribute("aria-label", "Example prompts");
  const rhead = el("div", "ai-rh"); rhead.append(el("span", "", "Example prompts"), el("span", "ai-cnt", String(AI_PROMPT_TABS.reduce((n, [, l]) => n + l.length, 0))));
  const rnav = el("nav", "ai-rnav");
  const opened = new Set([0]); // an accordion: more than one group can be open
  const drawRail = () => {
    rnav.replaceChildren();
    AI_PROMPT_TABS.forEach(([name, list], k) => {
      const open = opened.has(k), g = el("button", "ai-rg" + (open ? " on open" : "")); g.type = "button"; g.setAttribute("aria-expanded", String(open));
      const lab = el("span", "ai-rgl"); lab.insertAdjacentHTML("beforeend", ICON_CHEV); lab.append(name);
      g.append(lab, el("span", "ai-pill", String(list.length))); g.onclick = () => { if (open) opened.delete(k); else opened.add(k); drawRail(); }; rnav.append(g);
      if (open) for (const t of list) { const b = el("button", "ai-rp", t); b.type = "button"; b.title = t; b.onclick = () => { ta.value = t; showTab("prompt"); ta.focus(); }; rnav.append(b); }
    });
  };
  drawRail();
  const info = el("div", "ai-qi");
  /** The Quick info box: what the next prompt goes to. */
  function drawInfo() {
    const row = (/** @type {string} */ k, /** @type {string} */ v, /** @type {boolean} */ mono) => { const d = el("div", "ai-qr"); d.append(el("span", "", k), el("b", mono ? "mono" : "", v)); return d; };
    info.replaceChildren(el("div", "ai-qh", "Quick info"), row("Platform", PROVIDERS[prov.value]?.label || "", false), row("Model", curModel() || "–", true), row("Level", LEVELS[level.value]?.label || "", false));
  }
  rail.append(rhead, rnav, info);
  // the rail sits beside the whole page, from the title down, so all of it fits on the screen
  const wrap = el("div", "ai-wrap"); wrap.append(card); aiHost.append(wrap); /** @type {HTMLElement} */ (aiHost.parentElement).classList.add("has-rail"); aiHost.after(rail);
  // the card fills the scroll area exactly: from where it starts to the bottom edge, so no empty strip is left under the prompt box
  const sc = $("#scroll");
  fitAi = () => { if (!card.isConnected || !aiHost.offsetParent) return; const top = card.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop; card.style.minHeight = Math.max(380, sc.clientHeight - top) + "px"; };
  new ResizeObserver(() => fitAi()).observe(sc); addEventListener("resize", () => fitAi()); fitAi(); syncProv(); loadModels(); showTab("prompt");
  // ---- run
  /** @type {string | null} */
  let current = null;
  /** @type {Frame | undefined} */
  let frame;
  /** @type {string | undefined} */
  let frameReg;
  /** @type {object | null | undefined} */
  let lastArtifact = null;
  let busy = false;
  /** @type {AbortController | undefined} */
  let ctl;
  /** @type {string | undefined} */
  let imageSkillText;
  /** @type {string | undefined} */
  let layoutSkillText;
  const showDoc = (/** @type {string} */ doc) => { const pretty = (() => { try { return JSON.stringify(JSON.parse(doc), null, 2); } catch { return doc; } })(); body.innerHTML = ""; const pre = el("pre"), code = el("code"); code.innerHTML = highlight(pretty); pre.append(code); body.append(pre); cbtn.onclick = () => copyText(cbtn, pretty); };
  /** @param {object | null | undefined} artifact */
  function showPreview(artifact) { lastArtifact = artifact; slot.hidden = !artifact; empty.hidden = !!artifact; if (!artifact) return; if (!frame || frameReg !== reg) { slot.replaceChildren(); frame = makeFrame(ALL_MOCKS, true, reg); frameReg = reg; slot.append(frame.el); } frame.run(artifact); }
  const addStep = (/** @type {Step} */ s) => { log.hidden = false; /** @type {HTMLElement} */ (log.querySelector("summary")).textContent = `Details: ${s.attempt} attempt${s.attempt > 1 ? "s" : ""}`; const d = el("div", "ai-step " + (s.ok ? "ok" : "bad")); d.append(el("b", "", `Attempt ${s.attempt}`), el("span", "", s.ok ? " ✓ " + s.text : " ✗"));
    if (!s.ok) d.append(el("pre", "", s.text)); log.append(d); };
  const setBusy = (/** @type {boolean} */ b) => { busy = b; send.innerHTML = b ? ICON_STOP : ICON_UP; send.setAttribute("aria-label", b ? "Stop" : "Generate"); send.classList.toggle("busy", b); };
  const say = (/** @type {string} */ cls, /** @type {string} */ t) => { status.className = "ai-status " + cls; status.textContent = t; };
  async function run() {
    if (busy) { ctl?.abort(); return; }
    status = notice;
    const sentShots = shots.slice(); const prompt = ta.value.trim() || (sentShots.length ? "Build the UI shown in the attachment." : ""); if (!prompt) return say("bad", "Write a prompt first, or attach a picture.");
    const p = PROVIDERS[prov.value], mid = curModel();
    if (!mid) { toggleSettings(true); custom.focus(); return say("bad", "Type the model name in Settings (the eye icon)."); }
    if (sentShots.some((x) => x.kind === "image") && !canReadImages(prov.value, mid)) return say("bad", `${mid} cannot read pictures. Pick another model, or remove the picture.`);
    if (sentShots.some((x) => x.kind === "pdf") && !canReadPdf(prov.value, mid)) return say("bad", `${mid} cannot read PDFs. Pick another model, or attach the pages as pictures.`);
    if (p.needsKey && !key.value.trim()) { toggleSettings(true); key.focus(); return say("bad", `Paste your ${p.vendor} API key in Settings (the eye icon). It stays in this tab.`); }
    setBusy(true); ctl = new AbortController(); startTurn(prompt, sentShots); ta.value = ""; shots.length = 0; shotsBar.replaceChildren(); shotsBar.hidden = true; shotNote.hidden = true; let sent = false; say("", "Asking " + mid + "…");
    try {
      skillText ??= await (await fetch("/SKILL.md")).text();
      manifests[reg] ??= await (await fetch(MANIFEST_FILE[reg])).text();
      if (sentShots.length) { imageSkillText ??= await (await fetch("/IMAGES.md")).text(); if (store("layoutFirst") === "1") layoutSkillText ??= await (await fetch("/LAYOUT.md")).text(); }
      const registryId = reg === "native" ? "minimal-ui" : "solidui";
      // components the request does not seem to need are listed in one line, not with every prop (about half the prompt); store("fullRegistry")="1" turns this off
      const fullManifest = withCore(manifests[reg], await coreText());
      const focus = store("fullRegistry") === "1" ? null : pickComponents(fullManifest, prompt, current || "");
      const ask = makeAsk({ provider: prov.value, model: mid, key: key.value.trim(), effort: level.value, system: systemPrompt(skillText, fullManifest, registryId, sentShots.length ? imageSkillText : "", focus), signal: ctl.signal });
      const pictures = sentShots.filter((x) => x.kind === "image");
      const byPlace = place.checked && pictures.length && !current && !sentShots.some((x) => x.kind === "pdf");
      let r;
      if (byPlace) {
        layoutSkillText ??= await (await fetch("/LAYOUT.md")).text();
        const [lr, lp] = await Promise.all([import("./vendor/web/layout-registry.mjs"), import("./vendor/web/layout-picture.mjs")]);
        const man = JSON.parse(manifests[reg]);
        const pic = pictures[0];
        const bmp = await createImageBitmap(new Blob([Uint8Array.from(atob(pic.data), (c) => c.charCodeAt(0))], { type: pic.mime }));
        r = await generateByPlacement({ prompt: prompt === "Build the UI shown in the attachment." ? "" : prompt, images: [{ mime: pic.mime, data: pic.data }], layoutSkill: layoutSkillText, catalogText: lr.catalog(man), ask, compile: (d) => compile(d, reg),
          readFills: (a) => { const cv = document.createElement("canvas"); cv.width = bmp.width; cv.height = bmp.height; const cx = /** @type {CanvasRenderingContext2D} */ (cv.getContext("2d", { willReadFrequently: true })); cx.drawImage(bmp, 0, 0); const px = cx.getImageData(0, 0, cv.width, cv.height).data; lp.pixelFills(a, (x, y) => { const i = (y * cv.width + x) * 4; return [px[i], px[i + 1], px[i + 2]]; }, cv.width, cv.height); },
          toDocument: (a) => JSON.stringify(lp.pictureDocument(a, { manifest: man, aspect: bmp.width / bmp.height })), onStage: (t) => say("", t), onStep: (st) => { addStep(st); } });
        r.placed = true;
      } else r = await generate({ expand: focus ? (d) => expandRegistry(fullManifest, focus, d) : null, prompt, current, images: sentShots.filter((x) => x.kind === "image").map(({ mime, data }) => ({ mime, data })), pdfs: sentShots.filter((x) => x.kind === "pdf").map(({ name, data }) => ({ name, data })), texts: sentShots.filter((x) => x.kind === "text").map(({ name, text }) => ({ name, text })), layoutSkill: sentShots.length && store("layoutFirst") === "1" ? layoutSkillText : "", onStage: (t) => say("", t), ask, maxFixes: LEVELS[level.value].fixes, compile: (d) => compile(d, reg), onStep: (s) => { addStep(s); say("", s.ok ? "Done." : `Attempt ${s.attempt} had errors. Asking the model to fix them…`); } });
      sent = true;
      if (r.doc) showDoc(r.doc);
      log.open = !r.ok;
      if (r.ok) {
        current = r.doc; fresh.hidden = false; showPreview(/** @type {Report} */ (r.report).artifact); ta.placeholder = "Change something… (for example: make the button red, add a title)";
        say("ok", r.placed ? "Placed from the picture. Ask for changes below." : r.attempts === 1 ? "Valid on the first try." : `Valid after ${r.attempts - 1} automatic fix${r.attempts > 2 ? "es" : ""}.`); showTab("preview");
      } else { showPreview(null); say("bad", `The model could not produce a valid document in ${r.attempts} attempts. The last one is on the JSON tab; the errors are below.`); }
    } catch (e) {
      const err = /** @type {Error} */ (e);
      say("bad", err.name === "AbortError" ? "Stopped." : "Could not reach the model: " + (err.message || e) + (prov.value === "ollama" ? " Is Ollama running, with OLLAMA_ORIGINS allowing this page?" : ""));
    } finally { if (!sent) { if (!ta.value) ta.value = prompt === "Build the UI shown in the attachment." ? "" : prompt; if (!shots.length) { shots.push(...sentShots); drawShots(); } } setBusy(false); }
  }
  send.onclick = run;
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); run(); } });
  fresh.onclick = () => { current = null; fresh.hidden = true; ex.hidden = false; chat.replaceChildren(); status = notice; say("", ""); ta.placeholder = "Describe the screen you want, or attach a picture with +…"; body.innerHTML = noDoc; showPreview(null); showTab("prompt"); };
}

// ---- routing: sections, crumbs, previous / next, right rail ----
// Every page says which section it is in (data-sec). The home page and the playgrounds have none: they use the whole width.
/** @type {Record<string, string>} */
const SEC_LABEL = { start: "Get started", tutorials: "Tutorials", reference: "Reference", agents: "AI agents", components: "Components", updates: "Updates" };
const DOC_SECS = ["start", "tutorials", "reference", "agents", "updates"];
const links = $$(".nav a[data-v]");
/** the reading order of the guides, across sections, for Previous and Next */
const order = /** @type {string[]} */ (links.filter((a) => DOC_SECS.includes(a.dataset.sec || "")).map((a) => a.dataset.v));
const allOrder = /** @type {string[]} */ (links.map((a) => a.dataset.v));
const chevron = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>';
const titleOf = (/** @type {string} */ v) => /** @type {HTMLElement} */ (links.find((a) => a.dataset.v === v)).dataset.title || v;
const firstOf = (/** @type {string} */ sec) => /** @type {HTMLElement} */ ($(`#tabrow a[data-tab="${sec}"]`)).getAttribute("href") || "/";
/** what "On this page" lists: the sections, and on Updates the key points of each version too */
const railHeads = (/** @type {HTMLElement} */ page) => $$(".prose h2, .sech h2, h2.rh, .cat-grp.rh" + (page.dataset.sec === "updates" ? ", .prose h3" : ""), page);
/** the link of "On this page" that was clicked last @type {number | null} */
let picked = null;
/** the page that is open: its data-page */
let current = /** @type {string} */ ($(".page").dataset.page);
/** a page's name from its address: / is overview, /introduction and /introduction/ are introduction @param {string} pathname */
const viewOf = (pathname) => pathname.replace(/^\/+|\/+$/g, "") || "overview";
const addressOf = (/** @type {string} */ v) => v === "overview" ? "/" : "/" + v;
const pageOf = (/** @type {string} */ v) => $$(".page").find((p) => p.dataset.page === v);
let asked = 0;
/** the files on their way: a second click on the same link waits for the first @type {Map<string, Promise<void>>} */
const coming = new Map();
/** Opens a page of the site in place. Its file is loaded once and its part stays in the document, so what was typed in the
 *  playgrounds is still there on the way back. When the file cannot be loaded, the browser opens the address itself.
 *  @param {string} v @param {string} [hash] a heading of it, like #the-cache
 *  @param {boolean} [back] true for the browser's Back and Forward: the address has changed already */
async function open(v, hash = "", back = false) {
  const mine = ++asked;
  if (!pageOf(v)) {
    if (!coming.has(v)) coming.set(v, load(v).finally(() => coming.delete(v)));
    try { await coming.get(v); } catch { if (mine === asked) { if (back) location.reload(); else location.href = addressOf(v) + hash; } return; }
  }
  if (mine !== asked) return;
  if (!back && (v !== viewOf(location.pathname) || hash !== location.hash)) history.pushState(null, "", addressOf(v) + hash);
  if (v !== current || !hash) route(v);
  toHeading(hash);
}
/** Puts a page's part and its data in the document, from its own file. @param {string} v */
async function load(v) {
  const res = await fetch(addressOf(v)); if (!res.ok) throw new Error(String(res.status));
  const doc = new DOMParser().parseFromString(await res.text(), "text/html"), page = $(".page", doc);
  const data = $$("script", doc).map((s) => s.textContent || "").find((s) => s.startsWith("window.SITE="));
  if (page?.dataset.page !== v || !data) throw new Error("not a page");
  const { lives, ...rest } = JSON.parse(data.slice("window.SITE=".length));
  Object.assign(SITE.lives, lives); Object.assign(SITE, rest);
  page.classList.remove("on"); $("#pn").before(document.adoptNode(page)); setup(page);
}
/** Goes to a heading of the open page. Not left to the browser: the pages opened before are in the document too, with their own
 *  headings of the same name. @param {string} hash */
function toHeading(hash) {
  let id = hash.slice(1); try { id = decodeURIComponent(id); } catch { /* not a heading of ours */ } if (!id) return;
  $$("[id]", pageOf(current)).find((x) => x.id === id)?.scrollIntoView({ block: "start" });
}
// "Page not found" is left with a real load: its head says noindex
const known = (/** @type {string} */ v) => current !== "notfound" && links.some((a) => a.dataset.v === v);
document.addEventListener("click", (e) => {
  const a = /** @type {HTMLAnchorElement | null} */ (/** @type {Element} */ (e.target).closest("a[href]"));
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin) return;
  const v = viewOf(a.pathname); if (!known(v)) return;
  e.preventDefault(); open(v, a.hash);
});
addEventListener("popstate", () => { const v = viewOf(location.pathname); if (known(v)) open(v, location.hash, true); else location.reload(); });
// the addresses of before (#/introduction) typed or pasted while the site is open; a new visit is handled in the page's head.
// Only one / is kept: //host would be another site
addEventListener("hashchange", () => { if (location.hash.startsWith("#/")) location.replace("/" + location.hash.replace(/^[#/\\]+/, "")); });
function route(/** @type {string} */ v) {
  picked = null; current = v;
  const page = /** @type {HTMLElement} */ (pageOf(v));
  $$(".page").forEach((p) => p.classList.toggle("on", p === page));
  const sec = page.dataset.sec || "", wide = !sec;
  document.body.classList.toggle("wide", wide); document.body.classList.toggle("home-on", v === "overview"); document.body.dataset.sec = sec || "tools"; $("#nav").dataset.cur = sec || "tools";
  $$("#tabrow a").forEach((a) => a.classList.toggle("on", a.dataset.tab === sec));
  const top = DOC_SECS.includes(sec) ? "docs" : sec === "components" ? "components" : v;
  $$(".tnav a").forEach((a) => a.classList.toggle("on", a.dataset.top === top));
  links.forEach((a) => { const on = a.dataset.v === v; a.classList.toggle("on", on); if (on) { const dd = a.closest("details"); $$("details.acc>summary").forEach((sm) => sm.classList.toggle("on", !!dd && sm.parentElement === dd)); if (!dd && !wide) a.scrollIntoView({ block: "nearest" }); } });
  const title = page.dataset.title || "Not found", cat = page.dataset.cat;
  // crumbs: Section > (group) > Page
  $("#crumbs").innerHTML = wide ? "" : `<a href="${firstOf(sec)}">${SEC_LABEL[sec]}</a>${cat && cat !== SEC_LABEL[sec] ? chevron + `<span>${cat}</span>` : ""}${chevron}<b>${title}</b>`;
  // previous / next, in reading order (the guides only; component pages have their own arrows)
  const i = order.indexOf(v), pn = $("#pn"); pn.replaceChildren();
  if (i >= 0) {
    const mk = (/** @type {string | undefined} */ x, /** @type {string} */ lab, /** @type {string} */ cls) => { if (!x) return el("span"); const a = el("a", cls); a.href = addressOf(x); a.append(el("small", "", lab), el("b", "", titleOf(x))); return a; };
    pn.append(mk(order[i - 1], "Previous", "pv"), mk(order[i + 1], "Next", "nx"));
  }
  // edit on GitHub / read as Markdown
  const pf = $("#pfoot"); pf.replaceChildren();
  if (page.dataset.src) {
    const a = el("a", "", "Edit this page on GitHub"); a.href = "https://github.com/Frame-Square/agui/edit/main/" + page.dataset.src; a.target = "_blank"; a.rel = "noopener";
    const m = el("a", "", "View as Markdown"); m.href = "/docs/" + v + ".md"; m.target = "_blank";
    pf.append(a, m);
  }
  // right rail: on this page + quick info
  const rail = $("#rail"); rail.replaceChildren();
  const heads = railHeads(page);
  if (heads.length > 1 && !wide) {
    const h5 = el("h5", "", "On this page"); rail.append(h5);
    const label = (/** @type {HTMLElement} */ h) => ([...h.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim() || h.querySelector("span")?.textContent || h.textContent).trim();
    heads.forEach((h, k) => { const a = el("a", h.tagName === "H3" ? "l3" : "", label(h)); if (h.dataset.count) a.append(el("span", "pill", h.dataset.count)); a.href = "javascript:void 0"; a.onclick = () => { picked = k; h.scrollIntoView({ behavior: "smooth", block: "start" }); markRail(); }; if (k === 0) a.classList.add("on"); rail.append(a); });
  }
  const pnb = $(".pnb", page);
  if (pnb && page.dataset.set) {
    const mine = allOrder.filter((x) => x.startsWith(`components/${page.dataset.set}/`)), k = mine.indexOf(v), arrow = (/** @type {string} */ d) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${d}"/></svg>`;
    pnb.innerHTML = ""; const mk = (/** @type {string | undefined} */ x, /** @type {string} */ d, /** @type {string} */ lab) => { const b = el("a", "sq"); b.setAttribute("aria-label", lab); b.innerHTML = arrow(d); if (x) b.href = addressOf(x); else b.classList.add("off"); pnb.append(b); };
    mk(mine[k - 1], "m15 18-6-6 6-6", "Previous component"); mk(mine[k + 1], "m9 18 6-6-6-6", "Next component");
  }
  const qi = $(".railx", page); if (qi) { const d = el("div", "qi"); d.innerHTML = qi.innerHTML; rail.append(d); }
  $("#app").classList.remove("open");
  $("#scroll").scrollTo(0, 0);
  document.title = page.dataset.doctitle || title;
  const canon = /** @type {HTMLLinkElement | null} */ (document.querySelector("link[rel=canonical]")); if (canon) canon.href = new URL(canon.href).origin + addressOf(v);
  dispatchEvent(new Event("agui-page"));
  if (v === "overview") startHeroDemo();
  if (v === "playground" && !pgStarted) { pgStarted = true; pgHost = $("#pg-host"); buildPlayground(); }
  document.body.classList.toggle("ai-on", v === "ai");
  if (v === "ai" && !aiStarted) { aiStarted = true; aiHost = $("#ai-host"); buildAi(); }
  if (v === "ai") requestAnimationFrame(() => fitAi());
}
// rail highlight while scrolling. A link that was clicked stays marked (the last ones cannot reach the top) until the reader scrolls
for (const t of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(t, () => { picked = null; }, { passive: true, capture: true });
function markRail() {
  const page = $(".page.on"); if (!page) return;
  const heads = railHeads(page), rl = $$("#rail a"); if (!rl.length) return;
  let cur = 0; heads.forEach((h, k) => { if (h.getBoundingClientRect().top < 160) cur = k; });
  rl.forEach((a, k) => a.classList.toggle("on", k === (picked ?? cur)));
}
$("#scroll").addEventListener("scroll", markRail, { passive: true });

// A small message at the bottom of the screen ("Copied to clipboard"), read out by screen readers; it goes away by itself.
/** @type {HTMLElement | undefined} */
let toastEl;
let toastTimer = 0;
/** @param {string} msg @param {boolean} ok */
function toast(msg, ok) {
  if (!toastEl) { toastEl = el("div", "toast"); toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite"); document.body.append(toastEl); }
  toastEl.className = "toast " + (ok ? "ok" : "bad");
  toastEl.innerHTML = `<span class="toast-ic" aria-hidden="true">${ok ? "&#10003;" : "!"}</span><span></span>`;
  /** @type {HTMLElement} */ (toastEl.lastElementChild).textContent = msg;
  void toastEl.offsetWidth; toastEl.classList.add("on");
  clearTimeout(toastTimer); toastTimer = window.setTimeout(() => toastEl?.classList.remove("on"), 1800);
}
// ---- home page: install boxes and the write / check / run demo ----
const startInstall = (/** @type {HTMLElement} */ box) => {
  const tabs = $$(".inst-tabs button", box), pres = $$("pre[data-os]", box), copy = $(".inst-copy", box);
  tabs.forEach((b) => (b.onclick = () => { tabs.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", String(x === b)); }); pres.forEach((p) => (p.hidden = p.dataset.os !== b.dataset.os)); }));
  copy.onclick = async () => {
    const pre = pres.find((p) => !p.hidden), text = (pre?.textContent || "").split("\n").map((l) => l.replace(/^[$>] /, "")).join("\n");
    try { await navigator.clipboard.writeText(text); copy.classList.add("done"); toast("Copied to clipboard", true); } catch { copy.classList.add("fail"); toast("Could not copy. Select the command and copy it by hand.", false); }
    setTimeout(() => copy.classList.remove("done", "fail"), 1400);
  };
};
let heroStarted = false;
function startHeroDemo() {
  const box = $("#hero-demo"); if (heroStarted || !box) return; heroStarted = true;
  const tabs = $$(".demo-tabs button", box), panes = $$(".demo-pane", box);
  /** @type {Frame | undefined} */
  let frame;
  let checked = false;
  const show = async (/** @type {string} */ step) => {
    tabs.forEach((b) => { b.classList.toggle("on", b.dataset.step === step); b.setAttribute("aria-selected", String(b.dataset.step === step)); });
    panes.forEach((p) => (p.hidden = p.dataset.step !== step));
    if (step === "check" && !checked) {
      checked = true; const into = $(".demo-diag", box); into.textContent = "Checking…";
      const r = await compile(SITE.hero.typo, "solidui"); const v = el("div", "verdict " + (r.ok ? "ok" : "bad"), verdictText(r)), list = el("div", "diags"); renderReport(r, list); into.replaceChildren(v, list);
    }
    if (step === "run" && !frame) {
      const slot = $(".demo-run", box); const r = await compile(SITE.hero.code, "solidui");
      if (r.ok && r.artifact) { frame = makeFrame(ALL_MOCKS, false, "solidui", true); frame.el.src += "&hero=1"; slot.append(frame.el); frame.run(r.artifact); } else renderReport(r, slot);
    }
  };
  tabs.forEach((b) => (b.onclick = () => show(/** @type {string} */ (b.dataset.step))));
  startShowcase();
  startTabs("#bx", ".bx-tab", ".bx-pane");
  startCards();
}
/** The row of picture cards: half of the next card shows at the column's edge, and an arrow moves the row by one card; the
 *  arrow with nothing left to show is off. */
function startCards() {
  const row = $("#arts"); if (!row) return;
  const nav = $(".arts-nav"), arrows = /** @type {HTMLButtonElement[]} */ ($$("button", nav));
  const paint = () => {
    const rest = row.scrollWidth - row.clientWidth;
    nav.hidden = rest < 4; arrows[0].disabled = row.scrollLeft < 4; arrows[1].disabled = row.scrollLeft > rest - 4;
  };
  arrows.forEach((b) => (b.onclick = () => row.scrollBy({ left: Number(b.dataset.d) * (/** @type {HTMLElement} */ (row.firstElementChild).offsetWidth + 16), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })));
  row.addEventListener("scroll", paint, { passive: true }); new ResizeObserver(paint).observe(row); paint();
}
/** A plain tab list: click, or arrow keys. @param {string} boxSel @param {string} tabSel @param {string} paneSel */
function startTabs(boxSel, tabSel, paneSel) {
  const box = $(boxSel); if (!box) return;
  const tabs = $$(tabSel, box), panes = $$(paneSel, box);
  const pick = (/** @type {number} */ i, /** @type {boolean} */ focus) => {
    const at = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => { const on = k === at; t.classList.toggle("on", on); t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    panes.forEach((p, k) => (p.hidden = k !== at)); if (focus) tabs[at].focus();
  };
  tabs.forEach((t, k) => {
    t.onclick = () => pick(k, false);
    t.onkeydown = (e) => { const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); pick(k + d, true); } };
  });
}
// "A screen is data": one example at a time. It moves on by itself every few seconds (the bar fills),
// stops while the pointer or focus is on it, and stops for good after a click or for reduced motion.
function startShowcase() {
  const box = $("#show"); if (!box) return;
  const tabs = $$(".show-tab", box), panes = $$(".show-pane", box);
  let at = 0, timer = 0, auto = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = (/** @type {number} */ i, /** @type {boolean} */ focus) => {
    at = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => { const on = k === at; t.classList.toggle("on", on); t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    panes.forEach((p, k) => (p.hidden = k !== at));
    if (focus) tabs[at].focus();
    box.classList.remove("run"); void box.offsetWidth; if (auto) box.classList.add("run");
  };
  const next = () => pick(at + 1, false);
  const play = () => { clearInterval(timer); if (auto) timer = window.setInterval(next, 6000); };
  const stop = () => { auto = false; clearInterval(timer); box.classList.remove("run"); };
  tabs.forEach((t, k) => {
    t.onclick = () => { stop(); pick(k, false); };
    t.onkeydown = (e) => { const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); stop(); pick(at + d, true); } };
  });
  box.addEventListener("mouseenter", () => { clearInterval(timer); box.classList.add("held"); });
  box.addEventListener("mouseleave", () => { box.classList.remove("held"); if (auto) { pick(at, false); play(); } });
  box.addEventListener("focusin", stop);
  pick(0, false); play();
}

// ---- search: a list of matching pages and components under the box ----
const search = /** @type {HTMLInputElement} */ ($("#q")), qres = $("#qres");
const pool = $$(".nav a[data-q]").filter((a, k, all) => all.findIndex((b) => b.dataset.v === a.dataset.v) === k);
/** @type {HTMLAnchorElement[]} */
let hits = [];
let pick = 0;
const kindOf = (/** @type {HTMLElement} */ a) => a.dataset.sec ? (a.dataset.sec === "tools" ? "AGUI" : SEC_LABEL[a.dataset.sec]) : a.dataset.grp === "native" ? "Native component" : "solidUI component";
const closeSearch = () => { qres.hidden = true; search.setAttribute("aria-expanded", "false"); };
const paint = () => hits.forEach((h, k) => { h.classList.toggle("on", k === pick); h.setAttribute("aria-selected", String(k === pick)); });
search.addEventListener("input", () => {
  const q = search.value.trim().toLowerCase();
  if (!q) { closeSearch(); return; }
  const found = pool.filter((a) => /** @type {string} */ (a.dataset.q).includes(q));
  found.sort((a, b) => Number(!(a.dataset.title || "").toLowerCase().startsWith(q)) - Number(!(b.dataset.title || "").toLowerCase().startsWith(q)));
  hits = found.slice(0, 10).map((a) => { const r = el("a", "qhit"); r.href = /** @type {string} */ (a.getAttribute("href")); r.setAttribute("role", "option"); r.append(el("span", "", a.dataset.title || ""), el("small", "", kindOf(a))); r.onclick = () => { search.value = ""; closeSearch(); search.blur(); }; return r; });
  pick = 0; qres.replaceChildren(...(hits.length ? hits : [el("div", "qnone", "Nothing found for “" + search.value.trim() + "”")])); paint();
  qres.hidden = false; search.setAttribute("aria-expanded", "true");
});
search.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (hits.length) { pick = (pick + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length; paint(); hits[pick].scrollIntoView({ block: "nearest" }); } }
  else if (e.key === "Enter") { const h = hits[pick]; if (h && !qres.hidden) { open(viewOf(h.pathname)); search.value = ""; closeSearch(); search.blur(); } }
  else if (e.key === "Escape") { search.value = ""; closeSearch(); search.blur(); }
});
search.addEventListener("focus", () => { if (search.value.trim()) search.dispatchEvent(new Event("input")); });
document.addEventListener("click", (e) => { if (!(/** @type {Element} */ (e.target)).closest(".tsearch")) closeSearch(); });
addEventListener("keydown", (e) => {
  const typing = /** @type {Element | null} */ (document.activeElement)?.matches("input, textarea, select, [contenteditable]");
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey)) { e.preventDefault(); search.focus(); search.select(); }
});
const startFilter = (/** @type {HTMLElement} */ inp) => inp.addEventListener("input", () => { const q = /** @type {HTMLInputElement} */ (inp).value.trim().toLowerCase(); $$(".page.on .card[data-q], .page.on .cat-wrap[data-q]").forEach((c) => c.classList.toggle("hide", !!q && !/** @type {string} */ (c.dataset.q).includes(q))); });

// ---- chrome ----
const root = document.documentElement;
// dark by default; the sun button switches to light and back, kept for the next visit (the previews follow it, see themeNow)
const saved = (() => { try { return localStorage.getItem("agui-theme"); } catch { return null; } })();
root.dataset.theme = saved === "light" ? "light" : "dark"; root.dataset.preset = "ink";
$("#theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("agui-theme", root.dataset.theme); } catch { /* storage off: the choice lasts until the page closes */ }
  frames.forEach((f) => f.theme());
};
$("#menu").onclick = () => $("#app").classList.toggle("open");
$(".scrim").onclick = () => $("#app").classList.remove("open");
document.addEventListener("click", (e) => { const ib = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest(".imp-copy")); if (ib) { navigator.clipboard?.writeText(/** @type {string} */ (ib.dataset.copy)); ib.classList.add("done"); setTimeout(() => ib.classList.remove("done"), 1200); } });
document.addEventListener("click", async (e) => { const b = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest(".cb button, .cb .cbtn")); if (!b || !b.closest(".code")) return; const pre = /** @type {Element} */ (b.closest(".code")).querySelector("pre"); if (pre) copyText(b, pre.textContent); });

// sidebar accordions: opening one closes the other
/** @type {HTMLDetailsElement[]} */ ($$("details.acc")).forEach((d) => d.addEventListener("toggle", () => { if (d.open) /** @type {HTMLDetailsElement[]} */ ($$("details.acc")).forEach((o) => { if (o !== d) o.open = false; }); }));
// static tabs on component pages that have no live AGUI preview
const startStabs = (/** @type {HTMLElement} */ box) => { const bs = $$(".tabs button", box), ps = $$(".sp", box); bs.forEach((b, i) => (b.onclick = () => { bs.forEach((x, j) => x.classList.toggle("on", i === j)); ps.forEach((p, j) => (p.hidden = i !== j)); })); };

$$("details.acc>summary").forEach((sm) => sm.addEventListener("click", (e) => { e.preventDefault(); open("components/" + /** @type {HTMLElement} */ (sm.parentElement).dataset.set); }));

// the bar on the home page floats over #scroll: its middle is the middle of the page without the scrollbar
{ const sc = /** @type {HTMLElement} */ (document.querySelector("#scroll")); new ResizeObserver(() => document.body.style.setProperty("--sbw", sc.offsetWidth - sc.clientWidth + "px")).observe(sc); }

// the bar is dark while a dark section of the home page is under it, and takes the colours of the theme over the rest
{ const sc = /** @type {HTMLElement} */ (document.querySelector("#scroll"));
  const under = () => { const y = 44; document.body.classList.toggle("bar-page", document.body.classList.contains("home-on") && ![...document.querySelectorAll(".home .dk")].some((d) => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom > y; })); };
  sc.addEventListener("scroll", under, { passive: true }); new ResizeObserver(under).observe(sc); addEventListener("agui-page", () => requestAnimationFrame(under)); requestAnimationFrame(under); }

// ---- a page's own parts: for the page in the file, and for each page opened after it ----
function setup(/** @type {HTMLElement} */ page) {
  $$("[data-live]", page).forEach((h) => io ? io.observe(h) : hydrate(h));
  $$(".inst", page).forEach(startInstall); $$("[data-filter]", page).forEach(startFilter); $$(".stabs", page).forEach(startStabs);
}
setup($(".page"));
route(current); toHeading(location.hash);
