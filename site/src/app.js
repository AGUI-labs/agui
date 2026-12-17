// Luna docs site: hash routes, live examples (real compiler + real runtime, both wasm), playground. No framework.
import initCompiler, { check } from "./vendor/web/compiler-esm/luna_compiler_wasm.js";
import { highlight } from "./hl.js";
import { LEVELS, PROVIDERS, generate, hasEffort, makeAsk, systemPrompt } from "./ai-llm.js";

const SITE = window.SITE; // { lives, samples, mocks, total }
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const ICON_COPY = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';

// ---- compiler ----
let compilerReady;
const manifests = {};
const MANIFEST_FILE = { solidui: "manifest.json", native: "manifest-native.json", "luna-ui": "manifest-luna-ui.json" };
// the registry id a document names in meta.registry; luna-ui is Native's primitives plus composites, drawn by the Native kit
const REGISTRY_ID = { solidui: "solidui", native: "minimal-ui", "luna-ui": "luna-ui" };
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
function makeFrame(table, tall, reg, stage) {
  const f = el("iframe", "pvframe" + (tall ? " tall" : "")); f.src = "preview.html?kit=" + (reg === "luna-ui" ? "native" : reg) + (stage ? "&stage=1" : ""); f.title = "Preview"; f.setAttribute("loading", "lazy");
  let ready = false, pending;
  const post = (m) => f.contentWindow?.postMessage(m, "*");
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
function editor(value, onInput) {
  const wrap = el("div", "ed"), pre = el("pre"), ta = el("textarea");
  ta.spellcheck = false; ta.setAttribute("aria-label", "Luna JSON"); ta.value = value;
  const paint = () => { pre.innerHTML = highlight(ta.value) + "\n"; };
  paint(); wrap.append(pre, ta);
  ta.addEventListener("input", () => { paint(); onInput(ta.value); });
  ta.addEventListener("keydown", (e) => { if (e.key === "Tab") { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("  ", s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); } });
  return { el: wrap, get: () => ta.value, set(v) { ta.value = v; paint(); } };
}
async function copyText(btn, text, label = "Copy") {
  try { await navigator.clipboard.writeText(text); btn.innerHTML = "Copied"; } catch { btn.textContent = "Copy failed"; }
  setTimeout(() => { btn.innerHTML = `${ICON_COPY} ${label}`; }, 1400);
}
const copyBtn = (label = "Copy") => { const b = el("button", "cbtn"); b.type = "button"; b.innerHTML = `${ICON_COPY} ${label}`; return b; };
function renderReport(r, into) {
  into.replaceChildren();
  if (r.error) { into.append(el("div", "diag", r.error)); return; }
  for (const d of r.diagnostics) {
    const b = el("div", "diag"); const c = el("div"); c.append(el("span", "c", d.code + " "), document.createTextNode(d.message)); b.append(c, el("div", "p", d.pointer || "(document)"));
    const h = d.hint ?? {}; if (h.didYouMean) b.append(el("div", "", "Did you mean " + h.didYouMean + "?"));
    const list = h.allowed ?? h.available; if (Array.isArray(list)) b.append(el("div", "p", "Allowed: " + list.join(", ")));
    into.append(b);
  }
}
const verdictText = (r) => (r.error ? "Error" : r.ok ? "Valid" : `${r.errors} error(s)`) + (r.warnings ? `, ${r.warnings} warning(s)` : "");

// compile-on-edit engine shared by both layouts
function engine({ code, reg, onReport }) {
  let run = 0, timer;
  async function go(src) {
    const mine = ++run;
    let r;
    try { r = await compile(src, reg); } catch (e) { r = { error: "The compiler could not load: " + e.message, diagnostics: [] }; }
    if (mine === run) onReport(r, src);
  }
  return { go, edit(src) { clearTimeout(timer); timer = setTimeout(() => go(src), 220); }, start: () => go(code) };
}

// ---- component page: JSON | Catalog | Preview Catalog ----
function buildComponent(host, { code, title, reg }) {
  host.innerHTML = "";
  const table = ALL_MOCKS;
  const frame = makeFrame(table, false, reg, true);
  const verdictP = el("span", "verdict"), verdictC = el("span", "verdict");
  const tabs = el("div", "tabs"); const names = ["JSON", "Catalog", "Preview Catalog"];
  const buttons = names.map((n) => { const b = el("button", "", n); b.type = "button"; tabs.append(b); return b; });
  const hint = el("span", "hint"); hint.innerHTML = `<a href="#/playground">Open playground →</a> &nbsp; &lt;${title} /&gt;`;
  const bar = el("div", "tabbar"); bar.append(tabs, hint);

  // JSON: editable Luna JSON, diagnostics, compiled artifact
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
  if (tpl && tpl.tagName === "TEMPLATE") inner.append(tpl.content.cloneNode(true));
  catPanel.append(inner);

  // Preview Catalog: the running component
  const pvPanel = el("div", "panel stagepanel"); verdictP.classList.add("stv");
  const pvIn = el("div", "in"), box = el("div", "pvbox"); box.append(frame.el);
  // option controls (like solidUI): one segmented group per enum / boolean prop; each rewrites that prop in the example JSON
  const ctl = el("div", "pvctl"), groups = [];
  const nodesOf = (doc) => { const out = []; const walk = (n) => { if (n && typeof n === "object") { if (n.kind === "component" && n.name === title) out.push(n); for (const v of Object.values(n)) walk(v); } }; walk(doc); return out; };
  const readDoc = () => { try { return JSON.parse(ed.get()); } catch { return null; } };
  const syncCtl = () => { const doc = readDoc(); if (!doc) return; const ns = nodesOf(doc); for (const g of groups) { const v = ns[0]?.props?.[g.c.prop]; const cur = v === undefined || (typeof v === "object" && v !== null) ? g.c.def : v; g.btns.forEach((b, i) => b.classList.toggle("on", g.c.options[i] === cur)); } };
  for (const c of (SITE.lives[hostIdx(host)].controls || [])) {
    const g = el("div", "seg"), btns = []; g.title = c.prop; g.append(el("span", "seglab", c.prop));
    c.options.forEach((o, i) => { const b = el("button", "", String(o)); b.type = "button"; b.onclick = () => { const doc = readDoc(); if (!doc) return; for (const n of nodesOf(doc)) { const cur = n.props?.[c.prop]; if (cur && typeof cur === "object") continue; (n.props ??= {})[c.prop] = o; } const text = JSON.stringify(doc, null, 2); ed.set(text); eng.go(text); setTimeout(syncCtl, 0); }; btns.push(b); g.append(b); });
    groups.push({ c, btns }); ctl.append(g);
  }
  if (groups.length && nodesOf(JSON.parse(code)).length) pvIn.append(ctl);
  pvIn.append(box); pvIn.append(verdictP); pvPanel.append(pvIn);

  const panels = [codePanel, catPanel, pvPanel];
  const show = (i) => { buttons.forEach((b, j) => b.classList.toggle("on", j === i)); panels.forEach((p, j) => (p.hidden = j !== i)); };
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
function hostIdx(h) { return +h.dataset.live; }

// ---- documentation example: editor beside the preview ----
function buildLive(host, { code, title, mock, tall, reg = "solidui" }) {
  host.innerHTML = ""; host.classList.add("live");
  const table = mock && SITE.mocks[mock] ? SITE.mocks[mock] : ALL_MOCKS;
  const bar = el("div", "bar"), fn = el("span", "fn", `${title || "example"}.json`), acts = el("span", "acts");
  const verdict = el("span", "verdict"), reset = copyBtn("Reset"), copy = copyBtn(); reset.textContent = "Reset"; acts.append(verdict, reset, copy); bar.append(fn, acts);
  const g = el("div", "g2"), out = el("div", "out"), diags = el("div", "diags"), slot = el("div"); slot.hidden = true; diags.style.margin = "0 0 10px";
  let frame;
  const ed = editor(code, (v) => eng.edit(v));
  out.append(diags, slot);
  const lp1 = el("div", "lp"), lh1 = el("div", "lph"), lp2 = el("div", "lp"), lh2 = el("div", "lph"); lh1.append(el("span", "", "Luna document"), el("em", "", "JSON")); lh2.append(el("span", "", "Live preview"));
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
const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); hydrate(e.target); } }), { root: $("#scroll"), rootMargin: "500px" }) : null;
function hydrate(host) { if (host.dataset.done) return; host.dataset.done = "1"; const o = SITE.lives[+host.dataset.live]; (host.dataset.kind === "comp" ? buildComponent : buildLive)(host, o); }
$$("[data-live]").forEach((h) => io ? io.observe(h) : hydrate(h));

