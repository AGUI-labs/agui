import { A as e, E as t, L as n, k as r, u as i } from "./web-eTrTSiU0.js";
import { t as a } from "./cn-BcNrc0lC.js";
// src/components/_common/slot/index.tsx
var o = /* @__PURE__ */ new Set([
	"children",
	"class",
	"style",
	"onClick",
	"ref"
]);
function s(e) {
	if (typeof HTMLElement > "u") return [];
	let t = Array.isArray(e) ? e : [e], n = [];
	for (let e of t) Array.isArray(e) ? n.push(...s(e)) : e instanceof HTMLElement && n.push(e);
	return n;
}
var c = (c) => {
	let l = t(() => c.children), u = n(c, "children", "class", "style", "onClick", "ref"), d = /* @__PURE__ */ new WeakMap(), f = e(() => s(l.toArray()));
	return r(() => [f(), c.class], ([e, t]) => {
		for (let n of e) {
			d.has(n) || d.set(n, n.getAttribute("class") ?? "");
			let e = a(d.get(n), t);
			e ? n.setAttribute("class", e) : n.removeAttribute("class");
		}
	}), r(() => [f(), c.style], ([e, t]) => {
		if (t) for (let n of e) if (typeof t == "string") {
			let e = n.getAttribute("style") ?? "";
			n.setAttribute("style", e ? `${e};${t}` : t);
		} else Object.assign(n.style, t);
	}), r(() => [f(), c.onClick], ([e, t]) => {
		if (!t) return;
		let n = (e) => {
			typeof t == "function" && t(e);
		};
		for (let t of e) t.addEventListener("click", n);
		return () => {
			for (let t of e) t.removeEventListener("click", n);
		};
	}), r(() => [f(), c.ref], ([e, t]) => {
		typeof t == "function" && e[0] && t(e[0]);
	}), r(() => [f(), Object.entries(u)], ([e, t]) => {
		for (let n of e) for (let [e, r] of t) o.has(e) || (r == null || r === !1 ? n.removeAttribute(e) : r === !0 ? n.setAttribute(e, "") : typeof r != "function" && n.setAttribute(e, String(r)));
	}), i(l);
};
c.Root = c;
export { c as Slot };
