import { D as e, I as t, M as n, T as r, t as i } from "./web-eTrTSiU0.js";
// src/agui/lazy-part.tsx
var a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
function s(e, t) {
	let n = a.get(e);
	if (n) return Promise.resolve(n);
	let r = o.get(e);
	return r || (r = t().then((t) => (a.set(e, t), t)), o.set(e, r)), r;
}
function c(o, c, l) {
	return (u) => {
		let d = (n) => e(i, t({ get component() {
			return n[l];
		} }, u)), f = a.get(o);
		if (f) return d(f);
		let [p, m] = n(void 0);
		return s(o, c).then((e) => m(() => e)), e(r, {
			get when() {
				return p();
			},
			children: (e) => d(e())
		});
	};
}
export { s as n, c as t };
