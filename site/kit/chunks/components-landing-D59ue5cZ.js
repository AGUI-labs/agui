import { D as e, H as t, M as n, S as r, _ as i, a, c as o, d as s, l as c, m as l, o as u, s as d, u as f, y as p, z as m } from "./web-eTrTSiU0.js";
import { ICONS as h } from "./components-extra-Bdv1My4c.js";
// src/agui/components-landing.tsx
var g = /* @__PURE__ */ p("<button type=button class=\"inline-flex size-9 items-center justify-center rounded-md border border-border-subtle text-text-secondary transition-colors hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">"), _ = /* @__PURE__ */ p("<svg><circle cx=12 cy=12 r=4></circle><path d=\"M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41\">"), ee = /* @__PURE__ */ p("<svg><path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\">"), v = /* @__PURE__ */ p("<a>"), y = /* @__PURE__ */ p("<button type=button>"), b = /* @__PURE__ */ p("<header data-agui-tone=theme><a href=# class=\"text-base font-semibold text-text-primary no-underline\"></a><nav class=\"hidden items-center gap-6 text-sm text-text-secondary md:flex\"></nav><div class=\"flex items-center gap-2\"><!><!>"), x = /* @__PURE__ */ p("<a class=\"no-underline hover:text-text-primary\">"), S = /* @__PURE__ */ p("<section><h1></h1><div><!><!></div><!>"), C = /* @__PURE__ */ p("<span class=\"rounded-full border border-border bg-bg-surface-2 px-3 py-1 text-xs font-medium text-text-secondary\">"), w = /* @__PURE__ */ p("<p>"), T = /* @__PURE__ */ p("<img class=\"mt-4 w-full max-w-4xl rounded-xl border border-border-subtle object-cover shadow-lg\"loading=lazy referrerpolicy=no-referrer>", 1), E = /* @__PURE__ */ p("<section data-agui-tone=theme><div class=\"mx-auto flex w-full max-w-6xl flex-col gap-8\"><!><!>"), D = /* @__PURE__ */ p("<div><!><!>"), te = /* @__PURE__ */ p("<h2>"), O = /* @__PURE__ */ p("<div class=\"flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-surface p-5\"><h3 class=\"text-base font-semibold text-text-primary\"></h3><!>"), k = /* @__PURE__ */ p("<span class=\"grid size-10 place-items-center rounded-lg bg-primary-subtle-bg text-lg\"aria-hidden=true>"), A = /* @__PURE__ */ p("<p class=\"text-sm text-text-secondary\">"), j = /* @__PURE__ */ p("<div data-agui-tone=theme><h3 class=\"text-base font-semibold text-text-primary\"></h3><div class=\"flex items-baseline gap-1\"><span class=\"text-4xl font-semibold tracking-tight text-text-primary\"></span></div><ul class=\"flex flex-col gap-2 text-sm text-text-primary\"></ul><div class=\"mt-auto pt-2 [&amp;>*]:w-full\">"), M = /* @__PURE__ */ p("<span class=\"absolute -top-3 left-6 rounded-full bg-primary-600 px-3 py-0.5 text-xs font-medium text-white\">"), N = /* @__PURE__ */ p("<span class=\"text-sm text-text-tertiary\">"), P = /* @__PURE__ */ p("<li class=\"flex items-start gap-2\"><span class=text-primary-600 aria-hidden=true>✓</span><span>"), F = /* @__PURE__ */ p("<figure data-agui-tone=theme class=\"flex flex-col gap-4 rounded-xl border border-border-subtle bg-bg-surface p-6\"><blockquote class=\"text-base text-text-primary\">“<!>”</blockquote><figcaption class=\"flex items-center gap-3\"><span class=\"flex flex-col text-sm\"><span class=\"font-medium text-text-primary\">"), I = /* @__PURE__ */ p("<img class=\"size-9 rounded-full object-cover\"alt referrerpolicy=no-referrer>"), L = /* @__PURE__ */ p("<span class=\"grid size-9 place-items-center rounded-full bg-primary-subtle-bg text-xs font-semibold\">"), R = /* @__PURE__ */ p("<span class=text-text-tertiary>"), z = /* @__PURE__ */ p("<section class=\"agui-wide w-full px-6 py-8\"><div class=\"mx-auto flex max-w-5xl flex-col items-center gap-4 rounded-2xl bg-primary-600 px-8 py-12 text-center text-white\"><h2 class=\"max-w-2xl text-2xl font-semibold tracking-tight text-inherit sm:text-3xl\"></h2><div class=\"flex flex-wrap justify-center gap-3\"><!><!>"), B = /* @__PURE__ */ p("<p class=\"max-w-xl text-base text-white/80\">"), V = (e) => e == null ? "" : String(e), H = (e) => Array.isArray(e) ? e.filter((e) => e && typeof e == "object") : [], U = (e) => Array.isArray(e) ? e.map(V).filter(Boolean) : [], W = (e) => typeof e == "string" && /^(https:|mailto:|\/(?!\/)|#)/.test(e) ? e : void 0, G = (e) => typeof e == "string" && /^https:\/\//.test(e) ? e : void 0, K = (e) => e != null && e !== "", q = "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer no-underline", J = `${q} bg-primary-600 text-white border border-primary-700/40 hover:bg-primary-500`, Y = `${q} bg-bg-surface-2 text-text-primary border border-border hover:bg-bg-surface-3 hover:border-border-strong`, X = `${q} bg-white text-primary-700 hover:bg-white/90`, Z = `${q} border border-white/60 text-white hover:bg-white/10`;
function ne() {
	let e = () => typeof document < "u" && document.documentElement.dataset.theme === "light" ? "light" : "dark", [t, r] = n(e());
	if (typeof MutationObserver < "u") {
		let t = new MutationObserver(() => r(e()));
		t.observe(document.documentElement, {
			attributes: !0,
			attributeFilter: ["data-theme", "class"]
		}), m(() => t.disconnect());
	}
	return t;
}
function re(e) {
	let t = ne(), n = {
		width: 18,
		height: 18,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		"stroke-width": 2,
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"aria-hidden": "true"
	};
	var r = g();
	return r._$$click = () => e.c.emit("theme"), c(r, (() => {
		var e = f(() => t() === "dark");
		return () => e() ? (() => {
			var e = _();
			return i(e, n, !0), e;
		})() : (() => {
			var e = ee();
			return i(e, n, !0), e;
		})();
	})()), o(() => ({
		e: t() === "dark" ? "Switch to light theme" : "Switch to dark theme",
		t: t() === "dark" ? "Light theme" : "Dark theme"
	}), ({ e, t }, n) => {
		e !== n?.e && l(r, "aria-label", e), t !== n?.t && l(r, "title", t);
	}), r;
}
function Q(e) {
	let n = () => W(e.href);
	return f(() => f(() => !!K(e.label))() ? f(() => f(() => !!n())() ? (() => {
		var r = v(), i = t();
		return r._$$click = () => e.c.emit(e.event), c(r, () => V(e.label)), o(() => ({
			e: s(e.cls),
			t: n()
		}), ({ e, t }, n) => {
			u(r, e, n?.e), t !== n?.t && l(r, "href", t), a(r, i);
		}), r;
	})() : (() => {
		var t = y();
		return t._$$click = () => e.c.emit(e.event), c(t, () => V(e.label)), o(() => s(e.cls), (e, n) => {
			u(t, e, n);
		}), t;
	})()) : void 0);
}
var $ = {
	default: "bg-bg-base text-text-primary",
	muted: "bg-bg-surface text-text-primary",
	brand: "bg-primary-600 text-white"
}, ie = {
	Navbar: (n) => (() => {
		var i = b(), d = i.firstChild, p = d.nextSibling, m = p.nextSibling, h = m.firstChild, g = h.nextSibling;
		return a(d), c(d, () => V(n.p("brand"))), c(p, e(r, {
			get each() {
				return H(n.p("links"));
			},
			children: (e) => (() => {
				var n = x(), r = t();
				return c(n, () => V(e.label)), o(() => W(e.href) ?? "#", (e) => {
					l(n, "href", e), a(n, r);
				}), n;
			})()
		})), c(m, (() => {
			var t = f(() => n.p("themeToggle") === !0);
			return () => t() ? e(re, { c: n }) : void 0;
		})(), h), c(m, e(Q, {
			get label() {
				return n.p("actionLabel");
			},
			get href() {
				return n.p("actionHref");
			},
			cls: J,
			c: n,
			event: "action"
		}), g), o(() => s(["agui-wide flex w-full items-center justify-between gap-4 border-b border-border-subtle bg-bg-base px-6 py-3", n.p("sticky") === !0 ? "sticky top-0 z-30" : ""]), (e, t) => {
			u(i, e, t);
		}), i;
	})(),
	Hero: (t) => {
		let n = () => t.p("align") !== "start";
		var r = S(), i = r.firstChild, a = i.nextSibling, d = a.firstChild, p = d.nextSibling, m = a.nextSibling;
		return c(r, (() => {
			var e = f(() => !!K(t.p("badge")));
			return () => e() ? (() => {
				var e = C();
				return c(e, () => V(t.p("badge"))), e;
			})() : void 0;
		})(), i), c(i, () => V(t.p("title"))), c(r, (() => {
			var e = f(() => !!K(t.p("subtitle")));
			return () => e() ? (() => {
				var e = w();
				return c(e, () => V(t.p("subtitle"))), o(() => s(["max-w-2xl text-lg text-text-secondary", n() ? "text-center" : "text-left"]), (t, n) => {
					u(e, t, n);
				}), e;
			})() : void 0;
		})(), a), c(a, e(Q, {
			get label() {
				return t.p("primaryLabel");
			},
			get href() {
				return t.p("primaryHref");
			},
			cls: J,
			c: t,
			event: "primary"
		}), d), c(a, e(Q, {
			get label() {
				return t.p("secondaryLabel");
			},
			get href() {
				return t.p("secondaryHref");
			},
			cls: Y,
			c: t,
			event: "secondary"
		}), p), c(r, (() => {
			var e = f(() => !!G(t.p("image")));
			return () => e() ? (() => {
				var e = T();
				return o(() => ({
					e: G(t.p("image")),
					t: V(t.p("imageAlt"))
				}), ({ e: t, t: n }, r) => {
					t !== r?.e && l(e, "src", t), n !== r?.t && l(e, "alt", n);
				}), e;
			})() : void 0;
		})(), m), o(() => ({
			e: s(["agui-wide flex w-full flex-col gap-6 px-6 py-16", n() ? "items-center text-center" : "items-start text-left"]),
			t: s(["max-w-3xl text-4xl font-semibold tracking-tight text-text-primary sm:text-5xl", n() ? "text-center" : "text-left"]),
			a: s(["flex flex-wrap gap-3", n() ? "justify-center" : ""])
		}), ({ e, t, a: n }, o) => {
			u(r, e, o?.e), u(i, t, o?.t), u(a, n, o?.a);
		}), r;
	},
	Section: (e) => (() => {
		var t = E(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
		return c(n, (() => {
			var t = f(() => !!(K(e.p("title")) || K(e.p("subtitle"))));
			return () => t() ? (() => {
				var t = D(), n = t.firstChild, r = n.nextSibling;
				return c(t, (() => {
					var t = f(() => !!K(e.p("title")));
					return () => t() ? (() => {
						var t = te();
						return c(t, () => V(e.p("title"))), o(() => s(["text-2xl font-semibold tracking-tight text-inherit sm:text-3xl", e.p("align") === "start" ? "text-left" : "text-center"]), (e, n) => {
							u(t, e, n);
						}), t;
					})() : void 0;
				})(), n), c(t, (() => {
					var t = f(() => !!K(e.p("subtitle")));
					return () => t() ? (() => {
						var t = w();
						return c(t, () => V(e.p("subtitle"))), o(() => s(["max-w-2xl text-base", e.p("tone") === "brand" ? "text-white/80" : "text-text-secondary"]), (e, n) => {
							u(t, e, n);
						}), t;
					})() : void 0;
				})(), r), o(() => s(["flex flex-col gap-2", e.p("align") === "start" ? "items-start text-left" : "items-center text-center"]), (e, n) => {
					u(t, e, n);
				}), t;
			})() : void 0;
		})(), r), c(n, () => e.children, i), o(() => s(["agui-wide w-full px-6 py-12", $[V(e.p("tone"))] ?? $.default]), (e, n) => {
			u(t, e, n);
		}), t;
	})(),
	Feature: (t) => (() => {
		var n = O(), r = n.firstChild, i = r.nextSibling;
		return c(n, (() => {
			var n = f(() => !!K(t.p("icon")));
			return () => n() ? (() => {
				var n = k();
				return c(n, (() => {
					let n = h[V(t.p("icon")).toLowerCase()];
					return n ? e(n, { size: 20 }) : V(t.p("icon"));
				})), n;
			})() : void 0;
		})(), r), c(r, () => V(t.p("title"))), c(n, (() => {
			var e = f(() => !!K(t.p("text")));
			return () => e() ? (() => {
				var e = A();
				return c(e, () => V(t.p("text"))), e;
			})() : void 0;
		})(), i), n;
	})(),
	PricingPlan: (t) => {
		let n = () => t.p("highlighted") === !0;
		var i = j(), a = i.firstChild, l = a.nextSibling, d = l.firstChild, p = l.nextSibling, m = p.nextSibling;
		return c(i, (() => {
			var e = f(() => !!(n() && K(t.p("badge"))));
			return () => e() ? (() => {
				var e = M();
				return c(e, () => V(t.p("badge"))), e;
			})() : void 0;
		})(), a), c(a, () => V(t.p("name"))), c(d, () => V(t.p("price"))), c(l, (() => {
			var e = f(() => !!K(t.p("period")));
			return () => e() ? (() => {
				var e = N();
				return c(e, () => V(t.p("period"))), e;
			})() : void 0;
		})(), null), c(i, (() => {
			var e = f(() => !!K(t.p("description")));
			return () => e() ? (() => {
				var e = A();
				return c(e, () => V(t.p("description"))), e;
			})() : void 0;
		})(), p), c(p, e(r, {
			get each() {
				return U(t.p("features"));
			},
			children: (e) => (() => {
				var t = P(), n = t.firstChild.nextSibling;
				return c(n, e), t;
			})()
		})), c(m, e(Q, {
			get label() {
				return t.p("ctaLabel") ?? "Choose";
			},
			get href() {
				return t.p("ctaHref");
			},
			get cls() {
				return n() ? J : Y;
			},
			c: t,
			event: "choose"
		})), o(() => s(["relative flex flex-col gap-4 rounded-xl border bg-bg-surface p-6", n() ? "border-primary-600 shadow-lg ring-1 ring-primary-600" : "border-border-subtle"]), (e, t) => {
			u(i, e, t);
		}), i;
	},
	Testimonial: (e) => (() => {
		var t = F(), n = t.firstChild, r = n.firstChild.nextSibling, i = n.nextSibling, a = i.firstChild, s = a.firstChild;
		return c(n, () => V(e.p("quote")), r), c(i, (() => {
			var t = f(() => !!G(e.p("avatar")));
			return () => t() ? (() => {
				var t = I();
				return o(() => G(e.p("avatar")), (e) => {
					l(t, "src", e);
				}), t;
			})() : (() => {
				var t = L();
				return c(t, () => V(e.p("name")).split(/\s+/).filter(Boolean).slice(0, 2).map((e) => e[0].toUpperCase()).join("") || "?"), t;
			})();
		})(), a), c(s, () => V(e.p("name"))), c(a, (() => {
			var t = f(() => !!K(e.p("role")));
			return () => t() ? (() => {
				var t = R();
				return c(t, () => V(e.p("role"))), t;
			})() : void 0;
		})(), null), t;
	})(),
	CallToAction: (t) => (() => {
		var n = z(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = a.firstChild, s = o.nextSibling;
		return c(i, () => V(t.p("title"))), c(r, (() => {
			var e = f(() => !!K(t.p("text")));
			return () => e() ? (() => {
				var e = B();
				return c(e, () => V(t.p("text"))), e;
			})() : void 0;
		})(), a), c(a, e(Q, {
			get label() {
				return t.p("buttonLabel");
			},
			get href() {
				return t.p("buttonHref");
			},
			cls: X,
			c: t,
			event: "press"
		}), o), c(a, e(Q, {
			get label() {
				return t.p("secondaryLabel");
			},
			get href() {
				return t.p("secondaryHref");
			},
			cls: Z,
			c: t,
			event: "secondary"
		}), s), n;
	})()
};
d(["click"]);
export { ie as LANDING };
