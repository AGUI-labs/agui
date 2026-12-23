import { C as e, D as t, I as n, L as r, M as i, S as a, T as o, c as s, d as c, i as l, l as u, o as d, t as f, u as p, y as m, z as h } from "./web-eTrTSiU0.js";
import { n as g } from "./routing-BVEjGmjX.js";
import { t as _ } from "./cn-BcNrc0lC.js";
import { t as v } from "./button-DAVRUlz5.js";
import { SidebarPanelSkeleton as y } from "./skeleton-DsPzOwhe.js";
import b from "./tooltip-BHwP5aUE.js";
// src/reactive/createMediaQuery.ts
function x(e, t = !0) {
	let n = typeof window < "u" && typeof window.matchMedia == "function" ? window.matchMedia(e) : null, [r, a] = i(n ? n.matches : t);
	if (n) {
		let e = (e) => a(e.matches);
		n.addEventListener("change", e), h(() => n.removeEventListener("change", e));
	}
	return r;
}
// src/components/_common/sidebar/index.tsx
var S = /* @__PURE__ */ m("<div class=\"flex size-10 items-center justify-center rounded bg-primary-600 text-white font-extrabold text-lg\">S"), C = /* @__PURE__ */ m("<aside><div class=\"fixed bottom-10 rounded-md left-0 w-fit mx-auto right-0 z-50 h-fit flex flex-row items-center bg-bg-surface/90 justify-center p-1 gap-1 backdrop-blur-lg border border-border md:relative md:top-0 md:bottom-0 md:bg-transparent md:w-[60px] md:flex-col md:justify-between md:h-full md:border-y-0 md:border-l-0 md:border-r md:border-border-subtle md:rounded-none md:px-0 md:py-1\"><div><header class=\"hidden md:flex mb-4 items-center justify-center\"></header><div class=\"md:w-full items-center flex flex-row md:flex-col\"><ul class=\"flex flex-row md:flex-col md:justify-start gap-1\"></ul></div></div></div><div class=\"hidden md:block flex-1 h-full overflow-y-auto pb-16 md:pb-0\">"), w = /* @__PURE__ */ m("<div class=\"flex flex-row md:flex-col items-center gap-1 md:mt-auto md:pt-2 md:border-t md:border-border-subtle\">"), T = /* @__PURE__ */ m("<div class=\"hidden md:flex flex-col items-center gap-1\"><!><!>"), E = /* @__PURE__ */ m("<div class=p-3>");
function D(e) {
	let i = r(e, "title", "placement", "variant", "size", "active", "class", "ref", "children");
	return t(b, {
		as: "div",
		get title() {
			return e.title;
		},
		get placement() {
			return e.placement ?? "right";
		},
		get children() {
			return t(v, n({
				get variant() {
					return e.variant ?? "ghost";
				},
				get size() {
					return e.size ?? "icon";
				},
				ref(t) {
					var n = e.ref;
					typeof n == "function" || Array.isArray(n) ? l(n, t) : e.ref = t;
				},
				get "aria-label"() {
					return e["aria-label"] ?? e.title;
				},
				get class() {
					return _("flex h-11 w-11 items-center justify-center rounded transition-all", e.active ? "bg-primary-subtle-bg text-primary-600 dark:text-primary-300 opacity-100" : "opacity-70 hover:opacity-100 text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary", e.class);
				}
			}, i, { get children() {
				return e.children;
			} }));
		}
	});
}
function O(n) {
	let r = g(), i = x("(min-width: 768px)"), l = () => n._navItems.find((e) => n.isActiveRoutes(e.navigateTo)), m = () => i() ? l() : void 0, h = (e) => {
		n.onNavigate ? n.onNavigate(e) : r(e);
	};
	var v = C(), D = v.firstChild, O = D.firstChild, k = O.firstChild, A = k.nextSibling.firstChild, j = D.nextSibling;
	return u(k, t(b, {
		as: "span",
		title: "solidUI",
		onClick: () => h("/"),
		class: "cursor-pointer",
		get children() {
			return S();
		}
	})), u(A, t(a, {
		get each() {
			return n._navItems;
		},
		children: (e) => t(b, {
			onClick: () => h(e.navigateTo),
			get title() {
				return e.label;
			},
			as: "li",
			get class() {
				return ["flex h-11 w-11 items-center justify-center rounded transition-all cursor-pointer", n.isActiveRoutes(e.navigateTo) ? "bg-primary-subtle-bg text-primary-600 dark:text-primary-300 opacity-100" : "opacity-65 hover:opacity-100 text-text-secondary hover:bg-bg-surface-2"];
			},
			get children() {
				return e.icon;
			}
		})
	})), u(O, (() => {
		var e = p(() => !!n.actions);
		return () => e() ? (() => {
			var e = w();
			return u(e, () => n.actions), e;
		})() : void 0;
	})(), null), u(D, (() => {
		var e = p(() => !!(n.topActions || n.footer));
		return () => e() ? (() => {
			var e = T(), t = e.firstChild, r = t.nextSibling;
			return u(e, () => n.topActions, t), u(e, () => n.footer, r), e;
		})() : void 0;
	})(), null), u(j, t(o, {
		get when() {
			return m();
		},
		keyed: !0,
		children: (n) => t(e, {
			get fallback() {
				var e = E();
				return u(e, t(y, {})), e;
			},
			get children() {
				return t(f, {
					get component() {
						return n.component;
					},
					get label() {
						return n.label ?? "";
					}
				});
			}
		})
	})), s(() => c(_("w-0 md:w-[400px] shrink-0 h-[calc(100vh-30px)] flex flex-col md:flex-row md:h-[calc(100vh-20px)]", n.class)), (e, t) => {
		d(v, e, t);
	}), v;
}
export { O as Sidebar, D as SidebarButton };
