import { B as e, D as t, M as n, S as r, c as i, d as a, f as o, g as s, k as c, l, m as u, o as d, s as f, u as p, y as m } from "./web-eTrTSiU0.js";
import { t as h } from "./cn-BcNrc0lC.js";
import { l as g } from "./motion-hyq8DZYY.js";
import { t as _ } from "./chevronLeft-BTlMIQg-.js";
import { t as v } from "./chevronRight-BnYo-Yv9.js";
// src/components/_common/carousel/index.tsx
var y = /* @__PURE__ */ m("<div tabindex=0 role=region aria-roledescription=carousel aria-label=Carousel><div class=\"flex transition-transform duration-[320ms] ease-[var(--ease-out)]\"></div><!><!>"), b = /* @__PURE__ */ m("<div role=group aria-roledescription=slide class=\"w-full shrink-0\">"), x = /* @__PURE__ */ m("<button type=button aria-label=\"Previous slide\"class=\"absolute top-1/2 left-2.5 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong bg-bg-surface/90 text-text-primary backdrop-blur-sm transition-colors hover:bg-bg-surface-2 disabled:opacity-35 cursor-pointer\">"), S = /* @__PURE__ */ m("<button type=button aria-label=\"Next slide\"class=\"absolute top-1/2 right-2.5 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong bg-bg-surface/90 text-text-primary backdrop-blur-sm transition-colors hover:bg-bg-surface-2 disabled:opacity-35 cursor-pointer\">"), C = /* @__PURE__ */ m("<div class=\"flex items-center justify-center gap-1.5 border-t border-border-subtle bg-bg-surface-2/50 py-2.5\">"), w = /* @__PURE__ */ m("<button type=button>");
function T(f) {
	let [m, T] = n(f.defaultIndex ?? 0), [E, D] = n(!1), O = () => f.slides.length, k = () => f.loop ?? !0, A = (e) => {
		let t = O();
		if (t === 0) return;
		let n = e;
		n = k() ? (e % t + t) % t : Math.max(0, Math.min(t - 1, e)), T(n), f.onSlideChange?.(n);
	}, j = () => A(m() - 1), M = () => A(m() + 1);
	c(() => [
		f.autoPlay,
		f.intervalMs,
		E(),
		O()
	], ([e, t, n, r]) => {
		if (!e || n || r <= 1) return;
		let i = setInterval(() => {
			A(m() + 1);
		}, t ?? 3500);
		return () => clearInterval(i);
	});
	let N;
	e(() => {
		if (!N) return;
		let e = (e) => {
			e.key === "ArrowLeft" ? (e.preventDefault(), j()) : e.key === "ArrowRight" && (e.preventDefault(), M());
		};
		return N.addEventListener("keydown", e), () => N?.removeEventListener("keydown", e);
	});
	var P = y(), F = P.firstChild, I = F.nextSibling, L = I.nextSibling;
	P.addEventListener("pointerleave", () => D(!1)), P.addEventListener("pointerenter", () => D(!0));
	var R = N;
	return typeof R == "function" || Array.isArray(R) ? o(() => R, P) : N = P, l(F, t(r, {
		get each() {
			return f.slides;
		},
		children: (e, t) => (() => {
			var n = b();
			return l(n, e), i(() => `Slide ${t() + 1} of ${O()}`, (e) => {
				u(n, "aria-label", e);
			}), n;
		})()
	})), l(P, (() => {
		var e = p(() => !!((f.showArrows ?? !0) && O() > 1));
		return () => e() ? [(() => {
			var e = x();
			e._$$click = j;
			var n = g();
			return (typeof n == "function" || Array.isArray(n)) && o(() => n, e), l(e, t(_, { size: 15 })), i(() => !k() && m() === 0, (t) => {
				u(e, "disabled", t);
			}), e;
		})(), (() => {
			var e = S();
			e._$$click = M;
			var n = g();
			return (typeof n == "function" || Array.isArray(n)) && o(() => n, e), l(e, t(v, { size: 15 })), i(() => !k() && m() === O() - 1, (t) => {
				u(e, "disabled", t);
			}), e;
		})()] : void 0;
	})(), I), l(P, (() => {
		var e = p(() => !!((f.showDots ?? !0) && O() > 1));
		return () => e() ? (() => {
			var e = C();
			return l(e, t(r, {
				get each() {
					return f.slides;
				},
				children: (e, t) => {
					let n = () => m() === t();
					var r = w();
					return r._$$click = () => A(t()), i(() => ({
						e: `Go to slide ${t() + 1}`,
						t: n() ? "true" : void 0,
						a: a(["h-1.5 rounded-full transition-all duration-[200ms] cursor-pointer", n() ? "w-5 bg-primary-500" : "w-1.5 bg-text-disabled hover:bg-text-tertiary"])
					}), ({ e, t, a: n }, i) => {
						e !== i?.e && u(r, "aria-label", e), t !== i?.t && u(r, "aria-current", t), d(r, n, i?.a);
					}), r;
				}
			})), e;
		})() : void 0;
	})(), L), i(() => ({
		e: a(h("relative overflow-hidden rounded-xl border border-border bg-bg-surface outline-none focus-visible:border-primary-500", f.style)),
		t: `translate3d(-${m() * 100}%, 0, 0)`
	}), ({ e, t }, n) => {
		d(P, e, n?.e), t !== n?.t && s(F, "transform", t);
	}), P;
}
f(["click"]);
export { T as Carousel };
