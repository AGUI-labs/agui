import { A as e, D as t, M as n, S as r, c as i, d as a, g as o, l as s, m as c, o as l, s as u, u as d, y as f, z as p } from "./web-eTrTSiU0.js";
import { t as ee } from "./cn-BcNrc0lC.js";
import { t as m } from "./lucide-lazy-DiIjrs2z.js";
// src/components/_common/voiceRecorder/index.tsx
var h = /* @__PURE__ */ f("<div role=region aria-label=\"Voice recorder\"><div class=\"relative flex flex-col items-center\"><span aria-live=off class=\"mb-1.5 font-mono text-xs font-medium tracking-wide text-red-500 tabular-nums\"></span><div class=\"relative w-full rounded-xl border border-border-subtle bg-bg-surface-2 px-4 py-4\"><div aria-hidden=true class=\"pointer-events-none absolute left-1/2 -top-2.5 bottom-0 z-10 flex -translate-x-1/2 flex-col items-center\"><span class=\"h-2 w-2 rounded-full bg-red-500 shadow-xs\"></span><span class=\"w-0.5 flex-1 bg-red-500\"></span></div><div class=\"flex h-11 items-center\"><div class=\"flex h-full w-1/2 items-center justify-end gap-[3px] pr-2 overflow-hidden\"></div><div class=\"flex h-full w-1/2 items-center pl-1\"><div class=\"h-[1.5px] w-full rounded-full bg-border-strong\"></div></div></div></div></div><div class=\"mt-3 flex items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-bg-surface-2 px-2.5 py-2\"><button type=button></button><button type=button aria-label=\"Bookmark timestamp\"class=\"inline-flex h-9 w-9 items-center justify-center rounded-full bg-red-500/18 text-red-500 hover:bg-red-500/25 transition-colors cursor-pointer\">"), g = /* @__PURE__ */ f("<span class=\"w-[2.5px] shrink-0 rounded-full bg-text-primary transition-all duration-75\"style=min-height:4px>"), _ = /* @__PURE__ */ f("<div class=\"mt-2.5 flex flex-wrap items-center gap-1.5 px-1\">"), v = /* @__PURE__ */ f("<span class=\"inline-flex items-center gap-1 rounded-md border border-red-500/25 bg-red-500/10 px-2 py-0.5 font-mono text-[11px] text-red-500\"><span>");
function y(e) {
	let t = Math.max(0, Math.floor(e)), n = Math.floor(t / 1e3), r = Math.floor(n / 60), i = n % 60, a = Math.floor(t % 1e3 / 10);
	return `${r}:${String(i).padStart(2, "0")}:${String(a).padStart(2, "0")}`;
}
function b(u) {
	let f = () => u.maxBars ?? 34, [b, x] = n(u.initialSamples ?? []), [S, C] = n(u.initialElapsedMs ?? 0), [w, T] = n(u.initialStatus ?? (u.initialSamples?.length ? "paused" : "idle")), [E, te] = n([]), D, O, k, A, j, M, N, P, F = [], I, L = u.initialElapsedMs ?? 0, R = () => {
		O !== void 0 && (clearInterval(O), O = void 0), k && k.pause();
	}, z = () => {
		if (D !== void 0 && (clearInterval(D), D = void 0), R(), M && M.state !== "inactive") try {
			M.stop();
		} catch {}
		if (j) {
			for (let e of j.getTracks()) e.stop();
			j = void 0;
		}
		N && typeof N.close == "function" && (N.close().catch(() => {}), N = void 0), P = void 0;
	};
	p(() => {
		if (z(), A) {
			try {
				URL.revokeObjectURL(A);
			} catch {}
			A = void 0;
		}
	});
	let B = e(() => y(S())), V = e(() => {
		let e = b(), t = f();
		return e.length > t ? e.slice(e.length - t) : e;
	}), H = () => {
		if (P) {
			let e = new Uint8Array(P.frequencyBinCount);
			P.getByteTimeDomainData(e);
			let t = 0;
			for (let n = 0; n < e.length; n++) {
				let r = Math.abs(e[n] - 128) / 128;
				r > t && (t = r);
			}
			if (t > .01) return Math.min(1, Math.max(.18, (t * 3.2) ** .75));
		}
		let e = b(), t = e.length > 0 ? e[e.length - 1] : .48, n = (Math.random() - .5) * .55;
		return Math.min(.96, Math.max(.18, t + n));
	}, U = () => {
		let e = Math.max(L, S(), 1e3);
		if (C(0), T("playing"), I && typeof Audio < "u" && typeof URL.createObjectURL == "function") {
			if (A) try {
				URL.revokeObjectURL(A);
			} catch {}
			A = URL.createObjectURL(I), k = new Audio(A), k.play().catch(() => {});
		}
		O = setInterval(() => {
			C((t) => {
				let n = t + 50;
				return n >= e ? (R(), T("stopped"), e) : n;
			});
		}, 50);
	}, W = async () => {
		let e = w();
		if (e !== "recording" && e !== "playing") {
			if (e === "stopped") U();
			else {
				if (T("recording"), u.onStart?.(), typeof navigator < "u" && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia == "function") try {
					if (j = await navigator.mediaDevices.getUserMedia({ audio: !0 }), typeof AudioContext < "u") {
						N = new AudioContext();
						let e = N.createMediaStreamSource(j);
						P = N.createAnalyser(), P.fftSize = 256, e.connect(P);
					}
					typeof MediaRecorder < "u" && (F = [], M = new MediaRecorder(j), M.ondataavailable = (e) => {
						e.data.size > 0 && F.push(e.data);
					}, M.onstop = () => {
						F.length > 0 && (I = new Blob(F, { type: "audio/webm" }));
					}, M.start());
				} catch {
					if (u.fallbackSimulation === !1) {
						T("idle");
						return;
					}
				}
				D = setInterval(() => {
					C((e) => {
						let t = e + 80;
						return L = t, t;
					}), x((e) => [...e, H()]);
				}, 80);
			}
		}
	}, G = () => {
		let e = w();
		e === "recording" ? (z(), T("paused"), u.onPause?.(S())) : e === "playing" && (R(), T("paused"), u.onPause?.(S()));
	}, K = () => {
		let e = {
			id: `bm-${Date.now()}-${E().length + 1}`,
			timeMs: S(),
			label: B()
		};
		te((t) => [...t, e]), u.onBookmark?.(e);
	}, q = () => w() === "recording" || w() === "playing", J = () => w() === "paused";
	var Y = h(), X = Y.firstChild, Z = X.firstChild, ne = Z.nextSibling.firstChild.nextSibling.firstChild, Q = X.nextSibling.firstChild, $ = Q.nextSibling;
	return s(Z, B), s(ne, t(r, {
		get each() {
			return V();
		},
		children: (e) => (() => {
			var t = g();
			return i(() => `${Math.round(Math.max(18, Math.min(100, e * 100)))}%`, (e) => {
				o(t, "height", e);
			}), t;
		})()
	})), Q._$$click = () => {
		q() ? G() : W();
	}, s(Q, t(m, {
		get name() {
			return q() ? "Pause" : "Play";
		},
		size: 14,
		class: "fill-current"
	})), $._$$click = K, s($, t(m, {
		name: "Bookmark",
		size: 14,
		class: "fill-current"
	})), s(Y, (() => {
		var e = d(() => E().length > 0);
		return () => e() ? (() => {
			var e = _();
			return s(e, t(r, {
				get each() {
					return E();
				},
				children: (e) => (() => {
					var n = v(), r = n.firstChild;
					return s(n, t(m, {
						name: "Bookmark",
						size: 10,
						class: "fill-current"
					}), r), s(r, () => e.label), n;
				})()
			})), e;
		})() : void 0;
	})(), null), i(() => ({
		e: a(ee("w-full max-w-md rounded-2xl border border-border bg-bg-surface p-4 text-text-primary shadow-sm", u.class)),
		t: q() ? "Pause" : "Play or record",
		a: q() ? "true" : "false",
		o: a(["inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer", q() ? "bg-red-500/18 text-red-500 hover:bg-red-500/25" : J() ? "bg-primary-500/18 text-primary-500 hover:bg-primary-500/25" : "bg-bg-surface-3 text-text-primary hover:brightness-110"])
	}), ({ e, t, a: n, o: r }, i) => {
		l(Y, e, i?.e), t !== i?.t && c(Q, "aria-label", t), n !== i?.a && c(Q, "aria-pressed", n), l(Q, r, i?.o);
	}), Y;
}
u(["click"]);
export { b as VoiceRecorder, b as default, y as formatVoiceTimestamp };
