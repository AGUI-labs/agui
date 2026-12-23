import { A as e, D as t, M as n, S as r, T as i, b as a, c as o, d as s, f as c, k as l, l as u, m as d, o as f, s as p, u as m, y as h } from "./web-eTrTSiU0.js";
import { t as g } from "./cn-BcNrc0lC.js";
import { l as _ } from "./motion-hyq8DZYY.js";
import { t as v } from "./clipboard-IRCbO667.js";
// src/reactive/createWasm.ts
async function y(e, t) {
	if (typeof WebAssembly.instantiateStreaming == "function") try {
		let n = await fetch(e);
		if (!n.ok) throw Error(`Failed to fetch Wasm module (${n.status}): ${e}`);
		if ((n.headers.get("content-type") ?? "").includes("application/wasm")) return (await WebAssembly.instantiateStreaming(n, t)).instance;
		let r = await n.arrayBuffer();
		return (await WebAssembly.instantiate(r, t)).instance;
	} catch (n) {
		if (n instanceof TypeError) {
			let n = await fetch(e);
			if (!n.ok) throw Error(`Failed to fetch Wasm module (${n.status}): ${e}`);
			let r = await n.arrayBuffer();
			return (await WebAssembly.instantiate(r, t)).instance;
		}
		throw n;
	}
	let n = await fetch(e);
	if (!n.ok) throw Error(`Failed to fetch Wasm module (${n.status}): ${e}`);
	let r = await n.arrayBuffer();
	return (await WebAssembly.instantiate(r, t)).instance;
}
function b(e, t = {}) {
	let [r, i] = n(null), [a, o] = n(!1), [s, c] = n(null), [u, d] = n(0), f = 0, p = () => typeof e == "function" && e.length === 0 ? e() : e;
	l(() => ({
		src: p(),
		tick: u()
	}), ({ src: e }) => {
		if (typeof WebAssembly > "u" || !e) {
			i(null), o(!1);
			return;
		}
		let n = ++f;
		o(!0), c(null), (typeof e == "string" ? y(e, t.imports) : typeof e == "function" ? e(t.imports) : WebAssembly.instantiate(e, t.imports).then((e) => e.instance)).then((e) => {
			n === f && i(e);
		}).catch((e) => {
			n === f && (i(null), c(e instanceof Error ? e : Error(String(e))));
		}).finally(() => {
			n === f && o(!1);
		});
	});
	let m = () => r()?.exports ?? null, h = () => {
		let e = m();
		if (!e) return null;
		for (let t of Object.values(e)) if (t instanceof WebAssembly.Memory) return t;
		return null;
	};
	return {
		instance: r,
		exports: m,
		memory: h,
		memoryBytes: () => h()?.buffer.byteLength ?? 0,
		loading: a,
		error: s,
		reload: () => d((e) => e + 1)
	};
}
// src/components/_common/wasm/modules.ts
function x(e) {
	let t = [], n = e;
	do {
		let e = n & 127;
		n >>= 7, n !== 0 && (e |= 128), t.push(e);
	} while (n !== 0);
	return t;
}
var S = new Uint8Array([
	0,
	97,
	115,
	109,
	1,
	0,
	0,
	0,
	1,
	6,
	1,
	96,
	1,
	127,
	1,
	127,
	3,
	2,
	1,
	0,
	7,
	7,
	1,
	3,
	102,
	105,
	98,
	0,
	0,
	10,
	30,
	1,
	28,
	0,
	32,
	0,
	65,
	2,
	72,
	4,
	127,
	32,
	0,
	5,
	32,
	0,
	65,
	1,
	107,
	16,
	0,
	32,
	0,
	65,
	2,
	107,
	16,
	0,
	106,
	11,
	11
]), C = [
	1,
	4,
	127,
	65,
	2,
	33,
	2,
	2,
	64,
	3,
	64,
	32,
	2,
	32,
	0,
	74,
	13,
	1,
	65,
	1,
	33,
	4,
	65,
	2,
	33,
	3,
	2,
	64,
	3,
	64,
	32,
	3,
	32,
	3,
	108,
	32,
	2,
	74,
	13,
	1,
	32,
	2,
	32,
	3,
	111,
	69,
	4,
	64,
	65,
	0,
	33,
	4,
	12,
	2,
	11,
	32,
	3,
	65,
	1,
	106,
	33,
	3,
	12,
	0,
	11,
	11,
	32,
	4,
	4,
	64,
	32,
	1,
	65,
	1,
	106,
	33,
	1,
	11,
	32,
	2,
	65,
	1,
	106,
	33,
	2,
	12,
	0,
	11,
	11,
	32,
	1,
	11
], w = x(C.length), T = x(1 + w.length + C.length), E = new Uint8Array([
	0,
	97,
	115,
	109,
	1,
	0,
	0,
	0,
	1,
	6,
	1,
	96,
	1,
	127,
	1,
	127,
	3,
	2,
	1,
	0,
	7,
	15,
	1,
	11,
	99,
	111,
	117,
	110,
	116,
	80,
	114,
	105,
	109,
	101,
	115,
	0,
	0,
	10,
	...T,
	1,
	...w,
	...C
]), D = [
	1,
	2,
	127,
	65,
	197,
	187,
	242,
	136,
	120,
	33,
	2,
	2,
	64,
	3,
	64,
	32,
	1,
	32,
	0,
	79,
	13,
	1,
	32,
	2,
	32,
	1,
	45,
	0,
	0,
	115,
	65,
	147,
	131,
	128,
	8,
	108,
	33,
	2,
	32,
	1,
	65,
	1,
	106,
	33,
	1,
	12,
	0,
	11,
	11,
	32,
	2,
	11
], O = x(D.length), k = x(1 + O.length + D.length), ee = new Uint8Array([
	0,
	97,
	115,
	109,
	1,
	0,
	0,
	0,
	1,
	6,
	1,
	96,
	1,
	127,
	1,
	127,
	3,
	2,
	1,
	0,
	5,
	3,
	1,
	0,
	1,
	7,
	18,
	2,
	6,
	109,
	101,
	109,
	111,
	114,
	121,
	2,
	0,
	5,
	102,
	110,
	118,
	49,
	97,
	0,
	0,
	10,
	...k,
	1,
	...O,
	...D
]), A = [
	1,
	2,
	127,
	2,
	64,
	3,
	64,
	32,
	1,
	32,
	0,
	79,
	13,
	1,
	32,
	2,
	32,
	1,
	45,
	0,
	0,
	106,
	33,
	2,
	32,
	1,
	65,
	1,
	106,
	33,
	1,
	12,
	0,
	11,
	11,
	32,
	2,
	11
], j = new Uint8Array([
	0,
	97,
	115,
	109,
	1,
	0,
	0,
	0,
	1,
	6,
	1,
	96,
	1,
	127,
	1,
	127,
	3,
	2,
	1,
	0,
	5,
	3,
	1,
	0,
	1,
	7,
	16,
	2,
	6,
	109,
	101,
	109,
	111,
	114,
	121,
	2,
	0,
	3,
	115,
	117,
	109,
	0,
	0,
	10,
	A.length + 2,
	1,
	A.length,
	...A
]), M = [
	1,
	1,
	127,
	32,
	0,
	32,
	1,
	106,
	34,
	2,
	16,
	0,
	32,
	2,
	11
], N = {
	fib: S,
	primeCount: E,
	fnv1a: ee,
	memorySum: j,
	hostImport: new Uint8Array([
		0,
		97,
		115,
		109,
		1,
		0,
		0,
		0,
		1,
		11,
		2,
		96,
		1,
		127,
		0,
		96,
		2,
		127,
		127,
		1,
		127,
		2,
		16,
		1,
		3,
		101,
		110,
		118,
		8,
		111,
		110,
		82,
		101,
		115,
		117,
		108,
		116,
		0,
		0,
		3,
		2,
		1,
		1,
		7,
		16,
		1,
		12,
		97,
		100,
		100,
		65,
		110,
		100,
		78,
		111,
		116,
		105,
		102,
		121,
		0,
		1,
		10,
		M.length + 2,
		1,
		M.length,
		...M
	])
}, P = /* @__PURE__ */ h("<div class=space-y-3><div class=\"flex flex-wrap items-center gap-1.5\"><span class=\"text-[11px] text-text-secondary\">Limit:</span><button type=button class=\"ml-auto rounded-md bg-primary-500 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-primary-600 cursor-pointer\">Count Primes"), F = /* @__PURE__ */ h("<button type=button>"), I = /* @__PURE__ */ h("<div class=\"grid gap-2 sm:grid-cols-3\"><div class=\"rounded-md border border-border-subtle bg-bg-surface-2 p-2.5\"><div class=\"text-[10px] text-text-tertiary\">Primes ≤ </div><div class=\"mt-0.5 font-mono text-sm font-semibold text-text-primary\"></div></div><div class=\"rounded-md border border-border-subtle bg-bg-surface-2 p-2.5\"><div class=\"text-[10px] text-text-tertiary\">Wasm Time</div><div class=\"mt-0.5 font-mono text-sm font-semibold text-success-subtle-text\">ms</div></div><div class=\"rounded-md border border-border-subtle bg-bg-surface-2 p-2.5\"><div class=\"text-[10px] text-text-tertiary\">JS Time</div><div class=\"mt-0.5 font-mono text-sm font-semibold text-text-primary\">ms"), L = /* @__PURE__ */ h("<p class=\"text-[11px] text-text-tertiary\">Click a limit or “Count Primes” to compare Wasm vs JS prime counting."), R = /* @__PURE__ */ h("<div class=space-y-3><input type=text class=\"w-full rounded-md border border-border bg-bg-surface-2 px-3 py-1.5 font-mono text-xs text-text-primary outline-none focus:border-primary-500\"><div class=\"flex flex-wrap items-center justify-between gap-2 rounded-md border border-border-subtle bg-bg-surface-2 px-3 py-2 font-mono text-[11px]\"><span class=text-text-tertiary>UTF-8 bytes: </span><div class=\"flex items-center gap-2\"><span class=\"font-semibold text-primary-500\">FNV-1a: </span><button type=button class=\"rounded border border-border bg-bg-surface px-2 py-0.5 text-[10px] text-text-secondary hover:text-text-primary cursor-pointer\">"), z = /* @__PURE__ */ h("<div class=space-y-3><div class=\"flex flex-wrap items-center gap-2\"><button type=button class=\"ml-auto rounded-md bg-primary-500 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-primary-600 cursor-pointer\">Sum in Wasm</button></div><div class=\"flex flex-wrap items-center justify-between gap-2 rounded-md border border-border-subtle bg-bg-surface-2 px-3 py-2 font-mono text-[11px]\"><span class=text-text-tertiary>Hex: </span><span class=\"font-semibold text-text-primary\">sum(<!>) = <!>"), B = /* @__PURE__ */ h("<input type=number min=0 max=255 class=\"w-14 rounded border border-border bg-bg-surface-2 px-2 py-1 font-mono text-xs text-text-primary outline-none focus:border-primary-500\">"), V = /* @__PURE__ */ h("<div class=space-y-3><div class=\"flex flex-wrap items-center gap-2\"><input type=number aria-label=\"Operand A\"class=\"w-20 rounded border border-border bg-bg-surface-2 px-2 py-1 font-mono text-xs text-text-primary outline-none focus:border-primary-500\"><span class=\"font-mono text-text-tertiary\">+</span><input type=number aria-label=\"Operand B\"class=\"w-20 rounded border border-border bg-bg-surface-2 px-2 py-1 font-mono text-xs text-text-primary outline-none focus:border-primary-500\"><button type=button class=\"ml-auto rounded-md bg-primary-500 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-primary-600 cursor-pointer\">Call addAndNotify()"), H = /* @__PURE__ */ h("<ul class=\"space-y-1 rounded-md border border-border-subtle bg-bg-surface-2 p-2.5 font-mono text-[11px] text-text-secondary\">"), U = /* @__PURE__ */ h("<p class=\"text-[11px] text-text-tertiary\">Click “Call addAndNotify()” to invoke Wasm, which calls back into JS <code class=font-mono>env.onResult(sum)</code>."), W = /* @__PURE__ */ h("<li>");
function G(e) {
	let t = 0;
	for (let n = 2; n <= e; n++) {
		let e = !0;
		for (let t = 2; t * t <= n; t++) if (n % t === 0) {
			e = !1;
			break;
		}
		e && t++;
	}
	return t;
}
function K(e) {
	let [i, a] = n(e.defaultLimit ?? 5e4), [l, d] = n(null), p = () => e.presets ?? [
		1e4,
		5e4,
		1e5
	];
	return t($, {
		title: "Prime Counter Wasm (133 bytes)",
		get source() {
			return N.primeCount;
		},
		get style() {
			return e.style;
		},
		children: (e) => {
			let n = (t) => {
				let n = e.exports();
				if (!n) return;
				let r = performance.now(), i = n.countPrimes(t), a = Math.round((performance.now() - r) * 100) / 100, o = performance.now();
				G(t);
				let s = Math.round((performance.now() - o) * 100) / 100;
				d({
					limit: t,
					count: i,
					wasmMs: a,
					jsMs: s
				});
			};
			var h = P(), g = h.firstChild, v = g.firstChild.nextSibling;
			u(g, t(r, {
				get each() {
					return p();
				},
				children: (e) => (() => {
					var t = F();
					t._$$click = () => {
						a(e), n(e);
					};
					var r = _();
					return (typeof r == "function" || Array.isArray(r)) && c(() => r, t), u(t, () => e.toLocaleString()), o(() => s(["rounded-md border px-2 py-1 font-mono text-[11px] transition-colors cursor-pointer", i() === e ? "border-primary-subtle-border bg-primary-subtle-bg font-semibold text-primary-600 dark:text-primary-300" : "border-border bg-bg-surface-2 text-text-secondary hover:text-text-primary"]), (e, n) => {
						f(t, e, n);
					}), t;
				})()
			}), v), v._$$click = () => n(i());
			var y = _();
			return (typeof y == "function" || Array.isArray(y)) && c(() => y, v), u(h, (() => {
				var e = m(() => !!l());
				return () => e() ? (() => {
					var e = I(), t = e.firstChild, n = t.firstChild, r = n.nextSibling, i = t.nextSibling, a = i.firstChild.nextSibling, o = a.firstChild, s = i.nextSibling.firstChild.nextSibling, c = s.firstChild;
					return u(n, () => l().limit.toLocaleString(), null), u(r, () => l().count.toLocaleString()), u(a, () => l().wasmMs, o), u(s, () => l().jsMs, c), e;
				})() : L();
			})(), null), h;
		}
	});
}
function q(r) {
	let [i, s] = n(r.defaultValue ?? "solidUI"), [l, f] = n(!1);
	return t($, {
		title: "FNV-1a 32-bit Hasher (101 bytes)",
		get source() {
			return N.fnv1a;
		},
		get style() {
			return r.style;
		},
		children: (t) => {
			let n = e(() => {
				let e = t.memory(), n = t.exports();
				if (!e || !n) return {
					hex: "—",
					bytes: 0
				};
				let r = new TextEncoder().encode(i()), a = new Uint8Array(e.buffer), o = Math.min(r.length, a.length);
				return a.set(r.subarray(0, o), 0), {
					hex: `0x${(n.fnv1a(o) >>> 0).toString(16).padStart(8, "0")}`,
					bytes: o
				};
			}), p = () => {
				v(n().hex).then((e) => {
					e && (f(!0), setTimeout(() => f(!1), 1500));
				});
			};
			var m = R(), h = m.firstChild, g = h.nextSibling.firstChild, y = g.nextSibling.firstChild, b = y.nextSibling;
			h._$$input = (e) => s(e.currentTarget.value), u(g, () => n().bytes, null), u(y, () => n().hex, null), b._$$click = p;
			var x = _();
			return (typeof x == "function" || Array.isArray(x)) && c(() => x, b), u(b, () => l() ? "Copied" : "Copy"), o(() => ({
				e: i(),
				t: r.placeholder ?? "Type text to hash in Wasm...",
				a: a()
			}), ({ e, t, a: n }, r) => {
				e === r?.e && n || (h.value = e ?? ""), t !== r?.t && d(h, "placeholder", t);
			}), m;
		}
	});
}
function J(e) {
	let [i, a] = n(e.initialBytes ?? [
		10,
		20,
		30,
		40,
		50
	]), [s, l] = n(null);
	return t($, {
		title: "Linear Memory Buffer (85 bytes)",
		get source() {
			return N.memorySum;
		},
		get style() {
			return e.style;
		},
		children: (e) => {
			let n = (t) => {
				let n = e.memory(), r = e.exports();
				n && r && (new Uint8Array(n.buffer).set(t, 0), l(r.sum(t.length)));
			};
			var f = z(), p = f.firstChild, m = p.firstChild, h = p.nextSibling.firstChild, g = h.nextSibling, v = g.firstChild.nextSibling, y = v.nextSibling.nextSibling;
			u(p, t(r, {
				get each() {
					return i();
				},
				children: (e, t) => (() => {
					var r = B();
					return r._$$input = (e) => {
						let r = Math.max(0, Math.min(255, Number(e.currentTarget.value) || 0)), o = i().map((e, n) => n === t() ? r : e);
						a(o), n(o);
					}, r.value = e ?? "", o(() => `Byte ${t()}`, (e) => {
						d(r, "aria-label", e);
					}), r;
				})()
			}), m), m._$$click = () => n(i());
			var b = _();
			return (typeof b == "function" || Array.isArray(b)) && c(() => b, m), u(h, () => i().map((e) => e.toString(16).padStart(2, "0")).join(" "), null), u(g, () => i().length, v), u(g, () => s() ?? "—", y), f;
		}
	});
}
function Y(e) {
	let [i, s] = n(e.defaultA ?? 19), [l, d] = n(e.defaultB ?? 23), [f, p] = n([]);
	return t($, {
		title: "Host Imports Bridge (80 bytes)",
		get source() {
			return N.hostImport;
		},
		get style() {
			return g(e.style);
		},
		imports: { env: { onResult: (e) => {
			p((t) => [`env.onResult(${e}) called from Wasm`, ...t].slice(0, 5));
		} } },
		children: (e) => (() => {
			var n = V(), p = n.firstChild.firstChild, h = p.nextSibling.nextSibling, g = h.nextSibling;
			p._$$input = (e) => s(Number(e.currentTarget.value) || 0), h._$$input = (e) => d(Number(e.currentTarget.value) || 0), g._$$click = () => e.exports()?.addAndNotify(i(), l());
			var v = _();
			return (typeof v == "function" || Array.isArray(v)) && c(() => v, g), u(n, (() => {
				var e = m(() => f().length > 0);
				return () => e() ? (() => {
					var e = H();
					return u(e, t(r, {
						get each() {
							return f();
						},
						children: (e) => (() => {
							var t = W();
							return u(t, e), t;
						})()
					})), e;
				})() : U();
			})(), null), o(() => ({
				e: i(),
				t: l(),
				a: a()
			}), ({ e, t, a: n }, r) => {
				e === r?.e && n || (p.value = e ?? ""), t === r?.t && n || (h.value = t ?? "");
			}), n;
		})()
	});
}
p(["click", "input"]);
// src/components/_common/wasm/index.tsx
var X = /* @__PURE__ */ h("<div><div class=\"mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2.5\"><div class=\"flex min-w-0 items-center gap-2\"><span class=\"truncate font-medium text-text-primary\"></span></div></div><!><!>"), Z = /* @__PURE__ */ h("<span>"), Q = /* @__PURE__ */ h("<button type=button class=\"rounded-md border border-border bg-bg-surface-2 px-2 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary disabled:opacity-50 cursor-pointer\">Reload"), te = /* @__PURE__ */ h("<div class=\"mb-3 flex flex-wrap items-center gap-1.5\"><span class=\"text-[11px] text-text-tertiary\">Exports:</span><!><!>"), ne = /* @__PURE__ */ h("<span class=\"rounded-full border border-primary-subtle-border bg-primary-subtle-bg px-2 py-0.5 font-mono text-[10px] font-medium text-primary-600 dark:text-primary-300\">"), re = /* @__PURE__ */ h("<span class=\"rounded-full border border-info-subtle-border bg-info-subtle-bg px-2 py-0.5 font-mono text-[10px] font-medium text-info-subtle-text\">Memory: "), ie = /* @__PURE__ */ h("<div class=\"rounded-md border border-danger-subtle-border bg-danger-subtle-bg p-3 text-xs text-danger-subtle-text\">"), ae = /* @__PURE__ */ h("<div class=\"py-2 text-xs text-text-tertiary\">Instantiating WebAssembly module...");
function $(n) {
	let a = b(() => {
		let e = n.source;
		return typeof e == "function" && e.length === 0 ? e() : e;
	}, { get imports() {
		return n.imports;
	} }), l = e(() => {
		let e = a.exports();
		return e ? Object.entries(e).map(([e, t]) => ({
			name: e,
			isFunc: typeof t == "function"
		})) : [];
	}), p = e(() => {
		let e = a.memoryBytes();
		if (!e) return null;
		let t = Math.round(e / 1024), n = Math.round(e / 65536);
		return `${t} KB (${n} ${n === 1 ? "page" : "pages"})`;
	}), h = e(() => a.loading() ? "Loading" : a.error() ? "Error" : a.exports() ? "Ready" : "Idle"), v = e(() => a.loading() ? "border-warning-subtle-border bg-warning-subtle-bg text-warning-subtle-text" : a.error() ? "border-danger-subtle-border bg-danger-subtle-bg text-danger-subtle-text" : a.exports() ? "border-success-subtle-border bg-success-subtle-bg text-success-subtle-text" : "border-border-subtle bg-bg-surface-2 text-text-tertiary");
	var y = X(), x = y.firstChild, S = x.firstChild, C = S.firstChild, w = x.nextSibling, T = w.nextSibling;
	return u(C, () => n.title ?? "WebAssembly Module"), u(S, (() => {
		var e = m(() => !!(n.showStatus ?? !0));
		return () => e() ? (() => {
			var e = Z();
			return u(e, h), o(() => s(g("inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium", v())), (t, n) => {
				f(e, t, n);
			}), e;
		})() : void 0;
	})(), null), u(x, (() => {
		var e = m(() => !!(n.showReload ?? !0));
		return () => e() ? (() => {
			var e = Q();
			e._$$click = () => a.reload();
			var t = _();
			return (typeof t == "function" || Array.isArray(t)) && c(() => t, e), o(() => a.loading(), (t) => {
				d(e, "disabled", t);
			}), e;
		})() : void 0;
	})(), null), u(y, (() => {
		var e = m(() => !!((n.showExports ?? !0) && l().length > 0));
		return () => e() ? (() => {
			var e = te(), a = e.firstChild.nextSibling, o = a.nextSibling;
			return u(e, t(r, {
				get each() {
					return l();
				},
				children: (e) => (() => {
					var t = ne();
					return u(t, (() => {
						var t = m(() => !!e.isFunc);
						return () => t() ? `${e.name}()` : e.name;
					})()), t;
				})()
			}), a), u(e, t(i, {
				get when() {
					return m(() => !!(n.showMemory ?? !0))() ? p() : n.showMemory ?? !0;
				},
				children: (e) => (() => {
					var t = re();
					return u(t, e, null), t;
				})()
			}), o), e;
		})() : void 0;
	})(), w), u(y, (() => {
		var e = m(() => !a.error());
		return () => e() ? t(i, {
			get when() {
				return a.exports();
			},
			get fallback() {
				return n.loadingFallback ?? ae();
			},
			get children() {
				return n.children(a);
			}
		}) : m(() => !!n.errorFallback)() ? n.errorFallback(a.error(), a.reload) : (() => {
			var e = ie();
			return u(e, () => a.error().message), e;
		})();
	})(), T), o(() => s(g("rounded-lg border border-border bg-bg-surface p-4 text-xs text-text-primary", n.style)), (e, t) => {
		f(y, e, t);
	}), y;
}
p(["click"]);
export { N as WASM_MODULES, q as WasmHasher, Y as WasmHostBridge, J as WasmMemoryInspector, K as WasmPrimeBenchmark, $ as WasmRunner, b as createWasm };
