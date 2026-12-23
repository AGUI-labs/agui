import { B as e, D as t, F as n, O as r, c as i, d as a, f as o, l as s, m as c, o as l, y as u } from "./web-eTrTSiU0.js";
import { t as d } from "./cn-BcNrc0lC.js";
import { a as f } from "./motion-hyq8DZYY.js";
import { t as p } from "./chevronDown-H8LGisbi.js";
// src/components/_common/accordion/context.ts
var m = r(), h = /* @__PURE__ */ u("<div>"), g = /* @__PURE__ */ u("<details class=\"group overflow-hidden rounded-md border border-border bg-bg-surface text-text-primary transition-[border-color,background-color] duration-[160ms] ease-[var(--ease-out)] open:border-border-strong\"><summary class=\"flex items-center justify-between gap-2 cursor-pointer px-3 py-2.5 text-[13px] font-medium select-none list-none hover:bg-bg-surface-2/70 transition-colors duration-[150ms]\"><span></span></summary><div class=overflow-hidden><div class=\"border-t border-border-subtle px-3 pb-3 pt-2 text-xs leading-relaxed text-text-secondary\">"), _ = (e) => t(m, {
	get value() {
		return { group: e.group };
	},
	get children() {
		var t = h();
		return s(t, () => e.children), i(() => a(d("space-y-2", e.class)), (e, n) => {
			l(t, e, n);
		}), t;
	}
});
function v(r) {
	let a = n(m), l, u, d, h;
	e(() => {
		if (l && u && d && h) return f(l, u, d, h);
	});
	var _ = g(), v = _.firstChild, y = v.firstChild, b = v.nextSibling, x = b.firstChild;
	return o(() => (e) => l = e, _), o(() => (e) => u = e, v), s(y, () => r.title), s(v, t(p, {
		ref: (e) => h = e,
		size: 14,
		class: "shrink-0 text-text-tertiary transition-colors group-open:text-text-primary"
	}), null), o(() => (e) => d = e, b), s(x, () => r.children), i(() => ({
		e: a?.group,
		t: r.open
	}), ({ e, t }, n) => {
		e !== n?.e && c(_, "name", e), t !== n?.t && c(_, "open", t);
	}), _;
}
export { _ as Accordion, v as AccordionItem };
