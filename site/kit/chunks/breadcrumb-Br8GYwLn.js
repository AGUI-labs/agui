import { A as e, D as t, L as n, S as r, T as i, _ as a, c as o, d as s, l as c, o as l, t as u, u as d, y as f } from "./web-eTrTSiU0.js";
import { n as p, t as m } from "./routing-BVEjGmjX.js";
import { a as h, i as g, n as _, r as v, t as y } from "./container-DMntBMQz.js";
import { t as b } from "./cn-BcNrc0lC.js";
import { t as x } from "./chevronRight-BnYo-Yv9.js";
// src/components/_icons/volume.tsx
var S = /* @__PURE__ */ f("<svg><path d=\"M10 16h.01\"></path><path d=\"M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"></path><path d=\"M21.946 12.013H2.054\"></path><path d=\"M6 16h.01\">"), C = {
	containers: {
		name: "Containers",
		icon: y
	},
	images: {
		name: "Images",
		icon: g
	},
	volumes: {
		name: "Volumes",
		icon: (e) => {
			let t = n(e, "size", "color", "strokeWidth");
			var r = S();
			return a(r, [{
				xmlns: "http://www.w3.org/2000/svg",
				get width() {
					return e.size ?? 24;
				},
				get height() {
					return e.size ?? 24;
				},
				viewBox: "0 0 24 24",
				fill: "none",
				get stroke() {
					return e.color ?? "currentColor";
				},
				get "stroke-width"() {
					return e.strokeWidth ?? 2;
				},
				"stroke-linecap": "round",
				"stroke-linejoin": "round"
			}, t], !0), r;
		}
	},
	networks: {
		name: "Networks",
		icon: _
	}
}, w = /* @__PURE__ */ new Set([
	"containers",
	"images",
	"volumes",
	"networks"
]);
function T(e) {
	return e.replace(/[-_]+/g, " ").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").replace(/\s+/g, " ").trim().replace(/\b([a-z])/g, (e) => e.toUpperCase());
}
function E(e) {
	try {
		return decodeURIComponent(e);
	} catch {
		return e;
	}
}
function D(e) {
	let t = E(e), n = t.startsWith("sha256:") ? t.slice(7) : t;
	return /^[a-f0-9]{20,}$/i.test(n) ? n.slice(0, 12) : t;
}
var O = (e, t = {}) => {
	let n = t.includeHome ?? !0, r = t.routeConfig ? {
		...C,
		...t.routeConfig
	} : C;
	if (!e || e === "/") return n ? [{
		title: "Home",
		href: "/",
		icon: h,
		clickable: !1
	}] : [];
	let i = n ? [{
		title: "Home",
		href: "/",
		icon: h,
		clickable: !0
	}] : [], a = "", o = e.split("/").filter(Boolean);
	return o.forEach((e, n) => {
		a += `/${e}`;
		let s = /^\d+$/.test(e), c = n > 0 ? o[n - 1] : "", l = n > 0 && w.has(c) && !r[e], u;
		u = s ? `#${e}` : r[e]?.name ? r[e].name : l ? D(e) : T(E(e));
		let d = s || l ? v : r[e]?.icon || v;
		i.push({
			title: u,
			href: a,
			icon: d,
			clickable: !t.isPage || t.isPage(a)
		});
	}), i.length > 0 && (i[i.length - 1].clickable = !1), i;
}, k = /* @__PURE__ */ f("<nav aria-label=Breadcrumb>"), A = /* @__PURE__ */ f("<span>"), j = /* @__PURE__ */ f("<span class=\"inline-flex items-center gap-1 min-w-0\"><!><!>"), M = /* @__PURE__ */ f("<span aria-hidden=true class=\"text-text-tertiary flex items-center shrink-0\">");
function N(n) {
	let a = m(), f = p(), h = e(() => n.items ?? O(a?.pathname, n.options));
	var g = k();
	return c(g, t(r, {
		get each() {
			return h();
		},
		children: (e, r) => {
			let a = () => r() >= h().length - 1;
			var p = j(), m = p.firstChild, g = m.nextSibling;
			return c(p, t(u, {
				get component() {
					return e.clickable ? "a" : "span";
				},
				get href() {
					return d(() => !!e.clickable)() ? e.href : void 0;
				},
				get "aria-current"() {
					return a() ? "page" : void 0;
				},
				get onClick() {
					return e.clickable ? (t) => {
						t.preventDefault(), f(e.href);
					} : void 0;
				},
				get class() {
					return [
						"inline-flex items-center gap-1.5 text-xs transition-colors min-w-0",
						e.clickable ? "cursor-pointer text-text-tertiary hover:text-text-primary" : "cursor-default",
						a() ? "text-text-primary font-medium" : "text-text-tertiary"
					];
				},
				get children() {
					return [t(i, {
						get when() {
							return d(() => !!e.icon)() ? !a() : e.icon;
						},
						get children() {
							return t(u, {
								get component() {
									return e.icon;
								},
								size: 13,
								class: "shrink-0 opacity-80"
							});
						}
					}), (() => {
						var t = A();
						return c(t, () => e.title), o(() => s(["truncate", e.clickable ? "hover:underline underline-offset-2" : ""]), (e, n) => {
							l(t, e, n);
						}), t;
					})()];
				}
			}), m), c(p, (() => {
				var e = d(() => !a());
				return () => e() ? (() => {
					var e = M();
					return c(e, () => n.separator ?? t(x, { size: 14 })), e;
				})() : void 0;
			})(), g), p;
		}
	})), o(() => s(b("flex items-center gap-1 min-w-0", n.class)), (e, t) => {
		l(g, e, t);
	}), g;
}
export { N as Breadcrumb };
