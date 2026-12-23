import { D as e, I as t, L as n, _ as r, c as i, d as a, i as o, l as s, o as c, t as l, y as u } from "./web-eTrTSiU0.js";
import { t as d } from "./cn-BcNrc0lC.js";
import { t as f } from "./createBgColor-DOdIowda.js";
// src/components/_common/pills/index.tsx
var p = /* @__PURE__ */ u("<div>"), m = /* @__PURE__ */ u("<span>"), h = (e) => {
	var t = p();
	return s(t, () => e?.children), i(() => a(d("flex flex-wrap items-center gap-1", e?.style)), (e, n) => {
		c(t, e, n);
	}), t;
}, g = (r) => {
	let i = n(r, "children", "ref", "style", "as", "isDismissible");
	return e(l, t({
		get component() {
			return r?.as || "button";
		},
		ref(e) {
			var t = r?.ref;
			typeof t == "function" || Array.isArray(t) ? o(t, e) : r && (r.ref = e);
		},
		get class() {
			return d("", r?.style);
		}
	}, i, { get children() {
		return r?.children;
	} }));
}, _ = (e) => {
	let t = n(e, "title", "style"), [i] = f(() => e.title || "");
	var a = m();
	return r(a, [t, {
		get style() {
			return {
				"background-color": i() + "28",
				padding: "2px 8px",
				"border-width": "1px",
				"border-color": i() + "66",
				"border-radius": "9999px",
				"margin-right": "5px",
				"font-size": "11px",
				"line-height": "1.2"
			};
		},
		get class() {
			return d("inline-flex items-center text-text-primary", e?.style);
		}
	}], !0), s(a, () => e.title), a;
};
export { h as Pills, g as PillsAction, _ as PillsLabel };
