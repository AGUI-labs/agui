import { B as e, D as t, F as n, H as r, M as i, O as a, a as o, c as s, d as c, f as l, k as u, l as d, m as f, n as p, o as m, r as h, s as g, u as _, y as v, z as y } from "./web-eTrTSiU0.js";
import { t as b } from "./createFloatingPopper-D6Gph84w.js";
import { t as x } from "./cn-BcNrc0lC.js";
import { o as S } from "./motion-hyq8DZYY.js";
// src/components/_common/inlineCitation/context.ts
var C = a(null);
function w() {
	let e = n(C);
	if (!e) throw Error("InlineCitationCardTrigger and InlineCitationCardBody must be used inside <InlineCitationCard>");
	return e;
}
var T = a(null);
function E() {
	let e = n(T);
	if (!e) throw Error("InlineCitationCarousel subcomponents must be used inside <InlineCitationCarousel>");
	return e;
}
// src/components/_common/inlineCitation/index.tsx
var D = /* @__PURE__ */ v("<span>"), O = /* @__PURE__ */ v("<button type=button aria-haspopup=dialog>"), k = /* @__PURE__ */ v("<div role=dialog data-animated>"), A = /* @__PURE__ */ v("<div>"), j = /* @__PURE__ */ v("<button type=button aria-label=\"Previous citation\"><svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"m15 18-6-6 6-6\">"), M = /* @__PURE__ */ v("<button type=button aria-label=\"Next citation\"><svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"m9 18 6-6-6-6\">"), N = /* @__PURE__ */ v("<div><!><!><!><!>"), P = /* @__PURE__ */ v("<h4 class=\"text-xs font-semibold leading-snug text-text-primary\">"), F = /* @__PURE__ */ v("<a target=_blank rel=noreferrer class=\"inline-flex max-w-full items-center gap-1 truncate font-mono text-[11px] text-text-link hover:underline\"><span class=truncate></span><svg width=10 height=10 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round class=shrink-0 aria-hidden=true><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"></path><polyline points=\"15 3 21 3 21 9\"></polyline><line x1=10 y1=14 x2=21 y2=3>"), I = /* @__PURE__ */ v("<p class=\"text-xs leading-relaxed text-text-secondary line-clamp-3\">"), L = /* @__PURE__ */ v("<blockquote>");
function R(e) {
	try {
		return new URL(e).hostname.replace(/^www\./, "");
	} catch {
		return e;
	}
}
function z(e) {
	var t = D();
	return d(t, () => e.children), s(() => c(x("group inline items-center gap-1", e.class)), (e, n) => {
		m(t, e, n);
	}), t;
}
function B(e) {
	var t = D();
	return d(t, () => e.children), s(() => c(x("rounded-xs transition-colors duration-[150ms] ease-[var(--ease-out)] group-hover:bg-primary-subtle-bg/60", e.class)), (e, n) => {
		m(t, e, n);
	}), t;
}
var V = (e) => {
	let [n, r] = i(!1), [a, o] = i(), [s, c] = i(), l, u, d = () => {
		clearTimeout(l), clearTimeout(u);
	};
	return y(() => {
		d();
	}), t(C, {
		value: {
			isOpen: n,
			open: () => {
				d(), r(!0);
			},
			close: () => {
				d(), r(!1);
			},
			scheduleOpen: () => {
				d();
				let t = e.openDelay ?? 60;
				l = setTimeout(() => r(!0), t);
			},
			scheduleClose: () => {
				d();
				let t = e.closeDelay ?? 140;
				u = setTimeout(() => r(!1), t);
			},
			cancelTimers: d,
			trigger: a,
			content: s,
			setTrigger: o,
			setContent: c
		},
		get children() {
			return e.children;
		}
	});
};
function H(t) {
	let n = w(), r;
	e(() => {
		if (r) return n.setTrigger(r), S(r);
	});
	let i = () => {
		let e = t.sources ?? [];
		if (e.length === 0) return "source";
		let n = R(e[0]);
		return e.length > 1 ? `${n} +${e.length - 1}` : n;
	};
	var a = O();
	a._$$click = () => n.isOpen() ? n.close() : n.open(), h(a, "blur", n.scheduleClose), h(a, "focus", n.open), h(a, "mouseleave", n.scheduleClose), h(a, "mouseenter", n.scheduleOpen);
	var o = r;
	return typeof o == "function" || Array.isArray(o) ? l(() => o, a) : r = a, d(a, (() => {
		var e = _(() => !t.children);
		return () => e() ? (() => {
			var e = D();
			return d(e, i), e;
		})() : t.children;
	})()), s(() => ({
		e: n.isOpen() ? "true" : "false",
		t: c(x("mx-1 inline-flex h-5 items-center gap-1 rounded-full border border-border bg-bg-surface-2 px-2 py-0 text-[11px] font-medium text-text-secondary align-baseline transition-[background-color,color,border-color] duration-[140ms] ease-[var(--ease-out)] hover:border-primary-subtle-border hover:bg-primary-subtle-bg hover:text-primary-600 dark:hover:text-primary-300 cursor-pointer", t.class))
	}), ({ e, t }, n) => {
		e !== n?.e && f(a, "aria-expanded", e), m(a, t, n?.t);
	}), a;
}
function U(e) {
	let n = w(), [r, a] = i(!1), [o, f] = i(!1);
	return u(() => n.isOpen(), (e) => {
		if (e) {
			a(!0);
			let e = requestAnimationFrame(() => f(!0));
			return () => cancelAnimationFrame(e);
		}
		f(!1);
		let t = setTimeout(() => {
			a(!1), n.setContent(void 0);
		}, 170);
		return () => clearTimeout(t);
	}), u(() => [
		n.isOpen(),
		n.trigger(),
		n.content()
	], ([t, n, r]) => {
		if (t && n && r) return b(() => n, () => r, e.placement ?? "bottom-start", 8);
	}), _(() => _(() => !!(r() && typeof document < "u"))() ? t(p, {
		get mount() {
			return document.body;
		},
		get children() {
			var t = k();
			return h(t, "mouseleave", n.scheduleClose), h(t, "mouseenter", n.cancelTimers), l(() => (e) => n.setContent(e), t), d(t, () => e.children), s(() => c(x("z-[100] w-80 max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-border-strong bg-bg-surface text-text-primary transition-[opacity,transform] duration-[170ms] ease-[var(--ease-out)] origin-top-left", o() ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-1 scale-[0.96] pointer-events-none", e.class)), (e, n) => {
				m(t, e, n);
			}), t;
		}
	}) : void 0);
}
function W(e) {
	let [n, r] = i(0), [a, o] = i(0), l = 0;
	return t(T, {
		value: {
			index: n,
			count: a,
			prev: () => {
				let e = a();
				e <= 1 || r((t) => (t - 1 + e) % e);
			},
			next: () => {
				let e = a();
				e <= 1 || r((t) => (t + 1) % e);
			},
			setIndex: r,
			registerItem: () => {
				let e = l++;
				return o(l), e;
			}
		},
		get children() {
			var t = A();
			return d(t, () => e.children), s(() => c(x("flex flex-col", e.class)), (e, n) => {
				m(t, e, n);
			}), t;
		}
	});
}
function G(e) {
	var t = A();
	return d(t, () => e.children), s(() => c(x("flex items-center justify-between gap-2 border-b border-border-subtle bg-bg-surface-2 px-3 py-2", e.class)), (e, n) => {
		m(t, e, n);
	}), t;
}
function K(t) {
	let n = E(), r;
	e(() => {
		if (r) return S(r);
	});
	var i = j();
	h(i, "click", n.prev, !0);
	var a = r;
	return typeof a == "function" || Array.isArray(a) ? l(() => a, i) : r = i, s(() => c(x("inline-flex h-6 w-6 items-center justify-center rounded border border-border bg-bg-surface text-text-secondary hover:text-text-primary cursor-pointer", t.class)), (e, t) => {
		m(i, e, t);
	}), i;
}
function q(t) {
	let n = E(), r;
	e(() => {
		if (r) return S(r);
	});
	var i = M();
	h(i, "click", n.next, !0);
	var a = r;
	return typeof a == "function" || Array.isArray(a) ? l(() => a, i) : r = i, s(() => c(x("inline-flex h-6 w-6 items-center justify-center rounded border border-border bg-bg-surface text-text-secondary hover:text-text-primary cursor-pointer", t.class)), (e, t) => {
		m(i, e, t);
	}), i;
}
function J(e) {
	let t = E();
	var n = D();
	return d(n, (() => {
		var e = _(() => t.count() > 0);
		return () => e() ? `${t.index() + 1} / ${t.count()}` : "0 / 0";
	})()), s(() => c(x("ml-auto font-mono text-[11px] tabular-nums text-text-tertiary", e.class)), (e, t) => {
		m(n, e, t);
	}), n;
}
function Y(e) {
	var t = A();
	return d(t, () => e.children), s(() => c(x("p-3.5", e.class)), (e, n) => {
		m(t, e, n);
	}), t;
}
function X(t) {
	let n = E(), [r, a] = i(0);
	return e(() => {
		a(n.registerItem());
	}), _(() => _(() => n.index() === r())() ? (() => {
		var e = A();
		return d(e, () => t.children), s(() => c(x("space-y-2", t.class)), (t, n) => {
			m(e, t, n);
		}), e;
	})() : void 0);
}
function Z(e) {
	var t = N(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling, l = a.nextSibling;
	return d(t, (() => {
		var t = _(() => !!e.title);
		return () => t() ? (() => {
			var t = P();
			return d(t, () => e.title), t;
		})() : void 0;
	})(), n), d(t, (() => {
		var t = _(() => !!e.url);
		return () => t() ? (() => {
			var t = F(), n = t.firstChild, i = r();
			return d(n, () => e.url), s(() => e.url, (e) => {
				f(t, "href", e), o(t, i);
			}), t;
		})() : void 0;
	})(), i), d(t, (() => {
		var t = _(() => !!e.description);
		return () => t() ? (() => {
			var t = I();
			return d(t, () => e.description), t;
		})() : void 0;
	})(), a), d(t, () => e.children, l), s(() => c(x("space-y-1", e.class)), (e, n) => {
		m(t, e, n);
	}), t;
}
function Q(e) {
	var t = L();
	return d(t, () => e.children), s(() => c(x("border-l-2 border-primary-subtle-border pl-2.5 text-xs italic text-text-secondary", e.class)), (e, n) => {
		m(t, e, n);
	}), t;
}
g(["click"]);
export { z as InlineCitation, z as default, V as InlineCitationCard, U as InlineCitationCardBody, H as InlineCitationCardTrigger, W as InlineCitationCarousel, Y as InlineCitationCarouselContent, G as InlineCitationCarouselHeader, J as InlineCitationCarouselIndex, X as InlineCitationCarouselItem, q as InlineCitationCarouselNext, K as InlineCitationCarouselPrev, Q as InlineCitationQuote, Z as InlineCitationSource, B as InlineCitationText, w as useInlineCitationCard, E as useInlineCitationCarousel };
