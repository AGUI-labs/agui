import { D as e, I as t, L as n, i as r, t as i } from "./web-eTrTSiU0.js";
import { t as a } from "./cn-BcNrc0lC.js";
// src/components/_common/text/index.tsx
var o = (o) => {
	let s = n(o, "ref", "as", "children", "style", "class");
	return e(i, t({
		get class() {
			return a("text-text-primary", o.style, o.class);
		},
		ref(e) {
			var t = o.ref;
			typeof t == "function" || Array.isArray(t) ? r(t, e) : o.ref = e;
		},
		get component() {
			return o.as || "p";
		}
	}, s, { get children() {
		return o.children;
	} }));
};
export { o as Text };
