import { M as e, c as t, d as n, f as r, g as i, l as a, m as o, o as s, s as c, y as l } from "./web-eTrTSiU0.js";
import { t as u } from "./cn-BcNrc0lC.js";
// src/components/_common/draggable/index.tsx
var d = /* @__PURE__ */ l("<div>");
function f(c) {
	let [l, f] = e(() => c.defaultPosition ?? {
		x: 0,
		y: 0
	}), [p, m] = e(!1), h = () => c.position !== void 0, g = () => h() ? c.position : l(), _, v = null, y = () => {
		if (!c.bounds) return null;
		if (c.bounds !== "parent") return c.bounds;
		let e = _?.parentElement;
		if (!_ || !e) return null;
		let t = e.getBoundingClientRect(), n = _.getBoundingClientRect(), r = g(), i = n.left - t.left - r.x, a = n.top - t.top - r.y;
		return {
			left: -i,
			top: -a,
			right: t.width - n.width - i,
			bottom: t.height - n.height - a
		};
	}, b = (e, t, n) => {
		let r = c.axis ?? "both", i = c.grid && c.grid > 1 ? c.grid : 1, a = r === "y" ? g().x : Math.round(e / i) * i, o = r === "x" ? g().y : Math.round(t / i) * i;
		return n && (n.left !== void 0 && (a = Math.max(n.left, a)), n.right !== void 0 && (a = Math.min(n.right, a)), n.top !== void 0 && (o = Math.max(n.top, o)), n.bottom !== void 0 && (o = Math.min(n.bottom, o))), {
			x: a,
			y: o
		};
	}, x = (e) => {
		if (c.disabled || e.button !== 0 || c.handle && !e.target?.closest(c.handle)) return;
		let t = g();
		v = {
			startX: e.clientX,
			startY: e.clientY,
			origX: t.x,
			origY: t.y,
			bounds: y()
		}, m(!0), c.onDragStart?.(t), e.currentTarget.setPointerCapture(e.pointerId);
	}, S = (e) => {
		if (!v) return;
		let t = b(v.origX + (e.clientX - v.startX), v.origY + (e.clientY - v.startY), v.bounds);
		h() || f(t), c.onDrag?.(t);
	}, C = () => {
		v && (v = null, m(!1), c.onDragEnd?.(g()));
	};
	var w = d();
	return w._$$pointerup = C, w._$$pointermove = S, w._$$pointerdown = x, r(() => (e) => {
		_ = e;
	}, w), a(w, () => c.children), t(() => ({
		e: p() ? "true" : "false",
		t: `translate3d(${g().x}px, ${g().y}px, 0)`,
		a: p() ? "transform" : void 0,
		o: n(u("inline-block touch-none select-none", c.disabled ? "cursor-not-allowed opacity-60" : c.handle ? "cursor-default" : p() ? "cursor-grabbing" : "cursor-grab", c.class))
	}), ({ e, t, a: n, o: r }, a) => {
		e !== a?.e && o(w, "data-dragging", e), t !== a?.t && i(w, "transform", t), n !== a?.a && i(w, "will-change", n), s(w, r, a?.o);
	}), w;
}
c([
	"pointerdown",
	"pointermove",
	"pointerup"
]);
export { f as Draggable };
