import { A as e } from "./web-eTrTSiU0.js";
// src/reactive/createBgColor.ts
var t = (e) => {
	let t = 0;
	for (let n = 0; n < e.length; n++) t = e.charCodeAt(n) + ((t << 4) - t);
	let n = (t & 16777215).toString(16);
	return `#${"00000".substring(0, 6 - n.length) + n}`;
}, n = (e) => {
	let t = e / 255;
	return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
}, r = (e) => {
	let t = e.replace("#", ""), r = parseInt(t.substring(0, 2), 16), i = parseInt(t.substring(2, 4), 16), a = parseInt(t.substring(4, 6), 16);
	return .2126 * n(r) + .7152 * n(i) + .0722 * n(a);
}, i = (e, t = "default") => {
	let n = r(e), i = 1.05 / (n + .05);
	return (n + .05) / .05 >= i ? "#000000" : "#ffffff";
}, a = (n = "John Doe", r) => {
	let a = e(() => t((typeof n == "function" ? n() : n) ?? ""));
	return [a, e(() => i(a(), r?.mode))];
};
export { a as t };
