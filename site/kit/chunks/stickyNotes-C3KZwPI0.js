import { A as e, D as t, M as n, P as r, S as i, T as a, b as o, c as s, d as c, f as l, g as u, k as d, l as f, m as p, o as m, s as h, u as g, y as _ } from "./web-eTrTSiU0.js";
import { t as v } from "./cn-BcNrc0lC.js";
import { t as y } from "./lucide-lazy-DiIjrs2z.js";
// src/components/_common/stickyNotes/index.tsx
var b = /* @__PURE__ */ _("<div><div role=region aria-label=\"Sticky notes canvas\"><!><!><!>"), x = /* @__PURE__ */ _("<div data-sticky-toolbar class=\"flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-bg-surface-2/60 px-3.5 py-2.5 text-xs\"><div class=\"flex items-center gap-2\"><span class=\"font-semibold text-text-primary\">Sticky Notes</span><span class=\"rounded-full border border-border bg-bg-surface px-2 py-0.5 font-mono text-[11px] text-text-secondary\"></span></div><div class=\"flex items-center gap-1.5\"><button type=button><span></span></button><button type=button class=\"inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-bg-surface text-text-secondary hover:text-text-primary transition-colors cursor-pointer\">"), S = /* @__PURE__ */ _("<div data-sticky-pin class=\"absolute z-20 -translate-x-1/2 -translate-y-1/2\"><button type=button>"), C = /* @__PURE__ */ _("<div role=dialog><div class=\"flex items-start justify-between gap-2\"><div class=\"flex items-center gap-1.5 min-w-0\"><span></span><p class=\"truncate text-xs font-semibold text-text-primary\"></p></div><div class=\"flex items-center gap-1 shrink-0\"><button type=button class=\"inline-flex h-6 w-6 items-center justify-center rounded-md text-text-tertiary hover:bg-bg-surface-2 hover:text-emerald-500 transition-colors cursor-pointer\"></button><button type=button class=\"inline-flex h-6 w-6 items-center justify-center rounded-md text-text-tertiary hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer\"></button></div></div><p></p><div class=\"mt-2.5 flex items-center justify-between border-t border-border-subtle pt-2 text-[10px] text-text-tertiary\"><span></span><span>"), w = /* @__PURE__ */ _("<div data-sticky-composer class=\"absolute z-50 -translate-x-1/2 -translate-y-1/2\"><span></span><div><div class=\"mb-2 flex items-center justify-between\"><span class=\"text-[11px] font-semibold text-text-primary\">New Sticky Note</span><button type=button aria-label=\"Cancel note\"class=\"text-text-tertiary hover:text-text-primary cursor-pointer\"></button></div><input type=text placeholder=\"Title (optional)\"class=\"mb-1.5 w-full rounded-lg border border-border bg-bg-base/70 px-2.5 py-1 text-xs text-text-primary placeholder:text-text-tertiary focus:border-primary-500 focus:outline-none\"><textarea rows=2 placeholder=\"Write feedback or note...\"class=\"w-full resize-none rounded-lg border border-border bg-bg-base/70 px-2.5 py-1.5 text-xs text-text-primary placeholder:text-text-tertiary focus:border-primary-500 focus:outline-none\"></textarea><div class=\"mt-2 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-1\"></div><button type=button class=\"rounded-lg bg-text-primary px-3 py-1 text-[11px] font-medium text-bg-base hover:opacity-90 cursor-pointer\">Add"), ee = /* @__PURE__ */ _("<button type=button>"), T = {
	amber: {
		pin: "bg-amber-400 text-amber-950 ring-amber-400/30",
		badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
		cardBorder: "border-amber-500/30",
		dot: "bg-amber-400"
	},
	sky: {
		pin: "bg-sky-500 text-white ring-sky-500/30",
		badge: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
		cardBorder: "border-sky-500/30",
		dot: "bg-sky-500"
	},
	emerald: {
		pin: "bg-emerald-500 text-white ring-emerald-500/30",
		badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
		cardBorder: "border-emerald-500/30",
		dot: "bg-emerald-500"
	},
	rose: {
		pin: "bg-rose-500 text-white ring-rose-500/30",
		badge: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
		cardBorder: "border-rose-500/30",
		dot: "bg-rose-500"
	},
	violet: {
		pin: "bg-violet-500 text-white ring-violet-500/30",
		badge: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
		cardBorder: "border-violet-500/30",
		dot: "bg-violet-500"
	}
}, E = [
	"amber",
	"sky",
	"emerald",
	"rose",
	"violet"
];
function D(h) {
	let _, D, [O, k] = n([]), [A, j] = n(!0), [M, N] = n(!0), [P, F] = n(null), [I, L] = n(null), [R, z] = n(""), [B, V] = n(""), [H, U] = n("amber");
	d(() => h.notes, (e) => {
		e !== void 0 && k(e);
	}), d(() => h.addOnClick, (e) => {
		e !== void 0 && j(e);
	});
	let W = e(() => h.notes ?? O()), G = (e) => {
		let t = e(W());
		h.notes === void 0 && k(t), h.onChange?.(t);
	}, K = (e) => {
		if (!A() || !M() || !_ || e.target?.closest("[data-sticky-pin], [data-sticky-composer], [data-sticky-toolbar]")) return;
		let t = _.getBoundingClientRect(), n = t.width || 1, r = t.height || 1, i = Math.min(94, Math.max(6, (e.clientX - t.left) / n * 100)), a = Math.min(92, Math.max(8, (e.clientY - t.top) / r * 100));
		L({
			x: i,
			y: a
		}), z(""), V(""), requestAnimationFrame(() => D?.focus());
	}, q = () => {
		let e = I(), t = B().trim(), n = R().trim();
		if (!e || !t && !n) return;
		let i = {
			id: `note-${r()}`,
			x: Number(e.x.toFixed(2)),
			y: Number(e.y.toFixed(2)),
			title: n || "Note",
			content: t || n,
			author: h.defaultAuthor ?? "You",
			createdAt: "Just now",
			color: H(),
			resolved: !1
		};
		G((e) => [...e, i]), h.onAddNote?.(i), L(null), z(""), V("");
	}, J = (e) => {
		G((t) => t.filter((t) => t.id !== e)), h.onDeleteNote?.(e), P() === e && F(null);
	}, Y = (e) => {
		G((t) => t.map((t) => t.id === e ? {
			...t,
			resolved: !t.resolved
		} : t)), h.onToggleResolve?.(e);
	};
	var X = b(), Z = X.firstChild, Q = Z.firstChild, $ = Q.nextSibling, te = $.nextSibling;
	return f(X, (() => {
		var e = g(() => !!(h.showToolbar ?? !0));
		return () => e() ? (() => {
			var e = x(), n = e.firstChild, r = n.firstChild, i = r.nextSibling, a = n.nextSibling.firstChild, o = a.firstChild, l = a.nextSibling;
			return f(n, t(y, {
				name: "StickyNote",
				size: 14,
				class: "text-amber-500"
			}), r), f(i, () => W().length), a._$$click = () => j((e) => !e), f(a, t(y, {
				name: "MessageSquarePlus",
				size: 12
			}), o), f(o, () => A() ? "Click anywhere to pin" : "Add Note"), l._$$click = () => N((e) => !e), f(l, t(y, {
				get name() {
					return M() ? "Eye" : "EyeOff";
				},
				size: 13
			})), s(() => ({
				e: A() ? "true" : "false",
				t: c(["inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer", A() ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300" : "border-border bg-bg-surface text-text-secondary hover:text-text-primary"]),
				a: M() ? "Hide notes" : "Show notes"
			}), ({ e, t, a: n }, r) => {
				e !== r?.e && p(a, "aria-pressed", e), m(a, t, r?.t), n !== r?.a && p(l, "aria-label", n);
			}), e;
		})() : void 0;
	})(), Z), Z._$$click = K, l(() => (e) => {
		_ = e;
	}, Z), f(Z, () => h.children, Q), f(Z, (() => {
		var e = g(() => !!M());
		return () => e() ? t(i, {
			get each() {
				return W();
			},
			children: (e, n) => {
				let r = () => T[e.color ?? "amber"], i = () => P() === e.id, a = () => e.x > 62, o = () => e.y < 38;
				var l = S(), d = l.firstChild;
				return l.addEventListener("mouseleave", () => F((t) => t === e.id ? null : t)), l.addEventListener("mouseenter", () => F(e.id)), d._$$click = (t) => {
					t.stopPropagation(), F((t) => t === e.id ? null : e.id);
				}, d.addEventListener("focus", () => F(e.id)), f(d, (() => {
					var r = g(() => !e.resolved);
					return () => r() ? g(() => n() + 1) : t(y, {
						name: "Check",
						size: 12
					});
				})()), f(l, (() => {
					var n = g(() => !!i());
					return () => n() ? (() => {
						var n = C(), i = n.firstChild, l = i.firstChild, u = l.firstChild, d = u.nextSibling, h = l.nextSibling.firstChild, g = h.nextSibling, _ = i.nextSibling, b = _.nextSibling.firstChild, x = b.nextSibling;
						return f(d, () => e.title ?? "Note"), h._$$click = (t) => {
							t.stopPropagation(), Y(e.id);
						}, f(h, t(y, {
							name: "Check",
							size: 12
						})), g._$$click = (t) => {
							t.stopPropagation(), J(e.id);
						}, f(g, t(y, {
							name: "Trash2",
							size: 12
						})), f(_, () => e.content), f(b, () => e.author ?? "Teammate"), f(x, () => e.createdAt ?? "Just now"), s(() => ({
							e: e.title ?? "Note details",
							t: c([
								"absolute z-40 w-64 rounded-xl border bg-bg-surface p-3 text-left shadow-xl",
								r().cardBorder,
								a() ? "right-0" : "left-0",
								o() ? "top-9" : "bottom-9"
							]),
							a: c(v("h-2 w-2 shrink-0 rounded-full", r().dot)),
							o: e.resolved ? "Reopen note" : "Resolve note",
							i: `Delete note ${e.title ?? ""}`,
							n: c(["mt-1.5 text-xs leading-relaxed text-text-secondary", e.resolved ? "line-through opacity-70" : ""])
						}), ({ e, t, a: r, o: i, i: a, n: o }, s) => {
							e !== s?.e && p(n, "aria-label", e), m(n, t, s?.t), m(u, r, s?.a), i !== s?.o && p(h, "aria-label", i), a !== s?.i && p(g, "aria-label", a), m(_, o, s?.n);
						}), n;
					})() : void 0;
				})(), null), s(() => ({
					e: `${e.x}%`,
					t: `${e.y}%`,
					a: `Sticky note ${n() + 1}: ${e.title ?? e.content}`,
					o: c([
						"flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold shadow-md ring-4 transition-transform hover:scale-110 cursor-pointer",
						r().pin,
						e.resolved ? "opacity-60" : ""
					])
				}), ({ e, t, a: n, o: r }, i) => {
					e !== i?.e && u(l, "left", e), t !== i?.t && u(l, "top", t), n !== i?.a && p(d, "aria-label", n), m(d, r, i?.o);
				}), l;
			}
		}) : void 0;
	})(), $), f(Z, t(a, {
		get when() {
			return I();
		},
		children: (e) => {
			let n = () => e().x > 60, r = () => e().y < 55;
			var a = w(), d = a.firstChild, h = d.nextSibling, g = h.firstChild, _ = g.firstChild.nextSibling, v = g.nextSibling, b = v.nextSibling, x = b.nextSibling.firstChild, S = x.nextSibling;
			return a._$$click = (e) => e.stopPropagation(), f(d, t(y, {
				name: "Plus",
				size: 13
			})), _._$$click = () => L(null), f(_, t(y, {
				name: "X",
				size: 13
			})), v._$$input = (e) => z(e.currentTarget.value), l(() => (e) => {
				D = e;
			}, v), b._$$keydown = (e) => {
				(e.metaKey || e.ctrlKey) && e.key === "Enter" ? (e.preventDefault(), q()) : e.key === "Escape" && L(null);
			}, b._$$input = (e) => V(e.currentTarget.value), f(x, t(i, {
				each: E,
				children: (e) => (() => {
					var t = ee();
					return t._$$click = () => U(e), p(t, "aria-label", `Color ${e}`), s(() => c([
						"h-4 w-4 rounded-full transition-transform cursor-pointer",
						T[e].dot,
						H() === e ? "scale-115 ring-2 ring-text-primary ring-offset-1 ring-offset-bg-surface" : "opacity-70 hover:opacity-100"
					]), (e, n) => {
						m(t, e, n);
					}), t;
				})()
			})), S._$$click = q, s(() => ({
				e: `${e().x}%`,
				t: `${e().y}%`,
				a: c(["flex h-7 w-7 items-center justify-center rounded-full shadow-md ring-4 animate-pulse", T[H()].pin]),
				o: c([
					"absolute z-50 w-64 rounded-xl border border-border bg-bg-surface p-3 shadow-2xl",
					n() ? "right-0" : "left-0",
					r() ? "top-9" : "bottom-9"
				]),
				i: R(),
				n: B(),
				s: o()
			}), ({ e, t, a: n, o: r, i, n: o, s }, c) => {
				e !== c?.e && u(a, "left", e), t !== c?.t && u(a, "top", t), m(d, n, c?.a), m(h, r, c?.o), i === c?.i && s || (v.value = i ?? ""), o === c?.n && s || (b.value = o ?? "");
			}), a;
		}
	}), te), s(() => ({
		e: c(v("w-full overflow-hidden rounded-2xl border border-border bg-bg-surface text-text-primary shadow-sm", h.class)),
		t: c(["relative min-h-[280px] w-full select-none", A() && M() ? "cursor-crosshair" : ""])
	}), ({ e, t }, n) => {
		m(X, e, n?.e), m(Z, t, n?.t);
	}), X;
}
h([
	"click",
	"input",
	"keydown"
]);
export { D as StickyNotes, D as default };
