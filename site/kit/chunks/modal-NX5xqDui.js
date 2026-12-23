import { B as e, D as t, F as n, I as r, L as i, M as a, O as o, c as s, d as c, f as l, i as u, k as d, l as f, n as p, o as m, s as h, t as g, u as _, y as v } from "./web-eTrTSiU0.js";
import { t as y } from "./cn-BcNrc0lC.js";
import { n as b, t as x } from "./focusTrap-CK0YDIq8.js";
import { n as S, o as C, t as w } from "./motion-hyq8DZYY.js";
import { t as T } from "./container-BVSI3X8A.js";
// src/components/_common/modal/context.ts
var E = o(), D = () => {
	let e = n(E);
	if (!e) throw Error("Modal component must be inside [Modal.Root]");
	return e;
}, O = /* @__PURE__ */ v("<div data-animated class=\"fixed inset-0 z-50 bg-black/55 will-change-[opacity]\"aria-hidden=true style=opacity:0>"), k = /* @__PURE__ */ v("<div>"), A = {
	Root: (e) => {
		let [n, r] = a(!1), [i, o] = a(), [s, c] = a(), [l, u] = a(), f = () => e.open ?? n(), p = () => g(!f()), m = () => g(!0), h = () => g(!1), g = (t) => {
			e.onOpenChange ? e.onOpenChange(t) : r(t);
		};
		return d(() => f(), (e) => {
			if (!e) return;
			let t = (e) => {
				e.key === "Escape" && h();
			};
			return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
		}), t(E, {
			value: {
				isOpen: f,
				toggle: p,
				open: m,
				close: h,
				setTrigger: o,
				setContent: c,
				trigger: i,
				content: s,
				titleId: l,
				setTitleId: u
			},
			get children() {
				return e?.children;
			}
		});
	},
	Trigger: (n) => {
		let a = i(n, "as", "children", "ref", "style", "class"), o = D(), s;
		return e(() => {
			if (s) return C(s);
		}), t(g, r({
			get component() {
				return n?.as || "button";
			},
			get class() {
				return y("", n?.style, n?.class);
			},
			ref: (e) => {
				s = e, n?.ref?.(e), o?.setTrigger(e);
			},
			get onClick() {
				return o?.open;
			}
		}, a, { get children() {
			return n?.children;
		} }));
	},
	Body: (e) => {
		let n = i(e, "as", "children", "ref", "style", "class", "placement"), o = D(), [u, h] = a(!1), [v, b] = a(), [C, T] = a(), E = () => {
			switch (e.placement ?? "center") {
				case "top": return "items-start justify-center pt-10";
				case "bottom": return "items-end justify-center pb-6";
				case "top-right": return "items-start justify-end pt-6 pr-6";
				default: return "items-center justify-center";
			}
		};
		return d(() => o.isOpen(), (e) => {
			if (e) {
				h(!0);
				return;
			}
			let t = setTimeout(() => {
				h(!1), b(void 0), T(void 0);
			}, 180);
			return () => clearTimeout(t);
		}), d(() => [
			u(),
			o.isOpen(),
			v(),
			C()
		], ([e, t, n, r]) => {
			if (!e || !r) return;
			let i = n ? w(n, t) : void 0, a = S(r, t);
			return () => {
				i?.stop(), a.stop();
			};
		}), x(C, () => u() && o.isOpen(), o.trigger), _(() => _(() => !!u())() ? t(p, { get children() {
			return [(() => {
				var e = O();
				return e._$$click = () => o.close(), l(() => (e) => b(e), e), e;
			})(), (() => {
				var i = k();
				return f(i, t(g, r({
					get component() {
						return e?.as || "div";
					},
					role: "dialog",
					"aria-modal": "true",
					get "aria-labelledby"() {
						return o.titleId?.();
					},
					"data-animated": !0,
					get "data-visible"() {
						return o.isOpen() ? "true" : "false";
					},
					get class() {
						return y("pointer-events-auto max-h-[calc(100vh-2rem)] max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-sm bg-bg-surface text-text-primary p-2 will-change-[transform,opacity]", e?.style, e?.class);
					},
					style: { opacity: 0 },
					ref: (t) => {
						T(t), e?.ref?.(t), o.setContent(t);
					}
				}, n, { get children() {
					return e?.children;
				} }))), s(() => c(y("pointer-events-none fixed inset-0 z-50 flex p-4", E())), (e, t) => {
					m(i, e, t);
				}), i;
			})()];
		} }) : void 0);
	},
	Header: T,
	Footer: T,
	Content: T,
	Title: (n) => {
		let a = i(n, "as", "children", "ref", "style", "class"), o = D(), s = a.id ?? `modal-title-${b()}`;
		return e(() => {
			o.setTitleId(s);
		}), t(g, r({
			get component() {
				return n?.as || "span";
			},
			id: s,
			ref(e) {
				var t = n?.ref;
				typeof t == "function" || Array.isArray(t) ? u(t, e) : n && (n.ref = e);
			},
			get class() {
				return y("", n?.style, n?.class);
			}
		}, a, { get children() {
			return n?.children;
		} }));
	},
	Subtitle: (e) => {
		let n = i(e, "as", "children", "ref", "style", "class");
		return t(g, r({
			get component() {
				return e?.as || "p";
			},
			ref(t) {
				var n = e?.ref;
				typeof n == "function" || Array.isArray(n) ? u(n, t) : e && (e.ref = t);
			},
			get class() {
				return y("", e?.style, e?.class);
			}
		}, n, { get children() {
			return e?.children;
		} }));
	},
	ActionBtn: (e) => {
		let n = i(e, "as", "children", "ref", "style", "class");
		return t(g, r({
			get component() {
				return e?.as || "button";
			},
			ref(t) {
				var n = e?.ref;
				typeof n == "function" || Array.isArray(n) ? u(n, t) : e && (e.ref = t);
			},
			get class() {
				return y("", e?.style, e?.class);
			}
		}, n, { get children() {
			return e?.children;
		} }));
	},
	Close: (n) => {
		let a = i(n, "as", "children", "ref", "style", "class"), o = D(), s;
		return e(() => {
			if (s) return C(s);
		}), t(g, r({
			get component() {
				return n?.as || "button";
			},
			ref: (e) => {
				s = e, n?.ref?.(e);
			},
			get class() {
				return y("", n?.style, n?.class);
			},
			get onClick() {
				return o?.close;
			}
		}, a, { get children() {
			return n?.children;
		} }));
	}
};
h(["click"]);
export { A as Modal, E as ModalContext, D as useModal };
