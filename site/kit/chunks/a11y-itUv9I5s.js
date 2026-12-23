import { B as e, D as t, L as n, M as r, S as i, _ as a, c as o, d as s, l as c, m as l, o as u, r as d, s as f, y as p, z as m } from "./web-eTrTSiU0.js";
import { t as h } from "./cn-BcNrc0lC.js";
// src/components/_common/a11y/index.tsx
var g = /* @__PURE__ */ p("<span>"), _ = /* @__PURE__ */ p("<a>"), v = /* @__PURE__ */ p("<div role=status aria-atomic=true>"), y = /* @__PURE__ */ p("<div>"), b = /* @__PURE__ */ p("<button type=button>");
function x(e) {
	let t = n(e, "children", "class");
	var r = g();
	return a(r, [{ get class() {
		return h("absolute h-px w-px overflow-hidden whitespace-nowrap border-0 p-0", "[clip:rect(0,0,0,0)] [clip-path:inset(50%)]", e.class);
	} }, t], !0), c(r, () => e.children), r;
}
function S(e) {
	let t = n(e, "target", "children", "class");
	var r = _();
	return a(r, [{
		get href() {
			return `#${e.target}`;
		},
		get class() {
			return h("fixed top-2 left-2 z-[999] -translate-y-16 rounded-md border border-border-strong bg-bg-surface px-4 py-2 text-sm font-medium text-text-primary opacity-0 shadow-lg transition-[transform,opacity] duration-150", "focus-visible:translate-y-0 focus-visible:opacity-100 focus:translate-y-0 focus:opacity-100", e.class);
		}
	}, t], !0), c(r, () => e.children ?? "Skip to main content"), r;
}
function C(t) {
	let [n, i] = r(""), a, d = (e) => {
		i(""), clearTimeout(a), a = setTimeout(() => i(e), 30);
	};
	e(() => {
		t.ref?.({ announce: d });
	}), m(() => clearTimeout(a));
	var f = v();
	return c(f, n), o(() => ({
		e: t.politeness ?? "polite",
		t: s(h("absolute h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip:rect(0,0,0,0)] [clip-path:inset(50%)]", t.class))
	}), ({ e, t }, n) => {
		e !== n?.e && l(f, "aria-live", e), u(f, t, n?.t);
	}), f;
}
var w = (e) => {
	let [n, a] = r(typeof document < "u" && document.documentElement.dataset.motion === "reduce"), [f, p] = r(typeof document < "u" && document.documentElement.dataset.contrast === "high"), m = [{
		label: "Reduce motion",
		pressed: n,
		onToggle: () => {
			let e = !n();
			a(e), document.documentElement.dataset.motion = e ? "reduce" : "", localStorage.setItem("solidui-reduced-motion", String(e));
		}
	}, {
		label: "High contrast",
		pressed: f,
		onToggle: () => {
			let e = !f();
			p(e), document.documentElement.dataset.contrast = e ? "high" : "", localStorage.setItem("solidui-high-contrast", String(e));
		}
	}];
	var g = y();
	return c(g, t(i, {
		each: m,
		children: (e) => (() => {
			var t = b();
			return d(t, "click", e.onToggle, !0), c(t, () => e.label), o(() => ({
				e: e.pressed() ? "true" : "false",
				t: s(h("rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer", e.pressed() ? "border-primary-subtle-border bg-primary-subtle-bg text-primary-600 dark:text-primary-300" : "border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary"))
			}), ({ e, t: n }, r) => {
				e !== r?.e && l(t, "aria-pressed", e), u(t, n, r?.t);
			}), t;
		})()
	})), o(() => s(h("flex flex-wrap items-center gap-2", e.class)), (e, t) => {
		u(g, e, t);
	}), g;
};
f(["click"]);
export { w as A11yPreferences, C as LiveRegion, S as SkipLink, x as VisuallyHidden };
