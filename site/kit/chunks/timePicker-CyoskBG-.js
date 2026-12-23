import { A as e, D as t, M as n, S as r, c as i, d as a, f as o, k as s, l as c, m as l, n as u, o as d, s as f, u as p, y as m } from "./web-eTrTSiU0.js";
import { t as h } from "./createFloatingPopper-D6Gph84w.js";
import { t as g } from "./createOutsideClick-DZOsfv1f.js";
import { t as _ } from "./cn-BcNrc0lC.js";
import { t as v } from "./chevronDown-H8LGisbi.js";
// src/components/_common/timePicker/index.tsx
var ee = /* @__PURE__ */ m("<div class=\"flex flex-col gap-2.5 text-xs text-text-primary\"><!><div><div class=\"flex flex-wrap gap-1\"><button type=button class=\"rounded border border-border bg-bg-surface-2 px-2 py-0.5 text-[11px] text-text-secondary hover:text-text-primary cursor-pointer\">Now</button><button type=button class=\"rounded border border-border bg-bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-text-secondary hover:text-text-primary cursor-pointer\">09:00</button><button type=button class=\"rounded border border-border bg-bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-text-secondary hover:text-text-primary cursor-pointer\">17:30"), y = /* @__PURE__ */ m("<div class=\"grid grid-cols-2 gap-1 rounded-md border border-border-subtle bg-bg-surface-2 p-1\"><button type=button><div class=\"text-[10px] opacity-80\">Start</div><div class=\"font-mono font-medium\"></div></button><button type=button><div class=\"text-[10px] opacity-80\">End</div><div class=\"font-mono font-medium\">"), te = /* @__PURE__ */ m("<div class=\"flex gap-1.5\"><div class=\"flex max-h-44 w-14 flex-col gap-0.5 overflow-y-auto rounded border border-border-subtle bg-bg-base p-1\"><span class=\"px-1 py-0.5 text-center font-mono text-[10px] text-text-tertiary\">HR</span></div><div class=\"flex max-h-44 w-14 flex-col gap-0.5 overflow-y-auto rounded border border-border-subtle bg-bg-base p-1\"><span class=\"px-1 py-0.5 text-center font-mono text-[10px] text-text-tertiary\">MIN</span></div><!><!>"), b = /* @__PURE__ */ m("<div class=\"flex items-center justify-center gap-2 py-2\"><div class=\"flex flex-col items-center gap-1\"><button type=button aria-label=\"Increment hour\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">+</button><div class=\"flex h-9 w-11 items-center justify-center rounded border border-border bg-bg-base font-mono text-sm font-semibold\"></div><button type=button aria-label=\"Decrement hour\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">-</button></div><span class=\"font-mono text-base font-bold text-text-tertiary\">:</span><div class=\"flex flex-col items-center gap-1\"><button type=button aria-label=\"Increment minute\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">+</button><div class=\"flex h-9 w-11 items-center justify-center rounded border border-border bg-bg-base font-mono text-sm font-semibold\"></div><button type=button aria-label=\"Decrement minute\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">-</button></div><!><!>"), x = /* @__PURE__ */ m("<button type=button>"), S = /* @__PURE__ */ m("<div class=\"flex max-h-44 w-14 flex-col gap-0.5 overflow-y-auto rounded border border-border-subtle bg-bg-base p-1\"><span class=\"px-1 py-0.5 text-center font-mono text-[10px] text-text-tertiary\">SEC"), C = /* @__PURE__ */ m("<div class=\"flex w-12 flex-col gap-1 rounded border border-border-subtle bg-bg-base p-1\">"), w = /* @__PURE__ */ m("<span class=\"font-mono text-base font-bold text-text-tertiary\">:"), ne = /* @__PURE__ */ m("<div class=\"flex flex-col items-center gap-1\"><button type=button aria-label=\"Increment second\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">+</button><div class=\"flex h-9 w-11 items-center justify-center rounded border border-border bg-bg-base font-mono text-sm font-semibold\"></div><button type=button aria-label=\"Decrement second\"class=\"h-7 w-11 rounded border border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary cursor-pointer\">-"), re = /* @__PURE__ */ m("<div class=\"ml-1 flex flex-col gap-1\">"), ie = /* @__PURE__ */ m("<button type=button class=\"rounded bg-primary-600 px-2.5 py-0.5 text-[11px] font-medium text-white hover:bg-primary-500 cursor-pointer\">Done"), T = /* @__PURE__ */ m("<div><button type=button aria-haspopup=dialog><span></span><span class=\"flex items-center gap-1\"><!><!>"), ae = /* @__PURE__ */ m("<div>"), oe = /* @__PURE__ */ m("<span role=button aria-label=\"Clear time\"class=\"inline-flex h-4 w-4 items-center justify-center rounded text-text-tertiary hover:bg-bg-surface-2 hover:text-text-primary cursor-pointer\">×"), se = /* @__PURE__ */ m("<div role=dialog aria-label=\"Time picker\"class=\"rounded-lg border border-border-strong bg-bg-surface p-3\">");
function E(e) {
	return String(Math.max(0, Math.floor(e))).padStart(2, "0");
}
function D(e, t = "24h", n = !1) {
	if (!e) return "";
	let r = n ? `:${E(e.seconds ?? 0)}` : "";
	if (t === "24h") return `${E(e.hours)}:${E(e.minutes)}${r}`;
	let i = e.hours >= 12 ? "PM" : "AM";
	return `${E(e.hours % 12 == 0 ? 12 : e.hours % 12)}:${E(e.minutes)}${r} ${i}`;
}
function O(e) {
	return {
		hours: (e.hours % 24 + 24) % 24,
		minutes: (e.minutes % 60 + 60) % 60,
		seconds: e.seconds === void 0 ? 0 : (e.seconds % 60 + 60) % 60
	};
}
function k(f) {
	let m = () => f.mode ?? "single", k = () => f.format ?? "24h", ce = () => f.variant ?? "columns", A = () => !!f.showSeconds, j = () => Math.max(1, f.minuteStep ?? 5), M = () => f.clearable ?? !0, [N, P] = n(f.defaultValue ?? {
		hours: 9,
		minutes: 0,
		seconds: 0
	}), [le, F] = n(f.defaultRangeValue ?? {
		start: {
			hours: 9,
			minutes: 0,
			seconds: 0
		},
		end: {
			hours: 17,
			minutes: 0,
			seconds: 0
		}
	}), [I, L] = n("start"), [R, z] = n(!1), [B, V] = n(), [H, U] = n(), W = () => f.value === void 0 ? N() : f.value, G = () => f.rangeValue === void 0 ? le() : f.rangeValue, K = e(() => m() === "range" ? (I() === "start" ? G().start : G().end) ?? {
		hours: 9,
		minutes: 0,
		seconds: 0
	} : W() ?? {
		hours: 9,
		minutes: 0,
		seconds: 0
	}), q = (e) => {
		let t = O(e);
		if (m() === "range") {
			let e = G(), n = I() === "start" ? {
				start: t,
				end: e.end
			} : {
				start: e.start,
				end: t
			};
			f.rangeValue === void 0 && F(n), f.onRangeChange?.(n);
		} else f.value === void 0 && P(t), f.onChange?.(t);
	}, ue = (e) => {
		if (e.stopPropagation(), !f.disabled) {
			if (m() === "range") {
				let e = {
					start: null,
					end: null
				};
				f.rangeValue === void 0 && F(e), f.onRangeChange?.(e);
			} else f.value === void 0 && P(null), f.onChange?.(null);
		}
	}, de = e(() => k() === "12h" ? Array.from({ length: 12 }, (e, t) => t === 0 ? 12 : t) : Array.from({ length: 24 }, (e, t) => t)), fe = e(() => {
		let e = j(), t = [];
		for (let n = 0; n < 60; n += e) t.push(n);
		return t;
	}), pe = e(() => {
		let e = [];
		for (let t = 0; t < 60; t += 5) e.push(t);
		return e;
	}), J = () => K().hours >= 12, Y = () => {
		let e = K().hours % 12;
		return e === 0 ? 12 : e;
	}, me = (e) => {
		let t = K();
		if (k() === "24h") {
			q({
				...t,
				hours: e
			});
			return;
		}
		let n = e % 12;
		q({
			...t,
			hours: J() ? n + 12 : n
		});
	}, X = (e) => {
		let t = K(), n = t.hours % 12;
		q({
			...t,
			hours: e === "PM" ? n + 12 : n
		});
	}, Z = (e, t) => {
		let n = K();
		e === "hours" && q({
			...n,
			hours: n.hours + t
		}), e === "minutes" && q({
			...n,
			minutes: n.minutes + t
		}), e === "seconds" && q({
			...n,
			seconds: (n.seconds ?? 0) + t
		});
	}, Q = e(() => {
		if (m() === "range") {
			let e = G();
			return !e.start && !e.end ? "" : `${e.start ? D(e.start, k(), A()) : "--:--"} → ${e.end ? D(e.end, k(), A()) : "--:--"}`;
		}
		return D(W(), k(), A());
	});
	s(() => [
		R(),
		B(),
		H()
	], ([e, t, n]) => {
		if (e && t && n) return h(() => t, () => n, "bottom-start", 6);
	}), s(() => R(), (e) => {
		if (!e) {
			U(void 0);
			return;
		}
		let t = (e) => {
			e.key === "Escape" && z(!1);
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), g(R, B, H, () => z(!1));
	let $ = () => (() => {
		var e = ee(), n = e.firstChild, o = n.nextSibling, s = o.firstChild.firstChild, l = s.nextSibling, u = l.nextSibling;
		return c(e, (() => {
			var e = p(() => m() === "range");
			return () => e() ? (() => {
				var e = y(), t = e.firstChild, n = t.firstChild.nextSibling, r = t.nextSibling, o = r.firstChild.nextSibling;
				return t._$$click = () => L("start"), c(n, (() => {
					var e = p(() => !!G().start);
					return () => e() ? D(G().start, k(), A()) : "--:--";
				})()), r._$$click = () => L("end"), c(o, (() => {
					var e = p(() => !!G().end);
					return () => e() ? D(G().end, k(), A()) : "--:--";
				})()), i(() => ({
					e: a(_("rounded px-2 py-1 text-left transition-colors cursor-pointer", I() === "start" ? "bg-primary-600 text-white" : "text-text-secondary hover:text-text-primary")),
					t: a(_("rounded px-2 py-1 text-left transition-colors cursor-pointer", I() === "end" ? "bg-primary-600 text-white" : "text-text-secondary hover:text-text-primary"))
				}), ({ e, t: n }, i) => {
					d(t, e, i?.e), d(r, n, i?.t);
				}), e;
			})() : void 0;
		})(), n), c(e, (() => {
			var e = p(() => ce() === "columns");
			return () => e() ? (() => {
				var e = te(), n = e.firstChild, o = n.nextSibling, s = o.nextSibling, l = s.nextSibling;
				return c(n, t(r, {
					get each() {
						return de();
					},
					children: (e) => {
						let t = () => k() === "12h" ? Y() === e : K().hours === e;
						var n = x();
						return n._$$click = () => me(e), c(n, () => E(e)), i(() => a(_("rounded py-1 text-center font-mono text-xs cursor-pointer", t() ? "bg-primary-600 text-white font-semibold" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary")), (e, t) => {
							d(n, e, t);
						}), n;
					}
				}), null), c(o, t(r, {
					get each() {
						return fe();
					},
					children: (e) => {
						let t = () => K().minutes === e;
						var n = x();
						return n._$$click = () => q({
							...K(),
							minutes: e
						}), c(n, () => E(e)), i(() => a(_("rounded py-1 text-center font-mono text-xs cursor-pointer", t() ? "bg-primary-600 text-white font-semibold" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary")), (e, t) => {
							d(n, e, t);
						}), n;
					}
				}), null), c(e, (() => {
					var e = p(() => !!A());
					return () => e() ? (() => {
						var e = S();
						return c(e, t(r, {
							get each() {
								return pe();
							},
							children: (e) => {
								let t = () => (K().seconds ?? 0) === e;
								var n = x();
								return n._$$click = () => q({
									...K(),
									seconds: e
								}), c(n, () => E(e)), i(() => a(_("rounded py-1 text-center font-mono text-xs cursor-pointer", t() ? "bg-primary-600 text-white font-semibold" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary")), (e, t) => {
									d(n, e, t);
								}), n;
							}
						}), null), e;
					})() : void 0;
				})(), s), c(e, (() => {
					var e = p(() => k() === "12h");
					return () => e() ? (() => {
						var e = C();
						return c(e, t(r, {
							each: ["AM", "PM"],
							children: (e) => (() => {
								var t = x();
								return t._$$click = () => X(e), c(t, e), i(() => a(_("rounded py-1.5 text-center font-mono text-[11px] font-medium cursor-pointer", e === "PM" === J() ? "bg-primary-600 text-white" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary")), (e, n) => {
									d(t, e, n);
								}), t;
							})()
						})), e;
					})() : void 0;
				})(), l), e;
			})() : (() => {
				var e = b(), n = e.firstChild, o = n.firstChild, s = o.nextSibling, l = s.nextSibling, u = n.nextSibling.nextSibling, f = u.firstChild, m = f.nextSibling, h = m.nextSibling, g = u.nextSibling, v = g.nextSibling;
				return o._$$click = () => Z("hours", 1), c(s, () => E(k() === "12h" ? Y() : K().hours)), l._$$click = () => Z("hours", -1), f._$$click = () => Z("minutes", j()), c(m, () => E(K().minutes)), h._$$click = () => Z("minutes", -j()), c(e, (() => {
					var e = p(() => !!A());
					return () => e() ? [w(), (() => {
						var e = ne(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling;
						return t._$$click = () => Z("seconds", 1), c(n, () => E(K().seconds ?? 0)), r._$$click = () => Z("seconds", -1), e;
					})()] : void 0;
				})(), g), c(e, (() => {
					var e = p(() => k() === "12h");
					return () => e() ? (() => {
						var e = re();
						return c(e, t(r, {
							each: ["AM", "PM"],
							children: (e) => (() => {
								var t = x();
								return t._$$click = () => X(e), c(t, e), i(() => a(_("rounded border px-2.5 py-1.5 font-mono text-[11px] font-medium cursor-pointer", e === "PM" === J() ? "border-primary-600 bg-primary-600 text-white" : "border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary")), (e, n) => {
									d(t, e, n);
								}), t;
							})()
						})), e;
					})() : void 0;
				})(), v), e;
			})();
		})(), o), s._$$click = () => {
			let e = /* @__PURE__ */ new Date();
			q({
				hours: e.getHours(),
				minutes: e.getMinutes(),
				seconds: e.getSeconds()
			});
		}, l._$$click = () => q({
			hours: 9,
			minutes: 0,
			seconds: 0
		}), u._$$click = () => q({
			hours: 17,
			minutes: 30,
			seconds: 0
		}), c(o, (() => {
			var e = p(() => !f.inline);
			return () => e() ? (() => {
				var e = ie();
				return e._$$click = () => z(!1), e;
			})() : void 0;
		})(), null), i(() => a(_("flex items-center gap-1.5 border-t border-border-subtle pt-2", f.inline ? "justify-center" : "justify-between")), (e, t) => {
			d(o, e, t);
		}), e;
	})();
	return p(() => p(() => !f.inline)() ? (() => {
		var e = T(), n = e.firstChild, r = n.firstChild, s = r.nextSibling, m = s.firstChild, h = m.nextSibling;
		return n._$$click = () => z((e) => !e), o(() => (e) => V(e), n), c(r, () => Q() || (f.placeholder ?? "Select time...")), c(s, (() => {
			var e = p(() => !!(M() && Q()));
			return () => e() ? (() => {
				var e = oe();
				return e._$$click = ue, e;
			})() : void 0;
		})(), m), c(s, t(v, {
			size: 13,
			get class() {
				return _("text-text-tertiary transition-transform", R() && "rotate-180");
			}
		}), h), c(e, (() => {
			var e = p(() => !!(R() && typeof document < "u"));
			return () => e() ? t(u, {
				get mount() {
					return document.body;
				},
				get children() {
					var e = se();
					return o(() => (e) => U(e), e), c(e, $), e;
				}
			}) : void 0;
		})(), null), i(() => ({
			e: a(_("relative w-full", f.class)),
			t: f.disabled,
			a: R() ? "true" : "false",
			o: a(_("flex h-[38px] w-full items-center justify-between gap-2 rounded-md border bg-bg-surface px-3 text-xs transition-colors", f.disabled ? "cursor-not-allowed border-border-subtle opacity-55" : R() ? "cursor-pointer border-primary-500" : "cursor-pointer border-border hover:border-border-strong")),
			i: a(_("font-mono", Q() ? "text-text-primary" : "text-text-tertiary"))
		}), ({ e: t, t: i, a, o, i: s }, c) => {
			d(e, t, c?.e), i !== c?.t && l(n, "disabled", i), a !== c?.a && l(n, "aria-expanded", a), d(n, o, c?.o), d(r, s, c?.i);
		}), e;
	})() : (() => {
		var e = ae();
		return c(e, $), i(() => a(_("w-fit rounded-lg border border-border bg-bg-surface p-3", f.class)), (t, n) => {
			d(e, t, n);
		}), e;
	})());
}
f(["click"]);
export { k as TimePicker, D as formatTimeValue };
