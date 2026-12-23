import { B as e, D as t, F as n, I as r, L as i, M as a, O as o, i as s, k as c, t as l, u } from "./web-eTrTSiU0.js";
import { t as d } from "./cn-BcNrc0lC.js";
import { o as f } from "./motion-hyq8DZYY.js";
// src/components/_common/expand/context.ts
var p = o(), m = () => {
	let e = n(p);
	if (!e) throw Error("Expand component must be inside [Expand]");
	return e;
}, h = (e) => {
	let [n, r] = a(!1);
	return t(p, {
		value: {
			isOpen: n,
			toggle: () => r((e) => !e),
			open: () => r(!0),
			close: () => r(!1)
		},
		get children() {
			return e?.children;
		}
	});
}, g = (e) => {
	let n = i(e, "children", "style", "ref", "as");
	return t(l, r({
		get component() {
			return e?.as || "button";
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? s(n, t) : e && (e.ref = t);
		},
		get class() {
			return d("outline-none cursor-pointer text-sm hover:bg-bg-surface-3 focus:bg-bg-surface-3", e?.style);
		}
	}, n, { get children() {
		return e?.children;
	} }));
}, _ = (n) => {
	let a = i(n, "children", "style", "ref", "as"), o = m(), s;
	return e(() => {
		if (s) return f(s);
	}), t(l, r({
		get component() {
			return n?.as || "button";
		},
		ref: (e) => {
			s = e, n?.ref?.(e);
		},
		get class() {
			return d("outline-none cursor-pointer px-1 py-1 rounded text-sm hover:bg-bg-surface-2 focus:bg-bg-surface-2 hover:cursor-pointer", n?.style);
		}
	}, a, {
		get onClick() {
			return o?.toggle;
		},
		get children() {
			return n?.children;
		}
	}));
}, v = (e) => {
	let n = i(e, "children", "style", "ref", "as"), o = m(), [s, f] = a(!1), [p, h] = a(!1);
	return c(() => o.isOpen(), (e) => {
		if (e) {
			h(!0);
			let e = requestAnimationFrame(() => f(!0));
			return () => cancelAnimationFrame(e);
		}
		f(!1);
		let t = setTimeout(() => h(!1), 200);
		return () => clearTimeout(t);
	}), u(() => u(() => !!p())() ? t(l, r({
		get component() {
			return e?.as || "div";
		},
		"data-animated": !0,
		get class() {
			return d("p-2 bg-bg-surface-2 text-text-primary rounded-sm transition-[opacity,transform] duration-[200ms] ease-[var(--ease-out)]", e?.style);
		},
		get style() {
			return {
				opacity: s() ? "1" : "0",
				transform: s() ? "translateY(0) scale(1)" : "translateY(-4px) scale(0.98)",
				"pointer-events": s() ? "auto" : "none"
			};
		}
	}, n, { get children() {
		return e?.children;
	} })) : void 0);
};
export { h as Expand, g as ExpandAction, v as ExpandContent, _ as ExpandTrigger, m as useExpand };
