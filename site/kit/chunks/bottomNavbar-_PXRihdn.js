import { D as e, M as t, S as n, c as r, d as i, f as a, l as o, m as s, n as c, o as l, s as u, u as d, y as f } from "./web-eTrTSiU0.js";
import { t as p } from "./cn-BcNrc0lC.js";
import { l as m } from "./motion-hyq8DZYY.js";
// src/components/_common/bottomNavbar/index.tsx
var h = /* @__PURE__ */ f("<nav>"), g = /* @__PURE__ */ f("<button type=button><span class=shrink-0></span><!><!>"), _ = /* @__PURE__ */ f("<span>"), v = /* @__PURE__ */ f("<span class=\"rounded-full bg-primary-500 px-1.5 py-0.2 font-mono text-[9px] font-semibold leading-tight text-white\">");
function y(u) {
	let [f, y] = t(u.defaultValue), b = () => u.value ?? f() ?? u.items[0]?.id, x = (e) => {
		u.value === void 0 && y(e.id), u.onChange?.(e.id, e);
	}, S = () => (() => {
		var t = h();
		return o(t, e(n, {
			get each() {
				return u.items;
			},
			children: (e) => {
				let t = () => b() === e.id;
				var n = g(), c = n.firstChild, f = c.nextSibling, p = f.nextSibling;
				n._$$click = () => x(e);
				var h = m();
				return (typeof h == "function" || Array.isArray(h)) && a(() => h, n), o(c, () => e.icon), o(n, (() => {
					var t = d(() => !!u.showLabels);
					return () => t() ? (() => {
						var t = _();
						return o(t, () => e.label), t;
					})() : void 0;
				})(), f), o(n, (() => {
					var t = d(() => e.badge !== void 0);
					return () => t() ? (() => {
						var t = v();
						return o(t, () => e.badge), t;
					})() : void 0;
				})(), p), r(() => ({
					e: e.label,
					t: e.label,
					a: t() ? "page" : void 0,
					o: i([
						"relative inline-flex items-center justify-center gap-1.5 rounded-lg transition-[background-color,color] duration-[150ms] ease-[var(--ease-out)] cursor-pointer",
						u.showLabels ? "px-3 py-1.5 text-xs font-medium" : "h-9 w-10",
						t() ? "bg-bg-surface-3 text-text-primary shadow-sm" : "text-text-tertiary hover:bg-bg-surface-2 hover:text-text-secondary"
					])
				}), ({ e, t, a: r, o: i }, a) => {
					e !== a?.e && s(n, "aria-label", e), t !== a?.t && s(n, "title", t), r !== a?.a && s(n, "aria-current", r), l(n, i, a?.o);
				}), n;
			}
		})), r(() => ({
			e: u.ariaLabel ?? "Bottom navigation",
			t: i(p("inline-flex items-center gap-1 rounded-xl border border-border-strong bg-bg-surface/90 p-1 backdrop-blur-lg shadow-lg", u.floating ? "fixed bottom-5 left-1/2 z-[90] -translate-x-1/2" : "", u.style))
		}), ({ e, t: n }, r) => {
			e !== r?.e && s(t, "aria-label", e), l(t, n, r?.t);
		}), t;
	})();
	return d(() => d(() => !!(u.floating && typeof document < "u"))() ? e(c, {
		get mount() {
			return document.body;
		},
		get children() {
			return S();
		}
	}) : S());
}
u(["click"]);
export { y as BottomNavbar };
