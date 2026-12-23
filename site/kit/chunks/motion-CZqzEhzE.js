import { M as e, c as t, d as n, f as r, k as i, l as a, o, s, y as c } from "./web-eTrTSiU0.js";
import { t as l } from "./animate-DhwwFxwE.js";
import { t as u } from "./cn-BcNrc0lC.js";
// src/components/_common/motion/index.tsx
var d = /* @__PURE__ */ c("<div style=perspective:650px><div style=transform-style:preserve-3d>"), f = /* @__PURE__ */ c("<span><!><!><!>"), p = /* @__PURE__ */ c("<div>");
function m(e) {
	let i, s = () => e.maxTilt ?? 16, c = (e) => {
		if (!i) return;
		let t = i.getBoundingClientRect(), n = (e.clientX - t.left) / t.width - .5, r = (e.clientY - t.top) / t.height - .5;
		l(i, {
			rotateX: -r * s(),
			rotateY: n * s()
		}, {
			duration: .12,
			ease: [
				.23,
				1,
				.32,
				1
			]
		});
	}, f = () => {
		i && l(i, {
			rotateX: 0,
			rotateY: 0
		}, {
			type: "spring",
			stiffness: 280,
			damping: 20
		});
	};
	var p = d(), m = p.firstChild;
	m.addEventListener("pointerleave", f), m._$$pointermove = c;
	var h = i;
	return typeof h == "function" || Array.isArray(h) ? r(() => h, m) : i = m, a(m, () => e.children), t(() => n(u("rounded-xl border border-border bg-bg-surface p-5 shadow-lg transition-colors hover:border-border-strong", e.style)), (e, t) => {
		o(m, e, t);
	}), p;
}
function h(r) {
	let [s, c] = e(() => r.value), d;
	i(() => r.value, (e) => {
		let t = s();
		if (t !== e) return d?.stop(), d = l(t, e, {
			duration: r.duration ?? .65,
			ease: [
				.23,
				1,
				.32,
				1
			],
			onUpdate: (e) => c(Math.round(e))
		}), () => d?.stop();
	});
	var p = f(), m = p.firstChild, h = m.nextSibling, g = h.nextSibling;
	return a(p, () => r.prefix ?? "", m), a(p, () => s().toLocaleString(), h), a(p, () => r.suffix ?? "", g), t(() => n(u("font-mono tabular-nums", r.style)), (e, t) => {
		o(p, e, t);
	}), p;
}
function g(e) {
	let i, s = () => e.strength ?? .35, c = (e) => {
		if (!i) return;
		let t = i.getBoundingClientRect(), n = (e.clientX - (t.left + t.width / 2)) * s(), r = (e.clientY - (t.top + t.height / 2)) * s();
		l(i, {
			x: n,
			y: r
		}, {
			duration: .12,
			ease: [
				.23,
				1,
				.32,
				1
			]
		});
	}, d = () => {
		i && l(i, {
			x: 0,
			y: 0
		}, {
			type: "spring",
			stiffness: 320,
			damping: 18
		});
	};
	var f = p();
	f.addEventListener("pointerleave", d), f._$$pointermove = c;
	var m = i;
	return typeof m == "function" || Array.isArray(m) ? r(() => m, f) : i = f, a(f, () => e.children), t(() => n(u("inline-block", e.style)), (e, t) => {
		o(f, e, t);
	}), f;
}
s(["pointermove"]);
export { h as MotionCounter, g as MotionMagnetic, m as MotionTiltCard };
