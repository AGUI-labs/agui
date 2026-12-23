import { A as e, D as t, I as n, L as r, M as i, S as a, _ as o, l as s, t as c, u as l, y as u } from "./web-eTrTSiU0.js";
import { t as d } from "./cn-BcNrc0lC.js";
// src/agui/lucide-lazy.tsx
var f = /* @__PURE__ */ u("<svg>"), [p, m] = i(void 0), h = !1, g = () => {
	h || (h = !0, import("./lucide-C5uQ66e8.js").then((e) => m(() => e.icons)));
};
function _(i) {
	let u = r(i, "name", "size", "color", "strokeWidth", "class");
	g();
	let m = e(() => p()?.[i.name]);
	return l(() => l(() => !!m())() ? (() => {
		var e = f();
		return o(e, [{
			xmlns: "http://www.w3.org/2000/svg",
			get width() {
				return i.size ?? 18;
			},
			get height() {
				return i.size ?? 18;
			},
			viewBox: "0 0 24 24",
			fill: "none",
			get stroke() {
				return i.color ?? "currentColor";
			},
			get "stroke-width"() {
				return i.strokeWidth ?? 2;
			},
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			get class() {
				return d("shrink-0", i.class);
			},
			"aria-hidden": "true"
		}, u], !0), s(e, t(a, {
			get each() {
				return m();
			},
			children: ([e, r]) => t(c, n({ component: e }, r))
		})), e;
	})() : void 0);
}
export { _ as t };
