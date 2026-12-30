import { B as e, D as t, T as n, c as r, d as i, f as a, l as o, m as s, o as c, s as l, y as u } from "./web-eTrTSiU0.js";
import { n as d, t as f } from "./createClipboard-BdXClBIs.js";
import p from "./tooltip-BHwP5aUE.js";
import { t as m } from "./cn-BcNrc0lC.js";
import { o as h } from "./motion-hyq8DZYY.js";
// src/components/_common/copyable/index.tsx
var g = /* @__PURE__ */ u("<span>"), _ = /* @__PURE__ */ u("<div><!><!><!>");
function v(l) {
	let { copy: u, copied: v } = f(), y = () => l.value !== void 0 && l.value !== null ? String(l.value) : "", b = () => l.display !== void 0 && l.display !== null ? String(l.display) : y(), x = () => l.title ?? y(), S = () => l.align ?? "left", C = () => l.iconPosition ?? "start", w = () => l.showOnHover ?? !0, T = (e) => {
		e.stopPropagation(), u(y());
	}, E;
	e(() => {
		if (E) return h(E);
	});
	let D = () => (() => {
		var e = g();
		return e._$$click = T, a(() => (e) => E = e, e), o(e, t(p, {
			as: "span",
			get title() {
				return v() ? "copied" : "copy";
			},
			get children() {
				return t(d, {
					get size() {
						return l.iconSize ?? 14;
					},
					class: "text-text-tertiary hover:text-text-primary transition-colors"
				});
			}
		})), r(() => i(m("transition-opacity duration-150 shrink-0 cursor-pointer", w() ? v() ? "opacity-100" : "opacity-0 group-hover:opacity-100" : "opacity-100")), (t, n) => {
			c(e, t, n);
		}), e;
	})();
	var O = _(), k = O.firstChild, A = k.nextSibling, j = A.nextSibling;
	return O._$$click = (e) => {
		l.copyOnRowClick && T(e);
	}, o(O, t(n, {
		get when() {
			return C() === "start";
		},
		get children() {
			return D();
		}
	}), k), o(O, t(n, {
		get when() {
			return l.children;
		},
		get fallback() {
			var e = g();
			return o(e, b), r(() => ({
				e: i(m("min-w-0", l.textClass)),
				t: x()
			}), ({ e: t, t: n }, r) => {
				c(e, t, r?.e), n !== r?.t && s(e, "title", n);
			}), e;
		},
		get children() {
			return l.children;
		}
	}), A), o(O, t(n, {
		get when() {
			return C() === "end";
		},
		get children() {
			return D();
		}
	}), j), r(() => i(m("group flex items-center gap-2 min-w-0", l.copyOnRowClick && "cursor-pointer", S() === "right" && "justify-end", l.class)), (e, t) => {
		c(O, e, t);
	}), O;
}
l(["click"]);
export { v as Copyable, v as default };
