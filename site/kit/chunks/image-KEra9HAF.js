import { B as e, D as t, L as n, M as r, T as i, _ as a, c as o, d as s, f as c, k as l, l as u, m as d, n as f, o as p, s as m, u as h, y as g } from "./web-eTrTSiU0.js";
import { t as _ } from "./cn-BcNrc0lC.js";
import { o as v } from "./motion-hyq8DZYY.js";
// src/components/_common/image/index.tsx
var y = /* @__PURE__ */ g("<figcaption>"), b = /* @__PURE__ */ g("<figure><div><!><!><!><!></div><!><!>"), x = /* @__PURE__ */ g("<div class=\"skeleton-shimmer absolute inset-0 z-10\"aria-hidden=true>"), S = /* @__PURE__ */ g("<img>", 1), C = /* @__PURE__ */ g("<div class=\"flex min-h-[120px] h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-text-tertiary\"><svg width=24 height=24 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=1.6 stroke-linecap=round stroke-linejoin=round aria-hidden=true><rect width=18 height=18 x=3 y=3 rx=2 ry=2></rect><circle cx=9 cy=9 r=2></circle><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"></path></svg><span class=\"text-xs font-medium text-text-secondary\">"), w = /* @__PURE__ */ g("<div class=\"pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5\">"), T = /* @__PURE__ */ g("<span aria-hidden=true class=\"pointer-events-none absolute right-2.5 bottom-2.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-md border border-border bg-bg-surface/85 text-text-primary opacity-0 backdrop-blur-sm transition-opacity duration-[150ms] group-hover:opacity-100\"><svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><circle cx=11 cy=11 r=8></circle><path d=\"m21 21-4.3-4.3\"></path><path d=\"M11 8v6\"></path><path d=\"M8 11h6\">"), E = /* @__PURE__ */ g("<div role=dialog aria-modal=true class=\"fixed inset-0 z-[110] flex flex-col items-center justify-center gap-3 bg-black/80 p-6 backdrop-blur-sm\"><button type=button aria-label=\"Close zoomed image\"class=\"absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-bg-surface text-text-primary hover:bg-bg-surface-2 cursor-pointer\"><svg width=14 height=14 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round aria-hidden=true><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button><img class=\"max-h-[82vh] max-w-[90vw] rounded-lg border border-border object-contain\">"), D = /* @__PURE__ */ g("<p class=\"max-w-xl text-center text-xs text-white/85\">"), O = {
	auto: "",
	"1/1": "aspect-square",
	"4/3": "aspect-[4/3]",
	"16/9": "aspect-video",
	"21/9": "aspect-[21/9]",
	"3/4": "aspect-[3/4]"
}, k = {
	cover: "object-cover",
	contain: "object-contain",
	fill: "object-fill",
	none: "object-none",
	"scale-down": "object-scale-down"
}, A = {
	none: "rounded-none",
	sm: "rounded-sm",
	md: "rounded-md",
	lg: "rounded-lg",
	xl: "rounded-xl",
	full: "rounded-full"
}, j = {
	left: "text-left",
	center: "text-center",
	right: "text-right"
};
function M(e) {
	var t = y();
	return u(t, () => e.children), o(() => s(_("mt-2 text-xs leading-relaxed text-text-secondary", j[e.align ?? "left"], e.class)), (e, n) => {
		p(t, e, n);
	}), t;
}
function N(m) {
	let g = n(m, "src", "alt", "fallbackSrc", "fallback", "caption", "captionAlign", "aspectRatio", "fit", "radius", "zoomable", "showSkeleton", "overlay", "figureClass", "frameClass", "captionClass", "class", "onLoadStatusChange", "onLoad", "onError"), [y, j] = r("loading"), [N, P] = r(m.src), [F, I] = r(!1), L, R, z = (e) => {
		j(e), m.onLoadStatusChange?.(e);
	};
	l(() => m.src, (e) => {
		P(e), z("loading");
	}), e(() => {
		L && L.complete && L.naturalWidth > 0 && z("loaded");
	}), l(() => F(), (e) => {
		if (!e || typeof document > "u") return;
		let t = (e) => {
			e.key === "Escape" && I(!1);
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), l(() => !!(m.zoomable && y() === "loaded" && R), (e) => {
		if (e && R) return v(R);
	});
	let B = () => A[m.radius ?? "lg"];
	var V = b(), H = V.firstChild, U = H.firstChild, W = U.nextSibling, G = W.nextSibling, K = G.nextSibling, q = H.nextSibling, J = q.nextSibling;
	H._$$keydown = (e) => {
		m.zoomable && y() === "loaded" && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), I(!0));
	}, H._$$click = () => {
		m.zoomable && y() === "loaded" && I(!0);
	};
	var Y = R;
	return typeof Y == "function" || Array.isArray(Y) ? c(() => Y, H) : R = H, u(H, (() => {
		var e = h(() => !!((m.showSkeleton ?? !0) && y() === "loading"));
		return () => e() ? x() : void 0;
	})(), U), u(H, (() => {
		var e = h(() => y() !== "error");
		return () => e() ? (() => {
			var e = S();
			a(e, [{
				get src() {
					return N();
				},
				get alt() {
					return m.alt;
				},
				get loading() {
					return m.loading ?? "lazy";
				},
				get decoding() {
					return m.decoding ?? "async";
				},
				onLoad: (e) => {
					z("loaded"), typeof m.onLoad == "function" && m.onLoad(e);
				},
				onError: (e) => {
					m.fallbackSrc && N() !== m.fallbackSrc ? P(m.fallbackSrc) : (z("error"), typeof m.onError == "function" && m.onError(e));
				},
				get class() {
					return _("block h-full w-full transition-[opacity,transform] duration-[280ms] ease-[var(--ease-out)]", k[m.fit ?? "cover"], y() === "loaded" ? "opacity-100 scale-100" : "opacity-0 scale-[1.01]", m.zoomable && y() === "loaded" ? "group-hover:scale-[1.02]" : "", m.class);
				}
			}, g], !1);
			var t = L;
			return typeof t == "function" || Array.isArray(t) ? c(() => t, e) : L = e, e;
		})() : t(i, {
			get when() {
				return !m.fallback;
			},
			get fallback() {
				return m.fallback;
			},
			get children() {
				var e = C(), t = e.firstChild.nextSibling;
				return u(t, () => m.alt || "Image unavailable"), e;
			}
		});
	})(), W), u(H, (() => {
		var e = h(() => !!m.overlay);
		return () => e() ? (() => {
			var e = w();
			return u(e, () => m.overlay), e;
		})() : void 0;
	})(), G), u(H, (() => {
		var e = h(() => !!(m.zoomable && y() === "loaded"));
		return () => e() ? T() : void 0;
	})(), K), u(V, (() => {
		var e = h(() => !!m.caption);
		return () => e() ? t(M, {
			get align() {
				return m.captionAlign;
			},
			get class() {
				return m.captionClass;
			},
			get children() {
				return m.caption;
			}
		}) : void 0;
	})(), q), u(V, (() => {
		var e = h(() => !!(F() && typeof document < "u"));
		return () => e() ? t(f, {
			get mount() {
				return document.body;
			},
			get children() {
				var e = E(), t = e.firstChild, n = t.nextSibling;
				return e._$$click = () => I(!1), t._$$click = () => I(!1), n._$$click = (e) => e.stopPropagation(), u(e, (() => {
					var e = h(() => !!m.caption);
					return () => e() ? (() => {
						var e = D();
						return u(e, () => m.caption), e;
					})() : void 0;
				})(), null), o(() => ({
					e: m.alt,
					t: N(),
					a: m.alt
				}), ({ e: t, t: r, a: i }, a) => {
					t !== a?.e && d(e, "aria-label", t), r !== a?.t && d(n, "src", r), i !== a?.a && d(n, "alt", i);
				}), e;
			}
		}) : void 0;
	})(), J), o(() => ({
		e: s(_("m-0 flex flex-col", m.figureClass)),
		t: m.zoomable ? "button" : void 0,
		a: m.zoomable ? 0 : void 0,
		o: m.zoomable ? `Zoom ${m.alt}` : void 0,
		i: s(_("group relative overflow-hidden border border-border bg-bg-surface-2", O[m.aspectRatio ?? "auto"], B(), m.zoomable && y() === "loaded" ? "cursor-zoom-in" : "", m.frameClass))
	}), ({ e, t, a: n, o: r, i }, a) => {
		p(V, e, a?.e), t !== a?.t && d(H, "role", t), n !== a?.a && d(H, "tabindex", n), r !== a?.o && d(H, "aria-label", r), p(H, i, a?.i);
	}), V;
}
m(["click", "keydown"]);
export { N as Image, N as default, M as ImageCaption };
