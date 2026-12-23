import { P as e, c as t, d as n, l as r, m as i, o as a, u as o, y as s } from "./web-eTrTSiU0.js";
import { t as c } from "./cn-BcNrc0lC.js";
// src/components/_common/loader/index.tsx
var l = /* @__PURE__ */ s("<div role=status aria-live=polite><svg viewBox=\"0 0 48 48\"fill=none class=text-text-primary aria-hidden=true><defs><linearGradient x1=16 y1=12 x2=32 y2=36 gradientUnits=userSpaceOnUse><stop offset=0% stop-color=currentColor stop-opacity=1></stop><stop offset=65% stop-color=currentColor stop-opacity=0.85></stop><stop offset=100% stop-color=currentColor stop-opacity=0.65></stop></linearGradient></defs><rect x=7 y=7 width=34 height=34 rx=9 stroke=currentColor stroke-opacity=0.1 stroke-width=1.5></rect><path d=\"M 31 16.5 C 31 13.8 28 12.5 24 12.5 C 19.5 12.5 16.5 14.6 16.5 17.8 C 16.5 21.2 19.8 22.6 24 23.6 C 28.4 24.7 31.5 26.2 31.5 30 C 31.5 33.4 28.3 35.5 23.8 35.5 C 19.5 35.5 16.5 33.9 16.5 31.2\"stroke=currentColor stroke-opacity=0.16 stroke-width=2.2 stroke-linecap=round stroke-linejoin=round></path><path d=\"M 31 16.5 C 31 13.8 28 12.5 24 12.5 C 19.5 12.5 16.5 14.6 16.5 17.8 C 16.5 21.2 19.8 22.6 24 23.6 C 28.4 24.7 31.5 26.2 31.5 30 C 31.5 33.4 28.3 35.5 23.8 35.5 C 19.5 35.5 16.5 33.9 16.5 31.2\"pathLength=100 stroke-width=2.4 stroke-linecap=round stroke-linejoin=round class=solid-s-stroke>"), u = /* @__PURE__ */ s("<span class=\"text-[11px] text-text-tertiary tracking-wide\">");
function d(s) {
	let d = `solid-loader-${e()}`, f = () => s.size ?? 36;
	var p = l(), m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = h.nextSibling.nextSibling.nextSibling;
	return i(g, "id", d), i(_, "stroke", `url(#${d})`), r(p, (() => {
		var e = o(() => !!s.label);
		return () => e() ? (() => {
			var e = u();
			return r(e, () => s.label), e;
		})() : void 0;
	})(), null), t(() => ({
		e: s.label ?? "Loading",
		t: n(c("flex flex-col items-center justify-center gap-2 select-none", s.fullHeight ? "h-full min-h-[140px] w-full" : "py-3", s.class)),
		a: f(),
		o: f()
	}), ({ e, t, a: n, o: r }, o) => {
		e !== o?.e && i(p, "aria-label", e), a(p, t, o?.t), n !== o?.a && i(m, "width", n), r !== o?.o && i(m, "height", r);
	}), p;
}
var f = d;
export { f as BeaconLoader, d as SolidLoader, d as default };
