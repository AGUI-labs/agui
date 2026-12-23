import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { L as t, _ as n, c as r, m as i, y as a } from "./web-eTrTSiU0.js";
// src/components/_common/spinner/index.tsx
var o = /* @__PURE__ */ e({
	Spinner: () => c,
	default: () => c
}), s = /* @__PURE__ */ a("<svg><circle class=opacity-25 cx=12 cy=12 r=10 stroke=currentColor></circle><path class=opacity-75 fill=currentColor d=\"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z\">");
function c(e) {
	let a = t(e, "size", "class", "color", "strokeWidth");
	var o = s(), c = o.firstChild;
	return n(o, [{
		get class() {
			return `animate-spin ${e.class ?? "text-text-tertiary"}`;
		},
		get width() {
			return e.size ?? 13;
		},
		get height() {
			return e.size ?? 13;
		},
		viewBox: "0 0 24 24",
		fill: "none",
		get style() {
			return { color: e.color };
		}
	}, a], !0), r(() => e.strokeWidth ?? 3, (e) => {
		i(c, "stroke-width", e);
	}), o;
}
export { o as n, c as t };
