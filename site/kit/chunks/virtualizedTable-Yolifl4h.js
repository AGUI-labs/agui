import { A as e, B as t, D as n, M as r, S as i, b as a, c as o, d as s, f as c, g as l, k as u, l as d, m as f, o as p, s as m, u as h, y as g } from "./web-eTrTSiU0.js";
import { t as _ } from "./cn-BcNrc0lC.js";
// src/components/_common/virtualizedTable/index.tsx
var v = /* @__PURE__ */ g("<div><div class=\"relative w-full overflow-auto\"><div role=row class=\"sticky top-0 z-20 grid min-w-full border-b border-border bg-bg-surface-2 text-[11px] font-semibold uppercase tracking-wider text-text-tertiary\"><!><!>"), y = /* @__PURE__ */ g("<div class=\"flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-bg-surface px-3 py-2\"><!><!>"), b = /* @__PURE__ */ g("<input type=search class=\"w-full max-w-[240px] rounded-md border border-border bg-bg-surface-2 px-2.5 py-1 text-xs text-text-primary placeholder:text-text-tertiary outline-none focus:border-primary-500\">"), x = /* @__PURE__ */ g("<span>"), S = /* @__PURE__ */ g("<span class=\"font-mono text-[11px] tabular-nums text-text-tertiary\"> DOM rows · <!> total<!>"), ee = /* @__PURE__ */ g("<div class=\"flex items-center justify-center px-2 py-2.5\"><span class=sr-only>Select"), te = /* @__PURE__ */ g("<div><span class=truncate>"), ne = /* @__PURE__ */ g("<span class=\"font-mono text-[10px] text-primary-700 dark:text-primary-400\">"), re = /* @__PURE__ */ g("<div class=\"relative min-w-full\"><div class=\"absolute inset-x-0 top-0\">"), C = /* @__PURE__ */ g("<div class=\"flex h-40 items-center justify-center text-xs text-text-tertiary\">"), w = /* @__PURE__ */ g("<div role=row><!><!>"), T = /* @__PURE__ */ g("<div class=\"flex items-center justify-center px-2\"><input type=checkbox class=\"h-3.5 w-3.5 accent-primary-500 cursor-pointer\">"), E = /* @__PURE__ */ g("<div>");
function D(m) {
	let [g, D] = r(0), [O, k] = r(m.height ?? 380), [A, j] = r(""), [M, N] = r(null), [P, F] = r("asc"), [I, ie] = r([]), L, R = () => m.rowHeight ?? 42, z = () => m.overscan ?? 6, B = () => m.height ?? 380, V = e(() => new Set(m.selectedKeys ?? I())), H = (e, t) => {
		if (m.getRowKey) return m.getRowKey(e, t);
		let n = e.id;
		return typeof n == "string" || typeof n == "number" ? n : t;
	}, U = e(() => {
		let e = A().trim().toLowerCase(), t = m.data;
		e && (t = t.filter((t) => Object.values(t).some((t) => String(t ?? "").toLowerCase().includes(e))));
		let n = M();
		if (n) {
			let e = m.columns.find((e) => e.key === n), r = P() === "asc" ? 1 : -1;
			t = [...t].sort((t, i) => {
				let a = e?.sortValue ? e.sortValue(t) : t[n], o = e?.sortValue ? e.sortValue(i) : i[n];
				return typeof a == "number" && typeof o == "number" ? (a - o) * r : String(a ?? "").localeCompare(String(o ?? "")) * r;
			});
		}
		return t;
	});
	u(() => [
		A(),
		M(),
		P()
	], () => {
		L && (L.scrollTop = 0), D(0);
	}), t(() => {
		if (!L || typeof ResizeObserver > "u") return;
		k(L.clientHeight || B());
		let e = new ResizeObserver(() => {
			L && L.clientHeight > 0 && k(L.clientHeight);
		});
		return e.observe(L), () => e.disconnect();
	});
	let W = () => U().length, G = () => W() * R(), K = e(() => {
		let e = W();
		if (e === 0) return {
			start: 0,
			end: 0
		};
		let t = R(), n = Math.ceil((O() || B()) / t), r = Math.floor(g() / t) - z(), i = Math.max(0, r);
		return {
			start: i,
			end: Math.min(e, i + n + z() * 2)
		};
	}), q = e(() => {
		let { start: e, end: t } = K();
		return U().slice(e, t).map((t, n) => ({
			row: t,
			index: e + n
		}));
	}), J = e(() => {
		let e = m.columns.map((e) => e.width ?? "minmax(120px, 1fr)");
		return m.selectable ? `40px ${e.join(" ")}` : e.join(" ");
	}), ae = (e) => {
		e.sortable && (M() === e.key ? P() === "asc" ? F("desc") : N(null) : (N(e.key), F("asc")));
	}, oe = (e) => {
		m.selectedKeys === void 0 && ie(e), m.onSelectionChange?.(e);
	}, se = (e) => {
		let t = new Set(m.selectedKeys ?? I());
		t.has(e) ? t.delete(e) : t.add(e), oe(Array.from(t));
	};
	var Y = v(), X = Y.firstChild, Z = X.firstChild, Q = Z.firstChild, ce = Q.nextSibling;
	d(Y, (() => {
		var e = h(() => !!(m.searchable || m.showStats));
		return () => e() ? (() => {
			var e = y(), t = e.firstChild, n = t.nextSibling;
			return d(e, (() => {
				var e = h(() => !!m.searchable);
				return () => e() ? (() => {
					var e = b();
					return e._$$input = (e) => j(e.currentTarget.value), o(() => ({
						e: A(),
						t: m.searchPlaceholder ?? "Filter rows...",
						a: a()
					}), ({ e: t, t: n, a: r }, i) => {
						t === i?.e && r || (e.value = t ?? ""), n !== i?.t && f(e, "placeholder", n);
					}), e;
				})() : x();
			})(), t), d(e, (() => {
				var e = h(() => !!m.showStats);
				return () => e() ? (() => {
					var e = S(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling.nextSibling;
					return d(e, () => q().length, t), d(e, () => W().toLocaleString(), n), d(e, (() => {
						var e = h(() => !!(m.selectable && V().size > 0));
						return () => e() ? h(() => ` · ${V().size} selected`) : void 0;
					})(), r), e;
				})() : void 0;
			})(), n), e;
		})() : void 0;
	})(), X), X.addEventListener("scroll", (e) => D(e.currentTarget.scrollTop));
	var $ = L;
	return typeof $ == "function" || Array.isArray($) ? c(() => $, X) : L = X, d(Z, (() => {
		var e = h(() => !!m.selectable);
		return () => e() ? ee() : void 0;
	})(), Q), d(Z, n(i, {
		get each() {
			return m.columns;
		},
		children: (e) => (() => {
			var t = te(), n = t.firstChild;
			return t._$$click = () => ae(e), d(n, () => e.header), d(t, (() => {
				var t = h(() => !!e.sortable);
				return () => t() ? (() => {
					var t = ne();
					return d(t, (() => {
						var t = h(() => M() === e.key);
						return () => t() ? P() === "asc" ? "↑" : "↓" : "↕";
					})()), t;
				})() : void 0;
			})(), null), o(() => s(_("flex items-center gap-1 px-3 py-2.5 select-none", e.align === "right" ? "justify-end text-right" : e.align === "center" ? "justify-center text-center" : "justify-start text-left", e.sortable ? "cursor-pointer hover:text-text-primary" : "")), (e, n) => {
				p(t, e, n);
			}), t;
		})()
	}), ce), d(X, (() => {
		var e = h(() => W() > 0);
		return () => e() ? (() => {
			var e = re(), t = e.firstChild;
			return d(t, n(i, {
				get each() {
					return q();
				},
				children: (e) => {
					let t = H(e.row, e.index), r = () => V().has(t);
					var c = w(), u = c.firstChild, g = u.nextSibling;
					return c._$$click = () => m.onRowClick?.(e.row, e.index), d(c, (() => {
						var n = h(() => !!m.selectable);
						return () => n() ? (() => {
							var n = T(), i = n.firstChild;
							return n._$$click = (e) => e.stopPropagation(), i.addEventListener("change", () => se(t)), o(() => ({
								e: r(),
								t: `Select row ${e.index + 1}`,
								a: a()
							}), ({ e, t, a: n }, r) => {
								e === r?.e && n || (i.checked = e), t !== r?.t && f(i, "aria-label", t);
							}), n;
						})() : void 0;
					})(), u), d(c, n(i, {
						get each() {
							return m.columns;
						},
						children: (t) => (() => {
							var n = E();
							return d(n, () => t.cell(e.row, e.index)), o(() => s(_("truncate px-3", t.align === "right" ? "text-right" : t.align === "center" ? "text-center" : "text-left")), (e, t) => {
								p(n, e, t);
							}), n;
						})()
					}), g), o(() => ({
						e: e.index,
						t: `${R()}px`,
						a: J(),
						o: s(_("grid min-w-full items-center border-b border-border-subtle text-xs transition-colors", r() ? "bg-primary-subtle-bg/60 text-text-primary" : "hover:bg-bg-surface-2/60 text-text-secondary", m.onRowClick ? "cursor-pointer" : ""))
					}), ({ e, t, a: n, o: r }, i) => {
						e !== i?.e && f(c, "data-row-index", e), t !== i?.t && l(c, "height", t), n !== i?.a && l(c, "grid-template-columns", n), p(c, r, i?.o);
					}), c;
				}
			})), o(() => ({
				e: `${G()}px`,
				t: `translateY(${K().start * R()}px)`
			}), ({ e: n, t: r }, i) => {
				n !== i?.e && l(e, "height", n), r !== i?.t && l(t, "transform", r);
			}), e;
		})() : (() => {
			var e = C();
			return d(e, () => m.emptyMessage ?? "No matching rows."), e;
		})();
	})(), null), o(() => ({
		e: s(_("flex w-full flex-col overflow-hidden rounded-lg border border-border bg-bg-surface text-text-primary", m.class)),
		t: `${B()}px`,
		a: J()
	}), ({ e, t, a: n }, r) => {
		p(Y, e, r?.e), t !== r?.t && l(X, "height", t), n !== r?.a && l(Z, "grid-template-columns", n);
	}), Y;
}
m(["input", "click"]);
export { D as VirtualizedTable, D as default };
