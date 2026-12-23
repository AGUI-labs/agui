import { c as e, g as t, l as n, u as r, y as i } from "./web-eTrTSiU0.js";
// src/components/_common/statusDot/index.tsx
var a = /* @__PURE__ */ i("<span class=\"relative inline-flex\"><span class=\"relative inline-flex h-full w-full rounded-full\">"), o = /* @__PURE__ */ i("<span class=\"absolute inline-flex h-full w-full animate-ping rounded-full opacity-60\">"), s = /* @__PURE__ */ i("<span>"), c = {
	CREATED: "created",
	RUNNING: "running",
	PAUSED: "paused",
	RESTARTING: "restarting",
	REMOVING: "removing",
	EXITED: "exited",
	DEAD: "dead"
}, l = {
	[c.RUNNING]: {
		label: "Running",
		tone: "success",
		pulse: !0
	},
	[c.CREATED]: {
		label: "Created",
		tone: "pending",
		pulse: !1
	},
	[c.PAUSED]: {
		label: "Paused",
		tone: "warning",
		pulse: !1
	},
	[c.RESTARTING]: {
		label: "Restarting",
		tone: "info",
		pulse: !0
	},
	[c.REMOVING]: {
		label: "Removing",
		tone: "danger",
		pulse: !0
	},
	[c.EXITED]: {
		label: "Exited",
		tone: "halted",
		pulse: !1
	},
	[c.DEAD]: {
		label: "Dead",
		tone: "danger",
		pulse: !1
	}
};
function u(e) {
	return {
		bg: `var(--color-${e}-subtle-bg)`,
		text: `var(--color-${e}-subtle-text)`,
		border: `var(--color-${e}-subtle-border)`,
		dot: `var(--color-${e}-500)`
	};
}
function d(i) {
	let s = () => l[i.status] ?? l[c.EXITED], d = () => u(s().tone), f = () => i.size ?? 8;
	var p = a(), m = p.firstChild;
	return n(p, (() => {
		var n = r(() => !!s().pulse);
		return () => n() ? (() => {
			var n = o();
			return e(() => d().dot, (e) => {
				t(n, "background-color", e);
			}), n;
		})() : void 0;
	})(), m), e(() => ({
		e: `${f()}px`,
		t: `${f()}px`,
		a: d().dot
	}), ({ e, t: n, a: r }, i) => {
		e !== i?.e && t(p, "width", e), n !== i?.t && t(p, "height", n), r !== i?.a && t(m, "background-color", r);
	}), p;
}
function f(r) {
	let i = () => l[r.status] ?? l[c.EXITED], a = () => u(i().tone);
	var o = s();
	return n(o, () => i()?.label), e(() => a().dot, (e) => {
		t(o, "color", e);
	}), o;
}
export { c as ContainerStatus, d as StatusDot, f as StatusLabel };