// ---- playground: clean two-column layout ----
const pgHost = $("#pg-host");
let pgReg = "solidui", pgStarted = false, pgFrame, pgEng, pgEd;
const regName = { solidui: "solidUI", native: "Native", "luna-ui": "Luna UI" };
function pgSamples() { return SITE.samples.map((s, i) => ({ ...s, i })).filter((s) => s.reg === pgReg); }
function buildPlayground() {
  pgHost.replaceChildren();
  const card = el("div", "pgcard");
  // header: badge, title, one-line help, example chips
  const head = el("div", "pg-head2"), left = el("div"), chipsBox = el("div", "pg-actions");
  const badge = el("span", "pg-badge", "Playground"), title = el("h2", "", "Write Luna JSON, see the UI");
  const help = el("p", "", "Pick a component set, load an example (or write your own) and read what the compiler says. A valid document runs on the right.");
  left.append(badge, title, help); head.append(left, chipsBox);
  const steps = el("ol", "pg-steps"); ["Choose the component set", "Load an example or edit the JSON", "Read the compiler message", "Use the live preview"].forEach((t) => steps.append(el("li", "", t)));
  // editor panel
  const grid = el("div", "pg-grid"), col = el("div", "pg-col");
  const edPanel = el("div", "pg-panel"), eh = el("div", "pg-ph"), et = el("span", "pg-pt"); et.append("Luna document ", el("em", "", "JSON"));
  const eacts = el("span", "pg-acts"), verdict = el("span", "verdict"), reset = copyBtn("Reset"), copy = copyBtn(), run = el("button", "pg-run", "Run"); reset.textContent = "Reset"; run.type = "button"; eacts.append(verdict, reset, copy, run); eh.append(et, eacts);
  const dxPanel = el("div", "pg-panel"), dh = el("div", "pg-ph"), diags = el("div", "diags pg-diags"); dh.append(el("span", "pg-pt", "What the compiler says")); dxPanel.append(dh, diags);
  // preview panel
  const pvPanel = el("div", "pg-panel pg-pv"), ph = el("div", "pg-ph"), pvBody = el("div", "pg-pvbody"), slot = el("div"), empty = el("div", "pg-empty");
  ph.append(el("span", "pg-pt", "Live preview")); empty.innerHTML = "<b>Nothing to show yet</b><p>The document has an error. Fix it using the message on the left and the preview appears here.</p>"; slot.hidden = true; pvBody.append(empty, slot); pvPanel.append(ph, pvBody);
  // set switch + examples
  const setRow = el("div", "pg-set");
  const rebuildChips = () => {
    setRow.replaceChildren(el("span", "pg-lab", "Components"));
    for (const k of ["solidui", "native"]) { const b = el("button", "pgchip" + (k === pgReg ? " on" : ""), regName[k]); b.type = "button"; b.onclick = () => { if (k === pgReg) return; pgReg = k; pgFrame = undefined; slot.replaceChildren(); buildPlayground(); }; setRow.append(b); }
    chipsBox.replaceChildren();
    const list = pgSamples(), first = list.slice(0, 5);
    for (const s of first) { const b = el("button", "pgchip" + (s.i === cur ? " on" : ""), s.name.replace(/ \(component\)$/, "")); b.type = "button"; b.onclick = () => load(s.i); chipsBox.append(b); }
    const more = el("select", "pgmore"); more.append(new Option("More examples…", "")); list.slice(5).forEach((s) => more.append(new Option(s.name.replace(/ \(component\)$/, ""), s.i))); more.onchange = () => more.value && load(+more.value); chipsBox.append(more);
  };
  let cur = pgSamples()[0].i, code0 = SITE.samples[cur].code;
  pgEd = editor(code0, (v) => pgEng.edit(v));
  const table = ALL_MOCKS;
  function engineFor(src) {
    pgEng = engine({ code: src, reg: pgReg, onReport(r) {
      verdict.className = "verdict " + (r.ok ? "ok" : "bad"); verdict.textContent = verdictText(r); renderReport(r, diags);
      if (r.ok && !r.diagnostics.length) diags.append(el("div", "pg-ok", "No problems found. This document is valid for the " + regName[pgReg] + " components."));
      const good = r.ok && r.artifact; slot.hidden = !good; empty.hidden = !!good;
      if (good) { if (!pgFrame) { pgFrame = makeFrame(table, true, pgReg); slot.append(pgFrame.el); } pgFrame.run(r.artifact); }
    } });
  }
  function load(i) { cur = i; code0 = SITE.samples[i].code; pgEd.set(code0); engineFor(code0); pgEng.go(code0); rebuildChips(); }
  reset.onclick = () => { pgEd.set(code0); pgEng.go(code0); }; copy.onclick = () => copyText(copy, pgEd.get()); run.onclick = () => pgEng.go(pgEd.get());
  edPanel.append(eh, pgEd.el); col.append(edPanel, dxPanel); grid.append(col, pvPanel); card.append(head, setRow, grid); pgHost.append(card);
  engineFor(code0); rebuildChips(); pgEng.go(code0);
}


