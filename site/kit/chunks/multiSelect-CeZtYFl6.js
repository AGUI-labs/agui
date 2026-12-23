import { A as e, D as t, M as n, S as r, T as i, b as a, c as o, d as s, f as c, k as l, l as u, m as d, n as ee, o as f, s as p, u as m, y as h } from "./web-eTrTSiU0.js";
import { t as g } from "./createFloatingPopper-D6Gph84w.js";
import { t as te } from "./createOutsideClick-DZOsfv1f.js";
import { t as _ } from "./cn-BcNrc0lC.js";
import { c as ne } from "./motion-hyq8DZYY.js";
import { t as v } from "./chevronDown-H8LGisbi.js";
// src/components/_common/multiSelect/index.tsx
var y = /* @__PURE__ */ h("<div><div role=combobox aria-haspopup=listbox tabindex=0><div class=\"flex min-w-0 flex-1 flex-wrap items-center gap-1.5\"></div><div class=\"flex shrink-0 items-center gap-1\"><!><!>"), b = /* @__PURE__ */ h("<span class=\"rounded border border-border bg-bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-text-secondary\">+"), x = /* @__PURE__ */ h("<span class=\"px-0.5 text-text-tertiary\">"), re = /* @__PURE__ */ h("<span class=\"inline-flex items-center gap-1 rounded border border-primary-subtle-border bg-primary-subtle-bg px-2 py-0.5 text-[11px] font-medium text-primary-600 dark:text-primary-300\"><span class=\"max-w-[140px] truncate\"></span><button type=button class=\"inline-flex h-3.5 w-3.5 items-center justify-center rounded-sm opacity-75 hover:opacity-100 cursor-pointer\">×"), ie = /* @__PURE__ */ h("<span class=\"truncate px-0.5 font-medium text-text-primary\">"), ae = /* @__PURE__ */ h("<button type=button aria-label=\"Clear selection\"title=\"Clear all\"class=\"inline-flex h-5 w-5 items-center justify-center rounded text-text-tertiary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">×"), oe = /* @__PURE__ */ h("<div role=listbox class=\"max-h-64 overflow-y-auto rounded-lg border border-border-strong bg-bg-surface p-1.5 text-xs text-text-primary shadow-sm\"><!><!>"), se = /* @__PURE__ */ h("<div class=\"sticky top-0 z-10 -mx-1.5 -mt-1.5 mb-1.5 border-b border-border-subtle bg-bg-surface p-1.5\"><input type=text aria-label=\"Filter options\"class=\"w-full rounded-md border border-border bg-bg-surface-2 px-2.5 py-1.5 text-xs text-text-primary placeholder:text-text-tertiary outline-none focus:border-primary-500\">"), ce = /* @__PURE__ */ h("<button type=button class=\"mt-1 flex w-full items-center gap-1.5 rounded-md border border-dashed border-primary-subtle-border bg-primary-subtle-bg/60 px-2.5 py-1.5 text-left text-xs font-medium text-primary-600 dark:text-primary-300 hover:bg-primary-subtle-bg cursor-pointer\"><span>Create \"<!>\""), le = /* @__PURE__ */ h("<p class=\"px-3 py-3 text-center text-xs text-text-tertiary\">No matching options."), ue = /* @__PURE__ */ h("<button type=button role=option><div class=\"min-w-0 flex-1\"><div class=truncate>"), de = /* @__PURE__ */ h("<div class=\"px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary\">"), fe = /* @__PURE__ */ h("<div class=\"truncate text-[11px] text-text-tertiary\">"), pe = /* @__PURE__ */ h("<svg width=13 height=13 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2.4 stroke-linecap=round stroke-linejoin=round class=shrink-0 aria-hidden=true><polyline points=\"20 6 9 17 4 12\">");
function S(p) {
	let h = () => p.mode ?? "multiple", S = () => h() === "multiple", C = () => p.searchable ?? !0, w = () => p.clearable ?? !0, T = () => !!p.creatable, E = () => p.maxVisibleTags ?? 4, [D, me] = n(p.defaultValue ?? []), [he, ge] = n([]), [O, k] = n(""), [A, j] = n(!1), [M, N] = n(0), [P, F] = n(), [I, L] = n(), R, z = e(() => {
		let e = p.value === void 0 ? D() : p.value;
		return h() === "single" && e.length > 1 ? [e[0]] : e;
	}), B = e(() => {
		let e = [...p.options];
		for (let t of he()) e.some((e) => e.value === t.value) || e.push(t);
		return e;
	}), V = e(() => {
		let e = new Map(B().map((e) => [e.value, e]));
		return z().map((t) => e.get(t) ?? {
			value: t,
			label: t
		});
	}), H = e(() => {
		let e = O().trim().toLowerCase();
		return e ? B().filter((t) => t.label.toLowerCase().includes(e) || t.value.toLowerCase().includes(e) || t.group && t.group.toLowerCase().includes(e)) : B();
	}), U = e(() => {
		if (!T()) return !1;
		let e = O().trim();
		return e ? !B().some((t) => t.value.toLowerCase() === e.toLowerCase() || t.label.toLowerCase() === e.toLowerCase()) : !1;
	}), W = (e) => {
		p.value === void 0 && me(e), p.onChange?.(e);
	}, G = (e) => {
		if (e.disabled || p.disabled) return;
		let t = z();
		if (!S()) {
			let n = t[0] === e.value ? [] : [e.value];
			W(n), k(""), j(!1);
			return;
		}
		let n = t.includes(e.value) ? t.filter((t) => t !== e.value) : [...t, e.value];
		W(n), k(""), R?.focus();
	}, K = () => {
		let e = O().trim();
		if (!e) return;
		let t = {
			value: e,
			label: e,
			group: "Custom"
		};
		ge((e) => [...e, t]), G(t);
	}, q = (e) => {
		p.disabled || W(z().filter((t) => t !== e));
	}, _e = (e) => {
		e.stopPropagation(), p.disabled || (W([]), k(""));
	};
	l(() => [
		A(),
		P(),
		I()
	], ([e, t, n]) => {
		if (e && t && n) return n.style.minWidth = `${Math.max(240, t.getBoundingClientRect().width)}px`, g(() => t, () => n, "bottom-start", 6);
	}), l(() => A(), (e) => {
		if (!e) {
			L(void 0);
			return;
		}
		N(0), C() && requestAnimationFrame(() => R?.focus());
		let t = (e) => {
			e.key === "Escape" && j(!1);
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), te(A, P, I, () => j(!1));
	let ve = (e) => {
		let t = H();
		if (e.key === "ArrowDown") e.preventDefault(), A() || j(!0), t.length > 0 && N((e) => (e + 1) % t.length);
		else if (e.key === "ArrowUp") e.preventDefault(), t.length > 0 && N((e) => (e - 1 + t.length) % t.length);
		else if (e.key === "Enter") {
			if (e.preventDefault(), U()) {
				K();
				return;
			}
			let n = t[M()];
			n && G(n);
		} else if (e.key === "Backspace" && !O() && S() && z().length > 0) {
			let e = z()[z().length - 1];
			q(e);
		}
	}, ye = e(() => V().slice(0, E())), J = e(() => Math.max(0, V().length - E()));
	var Y = y(), X = Y.firstChild, Z = X.firstChild, Q = Z.nextSibling, $ = Q.firstChild, be = $.nextSibling;
	return X._$$keydown = (e) => {
		p.disabled || (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") && (e.preventDefault(), A() || j(!0));
	}, X._$$click = () => {
		p.disabled || j((e) => !e);
	}, c(() => (e) => F(e), X), u(Z, (() => {
		var e = m(() => !!S());
		return () => e() ? [
			t(r, {
				get each() {
					return ye();
				},
				children: (e) => (() => {
					var t = re(), n = t.firstChild, r = n.nextSibling, i = ne();
					return (typeof i == "function" || Array.isArray(i)) && c(() => i, t), u(n, () => e.label), r._$$click = (t) => {
						t.stopPropagation(), q(e.value);
					}, o(() => `Remove ${e.label}`, (e) => {
						d(r, "aria-label", e);
					}), t;
				})()
			}),
			t(i, {
				get when() {
					return J() > 0;
				},
				get children() {
					var e = b();
					return u(e, J, null), e;
				}
			}),
			t(i, {
				get when() {
					return V().length === 0;
				},
				get children() {
					var e = x();
					return u(e, () => p.placeholder ?? "Select options..."), e;
				}
			})
		] : t(i, {
			get when() {
				return V()[0];
			},
			get fallback() {
				var e = x();
				return u(e, () => p.placeholder ?? "Select an option..."), e;
			},
			children: (e) => (() => {
				var t = ie();
				return u(t, () => e().label), t;
			})()
		});
	})()), u(Q, (() => {
		var e = m(() => !!(w() && z().length > 0));
		return () => e() ? (() => {
			var e = ae();
			return e._$$click = _e, e;
		})() : void 0;
	})(), $), u(Q, t(v, {
		size: 13,
		get class() {
			return _("text-text-tertiary transition-transform duration-[160ms]", A() && "rotate-180");
		}
	}), be), u(Y, (() => {
		var e = m(() => !!(A() && typeof document < "u"));
		return () => e() ? t(ee, {
			get mount() {
				return document.body;
			},
			get children() {
				var e = oe(), n = e.firstChild, l = n.nextSibling;
				return c(() => (e) => L(e), e), u(e, (() => {
					var e = m(() => !!C());
					return () => e() ? (() => {
						var e = se(), t = e.firstChild;
						return t._$$keydown = ve, t._$$input = (e) => {
							k(e.currentTarget.value), N(0);
						}, c(() => (e) => R = e, t), o(() => ({
							e: O(),
							t: p.searchPlaceholder ?? "Search options...",
							a: a()
						}), ({ e, t: n, a: r }, i) => {
							e === i?.e && r || (t.value = e ?? ""), n !== i?.t && d(t, "placeholder", n);
						}), e;
					})() : void 0;
				})(), n), u(e, (() => {
					var e = m(() => !!(H().length > 0 || U()));
					return () => e() ? [t(r, {
						get each() {
							return H();
						},
						children: (e, t) => {
							let n = () => z().includes(e.value), r = () => M() === t(), i = () => !!e.group && (t() === 0 || H()[t() - 1]?.group !== e.group);
							return [m(() => m(() => !!i())() ? (() => {
								var t = de();
								return u(t, () => e.group), t;
							})() : void 0), (() => {
								var i = ue(), a = i.firstChild, c = a.firstChild;
								return i._$$click = () => G(e), i.addEventListener("mouseenter", () => N(t())), u(c, () => e.label), u(a, (() => {
									var t = m(() => !!e.description);
									return () => t() ? (() => {
										var t = fe();
										return u(t, () => e.description), t;
									})() : void 0;
								})(), null), u(i, (() => {
									var e = m(() => !!n());
									return () => e() ? pe() : void 0;
								})(), null), o(() => ({
									e: e.disabled,
									t: n() ? "true" : "false",
									a: s(_("flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors duration-[120ms]", e.disabled ? "cursor-not-allowed opacity-45" : n() ? "bg-primary-subtle-bg text-primary-600 dark:text-primary-300 font-medium cursor-pointer" : r() ? "bg-bg-surface-2 text-text-primary cursor-pointer" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer"))
								}), ({ e, t, a: n }, r) => {
									e !== r?.e && d(i, "disabled", e), t !== r?.t && d(i, "aria-selected", t), f(i, n, r?.a);
								}), i;
							})()];
						}
					}), t(i, {
						get when() {
							return U();
						},
						get children() {
							var e = ce(), t = e.firstChild, n = t.firstChild.nextSibling;
							return e._$$click = K, u(t, () => O().trim(), n), e;
						}
					})] : le();
				})(), l), o(() => S() ? "true" : "false", (t) => {
					d(e, "aria-multiselectable", t);
				}), e;
			}
		}) : void 0;
	})(), null), o(() => ({
		e: s(_("relative w-full", p.class)),
		t: A() ? "true" : "false",
		a: s(_("flex min-h-[38px] w-full flex-wrap items-center justify-between gap-1.5 rounded-md border bg-bg-surface px-2.5 py-1.5 text-xs transition-colors", p.disabled ? "cursor-not-allowed border-border-subtle opacity-55" : A() ? "cursor-pointer border-primary-500" : "cursor-pointer border-border hover:border-border-strong"))
	}), ({ e, t, a: n }, r) => {
		f(Y, e, r?.e), t !== r?.t && d(X, "aria-expanded", t), f(X, n, r?.a);
	}), Y;
}
p([
	"click",
	"keydown",
	"input"
]);
export { S as MultiSelect };
