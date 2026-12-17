// Web implementation of registry/minimal-ui (plain DOM). Contract: see host.js.
(function () {
  const h = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const str = (v) => (v == null ? "" : String(v));
  // build a component from per-prop setters; every initial prop is applied through the same setters
  function make(el, setters, props, extra = {}) {
    const set = (k, v) => { if (setters[k]) setters[k](v); };
    for (const [k, v] of Object.entries(props)) set(k, v);
    return { el, set, ...extra };
  }
  const impl = {
    Stack: ({ props }) => { const e = h("div"); return make(e, { direction: (v) => (e.dataset.dir = v), gap: (v) => (e.dataset.gap = v) }, props, { mount: e, el: (e.className = "stack", e) }); },
    Grid: ({ props }) => { const e = h("div", "grid"); return make(e, { columns: (v) => (e.style.gridTemplateColumns = `repeat(${v}, minmax(0, 1fr))`), gap: (v) => (e.dataset.gap = v) }, props, { mount: e }); },
    Card: ({ props }) => {
      const e = h("section", "card"), title = h("h3", "card-title"), body = h("div", "card-body");
      e.append(title, body);
      return make(e, { title: (v) => (title.textContent = str(v)), variant: (v) => (e.dataset.variant = v) }, props, { mount: body });
    },
    Heading: ({ props }) => { const e = h("h" + (props.level || 2), "heading"); return make(e, { content: (v) => (e.textContent = str(v)) }, props); },
    Text: ({ props }) => { const e = h("p", "text"); return make(e, { content: (v) => (e.textContent = str(v)), size: (v) => (e.dataset.size = v) }, props); },
    Badge: ({ props }) => { const e = h("span", "badge"); return make(e, { label: (v) => (e.textContent = str(v)), tone: (v) => (e.dataset.tone = v) }, props); },
    Divider: ({ props }) => make(h("hr", "divider"), {}, props),
    Button: ({ props, emit }) => {
      const e = h("button", "btn"); e.type = "button"; e.addEventListener("click", () => emit("press"));
      return make(e, { label: (v) => (e.textContent = str(v)), variant: (v) => (e.dataset.variant = v), disabled: (v) => (e.disabled = !!v) }, props);
    },
    Input: ({ props, emit }) => {
      const w = h("label", "field"), label = w.appendChild(h("span", "field-label")), i = w.appendChild(h("input", "input"));
      i.addEventListener("input", () => emit("change", { value: i.value }));
      return make(w, {
        label: (v) => (label.textContent = str(v)), placeholder: (v) => (i.placeholder = str(v)), kind: (v) => (i.type = v),
        value: (v) => { const s = str(v); if (i.value !== s) i.value = s; }, disabled: (v) => (i.disabled = !!v),
      }, props);
    },
    Table: ({ props }) => {
      const t = h("table", "table"), cap = t.appendChild(h("caption")), head = t.appendChild(h("thead")), body = t.appendChild(h("tbody"));
      let cols = [], rows = [];
      const draw = () => {
        head.textContent = ""; body.textContent = "";
        const tr = head.appendChild(h("tr"));
        for (const c of cols) { const th = tr.appendChild(h("th")); th.textContent = c.label; th.style.textAlign = c.align || "left"; }
        for (const r of rows) { const row = body.appendChild(h("tr")); for (const c of cols) { const td = row.appendChild(h("td")); td.textContent = str(r[c.key]); td.style.textAlign = c.align || "left"; } }
      };
      const c = make(t, { caption: (v) => (cap.textContent = str(v)), columns: (v) => { cols = v; draw(); }, rows: (v) => { rows = v; draw(); } }, props);
      return c;
    },
  };
  window.LunaWebMinimalUi = impl;
})();
