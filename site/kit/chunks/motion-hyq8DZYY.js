import { a as e, c as t, i as n, l as r, n as i, o as a, r as o, s, t as c } from "./animate-DhwwFxwE.js";
import { B as l } from "./web-eTrTSiU0.js";
// node_modules/motion-dom/dist/es/render/utils/reduced-motion/state.mjs
var u = { current: null }, d = typeof window < "u";
function f() {
	if (d) {
		if (window.matchMedia) {
			let e = window.matchMedia("(prefers-reduced-motion)"), t = () => u.current = e.matches;
			e.addEventListener("change", t), t();
		} else u.current = !1;
	}
}
// node_modules/motion-dom/dist/es/gestures/utils/is-primary-pointer.mjs
var p = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, m = {
	x: !1,
	y: !1
};
function h() {
	return m.x || m.y;
}
// node_modules/motion-dom/dist/es/gestures/utils/setup.mjs
function g(e, t) {
	let n = i(e), r = new AbortController();
	return [
		n,
		{
			passive: !0,
			...t,
			signal: r.signal
		},
		o(() => r.abort())
	];
}
// node_modules/motion-dom/dist/es/gestures/utils/is-node-or-child.mjs
var _ = (e, t) => t ? e === t || _(e, t.parentElement) : !1, v = /* @__PURE__ */ new Set([
	"BUTTON",
	"INPUT",
	"SELECT",
	"TEXTAREA",
	"A"
]);
function y(e) {
	return v.has(e.tagName) || e.isContentEditable === !0;
}
// node_modules/motion-dom/dist/es/gestures/press/utils/state.mjs
var b = /* @__PURE__ */ new WeakSet();
// node_modules/motion-dom/dist/es/gestures/press/utils/keyboard.mjs
function x(e) {
	return (t) => {
		t.key === "Enter" && e(t);
	};
}
function S(e, t) {
	e.dispatchEvent(new PointerEvent("pointer" + t, {
		isPrimary: !0,
		bubbles: !0
	}));
}
var C = (e, t) => {
	let n = !1, r = x(() => {
		n || b.has(e) || (n = !0, S(e, "down"));
	}), i = x(() => {
		n && (n = !1, S(e, "up"));
	});
	e.addEventListener("keydown", r, t), e.addEventListener("keyup", i, t), e.addEventListener("blur", () => {
		e.removeEventListener("keydown", r), e.removeEventListener("keyup", i), n && S(e, "cancel");
	}, {
		...t,
		once: !0
	});
};
// node_modules/motion-dom/dist/es/gestures/press/index.mjs
function w(e) {
	return p(e) && !h();
}
var T = /* @__PURE__ */ new WeakSet(), E = 100, D = 8, O = (e, t, n) => Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY) > n, k = (e) => e.preventDefault();
function A(i, o, c = {}) {
	o = n(o);
	let [l, u, d] = g(i, c), f = /* @__PURE__ */ new WeakMap(), m = (e) => {
		let n = e.currentTarget;
		if (!w(e) || T.has(e)) return;
		c.stopPropagation && T.add(e);
		let { count: i = 1, countTimeout: l = .3, hold: d = 0, repeat: m } = c, g = t.now(), v = r(d), y = r(l), x = f.get(n);
		x?.expire(O(x.event, e, E)) ? x = void 0 : x && (a(x.expire), f.delete(n));
		let S = x ? x.count + 1 : 1, C = S >= i, A = C && (d || m), j = !d, M = 0, N;
		if (b.add(n), x) N = x.handlers;
		else {
			let t = o(n, e);
			N = typeof t == "function" ? { onComplete: t } : t || {};
		}
		C && j && N.onActive?.();
		let P = r(m), F = v || P, I = g + F, L = !0, R = () => {
			if (u.signal.aborted) return a(R);
			let e = Math.min(1 - (I - t.now()) / F, 1);
			L && e < 1 && (e = 0), L = !1, N.onHold?.(e), e < 1 || (j ? N.onRepeat?.(++M) : (j = !0, N.onActive?.()), m ? (L = !0, I += F = P) : a(R));
		}, z = {
			...u,
			capture: !0
		}, B = (r, i) => {
			if (p(r)) {
				if (window.removeEventListener("pointerup", V, z), window.removeEventListener("pointercancel", H, z), window.removeEventListener("pointermove", U, z), n.removeEventListener("contextmenu", k), a(R), b.delete(n), h() && (i = !1), i && !C) {
					let i = t.now(), o = (e) => {
						let s = u.signal.aborted;
						if (s || e === !0 || t.now() - i > y) return a(o), f.delete(n), s || N.onComplete?.(r, { success: !1 }), !0;
					};
					f.set(n, {
						count: S,
						event: e,
						handlers: N,
						expire: o
					}), s.update(o, !0);
				} else N.onComplete?.(r, { success: i && j });
			}
		}, V = (e) => {
			B(e, n === window || n === document || c.useGlobalTarget || _(n, e.target));
		}, H = (e) => {
			B(e, !1);
		}, U = (t) => {
			p(t) && ((m || !j) && O(e, t, D) || i > 1 && h()) && H(t);
		};
		window.addEventListener("pointerup", V, z), window.addEventListener("pointercancel", H, z), (A || i > 1) && window.addEventListener("pointermove", U, z), A && (s.update(R, !0), n.addEventListener("contextmenu", k, {
			...u,
			passive: !1
		}));
	};
	return l.forEach((t) => {
		(c.useGlobalTarget ? window : t).addEventListener("pointerdown", m, u), e(t) && (t.addEventListener("focus", () => C(t, u), u), !y(t) && !t.hasAttribute("tabindex") && (t.tabIndex = 0));
	}), d;
}
// src/utils/motion.ts
var j = [
	.23,
	1,
	.32,
	1
], M = !1;
function N() {
	return typeof window > "u" || (M ||= (f(), !0), !!(u.current || typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches));
}
function P(e, t = () => !0) {
	if (typeof window > "u") return () => {};
	let n, r = A(e, (e) => {
		if (!t() || N()) return;
		let r = performance.now();
		return n?.stop(), n = c(e, { scale: .94 }, {
			duration: .08,
			ease: j
		}), () => {
			let t = performance.now() - r;
			n?.stop(), n = t < 85 ? c(e, { scale: [.95, 1] }, {
				type: "spring",
				duration: .28,
				bounce: .25
			}) : c(e, { scale: 1 }, {
				type: "spring",
				duration: .26,
				bounce: .2
			});
		};
	});
	return () => {
		n?.stop(), r();
	};
}
function F(e = () => !0) {
	let t;
	return l(() => {
		if (t) return P(t, e);
	}), (e) => {
		t = e;
	};
}
function I() {
	let e;
	return l(() => {
		if (!e || typeof window > "u") return;
		let t = !1, n, r = requestAnimationFrame(() => {
			!t && e && (n = N() ? c(e, { opacity: [0, 1] }, {
				duration: .1,
				ease: j
			}) : c(e, {
				opacity: [0, 1],
				scale: [.8, 1]
			}, {
				type: "spring",
				duration: .26,
				bounce: .25
			}));
		});
		return () => {
			t = !0, cancelAnimationFrame(r), n?.stop();
		};
	}), (t) => {
		e = t;
	};
}
function L() {
	let e;
	return l(() => {
		if (!e || typeof window > "u") return;
		let t = !1, n, r = requestAnimationFrame(() => {
			!t && e && (n = N() ? c(e, { opacity: [0, 1] }, {
				duration: .12,
				ease: j
			}) : c(e, {
				opacity: [0, 1],
				y: [8, 0]
			}, {
				duration: .22,
				ease: j
			}));
		});
		return () => {
			t = !0, cancelAnimationFrame(r), n?.stop();
		};
	}), (t) => {
		e = t;
	};
}
function R(e, t, n, r) {
	if (typeof window > "u") return () => {};
	let i, a, o = 0;
	e.open && r instanceof SVGElement && (r.style.transform = "rotate(180deg)");
	let s = (e) => {
		i?.stop(), i = c(r, { rotate: e ? 180 : 0 }, N() ? { duration: 0 } : {
			type: "spring",
			duration: .28,
			bounce: .2
		});
	}, l = () => {
		n.style.height = "", n.style.opacity = "", n.style.transform = "", n.style.willChange = "", n.style.contain = "";
	}, u = (t) => {
		if (!N()) {
			if (e.open) {
				t.preventDefault();
				let r = ++o;
				a?.stop(), s(!1);
				let i = n.getBoundingClientRect().height || n.scrollHeight;
				n.style.willChange = "height, opacity", n.style.contain = "layout style", n.style.height = `${i}px`, a = c(n, {
					height: "0px",
					opacity: 0
				}, {
					duration: .18,
					ease: j
				}), a.finished.then(() => {
					r === o && (e.open = !1, l());
				});
			} else o++;
		}
	}, d = () => {
		if (o++, s(e.open), a?.stop(), !e.open || N()) {
			l();
			return;
		}
		let t = n.scrollHeight;
		n.style.willChange = "height, opacity", n.style.contain = "layout style", a = c(n, {
			height: ["0px", `${t}px`],
			opacity: [0, 1]
		}, {
			duration: .22,
			ease: j
		}), a.finished.then(() => {
			e.open && l();
		});
	}, f = P(r);
	return t.addEventListener("click", u), e.addEventListener("toggle", d), () => {
		o++, t.removeEventListener("click", u), e.removeEventListener("toggle", d), i?.stop(), a?.stop(), f();
	};
}
function z(e, t) {
	let n = N();
	return c(e, { opacity: t ? [0, 1] : [1, 0] }, {
		duration: n ? .08 : t ? .2 : .16,
		ease: j
	});
}
function B(e, t, n = 28) {
	if (N()) return c(e, { opacity: t ? [0, 1] : [1, 0] }, {
		duration: .1,
		ease: j
	});
	e instanceof HTMLElement && (e.style.willChange = "transform, opacity");
	let r = t ? c(e, {
		opacity: [0, 1],
		y: [n, 0]
	}, {
		type: "spring",
		duration: .3,
		bounce: .12
	}) : c(e, {
		opacity: [1, 0],
		y: [0, n]
	}, {
		duration: .16,
		ease: j
	});
	return r.finished.then(() => {
		e instanceof HTMLElement && (e.style.willChange = "");
	}), r;
}
function V(e, t) {
	if (N()) return c(e, { opacity: t ? [0, 1] : [1, 0] }, {
		duration: .1,
		ease: j
	});
	e instanceof HTMLElement && (e.style.willChange = "transform, opacity");
	let n = t ? c(e, {
		opacity: [0, 1],
		scale: [.97, 1],
		y: [6, 0]
	}, {
		type: "spring",
		duration: .24,
		bounce: .1
	}) : c(e, {
		opacity: [1, 0],
		scale: [1, .97],
		y: [0, 4]
	}, {
		duration: .14,
		ease: j
	});
	return n.finished.then(() => {
		e instanceof HTMLElement && (e.style.willChange = "");
	}), n;
}
function H(e, t) {
	if (N()) return c(e, { opacity: t ? [0, 1] : [1, 0] }, {
		duration: .08,
		ease: j
	});
	e instanceof HTMLElement && (e.style.willChange = "transform, opacity");
	let n = t ? c(e, {
		opacity: [0, 1],
		scale: [.97, 1],
		y: [-3, 0]
	}, {
		duration: .15,
		ease: j
	}) : c(e, {
		opacity: [1, 0],
		scale: [1, .97],
		y: [0, -3]
	}, {
		duration: .11,
		ease: j
	});
	return n.finished.then(() => {
		e instanceof HTMLElement && (e.style.willChange = "");
	}), n;
}
export { R as a, I as c, B as i, F as l, V as n, P as o, H as r, L as s, z as t };
