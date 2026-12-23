import { B as e, D as t, F as n, I as r, L as i, M as a, O as o, T as s, _ as c, c as l, d as u, f as d, k as f, l as p, n as m, o as h, r as g, s as _, t as v, u as y, y as b } from "./web-eTrTSiU0.js";
import { t as x } from "./animate-DhwwFxwE.js";
import { t as S } from "./cn-BcNrc0lC.js";
import { n as C, t as w } from "./focusTrap-CK0YDIq8.js";
import { o as T } from "./motion-hyq8DZYY.js";
// src/components/_common/drawer/context.ts
var E = o(null);
function D() {
	let e = n(E);
	if (!e) throw Error("Drawer subcomponents must be used within <Drawer>");
	return e;
}
// src/components/_common/drawer/index.tsx
var O = /* @__PURE__ */ b("<div data-animated aria-hidden=true>"), k = /* @__PURE__ */ b("<span aria-hidden=true>"), A = /* @__PURE__ */ b("<button type=button aria-label=\"Close drawer\"class=\"absolute top-3.5 right-3.5 z-10 inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-text-tertiary transition-colors hover:border-border hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\"><svg width=14 height=14 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round aria-hidden=true><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\">"), j = /* @__PURE__ */ b("<div>"), M = /* @__PURE__ */ b("<h2>"), N = /* @__PURE__ */ b("<p>"), P = {
	sm: "w-full max-w-[280px]",
	md: "w-full max-w-[380px]",
	lg: "w-full max-w-[500px]",
	xl: "w-full max-w-[640px]",
	full: "w-full max-w-none"
}, F = {
	sm: "max-h-[240px]",
	md: "max-h-[360px]",
	lg: "max-h-[500px]",
	xl: "max-h-[680px]",
	full: "h-full max-h-none"
}, I = [
	.23,
	1,
	.32,
	1
], L = [
	.32,
	.72,
	0,
	1
];
function R() {
	return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function z(e, t) {
	let n = e === "left" ? {
		x: "-100%",
		y: "0%"
	} : e === "right" ? {
		x: "100%",
		y: "0%"
	} : e === "top" ? {
		x: "0%",
		y: "-100%"
	} : {
		x: "0%",
		y: "100%"
	};
	return t === "in" ? {
		x: [n.x, "0%"],
		y: [n.y, "0%"],
		opacity: [.7, 1]
	} : {
		x: ["0%", n.x],
		y: ["0%", n.y],
		opacity: [1, 0]
	};
}
function B(e, t) {
	switch (e) {
		case "left": return S("inset-y-0 left-0 h-full border-r rounded-r-xl", P[t]);
		case "top": return S("inset-x-0 top-0 w-full border-b rounded-b-xl", F[t]);
		case "bottom": return S("inset-x-0 bottom-0 w-full border-t rounded-t-xl", F[t]);
		default: return S("inset-y-0 right-0 h-full border-l rounded-l-xl", P[t]);
	}
}
var V = (e) => {
	let [n, r] = a(e.defaultOpen ?? !1), [i, o] = a(), [s, c] = a(), [l, u] = a(), d = () => e.open === void 0 ? n() : e.open, p = () => e.side ?? "right", m = () => e.size ?? "md", h = (t) => {
		e.open === void 0 && r(t), e.onOpenChange?.(t);
	}, g = () => h(!0), _ = () => h(!1);
	return f(() => [d(), e.closeOnEscape ?? !0], ([e, t]) => {
		if (!e || !t || typeof document > "u") return;
		let n = (e) => {
			e.key === "Escape" && (e.stopPropagation(), _());
		};
		return document.addEventListener("keydown", n), () => document.removeEventListener("keydown", n);
	}), t(E, {
		value: {
			isOpen: d,
			open: g,
			close: _,
			toggle: () => h(!d()),
			side: p,
			size: m,
			trigger: i,
			content: s,
			setTrigger: o,
			setContent: c,
			titleId: l,
			setTitleId: u
		},
		get children() {
			return e.children;
		}
	});
};
function H(n) {
	let a = i(n, "as", "children", "ref", "style", "class", "onClick"), o = D(), s;
	return e(() => {
		if (s) return o.setTrigger(s), T(s);
	}), t(v, r({
		get component() {
			return n.as || "button";
		},
		type: "button",
		"aria-haspopup": "dialog",
		get "aria-expanded"() {
			return o.isOpen() ? "true" : "false";
		},
		ref: (e) => {
			s = e, n.ref?.(e);
		},
		onClick: (e) => {
			o.open(), typeof n.onClick == "function" && n.onClick(e);
		},
		get class() {
			return S("cursor-pointer", n.style, n.class);
		}
	}, a, { get children() {
		return n.children;
	} }));
}
function U(n) {
	let o = i(n, "as", "children", "ref", "side", "size", "closeOnBackdropClick", "showCloseButton", "swipeToClose", "style", "class"), c = D(), [p, _] = a((e) => c.isOpen() || (e ?? !1)), [b, C] = a(), [E, j] = a(), M, N = () => n.side ?? c.side(), P = () => n.size ?? c.size(), F = !1;
	f(() => c.isOpen(), (e) => {
		if (e) {
			F = !0;
			return;
		}
		if (!F) return;
		let t = R() ? 120 : 270, n = setTimeout(() => {
			F = !1, _(!1), C(void 0), j(void 0), c.setContent(void 0);
		}, t);
		return () => clearTimeout(n);
	}), f(() => [
		p(),
		c.isOpen(),
		N(),
		E(),
		b()
	], ([e, t, n, r, i]) => {
		if (!e || !r) return;
		let a = R(), o = i ? x(i, { opacity: t ? [0, 1] : [1, 0] }, {
			duration: a ? .1 : t ? .24 : .22,
			ease: I
		}) : void 0, s = a ? x(r, { opacity: t ? [0, 1] : [1, 0] }, {
			duration: .12,
			ease: I
		}) : x(r, z(n, t ? "in" : "out"), {
			duration: t ? .32 : .26,
			ease: L
		});
		return () => {
			o?.stop(), s.stop();
		};
	}), f(() => p(), (e) => {
		if (!e || typeof document > "u") return;
		let t = document.body.style.overflow;
		return document.body.style.overflow = "hidden", () => {
			document.body.style.overflow = t;
		};
	}), e(() => {
		if (M) return T(M);
	}), w(E, () => p() && c.isOpen(), c.trigger);
	let V = () => n.swipeToClose ?? !0, H = {
		x: 0,
		y: 0,
		time: 0,
		active: !1,
		offset: 0
	}, U = (e, t, n) => {
		switch (n) {
			case "right": return e >= 0 ? e : e * .15;
			case "left": return e <= 0 ? e : e * .15;
			case "bottom": return t >= 0 ? t : t * .15;
			case "top": return t <= 0 ? t : t * .15;
		}
	}, W = (e, t, n) => {
		let r = t === "left" || t === "right";
		e.style.transform = r ? `translate3d(${n}px, 0, 0)` : `translate3d(0, ${n}px, 0)`;
		let i = b();
		if (i) {
			let t = e.getBoundingClientRect(), a = r ? t.width || 360 : t.height || 360, o = Math.min(1, Math.abs(n) / a);
			i.style.opacity = String(Math.max(.15, 1 - o * .85));
		}
	}, G = (e) => {
		if (!V() || !c.isOpen() || e.target?.closest("button, a, input, textarea, select, [role='slider'], [data-no-drag]")) return;
		let t = E();
		if (t && (H = {
			x: e.clientX,
			y: e.clientY,
			time: Date.now(),
			active: !0,
			offset: 0
		}, typeof t.setPointerCapture == "function")) try {
			t.setPointerCapture(e.pointerId);
		} catch {}
	}, K = (e) => {
		if (!H.active) return;
		let t = E();
		if (!t) return;
		let n = N(), r = e.clientX - H.x, i = e.clientY - H.y, a = U(r, i, n);
		H.offset = a, W(t, n, a);
	}, q = () => {
		if (!H.active) return;
		H.active = !1;
		let e = E(), t = b();
		if (!e) return;
		let n = N(), r = n === "left" || n === "right", i = e.getBoundingClientRect(), a = r ? i.width || 360 : i.height || 360, o = Math.max(1, Date.now() - H.time), s = Math.abs(H.offset) / o;
		(n === "right" && H.offset > 0 || n === "left" && H.offset < 0 || n === "bottom" && H.offset > 0 || n === "top" && H.offset < 0) && (Math.abs(H.offset) > Math.min(110, a * .28) || s > .45) ? c.close() : (x(e, { transform: "translate3d(0px, 0px, 0px)" }, {
			duration: .22,
			ease: L
		}), t && x(t, { opacity: 1 }, {
			duration: .2,
			ease: I
		}));
	}, J = () => {
		switch (N()) {
			case "left": return "right-1.5 top-1/2 -translate-y-1/2 h-10 w-1";
			case "top": return "bottom-1.5 left-1/2 -translate-x-1/2 h-1 w-10";
			case "bottom": return "top-1.5 left-1/2 -translate-x-1/2 h-1 w-10";
			default: return "left-1.5 top-1/2 -translate-y-1/2 h-10 w-1";
		}
	};
	return y(() => y(() => !!(p() && typeof document < "u"))() ? t(m, {
		get mount() {
			return document.body;
		},
		get children() {
			return [(() => {
				var e = O();
				return e._$$click = () => {
					(n.closeOnBackdropClick ?? !0) && c.close();
				}, d(() => C, e), l(() => u(S("fixed inset-0 z-[105] bg-black/55 backdrop-blur-[2px]", c.isOpen() ? "" : "pointer-events-none")), (t, n) => {
					h(e, t, n);
				}), e;
			})(), t(v, r({
				get component() {
					return n.as || "div";
				},
				role: "dialog",
				"aria-modal": "true",
				get "aria-labelledby"() {
					return c.titleId();
				},
				"data-animated": !0,
				get "data-side"() {
					return N();
				},
				get "data-state"() {
					return c.isOpen() ? "open" : "closed";
				},
				ref: (e) => {
					j(e), c.setContent(e), n.ref?.(e);
				},
				onPointerDown: G,
				onPointerMove: K,
				onPointerUp: q,
				onPointerCancel: q,
				get class() {
					return S("fixed z-[106] flex flex-col border-border-strong bg-bg-surface text-text-primary will-change-transform touch-pan-y", B(N(), P()), n.style, n.class);
				}
			}, o, { get children() {
				return [
					t(s, {
						get when() {
							return V();
						},
						get children() {
							var e = k();
							return l(() => u(S("pointer-events-none absolute z-10 rounded-full bg-border-strong/80", J())), (t, n) => {
								h(e, t, n);
							}), e;
						}
					}),
					t(s, {
						get when() {
							return n.showCloseButton ?? !0;
						},
						get children() {
							var e = A();
							g(e, "click", c.close, !0);
							var t = M;
							return typeof t == "function" || Array.isArray(t) ? d(() => t, e) : M = e, e;
						}
					}),
					y(() => n.children)
				];
			} }))];
		}
	}) : void 0);
}
function W(e) {
	let t = i(e, "children", "class", "style");
	var n = j();
	return c(n, [{ get class() {
		return S("flex flex-col gap-1 border-b border-border-subtle px-5 py-4 pr-12", e.class, e.style);
	} }, t], !0), p(n, () => e.children), n;
}
function G(t) {
	let n = i(t, "children", "class", "style"), r = D(), a = n.id ?? `drawer-title-${C()}`;
	e(() => (r.setTitleId(a), () => r.setTitleId(void 0)));
	var o = M();
	return c(o, [{
		id: a,
		get class() {
			return S("text-sm font-semibold text-text-primary leading-tight", t.class, t.style);
		}
	}, n], !0), p(o, () => t.children), o;
}
function K(e) {
	let t = i(e, "children", "class", "style");
	var n = N();
	return c(n, [{ get class() {
		return S("text-xs text-text-secondary leading-relaxed", e.class, e.style);
	} }, t], !0), p(n, () => e.children), n;
}
function q(e) {
	let t = i(e, "children", "class", "style");
	var n = j();
	return c(n, [{ get class() {
		return S("flex-1 overflow-y-auto px-5 py-4 text-sm text-text-secondary", e.class, e.style);
	} }, t], !0), p(n, () => e.children), n;
}
function J(e) {
	let t = i(e, "children", "class", "style");
	var n = j();
	return c(n, [{ get class() {
		return S("flex items-center justify-end gap-2 border-t border-border-subtle px-5 py-3.5", e.class, e.style);
	} }, t], !0), p(n, () => e.children), n;
}
function Y(n) {
	let a = i(n, "as", "children", "ref", "style", "class", "onClick"), o = D(), s;
	return e(() => {
		if (s) return T(s);
	}), t(v, r({
		get component() {
			return n.as || "button";
		},
		type: "button",
		ref: (e) => {
			s = e, n.ref?.(e);
		},
		onClick: (e) => {
			o.close(), typeof n.onClick == "function" && n.onClick(e);
		},
		get class() {
			return S("cursor-pointer", n.style, n.class);
		}
	}, a, { get children() {
		return n.children;
	} }));
}
var X = Object.assign(V, {
	Trigger: H,
	Content: U,
	Header: W,
	Title: G,
	Description: K,
	Body: q,
	Footer: J,
	Close: Y
});
_(["click"]);
export { X as Drawer, X as default, q as DrawerBody, Y as DrawerClose, U as DrawerContent, K as DrawerDescription, J as DrawerFooter, W as DrawerHeader, G as DrawerTitle, H as DrawerTrigger, D as useDrawer };
