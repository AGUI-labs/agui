// renderer-web-batched: applies the AGUI runtime's command buffer to the DOM. Classic script, exposes window.AguiWeb.
//
// Component contract (what a registry's web implementation provides), one function per component name:
//   (ctx) => ({ el, mount?, set(name, value), dispose?() })
//   ctx.props   initial props, all of them, available at construction (so a Heading can pick h1/h2/h3)
//   ctx.emit(event, payload)   report a user event; ignored unless the document handles that event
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
   * May this attribute with this value be set on an element?
   * @param {string} name
   * @param {unknown} value
   */
  function attrAllowed(name, value) {
    const lower = String(name).toLowerCase();
    if (lower.startsWith("on")) return false;
    if (!(ELEMENT_ATTRS.includes(name) || isDataOrAria(lower))) return false;
    if (name === "style") return typeof value === "string" && styleProblem(value) === null;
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
  /** @type {(n: Node) => string} */
  const shape = (n) => n.nodeType === 3 ? "#" : /** @type {Element} */ (n).localName + "(" + [...n.childNodes].map(shape).join(",") + ")";
  /** @type {(a: Node, b: Node, out: [any, any][]) => [any, any][]} the matching nodes of two trees of the same shape */
  const pairs = (a, b, out) => { for (let i = 0; i < a.childNodes.length; i++) { out.push([a.childNodes[i], b.childNodes[i]]); pairs(a.childNodes[i], b.childNodes[i], out); } return out; };
  /** @type {(root: Node, path: number[]) => any} */
  const at = (root, path) => path.reduce((/** @type {Node | undefined} */ n, i) => n && n.childNodes[i], root);
  /**
   * @param {EarlyRoot} target
   * @param {HTMLElement} stage
   */
  function hydrate(target, stage) {
    const early = target.__aguiEarly || []; if (target.__aguiEarlyStop) target.__aguiEarlyStop();
    const same = [...target.childNodes].map(shape).join() === [...stage.childNodes].map(shape).join();
    /** @type {[any, number | null, number | null] | null} */
    let focus = null;
    if (same) {
      const active = document.activeElement;
      for (const [s, l] of pairs(target, stage, [])) {
        if (s.nodeType !== 1) continue;
        // what the user changed in the server HTML (value, checked, open) survives; untouched fields keep the live value
        if (s.localName === "input" && s.type !== "checkbox" && s.value !== s.defaultValue) l.value = s.value;
        else if (s.localName === "input" && s.type === "checkbox" && s.checked !== s.defaultChecked) l.checked = s.checked;
        else if (s.localName === "select" && s.selectedIndex !== [...s.options].findIndex((o) => o.defaultSelected)) l.selectedIndex = s.selectedIndex;
        else if (s.localName === "details" && s.open !== s.hasAttribute("open")) l.open = s.open;
        if (s === active) focus = [l, s.selectionStart, s.selectionEnd];
      }
    }
    const y = window.scrollY;
    target.replaceChildren(...stage.childNodes);
    window.scrollTo(window.scrollX, y);
    if (focus) { try { focus[0].focus({ preventScroll: true }); if (focus[1] != null) focus[0].setSelectionRange(focus[1], focus[2]); } catch {} }
    if (same) {
      for (const e of early) {
        const n = at(target, e.path); if (!n) continue;
        if (e.type === "click") n.click();
        else { if (n.type === "checkbox") n.checked = e.value; else n.value = e.value; n.dispatchEvent(new Event(e.type, { bubbles: true })); }
      }
    }
    target.__aguiEarly = null;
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
   * @param {RuntimeApi} api
   * @param {Element} target
   * @param {object | string} artifactJson
   * @param {Implementation} impl
   * @param {HostOptions} [opts]
   */
  async function mountWith(api, target, artifactJson, impl, opts = {}) {
    // opts.hydrate: build the live UI off-page, carry over what the user already did to the server HTML, swap, replay early events
    /** @type {Element} */
    let root = opts.hydrate ? document.createElement("div") : target;
    const T = opts.timings || {}; let t = performance.now(); const lap = (/** @type {string} */ k) => { const n = performance.now(); T[k] = (T[k] || 0) + n - t; t = n; };
    // a kit that loads each component's code when a page needs it (solidUI's) has load(names): fetch this page's, next to the wasm
    const loading = typeof impl.load === "function" ? impl.load(componentNames(typeof artifactJson === "string" ? JSON.parse(artifactJson) : artifactJson)) : undefined;
    await api.init(opts.wasm); // bytes, URL or Response of agui_runtime_bg.wasm
    await loading;
    lap("instantiate");
    const rt = new api.AguiRuntime(typeof artifactJson === "string" ? artifactJson : JSON.stringify(artifactJson));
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
     */
    function emit(id, ev, payload) {
      const n = nodes.get(id);
      if (!n || !n.listens.has(ev)) return;
      run(rt.dispatch(id, ev, JSON.stringify(payload || {})));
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
        const put = (/** @type {string} */ k, /** @type {unknown} */ v) => { if (attrAllowed(k, v)) el.setAttribute(k, v == null ? "" : String(v)); };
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
      const c = f({ props: n.props, emit: (ev, p) => emit(id, ev, p) });
      n.el = c.el; n.mount = c.mount || c.el; n.set = c.set || (() => {}); n.dispose = c.dispose;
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
    function doFetch(resource, url, id) {
      const answer = (/** @type {boolean} */ ok, /** @type {string} */ body) => { if (alive) run(rt.resource_result(resource, id, ok, body)); };
      if (!url.startsWith("https://") && !sameSite(url)) return answer(false, "only https URLs and this site's own /paths are fetched");
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
      (opts.fetch || fetch)(url, { credentials: "omit", signal: ctl.signal })
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error("request failed: " + r.status))))
        .then((t) => answer(true, t), (/** @type {any} */ e) => answer(false, e.name === "AbortError" ? "request timed out" : String(e.message || e)))
        .finally(() => clearTimeout(timer));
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
      const answer = (/** @type {boolean} */ ok, /** @type {string} */ text) => { if (alive) run(rt.mutation_result(mutation, id, ok, text)); };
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
        if (kind === "nav") (opts.onNavigate || navigate)(a);
        else if (kind === "theme") (opts.onTheme || toggleTheme)();
        else if (kind === "fetch") doFetch(a, b, Number(c));
        else if (kind === "mutate") doMutate(a, b, c, d, Number(e));
      }
      for (let i = 0; i < ops.length; ) {
        switch (ops[i]) {
          case OP.CREATE: nodes.set(ops[i + 1], { kind: ops[i + 2], name: strings[ops[i + 3]], props: {}, listens: new Set(), built: false }); i += 4; break;
          case OP.SET_PROP: {
            const id = ops[i + 1], n = node(id), k = strings[ops[i + 2]], v = value(ops[i + 3], ops[i + 4], ops[i + 5]);
            if (n.built) /** @type {NonNullable<HostNode["set"]>} */ (n.set)(k, v); else n.props[k] = v;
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
    run(ops0, lap);
    if (opts.hydrate) { hydrate(/** @type {EarlyRoot} */ (target), /** @type {HTMLElement} */ (root)); root = target; }
    return { dispatch: emit, state(/** @type {string} */ name) { /* the current value of a state (undefined when there is none) */ const v = JSON.parse(rt.state_json(name)); return v === null ? undefined : v; }, dispose() { alive = false; rt.free(); for (const n of nodes.values()) if (n.dispose) { try { n.dispose(); } catch (e) { console.error(e); } } nodes.clear(); target.textContent = ""; } };
  }
  /** @type {RuntimeApi} */
  const classic = { init: (w) => wasm_bindgen({ module_or_path: w }), get AguiRuntime() { return wasm_bindgen.AguiRuntime; } };
  const g = typeof window !== "undefined" ? window : globalThis;
  g.AguiWeb = { mount: (...a) => mountWith(classic, ...a), mountWith };
})();