// ---- AI playground: prompt -> model -> Luna JSON -> compiler (fix loop) -> preview + code ----
const aiHost = $("#ai-host");
let aiStarted = false, fitAi = () => {};
const AI_PROMPTS = ["A login form with email, password and a Remember me switch", "A pricing card with three plans and a Choose button on each", "A todo list where I can add and remove items", "A dashboard with three metric cards and a table of recent orders", "A counter with plus, minus and reset buttons", "A signup form with name, email, a country dropdown and a terms checkbox", "A settings page with switches for notifications, dark mode and email updates", "A profile card with an avatar, name, role and a Follow button", "A product page with an image, price, description and an Add to cart button", "A FAQ with four questions, each opening to show its answer"];
const AI_EXAMPLES = ["A login form with email, password and a Remember me switch", "A pricing card with three plans and a Choose button on each", "A todo list where I can add and remove items", "A dashboard with three metric cards and a table of recent orders"];
const ICON_UP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
const ICON_STOP = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>';
const ICON_PLUS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const ICON_EYE = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const ICON_EYE_OFF = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 4.1-4.9M9.9 5.2A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2M1 1l22 22M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
let skillText;
function buildAi() {
  aiHost.replaceChildren();
  const store = (k, v) => { try { return v === undefined ? localStorage.getItem("luna.ai." + k) : v === null ? localStorage.removeItem("luna.ai." + k) : localStorage.setItem("luna.ai." + k, v); } catch { return null; } };
  const card = el("div", "pgcard ai");
  // ---- tabs: Prompt | JSON | Preview
  const tabs = el("div", "ai-tabs"); tabs.setAttribute("role", "tablist");
  const panes = {}, tabBtns = {};
  const showTab = (name) => { for (const k of Object.keys(panes)) { panes[k].hidden = k !== name; tabBtns[k].classList.toggle("on", k === name); tabBtns[k].setAttribute("aria-selected", String(k === name)); } regBox.hidden = name === "prompt"; if (name === "preview" && lastArtifact) showPreview(lastArtifact); };
  for (const [k, label] of [["prompt", "Prompt"], ["json", "JSON"], ["preview", "Preview"]]) { const b = el("button", "", label); b.type = "button"; b.setAttribute("role", "tab"); b.onclick = () => showTab(k); tabBtns[k] = b; tabs.append(b); panes[k] = el("div", "ai-pane"); panes[k].setAttribute("role", "tabpanel"); }
  // ---- composer
  const comp = el("div", "ai-comp");
  const chipModel = el("span", "ai-mchip"), hint = el("span", "ai-hint", "Press Enter to send, Shift+Enter for a new line");
  const eye = el("button", "ai-eye"); eye.type = "button"; eye.setAttribute("aria-label", "Show settings"); eye.setAttribute("aria-expanded", "false"); eye.title = "Show or hide settings: API key, components";
  const head = el("div", "ai-ch"); const lib = el("button", "ai-eye ai-lib"); lib.type = "button"; lib.setAttribute("aria-label", "Example prompts"); lib.title = "Example prompts"; lib.setAttribute("aria-haspopup", "dialog");
  lib.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>';
  eye.style.marginLeft = "0"; lib.style.marginLeft = "auto";
  head.append(chipModel, hint, lib, eye);
  const ta = el("textarea"); ta.rows = 3; ta.placeholder = "Describe the screen you want…"; ta.setAttribute("aria-label", "Prompt");
  const plus = el("button", "ai-sq ai-plus"); plus.type = "button"; plus.innerHTML = ICON_PLUS; plus.title = "Settings: API key and components"; plus.setAttribute("aria-label", "Settings"); plus.setAttribute("aria-expanded", "false");
  const sel = (cls, label) => { const s = el("select", "ai-sel " + cls); s.setAttribute("aria-label", label); return s; };
  const prov = sel("ai-prov", "Platform"), model = sel("ai-model", "Model"), level = sel("ai-level", "Level");
  level.title = "Level: how hard to try. Higher allows more automatic fixes, and more reasoning on GPT-5.";
  for (const [k, p] of Object.entries(PROVIDERS)) prov.append(new Option(p.label, k));
  for (const [k, v] of Object.entries(LEVELS)) level.append(new Option("Level " + v.label, k)); level.value = store("level") && LEVELS[store("level")] ? store("level") : "medium"; level.onchange = () => store("level", level.value);
  const send = el("button", "ai-sq ai-send"); send.type = "button"; send.innerHTML = ICON_UP; send.setAttribute("aria-label", "Generate");
  const right = el("div", "ai-right"); right.append(prov, model, level, send);
  const foot = el("div", "ai-cf"); foot.append(plus, right);
  // settings drawer (opened by +)
  const settings = el("div", "ai-settings"); settings.hidden = true;
  const key = el("input"); key.type = "password"; key.autocomplete = "off"; key.spellcheck = false; key.setAttribute("aria-label", "API key");
  const reveal = el("button", "ai-reveal"); reveal.type = "button"; reveal.innerHTML = ICON_EYE; reveal.setAttribute("aria-label", "Show the key"); reveal.title = "Show or hide the key";
  reveal.onclick = () => { const on = key.type === "password"; key.type = on ? "text" : "password"; reveal.innerHTML = on ? ICON_EYE_OFF : ICON_EYE; reveal.setAttribute("aria-label", on ? "Hide the key" : "Show the key"); };
  const keyBox = el("span", "ai-keybox"); keyBox.append(key, reveal);
  const keyF = el("div", "ai-f"); keyF.append(el("span", "", "API key"), keyBox);
  const rem = el("input"); rem.type = "checkbox"; const remL = el("label", "ai-rem"); remL.append(rem, " Remember on this device");
  let reg = "solidui"; const regBtns = {}; const regBox = el("div", "ai-regbox");
  regBox.classList.add("ai-regseg"); regBox.setAttribute("role", "group"); regBox.setAttribute("aria-label", "Component library");
  for (const k of ["solidui", "native", "luna-ui"]) { const b = el("button", "pgchip" + (k === reg ? " on" : ""), regName[k]); b.type = "button"; b.setAttribute("aria-pressed", String(k === reg)); b.onclick = () => setReg(k); regBtns[k] = b; regBox.append(b); }
  const customF = el("label", "ai-f"); const custom = el("input"); custom.placeholder = "model name"; custom.spellcheck = false; customF.append(el("span", "", "Custom model name"), custom); customF.hidden = true;
  const note = el("p", "ai-note"); note.textContent = "Your key stays in this browser tab and is sent only to the platform you chose, in a request header. Nothing goes to Luna or anyone else. Ollama needs no key.";
  settings.append(keyF, remL, customF, note);
  comp.append(head, ta, settings, foot);
  const dock = el("div", "ai-dock"); dock.append(comp);
  // ---- state of the selectors
  const CUSTOM = "__custom";
  const curModel = () => (model.value === CUSTOM ? custom.value.trim() : model.value);
  const keys = {}; let keyFor;
  const syncModel = () => {
    const p = PROVIDERS[prov.value]; model.replaceChildren(...p.models.map((x) => new Option(x.label, x.id)), new Option("Custom…", CUSTOM));
    const saved = store("model." + prov.value); model.value = saved && [...model.options].some((o) => o.value === saved) ? saved : p.models[0].id;
    refreshUi();
  };
  const refreshUi = () => { customF.hidden = model.value !== CUSTOM; chipModel.textContent = curModel() || "model"; };
  const syncProv = () => {
    const p = PROVIDERS[prov.value]; key.placeholder = p.keyHint || ""; keyF.hidden = remL.hidden = !p.needsKey; syncModel();
  };
  prov.value = store("provider") && PROVIDERS[store("provider")] ? store("provider") : "anthropic"; keyFor = prov.value;
  const savedKey = store("key." + prov.value); if (savedKey) { key.value = savedKey; rem.checked = true; }
  // one key per platform, so a key is never sent to a platform it does not belong to
  prov.onchange = () => { keys[keyFor] = key.value; keyFor = prov.value; const sk = store("key." + keyFor); key.value = keys[keyFor] || sk || ""; rem.checked = !!sk; store("provider", prov.value); syncProv(); };
  model.onchange = () => { if (model.value !== CUSTOM) store("model." + prov.value, model.value); refreshUi(); if (model.value === CUSTOM) { toggleSettings(true); custom.focus(); } };
  custom.oninput = refreshUi;
  rem.onchange = () => store("key." + prov.value, rem.checked ? key.value : null); key.oninput = () => { if (rem.checked) store("key." + prov.value, key.value); };
  const toggleSettings = (open) => { settings.hidden = !open; for (const b of [plus, eye]) b.setAttribute("aria-expanded", String(open)); plus.classList.toggle("on", open); eye.classList.toggle("on", open); eye.innerHTML = open ? ICON_EYE_OFF : ICON_EYE; eye.setAttribute("aria-label", open ? "Hide settings" : "Show settings"); };
  plus.onclick = eye.onclick = () => toggleSettings(settings.hidden);
  eye.innerHTML = ICON_EYE;
  // ---- prompt pane
  const ex = el("div", "ai-chips"); for (const t of AI_EXAMPLES) { const b = el("button", "pgchip", t.length > 44 ? t.slice(0, 42) + "…" : t); b.title = t; b.type = "button"; b.onclick = () => { ta.value = t; ta.focus(); }; ex.append(b); }
  // the conversation: what you asked, how it went, and the attempts behind a "Details" fold
  const chat = el("div", "ai-chat");
  const notice = el("div", "ai-status"); notice.setAttribute("role", "status"); notice.setAttribute("aria-live", "polite");
  let status = notice, log = null;
  const fresh = el("button", "pgchip ai-fresh", "Start over"); fresh.type = "button"; fresh.hidden = true;
  panes.prompt.append(fresh, ex, notice, chat);
  const startTurn = (prompt) => {
    ex.hidden = true; notice.textContent = ""; notice.className = "ai-status";
    const t = el("div", "ai-turn"), u = el("div", "ai-user"), bot = el("div", "ai-status"), det = el("details", "ai-log");
    u.textContent = prompt; bot.setAttribute("role", "status"); bot.setAttribute("aria-live", "polite"); det.hidden = true; det.append(el("summary", "", "Details"));
    t.append(u, bot, det); chat.append(t); status = bot; log = det; t.scrollIntoView({ block: "nearest" });
  };
  // ---- JSON pane
  const codePanel = el("div", "pg-panel"), ch = el("div", "pg-ph"), cbtn = copyBtn(), body = el("div", "ai-code");
  const ct = el("span", "pg-pt"); ct.append("Luna document ", el("em", "", "JSON")); ch.append(ct, cbtn);
  const noDoc = '<div class="pg-empty"><b>No document yet</b><p>Write a prompt on the Prompt tab and press send.</p></div>';
  body.innerHTML = noDoc; codePanel.append(ch, body); panes.json.append(codePanel);
  // ---- Preview pane
  const pvPanel = el("div", "pg-panel pg-pv"), ph = el("div", "pg-ph"), pvBody = el("div", "pg-pvbody"), slot = el("div"), empty = el("div", "pg-empty");
  ph.append(el("span", "pg-pt", "Live preview")); empty.innerHTML = "<b>Nothing to show yet</b><p>The preview appears when the compiler accepts the document.</p>"; slot.hidden = true; pvBody.append(empty, slot); pvPanel.append(ph, pvBody); panes.preview.append(pvPanel);
  const top = el("div", "ai-top"); top.append(tabs, regBox); card.append(top, panes.prompt, panes.json, panes.preview, dock); aiHost.append(card);
  // example prompts: a modal list; picking one puts it in the box
  const modal = el("div", "ai-modal"); modal.hidden = true; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", "Example prompts");
  const mbox = el("div", "ai-mbox"), mhead = el("div", "ai-mhead"), mclose = el("button", "ai-mclose", "×"); mclose.type = "button"; mclose.setAttribute("aria-label", "Close"); mclose.style.marginLeft = "auto";
  mhead.append(el("b", "", "Example prompts"), mclose);
  const mlist = el("div", "ai-mlist");
  const closeModal = () => { modal.hidden = true; lib.focus(); };
  for (const t of AI_PROMPTS) { const b = el("button", "ai-mitem", t); b.type = "button"; b.onclick = () => { ta.value = t; modal.hidden = true; showTab("prompt"); ta.focus(); }; mlist.append(b); }
  mbox.append(mhead, mlist); modal.append(mbox); card.append(modal);
  lib.onclick = () => { modal.hidden = false; mlist.firstChild.focus(); };
  mclose.onclick = closeModal; modal.onclick = (e) => { if (e.target === modal) closeModal(); };
  modal.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); closeModal(); } });
  // the card fills the scroll area exactly: from where it starts to the bottom edge, so no empty strip is left under the prompt box
  const sc = $("#scroll");
  fitAi = () => { if (!card.isConnected || !aiHost.offsetParent) return; const top = card.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop; card.style.minHeight = Math.max(380, sc.clientHeight - top) + "px"; };
  new ResizeObserver(() => fitAi()).observe(sc); addEventListener("resize", () => fitAi()); fitAi(); syncProv(); showTab("prompt");
  // ---- run
  let current = null, frame, frameReg, lastArtifact = null, busy = false, ctl, lastPrompt = "";
  // what each library produced for the prompt, so switching shows the JSON and the preview of the other one without asking again
  const S = Object.fromEntries(Object.keys(MANIFEST_FILE).map((k) => [k, { current: null, doc: null, artifact: null }]));
  const offer = () => { const other = regName[reg]; const mk = () => { const b = el("button", "pgchip on", `Generate with ${other}`); b.type = "button"; b.onclick = () => { if (!busy) run(lastPrompt); }; return b; };
    const note = (b) => { const w = el("div", "ai-offer"); w.append(el("p", "", lastPrompt ? `Nothing for ${other} yet. The same prompt, written with ${other}'s components:` : `Nothing for ${other} yet.`)); if (lastPrompt) w.append(b); return w; };
    body.replaceChildren(note(mk())); empty.replaceChildren(note(mk())); };
  function setReg(k) {
    if (k === reg || busy) return;
    S[reg].current = current; reg = k; current = S[k].current;
    for (const [kk, bb] of Object.entries(regBtns)) { bb.classList.toggle("on", kk === k); bb.setAttribute("aria-pressed", String(kk === k)); }
    fresh.hidden = !current && !S.solidui.current && !S.native.current;
    if (S[k].doc) showDoc(S[k].doc); else if (lastPrompt) { body.innerHTML = noDoc; } else body.innerHTML = noDoc;
    showPreview(S[k].artifact);
    if (!S[k].doc) { empty.hidden = false; slot.hidden = true; if (lastPrompt) offer(); }
    ta.placeholder = current ? "Change something… (for example: make the button red, add a title)" : "Describe the screen you want…";
  }
  const showDoc = (doc) => { const pretty = (() => { try { return JSON.stringify(JSON.parse(doc), null, 2); } catch { return doc; } })(); body.innerHTML = ""; const pre = el("pre"), code = el("code"); code.innerHTML = highlight(pretty); pre.append(code); body.append(pre); cbtn.onclick = () => copyText(cbtn, pretty); };
  function showPreview(artifact) { lastArtifact = artifact; slot.hidden = !artifact; empty.hidden = !!artifact; if (!artifact) return; if (!frame || frameReg !== reg) { slot.replaceChildren(); frame = makeFrame(ALL_MOCKS, true, reg); frameReg = reg; slot.append(frame.el); } frame.run(artifact); }
  const addStep = (s) => { log.hidden = false; log.querySelector("summary").textContent = `Details: ${s.attempt} attempt${s.attempt > 1 ? "s" : ""}`; const d = el("div", "ai-step " + (s.ok ? "ok" : "bad")); d.append(el("b", "", `Attempt ${s.attempt}`), el("span", "", s.ok ? " ✓ " + s.text : " ✗"));
    if (!s.ok) d.append(el("pre", "", s.text)); log.append(d); };
  const setBusy = (b) => { busy = b; send.innerHTML = b ? ICON_STOP : ICON_UP; send.setAttribute("aria-label", b ? "Stop" : "Generate"); send.classList.toggle("busy", b); };
  const say = (cls, t) => { status.className = "ai-status " + cls; status.textContent = t; };
  async function run(over) {
    if (busy) { ctl?.abort(); return; }
    status = notice;
    const prompt = (over ?? ta.value).trim(); if (!prompt) return say("bad", "Write a prompt first.");
    const p = PROVIDERS[prov.value], mid = curModel();
    if (!mid) { toggleSettings(true); custom.focus(); return say("bad", "Type the model name in Settings (+)."); }
    if (p.needsKey && !key.value.trim()) { toggleSettings(true); key.focus(); return say("bad", `Paste your ${p.vendor} API key in Settings (+). It stays in this tab.`); }
    setBusy(true); ctl = new AbortController(); startTurn(prompt); ta.value = ""; let sent = false; say("", "Asking " + mid + "…");
    try {
      skillText ??= await (await fetch("SKILL.md")).text();
      manifests[reg] ??= await (await fetch(MANIFEST_FILE[reg])).text();
      const registryId = REGISTRY_ID[reg];
      const ask = makeAsk({ provider: prov.value, model: mid, key: key.value.trim(), effort: level.value, system: systemPrompt(skillText, manifests[reg], registryId), signal: ctl.signal });
      const r = await generate({ prompt, current, ask, maxFixes: LEVELS[level.value].fixes, compile: (d) => compile(d, reg), onStep: (s) => { addStep(s); say("", s.ok ? "Done." : `Attempt ${s.attempt} had errors. Asking the model to fix them…`); } });
      sent = true; lastPrompt = prompt; S[reg].doc = r.doc || null; S[reg].artifact = null;
      if (r.doc) showDoc(r.doc);
      log.open = !r.ok;
      if (r.ok) {
        current = r.doc; S[reg].current = r.doc; S[reg].artifact = r.report.artifact; fresh.hidden = false; showPreview(r.report.artifact); ta.placeholder = "Change something… (for example: make the button red, add a title)";
        say("ok", r.attempts === 1 ? "Valid on the first try." : `Valid after ${r.attempts - 1} automatic fix${r.attempts > 2 ? "es" : ""}.`); showTab("preview");
      } else { showPreview(null); say("bad", `The model could not produce a valid document in ${r.attempts} attempts. The last one is on the JSON tab; the errors are below.`); }
    } catch (e) {
      say("bad", e.name === "AbortError" ? "Stopped." : "Could not reach the model: " + (e.message || e) + (prov.value === "ollama" ? " Is Ollama running, with OLLAMA_ORIGINS allowing this page?" : ""));
    } finally { if (!sent && !ta.value) ta.value = prompt; setBusy(false); }
  }
  send.onclick = () => run();
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); run(); } });
  fresh.onclick = () => { current = null; lastPrompt = ""; for (const k of Object.keys(S)) S[k] = { current: null, doc: null, artifact: null }; fresh.hidden = true; ex.hidden = false; chat.replaceChildren(); status = notice; say("", ""); ta.placeholder = "Describe the screen you want…"; body.innerHTML = noDoc; showPreview(null); showTab("prompt"); };
}

