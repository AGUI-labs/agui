// AGUI developer tools, in `agui dev` only (a built site never has them): a toolbar at the bottom left, and one window per tool.
//   Errors              the compiler's messages when a save has errors (the page keeps its last good version)
//   Server calls        every resource and mutation: request, answer, time, size, what the cache did; the cache itself
//   Reactivity graph    what writes each state (events, resources, mutations) and what reads it (components, props); click a
//                       state to see and change its value
//   Components          the tree the page drew; hover a row to find it on the page, click it for its props
//   Events              what the person did: component, event, payload
// It reads the page through `app.debug` (packages/web/src/host.js). Everything it shows is set as text, never as HTML.
//
//   attach({ getApp: () => app })  ->  { errors(text | null) }

const CSS = `
:host { all: initial; }
* { box-sizing: border-box; }
::selection { background: rgba(155, 130, 255, .45); color: #fff; } /* the violet of the AGUI mark, not the page's own */
[hidden] { display: none !important; } /* the window and the outline are display: flex/block, which would beat the attribute */
.bar { position: fixed; left: 12px; bottom: 12px; z-index: 2147483647; display: flex; align-items: center; gap: 2px; padding: 5px 6px;
  border-radius: 8px; background: #1f2125; border: 1px solid #34373d; box-shadow: 0 6px 24px rgba(0,0,0,.35); font: 12px/1 ui-sans-serif, system-ui, sans-serif; }
.ic { position: relative; width: 34px; height: 30px; display: grid; place-items: center; border-radius: 5px; border: 1.5px solid transparent;
  background: none; color: #a9adb6; cursor: pointer; padding: 0; }
.ic:hover { color: #fff; background: #2b2e33; }
.ic.on { color: #fff; border-color: #5b8def; background: #23272e; }
.ic svg { width: 17px; height: 17px; }
.ic .b { position: absolute; top: 1px; right: 1px; min-width: 15px; height: 15px; padding: 0 4px; border-radius: 4px; background: #3a3e45; color: #e5e7eb; font: 600 9px/15px ui-sans-serif, system-ui, sans-serif; }
.ic .b.bad { background: #dc2626; color: #fff; }
.ic .b.busy { background: #d97706; color: #fff; }
.sep { width: 1px; height: 18px; background: #3a3e45; margin: 0 6px; }
.ver { display: flex; align-items: center; gap: 7px; padding: 0 6px 0 2px; }
.ver svg { width: 20px; height: 20px; }
.ver.btnish { border: 0; background: none; cursor: pointer; padding: 4px 6px; border-radius: 5px; }
.ver.btnish:hover { background: #2b2e33; }
.ic.x { width: 26px; margin-left: 2px; }
.ic.x svg { width: 14px; height: 14px; }
.ver .v { white-space: nowrap; color: #8b9099; font: 500 11px/1 ui-monospace, Menlo, monospace; }
.win { position: fixed; left: 12px; bottom: 56px; z-index: 2147483646; width: min(920px, calc(100vw - 24px)); height: min(560px, calc(100vh - 80px));
  display: flex; flex-direction: column; border-radius: 6px; overflow: hidden; background: #26282c; color: #e3e5e8; border: 1px solid #34373d;
  box-shadow: 0 18px 50px rgba(0,0,0,.45); font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; }
.win.big { width: calc(100vw - 24px); height: calc(100vh - 80px); }
.head { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: #1f2125; border-bottom: 1px solid #34373d; flex: none; }
.head .title { display: flex; align-items: center; gap: 8px; font: 500 13px/1 ui-sans-serif, system-ui, sans-serif; color: #f3f4f6; white-space: nowrap; }
.head .title svg { width: 15px; height: 15px; color: #8fb3ff; }
.head input { flex: 1; max-width: 300px; padding: 6px 10px; border-radius: 4px; border: 1px solid #3a3e45; background: #2b2e33; color: #eee; font: 12px ui-sans-serif, system-ui, sans-serif; outline: none; }
.head input:focus { border-color: #5b8def; }
.grow { flex: 1; }
.muted { color: #8b9099; }
.pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 4px; background: #2f3238; color: #d1d5db; font: 600 11px/1 ui-sans-serif, system-ui, sans-serif; }
.pill i { width: 7px; height: 7px; border-radius: 2px; display: inline-block; }
.btn { padding: 5px 9px; border-radius: 4px; border: 1px solid #3a3e45; background: #2b2e33; color: #e5e7eb; font: 500 11px/1 ui-sans-serif, system-ui, sans-serif; cursor: pointer; }
.btn:hover { border-color: #5b8def; }
.btn svg { width: 14px; height: 14px; display: block; }
.body { flex: 1; min-height: 0; display: flex; }
.list { width: 36%; min-width: 260px; overflow: auto; border-right: 1px solid #34373d; background: #222428; }
.detail { flex: 1; overflow: auto; padding: 12px 14px; min-width: 0; }
.scroll { flex: 1; overflow: auto; min-width: 0; position: relative; }
.empty { height: 100%; display: grid; place-items: center; color: #8b9099; padding: 16px; text-align: center; }
.item { padding: 7px 12px; border-bottom: 1px solid #2d3035; cursor: pointer; }
.item:hover, .item.sel { background: #2c3036; }
.item .l1 { display: flex; gap: 8px; align-items: center; white-space: nowrap; overflow: hidden; }
.item .l2 { color: #8b9099; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.m { font-weight: 700; color: #93c5fd; }
.ok { color: #86efac; } .no { color: #fca5a5; } .mid { color: #fcd34d; }
.k { color: #c4b5fd; }
pre { margin: 6px 0 12px; padding: 8px 10px; border-radius: 4px; background: #1c1e21; white-space: pre-wrap; word-break: break-word; max-height: 260px; overflow: auto; }
h4 { margin: 10px 0 4px; font: 600 11px/1 ui-sans-serif, system-ui, sans-serif; color: #8b9099; text-transform: uppercase; letter-spacing: .04em; }
.err { padding: 12px 14px; white-space: pre-wrap; overflow-wrap: anywhere; color: #ffd7d7; overflow: auto; flex: 1; }
.tree .row { display: flex; align-items: center; gap: 6px; padding: 3px 8px; white-space: nowrap; cursor: default; }
.tree .row:hover, .tree .row.sel { background: #2c3036; }
.tree .tw { width: 12px; color: #8b9099; cursor: pointer; text-align: center; }
.tree .dot { width: 7px; height: 7px; border-radius: 2px; background: #5b8def; flex: none; }
.tree .dot.el { background: #6b7280; }
.tree .nm { font-weight: 700; color: #e5e7eb; }
.tree .nm.el { font-weight: 400; color: #9ca3af; }
.tree .hint { color: #8b9099; overflow: hidden; text-overflow: ellipsis; }
.graph { position: relative; display: grid; grid-template-columns: repeat(3, minmax(170px, 1fr)); gap: 64px; padding: 14px 16px; min-height: 100%; min-width: 640px; }
.graph svg { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
.col h4 { margin: 0 0 8px; }
.gn { position: relative; margin-bottom: 8px; padding: 6px 9px; border-radius: 4px; background: #1e2023; border: 1px solid #34373d; border-left: 3px solid #888; cursor: pointer; }
.gn:hover { border-color: #5b8def; }
.gn.sel { border-color: #5b8def; background: #232a38; }
.gn.dim { opacity: .3; }
.gn .a { font-weight: 700; color: #f3f4f6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gn .b { color: #8b9099; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.c-state { border-left-color: #5b8def; } .c-res { border-left-color: #a78bfa; } .c-ev { border-left-color: #4ade80; } .c-rd { border-left-color: #f59e0b; }
textarea { width: 100%; min-height: 90px; background: #1c1e21; color: #eee; border: 1px solid #3a3e45; border-radius: 4px; font: inherit; padding: 8px; }
.note { position: absolute; left: 12px; bottom: 10px; padding: 6px 10px; border-radius: 4px; background: #1f2125; border: 1px solid #34373d; color: #9ca3af; }
.hl { position: fixed; z-index: 2147483645; pointer-events: none; border: 2px solid #5b8def; background: rgba(91,141,239,.12); border-radius: 3px; }
.hl span { position: absolute; left: -2px; top: -20px; padding: 2px 6px; background: #5b8def; color: #fff; font: 600 11px/1.3 ui-sans-serif, system-ui, sans-serif; border-radius: 3px; white-space: nowrap; }
table { width: 100%; border-collapse: collapse; }
td, th { text-align: left; padding: 6px 12px; border-bottom: 1px solid #2d3035; vertical-align: top; }
th { position: sticky; top: 0; background: #26282c; color: #8b9099; font-weight: 500; }
`;

