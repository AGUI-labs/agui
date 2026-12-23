import { D as e, I as t, L as n, i as r, t as i, u as a } from "./web-eTrTSiU0.js";
import { t as o } from "./cn-BcNrc0lC.js";
import { t as s } from "./formErrors-Bewf_bmu.js";
// src/components/_common/inputField/index.tsx
var c = (e) => a(() => e.children), l = (a) => {
	let s = n(a, "as", "ref", "children", "style", "class");
	return e(i, t({
		get component() {
			return a.as || "input";
		},
		ref(e) {
			var t = a.ref;
			typeof t == "function" || Array.isArray(t) ? r(t, e) : a.ref = e;
		},
		get class() {
			return o("w-full rounded-md border border-border bg-bg-surface px-3 py-1.5 text-sm text-text-primary placeholder:text-text-tertiary outline-none transition-colors focus:border-primary-500", a.style, a.class);
		}
	}, s, { get children() {
		return a.children;
	} }));
}, u = (a) => {
	let s = n(a, "as", "children", "ref", "style", "class");
	return e(i, t({
		get component() {
			return a.as || "label";
		},
		ref(e) {
			var t = a.ref;
			typeof t == "function" || Array.isArray(t) ? r(t, e) : a.ref = e;
		},
		get class() {
			return o("text-xs font-medium text-text-secondary", a.style, a.class);
		}
	}, s, { get children() {
		return a.children;
	} }));
}, d = (a) => {
	let c = n(a, "children", "as", "style", "ref", "class");
	return e(i, t({
		ref(e) {
			var t = a.ref;
			typeof t == "function" || Array.isArray(t) ? r(t, e) : a.ref = e;
		},
		get component() {
			return a.as || "p";
		},
		get class() {
			return o(s, a.style, a.class);
		},
		"data-form-error": ""
	}, c, { get children() {
		return a.children;
	} }));
}, f = (a) => {
	let s = n(a, "children", "as", "style", "ref", "class");
	return e(i, t({
		ref(e) {
			var t = a.ref;
			typeof t == "function" || Array.isArray(t) ? r(t, e) : a.ref = e;
		},
		get component() {
			return a.as || "div";
		},
		get class() {
			return o(a.style, a.class);
		}
	}, s, { get children() {
		return a.children;
	} }));
}, p = {
	Root: c,
	Field: l,
	Label: u,
	Error: d,
	Icon: f,
	Container: f
};
export { p as Input };
