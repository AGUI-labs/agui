import { B as e, D as t, F as n, L as r, M as i, O as a, _ as o, c as s, d as c, f as l, g as u, k as d, l as f, m as p, n as m, o as h, r as g, s as _, u as v, y, z as b } from "./web-eTrTSiU0.js";
import { t as x } from "./createFloatingPopper-D6Gph84w.js";
import { t as S } from "./cn-BcNrc0lC.js";
import { t as C } from "./menuKeyboardNav-BGB4Xwqq.js";
import { o as w } from "./motion-hyq8DZYY.js";
// src/components/_common/contextMenu/context.ts
var T = a(null);
function E() {
	let e = n(T);
	if (!e) throw Error("ContextMenu subcomponents must be used inside <ContextMenu>");
	return e;
}
var D = a(null), O = a(null);
function k() {
	let e = n(O);
	if (!e) throw Error("ContextMenuSubTrigger and ContextMenuSubContent must be used inside <ContextMenuSub>");
	return e;
}
// src/components/_common/contextMenu/index.tsx
var A = /* @__PURE__ */ y("<div>"), j = /* @__PURE__ */ y("<div role=menu data-animated style=position:fixed>"), M = /* @__PURE__ */ y("<button type=button role=menuitem>"), N = /* @__PURE__ */ y("<button type=button role=menuitemcheckbox><span class=\"flex h-3.5 w-3.5 shrink-0 items-center justify-center text-primary-500\"></span><span class=\"flex-1 truncate\">"), P = /* @__PURE__ */ y("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><polyline points=\"20 6 9 17 4 12\">"), F = /* @__PURE__ */ y("<div role=group>"), I = /* @__PURE__ */ y("<button type=button role=menuitemradio><span class=\"flex h-3.5 w-3.5 shrink-0 items-center justify-center\"></span><span class=\"flex-1 truncate\">"), L = /* @__PURE__ */ y("<span class=\"h-1.5 w-1.5 rounded-full bg-primary-500\">"), R = /* @__PURE__ */ y("<button type=button role=menuitem aria-haspopup=menu><span class=truncate></span><svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round class=\"text-text-tertiary shrink-0\"aria-hidden=true><path d=\"m9 18 6-6-6-6\">"), z = /* @__PURE__ */ y("<div role=menu data-context-submenu=true data-animated>"), B = /* @__PURE__ */ y("<div role=separator>"), V = /* @__PURE__ */ y("<span>"), H = (e) => {
	let [n, r] = i(!1), [a, o] = i({
		x: 0,
		y: 0
	}), [s, c] = i(), l = () => e.open === void 0 ? n() : e.open, u = (t) => {
		e.open === void 0 && r(t), e.onOpenChange?.(t);
	}, f = (e, t) => {
		o({
			x: e,
			y: t
		}), u(!0);
	}, p = () => u(!1);
	return d(() => l(), (e) => {
		if (!e || typeof document > "u") return;
		let t = (e) => {
			e.key === "Escape" && (e.stopPropagation(), p());
		}, n = (e) => {
			let t = e.target;
			if (!t) return;
			let n = s();
			n && n.contains(t) || t instanceof Element && t.closest("[data-context-submenu=\"true\"]") || p();
		};
		return document.addEventListener("keydown", t), document.addEventListener("pointerdown", n, !0), () => {
			document.removeEventListener("keydown", t), document.removeEventListener("pointerdown", n, !0);
		};
	}), t(T, {
		value: {
			isOpen: l,
			point: a,
			openAt: f,
			close: p,
			content: s,
			setContent: c
		},
		get children() {
			return e.children;
		}
	});
};
function U(e) {
	let t = r(e, "disabled", "children", "class", "style", "onContextMenu", "onPointerDown", "onPointerUp", "onPointerCancel"), n = E(), i;
	b(() => {
		clearTimeout(i);
	});
	var a = A();
	return o(a, [{
		onContextMenu: (t) => {
			e.disabled || (t.preventDefault(), n.openAt(t.clientX, t.clientY), typeof e.onContextMenu == "function" && e.onContextMenu(t));
		},
		onPointerDown: (t) => {
			if (e.disabled || t.pointerType !== "touch") return;
			let r = t.clientX, a = t.clientY;
			clearTimeout(i), i = setTimeout(() => n.openAt(r, a), 500);
		},
		onPointerUp: () => clearTimeout(i),
		onPointerCancel: () => clearTimeout(i),
		get class() {
			return S("select-none", e.class, e.style);
		}
	}, t], !0), f(a, () => e.children), a;
}
function W(e) {
	let n = E(), [r, a] = i(!1), [o, g] = i(!1), [_, y] = i({
		x: 0,
		y: 0
	}), [b, x] = i(), w;
	return d(() => n.isOpen(), (e) => {
		if (e) {
			a(!0);
			let e = requestAnimationFrame(() => g(!0));
			return () => cancelAnimationFrame(e);
		}
		g(!1);
		let t = setTimeout(() => {
			a(!1), n.setContent(void 0);
		}, 170);
		return () => clearTimeout(t);
	}), d(() => [
		r(),
		n.isOpen(),
		n.point()
	], ([e, t, n]) => {
		if (!e || !t || typeof window > "u") return;
		let r = () => {
			if (!w) {
				y(n);
				return;
			}
			let e = w.getBoundingClientRect(), t = Math.max(8, window.innerWidth - e.width - 8), r = Math.max(8, window.innerHeight - e.height - 8);
			y({
				x: Math.min(Math.max(8, n.x), t),
				y: Math.min(Math.max(8, n.y), r)
			});
		};
		r();
		let i = requestAnimationFrame(r);
		return () => cancelAnimationFrame(i);
	}), d(() => [
		r(),
		n.isOpen(),
		b()
	], ([e, t, n]) => {
		if (e && t && n) return C(n);
	}), v(() => v(() => !!(r() && typeof document < "u"))() ? t(m, {
		get mount() {
			return document.body;
		},
		get children() {
			var t = j();
			return l(() => (e) => {
				w = e, x(e), n.setContent(e);
			}, t), f(t, () => e.children), s(() => ({
				e: n.isOpen() ? "open" : "closed",
				t: `${_().x}px`,
				a: `${_().y}px`,
				o: c(S("z-[110] min-w-[210px] rounded-lg border border-border-strong bg-bg-surface p-1.5 text-text-primary transition-[opacity,transform] duration-[160ms] ease-[var(--ease-out)] origin-top-left", o() ? "opacity-100 scale-100" : "opacity-0 scale-[0.95] pointer-events-none", e.class, e.style))
			}), ({ e, t: n, a: r, o: i }, a) => {
				e !== a?.e && p(t, "data-state", e), n !== a?.t && u(t, "left", n), r !== a?.a && u(t, "top", r), h(t, i, a?.o);
			}), t;
		}
	}) : void 0);
}
function G(t) {
	let n = E(), r;
	e(() => {
		if (r) return w(r, () => !t.disabled);
	});
	var i = M();
	i._$$click = (e) => {
		t.disabled || (t.onSelect?.(), t.onClick?.(e), n.close());
	};
	var a = r;
	return typeof a == "function" || Array.isArray(a) ? l(() => a, i) : r = i, f(i, () => t.children), s(() => ({
		e: t.disabled,
		t: c(S("flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed", t.inset ? "pl-7" : "", t.variant === "destructive" ? "text-danger-subtle-text hover:bg-danger-subtle-bg" : "text-text-primary hover:bg-bg-surface-2 focus:bg-bg-surface-2", t.class))
	}), ({ e, t }, n) => {
		e !== n?.e && p(i, "disabled", e), h(i, t, n?.t);
	}), i;
}
function K(t) {
	let n = E(), r;
	e(() => {
		if (r) return w(r, () => !t.disabled);
	});
	var i = N(), a = i.firstChild, o = a.nextSibling;
	i._$$click = () => {
		t.disabled || (t.onCheckedChange?.(!t.checked), n.close());
	};
	var u = r;
	return typeof u == "function" || Array.isArray(u) ? l(() => u, i) : r = i, f(a, (() => {
		var e = v(() => !!t.checked);
		return () => e() ? P() : void 0;
	})()), f(o, () => t.children), s(() => ({
		e: t.checked ? "true" : "false",
		t: t.disabled,
		a: c(S("flex w-full items-center gap-2 rounded-md py-1.5 pr-2.5 pl-2 text-left text-xs text-text-primary transition-colors hover:bg-bg-surface-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed", t.class))
	}), ({ e, t, a: n }, r) => {
		e !== r?.e && p(i, "aria-checked", e), t !== r?.t && p(i, "disabled", t), h(i, n, r?.a);
	}), i;
}
function q(e) {
	let [n, r] = i(e.defaultValue ?? "");
	return t(D, {
		value: {
			value: () => e.value === void 0 ? n() : e.value,
			onValueChange: (t) => {
				e.value === void 0 && r(t), e.onValueChange?.(t);
			}
		},
		get children() {
			var t = F();
			return f(t, () => e.children), t;
		}
	});
}
function J(t) {
	let r = E(), i = n(D), a, o = () => i?.value() === t.value;
	e(() => {
		if (a) return w(a, () => !t.disabled);
	});
	var u = I(), d = u.firstChild, m = d.nextSibling;
	u._$$click = () => {
		t.disabled || (i?.onValueChange(t.value), r.close());
	};
	var g = a;
	return typeof g == "function" || Array.isArray(g) ? l(() => g, u) : a = u, f(d, (() => {
		var e = v(() => !!o());
		return () => e() ? L() : void 0;
	})()), f(m, () => t.children), s(() => ({
		e: o() ? "true" : "false",
		t: t.disabled,
		a: c(S("flex w-full items-center gap-2 rounded-md py-1.5 pr-2.5 pl-2 text-left text-xs text-text-primary transition-colors hover:bg-bg-surface-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed", t.class))
	}), ({ e, t, a: n }, r) => {
		e !== r?.e && p(u, "aria-checked", e), t !== r?.t && p(u, "disabled", t), h(u, n, r?.a);
	}), u;
}
var Y = (e) => {
	let [n, r] = i(!1), [a, o] = i(), [s, c] = i(), l, u = () => clearTimeout(l);
	return b(() => u()), t(O, {
		value: {
			isOpen: n,
			open: () => {
				u(), r(!0);
			},
			close: () => {
				u(), r(!1);
			},
			scheduleClose: () => {
				u(), l = setTimeout(() => r(!1), 140);
			},
			cancelClose: u,
			trigger: a,
			content: s,
			setTrigger: o,
			setContent: c
		},
		get children() {
			return e.children;
		}
	});
};
function X(e) {
	let t = k();
	var n = R(), r = n.firstChild;
	return n._$$click = (e) => {
		e.stopPropagation(), t.isOpen() ? t.close() : t.open();
	}, g(n, "mouseleave", t.scheduleClose), g(n, "mouseenter", t.open), l(() => (e) => t.setTrigger(e), n), f(r, () => e.children), s(() => ({
		e: t.isOpen() ? "true" : "false",
		t: c(S("flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-text-primary transition-colors hover:bg-bg-surface-2 cursor-pointer", e.inset ? "pl-7" : "", t.isOpen() ? "bg-bg-surface-2" : "", e.class))
	}), ({ e, t }, r) => {
		e !== r?.e && p(n, "aria-expanded", e), h(n, t, r?.t);
	}), n;
}
function Z(e) {
	let n = k(), [r, a] = i(!1), [o, u] = i(!1), [p, _] = i();
	return d(() => n.isOpen(), (e) => {
		if (e) {
			a(!0);
			let e = requestAnimationFrame(() => u(!0));
			return () => cancelAnimationFrame(e);
		}
		u(!1);
		let t = setTimeout(() => {
			a(!1), n.setContent(void 0);
		}, 150);
		return () => clearTimeout(t);
	}), d(() => [
		n.isOpen(),
		n.trigger(),
		n.content()
	], ([e, t, n]) => {
		if (e && t && n) return x(() => t, () => n, "right", 6);
	}), d(() => [
		r(),
		n.isOpen(),
		p()
	], ([e, t, n]) => {
		if (e && t && n) return C(n);
	}), v(() => v(() => !!(r() && typeof document < "u"))() ? t(m, {
		get mount() {
			return document.body;
		},
		get children() {
			var t = z();
			return g(t, "mouseleave", n.scheduleClose), g(t, "mouseenter", n.cancelClose), l(() => (e) => {
				_(e), n.setContent(e);
			}, t), f(t, () => e.children), s(() => c(S("z-[115] min-w-[180px] rounded-lg border border-border-strong bg-bg-surface p-1.5 text-text-primary transition-[opacity,transform] duration-[150ms] ease-[var(--ease-out)] origin-top-left", o() ? "opacity-100 scale-100" : "opacity-0 scale-[0.95] pointer-events-none", e.class)), (e, n) => {
				h(t, e, n);
			}), t;
		}
	}) : void 0);
}
function Q(e) {
	var t = A();
	return f(t, () => e.children), s(() => c(S("px-2.5 py-1 text-[11px] font-semibold text-text-tertiary", e.inset ? "pl-7" : "", e.class)), (e, n) => {
		h(t, e, n);
	}), t;
}
function $(e) {
	var t = B();
	return s(() => c(S("my-1 h-px bg-border-subtle", e.class)), (e, n) => {
		h(t, e, n);
	}), t;
}
function ee(e) {
	var t = V();
	return f(t, () => e.children), s(() => c(S("ml-auto font-mono text-[10px] tracking-wider text-text-tertiary", e.class)), (e, n) => {
		h(t, e, n);
	}), t;
}
function te(e) {
	var t = F();
	return f(t, () => e.children), s(() => c(e.class), (e, n) => {
		h(t, e, n);
	}), t;
}
_(["click"]);
export { H as ContextMenu, H as default, K as ContextMenuCheckboxItem, W as ContextMenuContent, te as ContextMenuGroup, G as ContextMenuItem, Q as ContextMenuLabel, q as ContextMenuRadioGroup, J as ContextMenuRadioItem, $ as ContextMenuSeparator, ee as ContextMenuShortcut, Y as ContextMenuSub, Z as ContextMenuSubContent, X as ContextMenuSubTrigger, U as ContextMenuTrigger, E as useContextMenu, k as useContextMenuSub };
