import { L as e, M as t, _ as n, y as r } from "./web-eTrTSiU0.js";
import { t as i } from "./store-CJbNikdD.js";
import { t as a } from "./clipboard-IRCbO667.js";
// src/components/_icons/copy.tsx
var o = /* @__PURE__ */ r("<svg><rect width=14 height=14 x=8 y=8 rx=2 ry=2></rect><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\">"), s = (t) => {
	let r = e(t, "size", "color", "strokeWidth");
	var i = o();
	return n(i, [{
		xmlns: "http://www.w3.org/2000/svg",
		get width() {
			return t.size ?? 24;
		},
		get height() {
			return t.size ?? 24;
		},
		viewBox: "0 0 24 24",
		fill: "none",
		get stroke() {
			return t.color ?? "currentColor";
		},
		get "stroke-width"() {
			return t.strokeWidth ?? 2;
		},
		"stroke-linecap": "round",
		"stroke-linejoin": "round"
	}, r], !0), i;
};
// src/reactive/createClipboard.ts
function c(e) {
	let t = e.replace(/\s+/g, " ").trim();
	return !t || t.length > 44 ? "Copied to clipboard" : `Copied "${t}"`;
}
function l(e = 2e3, n) {
	let [r, o] = t(!1), s;
	return {
		copy: async (t, r, l) => {
			if (!t) return !1;
			let u = await a(t);
			if (u) {
				if (s && clearTimeout(s), o(r ?? t), s = setTimeout(() => {
					o(!1);
				}, e), n?.showToast !== !1) {
					let e = l ?? (typeof n?.toastMessage == "function" ? n.toastMessage(t) : n?.toastMessage) ?? c(t);
					i({
						content: e,
						variant: "success",
						duration: n?.toastDuration ?? 2200
					});
				}
			} else n?.showToast !== !1 && i({
				content: "Failed to copy to clipboard",
				variant: "error",
				duration: 2400
			});
			return u;
		},
		copied: () => !!r(),
		isCopied: (e) => {
			let t = r();
			return e === void 0 ? !!t : t === e;
		}
	};
}
export { s as n, l as t };
