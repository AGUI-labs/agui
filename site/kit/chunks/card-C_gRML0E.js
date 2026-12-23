import { D as e, I as t, L as n, S as r, T as i, _ as a, c as o, d as s, i as c, l, m as u, o as d, s as f, t as p, u as m, y as h } from "./web-eTrTSiU0.js";
import { t as g } from "./cn-BcNrc0lC.js";
import { t as _ } from "./lucide-lazy-DiIjrs2z.js";
// src/components/_common/card/index.tsx
var v = /* @__PURE__ */ h("<div>"), y = /* @__PURE__ */ h("<img>"), b = /* @__PURE__ */ h("<div><div><div class=\"flex items-center justify-start gap-3 min-w-0\"><span class=\"text-md font-medium truncate\"></span></div></div><div>"), x = /* @__PURE__ */ h("<div><div class=\"flex items-start justify-between gap-4\"><div class=\"min-w-0 flex-1 space-y-2\"><div class=\"flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-tertiary\"><span class=\"inline-flex items-center gap-1.5\"><span></span></span><span class=\"inline-flex items-center gap-1.5\"><span></span></span></div><h3 class=\"text-xl font-semibold tracking-tight text-text-primary truncate\"></h3><div class=\"inline-flex items-center gap-1.5 text-xs text-text-secondary\"><span class=truncate></span></div><!><!></div><div class=\"shrink-0 text-right space-y-1.5\"><div class=\"text-2xl font-semibold tracking-tight tabular-nums\"></div></div></div><div class=\"mt-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex flex-wrap items-center gap-2\"><button type=button class=\"inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg-base/60 px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-bg-surface-2 transition-colors cursor-pointer\"><span>Edit Event"), S = /* @__PURE__ */ h("<div class=\"flex items-center gap-2 pt-0.5\"><div class=\"flex -space-x-2\">"), C = /* @__PURE__ */ h("<span class=\"inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-bg-surface bg-primary-500/15 text-[10px] font-semibold text-primary-600 dark:text-primary-300\">"), w = /* @__PURE__ */ h("<img class=\"h-6 w-6 rounded-full border-2 border-bg-surface object-cover\">"), T = /* @__PURE__ */ h("<p class=\"text-xs text-text-secondary\"><!><!>"), E = /* @__PURE__ */ h("<span class=\"font-semibold text-text-primary\">"), D = /* @__PURE__ */ h("<span class=text-text-tertiary>"), O = /* @__PURE__ */ h("<div class=pt-0.5><span class=\"inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg-base/70 px-2.5 py-1 text-xs font-medium text-text-secondary\"><span>"), k = /* @__PURE__ */ h("<div class=\"inline-flex items-center justify-end gap-1.5 text-xs text-text-tertiary\"><span></span><span><span>"), A = /* @__PURE__ */ h("<button type=button class=\"inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg-base/60 px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-bg-surface-2 transition-colors cursor-pointer\"><span>Copy Link"), j = /* @__PURE__ */ h("<button type=button class=\"inline-flex items-center gap-1.5 rounded-xl bg-text-primary px-3.5 py-1.5 text-xs font-medium text-bg-base hover:opacity-90 transition-opacity cursor-pointer\"><span>"), M = (e) => {
	var t = v();
	return l(t, () => e?.children), o(() => s(g("rounded-md border border-border-subtle bg-bg-surface-2 text-text-primary", e?.style)), (e, n) => {
		d(t, e, n);
	}), t;
}, N = (r) => {
	let i = n(r, "children", "style", "ref", "as");
	return e(p, t({
		get component() {
			return r?.as || "span";
		},
		get class() {
			return g("", r?.style);
		},
		ref(e) {
			var t = r?.ref;
			typeof t == "function" || Array.isArray(t) ? c(t, e) : r && (r.ref = e);
		}
	}, i, { get children() {
		return r?.children;
	} }));
}, P = (e) => {
	let t = n(e, "style");
	var r = y();
	return a(r, [{ get class() {
		return g("w-6 h-6 flex items-center justify-center rounded-md cursor-pointer", e?.style);
	} }, t], !1), r;
}, F = (e) => {
	let t = () => e.divided ?? !0;
	var n = b(), r = n.firstChild, i = r.firstChild, a = i.firstChild, c = r.nextSibling;
	return l(i, () => e.icon, a), l(a, () => e.title), l(r, () => e.headerAction, null), l(c, () => e.children), o(() => ({
		e: s(g("h-fit rounded bg-bg-surface border border-border-subtle text-text-primary p-3 min-w-0", e.class)),
		t: s(g("flex items-center justify-between gap-3", t() && "border-b pb-3 border-border-subtle")),
		a: s(g("text-text-secondary min-w-0", t() ? "pt-2" : "", e.bodyClass))
	}), ({ e, t, a: i }, a) => {
		d(n, e, a?.e), d(r, t, a?.t), d(c, i, a?.a);
	}), n;
}, I = (t) => {
	let n = () => t.trendDirection ?? "flat", a = () => n() === "up", c = () => n() === "down";
	var f = x(), p = f.firstChild, h = p.firstChild, v = h.firstChild, y = v.firstChild, b = y.firstChild, M = y.nextSibling, N = M.firstChild, P = v.nextSibling, F = P.nextSibling, I = F.firstChild, L = F.nextSibling, R = L.nextSibling, z = h.nextSibling, B = z.firstChild, V = p.nextSibling, H = V.firstChild, U = H.firstChild, W = U.firstChild;
	return l(y, e(_, {
		name: "Calendar",
		size: 13
	}), b), l(b, () => t.date), l(M, e(_, {
		name: "Clock",
		size: 13
	}), N), l(N, () => t.time), l(P, () => t.title), l(F, e(_, {
		name: "MapPin",
		size: 13,
		class: "text-text-tertiary shrink-0"
	}), I), l(I, () => t.location), l(h, (() => {
		var n = m(() => (t.attendees?.length ?? 0) > 0);
		return () => n() ? (() => {
			var n = S(), a = n.firstChild;
			return l(a, e(r, {
				get each() {
					return t.attendees;
				},
				children: (t) => e(i, {
					get when() {
						return t.avatarUrl;
					},
					get fallback() {
						var e = C();
						return l(e, () => t.name.slice(0, 1).toUpperCase()), o(() => t.name, (t) => {
							u(e, "title", t);
						}), e;
					},
					children: (e) => (() => {
						var n = w();
						return o(() => ({
							e: e(),
							t: t.name
						}), ({ e, t }, r) => {
							e !== r?.e && u(n, "src", e), t !== r?.t && u(n, "alt", t);
						}), n;
					})()
				})
			})), l(n, (() => {
				var e = m(() => !!(t.extraAttendeesLabel || t.attendeeSuffix));
				return () => e() ? (() => {
					var e = T(), n = e.firstChild, r = n.nextSibling;
					return l(e, (() => {
						var e = m(() => !!t.extraAttendeesLabel);
						return () => e() ? [(() => {
							var e = E();
							return l(e, () => t.extraAttendeesLabel), e;
						})(), " "] : void 0;
					})(), n), l(e, (() => {
						var e = m(() => !!t.attendeeSuffix);
						return () => e() ? (() => {
							var e = D();
							return l(e, () => t.attendeeSuffix), e;
						})() : void 0;
					})(), r), e;
				})() : void 0;
			})(), null), n;
		})() : void 0;
	})(), L), l(h, (() => {
		var n = m(() => !!t.statusLabel);
		return () => n() ? (() => {
			var n = O(), r = n.firstChild, i = r.firstChild;
			return l(r, e(_, {
				name: "FileText",
				size: 12,
				class: "text-text-tertiary"
			}), i), l(i, () => t.statusLabel), n;
		})() : void 0;
	})(), R), l(B, () => t.amount), l(z, (() => {
		var n = m(() => !!t.trendValue);
		return () => n() ? (() => {
			var n = k(), r = n.firstChild, i = r.nextSibling, s = i.firstChild;
			return l(r, () => t.trendLabel ?? "Today"), l(i, e(_, {
				get name() {
					return a() ? "TrendingUp" : "Minus";
				},
				size: 11
			}), s), l(s, () => t.trendValue), o(() => ["inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium tabular-nums", {
				"border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400": a(),
				"border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400": c(),
				"border-border bg-bg-base/70 text-text-secondary": !a() && !c()
			}], (e, t) => {
				d(i, e, t);
			}), n;
		})() : void 0;
	})(), null), U._$$click = () => t.onEdit?.(), l(U, e(_, {
		name: "Pencil",
		size: 13,
		class: "text-text-secondary"
	}), W), l(H, (() => {
		var n = m(() => !!t.showPublish);
		return () => n() ? (() => {
			var n = A(), r = n.firstChild;
			return n._$$click = () => t.onCopyLink?.(), l(n, e(_, {
				name: "Copy",
				size: 13,
				class: "text-text-secondary"
			}), r), n;
		})() : void 0;
	})(), null), l(V, (() => {
		var n = m(() => !!t.showPublish);
		return () => n() ? (() => {
			var n = j(), r = n.firstChild;
			return n._$$click = () => t.onPublish?.(), l(n, e(_, {
				name: "SquarePen",
				size: 13
			}), r), l(r, () => t.publishLabel ?? "Publish"), n;
		})() : (() => {
			var n = A(), r = n.firstChild;
			return n._$$click = () => t.onCopyLink?.(), l(n, e(_, {
				name: "Copy",
				size: 13,
				class: "text-text-secondary"
			}), r), n;
		})();
	})(), null), o(() => ({
		e: s(g("w-full rounded-2xl border border-border bg-bg-surface p-5 text-text-primary shadow-xs transition-colors", t.class)),
		t: !!a(),
		a: !!c(),
		o: !(a() || c())
	}), ({ e, t, a: n, o: r }, i) => {
		d(f, e, i?.e), t !== i?.t && B.classList.toggle("text-emerald-500", t), n !== i?.a && B.classList.toggle("text-red-500", n), r !== i?.o && B.classList.toggle("text-text-primary", r);
	}), f;
};
f(["click"]);
export { M as Card, P as CardImage, N as CardSubtitle, I as EventCard, F as SectionCard };
