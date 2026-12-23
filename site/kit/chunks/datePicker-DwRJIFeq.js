import { A as e, D as t, M as n, S as r, T as i, c as a, d as o, f as s, k as c, l, m as u, n as ee, o as d, s as f, u as p, y as m } from "./web-eTrTSiU0.js";
import { t as te } from "./createFloatingPopper-D6Gph84w.js";
import { t as ne } from "./createOutsideClick-DZOsfv1f.js";
import { t as h } from "./cn-BcNrc0lC.js";
import { t as g } from "./chevronDown-H8LGisbi.js";
import { t as _ } from "./chevronLeft-BTlMIQg-.js";
import { t as v } from "./chevronRight-BnYo-Yv9.js";
import { TimePicker as re, formatTimeValue as ie } from "./timePicker-CyoskBG-.js";
// src/components/_common/datePicker/utils.ts
function y(e) {
	return new Date(e.getFullYear(), e.getMonth(), e.getDate());
}
function b(e, t) {
	return e.getFullYear() === t.getFullYear() && e.getMonth() === t.getMonth() && e.getDate() === t.getDate();
}
function x(e, t) {
	return y(e).getTime() < y(t).getTime();
}
function S(e, t) {
	return y(e).getTime() > y(t).getTime();
}
function ae(e) {
	let t = e.getFullYear(), n = e.getMonth(), r = new Date(t, n, 1).getDay(), i = new Date(t, n + 1, 0).getDate(), a = [];
	for (let e = 0; e < r; e++) a.push(null);
	for (let e = 1; e <= i; e++) a.push(new Date(t, n, e));
	for (; a.length % 7 != 0;) a.push(null);
	return a;
}
// src/components/_common/datePicker/index.tsx
var oe = /* @__PURE__ */ m("<div class=\"flex flex-col gap-3 text-xs text-text-primary sm:flex-row sm:items-stretch\"><div class=w-[264px]></div><!>"), se = /* @__PURE__ */ m("<div class=\"flex flex-row flex-wrap gap-1 border-b border-border-subtle pb-2 sm:w-32 sm:shrink-0 sm:flex-col sm:border-b-0 sm:border-r sm:pb-0 sm:pr-3\"><span class=\"hidden px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary sm:block\">Quick Select"), ce = /* @__PURE__ */ m("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">Last 7 days"), le = /* @__PURE__ */ m("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">Last 30 days"), ue = /* @__PURE__ */ m("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">This month"), C = /* @__PURE__ */ m("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">Today"), de = /* @__PURE__ */ m("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">Tomorrow"), fe = /* @__PURE__ */ m("<button type=button class=\"rounded px-2 py-1 text-left text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">In 7 days"), pe = /* @__PURE__ */ m("<div class=\"mb-2.5 flex items-center justify-between\"><button type=button aria-label=\"Previous year\"class=\"inline-flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\"></button><span class=\"font-mono text-xs font-semibold text-text-primary\"></span><button type=button aria-label=\"Next year\"class=\"inline-flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">"), me = /* @__PURE__ */ m("<div class=\"grid grid-cols-3 gap-1.5\">"), he = /* @__PURE__ */ m("<div class=\"mb-2.5 flex items-center justify-between\"><button type=button aria-label=\"Previous month\"class=\"inline-flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\"></button><span class=\"font-medium text-text-primary\"></span><button type=button aria-label=\"Next month\"class=\"inline-flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">"), ge = /* @__PURE__ */ m("<div class=\"mb-1.5 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-text-tertiary\">"), _e = /* @__PURE__ */ m("<div role=grid class=\"grid grid-cols-7 gap-1\">"), ve = /* @__PURE__ */ m("<button type=button>"), ye = /* @__PURE__ */ m("<span class=\"flex h-7 w-full items-center justify-center\">"), be = /* @__PURE__ */ m("<span class=\"w-full aspect-square\"aria-hidden=true>"), w = /* @__PURE__ */ m("<button type=button role=gridcell>"), T = /* @__PURE__ */ m("<div class=\"border-t border-border-subtle pt-3 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0\">"), E = /* @__PURE__ */ m("<div><button type=button aria-haspopup=dialog><span></span><span class=\"flex shrink-0 items-center gap-1\"><!><!>"), D = /* @__PURE__ */ m("<div>"), O = /* @__PURE__ */ m("<span role=button aria-label=\"Clear date\"class=\"inline-flex h-4 w-4 items-center justify-center rounded text-text-tertiary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">×"), k = /* @__PURE__ */ m("<div role=dialog aria-label=\"Date picker\"class=\"rounded-lg border border-border-strong bg-bg-surface p-3\">"), A = [
	"Su",
	"Mo",
	"Tu",
	"We",
	"Th",
	"Fr",
	"Sa"
], j = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
function M(e) {
	return e.toLocaleDateString(void 0, {
		month: "short",
		day: "numeric",
		year: "numeric"
	});
}
function N(e, t) {
	let n = new Date(e);
	return n.setDate(n.getDate() + t), n;
}
function P(f) {
	let m = () => f.mode ?? "single", P = () => f.timeFormat ?? "24h", xe = () => f.clearable ?? !0, [Se, Ce] = n(f.defaultValue ?? null), [we, F] = n(f.defaultRangeValue ?? {
		start: null,
		end: null
	}), [Te, Ee] = n(f.defaultMultipleValue ?? []), [De, I] = n(null), [L, R] = n(!1), [z, Oe] = n(), [B, V] = n(), H = () => f.value === void 0 ? Se() : f.value, U = () => f.rangeValue === void 0 ? we() : f.rangeValue, W = () => f.multipleValue === void 0 ? Te() : f.multipleValue, [G, K] = n(() => {
		let e = H() ?? U().start ?? W()[0] ?? /* @__PURE__ */ new Date();
		return new Date(e.getFullYear(), e.getMonth(), 1);
	}), q = (e) => {
		f.value === void 0 && Ce(e), f.onChange?.(e);
	}, J = (e) => {
		f.rangeValue === void 0 && F(e), f.onRangeChange?.(e);
	}, Y = (e) => {
		f.multipleValue === void 0 && Ee(e), f.onMultipleChange?.(e);
	}, X = (e) => !!(f.minDate && x(e, f.minDate) || f.maxDate && S(e, f.maxDate)), Z = (e) => {
		if (X(e)) return;
		let t = m();
		if (t === "single") q(e), f.inline || R(!1);
		else if (t === "datetime") {
			let t = H(), n = new Date(e.getFullYear(), e.getMonth(), e.getDate(), t ? t.getHours() : 9, t ? t.getMinutes() : 0, t ? t.getSeconds() : 0);
			q(n);
		} else if (t === "multiple") {
			let t = W(), n = t.some((t) => b(t, e)) ? t.filter((t) => !b(t, e)) : [...t, e];
			Y(n);
		} else if (t === "range") {
			let t = U();
			if (!t.start || t.start && t.end) {
				J({
					start: e,
					end: null
				});
				return;
			}
			x(e, t.start) ? J({
				start: e,
				end: t.start
			}) : J({
				start: t.start,
				end: e
			}), f.inline || R(!1);
		}
	}, ke = (e) => {
		if (!e) return;
		let t = H() ?? /* @__PURE__ */ new Date();
		q(new Date(t.getFullYear(), t.getMonth(), t.getDate(), e.hours, e.minutes, e.seconds ?? 0));
	}, Ae = e(() => {
		let e = H();
		return e ? {
			hours: e.getHours(),
			minutes: e.getMinutes(),
			seconds: e.getSeconds()
		} : {
			hours: 9,
			minutes: 0,
			seconds: 0
		};
	}), je = (e) => {
		e.stopPropagation(), f.disabled || (m() === "range" ? J({
			start: null,
			end: null
		}) : m() === "multiple" ? Y([]) : q(null));
	}, Q = e(() => {
		let e = m();
		if (e === "single") {
			let e = H();
			return e ? M(e) : "";
		}
		if (e === "month") {
			let e = H();
			return e ? e.toLocaleDateString(void 0, {
				month: "long",
				year: "numeric"
			}) : "";
		}
		if (e === "datetime") {
			let e = H();
			if (!e) return "";
			let t = ie({
				hours: e.getHours(),
				minutes: e.getMinutes(),
				seconds: e.getSeconds()
			}, P(), !1);
			return `${M(e)} · ${t}`;
		}
		if (e === "range") {
			let e = U();
			return !e.start && !e.end ? "" : `${e.start ? M(e.start) : "Start"} → ${e.end ? M(e.end) : "End"}`;
		}
		let t = W();
		return t.length === 0 ? "" : t.length <= 2 ? t.map(M).join(", ") : `${t.length} dates selected`;
	}), Me = (e) => {
		let t = m();
		if (t === "single" || t === "datetime") {
			let t = H();
			return t ? b(e, t) : !1;
		}
		if (t === "multiple") return W().some((t) => b(t, e));
		if (t === "range") {
			let t = U();
			return !!(t.start && b(e, t.start) || t.end && b(e, t.end));
		}
		return !1;
	}, Ne = (e) => {
		if (m() !== "range") return !1;
		let t = U(), n = t.start, r = t.end ?? De();
		if (!n || !r) return !1;
		let i = x(n, r) ? n : r, a = x(n, r) ? r : n;
		return S(e, i) && x(e, a);
	}, Pe = e(() => ae(G())), Fe = () => y(/* @__PURE__ */ new Date());
	c(() => [
		L(),
		z(),
		B()
	], ([e, t, n]) => {
		if (e && t && n) return te(() => t, () => n, "bottom-start", 6);
	}), c(() => L(), (e) => {
		if (!e) {
			V(void 0);
			return;
		}
		let t = (e) => {
			e.key === "Escape" && R(!1);
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), ne(L, z, B, () => R(!1));
	let $ = () => (() => {
		var e = oe(), n = e.firstChild, s = n.nextSibling;
		return l(e, (() => {
			var e = p(() => !(!f.presets || m() !== "single" && m() !== "range" && m() !== "datetime"));
			return () => e() ? (() => {
				var e = se();
				return l(e, (() => {
					var e = p(() => m() === "range");
					return () => e() ? [
						(() => {
							var e = ce();
							return e._$$click = () => {
								let e = /* @__PURE__ */ new Date();
								J({
									start: N(e, -6),
									end: e
								});
							}, e;
						})(),
						(() => {
							var e = le();
							return e._$$click = () => {
								let e = /* @__PURE__ */ new Date();
								J({
									start: N(e, -29),
									end: e
								});
							}, e;
						})(),
						(() => {
							var e = ue();
							return e._$$click = () => {
								let e = /* @__PURE__ */ new Date();
								J({
									start: new Date(e.getFullYear(), e.getMonth(), 1),
									end: new Date(e.getFullYear(), e.getMonth() + 1, 0)
								});
							}, e;
						})()
					] : [
						(() => {
							var e = C();
							return e._$$click = () => Z(/* @__PURE__ */ new Date()), e;
						})(),
						(() => {
							var e = de();
							return e._$$click = () => Z(N(/* @__PURE__ */ new Date(), 1)), e;
						})(),
						(() => {
							var e = fe();
							return e._$$click = () => Z(N(/* @__PURE__ */ new Date(), 7)), e;
						})()
					];
				})(), null), e;
			})() : void 0;
		})(), n), l(n, (() => {
			var e = p(() => m() === "month");
			return () => e() ? [(() => {
				var e = pe(), n = e.firstChild, r = n.nextSibling, i = r.nextSibling;
				return n._$$click = () => K((e) => new Date(e.getFullYear() - 1, e.getMonth(), 1)), l(n, t(_, { size: 14 })), l(r, () => G().getFullYear()), i._$$click = () => K((e) => new Date(e.getFullYear() + 1, e.getMonth(), 1)), l(i, t(v, { size: 14 })), e;
			})(), (() => {
				var e = me();
				return l(e, t(r, {
					each: j,
					children: (e, t) => {
						let n = () => {
							let e = H();
							return !!(e && e.getFullYear() === G().getFullYear() && e.getMonth() === t());
						};
						var r = ve();
						return r._$$click = () => {
							q(new Date(G().getFullYear(), t(), 1)), f.inline || R(!1);
						}, l(r, e), a(() => o(h("rounded-md border px-2 py-2 text-xs font-medium transition-colors cursor-pointer", n() ? "border-primary-600 bg-primary-600 text-white" : "border-border-subtle bg-bg-surface-2/60 text-text-secondary hover:border-border hover:text-text-primary")), (e, t) => {
							d(r, e, t);
						}), r;
					}
				})), e;
			})()] : [
				(() => {
					var e = he(), n = e.firstChild, r = n.nextSibling, i = r.nextSibling;
					return n._$$click = () => K((e) => new Date(e.getFullYear(), e.getMonth() - 1, 1)), l(n, t(_, { size: 14 })), l(r, () => G().toLocaleDateString(void 0, {
						month: "long",
						year: "numeric"
					})), i._$$click = () => K((e) => new Date(e.getFullYear(), e.getMonth() + 1, 1)), l(i, t(v, { size: 14 })), e;
				})(),
				(() => {
					var e = ge();
					return l(e, t(r, {
						each: A,
						children: (e) => (() => {
							var t = ye();
							return l(t, e), t;
						})()
					})), e;
				})(),
				(() => {
					var e = _e();
					return l(e, t(r, {
						get each() {
							return Pe();
						},
						children: (e) => t(i, {
							when: e,
							get fallback() {
								return be();
							},
							children: (e) => {
								let t = () => Me(e()), n = () => Ne(e()), r = () => b(e(), Fe()), i = () => X(e());
								var s = w();
								return s._$$click = () => Z(e()), s.addEventListener("mouseleave", () => m() === "range" && I(null)), s.addEventListener("mouseenter", () => m() === "range" && I(e())), l(s, () => e().getDate()), a(() => ({
									e: i(),
									t: t() ? "true" : "false",
									a: o(h("flex w-full aspect-square items-center justify-center rounded-md text-xs tabular-nums transition-colors duration-[110ms]", i() ? "cursor-not-allowed text-text-disabled" : t() ? "bg-primary-600 text-white font-semibold hover:bg-primary-500 cursor-pointer" : n() ? "bg-primary-subtle-bg text-primary-600 dark:text-primary-300 cursor-pointer" : r() ? "border border-primary-subtle-border text-primary-600 dark:text-primary-300 font-medium hover:bg-bg-surface-2 cursor-pointer" : "text-text-primary hover:bg-bg-surface-2 cursor-pointer"))
								}), ({ e, t, a: n }, r) => {
									e !== r?.e && u(s, "disabled", e), t !== r?.t && u(s, "aria-selected", t), d(s, n, r?.a);
								}), s;
							}
						})
					})), e;
				})()
			];
		})()), l(e, (() => {
			var e = p(() => m() === "datetime");
			return () => e() ? (() => {
				var e = T();
				return l(e, t(re, {
					inline: !0,
					get format() {
						return P();
					},
					get value() {
						return Ae();
					},
					onChange: ke,
					class: "border-0 p-0"
				})), e;
			})() : void 0;
		})(), s), e;
	})();
	return p(() => p(() => !f.inline)() ? (() => {
		var e = E(), n = e.firstChild, r = n.firstChild, i = r.nextSibling, c = i.firstChild, m = c.nextSibling;
		return n._$$click = () => R((e) => !e), s(() => (e) => Oe(e), n), l(r, () => Q() || (f.placeholder ?? "Select date...")), l(i, (() => {
			var e = p(() => !!(xe() && Q()));
			return () => e() ? (() => {
				var e = O();
				return e._$$click = je, e;
			})() : void 0;
		})(), c), l(i, t(g, {
			size: 13,
			get class() {
				return h("text-text-tertiary transition-transform", L() && "rotate-180");
			}
		}), m), l(e, (() => {
			var e = p(() => !!(L() && typeof document < "u"));
			return () => e() ? t(ee, {
				get mount() {
					return document.body;
				},
				get children() {
					var e = k();
					return s(() => (e) => V(e), e), l(e, $), e;
				}
			}) : void 0;
		})(), null), a(() => ({
			e: o(h("relative w-full", f.class)),
			t: f.disabled,
			a: L() ? "true" : "false",
			o: o(h("flex min-h-[38px] w-full items-center justify-between gap-2 rounded-md border bg-bg-surface px-3 py-1.5 text-xs transition-colors", f.disabled ? "cursor-not-allowed border-border-subtle opacity-55" : L() ? "cursor-pointer border-primary-500" : "cursor-pointer border-border hover:border-border-strong")),
			i: o(h("truncate", Q() ? "text-text-primary" : "text-text-tertiary"))
		}), ({ e: t, t: i, a, o, i: s }, c) => {
			d(e, t, c?.e), i !== c?.t && u(n, "disabled", i), a !== c?.a && u(n, "aria-expanded", a), d(n, o, c?.o), d(r, s, c?.i);
		}), e;
	})() : (() => {
		var e = D();
		return l(e, $), a(() => o(h("w-fit rounded-lg border border-border bg-bg-surface p-3", f.class)), (t, n) => {
			d(e, t, n);
		}), e;
	})());
}
f(["click"]);
export { P as DatePicker };
