import { D as e, S as t, T as n, c as r, d as i, l as a, o, s, u as c, y as l } from "./web-eTrTSiU0.js";
import { t as u } from "./cn-BcNrc0lC.js";
import { t as d } from "./lucide-lazy-DiIjrs2z.js";
// src/components/_common/activity/index.tsx
var f = /* @__PURE__ */ l("<div role=feed aria-label=Activity>"), p = /* @__PURE__ */ l("<div class=\"relative flex gap-3 pb-6 last:pb-0\"><span></span><div class=\"min-w-0 flex-1 pt-0.5\"><div class=\"flex items-start justify-between gap-2\"><div class=min-w-0><span class=\"font-medium text-text-primary\"></span> <span class=\"text-xs text-text-tertiary\"></span></div></div><p class=\"text-sm text-text-secondary\"></p><!><!><!>"), m = /* @__PURE__ */ l("<span aria-hidden=true class=\"absolute left-4 top-9 bottom-0 w-px -translate-x-1/2 bg-border-subtle\">"), h = /* @__PURE__ */ l("<span aria-label=Unread class=\"mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500\">"), g = /* @__PURE__ */ l("<div class=\"mt-2 rounded-xl bg-bg-surface-2 px-3.5 py-2.5 text-sm text-text-primary\">"), _ = /* @__PURE__ */ l("<div class=\"mt-2 flex items-center gap-4\"><button type=button class=\"cursor-pointer rounded-full bg-text-primary px-4 py-1.5 text-sm font-medium text-bg-surface hover:opacity-90\"></button><button type=button class=\"cursor-pointer text-sm font-medium text-text-secondary hover:text-text-primary\">"), v = /* @__PURE__ */ l("<div class=\"mt-2 flex items-center gap-2.5 rounded-xl bg-bg-surface-2 px-3 py-2.5\"><span class=\"min-w-0 flex-1 truncate text-sm text-text-primary\"></span><span class=\"shrink-0 text-xs text-text-tertiary\"></span><button type=button aria-label=\"File actions\"class=\"shrink-0 cursor-pointer rounded-md p-1 text-text-tertiary hover:bg-bg-surface-3 hover:text-text-primary\">"), y = {
	add: "Plus",
	comment: "MessageSquare",
	file: "FileText",
	mention: "AtSign",
	reaction: "Heart",
	status: "CircleCheck"
}, b = {
	add: "green",
	comment: "pink",
	file: "green",
	mention: "blue",
	reaction: "red",
	status: "amber"
}, x = {
	green: "bg-emerald-500/15 text-emerald-500",
	pink: "bg-pink-500/15 text-pink-500",
	blue: "bg-blue-500/15 text-blue-500",
	amber: "bg-amber-500/15 text-amber-500",
	red: "bg-red-500/15 text-red-500",
	neutral: "bg-bg-surface-3 text-text-secondary"
};
function S(s) {
	var l = f();
	return a(l, e(t, {
		get each() {
			return s.items;
		},
		children: (t, l) => {
			let f = t.iconTone ?? b[t.type], S = t.icon ?? y[t.type], C = () => l() === s.items.length - 1;
			var w = p(), T = w.firstChild, E = T.nextSibling, D = E.firstChild, O = D.firstChild.firstChild, k = O.nextSibling.nextSibling, A = D.nextSibling, j = A.nextSibling, M = j.nextSibling, N = M.nextSibling;
			return a(w, (() => {
				var e = c(() => !C());
				return () => e() ? m() : void 0;
			})(), T), a(T, e(d, {
				name: S,
				size: 14
			})), a(O, () => t.author), a(k, () => t.timestamp), a(D, (() => {
				var e = c(() => !!t.unread);
				return () => e() ? h() : void 0;
			})(), null), a(A, () => t.description), a(E, (() => {
				var e = c(() => !!t.message);
				return () => e() ? (() => {
					var e = g();
					return a(e, () => t.message), e;
				})() : void 0;
			})(), j), a(E, (() => {
				var e = c(() => !!t.showActions);
				return () => e() ? (() => {
					var e = _(), n = e.firstChild, r = n.nextSibling;
					return n._$$click = () => s.onReply?.(t), a(n, () => s.replyLabel ?? "Replay"), r._$$click = () => s.onDismiss?.(t), a(r, () => s.dismissLabel ?? "Dismiss"), e;
				})() : void 0;
			})(), M), a(E, e(n, {
				get when() {
					return t.file;
				},
				children: (n) => (() => {
					var r = v(), i = r.firstChild, o = i.nextSibling, c = o.nextSibling;
					return a(r, e(d, {
						name: "File",
						size: 16,
						class: "shrink-0 text-text-tertiary"
					}), i), a(i, () => n().name), a(o, () => n().size), c._$$click = () => s.onFileMenu?.(t), a(c, e(d, {
						name: "MoreHorizontal",
						size: 14
					})), r;
				})()
			}), N), r(() => i(u("relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full", x[f])), (e, t) => {
				o(T, e, t);
			}), w;
		}
	})), r(() => i(u("mx-auto flex w-full max-w-md flex-col", s.class)), (e, t) => {
		o(l, e, t);
	}), l;
}
s(["click"]);
export { S as Activity, S as default };
