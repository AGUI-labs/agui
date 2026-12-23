import { D as e, I as t, L as n, M as r, _ as i, c as a, d as o, f as s, k as c, l, m as u, n as d, o as f, t as p, u as m, y as h } from "./web-eTrTSiU0.js";
import { t as g } from "./cn-BcNrc0lC.js";
import { i as _, l as v } from "./motion-hyq8DZYY.js";
// src/components/_common/bottomActionBar/index.tsx
var y = /* @__PURE__ */ h("<div role=region aria-label=\"Action bar\"data-animated style=opacity:0>"), b = /* @__PURE__ */ h("<div><span class=\"inline-flex min-w-5 items-center justify-center rounded border border-primary-subtle-border bg-primary-subtle-bg px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-primary-600 dark:text-primary-300\"></span><span>"), x = /* @__PURE__ */ h("<span aria-hidden=true>"), S = /* @__PURE__ */ h("<button>"), C = /* @__PURE__ */ h("<svg width=13 height=13 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\">"), w = (t) => {
	let n = () => t.open ?? !0, i = () => t.floating ?? !0, [p, h] = r(!1), [v, b] = r();
	c(() => n(), (e) => {
		if (e) {
			h(!0);
			return;
		}
		let t = setTimeout(() => {
			h(!1), b(void 0);
		}, 180);
		return () => clearTimeout(t);
	}), c(() => [
		p(),
		n(),
		v()
	], ([e, t, n]) => {
		if (!e || !n) return;
		let r = _(n, t, 16);
		return () => r.stop();
	}, { defer: !1 }), c(() => [n(), t.onDismiss], ([e, t]) => {
		if (!e || !t) return;
		let n = (e) => {
			e.key === "Escape" && t();
		};
		return document.addEventListener("keydown", n), () => document.removeEventListener("keydown", n);
	});
	let x = () => (() => {
		var e = y();
		return s(() => (e) => b(e), e), l(e, () => t.children), a(() => ({
			e: n() ? "open" : "closed",
			t: o(g("flex flex-wrap items-center gap-2.5 rounded-lg border border-border-strong bg-bg-surface px-3 py-2 text-xs text-text-primary will-change-[transform,opacity]", n() ? "pointer-events-auto" : "pointer-events-none", i() ? "fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 max-w-[calc(100vw-2rem)]" : "w-full justify-between", t.class))
		}), ({ e: t, t: n }, r) => {
			t !== r?.e && u(e, "data-state", t), f(e, n, r?.t);
		}), e;
	})();
	return m(() => m(() => !!p())() ? m(() => m(() => !!(i() && typeof document < "u"))() ? e(d, {
		get mount() {
			return document.body;
		},
		get children() {
			return x();
		}
	}) : x()) : void 0);
};
function T(e) {
	var t = b(), n = t.firstChild, r = n.nextSibling;
	return l(n, () => e.count), l(r, () => e.label ?? "selected"), a(() => o(g("flex items-center gap-2 text-xs text-text-secondary", e.class)), (e, n) => {
		f(t, e, n);
	}), t;
}
function E(e) {
	var t = x();
	return a(() => o(g("hidden h-4 w-px bg-border sm:inline-block", e.class)), (e, n) => {
		f(t, e, n);
	}), t;
}
var D = (r) => {
	let i = n(r, "as", "class", "children");
	return e(p, t({
		get component() {
			return r.as || "div";
		},
		get class() {
			return g("flex flex-wrap items-center gap-1.5", r.class);
		}
	}, i, { get children() {
		return r.children;
	} }));
}, O = (e) => {
	let t = n(e, "label", "class", "children", "onClick");
	var r = S();
	i(r, [{
		type: "button",
		get "aria-label"() {
			return e.label ?? "Dismiss action bar";
		},
		get title() {
			return e.label ?? "Dismiss action bar";
		},
		onClick: (t) => {
			typeof e.onClick == "function" && e.onClick(t);
		},
		get class() {
			return g("inline-flex h-7 w-7 items-center justify-center rounded-md text-text-tertiary transition-colors duration-[140ms] ease-[var(--ease-out)] hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer", e.class);
		}
	}, t], !0);
	var a = v();
	return (typeof a == "function" || Array.isArray(a)) && s(() => a, r), l(r, () => e.children ?? C()), r;
};
export { w as BottomActionBar, D as BottomActionBarActions, O as BottomActionBarClose, T as BottomActionBarCount, E as BottomActionBarDivider };
