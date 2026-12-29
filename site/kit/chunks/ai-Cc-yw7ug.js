import { A as e, D as t, H as n, M as r, S as i, a, c as o, d as s, f as c, g as l, l as u, m as d, o as f, s as p, u as m, y as h } from "./web-eTrTSiU0.js";
import { t as g } from "./clipboard-IRCbO667.js";
import { t as _ } from "./cn-BcNrc0lC.js";
import { l as v } from "./motion-hyq8DZYY.js";
import { t as y } from "./chevronDown-H8LGisbi.js";
import { t as b } from "./addresses-BIkPMgoE.js";
// src/components/_common/ai/elements.tsx
var x = /* @__PURE__ */ h("<div><button type=button class=\"flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-bg-surface-2/60 cursor-pointer\"><span class=\"flex items-center gap-2 font-medium text-text-secondary\"><span>Used <!> <!>"), S = /* @__PURE__ */ h("<div class=\"grid gap-2 border-t border-border-subtle p-3 sm:grid-cols-2\">"), C = /* @__PURE__ */ h("<a target=_blank rel=\"noopener noreferrer\"class=\"flex flex-col gap-1 rounded-md border border-border-subtle bg-bg-surface-2/60 p-2.5 no-underline transition-colors hover:border-border-strong hover:bg-bg-surface-2 hover:no-underline\"><span class=\"truncate font-medium text-text-primary\"></span><span class=\"truncate font-mono text-[10px] text-primary-700 dark:text-primary-400\">"), w = /* @__PURE__ */ h("<span class=\"line-clamp-2 text-[11px] leading-snug text-text-tertiary\">"), T = /* @__PURE__ */ h("<div><button type=button class=\"flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-bg-surface-2/60 cursor-pointer\"><div class=\"flex min-w-0 items-center gap-2\"><span class=\"truncate font-semibold text-text-primary\"></span><span class=\"rounded-full border border-border-subtle bg-bg-surface-2 px-2 py-0.5 font-mono text-[10px] text-text-secondary\">/<!></span></div></button><div class=\"h-1 w-full bg-bg-surface-2\"><div class=\"h-full bg-primary-500 transition-[width] duration-[250ms] ease-[var(--ease-out)]\">"), E = /* @__PURE__ */ h("<ul class=\"divide-y divide-border-subtle\">"), D = /* @__PURE__ */ h("<li class=\"flex items-start gap-2.5 px-3.5 py-2.5\"><span aria-hidden=true></span><div class=\"min-w-0 flex-1\"><div>"), O = /* @__PURE__ */ h("<div class=\"mt-0.5 text-[11px] text-text-tertiary\">"), k = /* @__PURE__ */ h("<div><div class=\"flex flex-wrap items-start justify-between gap-2\"><div class=space-y-1><div class=\"font-semibold text-text-primary\"></div><p class=\"text-[11px] text-text-secondary\"></p></div></div><!><!>"), ee = /* @__PURE__ */ h("<span>"), te = /* @__PURE__ */ h("<pre class=\"mt-2.5 overflow-x-auto rounded border border-border-subtle bg-bg-base px-2.5 py-2 font-mono text-[11px] text-text-primary\">"), A = /* @__PURE__ */ h("<div class=\"mt-3 flex items-center justify-end gap-2\"><button type=button class=\"rounded-md border border-border bg-bg-surface px-2.5 py-1 text-[11px] font-medium text-text-secondary hover:border-border-strong hover:text-text-primary cursor-pointer\">Deny</button><button type=button class=\"rounded-md bg-primary-500 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-primary-600 cursor-pointer\">Approve"), j = /* @__PURE__ */ h("<div><div class=\"mb-2 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span class=\"font-semibold text-text-primary\">Context Window</span></div><span class=\"font-mono text-[11px] font-semibold text-text-primary\">%</span></div><div class=\"h-1.5 w-full overflow-hidden rounded-full bg-bg-surface-2\"><div></div></div><div class=\"mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-text-tertiary\"><span> / <!> tokens</span><div class=\"flex flex-wrap items-center gap-2\"><!><!><!>"), M = /* @__PURE__ */ h("<span class=\"font-mono text-[10px] text-text-tertiary\">"), N = /* @__PURE__ */ h("<span>in: "), P = /* @__PURE__ */ h("<span>out: "), F = /* @__PURE__ */ h("<span class=text-success-subtle-text>cached: "), I = /* @__PURE__ */ h("<div><div class=\"flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-bg-surface-2/60 px-3.5 py-2\"><div class=min-w-0><div class=\"truncate font-semibold text-text-primary\"></div></div><div class=\"flex items-center gap-1.5\"><button type=button class=\"rounded border border-border bg-bg-surface px-2 py-1 text-[10px] text-text-secondary hover:text-text-primary cursor-pointer\">"), L = /* @__PURE__ */ h("<div class=\"truncate font-mono text-[10px] text-text-tertiary\">"), R = /* @__PURE__ */ h("<div class=\"inline-flex rounded-md border border-border bg-bg-surface p-0.5 text-[10px]\"><button type=button>Preview</button><button type=button>Code"), z = /* @__PURE__ */ h("<div class=p-4>"), B = /* @__PURE__ */ h("<pre class=\"overflow-x-auto bg-bg-base p-3.5 font-mono text-[11px] leading-relaxed text-text-primary\"><code>");
function V(e) {
	let [c, l] = r(e.defaultOpen ?? !1), p = (e) => {
		if (e.domain) return e.domain;
		try {
			return new URL(e.url).hostname.replace(/^www\./, "");
		} catch {
			return e.url;
		}
	};
	var h = x(), g = h.firstChild, v = g.firstChild.firstChild, T = v.firstChild.nextSibling, E = T.nextSibling.nextSibling;
	return g._$$click = () => l((e) => !e), u(v, () => e.sources.length, T), u(v, () => e.sources.length === 1 ? "source" : "sources", E), u(g, t(y, {
		size: 14,
		get class() {
			return _("text-text-tertiary transition-transform duration-[200ms]", c() ? "rotate-180" : "");
		}
	}), null), u(h, (() => {
		var r = m(() => !!c());
		return () => r() ? (() => {
			var r = S();
			return u(r, t(i, {
				get each() {
					return e.sources;
				},
				children: (e) => (() => {
					var t = C(), r = t.firstChild, i = r.nextSibling, s = n();
					return u(r, () => e.title), u(i, () => p(e)), u(t, (() => {
						var t = m(() => !!e.snippet);
						return () => t() ? (() => {
							var t = w();
							return u(t, () => e.snippet), t;
						})() : void 0;
					})(), null), o(() => b(e.url), (e) => {
						d(t, "href", e), a(t, s);
					}), t;
				})()
			})), r;
		})() : void 0;
	})(), null), o(() => ({
		e: s(_("rounded-lg border border-border bg-bg-surface text-xs", e.style)),
		t: c() ? "true" : "false"
	}), ({ e, t }, n) => {
		f(h, e, n?.e), t !== n?.t && d(g, "aria-expanded", t);
	}), h;
}
function H(n) {
	let [a, c] = r(n.defaultOpen ?? !0), p = e(() => n.steps.filter((e) => e.status === "done").length), h = e(() => n.steps.length > 0 ? Math.round(p() / n.steps.length * 100) : 0), g = (e) => e === "done" ? "bg-success-500" : e === "in_progress" ? "animate-pulse bg-primary-500" : e === "error" ? "bg-danger-500" : "bg-text-disabled";
	var v = T(), b = v.firstChild, x = b.firstChild.firstChild, S = x.nextSibling, C = S.firstChild, w = C.nextSibling, k = b.nextSibling.firstChild;
	return b._$$click = () => c((e) => !e), u(x, () => n.title ?? "Execution Plan"), u(S, p, C), u(S, () => n.steps.length, w), u(b, t(y, {
		size: 14,
		get class() {
			return _("shrink-0 text-text-tertiary transition-transform duration-[200ms]", a() ? "rotate-180" : "");
		}
	}), null), u(v, (() => {
		var e = m(() => !!a());
		return () => e() ? (() => {
			var e = E();
			return u(e, t(i, {
				get each() {
					return n.steps;
				},
				children: (e) => (() => {
					var t = D(), n = t.firstChild, r = n.nextSibling, i = r.firstChild;
					return u(i, () => e.title), u(r, (() => {
						var t = m(() => !!e.description);
						return () => t() ? (() => {
							var t = O();
							return u(t, () => e.description), t;
						})() : void 0;
					})(), null), o(() => ({
						e: s(_("mt-1 h-2 w-2 shrink-0 rounded-full", g(e.status))),
						t: s(_("font-medium", e.status === "done" ? "text-text-secondary line-through" : "text-text-primary"))
					}), ({ e, t }, r) => {
						f(n, e, r?.e), f(i, t, r?.t);
					}), t;
				})()
			})), e;
		})() : void 0;
	})(), null), o(() => ({
		e: s(_("rounded-lg border border-border bg-bg-surface text-xs", n.style)),
		t: a() ? "true" : "false",
		a: `${h()}%`
	}), ({ e, t, a: n }, r) => {
		f(v, e, r?.e), t !== r?.t && d(b, "aria-expanded", t), n !== r?.a && l(k, "width", n);
	}), v;
}
function U(e) {
	let t = () => e.state ?? "pending";
	var n = k(), r = n.firstChild, i = r.firstChild.firstChild, a = i.nextSibling, l = r.nextSibling, d = l.nextSibling;
	return u(i, () => e.title), u(a, () => e.description), u(r, (() => {
		var e = m(() => t() !== "pending");
		return () => e() ? (() => {
			var e = ee();
			return u(e, () => t() === "approved" ? "Approved" : "Denied"), o(() => s(_("rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium", t() === "approved" ? "border-success-subtle-border bg-success-subtle-bg text-success-subtle-text" : "border-danger-subtle-border bg-danger-subtle-bg text-danger-subtle-text")), (t, n) => {
				f(e, t, n);
			}), e;
		})() : void 0;
	})(), null), u(n, (() => {
		var t = m(() => !!e.command);
		return () => t() ? (() => {
			var t = te();
			return u(t, () => e.command), t;
		})() : void 0;
	})(), l), u(n, (() => {
		var n = m(() => t() === "pending");
		return () => n() ? (() => {
			var t = A(), n = t.firstChild, r = n.nextSibling;
			n._$$click = () => e.onDeny?.();
			var i = v();
			(typeof i == "function" || Array.isArray(i)) && c(() => i, n), r._$$click = () => e.onApprove?.();
			var a = v();
			return (typeof a == "function" || Array.isArray(a)) && c(() => a, r), t;
		})() : void 0;
	})(), d), o(() => s(_("rounded-lg border p-3.5 text-xs", t() === "approved" ? "border-success-subtle-border bg-success-subtle-bg/40" : t() === "denied" ? "border-danger-subtle-border bg-danger-subtle-bg/40" : "border-warning-subtle-border bg-warning-subtle-bg/30", e.style)), (e, t) => {
		f(n, e, t);
	}), n;
}
function W(t) {
	let n = e(() => t.maxTokens <= 0 ? 0 : Math.min(100, Math.round(t.usedTokens / t.maxTokens * 1e3) / 10)), r = e(() => n() >= 85 ? "bg-danger-500" : n() >= 65 ? "bg-warning-500" : "bg-primary-500");
	var i = j(), a = i.firstChild, c = a.firstChild, d = c.nextSibling, p = d.firstChild, h = a.nextSibling, g = h.firstChild, v = h.nextSibling.firstChild, y = v.firstChild, b = y.nextSibling, x = v.nextSibling, S = x.firstChild, C = S.nextSibling, w = C.nextSibling;
	return u(c, (() => {
		var e = m(() => !!t.modelName);
		return () => e() ? (() => {
			var e = M();
			return u(e, () => t.modelName), e;
		})() : void 0;
	})(), null), u(d, n, p), u(v, () => t.usedTokens.toLocaleString(), y), u(v, () => t.maxTokens.toLocaleString(), b), u(x, (() => {
		var e = m(() => t.inputTokens !== void 0);
		return () => e() ? (() => {
			var e = N();
			return u(e, () => t.inputTokens.toLocaleString(), null), e;
		})() : void 0;
	})(), S), u(x, (() => {
		var e = m(() => t.outputTokens !== void 0);
		return () => e() ? (() => {
			var e = P();
			return u(e, () => t.outputTokens.toLocaleString(), null), e;
		})() : void 0;
	})(), C), u(x, (() => {
		var e = m(() => t.cachedTokens !== void 0);
		return () => e() ? (() => {
			var e = F();
			return u(e, () => t.cachedTokens.toLocaleString(), null), e;
		})() : void 0;
	})(), w), o(() => ({
		e: s(_("rounded-lg border border-border bg-bg-surface p-3.5 text-xs", t.style)),
		t: s(_("h-full transition-[width] duration-[250ms]", r())),
		a: `${n()}%`
	}), ({ e, t, a: n }, r) => {
		f(i, e, r?.e), f(g, t, r?.t), n !== r?.a && l(g, "width", n);
	}), i;
}
function G(e) {
	let [t, n] = r(() => e.preview ? "preview" : "code"), [i, a] = r(!1), l = () => {
		g(e.code).then((e) => {
			e && (a(!0), setTimeout(() => a(!1), 1500));
		});
	};
	var d = I(), p = d.firstChild.firstChild, h = p.firstChild, y = p.nextSibling, b = y.firstChild;
	u(h, () => e.title), u(p, (() => {
		var t = m(() => !!e.subtitle);
		return () => t() ? (() => {
			var t = L();
			return u(t, () => e.subtitle), t;
		})() : void 0;
	})(), null), u(y, (() => {
		var r = m(() => !!e.preview);
		return () => r() ? (() => {
			var e = R(), r = e.firstChild, i = r.nextSibling;
			return r._$$click = () => n("preview"), i._$$click = () => n("code"), o(() => ({
				e: s(["rounded px-2 py-0.5 font-medium cursor-pointer", t() === "preview" ? "bg-primary-subtle-bg text-primary-600 dark:text-primary-300" : "text-text-secondary hover:text-text-primary"]),
				t: s(["rounded px-2 py-0.5 font-medium cursor-pointer", t() === "code" ? "bg-primary-subtle-bg text-primary-600 dark:text-primary-300" : "text-text-secondary hover:text-text-primary"])
			}), ({ e, t }, n) => {
				f(r, e, n?.e), f(i, t, n?.t);
			}), e;
		})() : void 0;
	})(), b), b._$$click = l;
	var x = v();
	return (typeof x == "function" || Array.isArray(x)) && c(() => x, b), u(b, () => i() ? "Copied" : "Copy"), u(d, (() => {
		var n = m(() => !!(t() === "preview" && e.preview));
		return () => n() ? (() => {
			var t = z();
			return u(t, () => e.preview), t;
		})() : (() => {
			var t = B(), n = t.firstChild;
			return u(n, () => e.code), t;
		})();
	})(), null), o(() => s(_("overflow-hidden rounded-lg border border-border bg-bg-surface text-xs", e.style)), (e, t) => {
		f(d, e, t);
	}), d;
}
p(["click"]);
// src/components/_common/ai/index.tsx
var K = /* @__PURE__ */ h("<div><div class=\"flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span></span><!><!></div><div class=\"flex items-center gap-1\"><!><!></div></div><div class=\"whitespace-pre-wrap leading-relaxed text-text-primary\"><!><!>"), q = /* @__PURE__ */ h("<span class=\"font-mono text-[10px] text-text-tertiary\">"), J = /* @__PURE__ */ h("<span class=\"inline-flex items-center gap-1 font-mono text-[10px] text-primary-700 dark:text-primary-400\"><span class=\"h-1.5 w-1.5 animate-pulse rounded-full bg-primary-500\"></span>Streaming"), Y = /* @__PURE__ */ h("<button type=button class=\"rounded border border-border bg-bg-surface-2 px-2 py-0.5 text-[10px] text-text-secondary hover:text-text-primary cursor-pointer\">"), ne = /* @__PURE__ */ h("<button type=button class=\"rounded border border-border bg-bg-surface-2 px-2 py-0.5 text-[10px] text-text-secondary hover:text-text-primary cursor-pointer\">Regenerate"), X = /* @__PURE__ */ h("<span class=\"ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-primary-500 align-middle\">"), Z = /* @__PURE__ */ h("<div class=pt-1>"), re = /* @__PURE__ */ h("<div><button type=button class=\"flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-bg-surface-2 cursor-pointer\"><span class=\"flex items-center gap-2 font-medium text-text-secondary\"><span></span><span>"), ie = /* @__PURE__ */ h("<span class=\"font-mono text-[10px] text-text-tertiary\">(<!>)"), ae = /* @__PURE__ */ h("<div class=\"border-t border-border-subtle px-3 py-2.5 text-[11px] leading-relaxed text-text-secondary\"><!><!>"), oe = /* @__PURE__ */ h("<ol class=\"space-y-1.5 pl-4 list-decimal\">"), se = /* @__PURE__ */ h("<li>"), ce = /* @__PURE__ */ h("<div><button type=button class=\"flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-bg-surface-2/60 cursor-pointer\"><div class=\"flex min-w-0 items-center gap-2\"><span class=\"truncate font-mono text-[11px] font-semibold text-text-primary\"></span><span>"), le = /* @__PURE__ */ h("<span class=\"font-mono text-[10px] text-text-tertiary\">ms"), ue = /* @__PURE__ */ h("<div class=\"space-y-2 border-t border-border-subtle bg-bg-surface-2/50 p-3 font-mono text-[11px]\"><!><!>"), de = /* @__PURE__ */ h("<div><div class=\"mb-1 text-[10px] uppercase tracking-wider text-text-tertiary\">Arguments</div><pre class=\"overflow-x-auto rounded border border-border-subtle bg-bg-base p-2 text-text-secondary\">"), fe = /* @__PURE__ */ h("<div><div class=\"mb-1 text-[10px] uppercase tracking-wider text-text-tertiary\">Result</div><pre class=\"overflow-x-auto rounded border border-border-subtle bg-bg-base p-2 text-text-primary\">"), Q = /* @__PURE__ */ h("<div>"), pe = /* @__PURE__ */ h("<button type=button><div class=\"flex w-full items-center justify-between gap-2\"><span class=\"text-xs font-semibold text-text-primary\"></span></div><div class=\"flex items-center gap-2 font-mono text-[10px] text-text-tertiary\"><span></span><span>·</span><span> ctx"), $ = /* @__PURE__ */ h("<span class=\"rounded-full border border-border-subtle bg-bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] font-medium text-text-secondary\">"), me = /* @__PURE__ */ h("<button type=button class=\"rounded-full border border-border bg-bg-surface px-3 py-1.5 text-xs text-text-secondary transition-colors hover:border-primary-subtle-border hover:bg-primary-subtle-bg hover:text-primary-600 dark:hover:text-primary-300 cursor-pointer\">");
function he(e) {
	let [t, n] = r(!1), i = () => e.role === "user", a = () => e.role === "system", l = () => e.author ? e.author : i() ? "You" : a() ? "System" : "Assistant", d = () => {
		g(e.content).then((e) => {
			e && (n(!0), setTimeout(() => n(!1), 1500));
		});
	};
	var p = K(), h = p.firstChild, y = h.firstChild, b = y.firstChild, x = b.nextSibling, S = x.nextSibling, C = y.nextSibling, w = C.firstChild, T = w.nextSibling, E = h.nextSibling, D = E.firstChild, O = D.nextSibling;
	return u(b, l), u(y, (() => {
		var t = m(() => !!e.timestamp);
		return () => t() ? (() => {
			var t = q();
			return u(t, () => e.timestamp), t;
		})() : void 0;
	})(), x), u(y, (() => {
		var t = m(() => !!e.streaming);
		return () => t() ? J() : void 0;
	})(), S), u(C, (() => {
		var n = m(() => !!(e.showCopy ?? !i()));
		return () => n() ? (() => {
			var e = Y();
			e._$$click = d;
			var n = v();
			return (typeof n == "function" || Array.isArray(n)) && c(() => n, e), u(e, () => t() ? "Copied" : "Copy"), e;
		})() : void 0;
	})(), w), u(C, (() => {
		var t = m(() => !!e.onRegenerate);
		return () => t() ? (() => {
			var t = ne();
			t._$$click = () => e.onRegenerate?.();
			var n = v();
			return (typeof n == "function" || Array.isArray(n)) && c(() => n, t), t;
		})() : void 0;
	})(), T), u(E, () => e.content, D), u(E, (() => {
		var t = m(() => !!e.streaming);
		return () => t() ? X() : void 0;
	})(), O), u(p, (() => {
		var t = m(() => !!e.footer);
		return () => t() ? (() => {
			var t = Z();
			return u(t, () => e.footer), t;
		})() : void 0;
	})(), null), o(() => ({
		e: s(_("flex flex-col gap-1.5 rounded-lg border p-3.5 text-xs", i() ? "border-primary-subtle-border bg-primary-subtle-bg/60 text-text-primary" : a() ? "border-border-subtle bg-bg-surface-2/70 text-text-secondary" : "border-border bg-bg-surface text-text-primary", e.style)),
		t: s(_("inline-flex h-5 items-center rounded-full px-2 font-mono text-[10px] font-semibold", i() ? "bg-primary-500 text-white" : a() ? "border border-border bg-bg-surface text-text-tertiary" : "border border-primary-subtle-border bg-primary-subtle-bg text-primary-600 dark:text-primary-300"))
	}), ({ e, t }, n) => {
		f(p, e, n?.e), f(b, t, n?.t);
	}), p;
}
function ge(e) {
	let [n, a] = r(e.defaultOpen ?? !1);
	var c = re(), l = c.firstChild, p = l.firstChild, h = p.firstChild, g = h.nextSibling;
	return l._$$click = () => a((e) => !e), u(g, () => e.title ?? (e.streaming ? "Thinking..." : "Thought process")), u(p, (() => {
		var t = m(() => !!e.durationLabel);
		return () => t() ? (() => {
			var t = ie(), n = t.firstChild.nextSibling;
			return u(t, () => e.durationLabel, n), t;
		})() : void 0;
	})(), null), u(l, t(y, {
		size: 14,
		get class() {
			return _("text-text-tertiary transition-transform duration-[200ms]", n() ? "rotate-180" : "");
		}
	}), null), u(c, (() => {
		var r = m(() => !!n());
		return () => r() ? (() => {
			var n = ae(), r = n.firstChild, a = r.nextSibling;
			return u(n, (() => {
				var n = m(() => !!(e.steps && e.steps.length > 0));
				return () => n() ? (() => {
					var n = oe();
					return u(n, t(i, {
						get each() {
							return e.steps;
						},
						children: (e) => (() => {
							var t = se();
							return u(t, e), t;
						})()
					})), n;
				})() : void 0;
			})(), r), u(n, () => e.children, a), n;
		})() : void 0;
	})(), null), o(() => ({
		e: s(_("rounded-lg border border-border bg-bg-surface-2/60 text-xs", e.style)),
		t: n() ? "true" : "false",
		a: s(_("h-2 w-2 rounded-full", e.streaming ? "animate-pulse bg-primary-500" : "bg-text-tertiary"))
	}), ({ e, t, a: n }, r) => {
		f(c, e, r?.e), t !== r?.t && d(l, "aria-expanded", t), f(h, n, r?.a);
	}), c;
}
function _e(n) {
	let [i, a] = r(n.defaultOpen ?? !1), c = e(() => n.status === "running" ? {
		label: "Running",
		cls: "border-warning-subtle-border bg-warning-subtle-bg text-warning-subtle-text"
	} : n.status === "error" ? {
		label: "Failed",
		cls: "border-danger-subtle-border bg-danger-subtle-bg text-danger-subtle-text"
	} : {
		label: "Completed",
		cls: "border-success-subtle-border bg-success-subtle-bg text-success-subtle-text"
	}), l = (e) => typeof e == "string" ? e : JSON.stringify(e, null, 2);
	var p = ce(), h = p.firstChild, g = h.firstChild, v = g.firstChild, b = v.nextSibling;
	return h._$$click = () => a((e) => !e), u(v, () => n.toolName), u(b, () => c().label), u(g, (() => {
		var e = m(() => n.durationMs !== void 0);
		return () => e() ? (() => {
			var e = le(), t = e.firstChild;
			return u(e, () => n.durationMs, t), e;
		})() : void 0;
	})(), null), u(h, t(y, {
		size: 14,
		get class() {
			return _("shrink-0 text-text-tertiary transition-transform duration-[200ms]", i() ? "rotate-180" : "");
		}
	}), null), u(p, (() => {
		var e = m(() => !!i());
		return () => e() ? (() => {
			var e = ue(), t = e.firstChild, r = t.nextSibling;
			return u(e, (() => {
				var e = m(() => n.args !== void 0);
				return () => e() ? (() => {
					var e = de(), t = e.firstChild.nextSibling;
					return u(t, () => l(n.args)), e;
				})() : void 0;
			})(), t), u(e, (() => {
				var e = m(() => n.result !== void 0);
				return () => e() ? (() => {
					var e = fe(), t = e.firstChild.nextSibling;
					return u(t, () => l(n.result)), e;
				})() : void 0;
			})(), r), e;
		})() : void 0;
	})(), null), o(() => ({
		e: s(_("overflow-hidden rounded-lg border border-border bg-bg-surface text-xs", n.style)),
		t: i() ? "true" : "false",
		a: s(_("inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium", c().cls))
	}), ({ e, t, a: n }, r) => {
		f(p, e, r?.e), t !== r?.t && d(h, "aria-expanded", t), f(b, n, r?.a);
	}), p;
}
function ve(e) {
	var n = Q();
	return u(n, t(i, {
		get each() {
			return e.models;
		},
		children: (t) => {
			let n = () => e.value === t.id;
			var r = pe(), i = r.firstChild, a = i.firstChild, l = i.nextSibling.firstChild, p = l.nextSibling.nextSibling, h = p.firstChild;
			r._$$click = () => e.onChange(t.id);
			var g = v();
			return (typeof g == "function" || Array.isArray(g)) && c(() => g, r), u(a, () => t.name), u(i, (() => {
				var e = m(() => !!t.badge);
				return () => e() ? (() => {
					var e = $();
					return u(e, () => t.badge), e;
				})() : void 0;
			})(), null), u(l, () => t.provider), u(p, () => t.contextWindow, h), o(() => ({
				e: n() ? "true" : "false",
				t: s(["flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors cursor-pointer", n() ? "border-primary-subtle-border bg-primary-subtle-bg" : "border-border bg-bg-surface hover:border-border-strong hover:bg-bg-surface-2/60"])
			}), ({ e, t }, n) => {
				e !== n?.e && d(r, "aria-pressed", e), f(r, t, n?.t);
			}), r;
		}
	})), o(() => s(_("grid gap-2 sm:grid-cols-2", e.style)), (e, t) => {
		f(n, e, t);
	}), n;
}
function ye(e) {
	var n = Q();
	return u(n, t(i, {
		get each() {
			return e.items;
		},
		children: (t) => (() => {
			var n = me();
			n._$$click = () => e.onSelect(t);
			var r = v();
			return (typeof r == "function" || Array.isArray(r)) && c(() => r, n), u(n, () => t.label), n;
		})()
	})), o(() => s(_("flex flex-wrap gap-2", e.style)), (e, t) => {
		f(n, e, t);
	}), n;
}
p(["click"]);
export { G as AIArtifact, U as AIConfirmation, W as AIContext, he as AIMessage, ve as AIModelSelector, H as AIPlan, V as AISources, ye as AISuggestions, ge as AIThinking, _e as AIToolCall };
