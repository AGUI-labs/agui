import { B as e, D as t, F as n, I as r, L as i, M as a, O as o, T as s, c, d as l, f as u, k as d, l as f, n as p, o as m, s as h, t as g, u as _, y as v } from "./web-eTrTSiU0.js";
import { t as y } from "./cn-BcNrc0lC.js";
import { i as b, o as x, t as S } from "./motion-hyq8DZYY.js";
import { t as C } from "./container-BVSI3X8A.js";
import { t as w } from "./spinner-DFt0U6HP.js";
import { t as T } from "./button-DAVRUlz5.js";
// src/components/_common/bottomSheet/context.ts
var E = o(), D = () => {
	let e = n(E);
	if (!e) throw Error("Bottom sheet component must be inside [BottomSheet.Root]");
	return e;
}, O = /* @__PURE__ */ v("<div>");
function k(e) {
	var n = O();
	return f(n, t(s, {
		get when() {
			return !e.showLoader;
		},
		get fallback() {
			return t(w, {
				size: 24,
				class: "text-primary-500"
			});
		},
		get children() {
			return e.children;
		}
	})), c(() => l(["flex w-full items-center", e.showLoader ? "justify-center py-6" : "justify-start"]), (e, t) => {
		m(n, e, t);
	}), n;
}
// src/components/_common/bottomSheet/deleteConfirmBottomSheet.tsx
var A = /* @__PURE__ */ v("<span>"), j = /* @__PURE__ */ v("<div class=\"flex items-start gap-3\"><div class=\"shrink-0 rounded-md border border-danger-subtle-border bg-danger-subtle-bg p-2 text-danger-subtle-text\"><svg width=16 height=16 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z\"></path><path d=\"M12 9v4\"></path><path d=\"M12 17h.01\"></path></svg></div><div class=\"min-w-0 flex-1\"><h3 class=\"text-sm font-semibold text-danger-subtle-text\"></h3><div class=\"mt-4 flex flex-wrap items-center gap-2\"><!><!>"), M = /* @__PURE__ */ v("<p class=\"mt-1 text-xs leading-relaxed text-text-secondary\">"), N = /* @__PURE__ */ v("<div class=mt-1>");
function P(e) {
	return t(R.Root, {
		get open() {
			return e.open;
		},
		get onOpenChange() {
			return e.onOpenChange;
		},
		get children() {
			return t(R.Group, { get children() {
				return t(R.Body, {
					style: "p-5 rounded-xl",
					get children() {
						var n = j(), r = n.firstChild.nextSibling, i = r.firstChild, a = i.nextSibling, o = a.firstChild, s = o.nextSibling;
						return f(i, () => e.title), f(r, (() => {
							var t = _(() => typeof e.body == "string");
							return () => t() ? (() => {
								var t = M();
								return f(t, () => e.body), t;
							})() : (() => {
								var t = N();
								return f(t, () => e.body), t;
							})();
						})(), a), f(a, t(T, {
							variant: "danger",
							size: "sm",
							onClick: () => e.onConfirm(),
							get children() {
								return t(k, {
									get showLoader() {
										return e.isLoading;
									},
									get children() {
										var t = A();
										return f(t, () => e.confirmLabel ?? "Delete"), t;
									}
								});
							}
						}), o), f(a, t(T, {
							variant: "secondary",
							size: "sm",
							onClick: () => e.onOpenChange(!1),
							get children() {
								var t = A();
								return f(t, () => e.cancelLabel ?? "Cancel"), t;
							}
						}), s), n;
					}
				});
			} });
		}
	});
}
// src/components/_common/bottomSheet/index.tsx
var F = /* @__PURE__ */ v("<div data-animated style=opacity:0>"), I = /* @__PURE__ */ v("<div class=\"mx-auto mb-3 h-1 w-10 rounded-full bg-border-strong\"aria-hidden=true>"), L = /* @__PURE__ */ v("<div class=\"pointer-events-none fixed inset-x-0 bottom-0 z-[106] flex justify-center p-2 sm:p-4\">"), R = {
	Root: (e) => {
		let [n, r] = a(!1), [i, o] = a(), [s, c] = a(), l = () => e.open ?? n(), u = (t) => {
			e.onOpenChange ? e.onOpenChange(t) : r(t);
		}, f = () => u(!l()), p = () => u(!0), m = () => u(!1);
		return d(() => l(), (e) => {
			if (!e) return;
			let t = (e) => {
				e.key === "Escape" && m();
			};
			return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
		}), t(E, {
			value: {
				isOpen: l,
				toggle: f,
				open: p,
				close: m,
				setTrigger: o,
				setContent: c,
				trigger: i,
				content: s
			},
			get children() {
				return e.children;
			}
		});
	},
	Trigger: (n) => {
		let a = i(n, "as", "children", "ref", "style", "class"), o = D(), s;
		return e(() => {
			if (s) return o.setTrigger(s), x(s);
		}), t(g, r({
			get component() {
				return n.as || "button";
			},
			type: "button",
			ref: (e) => {
				s = e, n.ref?.(e);
			},
			get onClick() {
				return o.open;
			},
			get class() {
				return y(n.style, n.class);
			}
		}, a, { get children() {
			return n.children;
		} }));
	},
	Close: (n) => {
		let a = i(n, "as", "children", "ref", "style", "class"), o = D(), s;
		return e(() => {
			if (s) return x(s);
		}), t(g, r({
			get component() {
				return n.as || "button";
			},
			type: "button",
			ref: (e) => {
				s = e, n.ref?.(e);
			},
			onClick: () => o.close(),
			get class() {
				return y(n.style, n.class);
			}
		}, a, { get children() {
			return n.children;
		} }));
	},
	Group: C,
	Body: (e) => {
		let n = i(e, "as", "children", "ref", "style", "class"), o = D(), [s, h] = a(!1), [v, x] = a(), [C, w] = a();
		return d(() => o.isOpen(), (e) => {
			if (e) {
				h(!0);
				return;
			}
			let t = setTimeout(() => {
				h(!1), x(void 0), w(void 0), o.setContent(void 0);
			}, 200);
			return () => clearTimeout(t);
		}), d(() => [
			s(),
			o.isOpen(),
			v(),
			C()
		], ([e, t, n, r]) => {
			if (!e || !r) return;
			let i = n ? S(n, t) : void 0, a = b(r, t, 28);
			return () => {
				i?.stop(), a.stop();
			};
		}), _(() => _(() => !!(s() && typeof document < "u"))() ? t(p, {
			get mount() {
				return document.body;
			},
			get children() {
				return [(() => {
					var e = F();
					return e._$$click = () => o.close(), u(() => (e) => x(e), e), c(() => l(y("fixed inset-0 z-[105] bg-black/55 will-change-[opacity]", o.isOpen() ? "pointer-events-auto" : "pointer-events-none")), (t, n) => {
						m(e, t, n);
					}), e;
				})(), (() => {
					var i = L();
					return f(i, t(g, r({
						get component() {
							return e.as || "div";
						},
						role: "dialog",
						"aria-modal": "true",
						"data-animated": !0,
						ref: (t) => {
							w(t), o.setContent(t), e.ref?.(t);
						},
						get class() {
							return y("pointer-events-auto w-full max-w-lg rounded-xl border border-border-strong bg-bg-surface p-5 text-text-primary will-change-[transform,opacity]", e.style, e.class);
						},
						style: { opacity: 0 }
					}, n, { get children() {
						return [I(), _(() => e.children)];
					} }))), i;
				})()];
			}
		}) : void 0);
	}
};
h(["click"]);
export { R as BottomSheet, P as DeleteConfirmBottomSheet, D as useBottomSheet };
