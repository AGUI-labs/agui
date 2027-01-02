// renderer-web-batched: applies the AGUI runtime's command buffer to the DOM. Classic script, exposes window.AguiWeb.
//
// Component contract (what a registry's web implementation provides), one function per component name:
//   (ctx) => ({ el, mount?, set(name, value), dispose?() })
//   ctx.props   initial props, all of them, available at construction (so a Heading can pick h1/h2/h3)
//   ctx.emit(event, payload)   report a user event; ignored (and the answer is false) unless the document handles that event
//   el      the DOM node for this component; mount  where children go (defaults to el)
//   set     called when one prop changes later
//   dispose called once when the component is removed for good (or the app is disposed): release what it holds (framework roots, listeners)
(function () {
  // <attrs> verbatim copy of attrs.js without "export" (test-attrs.mjs fails if they drift)
  const ELEMENT_ATTRS = ["class", "id", "style", "title", "alt", "role", "lang", "dir", "tabindex", "hidden", "href", "src", "width", "height", "target", "rel", "colspan", "rowspan", "scope", "start", "for", "disabled", "open", "loading"];
  const STYLE_FNS = new Set(["var", "calc", "rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color", "color-mix", "min", "max", "clamp", "repeat", "minmax", "fit-content", "translate", "translatex", "translatey", "scale", "rotate", "skew", "skewx", "skewy", "blur", "polygon", "linear-gradient", "radial-gradient", "conic-gradient", "cubic-bezier", "steps"]);

  /** @param {string} name */
  const isDataOrAria = (name) => /^(data|aria)-[a-zA-Z0-9-]+$/.test(name);

  /**
   * The reason a literal style is refused, or null.
   * @param {unknown} style
   * @returns {string | null}
   */
  function styleProblem(style) {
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
  function urlAllowed(name, value) {
    // a browser ignores spaces and line breaks in a scheme, so they are ignored here too
    const s = String(value ?? "").replace(/[\u0000-\u0020]/g, "").toLowerCase(), scheme = /^([^/?#:]*):/.exec(s)?.[1];
    return scheme === undefined || ["https", "http", "mailto", "tel"].includes(scheme) || (name === "src" && s.startsWith("data:image/"));
  }

  /**
   * May this attribute with this value be set on an element?
   * @param {string} name
   * @param {unknown} value
   */
  function attrAllowed(name, value) {
    const lower = String(name).toLowerCase();
    if (lower.startsWith("on")) return false;
    if (!(ELEMENT_ATTRS.includes(name) || isDataOrAria(lower))) return false;
    if (name === "style") return typeof value === "string" && styleProblem(value) === null;
    if (name === "href" || name === "src") return urlAllowed(name, value);
    return true;
  }

  // </attrs>
  const NONE = 0xffffffff;
  const OP = { CREATE: 1, SET_PROP: 2, SET_TEXT: 3, INSERT: 4, REMOVE: 5, LISTEN: 6 };
  /**
   * @typedef {import("../index.d.ts").Implementation} Implementation
   * @typedef {import("../index.d.ts").MountOptions & { timings?: Record<string, number> }} HostOptions
   * @typedef {import("../globals.d.ts").RuntimeApi} RuntimeApi
   * One node of the live tree. kind 0 = component, 1 = element, 2 = text.
   * @typedef {{ kind: number, name: string, props: Record<string, unknown>, listens: Set<string>, built: boolean, el?: Node, mount?: Node,
   *   set?: (name: string, value: unknown) => void, dispose?: () => void, text?: unknown, kids?: Set<number>, parent?: number,
   *   pendingDom?: [string, string][] | null }} HostNode
   * A server-rendered root, with what early.js recorded before the live UI was ready.
   * @typedef {HTMLElement & { __aguiEarly?: { path: number[], type: string, value?: any }[] | null, __aguiEarlyStop?: () => void }} EarlyRoot
   */

  // ---- hydration: the server HTML in `target`, the live UI in `stage` (same shape when the server rendered the same artifact) ----
  /** @type {(a: Element, b: Element, out: Map<Element, Element>) => Map<Element, Element>} the elements of two trees that stand in the same place: a part of another shape is left out */
  const pairs = (a, b, out) => {
    if (a.children.length === b.children.length && [...a.children].every((c, i) => c.localName === b.children[i].localName)) for (let i = 0; i < a.children.length; i++) { out.set(a.children[i], b.children[i]); pairs(a.children[i], b.children[i], out); }
    return out;
  };
  /** @type {(root: Node, path: number[]) => any} */
  const at = (root, path) => path.reduce((/** @type {Node | undefined} */ n, i) => n && n.childNodes[i], root);
  /**
   * What the person did to the server HTML in `target` goes to the live UI in `stage`; `swap` then puts the live one in its place.
   * @param {EarlyRoot} target
   * @param {HTMLElement} stage
   * @param {() => void} swap
   */
  function carry(target, stage, swap) {
    const early = target.__aguiEarly || []; if (target.__aguiEarlyStop) target.__aguiEarlyStop();
    const same = pairs(target, stage, new Map());
    // a part the live page draws outside its root (a bar at the bottom of the window): the element there that is just the same; of several, the one at the same place among them
    /** @type {(s: any) => any} */
    const twin = (s) => {
      if (!s?.outerHTML) return undefined;
      const alike = (/** @type {Element} */ x) => x.className === s.className && x.textContent === s.textContent;
      const here = [...target.getElementsByTagName(s.localName)].filter((x) => alike(x) && !same.has(x)), there = [...document.body.getElementsByTagName(s.localName)].filter((x) => alike(x) && !target.contains(x) && !stage.contains(x));
      return here.length === there.length ? there[here.indexOf(s)] : undefined;
    };
    const froms = early.map((e) => at(target, e.path)), active = document.activeElement;
    /** @type {[any, any][]} */ const outside = [...new Set([...froms, target.contains(active) ? active : null])].filter((s) => s && !same.has(s)).map((s) => [s, twin(s)]);
    for (const [s, l] of outside) if (l) same.set(s, l);
    // the live element for what was pressed or typed in, found while the server HTML still stands; the last entry of a field has what stands in it now, also when early.js had stopped recording
    // (a box counts once, as it stands now, and not at all when it stands as it did: a Switch turned twice is not turned)
    const box = (/** @type {any} */ s) => s?.localName === "input" && (s.type === "checkbox" || s.type === "radio");
    const replay = early.filter((e, i) => {
      const from = froms[i]; if (!box(from) || e.type === "click") return true;
      return from.checked !== from.defaultChecked && !early.some((x, j) => j > i && x.type === e.type && froms[j] === from);
    }).map((e) => {
      const i = early.indexOf(e);
      const from = froms[i], last = e.type !== "click" && froms.lastIndexOf(from) === i && "value" in (from || {});
      return { e: last && from.type !== "file" ? { ...e, value: box(from) ? from.checked : from.value } : e, from, to: /** @type {any} */ (same.get(from)) };
    });
    /** @type {[any, number | null, number | null] | null} */
    let focus = null;
    /** @type {(() => void)[]} what only works on an element that is on the page and seen */
    const after = [];
    for (const [a, b] of same) {
      const s = /** @type {any} */ (a), l = /** @type {any} */ (b);
      // what the user changed in the server HTML (value, checked, open) survives; untouched fields keep the live value
      if (s.localName === "input" && (s.type === "checkbox" || s.type === "radio")) { if (s.checked !== s.defaultChecked) l.checked = s.checked; }
      else if ((s.localName === "input" && s.type !== "file") || s.localName === "textarea") { if (s.value !== s.defaultValue) l.value = s.value; }
      else if (s.localName === "select" && s.selectedIndex !== [...s.options].findIndex((o) => o.defaultSelected)) l.selectedIndex = s.selectedIndex;
      else if (s.localName === "details" && s.open !== l.open) l.open = s.open;
      else if (s.isContentEditable && s.hasAttribute("contenteditable") && early.some((e) => e.type === "input" && at(target, e.path) === s)) l.innerHTML = s.innerHTML;
      if (s.scrollTop || s.scrollLeft) { const [y, x] = [s.scrollTop, s.scrollLeft]; after.push(() => { l.scrollTop = y; l.scrollLeft = x; }); }
      if (s === active) focus = [l, s.selectionStart, s.selectionEnd];
    }
    // CSS animations go on where they are: one that is over does not play again
    /** @type {(root: Element) => Map<Element, Animation[]>} */
    const moving = (root) => { const m = new Map(); for (const a of root.getAnimations?.({ subtree: true }) || []) { const e = /** @type {any} */ (a.effect); if (e?.target && !e.pseudoElement && "animationName" in a) m.set(e.target, [...(m.get(e.target) || []), a]); } return m; };
    // (read before the swap: the server HTML leaves the page then; set after it: an element that is moved starts its animations again)
    const was = new Map([...moving(target)].map(([e, l]) => [e, l.map((a) => [/** @type {any} */ (a).animationName, a.currentTime])]));
    const x = window.scrollX, y = window.scrollY;
    swap();
    const now = moving(stage.isConnected ? stage : target); // agui ssr's hydrate moves the live elements into target
    for (const [s, l] of same) for (const a of now.get(l) || []) {
      const before = (was.get(s) || []).find((x) => x[0] === /** @type {any} */ (a).animationName);
      try { if (before) a.currentTime = before[1]; else if (a.effect?.getComputedTiming().endTime !== Infinity) a.finish(); } catch { /* it plays from its start */ }
    }
    if (window.scrollX !== x || window.scrollY !== y) window.scrollTo({ left: x, top: y, behavior: "instant" });
    for (const f of after) f();
    if (focus) { try { focus[0].focus({ preventScroll: true }); if (focus[1] != null) focus[0].setSelectionRange(focus[1], focus[2]); else if (focus[0].isContentEditable) { const r = document.createRange(); r.selectNodeContents(focus[0]); r.collapse(false); getSelection()?.removeAllRanges(); getSelection()?.addRange(r); } } catch {} }
    for (const { e, from, to } of replay) {
      if (!to) continue;
      if (e.type === "click") {
        // the browser did its own part already: it followed the link, ticked the box, opened the details
        if (!from.closest("a[href],label,summary,select,option,input[type=checkbox],input[type=radio],input[type=file]")) to.click();
      } else if (to.isContentEditable) to.dispatchEvent(new Event(e.type, { bubbles: true }));
      else if (to.type !== "file") { if (to.type === "checkbox" || to.type === "radio") to.checked = e.value; else to.value = e.value; to.dispatchEvent(new Event(e.type, { bubbles: true })); }
    }
    // a value that was put in again has the caret at its end
    if (focus && focus[1] != null && document.activeElement === focus[0]) { try { focus[0].setSelectionRange(focus[1], focus[2]); } catch {} }
    target.__aguiEarly = null;
  }
  /** The next frame, or 100 ms in a tab that is not seen. */
  const frame = () => new Promise((ok) => { const t = setTimeout(ok, 100); requestAnimationFrame(() => { clearTimeout(t); ok(undefined); }); });
  /** The pictures that are on the screen already are ready in the live UI too (a new <img> is empty for a frame). @param {Element} target @param {Element} stage */
  const pictures = (target, stage) => Promise.race([new Promise((ok) => setTimeout(ok, 500)), Promise.all([...pairs(target, stage, new Map())].filter(([s]) => s.localName === "img" && /** @type {HTMLImageElement} */ (s).complete && /** @type {HTMLImageElement} */ (s).naturalWidth).map(([, l]) => /** @type {HTMLImageElement} */ (l).decode().catch(() => {})))]);
  // ---- the resource cache, like TanStack Query: answers are kept by their URL ----
  // A resource's `keep` ("30s", "5m", "1h"; default 0) is how long an answer stays fresh. When a page opens a resource whose URL
  // was fetched before, the last answer shows at once (no loading), and if it is no longer fresh it is fetched again behind it.
  // Two requests for one URL at the same time share one fetch. resource.refetch (a Reload button) always goes to the network.
  // A mutation that succeeds makes the answers under its path old (POST /api/users/3: /api/users and /api/users/3), and the
  // resources on screen under it fetch again. A tab that comes back into view, or a network that comes back, refreshes the old
  // answers on screen. An answer nobody used for 5 minutes is dropped. Pass one cache to every mount (opts.queryCache) to keep
  // answers while moving between pages; without it each mount has its own.
  /** @typedef {{ body: string | null, at: number, used: number, flight?: Promise<[boolean, string]> }} CacheEntry */
  /** @typedef {import("../index.d.ts").QueryCache} QueryCache */
  /** @returns {QueryCache} */
  function createQueryCache() { return { entries: new Map(), mounts: new Set(), log: new Set(), recent: [] }; }
  const GC_MS = 5 * 60 * 1000;
  /** "30s" / "5m" / "1h" -> milliseconds (0 for anything else). @param {unknown} k */
  function keepMs(k) { const m = /^(\d{1,6})([smh])$/.exec(typeof k === "string" ? k : ""); return m ? Number(m[1]) * ({ s: 1e3, m: 6e4, h: 36e5 })[/** @type {"s"|"m"|"h"} */ (m[2])] : 0; }
  /** The address without query and fragment: what a mutation's path is compared with. @param {string} u */
  function pathOf(u) { try { const x = new URL(u, "http://this.site"); return x.origin + x.pathname.replace(/\/+$/, ""); } catch { return u; } }
  /** One path is the other, or under it. @param {string} a @param {string} b */
  const related = (a, b) => a === b || a.startsWith(b + "/") || b.startsWith(a + "/");

  /**
   * Puts a document's class and style on a component's outermost element, and keeps them there: the component may set its own
   * class again (a button that starts loading) or draw a new element. The wrapper a kit puts around a component is
   * `display: contents`, so the element is the first one inside that has a box. Returns what stops it.
   * @param {HTMLElement} el
   * @param {Node | undefined} mount where the component's children go: they are never styled by it
   * @param {string} cls
   * @param {string} css
   */
  function dress(el, mount, cls, css) {
    const names = cls ? ["agui-own", ...cls.split(/\s+/).filter(Boolean)] : [];
    // the declarations (a ";" in quotes or brackets does not end one); the important ones last, so they win as in CSS
    const all = (css.replace(/\/\*[\s\S]*?\*\//g, "").match(/(?:"[^"]*"|'[^']*'|\([^)]*\)|[^;"'(])+/g) || []).map((d) => /^\s*([\w-]+)\s*:\s*([\s\S]*?)\s*(!\s*important)?\s*$/i.exec(d)).filter((m) => m !== null);
    const rules = [...all.filter((m) => !m[3]), ...all.filter((m) => m[3])];
    /** the wrappers passed on the way: a new element in any of them is dressed too @type {Element[]} */
    let through = [];
    const outer = () => {
      /** @type {Element | null} */ let e = el;
      through = [];
      while (e && /** @type {HTMLElement} */ (e).style?.display === "contents") { through.push(e); e = [...e.children].find((x) => x !== mount) || null; }
      return /** @type {HTMLElement | null} */ (e);
    };
    /** @type {Element[]} */ let watched = [];
    /** @type {HTMLElement | null} */ let on = null;
    /** the values as the browser writes them back @type {Map<string, string>} */
    const want = new Map();
    const put = () => {
      const e = outer();
      if (e) {
        for (const c of names) if (!e.classList.contains(c)) e.classList.add(c);
        // all of them or none, and read back after the last: `padding-left` changes how the `padding` before it reads
        if (e !== on || rules.some(([, k]) => e.style.getPropertyValue(k) !== want.get(k))) {
          for (const [, k, v, imp] of rules) e.style.setProperty(k, v, imp ? "important" : "");
          for (const [, k] of rules) want.set(k, e.style.getPropertyValue(k));
        }
      }
      if (e === on && through.length === watched.length && through.every((x, i) => x === watched[i])) return;
      on = e; watched = through; seen.disconnect();
      for (const x of through) seen.observe(x, { childList: true });
      if (e) seen.observe(e, { attributes: true, attributeFilter: ["class", "style"] });
    };
    const seen = new MutationObserver(put);
    put();
    return () => seen.disconnect();
  }

  /** Every component an artifact can draw: each node of kind "component", also inside list templates. @param {unknown} v */
  function componentNames(v, out = new Set()) {
    if (Array.isArray(v)) for (const x of v) componentNames(x, out);
    else if (v && typeof v === "object") {
      const o = /** @type {Record<string, unknown>} */ (v);
      if (o.kind === "component" && typeof o.name === "string") out.add(o.name);
      for (const k in o) if (o[k] && typeof o[k] === "object") componentNames(o[k], out);
    }
    return /** @type {Set<string>} */ (out);
  }

  /**
   * The same names from the artifact's text, without reading all of it: the compiler writes a node's name right after its kind.
   * undefined when it is written another way (an artifact from somewhere else, letters as \u escapes): then the text has to be parsed.
   * @param {string} text
   */
  function namesInText(text) {
    if (text.includes("\\u")) return undefined;
    const out = new Set();
    for (const m of text.matchAll(/"kind"\s*:\s*"component"(?:\s*,\s*"name"\s*:\s*"([^"\\]*)")?/g)) {
      if (m[1] === undefined) return undefined;
      out.add(m[1]);
    }
    return /** @type {Set<string>} */ (out);
  }

  /**
   * @param {RuntimeApi} api
   * @param {Element} target
   * @param {object | string} artifactJson
   * @param {Implementation} impl
   * @param {HostOptions} [opts]
   */
  async function mountWith(api, target, artifactJson, impl, opts = {}) {
    // opts.hydrate: build the live UI off-page, carry over what the user already did to the server HTML, swap, replay early events
    /** @type {Element} */
    let root = opts.hydrate && !opts.takeOver ? document.createElement("div") : target;
    // opts.takeOver: the same, but the live UI is drawn in the page, out of sight and at its real size, in a copy of `target` that then stands in its place
    const T = opts.timings || {}; let t = performance.now(); const lap = (/** @type {string} */ k) => { const n = performance.now(); T[k] = (T[k] || 0) + n - t; t = n; };
    // a kit that loads each component's code when a page needs it (solidUI's) has load(names): fetch this page's, next to the wasm
    // The runtime reads the artifact itself. Here it is only parsed when something asks for the object (the developer tools).
    const given = typeof artifactJson === "string" ? artifactJson : undefined;
    let parsed = given === undefined ? artifactJson : undefined;
    const art = () => /** @type {any} */ (parsed ??= JSON.parse(/** @type {string} */ (given)));
    const loading = typeof impl.load === "function" ? impl.load((given === undefined ? undefined : namesInText(given)) ?? componentNames(art())) : undefined;
    await api.init(opts.wasm); // bytes, URL or Response of agui_runtime_bg.wasm
    await loading;
    lap("instantiate");
    const rt = api.AguiRuntime.open(new TextEncoder().encode(given ?? JSON.stringify(artifactJson)));
    lap("parse+compile");
    /** @type {string[]} */
    const strings = [];
    /** @type {Map<number, HostNode>} */
    const nodes = new Map(); // id -> {kind, name, props, el, mount, set, listens, built}
    // the runtime only names ids it created: a missing node is a runtime bug, as before (it throws on use)
    const node = (/** @type {number} */ id) => /** @type {HostNode} */ (nodes.get(id));
    /** @type {(t: number, a: number, b: number) => unknown} a value from the command buffer: null, bool, number, string or JSON */
    const value = (t, a, b) => {
      if (t === 0) return null;
      if (t === 1) return a === 1;
      if (t === 2) { const f = new Float64Array(new Uint32Array([a, b]).buffer); return f[0]; }
      if (t === 3) return strings[a];
      return JSON.parse(strings[a]);
    };
    /**
     * @param {number} id
     * @param {string} ev
     * @param {Record<string, unknown>} [payload]
     * @returns {boolean} whether the document handles that event: a component keeps a value itself when nobody else does
     */
    function emit(id, ev, payload) {
      const n = nodes.get(id);
      if (!n || !n.listens.has(ev)) return false;
      if (watchers.size) tell({ kind: "event", id, component: n.name, event: ev, payload: payload || {} });
      run(rt.dispatch(id, ev, JSON.stringify(payload || {})));
      return true;
    }
    // a component is built the first time something needs its DOM node: all its initial props are known by then
    /**
     * @param {HostNode} n
     * @param {number} id
     * @returns {HostNode & { el: Node, mount: Node }}
     */
    function build(n, id) {
      if (n.built) return /** @type {HostNode & { el: Node, mount: Node }} */ (n);
      n.built = true;
      if (n.kind === 2) { n.el = document.createTextNode(/** @type {string} */ (n.text ?? "")); return /** @type {any} */ (n); }
      if (n.kind === 1) {
        const el = document.createElement(n.name);
        n.el = el;
        // the compiler's rule again (attrs.js): a hand-written artifact never met the compiler
        const put = (/** @type {string} */ k, /** @type {unknown} */ v) => { if (attrAllowed(k, v)) el.setAttribute(k, v == null ? "" : String(v)); else if (k === "href" || k === "src") el.removeAttribute(k); /* a refused address does not leave the one before it */ };
        for (const [k, v] of Object.entries(n.props)) put(k, v);
        n.set = put;
        n.mount = n.el;
        return /** @type {any} */ (n);
      }
      const f = impl[n.name];
      if (!f) {
        const el = document.createElement("div"); el.textContent = "No implementation for " + n.name; el.dataset.aguiUnsupported = n.name;
        n.el = el; n.set = () => {}; return /** @type {any} */ (n);
      }
      // `class` and `style` of the document ($class, $style): not the component's props, they go on its outermost element
      const { $class, $style, ...own } = n.props;
      const c = f({ props: own, emit: (ev, p) => emit(id, ev, p) });
      n.el = c.el; n.mount = c.mount || c.el; n.set = c.set || (() => {}); n.dispose = c.dispose;
      if ($class || $style) {
        const undress = dress(/** @type {HTMLElement} */ (c.el), c.mount, String($class || ""), attrAllowed("style", $style) ? String($style) : "");
        n.dispose = () => { undress(); c.dispose?.(); };
      }
      return /** @type {any} */ (n);
    }
    // Navigation: #anchor changes the hash; anything else leaves the page. Pass opts.onNavigate for client-side routing.
    /** @param {string} to */
    function navigate(to) { if (to.startsWith("#")) location.hash = to; else location.assign(to); }
    // theme.toggle: dark <-> light on <html> (data-theme and the dark class), kept for the next visit
    function toggleTheme() {
      const root = document.documentElement, next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next; root.classList.toggle("dark", next === "dark"); root.style.colorScheme = next;
      try { localStorage.setItem("agui-theme", next); } catch { /* storage off: the choice lasts until the page closes */ }
    }
    // A resource is a GET of an https URL, or of a /path on the site that serves the page (its own server, like /api/users).
    // No cookies are sent, and a request that takes over 15 s counts as failed.
    let alive = true;
    const sameSite = (/** @type {string} */ u) => u.startsWith("/") && !u.startsWith("//") && !/[\s\\]/.test(u);
    /**
     * @param {string} resource
     * @param {string} url
     * @param {number} id
     */
    // developer tools (agui dev): who listens to events and renders of this page; empty, it costs nothing
    /** @type {Set<(e: Record<string, unknown>) => void>} */
    const watchers = new Set();
    const tell = (/** @type {Record<string, unknown>} */ e) => { for (const f of watchers) { try { f(e); } catch { /* the listener's problem */ } } };
    const cache = opts.queryCache || createQueryCache();
    // the last 100 events are kept, so tools that open later still see how the page loaded
    const say = (/** @type {Record<string, unknown>} */ e) => { cache.recent.push({ t: Date.now(), e }); if (cache.recent.length > 100) cache.recent.shift(); for (const f of cache.log) { try { f(e); } catch { /* a listener's problem is its own */ } } };
    /** the resources this page has asked for: name -> the URL and request id of the latest request */
    /** @type {Map<string, { url: string, id: number }>} */
    const active = new Map();
    const resources = /** @type {Record<string, { keep?: string }>} */ (given === undefined || /"keep"\s*:|\\u/.test(given) ? art().resources || {} : {});
    /** GET through the cache: one fetch per URL at a time; a good answer is stored. @param {string} url @param {string} resource */
    function network(url, resource) {
      const now = Date.now();
      for (const [k, e] of cache.entries) if (!e.flight && now - e.used > GC_MS) cache.entries.delete(k);
      let e = cache.entries.get(url);
      if (e?.flight) { say({ kind: "fetch", resource, url, shared: true }); return e.flight; }
      if (!e) { e = { body: null, at: 0, used: now }; cache.entries.set(url, e); }
      const entry = e, started = now, ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
      say({ kind: "fetch", resource, url });
      entry.flight = (opts.fetch || fetch)(url, { credentials: "omit", signal: ctl.signal })
        .then((r) => (r.ok ? r.text().then((t) => /** @type {[boolean, string]} */ ([true, t])) : /** @type {[boolean, string]} */ ([false, "request failed: " + r.status])))
        .catch((/** @type {any} */ err) => /** @type {[boolean, string]} */ ([false, err.name === "AbortError" ? "request timed out" : String(err.message || err)]))
        .then((res) => { clearTimeout(timer); entry.flight = undefined; if (res[0]) { entry.body = res[1]; entry.at = Date.now(); } say({ kind: "answer", resource, url, ok: res[0], ms: Date.now() - started, size: res[1].length, answer: res[1].slice(0, 4000), error: res[0] ? undefined : res[1] }); return res; });
      return entry.flight;
    }
    /** @param {string} resource @param {number} id */
    const answerFor = (resource, id) => (/** @type {boolean} */ ok, /** @type {string} */ body) => { if (alive) run(rt.resource_result(resource, id, ok, body)); };
    /** fetch a resource on screen again behind what it shows (its latest request id stays current) @param {string} resource */
    function refresh(resource) {
      const a = active.get(resource);
      if (a) network(a.url, resource).then((res) => answerFor(resource, a.id)(res[0], res[1]));
    }
    /** @param {string} path */
    const onInvalidate = (path) => { for (const [res, a] of active) if (related(pathOf(a.url), path)) refresh(res); };
    cache.mounts.add(onInvalidate);
    const onBack = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      for (const [res, a] of active) { const e = cache.entries.get(a.url); if (!e || Date.now() - e.at >= keepMs(resources[res]?.keep)) refresh(res); }
    };
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", onBack);
    if (typeof window !== "undefined") window.addEventListener("online", onBack);
    /**
     * @param {string} resource
     * @param {string} url
     * @param {number} id
     * @param {boolean} fresh resource.refetch: skip the cache
     */
    function doFetch(resource, url, id, fresh) {
      const answer = answerFor(resource, id);
      if (!url.startsWith("https://") && !sameSite(url)) return answer(false, "only https URLs and this site's own /paths are fetched");
      active.set(resource, { url, id });
      const e = cache.entries.get(url), now = Date.now();
      if (e) e.used = now;
      if (!fresh && e && e.body !== null) {
        const body = e.body, young = now - e.at < keepMs(resources[resource]?.keep);
        say({ kind: "cache", resource, url, fresh: young });
        // after the current batch of DOM changes: the answer must find the nodes the first frame makes
        queueMicrotask(() => answer(true, body));
        if (young) return;
      }
      network(url, resource).then((res) => answer(res[0], res[1]));
    }
    // A mutation sends a JSON body with POST, PUT, PATCH or DELETE after a user event. No cookies unless opts.credentials is true.
    // opts.confirm(method, url) may refuse a request (return false, or a promise of false): a host can ask before every DELETE.
    // The answer is passed on as text; a status outside 2xx is a failure and the body is kept so the runtime can show its message.
    /**
     * @param {string} mutation
     * @param {string} method
     * @param {string} url
     * @param {string | null | undefined} body
     * @param {number} id
     */
    function doMutate(mutation, method, url, body, id) {
      const started = Date.now();
      const answer = (/** @type {boolean} */ ok, /** @type {string} */ text) => {
        say({ kind: "mutation", mutation, method, url, ok, ms: Date.now() - started, body: body || "", answer: String(text).slice(0, 4000), error: ok ? undefined : text });
        // what it changed is old now, in every page that shows it
        if (ok) { const p = pathOf(url); for (const e of [...cache.entries].filter(([k]) => related(pathOf(k), p))) e[1].at = 0; for (const m of cache.mounts) if (m !== onInvalidate) m(p); onInvalidate(p); }
        if (alive) run(rt.mutation_result(mutation, id, ok, text));
      };
      if (!url.startsWith("https://") && !sameSite(url)) return answer(false, "only https URLs and this site's own /paths are fetched");
      const go = () => {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
        /** @type {RequestInit} */
        const init = { method, credentials: opts.credentials ? "include" : "omit", signal: ctl.signal };
        if (body) { init.body = body; init.headers = { "content-type": "application/json" }; }
        (opts.fetch || fetch)(url, init)
          .then((r) => r.text().then((t) => answer(r.ok, r.ok ? t : (t || "HTTP " + r.status))))
          .catch((/** @type {any} */ e) => answer(false, e.name === "AbortError" ? "request timed out" : String(e.message || e)))
          .finally(() => clearTimeout(timer));
      };
      Promise.resolve(opts.confirm ? opts.confirm(method, url) : true).then((yes) => (yes === false ? answer(false, "cancelled") : go()), () => answer(false, "cancelled"));
    }
    // a removed subtree is gone for good (the runtime builds it again from scratch if it comes back): drop its entries
    /** @param {number} id */
    function forget(id) {
      const n = nodes.get(id);
      if (!n) return;
      nodes.delete(id);
      if (n.dispose) { try { n.dispose(); } catch (e) { console.error(e); } }
      if (n.kids) for (const k of n.kids) forget(k);
    }
    /**
     * @param {Uint32Array} ops
     * @param {(k: string) => void} [lap]
     */
    function run(ops, lap) {
      const raw = JSON.parse(rt.take_strings()); for (const s of raw) strings.push(s);
      for (const [i, s] of JSON.parse(rt.take_reused())) strings[i] = s;
      if (lap) lap("strings");
      for (const [kind, a, b, c, d, e] of JSON.parse(rt.take_effects())) {
        // the compiler refuses such an address already; a program changed by hand must not run a script either
        if (kind === "nav") { if (urlAllowed("href", a)) (opts.onNavigate || navigate)(a); }
        else if (kind === "theme") (opts.onTheme || toggleTheme)();
        else if (kind === "fetch") doFetch(a, b, Number(c), d === "1");
        else if (kind === "mutate") doMutate(a, b, c, d, Number(e));
      }
      for (let i = 0; i < ops.length; ) {
        switch (ops[i]) {
          case OP.CREATE: nodes.set(ops[i + 1], { kind: ops[i + 2], name: strings[ops[i + 3]], props: {}, listens: new Set(), built: false }); i += 4; break;
          case OP.SET_PROP: {
            const id = ops[i + 1], n = node(id), k = strings[ops[i + 2]], v = value(ops[i + 3], ops[i + 4], ops[i + 5]);
            n.props[k] = v;
            if (n.built) /** @type {NonNullable<HostNode["set"]>} */ (n.set)(k, v);
            i += 6; break;
          }
          case OP.SET_TEXT: {
            const n = node(ops[i + 1]), v = value(ops[i + 2], ops[i + 3], ops[i + 4]);
            if (n.built) /** @type {Node} */ (n.el).nodeValue = /** @type {string} */ (v); else n.text = v;
            i += 5; break;
          }
          case OP.INSERT: {
            const parent = ops[i + 1], id = ops[i + 2], before = ops[i + 3];
            const n = build(node(id), id);
            if (parent !== NONE) { (node(parent).kids ||= new Set()).add(id); node(id).parent = parent; }
            const p = parent === NONE ? root : build(node(parent), parent).mount;
            const b = before === NONE ? null : node(before).el;
            p.insertBefore(n.el, b && b.parentNode === p ? b : null);
            i += 4; break;
          }
          case OP.REMOVE: {
            const id = ops[i + 1], n = nodes.get(id);
            if (n && n.el && n.el.parentNode) n.el.parentNode.removeChild(n.el);
            // detach from its parent's list first: the id may be handed out again for a different node
            if (n && n.parent !== undefined) { const pr = nodes.get(n.parent); if (pr && pr.kids) pr.kids.delete(id); }
            forget(id);
            i += 2; break;
          }
          case OP.LISTEN: {
            const id = ops[i + 1], ev = strings[ops[i + 2]], n = node(id);
            n.listens.add(ev);
            if (n.kind === 1) {
              const dom = /** @type {Record<string, string>} */ ({ press: "click", change: "input", submit: "submit" })[ev];
              // elements are built lazily too, so attach when built
              (n.pendingDom ||= []).push([dom, ev]);
            }
            i += 3; break;
          }
          default: throw new Error("bad op " + ops[i]);
        }
      }
      if (lap) lap("apply ops");
      if (watchers.size) tell({ kind: "render", ops: ops.length });
      // attach DOM listeners for plain elements once they exist
      for (const [id, n] of nodes) {
        if (n.pendingDom && n.built) {
          for (const [dom, ev] of n.pendingDom) {
            /** @type {Node} */ (n.el).addEventListener(dom, (e) => {
              if (ev === "submit") e.preventDefault();
              emit(id, ev, ev === "change" ? { value: /** @type {any} */ (e.target).value } : {});
            });
          }
          n.pendingDom = null;
        }
      }
    }
    const ops0 = rt.mount(); lap("rt.mount");
    // opts.replace: the root holds server-rendered HTML (agui ssr). Swap it for the live UI in one step, so nothing flashes.
    if (opts.replace && !opts.hydrate) target.textContent = "";
    if (opts.takeOver) {
      const stage = /** @type {HTMLElement} */ (target.cloneNode(false)); root = stage;
      stage.style.cssText += ";position:absolute;top:0;left:0;width:100%;visibility:hidden;opacity:0;pointer-events:none;z-index:-1";
      const drawn = typeof impl.first === "function" ? impl.first() : undefined;
      target.after(stage);
      try {
        run(ops0, lap);
        // a component may measure itself or place its parts after it is drawn
        await frame(); await frame();
        await drawn?.();
        await pictures(target, stage); await frame();
        carry(/** @type {EarlyRoot} */ (target), stage, () => { const own = target.getAttribute("style"); if (own === null) stage.removeAttribute("style"); else stage.setAttribute("style", own); target.replaceWith(stage); });
      } catch (e) { if (target.isConnected) stage.remove(); throw e; }
    } else run(ops0, lap);
    if (opts.hydrate && !opts.takeOver) { const stage = root; carry(/** @type {EarlyRoot} */ (target), /** @type {HTMLElement} */ (stage), () => target.replaceChildren(...stage.childNodes)); root = target; }
    /** the live tree for the developer tools: kind, name (a component or a tag), props, the DOM node, children */
    /** @param {number} id @returns {any} */
    const treeOf = (id) => {
      const n = node(id);
      return { id, src: rt.debug_src(id), kind: ["component", "element", "text"][n.kind], name: n.name, props: n.props, text: n.kind === 2 ? (n.built ? /** @type {Node} */ (n.el).nodeValue : n.text) : undefined, el: n.el, kids: [...(n.kids || [])].filter((k) => nodes.has(k)).map(treeOf) };
    };
    const debug = {
      get artifact() { return art(); },
      cache,
      /** who reads which state (the reactivity graph) @returns {{ state: string, node: number, src: number, what: string, shown: boolean }[]} */
      reads: () => JSON.parse(rt.debug_reads()),
      tree: () => [...nodes.entries()].filter(([, n]) => n.parent === undefined && n.el && n.el.parentNode).map(([id]) => treeOf(id)),
      /** set a state from the tools; returns an error message, or null when it worked @param {string} name @param {string} json */
      setState(name, json) { try { run(rt.set_state_json(name, json)); return null; } catch (e) { return String(/** @type {any} */ (e).message || e); } },
      /** @param {(e: Record<string, unknown>) => void} f */
      on(f) { watchers.add(f); cache.log.add(f); return () => { watchers.delete(f); cache.log.delete(f); }; },
    };
    return { debug, root, dispatch: emit, state(/** @type {string} */ name) { /* the current value of a state (undefined when there is none) */ const v = JSON.parse(rt.state_json(name)); return v === null ? undefined : v; }, dispose() { alive = false; cache.mounts.delete(onInvalidate); if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onBack); if (typeof window !== "undefined") window.removeEventListener("online", onBack); rt.free(); for (const n of nodes.values()) if (n.dispose) { try { n.dispose(); } catch (e) { console.error(e); } } nodes.clear(); target.textContent = ""; } };
  }
  /** @type {RuntimeApi} */
  const classic = { init: (w) => wasm_bindgen({ module_or_path: w }), get AguiRuntime() { return wasm_bindgen.AguiRuntime; } };
  const g = typeof window !== "undefined" ? window : globalThis;
  g.AguiWeb = { mount: (...a) => mountWith(classic, ...a), mountWith, createQueryCache };
})();
