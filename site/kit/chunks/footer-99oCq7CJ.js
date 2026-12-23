import { D as e, H as t, S as n, a as r, c as i, d as a, l as o, m as s, o as c, u as l, y as u } from "./web-eTrTSiU0.js";
import { t as d } from "./cn-BcNrc0lC.js";
// src/components/_common/footer/index.tsx
var f = /* @__PURE__ */ u("<footer><div class=\"grid gap-8 p-6 sm:p-8 md:grid-cols-[1.5fr_repeat(3,minmax(0,1fr))]\"><div class=space-y-3><!><!><!></div></div><div class=\"flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle px-6 py-4 text-[11px] text-text-tertiary sm:px-8\"><div>"), p = /* @__PURE__ */ u("<div class=\"flex items-center gap-2 text-sm font-semibold text-text-primary\">"), m = /* @__PURE__ */ u("<p class=\"max-w-xs text-xs leading-relaxed text-text-tertiary\">"), h = /* @__PURE__ */ u("<div class=\"inline-flex items-center gap-2 rounded-full border border-success-subtle-border bg-success-subtle-bg px-2.5 py-1 font-mono text-[10px] font-medium text-success-subtle-text\"><span class=\"h-1.5 w-1.5 rounded-full bg-success-500\"></span><span>"), g = /* @__PURE__ */ u("<div class=space-y-2.5><h3 class=\"text-[11px] font-semibold uppercase tracking-wider text-text-primary\"></h3><ul class=space-y-1.5>"), _ = /* @__PURE__ */ u("<li><a class=\"text-xs text-text-tertiary no-underline transition-colors hover:text-text-primary hover:no-underline\">"), v = /* @__PURE__ */ u("<div class=\"flex items-center gap-3\">");
function y(u) {
	var y = f(), b = y.firstChild, x = b.firstChild, S = x.firstChild, C = S.nextSibling, w = C.nextSibling, T = b.nextSibling, E = T.firstChild;
	return o(x, (() => {
		var e = l(() => !!u.brand);
		return () => e() ? (() => {
			var e = p();
			return o(e, () => u.brand), e;
		})() : void 0;
	})(), S), o(x, (() => {
		var e = l(() => !!u.tagline);
		return () => e() ? (() => {
			var e = m();
			return o(e, () => u.tagline), e;
		})() : void 0;
	})(), C), o(x, (() => {
		var e = l(() => !!u.statusLabel);
		return () => e() ? (() => {
			var e = h(), t = e.firstChild.nextSibling;
			return o(t, () => u.statusLabel), e;
		})() : void 0;
	})(), w), o(b, e(n, {
		get each() {
			return u.columns;
		},
		children: (a) => (() => {
			var c = g(), l = c.firstChild, u = l.nextSibling;
			return o(l, () => a.title), o(u, e(n, {
				get each() {
					return a.links;
				},
				children: (e) => (() => {
					var n = _(), a = n.firstChild, c = t();
					return o(a, () => e.label), i(() => ({
						e: e.href,
						t: e.external ? "_blank" : void 0,
						a: e.external ? "noopener noreferrer" : void 0
					}), ({ e, t, a: n }, i) => {
						e !== i?.e && s(a, "href", e), t !== i?.t && s(a, "target", t), n !== i?.a && s(a, "rel", n), r(a, c);
					}), n;
				})()
			})), c;
		})()
	}), null), o(E, () => u.bottomLeft ?? `© ${(/* @__PURE__ */ new Date()).getFullYear()} solidUI. Built with Solid 2.0.`), o(T, (() => {
		var e = l(() => !!u.bottomRight);
		return () => e() ? (() => {
			var e = v();
			return o(e, () => u.bottomRight), e;
		})() : void 0;
	})(), null), i(() => a(d("rounded-xl border border-border bg-bg-surface text-xs text-text-secondary", u.style)), (e, t) => {
		c(y, e, t);
	}), y;
}
export { y as Footer };
