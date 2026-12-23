import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { B as t, D as n, I as r, L as i, M as a, S as o, c as s, d as c, j as l, l as u, n as d, o as f, t as p, u as m, y as h } from "./web-eTrTSiU0.js";
import { n as g, t as _ } from "./store-CJbNikdD.js";
import { t as v } from "./cn-BcNrc0lC.js";
// src/components/_common/sooner/sooner.tsx
var y = /* @__PURE__ */ h("<div data-animated role=status aria-live=polite><div class=\"flex items-center gap-2.5 flex-1 min-w-0\"><span aria-hidden=true></span><div class=\"flex-1 min-w-0\">"), b = /* @__PURE__ */ h("<span>"), x = /* @__PURE__ */ h("<div aria-label=Notifications>"), S = /* @__PURE__ */ h("<div class=pointer-events-auto>"), C = {
	"top-left": "top-4 left-4 items-start",
	"top-right": "top-4 right-4 items-end",
	"top-center": "top-4 left-1/2 -translate-x-1/2 items-center",
	"bottom-left": "bottom-4 left-4 items-start",
	"bottom-right": "bottom-4 right-4 items-end",
	"bottom-center": "bottom-4 left-1/2 -translate-x-1/2 items-center"
}, w = {
	default: "bg-bg-surface text-text-primary border border-border",
	success: "bg-bg-surface text-success-subtle-text border border-success-subtle-border",
	error: "bg-bg-surface text-danger-subtle-text border border-danger-subtle-border",
	warning: "bg-bg-surface text-warning-subtle-text border border-warning-subtle-border",
	info: "bg-bg-surface text-info-subtle-text border border-info-subtle-border"
}, T = (e) => {
	let t = i(e, "children", "as", "style", "onClick");
	return n(p, r({
		get component() {
			return e.as ?? "button";
		},
		get onClick() {
			return e.onClick;
		},
		get class() {
			return v("mt-1 text-xs underline underline-offset-2 opacity-80 hover:opacity-100 transition-opacity cursor-pointer", e.style);
		}
	}, t, { get children() {
		return e.children;
	} }));
}, E = (e) => {
	let [n, r] = a(!1);
	t(() => {
		let e = 0, t = requestAnimationFrame(() => {
			e = requestAnimationFrame(() => r(!0));
		});
		return () => {
			cancelAnimationFrame(t), cancelAnimationFrame(e);
		};
	});
	let i = () => w[e.sooner.variant ?? "default"], o = () => e.isBottom ? "opacity-0 translate-y-5 scale-[0.94] blur-[2px]" : "opacity-0 -translate-y-5 scale-[0.94] blur-[2px]", l = () => {
		switch (e.sooner.variant) {
			case "success": return "bg-emerald-500";
			case "error": return "bg-red-500";
			case "warning": return "bg-amber-500";
			case "info": return "bg-sky-500";
			default: return "bg-text-tertiary";
		}
	};
	var d = y(), p = d.firstChild.firstChild, h = p.nextSibling;
	return u(h, (() => {
		var t = m(() => typeof e.sooner.content == "string");
		return () => t() ? (() => {
			var t = b();
			return u(t, () => e.sooner.content), t;
		})() : e.sooner.content;
	})()), s(() => ({
		e: c(v("relative flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs font-medium shadow-lg backdrop-blur-sm", "min-w-[260px] max-w-sm w-full", "transition-[opacity,transform,filter] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity]", i(), n() ? "opacity-100 translate-y-0 scale-100 blur-0" : o())),
		t: c(v("h-2 w-2 shrink-0 rounded-full", l()))
	}), ({ e, t }, n) => {
		f(d, e, n?.e), f(p, t, n?.t);
	}), d;
}, D = (e) => {
	let t = () => C[e.position ?? "top-right"], r = () => (e.position ?? "top-right").startsWith("bottom");
	return typeof document < "u" ? n(d, {
		get mount() {
			return document.body;
		},
		get children() {
			var i = x();
			return u(i, n(o, {
				get each() {
					return g.sooner;
				},
				children: (e) => (() => {
					var t = S();
					return u(t, n(E, {
						sooner: e,
						get isBottom() {
							return r();
						}
					})), t;
				})()
			})), s(() => c(v("pointer-events-none fixed z-[110] flex flex-col gap-2", t(), e.class)), (e, t) => {
				f(i, e, t);
			}), i;
		}
	}) : void 0;
}, O = /* @__PURE__ */ e({
	SoonerAction: () => T,
	createSooner: () => k
}), k = (e = "top-right") => ({
	triggerSooner: (e, t = "default", n) => {
		typeof e == "string" ? _({
			content: e,
			variant: t,
			duration: n
		}) : l((r) => {
			_({
				content: e(),
				variant: t,
				duration: n
			}, r);
		});
	},
	SoonerComponent: () => n(D, { position: e })
});
export { O as n, k as t };
