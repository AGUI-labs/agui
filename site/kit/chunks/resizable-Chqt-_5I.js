import { B as e, D as t, F as n, L as r, M as i, O as a, P as o, _ as s, c, d as l, f as u, k as d, l as f, o as p, u as m, y as h, z as g } from "./web-eTrTSiU0.js";
import { t as _ } from "./cn-BcNrc0lC.js";
// src/components/_common/resizable/context.ts
var v = a(null);
function y() {
	let e = n(v);
	if (!e) throw Error("ResizablePanel and ResizableHandle must be used inside <ResizablePanelGroup>");
	return e;
}
// src/components/_common/resizable/index.tsx
var b = /* @__PURE__ */ h("<div>"), x = /* @__PURE__ */ h("<div><div aria-hidden=true>"), S = /* @__PURE__ */ h("<div><svg width=10 height=10 viewBox=\"0 0 24 24\"fill=currentColor aria-hidden=true><circle cx=9 cy=6 r=1.6></circle><circle cx=15 cy=6 r=1.6></circle><circle cx=9 cy=12 r=1.6></circle><circle cx=15 cy=12 r=1.6></circle><circle cx=9 cy=18 r=1.6></circle><circle cx=15 cy=18 r=1.6>");
function C(e, t, n) {
	return Math.min(n, Math.max(t, e));
}
function w(e) {
	if (e.length === 0) return [];
	let t = e.map((e) => e.defaultSize), n = t.reduce((e, t) => e + (t ?? 0), 0), r = t.filter((e) => e === void 0).length, i = Math.max(0, 100 - n), a = r > 0 ? i / r : 100 / e.length, o = t.map((e) => e === void 0 ? a : e), s = o.reduce((e, t) => e + t, 0) || 100;
	return o.map((e) => e / s * 100);
}
function T(e) {
	let n = r(e, "direction", "orientation", "autoSaveId", "onLayout", "children", "class", "style"), [a, o] = i([]), c = [], [l, p] = i([]), [m, h] = i(null), y, x, S = () => e.orientation ?? e.direction ?? "horizontal", T = (t) => {
		if (!e.autoSaveId || typeof localStorage > "u") return null;
		try {
			let n = localStorage.getItem(`solidui-resizable:${e.autoSaveId}`);
			if (!n) return null;
			let r = JSON.parse(n);
			if (Array.isArray(r) && r.length === t && r.every((e) => typeof e == "number")) return r;
		} catch {}
		return null;
	}, E = (t) => {
		if (e.autoSaveId && typeof localStorage < "u") try {
			localStorage.setItem(`solidui-resizable:${e.autoSaveId}`, JSON.stringify(t));
		} catch {}
	};
	d(() => a(), (e) => {
		if (e.length === 0) {
			p([]);
			return;
		}
		let t = T(e.length) ?? w(e);
		p(t);
	});
	let D = (t, n, r) => {
		let i = a(), o = t, s = t + 1;
		if (o < 0 || s >= i.length) return;
		let c = i[o], l = i[s], u = (r[o] ?? 50) + (r[s] ?? 50), d = c.collapsible() ? c.collapsedSize() : c.minSize(), f = Math.min(c.maxSize(), u - (l.collapsible() ? l.collapsedSize() : l.minSize())), m = l.collapsible() ? l.collapsedSize() : l.minSize(), h = Math.min(l.maxSize(), u - d), g = C((r[o] ?? 50) + n, d, Math.max(d, f)), _ = u - g;
		_ < m ? (_ = m, g = u - _) : _ > h && (_ = h, g = u - _), c.collapsible() && g < c.minSize() * .65 && (g = c.collapsedSize(), _ = u - g), l.collapsible() && _ < l.minSize() * .65 && (_ = l.collapsedSize(), g = u - _);
		let v = [...r], y = v[o], b = v[s];
		v[o] = g, v[s] = _, p(v), E(v), e.onLayout?.(v), g !== y && (c.onResize?.(g), c.collapsible() && (g <= c.collapsedSize() + .01 && y > c.collapsedSize() + .01 ? c.onCollapse?.() : g > c.collapsedSize() + .01 && y <= c.collapsedSize() + .01 && c.onExpand?.())), _ !== b && (l.onResize?.(_), l.collapsible() && (_ <= l.collapsedSize() + .01 && b > l.collapsedSize() + .01 ? l.onCollapse?.() : _ > l.collapsedSize() + .01 && b <= l.collapsedSize() + .01 && l.onExpand?.()));
	};
	return g(() => {
		x?.();
	}), t(v, {
		value: {
			direction: S,
			registerPanel: (e) => {
				let t = -1;
				return o((n) => {
					let r = n.findIndex((t) => t.id === e.id);
					return r === -1 ? (t = n.length, [...n, e]) : (t = r, n);
				}), t;
			},
			unregisterPanel: (e) => {
				o((t) => t.filter((t) => t.id !== e));
			},
			registerHandle: (e) => {
				let t = c.indexOf(e);
				return t === -1 ? (c.push(e), c.length - 1) : t;
			},
			unregisterHandle: (e) => {
				let t = c.indexOf(e);
				t !== -1 && c.splice(t, 1);
			},
			getPanelSize: (e, t) => {
				let n = a().findIndex((t) => t.id === e);
				return n === -1 ? t ?? 50 : l()[n] ?? a()[n]?.defaultSize ?? t ?? 50;
			},
			startDrag: (e, t, n) => {
				if (!y) return;
				x?.();
				let r = y.getBoundingClientRect(), i = S() === "horizontal", a = i ? r.width : r.height;
				if (a <= 0) return;
				let o = [...l()];
				h(e);
				let s = document.body.style.userSelect, c = document.body.style.cursor;
				document.body.style.userSelect = "none", document.body.style.cursor = i ? "col-resize" : "row-resize";
				let u = (r) => {
					let s = (i ? r.clientX - t : r.clientY - n) / a * 100;
					D(e, s, o);
				}, d = () => {
					h(null), document.body.style.userSelect = s, document.body.style.cursor = c, window.removeEventListener("pointermove", u), window.removeEventListener("pointerup", d), window.removeEventListener("pointercancel", d), x = void 0;
				};
				window.addEventListener("pointermove", u), window.addEventListener("pointerup", d), window.addEventListener("pointercancel", d), x = d;
			},
			nudgeHandle: (e, t) => {
				D(e, t, [...l()]);
			},
			resetHandle: (e) => {
				let t = w(a());
				if (t.length === 0) return;
				let n = [...l()], r = e, i = e + 1;
				if (r < 0 || i >= t.length) return;
				let o = (t[r] ?? 50) + (t[i] ?? 50), s = ((n[r] ?? 50) + (n[i] ?? 50)) * ((t[r] ?? 50) / (o || 100)) - (n[r] ?? 50);
				D(e, s, n);
			},
			activeHandleIndex: m
		},
		get children() {
			var t = b();
			s(t, [{
				get "data-panel-group-direction"() {
					return S();
				},
				get class() {
					return _("flex h-full w-full overflow-hidden", S() === "vertical" ? "flex-col" : "flex-row", e.class, e.style);
				}
			}, n], !0);
			var r = y;
			return typeof r == "function" || Array.isArray(r) ? u(() => r, t) : y = t, f(t, () => e.children), t;
		}
	});
}
function E(t) {
	let n = r(t, "defaultSize", "minSize", "maxSize", "collapsible", "collapsedSize", "onCollapse", "onExpand", "onResize", "children", "class", "style"), i = y(), a = `panel-${o()}`;
	e(() => (i.registerPanel({
		id: a,
		defaultSize: t.defaultSize,
		minSize: () => t.minSize ?? 10,
		maxSize: () => t.maxSize ?? 100,
		collapsible: () => !!t.collapsible,
		collapsedSize: () => t.collapsedSize ?? 0,
		onCollapse: t.onCollapse,
		onExpand: t.onExpand,
		onResize: t.onResize
	}), () => i.unregisterPanel(a)));
	let c = () => i.getPanelSize(a, t.defaultSize);
	var l = b();
	return s(l, [{
		"data-panel-id": a,
		get style() {
			return {
				"flex-basis": `${c()}%`,
				"flex-grow": 0,
				"flex-shrink": 0
			};
		},
		get class() {
			return _("min-h-0 min-w-0 overflow-auto", t.class, t.style);
		}
	}, n], !0), f(l, () => t.children), l;
}
function D(t) {
	let n = r(t, "withHandle", "disabled", "class", "style", "onKeyDown", "onPointerDown"), a = y(), u = `handle-${o()}`, [d, h] = i(0);
	e(() => {
		let e = a.registerHandle(u);
		return h(e), () => a.unregisterHandle(u);
	});
	let g = () => a.direction() === "horizontal", v = () => a.activeHandleIndex() === d(), b = (e) => {
		if (t.disabled) return;
		let n = e.shiftKey ? 10 : 2, r = d();
		g() ? e.key === "ArrowLeft" ? (e.preventDefault(), a.nudgeHandle(r, -n)) : e.key === "ArrowRight" && (e.preventDefault(), a.nudgeHandle(r, n)) : e.key === "ArrowUp" ? (e.preventDefault(), a.nudgeHandle(r, -n)) : e.key === "ArrowDown" && (e.preventDefault(), a.nudgeHandle(r, n)), (e.key === "Enter" || e.key === " ") && (e.preventDefault(), a.resetHandle(r));
	};
	var C = x(), w = C.firstChild;
	return s(C, [{
		role: "separator",
		get tabindex() {
			return t.disabled ? -1 : 0;
		},
		get "aria-orientation"() {
			return a.direction();
		},
		get "aria-disabled"() {
			return t.disabled ? "true" : void 0;
		},
		get "data-resize-handle-active"() {
			return v() ? "true" : void 0;
		},
		onPointerDown: (e) => {
			t.disabled || (e.preventDefault(), a.startDrag(d(), e.clientX, e.clientY));
		},
		onDblClick: () => {
			t.disabled || a.resetHandle(d());
		},
		onKeyDown: b,
		get class() {
			return _("group relative flex shrink-0 items-center justify-center select-none transition-colors duration-[150ms] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:bg-primary-500", g() ? "w-px cursor-col-resize" : "h-px w-full cursor-row-resize", v() ? "bg-primary-500" : "bg-border hover:bg-primary-500/70", t.disabled ? "opacity-40 pointer-events-none" : "", t.class, t.style);
		}
	}, n], !0), f(C, (() => {
		var e = m(() => !!t.withHandle);
		return () => e() ? (() => {
			var e = S(), t = e.firstChild;
			return c(() => ({
				e: l(_("z-20 flex items-center justify-center rounded-sm border transition-[transform,border-color,background-color] duration-[150ms] ease-[var(--ease-out)]", g() ? "h-6 w-3.5" : "h-3.5 w-6", v() ? "scale-110 border-primary-500 bg-primary-subtle-bg text-primary-500" : "border-border bg-bg-surface text-text-tertiary group-hover:scale-105 group-hover:border-border-strong group-hover:text-text-primary")),
				t: l(g() ? "" : "rotate-90")
			}), ({ e: n, t: r }, i) => {
				p(e, n, i?.e), p(t, r, i?.t);
			}), e;
		})() : void 0;
	})(), null), c(() => l(_("absolute z-10", g() ? "inset-y-0 -left-1.5 -right-1.5" : "inset-x-0 -top-1.5 -bottom-1.5")), (e, t) => {
		p(w, e, t);
	}), C;
}
export { D as ResizableHandle, E as ResizablePanel, T as ResizablePanelGroup, T as default, y as useResizable };
