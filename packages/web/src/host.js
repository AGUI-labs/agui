// renderer-web-batched: applies the Luna runtime's command buffer to the DOM. Classic script, exposes window.LunaWeb.
//
// Component contract (what a registry's web implementation provides), one function per component name:
//   (ctx) => ({ el, mount?, set(name, value), dispose?() })
//   ctx.props   initial props, all of them, available at construction (so a Heading can pick h1/h2/h3)
//   ctx.emit(event, payload)   report a user event; ignored unless the document handles that event
//   el      the DOM node for this component; mount  where children go (defaults to el)
//   set     called when one prop changes later
//   dispose called once when the component is removed for good (or the app is disposed): release what it holds (framework roots, listeners)
(function () {
  const NONE = 0xffffffff;
  const OP = { CREATE: 1, SET_PROP: 2, SET_TEXT: 3, INSERT: 4, REMOVE: 5, LISTEN: 6 };

  // ---- hydration: the server HTML in `target`, the live UI in `stage` (same shape when the server rendered the same artifact) ----
  const shape = (n) => n.nodeType === 3 ? "#" : n.localName + "(" + [...n.childNodes].map(shape).join(",") + ")";
  const pairs = (a, b, out) => { for (let i = 0; i < a.childNodes.length; i++) { out.push([a.childNodes[i], b.childNodes[i]]); pairs(a.childNodes[i], b.childNodes[i], out); } return out; };
  const at = (root, path) => path.reduce((n, i) => n && n.childNodes[i], root);
  function hydrate(target, stage) {
    const early = target.__lunaEarly || []; if (target.__lunaEarlyStop) target.__lunaEarlyStop();
    const same = [...target.childNodes].map(shape).join() === [...stage.childNodes].map(shape).join();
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
    target.__lunaEarly = null;
  }
  async function mountWith(api, target, artifactJson, impl, opts = {}) {
    // opts.hydrate: build the live UI off-page, carry over what the user already did to the server HTML, swap, replay early events
    let root = opts.hydrate ? document.createElement("div") : target;
    const T = opts.timings || {}; let t = performance.now(); const lap = (k) => { const n = performance.now(); T[k] = (T[k] || 0) + n - t; t = n; };
    await api.init(opts.wasm); // bytes, URL or Response of luna_runtime_bg.wasm
    lap("instantiate");
    const rt = new api.LunaRuntime(typeof artifactJson === "string" ? artifactJson : JSON.stringify(artifactJson));
    lap("parse+compile");
    const strings = [];
    const nodes = new Map(); // id -> {kind, name, props, el, mount, set, listens, built}
    const value = (t, a, b) => {
      if (t === 0) return null;
      if (t === 1) return a === 1;
      if (t === 2) { const f = new Float64Array(new Uint32Array([a, b]).buffer); return f[0]; }
      if (t === 3) return strings[a];
      return JSON.parse(strings[a]);
    };
    function emit(id, ev, payload) {
      const n = nodes.get(id);
      if (!n || !n.listens.has(ev)) return;
      run(rt.dispatch(id, ev, JSON.stringify(payload || {})));
    }
    // a component is built the first time something needs its DOM node: all its initial props are known by then
    function build(n, id) {
      if (n.built) return n;
      n.built = true;
      if (n.kind === 2) { n.el = document.createTextNode(n.text ?? ""); return n; }
      if (n.kind === 1) {
        n.el = document.createElement(n.name);
        for (const [k, v] of Object.entries(n.props)) n.el.setAttribute(k, v == null ? "" : String(v));
        n.set = (k, v) => n.el.setAttribute(k, v == null ? "" : String(v));
        n.mount = n.el;
        return n;
      }
      const f = impl[n.name];
      if (!f) {
        n.el = document.createElement("div"); n.el.textContent = "No implementation for " + n.name; n.el.dataset.lunaUnsupported = n.name;
        n.set = () => {}; return n;
      }
      const c = f({ props: n.props, emit: (ev, p) => emit(id, ev, p) });
      n.el = c.el; n.mount = c.mount || c.el; n.set = c.set || (() => {}); n.dispose = c.dispose;
      return n;
    }
    // Navigation: #anchor changes the hash; anything else leaves the page. Pass opts.onNavigate for client-side routing.
    function navigate(to) { if (to.startsWith("#")) location.hash = to; else location.assign(to); }
    // A resource is a GET of an https URL. No cookies are sent, and a request that takes over 15 s counts as failed.
    let alive = true;
    function doFetch(resource, url, id) {
      const answer = (ok, body) => { if (alive) run(rt.resource_result(resource, id, ok, body)); };
      if (!url.startsWith("https://")) return answer(false, "only https URLs are fetched");
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
      (opts.fetch || fetch)(url, { credentials: "omit", signal: ctl.signal })
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error("request failed: " + r.status))))
        .then((t) => answer(true, t), (e) => answer(false, e.name === "AbortError" ? "request timed out" : String(e.message || e)))
        .finally(() => clearTimeout(timer));
    }
    // a removed subtree is gone for good (the runtime builds it again from scratch if it comes back): drop its entries
    function forget(id) {
      const n = nodes.get(id);
      if (!n) return;
      nodes.delete(id);
      if (n.dispose) { try { n.dispose(); } catch (e) { console.error(e); } }
      if (n.kids) for (const k of n.kids) forget(k);
    }
    function run(ops, lap) {
      const raw = JSON.parse(rt.take_strings()); for (const s of raw) strings.push(s);
      if (lap) lap("strings");
      for (const [kind, a, b, c] of JSON.parse(rt.take_effects())) {
        if (kind === "nav") (opts.onNavigate || navigate)(a);
        else if (kind === "fetch") doFetch(a, b, Number(c));
      }
      for (let i = 0; i < ops.length; ) {
        switch (ops[i]) {
          case OP.CREATE: nodes.set(ops[i + 1], { kind: ops[i + 2], name: strings[ops[i + 3]], props: {}, listens: new Set(), built: false }); i += 4; break;
          case OP.SET_PROP: {
            const id = ops[i + 1], n = nodes.get(id), k = strings[ops[i + 2]], v = value(ops[i + 3], ops[i + 4], ops[i + 5]);
            if (n.built) n.set(k, v); else n.props[k] = v;
            i += 6; break;
          }
          case OP.SET_TEXT: {
            const n = nodes.get(ops[i + 1]), v = value(ops[i + 2], ops[i + 3], ops[i + 4]);
            if (n.built) n.el.nodeValue = v; else n.text = v;
            i += 5; break;
          }
          case OP.INSERT: {
            const parent = ops[i + 1], id = ops[i + 2], before = ops[i + 3];
            const n = build(nodes.get(id), id);
            if (parent !== NONE) { (nodes.get(parent).kids ||= new Set()).add(id); nodes.get(id).parent = parent; }
            const p = parent === NONE ? root : build(nodes.get(parent), parent).mount;
            const b = before === NONE ? null : nodes.get(before).el;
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
            const id = ops[i + 1], ev = strings[ops[i + 2]], n = nodes.get(id);
            n.listens.add(ev);
            if (n.kind === 1) {
              const dom = { press: "click", change: "input", submit: "submit" }[ev];
              const needs = () => build(n, id);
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
            n.el.addEventListener(dom, (e) => {
              if (ev === "submit") e.preventDefault();
              emit(id, ev, ev === "change" ? { value: e.target.value } : {});
            });
          }
          n.pendingDom = null;
        }
      }
    }
    const ops0 = rt.mount(); lap("rt.mount");
    // opts.replace: the root holds server-rendered HTML (luna ssr). Swap it for the live UI in one step, so nothing flashes.
    if (opts.replace && !opts.hydrate) target.textContent = "";
    run(ops0, lap);
    if (opts.hydrate) { hydrate(target, root); root = target; }
    return { dispatch: emit, dispose() { alive = false; rt.free(); for (const n of nodes.values()) if (n.dispose) { try { n.dispose(); } catch (e) { console.error(e); } } nodes.clear(); target.textContent = ""; } };
  }
  const classic = { init: (w) => wasm_bindgen({ module_or_path: w }), get LunaRuntime() { return wasm_bindgen.LunaRuntime; } };
  const g = typeof window !== "undefined" ? window : globalThis;
  g.LunaWeb = { mount: (...a) => mountWith(classic, ...a), mountWith };
})();
