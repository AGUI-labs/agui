import { A as e, B as t, D as n, M as r, S as i, b as a, c as o, d as s, f as c, g as l, k as ee, l as u, m as d, o as f, s as p, u as m, y as h, z as g } from "./web-eTrTSiU0.js";
import { t as _ } from "./cn-BcNrc0lC.js";
import { t as v } from "./lucide-lazy-DiIjrs2z.js";
// src/components/_common/videoPlayer/index.tsx
var y = /* @__PURE__ */ h("<div><div tabIndex=0 role=region><video playsinline preload=metadata class=\"h-full w-full object-cover cursor-pointer\"></video><!><div><div role=slider tabIndex=0 aria-label=\"Seek video\"aria-valuemin=0 class=\"group/seek relative mb-2.5 flex h-3 w-full cursor-pointer items-center\"><div class=\"relative h-1 w-full overflow-hidden rounded-full bg-white/25 group-hover/seek:h-1.5 transition-all\"><div class=\"absolute inset-y-0 left-0 bg-white/35\"></div><div class=\"absolute inset-y-0 left-0 bg-primary-500\"></div></div><span class=\"pointer-events-none absolute h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow-sm opacity-0 group-hover/seek:opacity-100 transition-opacity\"></span></div><div class=\"flex items-center justify-between gap-2 text-xs\"><div class=\"flex items-center gap-1.5\"><button type=button class=\"inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer\"></button><button type=button aria-label=\"Rewind 10 seconds\"class=\"inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer\"></button><button type=button aria-label=\"Forward 10 seconds\"class=\"inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer\"></button><div class=\"flex items-center gap-1.5\"><button type=button class=\"inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer\"></button><input type=range aria-label=Volume min=0 max=1 step=0.05 class=\"hidden sm:block h-1 w-16 accent-white cursor-pointer\"></div><span class=\"ml-1 font-mono text-[11px] text-white/90 tabular-nums\"> / <!></span></div><div class=\"flex items-center gap-1\"><div class=relative><button type=button aria-label=\"Playback speed\"class=\"inline-flex h-8 items-center justify-center rounded-lg px-2 font-mono text-[11px] hover:bg-white/15 transition-colors cursor-pointer\">x</button></div><button type=button></button><button type=button class=\"inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer\">"), te = /* @__PURE__ */ h("<div class=\"flex w-full aspect-video flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-bg-surface-2 p-6 text-center text-text-secondary\"><div class=space-y-1><p class=\"text-sm font-medium text-text-primary\">Playing in mini-player</p><p class=\"text-xs text-text-tertiary\">Click the mini-player icon or Restore to bring the video back here.</p></div><button type=button class=\"inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg-surface px-3.5 py-1.5 text-xs font-medium text-text-primary hover:bg-bg-surface-3 transition-colors cursor-pointer\">Restore player"), b = /* @__PURE__ */ h("<div class=\"pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 to-transparent px-4 py-3\"><p class=\"truncate text-sm font-medium text-white\">"), ne = /* @__PURE__ */ h("<button type=button class=\"absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex h-14 w-14 items-center justify-center rounded-full bg-black/65 text-white border border-white/20 backdrop-blur-md hover:bg-black/80 hover:scale-105 transition-all cursor-pointer\">"), x = /* @__PURE__ */ h("<div role=menu aria-label=\"Playback speed options\"class=\"absolute bottom-10 right-0 z-30 flex flex-col rounded-xl border border-white/15 bg-black/90 p-1 shadow-lg backdrop-blur-md\">"), S = /* @__PURE__ */ h("<button type=button role=menuitem>x");
function C(e) {
	if (!Number.isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
	return n > 0 ? `${n}:${String(r).padStart(2, "0")}:${String(i).padStart(2, "0")}` : `${r}:${String(i).padStart(2, "0")}`;
}
function w(p) {
	let h, w, T, E, [D, O] = r(!1), [re, ie] = r(!1), [k, ae] = r(0), [A, oe] = r(0), [se, ce] = r(0), [j, M] = r(1), [N, P] = r(!1), [le, ue] = r(1), [de, fe] = r(!1), [F, pe] = r(!1), [me, I] = r(!0), [he, L] = r(!1);
	ee(() => !!p.muted, (e) => {
		P(e), e && M(0);
	});
	let ge = e(() => p.playbackRates ?? [
		.5,
		1,
		1.25,
		1.5,
		2
	]), _e = e(() => {
		let e = A();
		return !e || e <= 0 ? 0 : Math.min(100, Math.max(0, k() / e * 100));
	}), R = () => {
		E && clearTimeout(E), I(!0), D() && (E = setTimeout(() => {
			I(!1), L(!1);
		}, 2400));
	};
	t(() => {
		if (typeof document > "u") return;
		let e = () => {
			fe(document.fullscreenElement === h);
		};
		return document.addEventListener("fullscreenchange", e), () => document.removeEventListener("fullscreenchange", e);
	}), g(() => {
		E && clearTimeout(E);
	});
	let z = () => {
		let e = w;
		if (e) {
			if (e.paused || e.ended) {
				let t = typeof e.play == "function" ? e.play() : void 0;
				t && typeof t.catch == "function" && t.catch(() => {}), O(!0), R(), p.onPlay?.();
			} else typeof e.pause == "function" && e.pause(), O(!1), I(!0), p.onPause?.();
		}
	}, ve = (e) => {
		let t = w, n = A() || t?.duration || 0, r = Math.min(n > 0 ? n : e, Math.max(0, e));
		t && (t.currentTime = r), ae(r), R();
	}, B = (e) => {
		ve(k() + e);
	}, ye = () => {
		let e = w, t = !N();
		P(t), e && (e.muted = t, !t && j() === 0 && (e.volume = .7, M(.7)));
	}, be = (e) => {
		let t = Math.min(1, Math.max(0, e));
		M(t), P(t === 0), w && (w.volume = t, w.muted = t === 0);
	}, xe = (e) => {
		ue(e), w && (w.playbackRate = e), L(!1);
	}, Se = () => {
		pe((e) => !e), R();
	}, Ce = async () => {
		if (typeof document < "u" && h) try {
			document.fullscreenElement === h ? await document.exitFullscreen() : typeof h.requestFullscreen == "function" && await h.requestFullscreen();
		} catch {}
	}, we = (e) => {
		if (!T) return;
		let t = T.getBoundingClientRect(), n = t.width > 0 ? (e.clientX - t.left) / t.width : 0;
		ve(n * A());
	}, Te = (e) => {
		let t = e.key.toLowerCase();
		t === " " || t === "k" ? (e.preventDefault(), z()) : t === "m" ? (e.preventDefault(), ye()) : t === "f" ? (e.preventDefault(), Ce()) : e.key === "ArrowLeft" ? (e.preventDefault(), B(-5)) : e.key === "ArrowRight" && (e.preventDefault(), B(5));
	};
	var V = y(), H = V.firstChild, U = H.firstChild, Ee = U.nextSibling, W = Ee.nextSibling, G = W.firstChild, De = G.firstChild, Oe = De.firstChild, ke = Oe.nextSibling, Ae = De.nextSibling, je = G.nextSibling.firstChild, K = je.firstChild, q = K.nextSibling, J = q.nextSibling, Me = J.nextSibling, Y = Me.firstChild, Ne = Y.nextSibling, X = Me.nextSibling, Pe = X.firstChild, Fe = Pe.nextSibling, Ie = je.nextSibling.firstChild, Z = Ie.firstChild, Le = Z.firstChild, Q = Ie.nextSibling, $ = Q.nextSibling;
	return u(V, (() => {
		var e = m(() => !!F());
		return () => e() ? (() => {
			var e = te(), t = e.firstChild, r = t.nextSibling;
			return u(e, n(v, {
				name: "PictureInPicture2",
				size: 26,
				class: "text-text-tertiary"
			}), t), r._$$click = Se, e;
		})() : void 0;
	})(), H), H.addEventListener("mouseleave", () => {
		D() && (I(!1), L(!1));
	}), H._$$mousemove = R, H._$$keydown = Te, c(() => (e) => {
		h = e;
	}, H), U.addEventListener("canplay", () => ie(!1)), U.addEventListener("waiting", () => ie(!0)), U.addEventListener("ended", () => {
		O(!1), I(!0), p.onEnded?.();
	}), U.addEventListener("pause", () => {
		O(!1), I(!0);
	}), U.addEventListener("play", () => {
		O(!0), R();
	}), U.addEventListener("timeupdate", (e) => {
		let t = e.currentTarget;
		if (ae(t.currentTime || 0), t.buffered && t.buffered.length > 0 && t.duration > 0) {
			let e = t.buffered.end(t.buffered.length - 1);
			ce(Math.min(100, e / t.duration * 100));
		}
	}), U.addEventListener("loadedmetadata", (e) => {
		oe(e.currentTarget.duration || 0);
	}), U._$$click = z, c(() => (e) => {
		w = e;
	}, U), u(H, (() => {
		var e = m(() => !!(p.title && me()));
		return () => e() ? (() => {
			var e = b(), t = e.firstChild;
			return u(t, () => p.title), e;
		})() : void 0;
	})(), Ee), u(H, (() => {
		var e = m(() => !(D() && !re()));
		return () => e() ? (() => {
			var e = ne();
			return e._$$click = z, u(e, (() => {
				var e = m(() => !re());
				return () => e() ? n(v, {
					name: "Play",
					size: 22,
					class: "translate-x-0.5 fill-current"
				}) : n(v, {
					name: "Loader2",
					size: 22,
					class: "animate-spin"
				});
			})()), o(() => D() ? "Buffering" : "Play video", (t) => {
				d(e, "aria-label", t);
			}), e;
		})() : void 0;
	})(), W), G._$$click = we, c(() => (e) => {
		T = e;
	}, G), K._$$click = z, u(K, n(v, {
		get name() {
			return D() ? "Pause" : "Play";
		},
		size: 16,
		class: "fill-current"
	})), q._$$click = () => B(-10), u(q, n(v, {
		name: "RotateCcw",
		size: 15
	})), J._$$click = () => B(10), u(J, n(v, {
		name: "RotateCw",
		size: 15
	})), Y._$$click = ye, u(Y, n(v, {
		get name() {
			return N() || j() === 0 ? "VolumeX" : "Volume2";
		},
		size: 16
	})), Ne._$$input = (e) => be(Number(e.currentTarget.value)), u(X, () => C(k()), Pe), u(X, () => C(A()), Fe), Z._$$click = () => L((e) => !e), u(Z, le, Le), u(Ie, (() => {
		var e = m(() => !!he());
		return () => e() ? (() => {
			var e = x();
			return u(e, n(i, {
				get each() {
					return ge();
				},
				children: (e) => (() => {
					var t = S(), n = t.firstChild;
					return t._$$click = () => xe(e), u(t, e, n), o(() => s(["rounded-lg px-3 py-1 text-left font-mono text-[11px] transition-colors cursor-pointer", le() === e ? "bg-white/20 text-white font-semibold" : "text-white/80 hover:bg-white/10 hover:text-white"]), (e, n) => {
						f(t, e, n);
					}), t;
				})()
			})), e;
		})() : void 0;
	})(), null), Q._$$click = Se, u(Q, n(v, {
		name: "PictureInPicture2",
		size: 15
	})), $._$$click = () => void Ce(), u($, n(v, {
		get name() {
			return de() ? "Minimize" : "Maximize";
		},
		size: 15
	})), o(() => ({
		e: s(_("relative w-full", p.class)),
		t: p.title ?? "Video player",
		a: s(["group overflow-hidden rounded-2xl border border-border bg-black text-white select-none focus:outline-none aspect-video", F() ? "fixed bottom-5 right-5 z-50 w-80 sm:w-96 shadow-2xl ring-1 ring-white/15" : "relative w-full shadow-sm"]),
		o: p.src,
		i: p.poster,
		n: p.autoPlay,
		s: p.loop,
		h: N(),
		r: s(["absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-3.5 pb-3 pt-8 transition-opacity duration-200", me() || !D() ? "opacity-100" : "opacity-0 pointer-events-none"]),
		d: Math.round(A()),
		l: Math.round(k()),
		u: `${se()}%`,
		c: `${_e()}%`,
		w: `${_e()}%`,
		m: D() ? "Pause" : "Play",
		f: N() ? "Unmute" : "Mute",
		y: N() ? 0 : j(),
		g: he() ? "true" : "false",
		p: F() ? "Exit mini-player" : "Mini-player",
		b: F() ? "true" : "false",
		T: s(["inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer", F() ? "bg-white/25 text-white" : "hover:bg-white/15"]),
		A: de() ? "Exit fullscreen" : "Fullscreen",
		O: a()
	}), ({ e, t, a: n, o: r, i, n: a, s: o, h: s, r: c, d: ee, l: u, u: p, c: m, w: h, m: g, f: _, y: v, g: y, p: te, b, T: ne, A: x, O: S }, C) => {
		f(V, e, C?.e), t !== C?.t && d(H, "aria-label", t), f(H, n, C?.a), r !== C?.o && d(U, "src", r), i !== C?.i && d(U, "poster", i), a !== C?.n && d(U, "autoplay", a), o !== C?.s && d(U, "loop", o), s === C?.h && S || (U.muted = s), f(W, c, C?.r), ee !== C?.d && d(G, "aria-valuemax", ee), u !== C?.l && d(G, "aria-valuenow", u), p !== C?.u && l(Oe, "width", p), m !== C?.c && l(ke, "width", m), h !== C?.w && l(Ae, "left", h), g !== C?.m && d(K, "aria-label", g), _ !== C?.f && d(Y, "aria-label", _), v === C?.y && S || (Ne.value = v ?? ""), y !== C?.g && d(Z, "aria-expanded", y), te !== C?.p && d(Q, "aria-label", te), b !== C?.b && d(Q, "aria-pressed", b), f(Q, ne, C?.T), x !== C?.A && d($, "aria-label", x);
	}), V;
}
p([
	"keydown",
	"mousemove",
	"click",
	"input"
]);
export { w as VideoPlayer, w as default, C as formatVideoTime };
