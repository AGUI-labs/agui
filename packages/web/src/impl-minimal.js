// Web implementation of registry/minimal-ui (plain DOM). Contract: see host.js.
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
   * build a component from per-prop setters; every initial prop is applied through the same setters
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
  // checkbox / switch share one shape: a label wrapping a real checkbox input
  // image sources: https, or a path on your own site (/assets/a.png, ./a.png). Never javascript:, data: or //host.
const okSrc = (/** @type {string} */ s) => /^(https:\/\/|\/(?![\\/])|\.\.?\/)/.test(s) && !/[\u0000-\u001f\u007f]/.test(s);
/**
 * @param {Ctx["props"]} props
 * @param {Ctx["emit"]} emit
 * @param {"switch" | "check"} kind
 */
function toggle(props, emit, kind) {
    const w = h("label", kind === "switch" ? "toggle switch" : "toggle check"), i = w.appendChild(h("input")), t = w.appendChild(h("span"));
    i.type = "checkbox"; if (kind === "switch") i.setAttribute("role", "switch");
    i.addEventListener("change", () => emit("change", { checked: i.checked }));
    return make(w, { label: (v) => (t.textContent = str(v)), checked: (v) => { i.checked = !!v; }, disabled: (v) => (i.disabled = !!v) }, props);
  }
  /** @type {Implementation} */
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
      /** @type {{ key: string, label: string, align?: string }[]} */
      let cols = [];
      /** @type {Record<string, unknown>[]} */
      let rows = [];
      const draw = () => {
        head.textContent = ""; body.textContent = "";
        const tr = head.appendChild(h("tr"));
        for (const c of cols) { const th = tr.appendChild(h("th")); th.textContent = c.label; th.style.textAlign = c.align || "left"; }
        for (const r of rows) { const row = body.appendChild(h("tr")); for (const c of cols) { const td = row.appendChild(h("td")); td.textContent = str(r[c.key]); td.style.textAlign = c.align || "left"; } }
      };
      const c = make(t, { caption: (v) => (cap.textContent = str(v)), columns: (v) => { cols = v || []; draw(); }, rows: (v) => { rows = v || []; draw(); } }, props);
      return c;
    },

    Row: ({ props }) => { const e = h("div", "stack"); e.dataset.dir = "row"; return make(e, { gap: (v) => (e.dataset.gap = v) }, props, { mount: e }); },
    Checkbox: ({ props, emit }) => toggle(props, emit, "check"),
    Switch: ({ props, emit }) => toggle(props, emit, "switch"),
    Select: ({ props, emit }) => {
      const w = h("label", "field"), label = w.appendChild(h("span", "field-label")), s = w.appendChild(h("select", "input"));
      /** @type {unknown[]} */
      let opts = [];
      /** @type {unknown} */
      let val;
      let ph = "Select...";
      const draw = () => {
        s.textContent = "";
        const first = s.appendChild(h("option")); first.value = ""; first.textContent = ph; first.disabled = true;
        for (const o of opts) { const op = s.appendChild(h("option")); op.value = op.textContent = str(o); }
        s.value = val == null ? "" : str(val); if (s.value !== str(val ?? "")) s.value = "";
      };
      s.addEventListener("change", () => { val = s.value; emit("change", { value: s.value }); });
      return make(w, { label: (v) => (label.textContent = str(v)), options: (v) => { opts = v || []; draw(); }, value: (v) => { val = v; draw(); }, placeholder: (v) => { ph = str(v); draw(); } }, props);
    },
    DatePicker: ({ props, emit }) => {
      const w = h("label", "field"), label = w.appendChild(h("span", "field-label")), i = w.appendChild(h("input", "input"));
      let mode = "single";
      i.type = "date";
      i.addEventListener("input", () => emit("change", { value: mode === "month" && i.value ? i.value + "-01" : i.value }));
      return make(w, {
        label: (v) => (label.textContent = str(v)),
        mode: (v) => { mode = v; i.type = v === "month" ? "month" : "date"; },
        value: (v) => { const s = str(v).slice(0, mode === "month" ? 7 : 10); if (i.value !== s) i.value = s; },
      }, props);
    },
    Progress: ({ props }) => {
      const w = h("div", "progress"), top = w.appendChild(h("div", "progress-top")), cap = top.appendChild(h("span")), pct = top.appendChild(h("span")), bar = w.appendChild(h("div", "bar")), fill = bar.appendChild(h("div", "fill"));
      bar.setAttribute("role", "progressbar");
      let value = 50, ind = false;
      const draw = () => { const n = Math.max(0, Math.min(100, Number(value) || 0)); fill.style.width = ind ? "" : n + "%"; pct.textContent = ind ? "" : Math.round(n) + "%"; w.dataset.indeterminate = ind ? "1" : ""; };
      return make(w, { label: (v) => (cap.textContent = str(v)), value: (v) => { value = v; draw(); }, variant: (v) => (w.dataset.variant = v), indeterminate: (v) => { ind = !!v; draw(); } }, props);
    },
    Spinner: ({ props }) => { const e = h("span", "spinner"); e.setAttribute("role", "status"); return make(e, { size: (v) => { e.style.width = e.style.height = (Number(v) || 16) + "px"; } }, props); },
    Skeleton: ({ props }) => {
      const e = h("div", "skeleton");
      return make(e, { lines: (v) => { e.textContent = ""; for (let i = 0; i < (Number(v) || 3); i++) e.appendChild(h("span", "skeleton-line")); } }, props);
    },
    Avatar: ({ props }) => {
      const e = h("span", "avatar"), img = h("img");
      let name = "", src = "";
      const draw = () => {
        e.textContent = ""; e.title = name;
        if (src && okSrc(src)) { img.src = src; img.alt = name; e.appendChild(img); }
        else e.textContent = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");
      };
      return make(e, { name: (v) => { name = str(v); draw(); }, src: (v) => { src = str(v); draw(); }, shape: (v) => (e.dataset.shape = v) }, props);
    },
    Image: ({ props }) => {
      const f = h("figure", "figure"), img = f.appendChild(h("img")), cap = f.appendChild(h("figcaption"));
      img.addEventListener("click", () => { if (f.dataset.zoom === "1") f.classList.toggle("zoomed"); });
      return make(f, {
        src: (v) => { const s = str(v); if (okSrc(s)) img.src = s; }, alt: (v) => (img.alt = str(v)), caption: (v) => (cap.textContent = str(v)),
        aspectRatio: (v) => (img.style.aspectRatio = v === "auto" ? "" : str(v)), zoomable: (v) => (f.dataset.zoom = v ? "1" : ""),
      }, props);
    },
    EmptyState: ({ props }) => {
      const e = h("div", "empty"), t = e.appendChild(h("div", "empty-title")), m = e.appendChild(h("div", "empty-msg"));
      return make(e, { title: (v) => (t.textContent = str(v)), message: (v) => (m.textContent = str(v)) }, props);
    },
    Tooltip: ({ props }) => { const e0 = h("span", "tip"); return make(e0, { title: (v) => (e0.dataset.tip = str(v)), placement: (v) => (e0.dataset.placement = v) }, props, { mount: e0 }); },
    Modal: ({ props, emit }) => {
      const back = h("div", "modal-back"), box = back.appendChild(h("div", "modal")), title = box.appendChild(h("h3", "modal-title")), body = box.appendChild(h("div", "modal-body"));
      box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
      back.addEventListener("click", (ev) => { if (ev.target === back) emit("close"); });
      const key = (/** @type {KeyboardEvent} */ ev) => { if (ev.key === "Escape" && back.dataset.open === "1") emit("close"); };
      document.addEventListener("keydown", key);
      return make(back, { open: (v) => (back.dataset.open = v ? "1" : ""), title: (v) => (title.textContent = str(v)), placement: (v) => (back.dataset.placement = v) }, props, { mount: body, dispose: () => document.removeEventListener("keydown", key) });
    },
    Accordion: ({ props }) => {
      const d = h("details", "accordion"), s = d.appendChild(h("summary")), body = d.appendChild(h("div", "accordion-body"));
      return make(d, { title: (v) => (s.textContent = str(v)), open: (v) => (d.open = !!v) }, props, { mount: body });
    },

    Tabs: ({ props, emit }) => {
      const e = h("div", "tabs"); e.setAttribute("role", "tablist");
      /** @type {unknown[]} */
      let tabs = [];
      /** @type {unknown} */
      let val;
      const draw = () => {
        e.textContent = "";
        for (const name of tabs) {
          const b = e.appendChild(h("button", "tab")); b.type = "button"; b.textContent = str(name); b.setAttribute("role", "tab");
          const on = str(name) === str(val ?? tabs[0]); b.dataset.on = on ? "1" : ""; b.setAttribute("aria-selected", String(on));
          b.addEventListener("click", () => { val = str(name); draw(); emit("change", { value: val }); });
        }
      };
      return make(e, { tabs: (v) => { tabs = v || []; draw(); }, value: (v) => { val = v; draw(); } }, props);
    },
    MultiSelect: ({ props, emit }) => {
      const e = h("div", "multi"), tags = e.appendChild(h("div", "multi-tags")), sel = e.appendChild(h("select", "input"));
      /** @type {unknown[]} */
      let opts = [];
      /** @type {string[]} */
      let chosen = [];
      let mode = "multiple", ph = "Select...", dis = false;
      const draw = () => {
        tags.textContent = "";
        for (const v of chosen) { const b = tags.appendChild(h("button", "tag")); b.type = "button"; b.disabled = dis; b.textContent = v + " ×"; b.addEventListener("click", () => { chosen = chosen.filter((x) => x !== v); draw(); emit("change", { value: chosen.join(",") }); }); }
        sel.textContent = ""; const first = sel.appendChild(h("option")); first.value = ""; first.textContent = chosen.length ? "Add…" : ph;
        for (const o of opts.map(str)) if (!chosen.includes(o)) { const op = sel.appendChild(h("option")); op.value = op.textContent = o; }
        sel.disabled = dis; sel.value = "";
      };
      sel.addEventListener("change", () => { if (!sel.value) return; chosen = mode === "single" ? [sel.value] : [...chosen, sel.value]; draw(); emit("change", { value: chosen.join(",") }); });
      return make(e, { options: (v) => { opts = v || []; draw(); }, value: (v) => { chosen = str(v).split(",").map((s) => s.trim()).filter(Boolean); draw(); }, mode: (v) => { mode = v; }, placeholder: (v) => { ph = str(v); draw(); }, disabled: (v) => { dis = !!v; draw(); } }, props);
    },
    TimePicker: ({ props, emit }) => {
      const w = h("label", "field"), label = w.appendChild(h("span", "field-label")), i = w.appendChild(h("input", "input"));
      i.type = "time";
      i.addEventListener("input", () => emit("change", { value: i.value }));
      return make(w, { label: (v) => (label.textContent = str(v)), value: (v) => { const s = str(v).slice(0, 5); if (i.value !== s) i.value = s; }, format: () => {} }, props);
    },
    StatusDot: ({ props }) => {
      const e = h("span", "status"), dot = e.appendChild(h("span", "status-dot")), t = e.appendChild(h("span"));
      return make(e, { status: (v) => (e.dataset.status = v), label: (v) => (t.textContent = str(v)), size: (v) => { dot.style.width = dot.style.height = (Number(v) || 8) + "px"; } }, props);
    },
    Copyable: ({ props }) => {
      const e = h("span", "copyable"), t = e.appendChild(h("code")), b = e.appendChild(h("button", "copy-btn"));
      b.type = "button"; b.textContent = "Copy"; let value = "";
      b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(value); b.textContent = "Copied"; } catch { b.textContent = "Press ⌘C"; } setTimeout(() => (b.textContent = "Copy"), 1200); });
      /** @type {string | undefined} */
      let shown;
      return make(e, { value: (v) => { value = str(v); t.textContent = shown ?? value; }, display: (v) => { shown = v == null ? undefined : str(v); t.textContent = shown ?? value; } }, props);
    },
  };
  window.AguiWebMinimalUi = impl;
})();
