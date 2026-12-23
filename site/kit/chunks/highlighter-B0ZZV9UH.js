import { A as e, B as t, D as n, M as r, S as i, c as a, d as o, f as s, g as c, l, m as u, o as d, s as f, u as p, y as m } from "./web-eTrTSiU0.js";
import { t as h } from "./cn-BcNrc0lC.js";
import { t as g } from "./createOutsideClick-DZOsfv1f.js";
import { t as _ } from "./lucide-lazy-DiIjrs2z.js";
// src/components/_common/highlighter/index.tsx
var v = /* @__PURE__ */ m("<div><div role=textbox aria-multiline=true aria-label=\"Highlightable text content\"contentEditable class=\"w-full max-w-2xl rounded-xl px-4 py-2 leading-relaxed text-text-primary focus:outline-none\"style=outline:none>"), y = /* @__PURE__ */ m("<div role=toolbar aria-label=\"Text highlighter toolbar\"class=\"relative flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-bg-surface px-2 py-1.5 shadow-lg\"><button type=button class=\"inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-pink-400 to-fuchsia-400 px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:brightness-105 active:scale-95 transition-all cursor-pointer\"><span>Ask AI</span></button><div class=relative><button type=button aria-label=\"Font family\"class=\"inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-text-primary hover:bg-bg-surface-2 transition-colors cursor-pointer\"><span></span></button></div><div class=relative><button type=button aria-label=\"Font size\"class=\"inline-flex items-center gap-1 rounded-lg bg-bg-surface-2 px-2.5 py-1 text-xs font-medium text-text-primary hover:bg-bg-surface-3 transition-colors cursor-pointer\"><span></span></button></div><div class=relative><button type=button aria-label=\"Highlight color\"></button></div><span class=\"mx-0.5 h-4 w-px bg-border-subtle\"aria-hidden=true></span><div class=\"flex items-center gap-0.5\"></div><span class=\"mx-0.5 h-4 w-px bg-border-subtle\"aria-hidden=true></span><div class=\"flex items-center gap-0.5 rounded-lg bg-bg-surface-2/80 p-0.5\">"), b = /* @__PURE__ */ m("<div role=menu aria-label=\"Font options\"class=\"absolute left-0 top-9 z-40 w-44 rounded-xl border border-border bg-bg-surface-2 p-1 shadow-xl\">"), x = /* @__PURE__ */ m("<button type=button role=menuitem>"), ee = /* @__PURE__ */ m("<div role=menu aria-label=\"Font size options\"class=\"absolute left-0 top-9 z-40 w-24 rounded-xl border border-border bg-bg-surface-2 p-1 shadow-xl\">"), S = /* @__PURE__ */ m("<div role=menu aria-label=\"Highlight color options\"class=\"absolute left-1/2 top-9 z-40 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-bg-surface-2 p-1.5 shadow-xl\">"), C = /* @__PURE__ */ m("<div class=relative><button type=button>"), w = /* @__PURE__ */ m("<span role=tooltip class=\"pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-bg-surface px-2.5 py-1 text-[11px] font-medium text-text-primary shadow-md\">"), te = /* @__PURE__ */ m("<button type=button>"), T = [
	{
		label: "Inter · Regular",
		family: "Inter, system-ui, sans-serif",
		weight: "400"
	},
	{
		label: "Inter · Medium",
		family: "Inter, system-ui, sans-serif",
		weight: "500"
	},
	{
		label: "Inter · Semibold",
		family: "Inter, system-ui, sans-serif",
		weight: "600"
	},
	{
		label: "Serif · Regular",
		family: "Georgia, serif",
		weight: "400"
	},
	{
		label: "Mono · Regular",
		family: "ui-monospace, monospace",
		weight: "400"
	}
], ne = [
	"12px",
	"14px",
	"16px",
	"18px",
	"20px"
], E = {
	blue: {
		swatch: "from-sky-400 to-blue-500",
		markBg: "rgba(59, 130, 246, 0.18)",
		markText: "#2563eb"
	},
	amber: {
		swatch: "from-amber-300 to-amber-500",
		markBg: "rgba(245, 158, 11, 0.22)",
		markText: "#b45309"
	},
	emerald: {
		swatch: "from-emerald-400 to-emerald-600",
		markBg: "rgba(16, 185, 129, 0.18)",
		markText: "#047857"
	},
	rose: {
		swatch: "from-rose-400 to-pink-500",
		markBg: "rgba(244, 63, 94, 0.18)",
		markText: "#be123c"
	},
	violet: {
		swatch: "from-violet-400 to-purple-600",
		markBg: "rgba(139, 92, 246, 0.18)",
		markText: "#6d28d9"
	}
}, D = [
	"blue",
	"amber",
	"emerald",
	"rose",
	"violet"
];
function O(e, t) {
	if (typeof document < "u" && typeof document.execCommand == "function") try {
		document.execCommand(e, !1, t);
	} catch {}
}
function k(f) {
	let m, [k, A] = r(f.initialFont ?? "Inter · Regular"), [j, re] = r(f.initialSize ?? "14px"), [M, N] = r(f.initialColor ?? "blue"), [P, F] = r(f.initialAlign ?? "left"), [I, L] = r(/* @__PURE__ */ new Set()), [ie, R] = r(""), [ae, z] = r(!1), [B, V] = r(null), [H, U] = r(!1), [W, G] = r(!1), [K, q] = r(!1), [oe, se] = r(), [ce, le] = r(), [ue, de] = r(), [fe, pe] = r(), [me, J] = r(), [he, ge] = r();
	g(H, oe, ce, () => U(!1)), g(W, ue, fe, () => G(!1)), g(K, me, he, () => q(!1)), t(() => {
		m && f.initialHtml && (m.innerHTML = f.initialHtml);
	});
	let Y = e(() => T.find((e) => e.label === k()) ?? T[0]), _e = e(() => !!f.alwaysShowToolbar || ae()), X = () => {
		if (typeof window > "u" || !m) return;
		let e = window.getSelection();
		if (!e || e.isCollapsed || !m.contains(e.anchorNode)) {
			z(!1), R("");
			return;
		}
		let t = e.toString().trim();
		R(t), z(t.length > 0);
	}, ve = (e) => {
		if (N(e), q(!1), typeof window > "u" || !m) return;
		let t = window.getSelection();
		if (!t || t.isCollapsed || t.rangeCount === 0 || !m.contains(t.anchorNode)) return;
		let n = E[e], r = t.getRangeAt(0), i = document.createElement("mark");
		i.style.backgroundColor = n.markBg, i.style.color = n.markText, i.style.borderRadius = "4px", i.style.padding = "1px 4px";
		try {
			let e = r.extractContents();
			i.appendChild(e), r.insertNode(i), t.removeAllRanges(), f.onChange?.(m.innerHTML);
		} catch {
			O("hiliteColor", n.markBg), f.onChange?.(m.innerHTML);
		}
	}, ye = (e) => {
		let t = new Set(I());
		t.has(e) ? t.delete(e) : t.add(e), L(t), O(e), m && f.onChange?.(m.innerHTML);
	}, Z = (e) => I().has(e);
	var Q = v(), $ = Q.firstChild;
	return l(Q, (() => {
		var e = p(() => !!_e());
		return () => e() ? (() => {
			var e = y(), t = e.firstChild, r = t.firstChild, c = t.nextSibling, m = c.firstChild, h = m.firstChild, g = c.nextSibling, v = g.firstChild, O = v.firstChild, N = g.nextSibling, I = N.firstChild, L = N.nextSibling.nextSibling, R = L.nextSibling.nextSibling;
			return t._$$click = () => f.onAskAi?.(ie()), l(t, n(_, {
				name: "Sparkles",
				size: 12
			}), r), m._$$click = () => {
				G(!1), q(!1), U((e) => !e);
			}, s(() => (e) => se(e), m), l(h, k), l(m, n(_, {
				name: "ChevronDown",
				size: 12,
				class: "text-text-tertiary"
			}), null), l(c, (() => {
				var e = p(() => !!H());
				return () => e() ? (() => {
					var e = b();
					return s(() => (e) => le(e), e), l(e, n(i, {
						each: T,
						children: (e) => (() => {
							var t = x();
							return t._$$click = () => {
								A(e.label), U(!1);
							}, l(t, () => e.label), a(() => o(["w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer", k() === e.label ? "bg-bg-surface font-semibold text-text-primary" : "text-text-secondary hover:bg-bg-surface-3 hover:text-text-primary"]), (e, n) => {
								d(t, e, n);
							}), t;
						})()
					})), e;
				})() : void 0;
			})(), null), v._$$click = () => {
				U(!1), q(!1), G((e) => !e);
			}, s(() => (e) => de(e), v), l(O, j), l(v, n(_, {
				name: "ChevronDown",
				size: 12,
				class: "text-text-tertiary"
			}), null), l(g, (() => {
				var e = p(() => !!W());
				return () => e() ? (() => {
					var e = ee();
					return s(() => (e) => pe(e), e), l(e, n(i, {
						each: ne,
						children: (e) => (() => {
							var t = x();
							return t._$$click = () => {
								re(e), G(!1);
							}, l(t, e), a(() => o(["w-full rounded-lg px-2.5 py-1 text-left font-mono text-xs transition-colors cursor-pointer", j() === e ? "bg-bg-surface font-semibold text-text-primary" : "text-text-secondary hover:bg-bg-surface-3 hover:text-text-primary"]), (e, n) => {
								d(t, e, n);
							}), t;
						})()
					})), e;
				})() : void 0;
			})(), null), I._$$click = () => {
				U(!1), G(!1), q((e) => !e);
			}, s(() => (e) => J(e), I), l(N, (() => {
				var e = p(() => !!K());
				return () => e() ? (() => {
					var e = S();
					return s(() => (e) => ge(e), e), l(e, n(i, {
						each: D,
						children: (e) => (() => {
							var t = x();
							return t._$$click = () => ve(e), u(t, "aria-label", `Highlight ${e}`), a(() => o([
								"h-5 w-5 rounded-full bg-gradient-to-b transition-transform hover:scale-110 cursor-pointer",
								E[e].swatch,
								M() === e ? "ring-2 ring-text-primary ring-offset-1 ring-offset-bg-surface-2" : ""
							]), (e, n) => {
								d(t, e, n);
							}), t;
						})()
					})), e;
				})() : void 0;
			})(), null), l(L, n(i, {
				each: [
					{
						key: "bold",
						label: "B",
						tip: "Bold: ⌘ + B",
						textClass: "font-bold"
					},
					{
						key: "italic",
						label: "I",
						tip: "Italic: ⌘ + I",
						textClass: "italic font-serif"
					},
					{
						key: "underline",
						label: "U",
						tip: "Underline: ⌘ + U",
						textClass: "underline"
					}
				],
				children: (e) => (() => {
					var t = C(), n = t.firstChild;
					return l(t, (() => {
						var t = p(() => B() === e.tip);
						return () => t() ? (() => {
							var t = w();
							return l(t, () => e.tip), t;
						})() : void 0;
					})(), n), n._$$click = () => ye(e.key), n.addEventListener("mouseleave", () => V((t) => t === e.tip ? null : t)), n.addEventListener("mouseenter", () => V(e.tip)), l(n, () => e.label), a(() => ({
						e: e.tip,
						t: Z(e.key) ? "true" : "false",
						a: o([
							"inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs transition-colors cursor-pointer",
							Z(e.key) ? "bg-bg-surface-2 text-text-primary shadow-xs border border-border-subtle" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary",
							e.textClass
						])
					}), ({ e, t, a: r }, i) => {
						e !== i?.e && u(n, "aria-label", e), t !== i?.t && u(n, "aria-pressed", t), d(n, r, i?.a);
					}), t;
				})()
			})), l(R, n(i, {
				each: [
					{
						id: "left",
						icon: "AlignLeft",
						label: "Align left"
					},
					{
						id: "center",
						icon: "AlignCenter",
						label: "Align center"
					},
					{
						id: "right",
						icon: "AlignRight",
						label: "Align right"
					}
				],
				children: (e) => (() => {
					var t = te();
					return t._$$click = () => F(e.id), l(t, n(_, {
						get name() {
							return e.icon;
						},
						size: 13
					})), a(() => ({
						e: e.label,
						t: P() === e.id ? "true" : "false",
						a: o(["inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer", P() === e.id ? "bg-bg-surface text-text-primary shadow-xs" : "text-text-tertiary hover:text-text-primary"])
					}), ({ e, t: n, a: r }, i) => {
						e !== i?.e && u(t, "aria-label", e), n !== i?.t && u(t, "aria-pressed", n), d(t, r, i?.a);
					}), t;
				})()
			})), a(() => ({
				e: H() ? "true" : "false",
				t: W() ? "true" : "false",
				a: K() ? "true" : "false",
				o: o(["h-6 w-6 rounded-full bg-gradient-to-b shadow-xs ring-2 ring-bg-surface transition-transform hover:scale-105 cursor-pointer", E[M()].swatch])
			}), ({ e, t, a: n, o: r }, i) => {
				e !== i?.e && u(m, "aria-expanded", e), t !== i?.t && u(v, "aria-expanded", t), n !== i?.a && u(I, "aria-expanded", n), d(I, r, i?.o);
			}), e;
		})() : void 0;
	})(), $), $._$$input = () => m && f.onChange?.(m.innerHTML), $._$$keyup = X, $._$$mouseup = X, s(() => (e) => {
		m = e;
	}, $), a(() => ({
		e: o(h("w-full flex flex-col items-center gap-5", f.class)),
		t: Y().family,
		a: Y().weight,
		o: j(),
		i: P() === "left",
		n: P() === "center",
		s: P() === "right"
	}), ({ e, t, a: n, o: r, i, n: a, s: o }, s) => {
		d(Q, e, s?.e), t !== s?.t && c($, "font-family", t), n !== s?.a && c($, "font-weight", n), r !== s?.o && c($, "font-size", r), i !== s?.i && $.classList.toggle("text-left", i), a !== s?.n && $.classList.toggle("text-center", a), o !== s?.s && $.classList.toggle("text-right", o);
	}), Q;
}
f([
	"mouseup",
	"keyup",
	"input",
	"click"
]);
export { k as Highlighter, k as default };
