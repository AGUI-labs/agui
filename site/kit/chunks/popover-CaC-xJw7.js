import { B as e, D as t, F as n, I as r, L as i, M as a, O as o, k as s, n as c, t as l, u } from "./web-eTrTSiU0.js";
import { t as d } from "./cn-BcNrc0lC.js";
import { o as f, r as p } from "./motion-hyq8DZYY.js";
import { t as m } from "./createOutsideClick-DZOsfv1f.js";
import { t as h } from "./createFloatingPopper-D6Gph84w.js";
// src/components/_common/popover/context.ts
var g = o(), _ = () => {
	let e = n(g);
	if (!e) throw Error("Popover component must be inside [Popover]");
	return e;
}, v = (e) => {
	let [n, r] = a(!1), [i, o] = a(), [c, l] = a(), u = () => r((e) => !e), d = () => r(!0), f = () => r(!1);
	return s(() => n(), (e) => {
		if (!e) return;
		let t = (e) => {
			e.key === "Escape" && f();
		};
		return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
	}), m(n, i, c, f), t(g, {
		value: {
			isOpen: n,
			toggle: u,
			open: d,
			close: f,
			setTrigger: o,
			setContent: l,
			trigger: i,
			content: c
		},
		get children() {
			return e?.children;
		}
	});
}, y = (n) => {
	let a = i(n, "as", "ref", "children", "style"), o = _(), s;
	return e(() => {
		if (s) return o.setTrigger(s), f(s);
	}), t(l, r({
		get component() {
			return n?.as || "button";
		},
		type: "button",
		ref: (e) => {
			s = e, n?.ref?.(e);
		},
		"aria-haspopup": "dialog",
		get "aria-expanded"() {
			return o.isOpen() ? "true" : "false";
		},
		get "data-state"() {
			return o.isOpen() ? "open" : "closed";
		},
		get class() {
			return d("flex min-w-0 cursor-pointer items-center justify-center rounded px-1 text-sm w-full outline-none focus:outline-gray-400", n?.style);
		},
		get onClick() {
			return o.toggle;
		}
	}, a, { get children() {
		return n?.children;
	} }));
}, b = (e) => {
	let n = i(e, "children", "style", "ref", "as", "placement"), o = _(), [f, m] = a(), [g, v] = a((e) => o.isOpen() || (e ?? !1));
	return s(() => o.isOpen(), (e) => {
		if (e) return;
		let t = setTimeout(() => {
			v(!1), m(void 0), o.setContent(void 0);
		}, 140);
		return () => clearTimeout(t);
	}), s(() => [
		g(),
		o.isOpen(),
		f()
	], ([e, t, n]) => {
		if (!e || !n) return;
		let r = p(n, t);
		return () => r.stop();
	}), s(() => [
		o.isOpen(),
		o.trigger(),
		o.content()
	], ([t, n, r]) => {
		if (t && n && r) return h(() => n, () => r, e.placement ?? "bottom-start", 8);
	}), u(() => u(() => !!g())() ? t(c, {
		get mount() {
			return typeof document < "u" ? document.body : void 0;
		},
		get children() {
			return t(l, r({
				get component() {
					return e?.as || "div";
				},
				"data-animated": !0,
				get class() {
					return d("p-2.5 bg-bg-surface text-text-primary border border-border-strong rounded-md origin-top-left will-change-[transform,opacity]", o.isOpen() ? "pointer-events-auto" : "pointer-events-none", e?.style);
				},
				style: { opacity: 0 },
				ref: (t) => {
					m(t), o.setContent(t), e?.ref?.(t);
				}
			}, n, { get children() {
				return e?.children;
			} }));
		}
	}) : void 0);
};
export { v as Popover, b as PopoverContent, y as PopoverTrigger, _ as usePopover };
