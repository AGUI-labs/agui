import { B as e, D as t, F as n, I as r, L as i, M as a, O as o, S as s, i as c, k as l, l as u, n as d, t as f, u as p, y as m } from "./web-eTrTSiU0.js";
import { t as h } from "./cn-BcNrc0lC.js";
import { o as g } from "./motion-hyq8DZYY.js";
import { t as _ } from "./createOutsideClick-DZOsfv1f.js";
import { t as v } from "./createFloatingPopper-D6Gph84w.js";
import { t as y } from "./button-DAVRUlz5.js";
// src/components/_common/select/context.ts
var b = o(), x = () => {
	let e = n(b);
	if (!e) throw Error("Select component must be inside [Select]");
	return e;
}, S = /* @__PURE__ */ m("<span class=\"bg-bg-surface-3 border border-border shrink-0 text-text-primary px-2 py-0.5 rounded text-xs flex items-center gap-2\"><!><!>"), C = (e) => {
	let [n, r] = a(!1), [i, o] = a([]), [s, c] = a(-1), [u, d] = a([]), f = () => e.isMultiple ?? !1, p = () => e.selectedColor ?? "bg-primary-600", [m, h] = a(), [g, v] = a(), y = () => r(!0), x = () => {
		r(!1), v(void 0);
	}, S = () => n() ? x() : y(), C = (e) => {
		o([e]);
	}, w = (t) => {
		o((e) => f() ? e.find((e) => e.key === t.key) ? e.filter((e) => e.key !== t.key) : [...e, t] : e[0]?.value === t.value ? [] : [t]), e?.onValueChange?.(t);
	}, T = (e) => {
		let t = -1;
		return d((n) => (t = n.findIndex((t) => t.key === e.key), t >= 0 ? n : (t = n.length, [...n, e]))), t;
	}, E = (e, t) => {
		let n = t?.length ? t : u();
		if (!n.length) return;
		let r = (e) => n.find((t) => t.value === e || t.key === e || t.value.toLowerCase() === e.toLowerCase());
		if (f()) {
			let t = (Array.isArray(e) ? e : e ? [e] : []).map((e) => r(String(e))).filter((e) => !!e);
			o(t);
			return;
		}
		let i = Array.isArray(e) ? e[0] : e;
		if (!i) {
			o([]);
			return;
		}
		let a = r(String(i));
		o(a ? [a] : []);
	};
	return l(() => [e.options, e.value], ([e, t]) => {
		e?.length && d(e), t !== void 0 && E(t, e);
	}), l(() => [
		n(),
		e.value,
		u()
	], ([e, t, n]) => {
		e && t !== void 0 && E(t, n);
	}), l(() => n(), (e) => {
		if (!e) return;
		let t = (e) => {
			e.key === "Escape" && x();
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), _(n, m, g, x), t(b, {
		value: {
			isOpen: n,
			isMulti: f,
			values: i,
			highlighted: s,
			items: u,
			selectedColor: p,
			open: y,
			close: x,
			toggle: S,
			setValue: C,
			toggleValue: w,
			setHighlighted: c,
			registerItem: T,
			trigger: m,
			content: g,
			setTrigger: h,
			setContent: v
		},
		get children() {
			return e.children;
		}
	});
}, w = (n) => {
	let a = i(n, "as", "ref", "style", "children"), { setTrigger: o, isOpen: s, toggle: c } = x(), l;
	return e(() => {
		if (l) return o(l), g(l);
	}), t(f, r({
		get component() {
			return n?.as || "button";
		},
		ref: (e) => {
			l = e, n?.ref?.(e);
		},
		type: "button",
		role: "combobox",
		get "aria-expanded"() {
			return s() ? "true" : "false";
		},
		"aria-autocomplete": "none",
		get "data-state"() {
			return s() ? "open" : "closed";
		},
		onClick: c,
		get class() {
			return h("flex items-center justify-between cursor-pointer px-1 rounded text-sm w-full outline-none", n?.style);
		}
	}, a, { get children() {
		return n?.children;
	} }));
}, T = (e) => {
	let n = i(e, "children", "style", "ref", "as"), a = x();
	return l(() => [
		a.isOpen(),
		a.trigger(),
		a.content()
	], ([e, t, n]) => {
		if (e && t && n) return v(() => t, () => n, "bottom-start", 8);
	}), p(() => p(() => !!(a.isOpen() && typeof document < "u"))() ? t(d, {
		get mount() {
			return document.body;
		},
		get children() {
			return t(f, r({
				role: "listbox",
				get "aria-multiselectable"() {
					return a.isMulti() ? "true" : void 0;
				},
				"aria-labelledby": "listbox-label",
				tabindex: "0",
				get component() {
					return e?.as || "div";
				},
				get class() {
					return h("p-1.5 bg-bg-surface text-text-primary border border-border-strong w-fit rounded-md", e?.style);
				},
				ref: (t) => {
					a.setContent(t), e?.ref?.(t);
				}
			}, n, { get children() {
				return e?.children;
			} }));
		}
	}) : void 0);
}, E = (n) => {
	let o = i(n, "children", "ref", "style", "as", "item"), s = x(), [c, l] = a(-1), u;
	e(() => {
		if (l(s.registerItem(n.item)), u) return g(u);
	});
	let d = () => s.values().some((e) => e.value === n?.item?.value), p = () => s.highlighted() === c();
	return t(f, r({
		onKeyDown: (e) => {
			let t = s.items().length;
			if (e.key === "ArrowDown" && (e.preventDefault(), s.setHighlighted((e) => (e + 1) % t)), e.key === "ArrowUp" && (e.preventDefault(), s.setHighlighted((e) => (e - 1 + t) % t)), e.key === "Enter") {
				let e = s.items()[s.highlighted()];
				e && s.toggleValue(e);
			}
			e.key === "Escape" && s.close();
		},
		onClick: () => {
			s.toggleValue(n.item), s.isMulti() || s.close();
		},
		onMouseEnter: () => s.setHighlighted(c()),
		get "aria-selected"() {
			return d() ? "true" : "false";
		},
		role: "option",
		"data-variant": "default",
		"data-orientation": "vertical",
		tabindex: 0,
		get component() {
			return n?.as || "option";
		},
		ref: (e) => {
			u = e, n?.ref?.(e);
		},
		get class() {
			return h("my-0.5 cursor-pointer px-2.5 py-1.5 rounded text-sm w-auto whitespace-nowrap text-left transition-colors", d() ? `${s.selectedColor()} text-white` : "text-text-primary hover:bg-bg-surface-2 focus:bg-bg-surface-2", p() && !d() ? "bg-bg-surface-2" : "", n?.style);
		}
	}, o, { get children() {
		return n?.children;
	} }));
}, D = (e) => {
	let n = x(), r = () => n?.values().length ? n.isMulti() ? t(s, {
		get each() {
			return n.values();
		},
		children: (e) => (() => {
			var r = S(), i = r.firstChild, a = i.nextSibling;
			return u(r, () => e.value, i), u(r, t(y, {
				variant: "unstyled",
				size: "none",
				class: "cursor-pointer text-text-tertiary hover:text-text-primary",
				onClick: (t) => {
					t.stopPropagation(), n.toggleValue(e);
				},
				children: "✕"
			}), a), r;
		})()
	}) : n?.values()[0].value : null;
	return t(f, {
		get component() {
			return e?.as || "div";
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? c(n, t) : e && (e.ref = t);
		},
		get class() {
			return h(`${n?.values()?.length > 0 ? "text-text-primary" : "text-text-tertiary"}`, e?.style);
		},
		get children() {
			return p(() => !!r())() ? r() : e?.children;
		}
	});
}, O = (e) => {
	let n = i(e, "children", "as", "style", "ref");
	return t(f, r({
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? c(n, t) : e && (e.ref = t);
		},
		get component() {
			return e.as || "p";
		},
		get class() {
			return h("text-red-400 text-xs mt-1", e.style);
		}
	}, n, { get children() {
		return e.children;
	} }));
};
export { C as Select, T as SelectContent, O as SelectError, E as SelectItem, D as SelectPlaceholder, w as SelectTrigger, x as useSelect };