const ICONS = {
  // our own drawings, one idea each
  errors: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/>', // a stop sign: something did not compile
  server: '<path d="M7 20V5M3.5 8.5 7 5l3.5 3.5"/><path d="M17 4v15M13.5 15.5 17 19l3.5-3.5"/>', // a request goes up, its answer comes down
  graph: '<rect x="2" y="3" width="5" height="5" rx="1"/><rect x="2" y="16" width="5" height="5" rx="1"/><circle cx="12" cy="12" r="2.8"/><rect x="17" y="3" width="5" height="5" rx="1"/><rect x="17" y="16" width="5" height="5" rx="1"/><path d="M7 6.5l2.8 3.6M7 17.5l2.8-3.6M14.2 10.1 17 6.5M14.2 13.9 17 17.5"/>', // writes -> a state -> reads
  tree: '<rect x="3" y="3.5" width="18" height="17" rx="1.5"/><rect x="7" y="8" width="10" height="4" rx="1"/><path d="M7 16h6"/>', // a component holding others
  events: '<path d="M5 3.5 18.5 10l-5.8 1.7L10 17.5 5 3.5z"/><path d="m13 12 5 5"/>', // a pointer: what the person did
  max: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
};
/** the AGUI mark (docs/assets/agui-mark-dark.svg): the A with its violet tick */
const LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none"><defs><mask id="agui-dt-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><rect width="200" height="200" fill="#fff"/><path d="M60 111 L92 140 L172 63" stroke="#000" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><path d="M27 172 L95 24 L164 172" stroke="#F4F2F7" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" mask="url(#agui-dt-cut)"/><path d="M60 111 L92 140 L172 63" stroke="#9B82FF" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function logo() { const t = document.createElement("template"); t.innerHTML = LOGO; return /** @type {Node} */ (t.content.firstChild); } // fixed markup from this file
/** @param {keyof typeof ICONS} n */
function icon(n) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
  s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
  s.innerHTML = ICONS[n]; // fixed markup from this file, never page data
  return s;
}
/** @param {string} tag @param {Record<string, any>} [attrs] @param {(Node | string | null | undefined | false)[]} [kids] */
function h(tag, attrs = {}, kids = []) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of kids) if (c !== null && c !== undefined && c !== false) el.append(typeof c === "string" ? document.createTextNode(c) : c);
  return el;
}
const json = (/** @type {unknown} */ v, /** @type {number} */ indent = 0) => { try { return JSON.stringify(v, null, indent) ?? String(v); } catch { return String(v); } };
const pretty = (/** @type {string} */ text) => { try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text; } };
const short = (/** @type {string} */ s, n = 120) => (s.length > n ? s.slice(0, n) + "…" : s);
const clock = (/** @type {number} */ t) => new Date(t).toLocaleTimeString([], { hour12: false }) + "." + String(t % 1000).padStart(3, "0");
const age = (/** @type {number} */ ms) => (ms < 1000 ? "just now" : ms < 60000 ? Math.round(ms / 1000) + "s ago" : Math.round(ms / 60000) + "m ago");

