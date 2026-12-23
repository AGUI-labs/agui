import { N as e, P as t } from "./web-eTrTSiU0.js";
// src/components/_common/sooner/store.ts
var n = /* @__PURE__ */ new Map(), [r, i] = e({ sooner: [] }), a = (e, r) => {
	let a = "sooner_" + t(), s = e.duration ?? 5e3;
	return r && n.set(a, r), i((t) => {
		t.sooner.push({
			...e,
			id: a
		});
	}), setTimeout(() => o(a), s), a;
}, o = (e) => {
	n.get(e)?.(), n.delete(e), i((t) => {
		t.sooner = t.sooner.filter((t) => t.id !== e);
	});
};
export { r as n, a as t };
