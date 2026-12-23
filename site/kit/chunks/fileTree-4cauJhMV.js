import { A as e, B as t, D as n, M as r, S as i, T as a, c as o, d as s, f as c, g as l, k as u, l as d, m as f, o as p, s as m, u as h, y as g } from "./web-eTrTSiU0.js";
import { t as _ } from "./animate-DhwwFxwE.js";
import { t as v } from "./cn-BcNrc0lC.js";
import { o as y } from "./motion-hyq8DZYY.js";
// src/components/_common/fileTree/index.tsx
var b = /* @__PURE__ */ g("<svg width=14 height=14 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round class=\"shrink-0 text-primary-400\"aria-hidden=true><path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\">"), x = /* @__PURE__ */ g("<svg width=14 height=14 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round class=\"shrink-0 text-primary-500\"aria-hidden=true><path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\">"), S = /* @__PURE__ */ g("<svg width=14 height=14 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z\"></path><polyline points=\"14 2 14 8 20 8\">"), C = /* @__PURE__ */ g("<div role=treeitem><button type=button><!><span class=\"min-w-0 flex-1 truncate\"></span><!>"), w = /* @__PURE__ */ g("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"m9 18 6-6-6-6\">"), T = /* @__PURE__ */ g("<span class=\"w-3.5 shrink-0\"aria-hidden=true>"), E = /* @__PURE__ */ g("<span class=\"rounded bg-bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-text-tertiary\">"), D = /* @__PURE__ */ g("<div role=group class=\"relative overflow-hidden\"><div class=\"space-y-0.5 pt-0.5\">"), O = /* @__PURE__ */ g("<span aria-hidden=true class=\"pointer-events-none absolute top-0 bottom-1 w-px bg-border-subtle\">"), k = /* @__PURE__ */ g("<div role=tree aria-label=\"File tree\"><div class=space-y-0.5>"), A = [
	.23,
	1,
	.32,
	1
], j = [
	.32,
	.72,
	0,
	1
];
function M() {
	return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function N(e) {
	return h(() => h(() => !!e.open)() ? b() : x());
}
function P(e) {
	let t = () => {
		let t = e.name.toLowerCase();
		return t.endsWith(".tsx") || t.endsWith(".ts") ? "text-info-500" : t.endsWith(".css") ? "text-primary-400" : t.endsWith(".json") ? "text-warning-500" : t.endsWith(".md") ? "text-success-500" : "text-text-tertiary";
	};
	var n = S();
	return o(() => s(v("shrink-0", t())), (e, t) => {
		p(n, e, t);
	}), n;
}
function F(e) {
	let m, g, b = () => e.node.type === "folder", x = () => b() && e.expandedSet().has(e.node.id), S = () => e.selectedId() === e.node.id, [k, I] = r(!1), L = !1;
	t(() => {
		if (m) return y(m);
	}), u(() => x(), (e) => {
		if (e) {
			L = !0, I(!1);
			return;
		}
		if (!L) return;
		I(!0);
		let t = M() ? 80 : 210, n = setTimeout(() => {
			L = !1, I(!1);
		}, t);
		return () => clearTimeout(n);
	});
	let R;
	u(() => [x() || k(), x()], ([e, t]) => {
		if (!e || !g) {
			!e && R === void 0 && (R = t);
			return;
		}
		if (R === void 0) {
			R = t, g.style.height = t ? "auto" : "0px", g.style.opacity = t ? "1" : "0";
			return;
		}
		if (R === t) return;
		R = t;
		let n = g;
		if (M()) {
			n.style.height = t ? "auto" : "0px";
			let e = _(n, { opacity: t ? [0, 1] : [1, 0] }, {
				duration: .08,
				ease: A
			});
			return () => e.stop();
		}
		if (t) {
			n.style.height = "auto";
			let e = n.scrollHeight;
			n.style.height = "0px";
			let t = _(n, {
				height: [0, e],
				opacity: [0, 1],
				y: [-4, 0]
			}, {
				duration: .24,
				ease: A
			});
			return t.finished.then(() => {
				n && x() && (n.style.height = "auto");
			}), () => t.stop();
		}
		let r = n.scrollHeight || n.getBoundingClientRect().height, i = _(n, {
			height: [r, 0],
			opacity: [1, 0],
			y: [0, -4]
		}, {
			duration: .2,
			ease: j
		});
		return () => i.stop();
	});
	let z = () => {
		b() && e.onToggleExpand(e.node.id), e.onSelect(e.node);
	}, B = (t) => {
		b() && (t.key === "ArrowRight" && !x() ? (t.preventDefault(), e.onToggleExpand(e.node.id, !0)) : t.key === "ArrowLeft" && x() && (t.preventDefault(), e.onToggleExpand(e.node.id, !1)));
	};
	var V = C(), H = V.firstChild, U = H.firstChild, W = U.nextSibling, G = W.nextSibling;
	H._$$keydown = B, H._$$click = z;
	var K = m;
	return typeof K == "function" || Array.isArray(K) ? c(() => K, H) : m = H, d(H, (() => {
		var e = h(() => !!b());
		return () => e() ? (() => {
			var e = w();
			return o(() => s(v("w-3.5 shrink-0 text-text-tertiary transition-transform duration-[180ms] ease-[var(--ease-out)]", x() ? "rotate-90 text-text-primary" : "rotate-0")), (t, n) => {
				p(e, t, n);
			}), e;
		})() : T();
	})(), U), d(H, n(a, {
		get when() {
			return e.node.icon;
		},
		get fallback() {
			return h(() => !!b())() ? n(N, { get open() {
				return x();
			} }) : n(P, { get name() {
				return e.node.name;
			} });
		},
		get children() {
			return e.node.icon;
		}
	}), W), d(W, () => e.node.name), d(H, (() => {
		var t = h(() => !!e.node.badge);
		return () => t() ? (() => {
			var t = E();
			return d(t, () => e.node.badge), t;
		})() : void 0;
	})(), G), d(V, (() => {
		var t = h(() => !!(b() && (x() || k()) && (e.node.children?.length ?? 0) > 0));
		return () => t() ? (() => {
			var t = D(), r = t.firstChild, a = g;
			return typeof a == "function" || Array.isArray(a) ? c(() => a, t) : g = t, d(t, (() => {
				var t = h(() => !!e.showIndentGuides());
				return () => t() ? (() => {
					var t = O();
					return o(() => `${e.depth * 14 + 14}px`, (e) => {
						l(t, "left", e);
					}), t;
				})() : void 0;
			})(), r), d(r, n(i, {
				get each() {
					return e.node.children;
				},
				children: (t) => n(F, {
					node: t,
					get depth() {
						return e.depth + 1;
					},
					get expandedSet() {
						return e.expandedSet;
					},
					get selectedId() {
						return e.selectedId;
					},
					get showIndentGuides() {
						return e.showIndentGuides;
					},
					get onToggleExpand() {
						return e.onToggleExpand;
					},
					get onSelect() {
						return e.onSelect;
					}
				})
			})), t;
		})() : void 0;
	})(), null), o(() => ({
		e: b() ? x() ? "true" : "false" : void 0,
		t: S() ? "true" : "false",
		a: `${e.depth * 14 + 8}px`,
		o: s(v("group flex w-full items-center gap-1.5 rounded-md py-1.5 pr-2 text-left text-xs transition-[background-color,color] duration-[140ms] ease-[var(--ease-out)] cursor-pointer select-none", S() ? "bg-primary-subtle-bg font-medium text-primary-600 dark:text-primary-300" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary"))
	}), ({ e, t, a: n, o: r }, i) => {
		e !== i?.e && f(V, "aria-expanded", e), t !== i?.t && f(V, "aria-selected", t), n !== i?.a && l(H, "padding-left", n), p(H, r, i?.o);
	}), V;
}
function I(t) {
	let [a, c] = r(t.defaultExpandedIds ?? []), [l, u] = r(t.defaultSelectedId), f = () => t.expandedIds === void 0 ? a() : t.expandedIds, m = e(() => new Set(f())), h = () => t.selectedId === void 0 ? l() : t.selectedId, g = (e, n) => {
		let r = f(), i = r.includes(e), a = n === void 0 ? !i : n;
		if (a === i) return;
		let o = a ? [...r, e] : r.filter((t) => t !== e);
		t.expandedIds === void 0 && c(o), t.onExpandedChange?.(o);
	}, _ = (e) => {
		t.selectedId === void 0 && u(e.id), t.onSelect?.(e);
	};
	var y = k(), b = y.firstChild;
	return d(b, n(i, {
		get each() {
			return t.nodes;
		},
		children: (e) => n(F, {
			node: e,
			depth: 0,
			expandedSet: m,
			selectedId: h,
			showIndentGuides: () => t.showIndentGuides ?? !0,
			onToggleExpand: g,
			onSelect: _
		})
	})), o(() => s(v("w-full rounded-lg border border-border bg-bg-surface p-2 text-text-primary", t.class, t.style)), (e, t) => {
		p(y, e, t);
	}), y;
}
m(["click", "keydown"]);
export { I as FileTree, I as default };
