import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { B as t, D as n, I as r, L as i, T as a, t as o, u as s } from "./web-eTrTSiU0.js";
import { t as c } from "./cn-BcNrc0lC.js";
import { o as l } from "./motion-hyq8DZYY.js";
import { t as u } from "./spinner-DFt0U6HP.js";
// src/components/_common/button/index.tsx
var d = /* @__PURE__ */ e({
	Button: () => m,
	ButtonText: () => h
}), f = {
	default: "bg-bg-surface-2 hover:bg-bg-surface-3 text-text-primary border border-border hover:border-border-strong rounded-md font-medium",
	primary: "bg-primary-600 hover:bg-primary-500 text-on-primary border border-primary-700/40 rounded-md font-medium",
	secondary: "bg-bg-surface-2 hover:bg-bg-surface-3 text-text-primary border border-border hover:border-border-strong rounded-md font-medium",
	success: "bg-success-subtle-bg hover:brightness-110 text-success-subtle-text border border-success-subtle-border rounded-md font-medium",
	warning: "bg-warning-subtle-bg hover:brightness-110 text-warning-subtle-text border border-warning-subtle-border rounded-md font-medium",
	info: "bg-info-subtle-bg hover:brightness-110 text-info-subtle-text border border-info-subtle-border rounded-md font-medium",
	danger: "bg-danger-subtle-bg hover:brightness-110 text-danger-subtle-text border border-danger-subtle-border rounded-md font-medium",
	ghost: "rounded-md text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary font-medium",
	unstyled: ""
}, p = {
	sm: "px-3 py-1.5 text-xs gap-1.5",
	md: "px-4 py-2 text-sm gap-2",
	icon: "p-1.5 gap-1 rounded-md",
	none: ""
}, m = (e) => {
	let d, m = i(e, "as", "ref", "children", "class", "type", "variant", "size", "loading", "disabled"), h = () => f[e.variant ?? "default"], g = () => p[e.size ?? "md"], _ = () => !!(e.disabled || e.loading);
	return t(() => {
		if (d) return l(d, () => e.variant !== "unstyled" && !_());
	}), n(o, r({
		get component() {
			return e.as || "button";
		},
		ref: (t) => {
			d = t, typeof e.ref == "function" && e.ref(t);
		},
		get type() {
			return e?.type || "button";
		},
		get disabled() {
			return _();
		},
		get "aria-busy"() {
			return e.loading ? "true" : void 0;
		},
		get "data-variant"() {
			return e.variant ?? "default";
		},
		get class() {
			return c(e.variant === "unstyled" ? "" : "inline-flex items-center justify-center outline-none cursor-pointer transition-[background-color,color,border-color,opacity] duration-[160ms] ease-[var(--ease-out)] disabled:opacity-45 disabled:pointer-events-none", h(), g(), e?.class);
		}
	}, m, { get children() {
		return [n(a, {
			get when() {
				return e.loading;
			},
			get children() {
				return n(u, { size: 13 });
			}
		}), s(() => e.children)];
	} }));
}, h = (e) => {
	let t = i(e, "children", "as", "style");
	return n(o, r({
		get component() {
			return e?.as || "p";
		},
		get class() {
			return c("text-sm", e?.style);
		}
	}, t, { get children() {
		return e?.children;
	} }));
};
export { d as n, m as t };
