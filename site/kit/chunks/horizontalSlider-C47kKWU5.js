import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { A as t, D as n, F as r, M as i, O as a, c as o, d as s, f as c, k as l, l as u, m as d, o as f, r as p, s as m, u as h, v as g, y as _ } from "./web-eTrTSiU0.js";
import { t as v } from "./cn-BcNrc0lC.js";
import { t as y } from "./chevronLeft-BTlMIQg-.js";
import { t as b } from "./chevronRight-BnYo-Yv9.js";
import { t as x } from "./button-DAVRUlz5.js";
// src/components/_common/horizontalSlider/context.ts
var S = a(), C = () => {
	let e = r(S);
	if (!e) throw Error("HorizontalSlider components must be used inside [HorizontalSlider.Root]");
	return e;
}, w = /* @__PURE__ */ e({ HorizontalSlider: () => F }), T = /* @__PURE__ */ _("<div><!><!><!>"), E = /* @__PURE__ */ _("<div role=region>"), D = /* @__PURE__ */ _("<div>"), O = /* @__PURE__ */ _("<button type=button>"), k = 180, A = (e) => {
	let r = () => e.variant ?? "slide", a = () => e.layout ?? "overlay", c = () => e.itemsPerView ?? 1, d = () => e.itemWidth ?? 300, p = () => e.gap ?? 12, m = () => e.scrollStep ?? k, g = () => e.hideScrollbar ?? !0, _ = () => e.showNavigation ?? "auto", y = () => e.itemCount ?? 0, [b, x] = i(0), [C, w] = i(!1), [E, D] = i(!1), [O, A] = i(!1), [j, M] = i(0), F, I, L, R, z = t(() => d() + p()), B = t(() => {
		if (r() !== "slide") return c();
		let e = y();
		if (e <= 0) return 1;
		let t = j();
		if (t <= 0) return Math.min(c(), e);
		let n = Math.max(1, Math.floor((t + p()) / z()));
		return Math.max(1, Math.min(n, c(), e));
	}), V = t(() => {
		if (r() === "slide") return `translateX(-${b() * z()}px)`;
	}), H = () => {
		let e = F;
		if (!e || r() !== "scroll") {
			A(!1), w(!1), D(!1);
			return;
		}
		let t = e.scrollWidth > e.clientWidth + 1;
		A(t), w(e.scrollLeft > 0), D(e.scrollLeft + e.clientWidth < e.scrollWidth - 1);
	}, U = () => {
		r() === "slide" && (w(b() > 0), D(b() + B() < y()));
	}, W = () => {
		F && (M(F.clientWidth), U());
	}, G = () => {
		L === void 0 && (L = requestAnimationFrame(() => {
			L = void 0, W();
		}));
	}, K = () => {
		R === void 0 && (R = requestAnimationFrame(() => {
			R = void 0, H();
		}));
	}, q = () => {
		r() === "slide" ? x((e) => Math.max(0, e - B())) : (F?.scrollBy({
			left: -m(),
			behavior: "smooth"
		}), K());
	}, J = () => {
		if (r() === "slide") {
			let e = B();
			x((t) => Math.min(t + e, Math.max(0, y() - e)));
		} else F?.scrollBy({
			left: m(),
			behavior: "smooth"
		}), K();
	}, Y = t(() => _() === "never" ? !1 : _() === "always" || (r() === "slide" || O()) && C()), X = t(() => _() === "never" ? !1 : _() === "always" || (r() === "slide" || O()) && E());
	l(() => [
		r(),
		y(),
		c(),
		B(),
		b()
	], () => U()), l(() => ({
		isSlide: r() === "slide",
		maxIndex: Math.max(0, y() - B()),
		index: b()
	}), ({ isSlide: e, maxIndex: t, index: n }) => {
		e && n > t && x(t);
	}), l(() => r(), (e) => {
		if (e !== "slide" || !F) return;
		G();
		let t = new ResizeObserver(() => G());
		return t.observe(F), I && t.observe(I), window.addEventListener("resize", G), () => {
			L !== void 0 && (cancelAnimationFrame(L), L = void 0), t.disconnect(), window.removeEventListener("resize", G);
		};
	}), l(() => r(), (e) => {
		if (e !== "scroll" || !F) return;
		let t = F;
		K();
		let n = new ResizeObserver(() => K());
		n.observe(t), I && n.observe(I);
		let r = () => K();
		return t.addEventListener("scroll", r, { passive: !0 }), window.addEventListener("resize", r), () => {
			R !== void 0 && (cancelAnimationFrame(R), R = void 0), n.disconnect(), t.removeEventListener("scroll", r), window.removeEventListener("resize", r);
		};
	});
	let Z = "absolute top-1/2 z-40 -translate-y-1/2 pointer-events-auto rounded-full border border-border-strong bg-bg-surface/95 p-1.5 text-text-primary hover:bg-bg-surface-2", Q = "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-bg-surface text-text-secondary transition hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer";
	return n(S, {
		value: {
			variant: r,
			layout: a,
			canScrollPrevious: C,
			canScrollNext: E,
			scrollPrevious: q,
			scrollNext: J,
			trackTransformStyle: V,
			registerViewportElement: (e) => {
				F = e, e && (G(), K());
			},
			registerTrackElement: (e) => {
				I = e, e && K();
			},
			hideScrollbar: g
		},
		get children() {
			var t = T(), r = t.firstChild, i = r.nextSibling, c = i.nextSibling;
			return u(t, (() => {
				var t = h(() => !!Y());
				return () => t() ? n(N, {
					get ariaLabel() {
						return e.previousButtonAriaLabel ?? "Scroll left";
					},
					get class() {
						return v(a() === "overlay" ? `${Z} left-2` : Q, e.previousButtonClass);
					}
				}) : void 0;
			})(), r), u(t, () => e.children, i), u(t, (() => {
				var t = h(() => !!X());
				return () => t() ? n(P, {
					get ariaLabel() {
						return e.nextButtonAriaLabel ?? "Scroll right";
					},
					get class() {
						return v(a() === "overlay" ? `${Z} right-2` : Q, e.nextButtonClass);
					}
				}) : void 0;
			})(), c), o(() => s(v(a() === "inline" ? "flex w-full min-w-0 items-center gap-1.5" : "relative w-full min-w-0", e.class)), (e, n) => {
				f(t, e, n);
			}), t;
		}
	});
}, j = (e) => {
	let t = C(), n = (e) => {
		t.variant() === "scroll" && (e.key === "ArrowLeft" ? (e.preventDefault(), t.scrollPrevious()) : e.key === "ArrowRight" && (e.preventDefault(), t.scrollNext()));
	};
	var r = E();
	r._$$keydown = n;
	var i = t.registerViewportElement;
	return typeof i == "function" || Array.isArray(i) ? c(() => i, r) : t.registerViewportElement = r, u(r, () => e.children), o(() => ({
		e: e.ariaLabel,
		t: t.variant() === "scroll" ? 0 : void 0,
		a: s(v(t.variant() === "slide" ? "w-full min-w-0 overflow-hidden" : "min-w-0 flex-1 overflow-x-auto outline-none", t.variant() === "scroll" && t.hideScrollbar() && "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden", e.class)),
		o: s(e.style)
	}), ({ e, t, a: n, o: i }, a) => {
		e !== a?.e && d(r, "aria-label", e), t !== a?.t && d(r, "tabindex", t), f(r, n, a?.a), g(r, i, a?.o);
	}), r;
}, M = (e) => {
	let n = C(), r = t(() => ({
		...e.style,
		...n.trackTransformStyle() ? { transform: n.trackTransformStyle() } : {}
	}));
	var i = D(), a = n.registerTrackElement;
	return typeof a == "function" || Array.isArray(a) ? c(() => a, i) : n.registerTrackElement = i, u(i, () => e.children), o(() => ({
		e: s(v("flex transition-transform duration-300 ease-[var(--ease-out)]", e.class)),
		t: s(r())
	}), ({ e, t }, n) => {
		f(i, e, n?.e), g(i, t, n?.t);
	}), i;
}, N = (e) => {
	let t = C();
	return h(() => h(() => t.layout() === "inline")() ? (() => {
		var r = O();
		return p(r, "click", t.scrollPrevious, !0), u(r, n(y, { size: 16 })), o(() => ({
			e: s(e.class),
			t: e.ariaLabel
		}), ({ e, t }, n) => {
			f(r, e, n?.e), t !== n?.t && d(r, "aria-label", t);
		}), r;
	})() : n(x, {
		variant: "secondary",
		size: "icon",
		get class() {
			return e.class;
		},
		get "aria-label"() {
			return e.ariaLabel;
		},
		get onClick() {
			return t.scrollPrevious;
		},
		get children() {
			return n(y, { size: 15 });
		}
	}));
}, P = (e) => {
	let t = C();
	return h(() => h(() => t.layout() === "inline")() ? (() => {
		var r = O();
		return p(r, "click", t.scrollNext, !0), u(r, n(b, { size: 16 })), o(() => ({
			e: s(e.class),
			t: e.ariaLabel
		}), ({ e, t }, n) => {
			f(r, e, n?.e), t !== n?.t && d(r, "aria-label", t);
		}), r;
	})() : n(x, {
		variant: "secondary",
		size: "icon",
		get class() {
			return e.class;
		},
		get "aria-label"() {
			return e.ariaLabel;
		},
		get onClick() {
			return t.scrollNext;
		},
		get children() {
			return n(b, { size: 15 });
		}
	}));
}, F = {
	Root: A,
	Viewport: j,
	Track: M,
	Previous: N,
	Next: P
};
m(["keydown", "click"]);
export { w as n, F as t };
