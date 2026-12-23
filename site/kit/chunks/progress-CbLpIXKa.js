import { c as e, d as t, l as n, m as r, o as i, u as a, v as o, y as s } from "./web-eTrTSiU0.js";
import { t as c } from "./cn-BcNrc0lC.js";
// src/components/_common/progress/index.tsx
var l = /* @__PURE__ */ s("<div><div role=progressbar aria-valuemin=0><div>"), u = /* @__PURE__ */ s("<div class=\"flex items-center justify-between gap-2 text-xs\"><!><!>"), d = /* @__PURE__ */ s("<span class=\"font-medium text-text-primary truncate\">"), f = /* @__PURE__ */ s("<span>"), p = /* @__PURE__ */ s("<span class=\"font-mono text-[11px] tabular-nums text-text-secondary shrink-0\">"), m = {
	xs: "h-1",
	sm: "h-1.5",
	md: "h-2.5",
	lg: "h-3.5"
}, h = {
	primary: "bg-primary-600",
	success: "bg-success-500",
	warning: "bg-warning-500",
	danger: "bg-danger-500",
	info: "bg-info-500"
};
function g(s) {
	let g = () => s.max && s.max > 0 ? s.max : 100, _ = () => Math.min(g(), Math.max(0, s.value ?? 0)), v = () => Math.round(_() / g() * 100), y = () => s.indeterminate ? "Loading..." : s.formatValue ? s.formatValue(_(), g()) : `${v()}%`;
	var b = l(), x = b.firstChild, S = x.firstChild;
	return n(b, (() => {
		var e = a(() => !!(s.label || s.showValue));
		return () => e() ? (() => {
			var e = u(), t = e.firstChild, r = t.nextSibling;
			return n(e, (() => {
				var e = a(() => !!s.label);
				return () => e() ? (() => {
					var e = d();
					return n(e, () => s.label), e;
				})() : f();
			})(), t), n(e, (() => {
				var e = a(() => !!s.showValue);
				return () => e() ? (() => {
					var e = p();
					return n(e, y), e;
				})() : void 0;
			})(), r), e;
		})() : void 0;
	})(), x), e(() => ({
		e: t(c("flex w-full flex-col gap-1.5", s.class)),
		t: s["aria-label"] ?? s.label ?? "Progress",
		a: g(),
		o: s.indeterminate ? void 0 : _(),
		i: t(c("relative w-full overflow-hidden rounded-full bg-bg-surface-2 border border-border-subtle", m[s.size ?? "md"], s.trackClass)),
		n: t(s.indeterminate ? void 0 : { width: `${v()}%` }),
		s: t(c("h-full rounded-full transition-[width,background-color] duration-[320ms] ease-[var(--ease-out)]", h[s.variant ?? "primary"], s.indeterminate ? "progress-indeterminate w-2/5" : "", s.striped ? "progress-striped" : "", s.fillClass))
	}), ({ e, t, a: n, o: a, i: s, n: c, s: l }, u) => {
		i(b, e, u?.e), t !== u?.t && r(x, "aria-label", t), n !== u?.a && r(x, "aria-valuemax", n), a !== u?.o && r(x, "aria-valuenow", a), i(x, s, u?.i), o(S, c, u?.n), i(S, l, u?.s);
	}), b;
}
export { g as Progress, g as default };
