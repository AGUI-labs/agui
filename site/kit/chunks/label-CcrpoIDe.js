import { D as e, I as t, L as n, i as r, t as i } from "./web-eTrTSiU0.js";
import { t as a } from "./cn-BcNrc0lC.js";
// src/components/_common/label/index.tsx
var o = (o) => {
	let s = n(o, "as", "children", "ref", "style", "class");
	return e(i, t({
		get component() {
			return o?.as || "label";
		},
		ref(e) {
			var t = o?.ref;
			typeof t == "function" || Array.isArray(t) ? r(t, e) : o && (o.ref = e);
		},
		get class() {
			return a("text-sm text-text-primary", o?.style, o?.class);
		}
	}, s, { get children() {
		return o?.children;
	} }));
};
export { o as Label };
