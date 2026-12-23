import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { D as t, I as n, L as r, i, t as a } from "./web-eTrTSiU0.js";
import { t as o } from "./cn-BcNrc0lC.js";
// src/components/_common/container/index.tsx
var s = /* @__PURE__ */ e({ default: () => c }), c = (e) => {
	let s = r(e, "ref", "as", "children", "style", "class");
	return t(a, n({
		get class() {
			return o("", e?.style, e?.class);
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? i(n, t) : e && (e.ref = t);
		},
		get component() {
			return e?.as || "div";
		}
	}, s, { get children() {
		return e?.children;
	} }));
};
export { s as n, c as t };
