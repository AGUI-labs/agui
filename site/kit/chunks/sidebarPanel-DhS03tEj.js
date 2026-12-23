import { D as e, c as t, d as n, g as r, l as i, o as a, s as o, u as s, y as c } from "./web-eTrTSiU0.js";
import { t as l } from "./emptyMascot-LRl5_6UI.js";
import { t as u } from "./button-DAVRUlz5.js";
import { t as d } from "./spinner-DFt0U6HP.js";
// src/components/_common/sidebarPanel/index.tsx
var f = /* @__PURE__ */ c("<div class=\"border-b border-border-subtle pb-2 flex items-start justify-between gap-2\"><div class=min-w-0><span class=\"text-md font-medium text-text-primary\"></span></div><div class=\"flex items-center gap-2 shrink-0 pt-0.5\"><!><!>"), p = /* @__PURE__ */ c("<div class=\"text-[11px] text-text-tertiary font-mono mt-0.5\">"), m = /* @__PURE__ */ c("<span class=\"text-[11px] px-1.5 py-0.5 rounded font-mono bg-bg-surface-2 text-text-secondary border border-border-subtle\">"), h = /* @__PURE__ */ c("<div class=\"w-full min-h-[calc(100vh-195px)] flex flex-col items-center justify-center gap-3 px-4 text-center select-none\"><p class=\"text-sm text-text-tertiary\">"), g = /* @__PURE__ */ c("<div class=\"p-1 flex items-center justify-center\">"), _ = /* @__PURE__ */ c("<li><div><div><div></div><div class=\"min-w-0 flex-1\"><p></p><!><!>"), v = /* @__PURE__ */ c("<p>"), y = /* @__PURE__ */ c("<div class=\"mt-1 flex items-center flex-wrap gap-1\">"), b = /* @__PURE__ */ c("<div class=\"flex items-center gap-1 shrink-0 ml-2\">");
function x(e) {
	var t = f(), n = t.firstChild, r = n.firstChild, a = n.nextSibling, o = a.firstChild, c = o.nextSibling;
	return i(r, () => e.title), i(n, (() => {
		var t = s(() => !!e.subtitle);
		return () => t() ? (() => {
			var t = p();
			return i(t, () => e.subtitle), t;
		})() : void 0;
	})(), null), i(a, (() => {
		var t = s(() => e.badge !== void 0 && e.badge !== null);
		return () => t() ? (() => {
			var t = m();
			return i(t, () => e.badge), t;
		})() : void 0;
	})(), o), i(a, () => e.children, c), t;
}
function S(t) {
	var n = h(), r = n.firstChild;
	return i(n, () => t.icon ?? e(l, {
		size: 72,
		class: "text-text-tertiary"
	}), r), i(r, () => t.message), n;
}
var C = {
	default: "hover:text-text-primary",
	danger: "hover:text-danger-subtle-text",
	success: "hover:text-success-subtle-text",
	warning: "hover:text-warning-subtle-text",
	info: "hover:text-info-subtle-text"
};
function w(t) {
	let n = () => C[t.variant ?? "default"] ?? "hover:text-text-primary", r = () => !!(t.disabled || t.loading);
	return s(() => s(() => !t.loading)() ? e(u, {
		variant: "ghost",
		size: "icon",
		get title() {
			return t.title;
		},
		get disabled() {
			return r();
		},
		onClick: (e) => !r() && t.onClick?.(e),
		get class() {
			return `${n()} ${r() ? "opacity-30 pointer-events-none" : ""}`;
		},
		get children() {
			return t.children;
		}
	}) : (() => {
		var t = g();
		return i(t, e(d, { size: 13 })), t;
	})());
}
function T(e) {
	var o = _(), c = o.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.nextSibling, m = p.nextSibling;
	return o._$$click = () => e.onClick?.(), i(u, () => e.icon), i(f, () => e.title), i(d, (() => {
		var n = s(() => !!e.subtitle);
		return () => n() ? (() => {
			var n = v();
			return i(n, () => e.subtitle), t(() => `truncate text-xs transition-colors ${e.dimmed ? "text-text-disabled" : "text-text-secondary"}`, (e, t) => {
				a(n, e, t);
			}), n;
		})() : void 0;
	})(), p), i(d, (() => {
		var t = s(() => !!e.badges);
		return () => t() ? (() => {
			var t = y();
			return i(t, () => e.badges), t;
		})() : void 0;
	})(), m), i(c, (() => {
		var t = s(() => !!e.actions);
		return () => t() ? (() => {
			var t = b();
			return t._$$click = (e) => e.stopPropagation(), i(t, () => e.actions), t;
		})() : void 0;
	})(), null), t(() => ({
		e: n([
			e.standalone ? "p-0" : "p-1",
			"cursor-pointer group/row",
			{ "border-b border-border-subtle": !e.isLast }
		]),
		t: `p-2 rounded-md flex items-center justify-between gap-2 ${e.isActive ? "bg-bg-surface-2" : "hover:bg-bg-surface-2/60"}`,
		a: `flex ${e.badges ? "items-start" : "items-center"} gap-3 min-w-0 flex-1`,
		o: n([
			e.standalone ? "h-7 w-7" : "h-8 w-8",
			{ "mt-0.5": !!e.badges },
			"rounded flex items-center justify-center shrink-0 transition-opacity"
		]),
		i: e.color,
		n: e.dimmed ? "0.45" : "1",
		s: `text-sm truncate transition-colors ${e.dimmed ? "text-text-tertiary" : "text-text-primary"}`
	}), ({ e, t, a: n, o: i, i: s, n: d, s: p }, m) => {
		a(o, e, m?.e), a(c, t, m?.t), a(l, n, m?.a), a(u, i, m?.o), s !== m?.i && r(u, "color", s), d !== m?.n && r(u, "opacity", d), a(f, p, m?.s);
	}), o;
}
o(["click"]);
export { w as SidebarActionButton, S as SidebarEmptyState, T as SidebarListItem, x as SidebarPanelHeader };
