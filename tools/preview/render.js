// Reference preview renderer for Luna artifacts (minimal-ui). Plain JS, no deps.
// This is a dev tool for looking at output and for eval screenshots. It is NOT the Rust runtime:
// state is a plain object, bindings re-run on change, no signals, no keyed lists, no lifecycle.
(function () {
  const art = window.__LUNA_ARTIFACT__;
  const state = {};
  const subs = {};
  for (const [k, d] of Object.entries(art.state || {})) state[k] = d.initial !== undefined ? d.initial : { string: "", number: 0, boolean: false }[d.type];
  const sub = (name, fn) => (subs[name] ||= new Set()).add(fn);
  const setState = (name, v) => { state[name] = v; (subs[name] || []).forEach((f) => f()); };
  const isBind = (v) => v !== null && typeof v === "object" && "bind" in v;
  const status = (msg) => { const s = document.getElementById("luna-status"); if (s) s.textContent = msg; };

  function read(path) {
    const parts = path.split(".");
    let cur = state[parts[1]];
    for (const k of parts.slice(2)) cur = cur == null ? cur : cur[k];
    return cur;
  }
  const isFn = (v) => v !== null && typeof v === "object" && "fn" in v;
  const isDyn = (v) => isBind(v) || isFn(v);
  const FN = {
    eq: (a, b) => a === b, neq: (a, b) => a !== b,
    gt: (a, b) => a > b, gte: (a, b) => a >= b, lt: (a, b) => a < b, lte: (a, b) => a <= b,
    not: (a) => !a, and: (...a) => a.every(Boolean), or: (...a) => a.some(Boolean),
    add: (...a) => a.reduce((x, y) => x + y, 0), sub: (a, b) => a - b, mul: (...a) => a.reduce((x, y) => x * y, 1),
    min: (...a) => Math.min(...a), max: (...a) => Math.max(...a),
    concat: (...a) => a.map((x) => (x == null ? "" : String(x))).join(""), length: (a) => (a == null ? 0 : String(a).length),
  };
  // evaluate a literal, binding or expression; payload is the event payload inside action handlers
  function evalv(v, payload) {
    if (isBind(v)) {
      const parts = v.bind.split(".");
      return parts[0] === "event" ? (payload || {})[parts[1]] : read(v.bind);
    }
    if (isFn(v)) {
      if (v.fn === "if") return evalv(v.args[0], payload) ? evalv(v.args[1], payload) : evalv(v.args[2], payload);
      return FN[v.fn](...v.args.map((a) => evalv(a, payload)));
    }
    return v;
  }
  // names of the state an expression reads
  function deps(v, out = new Set()) {
    if (isBind(v)) { const p = v.bind.split("."); if (p[0] === "state") out.add(p[1]); }
    else if (isFn(v)) v.args.forEach((a) => deps(a, out));
    return out;
  }
  // call apply now and again whenever the state it reads changes
  function bound(v, apply) {
    if (!isDyn(v)) { apply(v); return; }
    apply(evalv(v));
    for (const d of deps(v)) sub(d, () => apply(evalv(v)));
  }
  const val = (v) => evalv(v);
  const resolve = (v, payload) => evalv(v, payload);
  // `visible`: the node exists in the page only while the condition holds; an anchor comment keeps its place
  function withVisible(n, node) {
    if (n.visible === undefined || n.visible === true) return node;
    const anchor = document.createComment("visible");
    const frag = document.createDocumentFragment();
    frag.appendChild(anchor);
    if (evalv(n.visible)) frag.appendChild(node);
    if (isDyn(n.visible)) {
      for (const d of deps(n.visible)) sub(d, () => {
        const show = !!evalv(n.visible);
        if (show && !node.parentNode && anchor.parentNode) anchor.parentNode.insertBefore(node, anchor.nextSibling);
        else if (!show && node.parentNode) node.parentNode.removeChild(node);
      });
    }
    return frag;
  }

  function run(actions, payload) {
    for (const a of actions || []) {
      if (a.action === "state.set") setState(a.target, resolve(a.value, payload));
      else if (a.action === "state.update") {
        const cur = state[a.target], by = a.by ?? 1;
        setState(a.target, a.op === "inc" ? cur + by : a.op === "dec" ? cur - by : !cur);
      } else if (a.action === "nav.go") { if (a.to.startsWith("#")) location.hash = a.to; else status("nav.go " + a.to); }
      else if (a.action === "resource.refetch") status("resource.refetch " + a.resource);
    }
  }

  const h = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const text = (el, v) => bound(v, (x) => (el.textContent = x == null ? "" : String(x)));

  const C = {
    Stack: (p) => { const e = h("div", `stack dir-${val(p.direction)} gap-${val(p.gap)}`); return { el: e, mount: e }; },
    Grid: (p) => { const e = h("div", `grid gap-${val(p.gap)}`); e.style.gridTemplateColumns = `repeat(${val(p.columns)}, minmax(0, 1fr))`; return { el: e, mount: e }; },
    Card: (p) => {
      const e = h("section", `card ${val(p.variant)}`);
      if (p.title !== undefined) text(e.appendChild(h("h3", "card-title")), p.title);
      const body = e.appendChild(h("div", "card-body stack dir-column gap-md"));
      return { el: e, mount: body };
    },
    Heading: (p) => { const e = h("h" + val(p.level), "heading"); text(e, p.content); return { el: e }; },
    Text: (p) => { const e = h("p", `text size-${val(p.size)}`); text(e, p.content); return { el: e }; },
    Badge: (p) => { const e = h("span", `badge tone-${val(p.tone)}`); text(e, p.label); return { el: e }; },
    Divider: () => ({ el: h("hr", "divider") }),
    Table: (p) => {
      const t = h("table", "table"); t.style.cssText = "border-collapse:collapse;width:100%";
      if (p.caption !== undefined) text(t.appendChild(h("caption")), p.caption);
      const cols = val(p.columns) || [], rows = val(p.rows) || [];
      const tr = t.appendChild(h("thead")).appendChild(h("tr"));
      for (const c of cols) { const th = tr.appendChild(h("th")); th.textContent = c.label; th.style.cssText = `text-align:${c.align || "left"};padding:4px 8px;border-bottom:1px solid #ccc`; }
      const tb = t.appendChild(h("tbody"));
      for (const r of rows) { const row = tb.appendChild(h("tr")); for (const c of cols) { const td = row.appendChild(h("td")); td.textContent = r[c.key] == null ? "" : String(r[c.key]); td.style.cssText = `text-align:${c.align || "left"};padding:4px 8px`; } }
      return { el: t };
    },

    Button: (p, on) => {
      const e = h("button", `btn ${val(p.variant)}`); e.type = "button"; text(e, p.label);
      bound(p.disabled, (x) => (e.disabled = !!x));
      e.addEventListener("click", () => run(on.press));
      return { el: e };
    },
    Input: (p, on) => {
      const wrap = h("label", "field");
      text(wrap.appendChild(h("span", "field-label")), p.label);
      const i = wrap.appendChild(h("input", "input"));
      i.type = val(p.kind) || "text";
      if (p.placeholder) i.placeholder = val(p.placeholder);
      if (p.value !== undefined) bound(p.value, (x) => { const s = x == null ? "" : String(x); if (i.value !== s) i.value = s; });
      bound(p.disabled, (x) => (i.disabled = !!x));
      i.addEventListener("input", () => run(on.change, { value: i.value }));
      return { el: wrap };
    },
  };

  // solidui registry: same look, different component contract (props named as in registry/solidui/manifest.json)
  const S = {
    Stack: (p) => { const e = h("div", `stack dir-column gap-${val(p.gap)}`); return { el: e, mount: e }; },
    Row: (p) => { const e = h("div", `stack dir-row gap-${val(p.gap)}`); e.style.flexWrap = "wrap"; return { el: e, mount: e }; },
    Grid: (p) => { const e = h("div", `grid gap-${val(p.gap)}`); e.style.gridTemplateColumns = `repeat(${val(p.columns)}, minmax(0, 1fr))`; return { el: e, mount: e }; },
    Card: (p) => {
      const e = h("section", "card elevated");
      if (p.title !== undefined) text(e.appendChild(h("h3", "card-title")), p.title);
      if (p.subtitle !== undefined) text(e.appendChild(h("p", "text size-sm")), p.subtitle);
      const body = e.appendChild(h("div", "card-body stack dir-column gap-md"));
      return { el: e, mount: body };
    },
    Heading: (p) => { const e = h("h" + val(p.level), "heading"); text(e, p.text); return { el: e }; },
    Text: (p) => { const e = h("p", "text size-md"); text(e, p.text); return { el: e }; },
    Badge: (p) => { const e = h("span", "badge tone-neutral"); text(e, p.label); return { el: e }; },
    Divider: () => ({ el: h("hr", "divider") }),
    Table: (p) => {
      const t = h("table", "table"); t.style.cssText = "border-collapse:collapse;width:100%";
      if (p.caption !== undefined) text(t.appendChild(h("caption")), p.caption);
      const cols = val(p.columns) || [], rows = val(p.rows) || [];
      const tr = t.appendChild(h("thead")).appendChild(h("tr"));
      for (const c of cols) { const th = tr.appendChild(h("th")); th.textContent = c.label; th.style.cssText = `text-align:${c.align || "left"};padding:4px 8px;border-bottom:1px solid #ccc`; }
      const tb = t.appendChild(h("tbody"));
      for (const r of rows) { const row = tb.appendChild(h("tr")); for (const c of cols) { const td = row.appendChild(h("td")); td.textContent = r[c.key] == null ? "" : String(r[c.key]); td.style.cssText = `text-align:${c.align || "left"};padding:4px 8px`; } }
      return { el: t };
    },

    Button: (p, on) => {
      const e = h("button", `btn ${val(p.variant)}`); e.type = "button"; text(e, p.label);
      bound(p.disabled, (x) => (e.disabled = !!x));
      e.addEventListener("click", () => run(on.press));
      return { el: e };
    },
    Input: (p, on) => {
      const wrap = h("label", "field");
      if (p.label !== undefined) text(wrap.appendChild(h("span", "field-label")), p.label);
      const i = wrap.appendChild(h("input", "input")); i.type = val(p.inputType) || "text";
      if (p.placeholder) i.placeholder = val(p.placeholder);
      if (p.value !== undefined) bound(p.value, (x) => { const t = x == null ? "" : String(x); if (i.value !== t) i.value = t; });
      bound(p.disabled, (x) => (i.disabled = !!x));
      i.addEventListener("input", () => run(on.change, { value: i.value }));
      return { el: wrap };
    },
    Checkbox: (p, on) => {
      const wrap = h("label", "field"); const i = wrap.appendChild(h("input")); i.type = "checkbox";
      wrap.appendChild(h("span", "field-label")); text(wrap.lastChild, p.label);
      bound(p.checked, (x) => (i.checked = !!x)); bound(p.disabled, (x) => (i.disabled = !!x));
      i.addEventListener("change", () => run(on.change, { checked: i.checked }));
      return { el: wrap };
    },
    Switch: (p, on) => {
      const wrap = h("label", "field"); const i = wrap.appendChild(h("input")); i.type = "checkbox"; i.setAttribute("role", "switch");
      wrap.appendChild(h("span", "field-label")); text(wrap.lastChild, p.label);
      bound(p.checked, (x) => (i.checked = !!x)); bound(p.disabled, (x) => (i.disabled = !!x));
      i.addEventListener("change", () => run(on.change, { checked: i.checked }));
      return { el: wrap };
    },
    Select: (p, on) => {
      const wrap = h("label", "field");
      if (p.label !== undefined) text(wrap.appendChild(h("span", "field-label")), p.label);
      const sel = wrap.appendChild(h("select", "input"));
      const ph = sel.appendChild(h("option")); ph.value = ""; ph.textContent = val(p.placeholder);
      for (const o of val(p.options) || []) { const op = sel.appendChild(h("option")); op.value = op.textContent = o; }
      if (p.value !== undefined) bound(p.value, (x) => (sel.value = x == null ? "" : String(x)));
      sel.addEventListener("change", () => run(on.change, { value: sel.value }));
      return { el: wrap };
    },
    DatePicker: (p, on) => {
      const wrap = h("label", "field");
      if (p.label !== undefined) text(wrap.appendChild(h("span", "field-label")), p.label);
      const i = wrap.appendChild(h("input", "input")); i.type = "date";
      if (p.value !== undefined) bound(p.value, (x) => (i.value = x == null ? "" : String(x)));
      i.addEventListener("change", () => run(on.change, { value: i.value }));
      return { el: wrap };
    },
    Progress: (p) => {
      const wrap = h("div", "field");
      if (p.label !== undefined) text(wrap.appendChild(h("span", "field-label")), p.label);
      const pr = wrap.appendChild(h("progress")); pr.max = 100; bound(p.value, (x) => (pr.value = x));
      return { el: wrap };
    },
    Spinner: () => { const e = h("span", "text size-sm"); e.textContent = "Loading..."; return { el: e }; },
    Skeleton: (p) => { const e = h("div", "stack dir-column gap-sm"); for (let k = 0; k < (val(p.lines) || 3); k++) { const l = e.appendChild(h("div")); l.style.cssText = "height:10px;background:#ddd;border-radius:4px"; } return { el: e }; },
    Avatar: (p) => { const e = h("span", "badge tone-neutral"); bound(p.name, (x) => (e.textContent = String(x || "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase())); return { el: e }; },
    Image: (p) => { const f = h("figure"); const im = f.appendChild(h("img")); bound(p.src, (x) => im.setAttribute("src", x)); bound(p.alt, (x) => im.setAttribute("alt", x)); im.style.maxWidth = "100%"; if (p.caption !== undefined) text(f.appendChild(h("figcaption")), p.caption); return { el: f }; },
    EmptyState: (p) => { const e = h("div", "card"); text(e.appendChild(h("h3", "card-title")), p.title); if (p.message !== undefined) text(e.appendChild(h("p", "text size-md")), p.message); return { el: e }; },
    Tooltip: (p) => { const e = h("span"); bound(p.title, (x) => e.setAttribute("title", x)); return { el: e, mount: e }; },
    Modal: (p, on) => {
      const e = h("div", "card elevated"); e.setAttribute("role", "dialog");
      if (p.title !== undefined) text(e.appendChild(h("h3", "card-title")), p.title);
      const body = e.appendChild(h("div", "card-body stack dir-column gap-md"));
      const wrap = h("div"); wrap.appendChild(e);
      bound(p.open, (x) => (wrap.style.display = x ? "" : "none"));
      e.addEventListener("keydown", (ev) => { if (ev.key === "Escape") run(on.close); });
      return { el: wrap, mount: body };
    },
    Accordion: (p) => {
      const d = h("details"); const sm = d.appendChild(h("summary")); text(sm, p.title); bound(p.open, (x) => (d.open = !!x));
      const body = d.appendChild(h("div", "stack dir-column gap-md")); return { el: d, mount: body };
    },
  };
  const IMPL = Object.keys((art.pins && art.pins.registry) || {})[0] === "solidui" ? S : C;

  const kids = art.nodes.map(() => []);
  const roots = [];
  art.nodes.forEach((n, i) => (n.parent == null ? roots : kids[n.parent]).push(i));

  function render(i) {
    const n = art.nodes[i];
    let out;
    if (n.kind === "text") { const t = document.createTextNode(""); bound(n.text, (x) => (t.nodeValue = x == null ? "" : String(x))); return withVisible(n, t); }
    if (n.kind === "element") {
      const e = document.createElement(n.name);
      for (const [k, v] of Object.entries(n.props || {})) bound(v, (x) => e.setAttribute(k, x));
      const on = n.on || {};
      if (on.press) e.addEventListener("click", () => run(on.press));
      if (on.change) e.addEventListener("input", (ev) => run(on.change, { value: ev.target.value }));
      if (on.submit) e.addEventListener("submit", (ev) => { ev.preventDefault(); run(on.submit); });
      out = { el: e, mount: e };
    } else {
      const impl = IMPL[n.name];
      if (!impl) { const e = h("div", "unknown"); e.textContent = "No preview for " + n.name; return e; }
      out = impl(n.props || {}, n.on || {});
    }
    for (const c of kids[i]) (out.mount || out.el).appendChild(render(c));
    return withVisible(n, out.el);
  }

  const root = document.getElementById("luna-root");
  roots.forEach((r) => root.appendChild(render(r)));
})();
