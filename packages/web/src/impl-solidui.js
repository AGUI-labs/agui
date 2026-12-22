// Reference web implementation of registry/solidui in plain DOM (the real one is solidUI's Solid kit). Contract: see host.js.
(function () {
  /**
   * @typedef {import("../index.d.ts").Implementation} Implementation
   * @typedef {import("../index.d.ts").Component} Component
   * @typedef {import("../index.d.ts").Ctx} Ctx
   * A setter per prop. The value comes from the document at run time, so it can be anything: each setter turns it into what it needs.
   * @typedef {Record<string, (v: any) => unknown>} Setters
   */
  /**
   * @template {keyof HTMLElementTagNameMap} K
   * @overload
   * @param {K} tag
   * @param {string} [cls]
   * @returns {HTMLElementTagNameMap[K]}
   */
  /**
   * @overload
   * @param {string} tag
   * @param {string} [cls]
   * @returns {HTMLElement}
   */
  /**
   * @param {string} tag
   * @param {string} [cls]
   */
  function h(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }
  const str = (/** @type {unknown} */ v) => (v == null ? "" : String(v));
  /**
   * @param {Node} el
   * @param {Setters} setters
   * @param {Record<string, unknown>} props
   * @param {Partial<Component>} [extra]
   * @returns {Component}
   */
  function make(el, setters, props, extra = {}) {
    const set = (/** @type {string} */ k, /** @type {unknown} */ v) => { if (setters[k]) setters[k](v); };
    for (const [k, v] of Object.entries(props)) set(k, v);
    return { el, set, ...extra };
  }
  /** @type {(cls: string) => Implementation[string]} */
  const box = (cls) => ({ props }) => { const e = h("div", cls); return make(e, { gap: (v) => (e.dataset.gap = v), columns: (v) => (e.style.gridTemplateColumns = `repeat(${v}, minmax(0, 1fr))`) }, props, { mount: e }); };
  /** @type {(props: Ctx["props"], label: string, control: Node) => [HTMLLabelElement, HTMLSpanElement]} */
  const field = (props, label, control) => { const w = h("label", "field"); const l = w.appendChild(h("span", "field-label")); w.appendChild(control); return [w, l]; };
  /** @type {Implementation} */
  const impl = {
    Column: box("stack"), Row: box("row"), Grid: box("grid"),
    // layers: every child in one grid cell; the first fills it, the others are placed by align (native.css)
    Stack: ({ props }) => { const e = h("div", "layers"); e.dataset.align = "center"; return make(e, { align: (v) => (e.dataset.align = typeof v === "string" ? v : "center") }, props); },
    Card: ({ props }) => {
      const e = h("section", "card"), title = e.appendChild(h("h3", "card-title")), sub = e.appendChild(h("p", "text")), body = e.appendChild(h("div", "card-body"));
      return make(e, { title: (v) => (title.textContent = str(v)), subtitle: (v) => (sub.textContent = str(v)) }, props, { mount: body });
    },
    Heading: ({ props }) => { const e = h("h" + (props.level || 2), "heading"); return make(e, { text: (v) => (e.textContent = str(v)) }, props); },
    Text: ({ props }) => { const e = h("p", "text"); return make(e, { text: (v) => (e.textContent = str(v)) }, props); },
    Badge: ({ props }) => { const e = h("span", "badge"); return make(e, { label: (v) => (e.textContent = str(v)) }, props); },
    Divider: ({ props }) => make(h("hr", "divider"), {}, props),
    Button: ({ props, emit }) => {
      const e = h("button", "btn"); e.type = "button"; e.addEventListener("click", () => emit("press"));
      return make(e, { label: (v) => (e.textContent = str(v)), variant: (v) => (e.dataset.variant = v), disabled: (v) => (e.disabled = !!v), loading: (v) => (e.dataset.loading = v) }, props);
    },
    Input: ({ props, emit }) => {
      const i = h("input", "input"); const [w, l] = field(props, "", i);
      i.addEventListener("input", () => emit("change", { value: i.value }));
      return make(w, { label: (v) => (l.textContent = str(v)), placeholder: (v) => (i.placeholder = str(v)), inputType: (v) => (i.type = v), value: (v) => { const s = str(v); if (i.value !== s) i.value = s; }, disabled: (v) => (i.disabled = !!v) }, props);
    },
    Checkbox: ({ props, emit }) => {
      const i = h("input"); i.type = "checkbox"; const w = h("label", "field"); w.appendChild(i); const l = w.appendChild(h("span", "field-label"));
      i.addEventListener("change", () => emit("change", { checked: i.checked }));
      return make(w, { label: (v) => (l.textContent = str(v)), checked: (v) => (i.checked = !!v), disabled: (v) => (i.disabled = !!v) }, props);
    },
    Switch: ({ props, emit }) => {
      const i = h("input"); i.type = "checkbox"; i.setAttribute("role", "switch"); const w = h("label", "field"); w.appendChild(i); const l = w.appendChild(h("span", "field-label"));
      i.addEventListener("change", () => emit("change", { checked: i.checked }));
      return make(w, { label: (v) => (l.textContent = str(v)), checked: (v) => (i.checked = !!v), disabled: (v) => (i.disabled = !!v) }, props);
    },
    Select: ({ props, emit }) => {
      const s = h("select", "input"); const [w, l] = field(props, "", s); let ph = "", value = "";
      /** @type {unknown[]} */
      let opts = [];
      // drawn again when the options or the placeholder change (in any order); the chosen value is kept
      const draw = () => { s.textContent = ""; const o0 = s.appendChild(h("option")); o0.value = ""; o0.textContent = ph; for (const o of opts) { const op = s.appendChild(h("option")); op.value = op.textContent = /** @type {string} */ (o); } s.value = value; };
      s.addEventListener("change", () => { value = s.value; emit("change", { value: s.value }); });
      return make(w, { label: (v) => (l.textContent = str(v)), placeholder: (v) => { ph = str(v); draw(); }, options: (v) => { opts = v || []; draw(); }, value: (v) => { value = str(v); s.value = value; } }, props);
    },
    DatePicker: ({ props, emit }) => {
      const i = h("input", "input"); i.type = "date"; const [w, l] = field(props, "", i);
      i.addEventListener("change", () => emit("change", { value: i.value }));
      return make(w, { label: (v) => (l.textContent = str(v)), value: (v) => (i.value = str(v)) }, props);
    },
    Progress: ({ props }) => {
      const w = h("div", "field"), l = w.appendChild(h("span", "field-label")), p = w.appendChild(h("progress")); p.max = 100;
      return make(w, { label: (v) => (l.textContent = str(v)), value: (v) => (p.value = v) }, props);
    },
    Spinner: ({ props }) => make(Object.assign(h("span", "text"), { textContent: "Loading..." }), {}, props),
    Skeleton: ({ props }) => { const e = h("div", "stack"); return make(e, { lines: (v) => { e.textContent = ""; for (let k = 0; k < v; k++) e.appendChild(h("div", "skeleton-shimmer")); } }, props); },
    Avatar: ({ props }) => { const e = h("span", "badge"); return make(e, { name: (v) => (e.textContent = str(v).split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase()) }, props); },
    Image: ({ props }) => {
      const f = h("figure"), im = f.appendChild(h("img")), cap = f.appendChild(h("figcaption"));
      return make(f, { src: (v) => im.setAttribute("src", str(v)), alt: (v) => im.setAttribute("alt", str(v)), caption: (v) => (cap.textContent = str(v)) }, props);
    },
    EmptyState: ({ props }) => { const e = h("div", "card"), t = e.appendChild(h("h3", "card-title")), m = e.appendChild(h("p", "text")); return make(e, { title: (v) => (t.textContent = str(v)), message: (v) => (m.textContent = str(v)) }, props); },
    Tooltip: ({ props }) => { const e = h("span"); return make(e, { title: (v) => e.setAttribute("title", str(v)) }, props, { mount: e }); },
    Modal: ({ props, emit }) => {
      const w = h("div"), d = w.appendChild(h("div", "card")), t = d.appendChild(h("h3", "card-title")), body = d.appendChild(h("div", "card-body"));
      d.setAttribute("role", "dialog"); d.tabIndex = -1;
      d.addEventListener("keydown", (e) => { if (e.key === "Escape") emit("close"); });
      return make(w, { open: (v) => (w.style.display = v ? "" : "none"), title: (v) => (t.textContent = str(v)) }, props, { mount: body });
    },
    Accordion: ({ props }) => {
      const d = h("details"), s = d.appendChild(h("summary")), body = d.appendChild(h("div", "stack"));
      return make(d, { title: (v) => (s.textContent = str(v)), open: (v) => (d.open = !!v) }, props, { mount: body });
    },
    // the minimal set's table, looked up when used (impl-minimal.js may load after this file)
    Table: (c) => window.AguiWebMinimalUi.Table(c),
  };
  window.AguiWebSolidUi = impl;
})();