/** @param {{ getApp: () => any }} o */
export function attach(o) {
  const hostEl = document.createElement("agui-devtools");
  const shadow = hostEl.attachShadow({ mode: "open" });
  const style = document.createElement("style"); style.textContent = CSS;
  shadow.append(style);
  document.documentElement.append(hostEl);

  const KEY = "agui-devtools";
  /** @type {{ open: string | null, big: boolean, hidden: boolean }} */
  let ui = { open: null, big: false, hidden: false };
  try { Object.assign(ui, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { /* start closed */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ui)); } catch { /* no storage */ } };

  /** a request and its answer, as one call @type {{ t: number, kind: string, name: string, method: string, url: string, done: boolean, ok?: boolean, ms?: number, size?: number, body?: string, answer?: string, error?: string, cache?: string }[]} */
  let calls = [];
  /** @type {{ t: number, e: Record<string, any> }[]} */
  let events = [];
  /** @type {string | null} */ let errorText = null;
  /** @type {string} */ let version = "";
  /** @type {any} */ let app = null;
  let unsub = () => {};
  let selCall = -1, filter = "", editing = false, editError = "";
  /** @type {string | null} */ let selState = null;
  /** @type {number | null} */ let selNode = null;
  /** collapsed tree rows, by live node id @type {Set<number>} */
  const closed = new Set();

  const hl = h("div", { class: "hl", hidden: true }, [h("span")]);
  const bar = h("div", { class: "bar" });
  const win = h("div", { class: "win", hidden: true });
  shadow.append(hl, win, bar);

  fetch("/__agui/status").then((r) => r.json()).then((s) => { version = s.agui || ""; draw(); }, () => {});

  /** @param {Record<string, any>} e */
  function record(e, t = Date.now()) {
    if (e.kind === "fetch") { if (!e.shared) calls.unshift({ t, kind: "resource", name: e.resource, method: "GET", url: e.url, done: false }); }
    else if (e.kind === "answer") {
      const c = calls.find((x) => x.kind === "resource" && x.url === e.url && !x.done);
      if (c) Object.assign(c, { done: true, ok: e.ok, ms: e.ms, size: e.size, answer: e.answer, error: e.error });
    } else if (e.kind === "cache") calls.unshift({ t, kind: "cache", name: e.resource, method: "GET", url: e.url, done: true, ok: true, cache: e.fresh ? "fresh in the cache: no request" : "shown from the cache, fetched again behind it" });
    else if (e.kind === "mutation") calls.unshift({ t, kind: "mutation", name: e.mutation, method: e.method, url: e.url, done: true, ok: e.ok, ms: e.ms, body: e.body, answer: e.answer, error: e.error });
    else if (e.kind === "event") events.unshift({ t, e });
    calls = calls.slice(0, 300); events = events.slice(0, 300);
  }
  function bind() {
    const a = o.getApp();
    if (a === app) return;
    unsub(); app = a; selNode = null; editing = false;
    unsub = a?.debug ? a.debug.on((/** @type {Record<string, any>} */ e) => { record(e); if (e.kind === "render" && editing) return; later(); }) : () => {};
    if (!calls.length && a?.debug?.cache?.recent) for (const x of a.debug.cache.recent) record(x.e, x.t);
    draw();
  }
  let queued = false;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  setInterval(bind, 400);
  // Esc closes the open tool (not while typing in the page)
  addEventListener("keydown", (e) => { if (e.key === "Escape" && ui.open && (e.composedPath()[0] === document.body || shadow.contains(/** @type {Node} */ (e.composedPath()[0])))) { ui.open = null; editing = false; save(); draw(); } });

  function rectOf(/** @type {Node | undefined} */ el) {
    if (!el || !(el instanceof Element || el instanceof Text)) return null;
    const range = document.createRange(); range.selectNodeContents(el);
    const r = el instanceof Element && getComputedStyle(el).display !== "contents" ? el.getBoundingClientRect() : range.getBoundingClientRect();
    return r.width || r.height ? r : null;
  }
  function highlight(/** @type {any} */ n) {
    const r = n && rectOf(n.el);
    if (!r) { hl.hidden = true; return; }
    Object.assign(hl.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    /** @type {HTMLElement} */ (hl.firstChild).textContent = n.name || "text";
    hl.hidden = false;
  }

  // ---- the windows ----
  /** @param {keyof typeof ICONS} ic @param {string} title @param {(Node | null | false)[]} extra @param {Node} body */
  function frame(ic, title, extra, body) {
    win.className = "win" + (ui.big ? " big" : "");
    win.replaceChildren(
      h("div", { class: "head" }, [h("span", { class: "title" }, [icon(ic), title]), ...extra, h("span", { class: "grow" }),
        h("button", { class: "btn", title: ui.big ? "Smaller" : "Bigger", onclick: () => { ui.big = !ui.big; save(); draw(); } }, [icon("max")]),
        h("button", { class: "btn", title: "Close", onclick: () => { ui.open = null; save(); draw(); } }, [icon("close")])]),
      body);
  }
  const search = (/** @type {string} */ placeholder) => {
    const i = /** @type {HTMLInputElement} */ (h("input", { placeholder, value: filter }));
    i.addEventListener("input", () => { filter = i.value; draw(); const again = /** @type {HTMLInputElement | null} */ (shadow.querySelector(".head input")); again?.focus(); again?.setSelectionRange(filter.length, filter.length); });
    return i;
  };

  function errorsWin() {
    frame("errors", "Errors", [], errorText ? h("div", { class: "err" }, [errorText]) : h("div", { class: "empty" }, ["No errors: every page compiles."]));
  }

  function serverWin() {
    const cache = app?.debug?.cache;
    const shown = calls.filter((c) => !filter || (c.name + " " + c.url).toLowerCase().includes(filter.toLowerCase()));
    const list = h("div", { class: "list" }, shown.length ? shown.map((c, i) => h("div", { class: "item" + (i === selCall ? " sel" : ""), onclick: () => { selCall = i; draw(); } }, [
      h("div", { class: "l1" }, [h("span", { class: "m" }, [c.method]), h("span", {}, [short(c.url, 60)])]),
      h("div", { class: "l2" }, [h("span", { class: !c.done ? "mid" : c.kind === "cache" ? "mid" : c.ok ? "ok" : "no" }, [!c.done ? "on its way" : c.kind === "cache" ? "cache" : c.ok ? "ok" : "failed"]),
        `  ${c.kind} ${c.name}` + (c.ms !== undefined ? `  ${c.ms} ms` : "") + "  " + clock(c.t)]),
    ])) : [h("div", { class: "empty" }, ["No server calls yet. A resource is fetched when its page opens, a mutation when a button runs it."])]);
    const c = shown[selCall];
    const detail = h("div", { class: "detail" }, c ? [
      h("div", { class: "l1" }, [h("span", { class: "m" }, [c.method]), " ", c.url]),
      h("h4", {}, ["What"]), h("div", {}, [`${c.kind} "${c.name}"` + (c.cache ? ": " + c.cache : c.done ? (c.ok ? `: answered in ${c.ms} ms` + (c.size !== undefined ? `, ${c.size} bytes` : "") : ": failed") : ": on its way")]),
      c.kind === "mutation" && c.ok ? h("div", { class: "muted" }, ["The answers under its path are old now: those on screen were fetched again."]) : null,
      c.body ? h("h4", {}, ["Request body"]) : null, c.body ? h("pre", {}, [pretty(c.body)]) : null,
      c.error ? h("h4", {}, ["Error"]) : null, c.error ? h("pre", { class: "no" }, [c.error]) : null,
      c.answer ? h("h4", {}, ["Answer"]) : null, c.answer ? h("pre", {}, [pretty(c.answer)]) : null,
    ] : [
      h("h4", {}, [`Cache: ${cache ? cache.entries.size : 0} answer(s)`]),
      ...(cache ? [...cache.entries.entries()].map(([url, e]) => h("div", { style: "margin:6px 0" }, [h("div", {}, [url]), h("div", { class: "muted" }, [e.flight ? "loading…" : e.body === null ? "no answer" : `${e.at === 0 ? "made old by a mutation" : "answered " + age(Date.now() - e.at)}, ${e.body.length} bytes`])])) : []),
      cache && cache.entries.size ? h("button", { class: "btn", onclick: () => { cache.entries.clear(); draw(); } }, ["Empty the cache"]) : null,
      h("div", { class: "muted", style: "margin-top:14px" }, ["Select a call to see its request and answer."]),
    ]);
    frame("server", "Server calls", [search("Filter by name or URL"), calls.length ? h("button", { class: "btn", onclick: () => { calls = []; selCall = -1; draw(); } }, ["Clear"]) : null], h("div", { class: "body" }, [list, detail]));
  }

  /** what writes and reads each state: events, resources and mutations write; component props, texts and conditions read */
  function graphData() {
    const art = app?.debug?.artifact || {};
    const states = Object.keys(art.state || {});
    /** @type {{ id: string, cls: string, a: string, b: string, to: string[] }[]} */
    const writers = [];
    const targets = (/** @type {any[]} */ acts, /** @type {string[]} */ out = []) => {
      for (const a of acts || []) {
        if (typeof a?.target === "string") out.push(a.target);
        if (a?.action === "mutation.run" && art.mutations?.[a.mutation]) out.push("mutation:" + a.mutation);
        if (a?.action === "resource.refetch") out.push("resource:" + a.resource);
      }
      return out;
    };
    (art.nodes || []).forEach((/** @type {any} */ n, /** @type {number} */ i) => {
      for (const [ev, acts] of Object.entries(n.on || {})) {
        const to = targets(/** @type {any[]} */ (acts));
        if (to.length) writers.push({ id: `ev:${i}:${ev}`, cls: "c-ev", a: `${n.name || n.tag || "node"}.${ev}`, b: "event", to });
      }
    });
    const fields = (/** @type {any} */ r) => [r.into, ...Object.keys(r.fields || {}), r.loading, r.error].filter((x) => typeof x === "string");
    for (const [name, r] of Object.entries(art.resources || {})) writers.push({ id: "resource:" + name, cls: "c-res", a: name, b: "resource GET " + short(String(/** @type {any} */ (r).url), 40), to: fields(r) });
    for (const [name, m] of Object.entries(art.mutations || {})) writers.push({ id: "mutation:" + name, cls: "c-res", a: name, b: `mutation ${/** @type {any} */ (m).method} ` + short(String(/** @type {any} */ (m).url), 36), to: [...fields(m), ...targets(/** @type {any} */ (m).then)] });
    // readers, one per artifact node and what it drives (a list's copies count once)
    const tree = app?.debug?.tree?.() || [];
    /** @type {Map<number, string>} */ const nameOf = new Map();
    const walk = (/** @type {any} */ n, /** @type {string} */ owner) => { const me = n.kind === "component" ? n.name : n.kind === "element" ? owner + " <" + n.name + ">" : owner; nameOf.set(n.id, me); for (const k of n.kids) walk(k, n.kind === "component" ? n.name : owner); };
    for (const n of tree) walk(n, "page");
    /** @type {Map<string, { id: string, cls: string, a: string, b: string, from: Set<string>, n: number }>} */
    const readers = new Map();
    for (const r of app?.debug?.reads?.() || []) {
      const id = `rd:${r.src}:${r.what}`;
      const x = readers.get(id) || { id, cls: "c-rd", a: (nameOf.get(r.node) || art.nodes?.[r.src]?.name || "<" + (art.nodes?.[r.src]?.tag || "node") + ">") + (r.shown ? "" : " (hidden)"), b: r.what === "text" ? "text" : r.what === "visible" ? "shown when" : r.what === "each" ? "list of" : "prop " + r.what, from: new Set(), n: 0 };
      x.from.add(r.state); x.n++; readers.set(id, x);
    }
    return { states, writers, readers: [...readers.values()] };
  }

  function graphWin() {
    const { states, writers, readers } = graphData();
    const f = filter.toLowerCase();
    const match = (/** @type {string} */ s) => !f || s.toLowerCase().includes(f);
    // a state shows when it, or something that writes or reads it, matches the filter
    const keep = new Set(states.filter((s) => match(s) || writers.some((w) => w.to.includes(s) && match(w.a)) || readers.some((r) => r.from.has(s) && match(r.a))));
    const ws = writers.filter((w) => w.to.some((s) => keep.has(s)) || (w.to.some((s) => s.startsWith("mutation:") || s.startsWith("resource:")) && match(w.a)));
    const rs = readers.filter((r) => [...r.from].some((s) => keep.has(s)));
    const touches = (/** @type {string} */ s) => !selState || s === selState;
    const graph = h("div", { class: "graph" });
    const node = (/** @type {string} */ id, /** @type {string} */ cls, /** @type {string} */ a, /** @type {string} */ b, /** @type {boolean} */ lit, /** @type {(() => void) | undefined} */ click) =>
      h("div", { class: `gn ${cls}` + (selState && !lit ? " dim" : "") + (id === "st:" + selState ? " sel" : ""), "data-id": id, onclick: click }, [h("div", { class: "a" }, [a]), h("div", { class: "b" }, [b])]);
    const col = (/** @type {string} */ title, /** @type {Node[]} */ kids) => h("div", { class: "col" }, [h("h4", {}, [title]), ...kids]);
    const stateVal = (/** @type {string} */ s) => short(json(app.state(s)), 46);
    graph.append(
      col("Writes", ws.map((w) => node(w.id, w.cls, w.a, w.b, w.to.some(touches) && (!selState || w.to.includes(selState)), undefined))),
      col("State", [...keep].map((s) => node("st:" + s, "c-state", s, stateVal(s), true, () => { selState = selState === s ? null : s; editing = false; editError = ""; draw(); }))),
      col("Reads", rs.map((r) => node(r.id, r.cls, r.a + (r.n > 1 ? ` ×${r.n}` : ""), r.b, !selState || r.from.has(selState), undefined))),
    );
    let edges = 0;
    const scroll = h("div", { class: "scroll" }, [graph]);
    const side = selState ? h("div", { class: "detail", style: "flex:none;width:300px;border-left:1px solid #34373d" }, [
      h("div", { class: "k" }, [selState]), h("div", { class: "muted" }, [(app.debug.artifact.state[selState]?.type || "string") + " state"]),
      h("h4", {}, ["Value"]),
      editing ? h("textarea", { id: "edit" }, [json(app.state(selState), 2)]) : h("pre", { style: "cursor:text", title: "Click to change", onclick: () => { editing = true; draw(); } }, [json(app.state(selState), 2)]),
      editing ? h("div", { style: "display:flex;gap:6px;align-items:center" }, [
        h("button", { class: "btn", onclick: () => { const v = /** @type {HTMLTextAreaElement} */ (shadow.getElementById("edit")).value; const err = app.debug.setState(selState, v); editError = err || ""; if (!err) editing = false; draw(); } }, ["Set"]),
        h("button", { class: "btn", onclick: () => { editing = false; editError = ""; draw(); } }, ["Cancel"]),
      ]) : h("div", { class: "muted" }, ["Click the value to change it."]),
      editError ? h("pre", { class: "no" }, [editError]) : null,
      h("h4", {}, ["Written by"]), ...ws.filter((w) => w.to.includes(/** @type {string} */ (selState))).map((w) => h("div", {}, [w.a, h("span", { class: "muted" }, ["  " + w.b])])),
      h("h4", {}, ["Read by"]), ...rs.filter((r) => r.from.has(/** @type {string} */ (selState))).map((r) => h("div", {}, [r.a, h("span", { class: "muted" }, ["  " + r.b])])),
    ]) : null;
    const count = h("span", { class: "muted" });
    frame("graph", "Reactivity graph", [search("Filter by state, component or event"),
      h("span", { class: "pill" }, [h("i", { style: "background:#5b8def" }), "State"]), h("span", { class: "pill" }, [h("i", { style: "background:#a78bfa" }), "Server"]),
      h("span", { class: "pill" }, [h("i", { style: "background:#4ade80" }), "Events"]), h("span", { class: "pill" }, [h("i", { style: "background:#f59e0b" }), "Render"]), count],
      h("div", { class: "body" }, [states.length ? scroll : h("div", { class: "empty" }, ["This page has no state."]), side]));
    // the lines, once the boxes have their places
    requestAnimationFrame(() => {
      const box = graph.getBoundingClientRect();
      const at = (/** @type {string} */ id, /** @type {"l" | "r"} */ side) => { const el = graph.querySelector(`[data-id="${CSS_escape(id)}"]`); if (!el) return null; const r = el.getBoundingClientRect(); return { x: (side === "l" ? r.left : r.right) - box.left, y: r.top + r.height / 2 - box.top }; };
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", String(graph.scrollWidth)); svg.setAttribute("height", String(graph.scrollHeight));
      const line = (/** @type {any} */ a, /** @type {any} */ b, /** @type {string} */ color, /** @type {boolean} */ lit) => {
        if (!a || !b) return;
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path"), mx = (a.x + b.x) / 2;
        p.setAttribute("d", `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`); p.setAttribute("fill", "none"); p.setAttribute("stroke", color);
        p.setAttribute("stroke-width", lit ? "1.6" : "1"); p.setAttribute("opacity", lit ? ".85" : ".18"); svg.append(p); edges++;
      };
      for (const w of ws) for (const s of w.to) if (keep.has(s)) line(at(w.id, "r"), at("st:" + s, "l"), w.cls === "c-ev" ? "#4ade80" : "#a78bfa", !selState || s === selState);
      for (const r of rs) for (const s of r.from) if (keep.has(s)) line(at("st:" + s, "r"), at(r.id, "l"), "#f59e0b", !selState || s === selState);
      graph.prepend(svg);
      count.textContent = `${ws.length + keep.size + rs.length} nodes / ${edges} edges`;
    });
  }

  function componentsWin() {
    const tree = app?.debug?.tree?.() || [];
    const f = filter.toLowerCase();
    let total = 0, shownCount = 0;
    /** @type {Map<number, any>} */ const byId = new Map();
    const hasMatch = (/** @type {any} */ n) => { const self = n.kind !== "text" && (n.name.toLowerCase().includes(f) || json(n.props).toLowerCase().includes(f)); return self || n.kids.some(hasMatch); };
    const rows = h("div", { class: "tree", onmouseleave: () => highlight(null) });
    const walk = (/** @type {any} */ n, /** @type {number} */ depth) => {
      if (n.kind === "text") return;
      byId.set(n.id, n); total++;
      if (f && !hasMatch(n)) return;
      shownCount++;
      const kids = n.kids.filter((/** @type {any} */ k) => k.kind !== "text");
      const isOpen = !closed.has(n.id) || !!f;
      const txt = n.kids.filter((/** @type {any} */ k) => k.kind === "text").map((/** @type {any} */ k) => String(k.text ?? "")).join("").trim();
      const hint = n.kind === "component" ? (n.props.label ?? n.props.text ?? n.props.title ?? n.props.brand ?? "") : txt;
      const comp = n.kind === "component";
      rows.append(h("div", { class: "row" + (selNode === n.id ? " sel" : ""), style: `padding-left:${8 + depth * 16}px`, onmouseenter: () => highlight(n), onclick: () => { selNode = selNode === n.id ? null : n.id; draw(); } }, [
        h("span", { class: "tw", onclick: (/** @type {Event} */ e) => { e.stopPropagation(); if (closed.has(n.id)) closed.delete(n.id); else closed.add(n.id); draw(); } }, [kids.length ? (isOpen ? "⌄" : "›") : ""]),
        h("span", { class: "dot" + (comp ? "" : " el") }),
        h("span", { class: "nm" + (comp ? "" : " el") }, [`<${n.name}>`]),
        hint !== "" ? h("span", { class: "hint" }, [short(String(hint), 70)]) : null,
      ]));
      if (isOpen) for (const k of kids) walk(k, depth + 1);
      else for (const k of kids) countAll(k);
    };
    const countAll = (/** @type {any} */ n) => { if (n.kind === "text") return; byId.set(n.id, n); total++; n.kids.forEach(countAll); };
    for (const n of tree) walk(n, 0);
    const sel = selNode !== null ? byId.get(selNode) : null;
    const all = (/** @type {boolean} */ open) => { closed.clear(); if (!open) for (const id of byId.keys()) closed.add(id); draw(); };
    frame("tree", "Components", [search("Filter by component, prop or text"), h("span", { class: "muted" }, [`${shownCount} of ${total}`]),
      h("button", { class: "btn", title: "Open all", onclick: () => all(true) }, ["Open all"]), h("button", { class: "btn", title: "Close all", onclick: () => all(false) }, ["Close all"])],
      h("div", { class: "body" }, [h("div", { class: "scroll" }, [tree.length ? rows : h("div", { class: "empty" }, ["Nothing drawn yet."])]),
        sel ? h("div", { class: "detail", style: "flex:none;width:320px;border-left:1px solid #34373d" }, [h("div", { class: "k" }, [`<${sel.name}>`]), h("div", { class: "muted" }, [sel.kind]), h("h4", {}, ["Props"]), h("pre", {}, [json(sel.props, 2)])]) : null]));
  }

  function eventsWin() {
    const shown = events.filter(({ e }) => !filter || (e.component + " " + e.event + " " + json(e.payload)).toLowerCase().includes(filter.toLowerCase()));
    frame("events", "Events", [search("Filter by component or event"), events.length ? h("button", { class: "btn", onclick: () => { events = []; draw(); } }, ["Clear"]) : null],
      shown.length ? h("div", { class: "scroll" }, [h("table", {}, [h("tr", {}, [h("th", {}, ["time"]), h("th", {}, ["component"]), h("th", {}, ["event"]), h("th", {}, ["payload"])]),
        ...shown.map(({ t, e }) => h("tr", {}, [h("td", { class: "muted" }, [clock(t)]), h("td", { class: "k" }, [e.component]), h("td", {}, [e.event]), h("td", {}, [short(json(e.payload), 300)])]))])])
        : h("div", { class: "empty" }, ["No events yet. Click, type or change something on the page."]));
  }

  const TOOLS = /** @type {const} */ ([["errors", "Errors"], ["server", "Server calls"], ["graph", "Reactivity graph"], ["tree", "Components"], ["events", "Events"]]);
  function draw() {
    const busy = calls.some((c) => !c.done);
    const badge = (/** @type {string} */ t) => t === "errors" && errorText ? h("span", { class: "b bad" }, ["1"]) : t === "server" && busy ? h("span", { class: "b busy" }, ["…"]) : null;
    if (ui.hidden) {
      // put away: only the AGUI mark stays, and it brings the toolbar back
      bar.replaceChildren(h("button", { class: "ver btnish", title: "Show the AGUI developer tools", onclick: () => { ui.hidden = false; save(); draw(); } }, [logo(), errorText ? h("span", { class: "no" }, ["1 error"]) : null]));
      win.hidden = true; hl.hidden = true;
      return;
    }
    bar.replaceChildren(
      ...TOOLS.map(([id, title]) => h("button", { class: "ic" + (ui.open === id ? " on" : ""), title, onclick: () => { ui.open = ui.open === id ? null : id; filter = ""; editing = false; save(); draw(); } }, [icon(id), badge(id)])),
      h("span", { class: "sep" }), h("span", { class: "ver", title: "AGUI" + (version ? " " + version : "") }, [logo(), version ? h("span", { class: "v" }, ["v" + version]) : null]),
      h("button", { class: "ic x", title: "Hide the toolbar", onclick: () => { ui.hidden = true; ui.open = null; save(); draw(); } }, [icon("close")]));
    win.hidden = !ui.open;
    if (!ui.open) { hl.hidden = true; return; }
    const scroller = win.querySelector(".scroll, .list");
    const keep = scroller ? scroller.scrollTop : 0;
    if (ui.open === "errors") errorsWin(); else if (ui.open === "server") serverWin(); else if (ui.open === "graph") graphWin(); else if (ui.open === "tree") componentsWin(); else eventsWin();
    const again = win.querySelector(".scroll, .list");
    if (again) again.scrollTop = keep;
    if (editing) /** @type {HTMLTextAreaElement | null} */ (shadow.getElementById("edit"))?.focus();
  }

  bind();
  draw();
  return {
    /** the compiler's report when a save has errors, or null when it is good again @param {string | null} text */
    errors(text) {
      const had = errorText;
      errorText = text;
      if (text && text !== had) { ui.open = "errors"; ui.hidden = false; }
      else if (!text && had && ui.open === "errors") ui.open = null;
      draw();
    },
  };
}

/** CSS.escape where it exists (a data-id holds ':' and other signs) @param {string} s */
function CSS_escape(s) { return typeof globalThis.CSS?.escape === "function" ? globalThis.CSS.escape(s) : s.replace(/["\\]/g, "\\$&"); }