// ---- routing, crumbs, right rail ----
const links = $$(".nav a[data-v]");
const order = links.filter((a) => !a.dataset.skip).map((a) => a.dataset.v);
const chevron = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>';
const homeIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>';
function route() {
  let v = location.hash.replace(/^#\/?/, "") || "overview";
  if (!$(`[data-page="${v}"]`)) v = "notfound";
  const page = $(`[data-page="${v}"]`);
  $$(".page").forEach((p) => p.classList.toggle("on", p === page));
  links.forEach((a) => { const on = a.dataset.v === v; a.classList.toggle("on", on); if (on) { const dd = a.closest("details"); $$("details.acc>summary").forEach((sm) => sm.classList.toggle("on", !!dd && sm.parentElement === dd)); if (!dd) a.scrollIntoView({ block: "nearest" }); } });
  const title = page.dataset.title || "Not found", cat = page.dataset.cat;
  $("#crumbs").innerHTML = `<a href="#/overview" aria-label="Overview">${homeIcon}</a>${cat ? chevron + `<span>${cat}</span>` : ""}${chevron}<b>${title}</b>`;
  // previous / next in sidebar order
  const i = order.indexOf(v), pn = $("#pn"); pn.replaceChildren();
  if (i >= 0 && v !== "overview") {
    const mk = (x, lab) => { const a = el("a", "", lab); a.href = "#/" + x; return a; }, t = (x) => links.find((a) => a.dataset.v === x).dataset.title;
    const pv = order[i - 1], nx = order[i + 1];
    pn.append(pv && pv !== "overview" ? mk(pv, "← " + t(pv)) : el("span"), nx ? mk(nx, t(nx) + " →") : el("span"));
  }
  // right rail: on this page + quick info
  const rail = $("#rail"); rail.replaceChildren();
  const heads = $$(".prose h2, .sech h2, h2.rh, .cat-grp.rh", page);
  if (heads.length > 1) {
    const h5 = el("h5", "", "On this page"); h5.append(el("span", "pill", String(heads.length))); rail.append(h5);
    const label = (h) => ([...h.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim() || h.querySelector("span")?.textContent || h.textContent).trim();
    heads.forEach((h, k) => { const a = el("a", h.tagName === "H3" ? "l3" : "", label(h)); if (h.dataset.count) a.append(el("span", "pill", h.dataset.count)); a.href = "javascript:void 0"; a.onclick = () => h.scrollIntoView({ behavior: "smooth", block: "start" }); if (k === 0) a.classList.add("on"); rail.append(a); });
  }
  $("#fpath").textContent = page.dataset.path || ""; $("#fpath").hidden = !page.dataset.path;
  const pnb = $(".pnb", page);
  if (pnb && page.dataset.set) {
    const mine = order.filter((x) => x.startsWith(`components/${page.dataset.set}/`)), k = mine.indexOf(v), arrow = (d) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${d}"/></svg>`;
    pnb.innerHTML = ""; const mk = (x, d, lab) => { const b = el("a", "sq"); b.setAttribute("aria-label", lab); b.innerHTML = arrow(d); if (x) b.href = "#/" + x; else b.classList.add("off"); pnb.append(b); };
    mk(mine[k - 1], "m15 18-6-6 6-6", "Previous component"); mk(mine[k + 1], "m9 18 6-6-6-6", "Next component");
  }
  const qi = $(".railx", page); if (qi) { const d = el("div", "qi"); d.innerHTML = qi.innerHTML; rail.append(d); }
  $("#app").classList.remove("open");
  $("#scroll").scrollTo(0, 0);
  document.title = title + " | Luna";
  if (v === "playground" && !pgStarted) { pgStarted = true; buildPlayground(); }
  document.body.classList.toggle("ai-on", v === "ai");
  if (v === "ai" && !aiStarted) { aiStarted = true; buildAi(); }
  if (v === "ai") requestAnimationFrame(() => fitAi());
}
addEventListener("hashchange", route);
// rail highlight while scrolling
$("#scroll").addEventListener("scroll", () => {
  const page = $(".page.on"); if (!page) return;
  const heads = $$(".prose h2, .sech h2, h2.rh, .cat-grp.rh", page), rl = $$("#rail a"); if (!rl.length) return;
  let cur = 0; heads.forEach((h, k) => { if (h.getBoundingClientRect().top < 140) cur = k; });
  rl.forEach((a, k) => a.classList.toggle("on", k === cur));
}, { passive: true });
route();

// ---- search + filters ----
const search = $("#q");
search.addEventListener("input", () => {
  const q = search.value.trim().toLowerCase();
  $$(".nav a[data-q]").forEach((a) => a.classList.toggle("hide", !!q && !a.dataset.q.includes(q)));
  $("#nav").classList.toggle("searching", !!q); $$("details.acc").forEach((d) => (d.open = !!q));
  $$(".nav .sec").forEach((h) => { const own = h.dataset.grp; const any = $$(`.nav a[data-grp="${own}"]:not(.hide)`).length; h.classList.toggle("hide", !!q && !any && own !== "registry"); });
  $$(".nav .cat").forEach((h) => { let n = h.nextElementSibling, any = false; while (n && !n.classList.contains("cat")) { if (n.matches("a:not(.hide)")) any = true; n = n.nextElementSibling; } h.classList.toggle("hide", !!q && !any); });
});
search.addEventListener("keydown", (e) => { if (e.key === "Enter") { const a = $(".nav a[data-q]:not(.hide)"); if (a) { location.hash = a.getAttribute("href"); search.blur(); } } });
addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); search.focus(); search.select(); } });
$$("[data-filter]").forEach((inp) => inp.addEventListener("input", () => { const q = inp.value.trim().toLowerCase(); $$(".page.on .card[data-q], .page.on .cat-wrap[data-q]").forEach((c) => c.classList.toggle("hide", !!q && !c.dataset.q.includes(q))); }));

