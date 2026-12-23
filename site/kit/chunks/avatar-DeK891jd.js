import { A as e, D as t, F as n, I as r, L as i, M as a, O as o, _ as s, i as c, k as l, l as u, t as d, u as f, y as p } from "./web-eTrTSiU0.js";
import { t as m } from "./createBgColor-DOdIowda.js";
import { t as h } from "./cn-BcNrc0lC.js";
// src/reactive/createInitials.ts
var g = (t) => e(() => {
	let e = typeof t == "function" ? t() : t;
	if (!e) return "";
	let n = e.trim().split(/\s+/), r = "";
	return r = n.length > 1 ? (n[0]?.[0] || "").toUpperCase() + (n[1]?.[0] || "").toUpperCase() : (n[0]?.[0] || "").toUpperCase(), r;
}), _ = o(), v = /* @__PURE__ */ p("<img>"), y = /* @__PURE__ */ p("<span>"), b = /* @__PURE__ */ p("<div>"), x = {
	circle: "rounded-full",
	rounded: "rounded-lg",
	square: "rounded-none"
}, S = () => {
	try {
		return n(_);
	} catch {
		return;
	}
}, C = {
	Root: (e) => {
		let [n, r] = a(!1), [i, o] = a(!1);
		return t(_, {
			value: {
				isError: n,
				setError: r,
				hasImage: i,
				setHasImage: o,
				shape: () => e.shape ?? "circle"
			},
			get children() {
				return e.children;
			}
		});
	},
	Container: (e) => {
		let n = i(e, "children", "ref", "style", "as", "shape"), a = S();
		return t(d, r({
			get component() {
				return e.as || "span";
			},
			ref(t) {
				var n = e.ref;
				typeof n == "function" || Array.isArray(n) ? c(n, t) : e.ref = t;
			},
			get class() {
				return h("relative inline-flex h-8 w-8 shrink-0 items-center justify-center", x[e.shape ?? a?.shape() ?? "circle"], e.style);
			}
		}, n, { get children() {
			return e.children;
		} }));
	},
	Group: (e) => {
		let t = i(e, "style", "class", "children");
		var n = b();
		return s(n, [{
			get class() {
				return h("flex items-center -space-x-2", e.style, e.class);
			},
			role: "group"
		}, t], !0), u(n, () => e.children), n;
	},
	Image: (e) => {
		let t = i(e, "style", "src", "class"), n = S();
		return l(() => e.src, (e) => {
			e && String(e).trim() ? (n?.setHasImage(!0), n?.setError(!1)) : (n?.setHasImage(!1), n?.setError(!0));
		}), f(() => f(() => !(!n?.hasImage() || n?.isError()))() ? (() => {
			var r = v();
			return s(r, [{
				get class() {
					return h("h-full w-full object-cover", x[n?.shape() ?? "circle"], e.style, e.class);
				},
				onError: () => n?.setError(!0),
				get src() {
					return e.src;
				}
			}, t], !1), r;
		})() : void 0);
	},
	Badge: (e) => {
		let t = i(e, "style", "class");
		var n = y();
		return s(n, [{
			"data-av-badge": "true",
			get class() {
				return h("absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-bg-surface bg-success-500", e.style, e.class);
			}
		}, t], !1), n;
	},
	Fallback: (e) => {
		let t = i(e, "style", "class", "text"), n = S(), r = () => typeof e.text == "function" ? e.text() : e.text, a = g(r), [o, c] = m(r, { mode: "soft-bg" });
		return f(() => f(() => !(n?.hasImage() && !n?.isError()))() ? (() => {
			var r = b();
			return s(r, [{
				"data-av-badge": "true",
				get class() {
					return h("flex h-full w-full items-center justify-center text-xs font-semibold select-none", x[n?.shape() ?? "circle"], e.style, e.class);
				},
				get style() {
					return {
						"background-color": o(),
						color: c()
					};
				}
			}, t], !0), u(r, () => a() || "?"), r;
		})() : void 0);
	},
	GroupCount: (e) => {
		let t = i(e, "style", "class", "shape", "children");
		var n = b();
		return s(n, [{
			get class() {
				return h("flex h-8 w-8 items-center justify-center border border-border bg-bg-surface-2 font-mono text-[11px] font-medium text-text-secondary", x[e.shape ?? "circle"], e.style, e.class);
			},
			role: "group"
		}, t], !0), u(n, () => e.children), n;
	}
};
export { C as Avatar };
