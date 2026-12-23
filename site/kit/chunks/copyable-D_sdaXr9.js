import { B as e, D as t, L as n, M as r, T as i, _ as a, c as o, d as s, f as c, l, m as u, o as d, s as f, y as p } from "./web-eTrTSiU0.js";
import m from "./tooltip-BHwP5aUE.js";
import { t as h } from "./store-CJbNikdD.js";
import { t as g } from "./clipboard-IRCbO667.js";
import { t as _ } from "./cn-BcNrc0lC.js";
import { o as v } from "./motion-hyq8DZYY.js";
// src/components/_icons/copy.tsx
var y = /* @__PURE__ */ p("<svg><rect width=14 height=14 x=8 y=8 rx=2 ry=2></rect><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\">"), b = (e) => {
	let t = n(e, "size", "color", "strokeWidth");
	var r = y();
	return a(r, [{
		xmlns: "http://www.w3.org/2000/svg",
		get width() {
			return e.size ?? 24;
		},
		get height() {
			return e.size ?? 24;
		},
		viewBox: "0 0 24 24",
		fill: "none",
		get stroke() {
			return e.color ?? "currentColor";
		},
		get "stroke-width"() {
			return e.strokeWidth ?? 2;
		},
		"stroke-linecap": "round",
		"stroke-linejoin": "round"
	}, t], !0), r;
};
// src/reactive/createClipboard.ts
function x(e) {
	let t = e.replace(/\s+/g, " ").trim();
	return !t || t.length > 44 ? "Copied to clipboard" : `Copied "${t}"`;
}
function S(e = 2e3, t) {
	let [n, i] = r(!1), a;
	return {
		copy: async (n, r, o) => {
			if (!n) return !1;
			let s = await g(n);
			if (s) {
				if (a && clearTimeout(a), i(r ?? n), a = setTimeout(() => {
					i(!1);
				}, e), t?.showToast !== !1) {
					let e = o ?? (typeof t?.toastMessage == "function" ? t.toastMessage(n) : t?.toastMessage) ?? x(n);
					h({
						content: e,
						variant: "success",
						duration: t?.toastDuration ?? 2200
					});
				}
			} else t?.showToast !== !1 && h({
				content: "Failed to copy to clipboard",
				variant: "error",
				duration: 2400
			});
			return s;
		},
		copied: () => !!n(),
		isCopied: (e) => {
			let t = n();
			return e === void 0 ? !!t : t === e;
		}
	};
}
// src/components/_common/copyable/index.tsx
var C = /* @__PURE__ */ p("<span>"), w = /* @__PURE__ */ p("<div><!><!><!>");
function T(n) {
	let { copy: r, copied: a } = S(), f = () => n.value !== void 0 && n.value !== null ? String(n.value) : "", p = () => n.display !== void 0 && n.display !== null ? String(n.display) : f(), h = () => n.title ?? f(), g = () => n.align ?? "left", y = () => n.iconPosition ?? "start", x = () => n.showOnHover ?? !0, T = (e) => {
		e.stopPropagation(), r(f());
	}, E;
	e(() => {
		if (E) return v(E);
	});
	let D = () => (() => {
		var e = C();
		return e._$$click = T, c(() => (e) => E = e, e), l(e, t(m, {
			as: "span",
			get title() {
				return a() ? "copied" : "copy";
			},
			get children() {
				return t(b, {
					get size() {
						return n.iconSize ?? 14;
					},
					class: "text-text-tertiary hover:text-text-primary transition-colors"
				});
			}
		})), o(() => s(_("transition-opacity duration-150 shrink-0 cursor-pointer", x() ? a() ? "opacity-100" : "opacity-0 group-hover:opacity-100" : "opacity-100")), (t, n) => {
			d(e, t, n);
		}), e;
	})();
	var O = w(), k = O.firstChild, A = k.nextSibling, j = A.nextSibling;
	return O._$$click = (e) => {
		n.copyOnRowClick && T(e);
	}, l(O, t(i, {
		get when() {
			return y() === "start";
		},
		get children() {
			return D();
		}
	}), k), l(O, t(i, {
		get when() {
			return n.children;
		},
		get fallback() {
			var e = C();
			return l(e, p), o(() => ({
				e: s(_("min-w-0", n.textClass)),
				t: h()
			}), ({ e: t, t: n }, r) => {
				d(e, t, r?.e), n !== r?.t && u(e, "title", n);
			}), e;
		},
		get children() {
			return n.children;
		}
	}), A), l(O, t(i, {
		get when() {
			return y() === "end";
		},
		get children() {
			return D();
		}
	}), j), o(() => s(_("group flex items-center gap-2 min-w-0", n.copyOnRowClick && "cursor-pointer", g() === "right" && "justify-end", n.class)), (e, t) => {
		d(O, e, t);
	}), O;
}
f(["click"]);
export { T as Copyable, T as default };
