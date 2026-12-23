import { D as e, L as t, T as n, _ as r, l as i, u as a, y as o } from "./web-eTrTSiU0.js";
import { n as s } from "./routing-BVEjGmjX.js";
import { t as c } from "./cn-BcNrc0lC.js";
import { t as l } from "./button-DAVRUlz5.js";
// src/components/_common/emptyState/index.tsx
var u = /* @__PURE__ */ o("<div><p class=\"text-sm font-semibold text-text-primary\"></p><!><!>"), d = /* @__PURE__ */ o("<p class=\"max-w-sm text-xs leading-relaxed text-text-secondary\">"), f = /* @__PURE__ */ o("<div class=\"w-full h-full flex flex-col items-center justify-center text-text-tertiary gap-3 select-none\"><span class=text-sm>"), p = /* @__PURE__ */ o("<div class=\"w-full h-full flex flex-col items-center justify-center text-text-secondary gap-3 p-6 text-center select-none\"><span class=\"text-xs font-mono uppercase tracking-widest text-text-tertiary\">404</span><h2 class=\"text-lg font-medium text-text-primary\"></h2><p class=\"text-sm text-text-secondary max-w-md\"></p><!>");
function m(e) {
	let n = t(e, "title", "description", "class", "children");
	var o = u(), s = o.firstChild, l = s.nextSibling, f = l.nextSibling;
	return r(o, [{ get class() {
		return c("flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-bg-surface/60 px-6 py-8 text-center", e.class);
	} }, n], !0), i(s, () => e.title), i(o, (() => {
		var t = a(() => !!e.description);
		return () => t() ? (() => {
			var t = d();
			return i(t, () => e.description), t;
		})() : void 0;
	})(), l), i(o, () => e.children, f), o;
}
function h(e) {
	var t = f(), n = t.firstChild;
	return i(t, () => e.icon, n), i(n, () => e.message), t;
}
function g(t) {
	let r = s();
	var o = p(), c = o.firstChild, u = c.nextSibling, d = u.nextSibling, f = d.nextSibling;
	return i(o, e(n, {
		get when() {
			return t.icon;
		},
		get children() {
			return t.icon;
		}
	}), c), i(u, () => t.title ?? "Page Not Found"), i(d, () => t.message ?? "The requested resource does not exist or may have been removed."), i(o, (() => {
		var n = a(() => !!t.actionTo);
		return () => n() ? e(l, {
			variant: "secondary",
			size: "sm",
			class: "mt-2",
			onClick: () => r(t.actionTo, { replace: !0 }),
			get children() {
				return t.actionLabel ?? "Go Back";
			}
		}) : void 0;
	})(), f), o;
}
export { h as DetailEmptyState, m as EmptyState, g as NotFoundState };
