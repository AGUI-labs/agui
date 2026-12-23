import { V as e, k as t } from "./web-eTrTSiU0.js";
// src/utils/createLocalId.ts
var n = 0;
function r() {
	return `${Date.now().toString(36)}${(n++).toString(36)}`;
}
// src/utils/focusTrap.ts
var i = "a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex=\"-1\"])";
function a(e) {
	return Array.from(e.querySelectorAll(i)).filter((e) => e.offsetParent !== null);
}
function o(n, r, i) {
	t(() => [r(), n()], ([t, n]) => {
		if (!t || !n || typeof document > "u") return;
		let r = document.activeElement ?? void 0;
		if (!n.contains(document.activeElement)) {
			let [e] = a(n);
			e ? e.focus({ preventScroll: !0 }) : (n.setAttribute("tabindex", "-1"), n.focus({ preventScroll: !0 }));
		}
		let o = (e) => {
			if (e.key !== "Tab") return;
			let t = a(n);
			if (t.length === 0) {
				e.preventDefault();
				return;
			}
			let r = t[0], i = t[t.length - 1];
			e.shiftKey && document.activeElement === r ? (e.preventDefault(), i.focus()) : !e.shiftKey && document.activeElement === i && (e.preventDefault(), r.focus());
		};
		return n.addEventListener("keydown", o), () => {
			n.removeEventListener("keydown", o), (e(() => i?.()) ?? r)?.focus?.({ preventScroll: !0 });
		};
	});
}
export { r as n, o as t };
