import { D as e, F as t, L as n, M as r, O as i, S as a, _ as o, b as s, c, d as l, f as u, k as d, l as f, m as p, o as m, s as h, u as g, y as _ } from "./web-eTrTSiU0.js";
import { t as v } from "./chevronDown-H8LGisbi.js";
import { t as y } from "./chevronLeft-BTlMIQg-.js";
import { t as b } from "./chevronRight-BnYo-Yv9.js";
import { t as x } from "./cn-BcNrc0lC.js";
import { t as S } from "./button-DAVRUlz5.js";
// src/components/_common/table/context.ts
var C = i(), w = () => {
	let e = t(C);
	if (!e) throw Error("Table components must be inside [Table]");
	return e;
}, T = /* @__PURE__ */ _("<svg><path d=\"m18 15-6-6-6 6\">"), E = (e) => {
	let t = n(e, "size", "color", "strokeWidth");
	var r = T();
	return o(r, [{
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
}, D = /* @__PURE__ */ _("<svg><path d=\"m7 15 5 5 5-5\"></path><path d=\"m7 9 5-5 5 5\">"), O = (e) => {
	let t = n(e, "size", "color", "strokeWidth");
	var r = D();
	return o(r, [{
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
}, k = /* @__PURE__ */ _("<table class=w-full>"), A = /* @__PURE__ */ _("<thead><tr><!><!>"), j = /* @__PURE__ */ _("<th class=\"p-3 text-start w-[50px]\"><input type=checkbox style=accent-color:var(--color-primary-600);width:15px;height:15px>"), M = /* @__PURE__ */ _("<th class=\"p-3 cursor-pointer select-none text-center\"><div class=\"flex items-center justify-start gap-3\"><span class=\"text-sm text-text-secondary font-normal\">"), N = /* @__PURE__ */ _("<span class=text-text-tertiary>"), P = /* @__PURE__ */ _("<tbody>"), F = /* @__PURE__ */ _("<tr><!><!>"), I = /* @__PURE__ */ _("<td data-row-click-ignore><input type=checkbox style=cursor:pointer;accent-color:var(--color-primary-600);width:15px;height:15px>"), L = /* @__PURE__ */ _("<td>"), R = /* @__PURE__ */ _("<tr><td><div class=\"p-4 bg-bg-surface-2\"><div class=\"text-sm text-text-secondary\">Email: </div><div class=\"text-sm text-text-secondary\">Extra info here..."), z = /* @__PURE__ */ _("<tfoot><tr><td class=p-0><div class=\"flex items-center justify-between border-t border-border-subtle p-3\"><div class=\"whitespace-nowrap text-sm text-text-secondary\">Page <!> of <!></div><div class=\"flex items-center gap-2\"><!><!><!>"), B = (t) => {
	let n = {
		...t.table,
		isSelectable: t.isSelectable ?? !1,
		isPagination: t?.isPagination ?? !1,
		onRowClick: t.onRowClick
	};
	return e(C, {
		value: n,
		get children() {
			var e = k();
			return f(e, () => t.children), e;
		}
	});
}, V = (t) => {
	let n = w(), i, [o, s] = r(null), [p, h] = r("asc");
	d(() => n.isIndeterminate(), (e) => {
		i && (i.indeterminate = e);
	});
	let _ = (e) => {
		let t = e.sortKey || e.key, r = o() === t && p() === "asc" ? "desc" : "asc";
		s(t), h(r);
		let i;
		i = e.sortFn ? [...n.store.data].sort((t, n) => {
			let i = e.sortFn(t, n);
			return r === "asc" ? i : -i;
		}) : [...n.store.data].sort((e, n) => {
			let i = e[t], a = n[t];
			return i < a ? r === "asc" ? -1 : 1 : i > a ? r === "asc" ? 1 : -1 : 0;
		}), n.setStore((e) => {
			e.data = i;
		});
	};
	var y = A(), b = y.firstChild, S = b.firstChild, C = S.nextSibling;
	return f(b, (() => {
		var e = g(() => !!n.isSelectable);
		return () => e() ? (() => {
			var e = j(), t = e.firstChild;
			return t.addEventListener("change", (e) => {
				e.currentTarget.checked ? n.selectAllRow() : n.clearAllRow();
			}), u(() => (e) => i = e, t), c(() => n.isAllSelected(), (e) => {
				t.checked = e;
			}), e;
		})() : void 0;
	})(), S), f(b, e(a, {
		get each() {
			return n.store.columns;
		},
		children: (t) => (() => {
			var n = M(), r = n.firstChild, i = r.firstChild;
			return n._$$click = () => t.isSortable ? _(t) : null, f(i, () => t.label), f(r, (() => {
				var n = g(() => !!t?.isSortable);
				return () => n() ? (() => {
					var n = N();
					return f(n, (() => {
						var n = g(() => o() === t.key);
						return () => n() ? g(() => p() === "asc")() ? e(E, { size: 16 }) : e(v, { size: 16 }) : e(O, { size: 16 });
					})()), n;
				})() : void 0;
			})(), null), n;
		})()
	}), C), c(() => l(x("bg-bg-surface-2 rounded-md", t?.style)), (e, t) => {
		m(y, e, t);
	}), y;
}, H = (e) => e instanceof HTMLElement && !!e.closest("input[type=\"checkbox\"], button, a, [role=\"menu\"], [role=\"menuitem\"], [data-row-click-ignore]"), U = (t) => {
	let n = w(), r = () => n.isPagination ? n.paginatedData() : n.store.data;
	var i = P();
	return f(i, e(a, {
		get each() {
			return r();
		},
		children: (t, i) => [(() => {
			var o = F(), u = o.firstChild, d = u.nextSibling;
			return o._$$click = (e) => {
				H(e.target) || n.onRowClick?.(t);
			}, f(o, (() => {
				var e = g(() => !!n.isSelectable);
				return () => e() ? (() => {
					var e = I(), a = e.firstChild;
					return a.addEventListener("change", (e) => {
						e.stopPropagation(), n.toggleRow(t.id);
					}), a._$$click = (e) => e.stopPropagation(), c(() => ({
						e: ["px-3 py-3 text-sm", { "border-b border-border-subtle": i() < r().length - 1 }],
						t: n.store.selectedRows[t.id],
						a: s()
					}), ({ e: t, t: n, a: r }, i) => {
						m(e, t, i?.e), n === i?.t && r || (a.checked = n);
					}), e;
				})() : void 0;
			})(), u), f(o, e(a, {
				get each() {
					return n.store.columns;
				},
				children: (e) => (() => {
					var n = L();
					return f(n, (() => {
						var n = g(() => !!e.render);
						return () => n() ? e.render(t) : t[e.key];
					})()), c(() => ["px-3 py-3 text-left text-sm text-text-primary", { "border-b border-border-subtle": i() < r().length - 1 }], (e, t) => {
						m(n, e, t);
					}), n;
				})()
			}), d), c(() => l(n.store.selectedRows[t.id] ? "" : "cursor-pointer"), (e, t) => {
				m(o, e, t);
			}), o;
		})(), g(() => g(() => !!n.store.expandedRows[t.id])() ? (() => {
			var e = R(), r = e.firstChild, i = r.firstChild.firstChild;
			return f(i, () => t.email, null), c(() => Math.max(1, n.store.columns.length + +!!n.isSelectable), (e) => {
				p(r, "colspan", e);
			}), e;
		})() : void 0)]
	})), i;
}, W = (t) => {
	let n = w(), r = () => Math.max(1, n.store.columns.length + +!!n.isSelectable);
	return g(() => g(() => !!n.isPagination)() ? (() => {
		var t = z(), i = t.firstChild.firstChild, o = i.firstChild.firstChild, s = o.firstChild.nextSibling, l = s.nextSibling.nextSibling, u = o.nextSibling, d = u.firstChild, m = d.nextSibling, h = m.nextSibling;
		return f(o, () => n.store.currentPage, s), f(o, () => n.totalPages(), l), f(u, e(S, {
			variant: "unstyled",
			size: "none",
			get class() {
				return x("inline-flex items-center justify-center p-1", n.store.currentPage <= 1 ? "text-text-disabled cursor-not-allowed" : "text-text-primary cursor-pointer");
			},
			get disabled() {
				return n.store.currentPage <= 1;
			},
			onClick: () => n.setPage(n.store.currentPage - 1),
			get children() {
				return e(y, { size: 18 });
			}
		}), d), f(u, e(a, {
			get each() {
				return Array.from({ length: n.totalPages() });
			},
			children: (t, r) => e(S, {
				variant: "unstyled",
				size: "none",
				get class() {
					return x("px-[9px] py-[4px] rounded text-sm cursor-pointer transition-colors", n.store.currentPage === r() + 1 ? "bg-bg-surface-3 font-medium text-text-primary" : "text-text-secondary hover:bg-bg-surface-2");
				},
				onClick: () => n.setPage(r() + 1),
				get children() {
					return r() + 1;
				}
			})
		}), m), f(u, e(S, {
			variant: "unstyled",
			size: "none",
			get class() {
				return x("inline-flex items-center justify-center p-1", n.store.currentPage >= n.totalPages() ? "text-text-disabled cursor-not-allowed" : "text-text-primary cursor-pointer");
			},
			get disabled() {
				return n.store.currentPage >= n.totalPages();
			},
			onClick: () => n.setPage(n.store.currentPage + 1),
			get children() {
				return e(b, { size: 18 });
			}
		}), h), c(() => r(), (e) => {
			p(i, "colspan", e);
		}), t;
	})() : void 0);
};
h(["click"]);
export { B as Table, U as TableBody, V as TableHeader, W as TablePagination, w as useTable };
