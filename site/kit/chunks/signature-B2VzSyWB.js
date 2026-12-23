import { B as e, D as t, M as n, c as r, d as i, f as a, k as o, l as s, m as c, o as l, s as u, u as d, y as f } from "./web-eTrTSiU0.js";
import { t as ee } from "./cn-BcNrc0lC.js";
import { t as p } from "./lucide-lazy-DiIjrs2z.js";
// src/components/_common/signature/index.tsx
var te = /* @__PURE__ */ f("<div role=dialog><div class=\"flex items-center justify-between gap-3\"><h2 class=\"text-base font-semibold tracking-tight text-text-primary\"></h2><div class=\"flex items-center gap-2\"><button type=button aria-label=Close class=\"inline-flex h-7 w-7 items-center justify-center rounded-lg text-text-tertiary hover:bg-bg-surface-2 hover:text-text-primary transition-colors cursor-pointer\"></button></div></div><div class=\"mt-4 rounded-xl border border-border-subtle bg-bg-base/60 overflow-hidden\"><div class=\"relative h-44 w-full\"><canvas width=640 height=280 aria-label=\"Signature canvas\"class=\"h-full w-full touch-none cursor-crosshair block\"></canvas></div><div class=\"flex items-center justify-between px-3.5 py-2.5 text-xs text-text-secondary\"><div class=\"flex items-center gap-2\"><button type=button class=\"inline-flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-bg-surface-2 hover:text-text-primary disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer\"><span>Back</span></button><span class=\"h-3.5 w-px bg-border-subtle\"aria-hidden=true></span><button type=button class=\"inline-flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-bg-surface-2 hover:text-text-primary disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer\"><span>Clear</span></button></div><button type=button class=\"inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer\"><span></span></button></div></div><p class=\"mt-3.5 text-xs text-text-secondary\"></p><div class=\"mt-3 rounded-xl border border-border bg-bg-surface overflow-hidden\"><div class=\"flex items-start gap-3 p-3.5\"><button type=button role=switch aria-label=\"Agree to contractual terms\"><span></span></button><span class=\"text-xs leading-relaxed text-text-primary cursor-pointer select-none\"></span></div></div><div class=\"mt-5 flex flex-wrap items-center justify-between gap-3\"><button type=button class=\"inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors cursor-pointer\"><span>Manage signatures</span></button><div class=\"flex items-center gap-2\"><button type=button class=\"inline-flex items-center justify-center rounded-xl border border-border bg-bg-base/70 px-3.5 py-2 text-xs font-medium text-text-primary hover:bg-bg-surface-2 transition-colors cursor-pointer\"></button><button type=button class=\"inline-flex items-center justify-center rounded-xl bg-text-primary px-4 py-2 text-xs font-medium text-bg-base hover:opacity-90 transition-opacity cursor-pointer\">"), m = /* @__PURE__ */ f("<kbd class=\"rounded-md border border-border bg-bg-base px-1.5 py-0.5 font-mono text-[10px] font-medium text-text-tertiary\">ESC"), h = /* @__PURE__ */ f("<span aria-hidden=true class=\"pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-text-tertiary select-none\">Draw your signature here"), ne = /* @__PURE__ */ f("<div role=alert class=\"flex items-center gap-2 border-t border-red-500/15 bg-red-500/8 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-400\"><span>");
function g(u) {
	let f, g = !1, _ = [], [v, y] = n(u.initialStrokes ? u.initialStrokes.map((e) => [...e]) : []), [b, re] = n(!!u.initialAgreed), [ie, x] = n(!!u.initialShowError), [S, C] = n(!1), w = () => v().length > 0, T = (e) => {
		let t = f;
		if (!t) return;
		let n = typeof t.getContext == "function" ? t.getContext("2d") : null;
		if (!n) return;
		let r = t.width, i = t.height;
		if (n.clearRect(0, 0, r, i), e.length !== 0) {
			n.lineCap = "round", n.lineJoin = "round", n.lineWidth = Math.max(2, r / 260), n.strokeStyle = typeof window < "u" && document.documentElement.getAttribute("data-theme") === "dark" ? "#f4f4f5" : "#18181b";
			for (let t of e) {
				if (t.length === 0) continue;
				n.beginPath();
				let e = t[0];
				if (n.moveTo(e.x * r, e.y * i), t.length === 1) n.lineTo(e.x * r + .5, e.y * i + .5);
				else for (let e = 1; e < t.length; e++) {
					let a = t[e];
					n.lineTo(a.x * r, a.y * i);
				}
				n.stroke();
			}
		}
	};
	e(() => {
		if (f) {
			let e = f.getBoundingClientRect();
			e.width > 0 && e.height > 0 && (f.width = Math.round(e.width * 2), f.height = Math.round(e.height * 2)), T(v());
		}
	}), o(() => v(), (e) => {
		T(e);
	});
	let E = (e) => {
		let t = f.getBoundingClientRect(), n = t.width || 1, r = t.height || 1;
		return {
			x: Math.min(1, Math.max(0, (e.clientX - t.left) / n)),
			y: Math.min(1, Math.max(0, (e.clientY - t.top) / r))
		};
	}, ae = (e) => {
		if (f) {
			if (g = !0, _ = [E(e)], typeof f.setPointerCapture == "function") try {
				f.setPointerCapture(e.pointerId);
			} catch {}
			T([...v(), _]);
		}
	}, oe = (e) => {
		g && f && (_.push(E(e)), T([...v(), _]));
	}, D = () => {
		if (g && (g = !1, _.length > 0)) {
			let e = [..._];
			_ = [], y((t) => [...t, e]), C(!1);
		}
	}, O = () => {
		y((e) => e.slice(0, -1)), C(!1);
	}, k = () => {
		y([]), C(!1);
	}, A = () => {
		if (!f || typeof f.toDataURL != "function") return "";
		try {
			return f.toDataURL("image/png");
		} catch {
			return "";
		}
	}, j = () => {
		let e = A();
		C(!0), u.onSaveSignature?.(e);
	}, M = () => {
		let e = !b();
		re(e), e && x(!1);
	}, N = () => {
		b() ? (x(!1), u.onSign?.({
			dataUrl: A(),
			agreed: !0
		})) : x(!0);
	};
	var P = te(), F = P.firstChild, I = F.firstChild, L = I.nextSibling, R = L.firstChild, z = F.nextSibling, B = z.firstChild, V = B.firstChild, H = B.nextSibling.firstChild, U = H.firstChild, se = U.firstChild, W = U.nextSibling.nextSibling, ce = W.firstChild, G = H.nextSibling, K = G.firstChild, q = z.nextSibling, J = q.nextSibling, Y = J.firstChild.firstChild, le = Y.firstChild, X = Y.nextSibling, Z = J.nextSibling.firstChild, ue = Z.firstChild, Q = Z.nextSibling.firstChild, $ = Q.nextSibling;
	return s(I, () => u.title ?? "Sign the contract"), s(L, (() => {
		var e = d(() => !!(u.showEscHint ?? !0));
		return () => e() ? m() : void 0;
	})(), R), R._$$click = () => u.onCancel?.(), s(R, t(p, {
		name: "X",
		size: 16
	})), s(B, (() => {
		var e = d(() => !w());
		return () => e() ? h() : void 0;
	})(), V), V.addEventListener("pointercancel", D), V._$$pointerup = D, V._$$pointermove = oe, V._$$pointerdown = ae, a(() => (e) => {
		f = e;
	}, V), U._$$click = O, s(U, t(p, {
		name: "Undo2",
		size: 13
	}), se), W._$$click = k, s(W, t(p, {
		name: "Eraser",
		size: 13
	}), ce), G._$$click = j, s(G, (() => {
		var e = d(() => !!S());
		return () => e() ? t(p, {
			name: "Check",
			size: 12,
			class: "text-emerald-500"
		}) : void 0;
	})(), K), s(K, () => S() ? "Saved" : "Save signature"), s(q, () => u.description ?? "This contract will be signed by and sent to the subsequent signee"), Y._$$click = M, X._$$click = M, s(X, () => u.agreementText ?? "By signing, I confirm that I have read and therefore agree to all contractual terms, which become legally binding"), s(J, (() => {
		var e = d(() => !(!ie() || b()));
		return () => e() ? (() => {
			var e = ne(), n = e.firstChild;
			return s(e, t(p, {
				name: "OctagonAlert",
				size: 14,
				class: "shrink-0 text-red-600 dark:text-red-400"
			}), n), s(n, () => u.validationMessage ?? "Please confirm that you agree to all terms before signing"), e;
		})() : void 0;
	})(), null), Z._$$click = () => u.onManageSignatures?.(), s(Z, t(p, {
		name: "PenTool",
		size: 13
	}), ue), Q._$$click = () => u.onCancel?.(), s(Q, () => u.cancelLabel ?? "Cancel"), $._$$click = N, s($, () => u.submitLabel ?? "Sign the contract"), r(() => ({
		e: u.title ?? "Sign the contract",
		t: i(ee("w-full max-w-lg rounded-2xl border border-border bg-bg-surface p-5 text-text-primary shadow-sm", u.class)),
		a: !w(),
		o: !w(),
		i: !w(),
		n: b() ? "true" : "false",
		s: i(["relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer", b() ? "bg-text-primary" : "bg-bg-surface-3 border border-border"]),
		h: i(["inline-block h-3.5 w-3.5 rounded-full bg-bg-base shadow-xs transition-transform", b() ? "translate-x-4.5" : "translate-x-0.5"])
	}), ({ e, t, a: n, o: r, i, n: a, s: o, h: s }, u) => {
		e !== u?.e && c(P, "aria-label", e), l(P, t, u?.t), n !== u?.a && c(U, "disabled", n), r !== u?.o && c(W, "disabled", r), i !== u?.i && c(G, "disabled", i), a !== u?.n && c(Y, "aria-checked", a), l(Y, o, u?.s), l(le, s, u?.h);
	}), P;
}
u([
	"click",
	"pointerdown",
	"pointermove",
	"pointerup"
]);
export { g as Signature, g as default };
