import { D as e, I as t, L as n, M as r, c as i, g as a, i as o, l as s, n as c, t as l, u, y as d } from "./web-eTrTSiU0.js";
import { t as f } from "./cn-BcNrc0lC.js";
// src/types/index.ts
function p(e) {
	return e;
}
// src/components/_common/tooltip/index.tsx
var m = /* @__PURE__ */ d("<div class=tooltip-bubble>"), h = 6;
function g(e, t) {
	switch (t) {
		case "bottom": return {
			top: e.bottom + h,
			left: e.left + e.width / 2,
			transform: "translateX(-50%)",
			origin: "top center"
		};
		case "left": return {
			top: e.top + e.height / 2,
			left: e.left - h,
			transform: "translate(-100%, -50%)",
			origin: "center right"
		};
		case "right": return {
			top: e.top + e.height / 2,
			left: e.right + h,
			transform: "translateY(-50%)",
			origin: "center left"
		};
		default: return {
			top: e.top - h,
			left: e.left + e.width / 2,
			transform: "translate(-50%, -100%)",
			origin: "bottom center"
		};
	}
}
function _(d) {
	let h = p(d), _ = n(h, "as", "children", "style", "title", "placement", "onMouseEnter", "onMouseLeave"), [v, y] = r(!1), [b, x] = r({
		top: 0,
		left: 0,
		transform: "",
		origin: "center left"
	}), S;
	return [e(l, t({
		get component() {
			return h.as || "button";
		},
		ref(e) {
			var t = S;
			typeof t == "function" || Array.isArray(t) ? o(t, e) : S = e;
		},
		get class() {
			return f("", h?.style);
		},
		get title() {
			return u(() => !!v())() ? void 0 : h.title;
		},
		onMouseEnter: () => {
			S && x(g(S.getBoundingClientRect(), h.placement || "right")), y(!0);
		},
		onMouseLeave: () => y(!1)
	}, _, { get children() {
		return h.children;
	} })), u(() => u(() => !!(v() && h.title))() ? e(c, { get children() {
		var e = m();
		return s(e, () => h.title), i(() => ({
			e: `${b().top}px`,
			t: `${b().left}px`,
			a: b().transform,
			o: b().origin
		}), ({ e: t, t: n, a: r, o: i }, o) => {
			t !== o?.e && a(e, "top", t), n !== o?.t && a(e, "left", n), r !== o?.a && a(e, "transform", r), i !== o?.o && a(e, "transform-origin", i);
		}), e;
	} }) : void 0)];
}
export { _ as default };