// ---- chrome ----
const root = document.documentElement;
const saved = (() => { try { return localStorage.getItem("luna-theme"); } catch { return null; } })();
root.dataset.theme = saved || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"); root.dataset.preset = "ink";
$("#theme").onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("luna-theme", root.dataset.theme); } catch {} frames.forEach((f) => f.theme()); };
$("#toggle").onclick = () => $("#app").classList.toggle("collapsed");
$("#menu").onclick = () => $("#app").classList.toggle("open");
$(".scrim").onclick = () => $("#app").classList.remove("open");
document.addEventListener("click", (e) => { const ib = e.target.closest(".imp-copy"); if (ib) { navigator.clipboard?.writeText(ib.dataset.copy); ib.classList.add("done"); setTimeout(() => ib.classList.remove("done"), 1200); } });
document.addEventListener("click", async (e) => { const b = e.target.closest(".cb button, .cb .cbtn"); if (!b || !b.closest(".code")) return; const pre = b.closest(".code").querySelector("pre"); if (pre) copyText(b, pre.textContent); });

// sidebar accordions: opening one closes the other
$$("details.acc").forEach((d) => d.addEventListener("toggle", () => { if (d.open) $$("details.acc").forEach((o) => { if (o !== d) o.open = false; }); }));
// static tabs on component pages that have no live Luna preview
$$(".stabs").forEach((box) => { const bs = $$(".tabs button", box), ps = $$(".sp", box); bs.forEach((b, i) => (b.onclick = () => { bs.forEach((x, j) => x.classList.toggle("on", i === j)); ps.forEach((p, j) => (p.hidden = i !== j)); })); });

$$("details.acc>summary").forEach((sm) => sm.addEventListener("click", (e) => { e.preventDefault(); location.hash = "#/components/" + sm.parentElement.dataset.set; }));
