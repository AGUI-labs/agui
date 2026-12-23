import { D as e, H as t, S as n, a as r, c as i, d as a, l as o, m as s, o as c, s as l, u, y as d } from "./web-eTrTSiU0.js";
import { ICONS as f } from "./components-extra-Bdv1My4c.js";
// src/agui/components-landing.tsx
var p = /* @__PURE__ */ d("<a>"), m = /* @__PURE__ */ d("<button type=button>"), h = /* @__PURE__ */ d("<header data-agui-tone=theme><a href=# class=\"text-base font-semibold text-text-primary no-underline\"></a><nav class=\"hidden items-center gap-6 text-sm text-text-secondary md:flex\">"), g = /* @__PURE__ */ d("<a class=\"no-underline hover:text-text-primary\">"), _ = /* @__PURE__ */ d("<section><h1></h1><div><!><!></div><!>"), v = /* @__PURE__ */ d("<span class=\"rounded-full border border-border bg-bg-surface-2 px-3 py-1 text-xs font-medium text-text-secondary\">"), y = /* @__PURE__ */ d("<p>"), b = /* @__PURE__ */ d("<img class=\"mt-4 w-full max-w-4xl rounded-xl border border-border-subtle object-cover shadow-lg\"loading=lazy referrerpolicy=no-referrer>", 1), x = /* @__PURE__ */ d("<section data-agui-tone=theme><div class=\"mx-auto flex w-full max-w-6xl flex-col gap-8\"><!><!>"), S = /* @__PURE__ */ d("<div><!><!>"), C = /* @__PURE__ */ d("<h2>"), w = /* @__PURE__ */ d("<div class=\"flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-surface p-5\"><h3 class=\"text-base font-semibold text-text-primary\"></h3><!>"), T = /* @__PURE__ */ d("<span class=\"grid size-10 place-items-center rounded-lg bg-primary-subtle-bg text-lg\"aria-hidden=true>"), E = /* @__PURE__ */ d("<p class=\"text-sm text-text-secondary\">"), D = /* @__PURE__ */ d("<div data-agui-tone=theme><h3 class=\"text-base font-semibold text-text-primary\"></h3><div class=\"flex items-baseline gap-1\"><span class=\"text-4xl font-semibold tracking-tight text-text-primary\"></span></div><ul class=\"flex flex-col gap-2 text-sm text-text-primary\"></ul><div class=\"mt-auto pt-2 [&amp;>*]:w-full\">"), O = /* @__PURE__ */ d("<span class=\"absolute -top-3 left-6 rounded-full bg-primary-600 px-3 py-0.5 text-xs font-medium text-white\">"), k = /* @__PURE__ */ d("<span class=\"text-sm text-text-tertiary\">"), A = /* @__PURE__ */ d("<li class=\"flex items-start gap-2\"><span class=text-primary-600 aria-hidden=true>✓</span><span>"), j = /* @__PURE__ */ d("<figure data-agui-tone=theme class=\"flex flex-col gap-4 rounded-xl border border-border-subtle bg-bg-surface p-6\"><blockquote class=\"text-base text-text-primary\">“<!>”</blockquote><figcaption class=\"flex items-center gap-3\"><span class=\"flex flex-col text-sm\"><span class=\"font-medium text-text-primary\">"), M = /* @__PURE__ */ d("<img class=\"size-9 rounded-full object-cover\"alt referrerpolicy=no-referrer>"), N = /* @__PURE__ */ d("<span class=\"grid size-9 place-items-center rounded-full bg-primary-subtle-bg text-xs font-semibold\">"), P = /* @__PURE__ */ d("<span class=text-text-tertiary>"), F = /* @__PURE__ */ d("<section class=\"agui-wide w-full px-6 py-8\"><div class=\"mx-auto flex max-w-5xl flex-col items-center gap-4 rounded-2xl bg-primary-600 px-8 py-12 text-center text-white\"><h2 class=\"max-w-2xl text-2xl font-semibold tracking-tight text-inherit sm:text-3xl\"></h2><div class=\"flex flex-wrap justify-center gap-3\"><!><!>"), I = /* @__PURE__ */ d("<p class=\"max-w-xl text-base text-white/80\">"), L = (e) => e == null ? "" : String(e), R = (e) => Array.isArray(e) ? e.filter((e) => e && typeof e == "object") : [], z = (e) => Array.isArray(e) ? e.map(L).filter(Boolean) : [], B = (e) => typeof e == "string" && /^(https:|mailto:|\/(?!\/)|#)/.test(e) ? e : void 0, V = (e) => typeof e == "string" && /^https:\/\//.test(e) ? e : void 0, H = (e) => e != null && e !== "", U = "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer no-underline", W = `${U} bg-primary-600 text-white border border-primary-700/40 hover:bg-primary-500`, G = `${U} bg-bg-surface-2 text-text-primary border border-border hover:bg-bg-surface-3 hover:border-border-strong`, K = `${U} bg-white text-primary-700 hover:bg-white/90`, q = `${U} border border-white/60 text-white hover:bg-white/10`;
function J(e) {
	let n = () => B(e.href);
	return u(() => u(() => !!H(e.label))() ? u(() => u(() => !!n())() ? (() => {
		var l = p(), u = t();
		return l._$$click = () => e.c.emit(e.event), o(l, () => L(e.label)), i(() => ({
			e: a(e.cls),
			t: n()
		}), ({ e, t }, n) => {
			c(l, e, n?.e), t !== n?.t && s(l, "href", t), r(l, u);
		}), l;
	})() : (() => {
		var t = m();
		return t._$$click = () => e.c.emit(e.event), o(t, () => L(e.label)), i(() => a(e.cls), (e, n) => {
			c(t, e, n);
		}), t;
	})()) : void 0);
}
var Y = {
	default: "bg-bg-base text-text-primary",
	muted: "bg-bg-surface text-text-primary",
	brand: "bg-primary-600 text-white"
}, X = {
	Navbar: (l) => (() => {
		var u = h(), d = u.firstChild, f = d.nextSibling;
		return r(d), o(d, () => L(l.p("brand"))), o(f, e(n, {
			get each() {
				return R(l.p("links"));
			},
			children: (e) => (() => {
				var n = g(), a = t();
				return o(n, () => L(e.label)), i(() => B(e.href) ?? "#", (e) => {
					s(n, "href", e), r(n, a);
				}), n;
			})()
		})), o(u, e(J, {
			get label() {
				return l.p("actionLabel");
			},
			get href() {
				return l.p("actionHref");
			},
			cls: W,
			c: l,
			event: "action"
		}), null), i(() => a(["agui-wide flex w-full items-center justify-between gap-4 border-b border-border-subtle bg-bg-base px-6 py-3", l.p("sticky") === !0 ? "sticky top-0 z-30" : ""]), (e, t) => {
			c(u, e, t);
		}), u;
	})(),
	Hero: (t) => {
		let n = () => t.p("align") !== "start";
		var r = _(), l = r.firstChild, d = l.nextSibling, f = d.firstChild, p = f.nextSibling, m = d.nextSibling;
		return o(r, (() => {
			var e = u(() => !!H(t.p("badge")));
			return () => e() ? (() => {
				var e = v();
				return o(e, () => L(t.p("badge"))), e;
			})() : void 0;
		})(), l), o(l, () => L(t.p("title"))), o(r, (() => {
			var e = u(() => !!H(t.p("subtitle")));
			return () => e() ? (() => {
				var e = y();
				return o(e, () => L(t.p("subtitle"))), i(() => a(["max-w-2xl text-lg text-text-secondary", n() ? "text-center" : "text-left"]), (t, n) => {
					c(e, t, n);
				}), e;
			})() : void 0;
		})(), d), o(d, e(J, {
			get label() {
				return t.p("primaryLabel");
			},
			get href() {
				return t.p("primaryHref");
			},
			cls: W,
			c: t,
			event: "primary"
		}), f), o(d, e(J, {
			get label() {
				return t.p("secondaryLabel");
			},
			get href() {
				return t.p("secondaryHref");
			},
			cls: G,
			c: t,
			event: "secondary"
		}), p), o(r, (() => {
			var e = u(() => !!V(t.p("image")));
			return () => e() ? (() => {
				var e = b();
				return i(() => ({
					e: V(t.p("image")),
					t: L(t.p("imageAlt"))
				}), ({ e: t, t: n }, r) => {
					t !== r?.e && s(e, "src", t), n !== r?.t && s(e, "alt", n);
				}), e;
			})() : void 0;
		})(), m), i(() => ({
			e: a(["agui-wide flex w-full flex-col gap-6 px-6 py-16", n() ? "items-center text-center" : "items-start text-left"]),
			t: a(["max-w-3xl text-4xl font-semibold tracking-tight text-text-primary sm:text-5xl", n() ? "text-center" : "text-left"]),
			a: a(["flex flex-wrap gap-3", n() ? "justify-center" : ""])
		}), ({ e, t, a: n }, i) => {
			c(r, e, i?.e), c(l, t, i?.t), c(d, n, i?.a);
		}), r;
	},
	Section: (e) => (() => {
		var t = x(), n = t.firstChild, r = n.firstChild, s = r.nextSibling;
		return o(n, (() => {
			var t = u(() => !!(H(e.p("title")) || H(e.p("subtitle"))));
			return () => t() ? (() => {
				var t = S(), n = t.firstChild, r = n.nextSibling;
				return o(t, (() => {
					var t = u(() => !!H(e.p("title")));
					return () => t() ? (() => {
						var t = C();
						return o(t, () => L(e.p("title"))), i(() => a(["text-2xl font-semibold tracking-tight text-inherit sm:text-3xl", e.p("align") === "start" ? "text-left" : "text-center"]), (e, n) => {
							c(t, e, n);
						}), t;
					})() : void 0;
				})(), n), o(t, (() => {
					var t = u(() => !!H(e.p("subtitle")));
					return () => t() ? (() => {
						var t = y();
						return o(t, () => L(e.p("subtitle"))), i(() => a(["max-w-2xl text-base", e.p("tone") === "brand" ? "text-white/80" : "text-text-secondary"]), (e, n) => {
							c(t, e, n);
						}), t;
					})() : void 0;
				})(), r), i(() => a(["flex flex-col gap-2", e.p("align") === "start" ? "items-start text-left" : "items-center text-center"]), (e, n) => {
					c(t, e, n);
				}), t;
			})() : void 0;
		})(), r), o(n, () => e.children, s), i(() => a(["agui-wide w-full px-6 py-12", Y[L(e.p("tone"))] ?? Y.default]), (e, n) => {
			c(t, e, n);
		}), t;
	})(),
	Feature: (t) => (() => {
		var n = w(), r = n.firstChild, i = r.nextSibling;
		return o(n, (() => {
			var n = u(() => !!H(t.p("icon")));
			return () => n() ? (() => {
				var n = T();
				return o(n, (() => {
					let n = f[L(t.p("icon")).toLowerCase()];
					return n ? e(n, { size: 20 }) : L(t.p("icon"));
				})), n;
			})() : void 0;
		})(), r), o(r, () => L(t.p("title"))), o(n, (() => {
			var e = u(() => !!H(t.p("text")));
			return () => e() ? (() => {
				var e = E();
				return o(e, () => L(t.p("text"))), e;
			})() : void 0;
		})(), i), n;
	})(),
	PricingPlan: (t) => {
		let r = () => t.p("highlighted") === !0;
		var s = D(), l = s.firstChild, d = l.nextSibling, f = d.firstChild, p = d.nextSibling, m = p.nextSibling;
		return o(s, (() => {
			var e = u(() => !!(r() && H(t.p("badge"))));
			return () => e() ? (() => {
				var e = O();
				return o(e, () => L(t.p("badge"))), e;
			})() : void 0;
		})(), l), o(l, () => L(t.p("name"))), o(f, () => L(t.p("price"))), o(d, (() => {
			var e = u(() => !!H(t.p("period")));
			return () => e() ? (() => {
				var e = k();
				return o(e, () => L(t.p("period"))), e;
			})() : void 0;
		})(), null), o(s, (() => {
			var e = u(() => !!H(t.p("description")));
			return () => e() ? (() => {
				var e = E();
				return o(e, () => L(t.p("description"))), e;
			})() : void 0;
		})(), p), o(p, e(n, {
			get each() {
				return z(t.p("features"));
			},
			children: (e) => (() => {
				var t = A(), n = t.firstChild.nextSibling;
				return o(n, e), t;
			})()
		})), o(m, e(J, {
			get label() {
				return t.p("ctaLabel") ?? "Choose";
			},
			get href() {
				return t.p("ctaHref");
			},
			get cls() {
				return r() ? W : G;
			},
			c: t,
			event: "choose"
		})), i(() => a(["relative flex flex-col gap-4 rounded-xl border bg-bg-surface p-6", r() ? "border-primary-600 shadow-lg ring-1 ring-primary-600" : "border-border-subtle"]), (e, t) => {
			c(s, e, t);
		}), s;
	},
	Testimonial: (e) => (() => {
		var t = j(), n = t.firstChild, r = n.firstChild.nextSibling, a = n.nextSibling, c = a.firstChild, l = c.firstChild;
		return o(n, () => L(e.p("quote")), r), o(a, (() => {
			var t = u(() => !!V(e.p("avatar")));
			return () => t() ? (() => {
				var t = M();
				return i(() => V(e.p("avatar")), (e) => {
					s(t, "src", e);
				}), t;
			})() : (() => {
				var t = N();
				return o(t, () => L(e.p("name")).split(/\s+/).filter(Boolean).slice(0, 2).map((e) => e[0].toUpperCase()).join("") || "?"), t;
			})();
		})(), c), o(l, () => L(e.p("name"))), o(c, (() => {
			var t = u(() => !!H(e.p("role")));
			return () => t() ? (() => {
				var t = P();
				return o(t, () => L(e.p("role"))), t;
			})() : void 0;
		})(), null), t;
	})(),
	CallToAction: (t) => (() => {
		var n = F(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, s = a.firstChild, c = s.nextSibling;
		return o(i, () => L(t.p("title"))), o(r, (() => {
			var e = u(() => !!H(t.p("text")));
			return () => e() ? (() => {
				var e = I();
				return o(e, () => L(t.p("text"))), e;
			})() : void 0;
		})(), a), o(a, e(J, {
			get label() {
				return t.p("buttonLabel");
			},
			get href() {
				return t.p("buttonHref");
			},
			cls: K,
			c: t,
			event: "press"
		}), s), o(a, e(J, {
			get label() {
				return t.p("secondaryLabel");
			},
			get href() {
				return t.p("secondaryHref");
			},
			cls: q,
			c: t,
			event: "secondary"
		}), c), n;
	})()
};
l(["click"]);
export { X as LANDING };
