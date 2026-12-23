import { z as e } from "./web-eTrTSiU0.js";
// src/reactive/createOutsideClick.ts
function t(t, n, r, i) {
	let a = (e) => {
		if (!t()) return;
		let a = e.target, o = n(), s = r();
		s && !s.contains(a) && o && !o.contains(a) && i();
	};
	window.addEventListener("pointerdown", a), e(() => {
		window.removeEventListener("pointerdown", a);
	});
}
export { t };
