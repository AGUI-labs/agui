import { B as e, D as t, F as n, I as r, L as i, M as a, O as o, k as s, n as c, t as l, u } from "./web-eTrTSiU0.js";
import { t as d } from "./cn-BcNrc0lC.js";
import { o as f, r as p } from "./motion-hyq8DZYY.js";
import { t as m } from "./createOutsideClick-DZOsfv1f.js";
import { t as h } from "./createFloatingPopper-D6Gph84w.js";
import { t as g } from "./menuKeyboardNav-BGB4Xwqq.js";
// src/components/_common/dropdown/context.ts
var _ = o(null), v = () => {
	let e = n(_);
	if (!e) throw Error("Dropdown component must be inside [Dropdown]");
	return e;
}, y = (e) => {
	let [n, r] = a(!1), [i, o] = a(), [c, l] = a(), u = () => e.open ?? n(), d = (t) => {
		e.onOpenChange ? e.onOpenChange(t) : r(t);
	}, f = () => d(!u()), p = () => d(!0), h = () => d(!1);
	return s(() => u(), (e) => {
		if (!e) return;
		let t = (e) => {
			e.key === "Escape" && h();
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), m(u, i, c, h), t(_, {
		value: {
			isOpen: u,
			toggle: f,
			open: p,
			close: h,
			setTrigger: o,
			setContent: l,
			trigger: i,
			content: c
		},
		get children() {
			return e?.children;
		}
	});
}, b = (n) => {
	let a = i(n, "as", "ref", "children", "style", "class", "onClick"), o = v(), s;
	return e(() => {
		if (s) return f(s);
	}), t(l, r({
		"aria-haspopup": "menu",
		get "aria-expanded"() {
			return o.isOpen() ? "true" : "false";
		},
		get "data-state"() {
			return o.isOpen() ? "open" : "closed";
		},
		get component() {
			return n?.as || "button";
		},
		ref: (e) => {
			s = e, n?.ref?.(e), o.setTrigger(e);
		},
		get class() {
			return d(!n?.as && "inline-flex items-center justify-center cursor-pointer px-1 rounded text-sm focus:outline-gray-400", n?.style, n?.class);
		},
		onClick: (e) => {
			e.stopPropagation(), o.toggle(), typeof n.onClick == "function" && n.onClick(e);
		}
	}, a, { get children() {
		return n?.children;
	} }));
}, x = (e) => {
	let n = i(e, "children", "style", "class", "ref", "as", "alignEnd", "placement"), o = v(), [f, m] = a((e) => o.isOpen() || (e ?? !1)), [_, y] = a();
	return s(() => o.isOpen(), (e) => {
		if (e) return;
		let t = setTimeout(() => {
			m(!1), y(void 0), o.setContent(void 0);
		}, 140);
		return () => clearTimeout(t);
	}), s(() => [
		f(),
		o.isOpen(),
		_()
	], ([e, t, n]) => {
		if (!e || !n) return;
		let r = p(n, t);
		return () => r.stop();
	}), s(() => [
		f(),
		o.isOpen(),
		_()
	], ([e, t, n]) => {
		if (e && t && n) return g(n);
	}), s(() => [
		o.isOpen(),
		o.trigger(),
		o.content(),
		e.placement,
		e.alignEnd
	], ([e, t, n, r, i]) => {
		if (e && t && n) return h(() => t, () => n, r ?? (i ? "bottom-end" : "bottom-start"), 8);
	}), u(() => u(() => !!f())() ? t(c, {
		get mount() {
			return typeof document < "u" ? document.body : void 0;
		},
		get children() {
			return t(l, r({
				get component() {
					return e?.as || "div";
				},
				role: "menu",
				"data-animated": !0,
				get class() {
					return d("rounded-md border border-border bg-bg-surface text-text-primary p-1.5 will-change-[transform,opacity]", e.alignEnd ? "origin-top-right" : "origin-top-left", o.isOpen() ? "pointer-events-auto" : "pointer-events-none", e?.style, e?.class);
				},
				style: { opacity: 0 },
				ref: (t) => {
					y(t), e?.ref?.(t), o.setContent(t);
				}
			}, n, { get children() {
				return e?.children;
			} }));
		}
	}) : void 0);
}, S = (a) => {
	let o = i(a, "children", "ref", "style", "class", "as", "onClick"), s = n(_), c;
	return e(() => {
		if (c) return f(c);
	}), t(l, r({
		role: "menuitem",
		"data-slot": "dropdown-item",
		"data-variant": "default",
		"data-orientation": "vertical",
		tabindex: 0,
		get component() {
			return a?.as || "div";
		},
		ref: (e) => {
			c = e, a?.ref?.(e);
		},
		get class() {
			return d("outline-none cursor-pointer px-2.5 py-1.5 rounded text-sm text-text-primary focus:bg-bg-surface-2 hover:bg-bg-surface-2 transition-colors", a?.style, a?.class);
		},
		onClick: (e) => {
			typeof a.onClick == "function" && a.onClick(e), !e.defaultPrevented && s && (s.close(), s.trigger()?.focus());
		},
		onKeyDown: (e) => {
			typeof a.onKeyDown == "function" && a.onKeyDown(e), e.defaultPrevented || e.key !== "Enter" && e.key !== " " || (e.preventDefault(), e.currentTarget.click());
		}
	}, () => i(o, "onKeyDown"), { get children() {
		return a?.children;
	} }));
};
export { y as Dropdown, x as DropdownContent, S as DropdownItem, b as DropdownTrigger, v as useDropdown };
