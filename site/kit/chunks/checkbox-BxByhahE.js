import { B as e, D as t, F as n, I as r, L as i, M as a, O as o, i as s, k as c, t as l, u, y as d } from "./web-eTrTSiU0.js";
import { t as f } from "./cn-BcNrc0lC.js";
import { o as p } from "./motion-hyq8DZYY.js";
// src/components/_common/checkbox/context.ts
var m = o(), h = () => {
	let e = n(m);
	if (!e) throw Error("Checkbox component must be inside [Checkbox]");
	return e;
}, g = o(), _ = () => {
	let e = n(g);
	if (!e) throw Error("CheckboxIndicator must be inside [CheckboxItem]");
	return e;
}, v = /* @__PURE__ */ d("<svg class=\"w-3 h-3\"viewBox=\"0 0 24 24\"fill=none stroke=white stroke-width=3 stroke-linecap=round stroke-linejoin=round><polyline points=\"20 6 9 17 4 12\">"), y = (e) => {
	let n = () => e.isMultiple ?? !1, r = () => e.selectedColor || "var(--color-primary)", [i, o] = a([]), s = () => e.value ? e.value() : i();
	return c(() => n(), (t) => {
		!t && !e.value && i().length > 1 && o([i()[0]]);
	}), t(m, {
		value: {
			values: s,
			toggleValue: (t) => {
				let r = s(), i;
				i = n() ? r?.find((e) => e?.value === t?.value) ? r?.filter((e) => e?.value !== t?.value) : [...r, t] : r?.find((e) => e?.value === t?.value) ? [] : [t], e.onValueChange?.(i), e.value || o(i);
			},
			isSelected: (e) => s()?.some((t) => t?.value === e),
			isMultiple: n,
			selectedColor: r
		},
		get children() {
			return e.children;
		}
	});
}, b = (e) => {
	let n = i(e, "children", "style", "ref", "as");
	return t(l, r({
		get component() {
			return e.as || "div";
		},
		ref(t) {
			var n = e.ref;
			typeof n == "function" || Array.isArray(n) ? s(n, t) : e.ref = t;
		},
		get class() {
			return f("grid grid-cols-1 gap-3", e.style);
		}
	}, n, { get children() {
		return e.children;
	} }));
}, x = (n) => {
	let a = i(n, "children", "style", "ref", "as", "item"), o = h(), s;
	e(() => {
		if (s) return p(s);
	});
	let c = () => o.isSelected(n.item.value), u = (e) => {
		(e.key === "Enter" || e.key === " ") && (e.preventDefault(), o.toggleValue(n.item));
	};
	return t(g, {
		get value() {
			return { value: n.item.value };
		},
		get children() {
			return t(l, r({
				get component() {
					return n.as || "div";
				},
				ref: (e) => {
					s = e, n.ref?.(e);
				},
				role: "checkbox",
				get "aria-checked"() {
					return c() ? "true" : "false";
				},
				tabindex: 0,
				onClick: () => o.toggleValue(n.item),
				onKeyDown: u,
				get class() {
					return f("relative cursor-pointer rounded border p-4 transition-[background-color,border-color,color] duration-150 select-none outline-none", c() ? "bg-primary-subtle-bg border-primary text-text-primary" : "border-border bg-bg-surface text-text-primary hover:bg-bg-surface-2", n.style);
				},
				get style() {
					return { ...c() && { "border-color": o.selectedColor() } };
				}
			}, a, { get children() {
				return n.children;
			} }));
		}
	});
}, S = (e) => {
	let n = i(e, "children", "style", "as");
	return t(l, r({
		get component() {
			return e.as || "span";
		},
		get class() {
			return f("block text-sm font-semibold", e.style);
		}
	}, n, { get children() {
		return e.children;
	} }));
}, C = (e) => {
	let n = i(e, "children", "style", "ref", "as"), a = _(), o = h(), s = () => o.isSelected(a.value);
	return u(() => u(() => !!s())() ? t(l, r({
		get component() {
			return e?.as || "div";
		},
		class: "w-5 h-5 rounded flex items-center justify-center shadow-sm absolute right-2 top-2",
		get style() {
			return { background: o.selectedColor() };
		},
		"aria-hidden": "true"
	}, n, { get children() {
		return v();
	} })) : void 0);
}, w = (e) => {
	let n = i(e, "children", "as", "style", "ref");
	return t(l, r({
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? s(n, t) : e && (e.ref = t);
		},
		get component() {
			return e.as || "p";
		},
		get class() {
			return f("text-red-400 text-xs", e.style);
		}
	}, n, { get children() {
		return e.children;
	} }));
};
export { y as Checkbox, w as CheckboxError, b as CheckboxGroup, C as CheckboxIndicator, x as CheckboxItem, S as CheckboxLabel, h as useCheckbox };
