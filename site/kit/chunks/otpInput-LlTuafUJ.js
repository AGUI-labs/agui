import { A as e, D as t, M as n, b as r, c as i, d as a, f as o, h as s, k as c, l, m as u, o as d, s as f, u as p, w as m, y as h } from "./web-eTrTSiU0.js";
import { t as g } from "./cn-BcNrc0lC.js";
// src/components/_common/otpInput/index.tsx
var _ = /* @__PURE__ */ h("<div role=region><h2 class=\"text-xl font-bold tracking-tight text-text-primary\"></h2><p class=\"mt-1.5 text-xs text-text-secondary\"></p><div role=group aria-label=\"One-time password digits\"class=\"mt-6 flex items-center justify-center gap-2.5\"></div><button type=button class=\"mt-6 w-full rounded-xl bg-text-primary py-3 text-sm font-semibold text-bg-base hover:opacity-90 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50\">"), v = /* @__PURE__ */ h("<input autocomplete=one-time-code>"), y = /* @__PURE__ */ h("<p role=alert class=\"mt-3 text-xs font-medium text-red-500\">");
function b(f) {
	let h = e(() => Math.max(2, f.length ?? 6)), b = [], x = (e, t) => {
		let n = e.slice(0, t).split("");
		return Array.from({ length: t }, (e, t) => n[t] ?? "");
	}, [S, C] = n([]), [w, T] = n(null), [E, D] = n(null);
	c(() => [f.initialValue, h()], ([e, t]) => {
		C(e === void 0 ? (e) => x(e.join(""), t) : x(e, t));
	});
	let O = e(() => S().join("")), k = e(() => S().every((e) => e.length === 1)), A = e(() => f.error ?? E()), j = (e) => (f.mode ?? "numeric") === "numeric" ? e.replace(/\D/g, "") : e.replace(/[^a-zA-Z0-9]/g, ""), M = (e) => {
		D(null), C((t) => {
			let n = e(t), r = n.join("");
			return f.onChange?.(r), n.length === h() && n.every((e) => e.length === 1) && f.onComplete?.(r), n;
		});
	}, N = (e) => {
		let t = Math.max(0, Math.min(h() - 1, e));
		b[t]?.focus(), b[t]?.select();
	}, P = (e, t) => {
		if (f.disabled) return;
		let n = j(t);
		n ? n.length > 1 ? (M((t) => {
			let r = [...t];
			for (let t = 0; t < n.length && e + t < h(); t++) r[e + t] = n[t];
			return r;
		}), N(Math.min(h() - 1, e + n.length))) : (M((t) => {
			let r = [...t];
			return r[e] = n[0], r;
		}), e < h() - 1 && N(e + 1)) : M((t) => {
			let n = [...t];
			return n[e] = "", n;
		});
	}, F = (e, t) => {
		if (!f.disabled) {
			if (t.key === "Backspace") {
				t.preventDefault();
				let n = !1;
				M((t) => {
					let r = [...t];
					return r[e] ? r[e] = "" : e > 0 && (r[e - 1] = "", n = !0), r;
				}), n && N(e - 1);
			} else t.key === "ArrowLeft" && e > 0 ? (t.preventDefault(), N(e - 1)) : t.key === "ArrowRight" && e < h() - 1 ? (t.preventDefault(), N(e + 1)) : t.key === "Enter" && (t.preventDefault(), L());
		}
	}, I = (e, t) => {
		if (f.disabled) return;
		t.preventDefault();
		let n = j(t.clipboardData?.getData("text") ?? "");
		n && (M((t) => {
			let r = [...t];
			for (let t = 0; t < n.length && e + t < h(); t++) r[e + t] = n[t];
			return r;
		}), N(Math.min(h() - 1, e + n.length)));
	}, L = () => {
		if (!f.disabled) {
			if (k()) D(null), f.onVerify?.(O());
			else {
				D(`Please enter all ${h()} digits.`);
				let e = S().findIndex((e) => !e);
				e >= 0 && N(e);
			}
		}
	};
	var R = _(), z = R.firstChild, B = z.nextSibling, V = B.nextSibling, H = V.nextSibling;
	return l(z, () => f.title ?? "Verification Code"), l(B, () => f.description ?? `We sent a ${h()}-digit code to your device.`), l(V, t(m, {
		get count() {
			return h();
		},
		children: (e) => {
			let t = () => w() === e;
			var n = v();
			return n.addEventListener("paste", (t) => I(e, t)), n._$$keydown = (t) => F(e, t), n._$$input = (t) => P(e, t.currentTarget.value), n.addEventListener("blur", () => T((t) => t === e ? null : t)), n.addEventListener("focus", () => T(e)), u(n, "aria-label", `Digit ${e + 1}`), o(() => (t) => {
				b[e] = t;
			}, n), i(() => ({
				e: f.masked ? "password" : "text",
				t: (f.mode ?? "numeric") === "numeric" ? "numeric" : "text",
				a: h(),
				o: f.disabled,
				i: S()[e] ?? "",
				n: a(["h-12 w-11 rounded-xl border bg-bg-surface text-center font-mono text-base font-semibold text-text-primary shadow-2xs transition-all focus:outline-none disabled:opacity-50", t() ? "border-blue-500 ring-3 ring-blue-500/20" : "border-border hover:border-border-strong"]),
				s: r()
			}), ({ e, t, a: r, o: i, i: a, n: o, s: c }, l) => {
				e !== l?.e && u(n, "type", e), t !== l?.t && u(n, "inputMode", t), r !== l?.a && u(n, "maxLength", r), i !== l?.o && u(n, "disabled", i), a === l?.i && c || s(n, "value", a), d(n, o, l?.n);
			}), n;
		}
	})), l(R, (() => {
		var e = p(() => !!A());
		return () => e() ? (() => {
			var e = y();
			return l(e, A), e;
		})() : void 0;
	})(), H), H._$$click = L, l(H, () => f.submitLabel ?? "Verify Account"), i(() => ({
		e: f.title ?? "Verification Code",
		t: a(g("w-full max-w-md rounded-2xl border border-border bg-bg-surface p-7 text-center text-text-primary shadow-sm", f.class)),
		a: f.disabled
	}), ({ e, t, a: n }, r) => {
		e !== r?.e && u(R, "aria-label", e), d(R, t, r?.t), n !== r?.a && u(H, "disabled", n);
	}), R;
}
f([
	"click",
	"input",
	"keydown"
]);
export { b as OTPInput, b as default };
