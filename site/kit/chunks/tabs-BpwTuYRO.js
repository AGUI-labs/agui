import { B as e, D as t, F as n, I as r, L as i, M as a, O as o, T as s, V as c, c as l, d as u, i as d, k as f, o as p, t as m, u as h, v as g, y as _, z as v } from "./web-eTrTSiU0.js";
import { t as y } from "./cn-BcNrc0lC.js";
import { o as b } from "./motion-hyq8DZYY.js";
import { t as x } from "./button-DAVRUlz5.js";
// src/components/_common/tabs/context.ts
var S = o(), C = () => {
	let e = n(S);
	if (!e) throw Error("Tabs component must be inside [Tabs]");
	return e;
}, w = /* @__PURE__ */ _("<div aria-hidden=true>"), T = /* @__PURE__ */ _("<div>"), E = (e) => {
	let [n, r] = a(e?.defaultValue || ""), [i, o] = a([]), [s] = a(e?.orientation || "horizontal");
	return t(S, {
		value: {
			activeTab: n,
			setActiveTab: r,
			registerTab: (t) => {
				let n = -1;
				return o((e) => (n = e.length, [...e, {
					...t,
					index: n
				}])), n === 0 && !e?.defaultValue && r(t.value), n;
			},
			registerTriggerEl: (e, t) => {
				o((n) => n.map((n) => n.value === e ? {
					...n,
					el: t
				} : n));
			},
			tabs: i,
			orientation: s,
			lockedTabs: () => e?.lockedTabs ?? []
		},
		get children() {
			return e?.children;
		}
	});
}, D = (e) => {
	let n = i(e, "children", "style", "ref", "as", "indicatorStyle"), o = C(), s, [d, _] = a(""), b = (e, t, n) => {
		let r = t.find((t) => t.value === e);
		if (!r?.el || !s) return;
		let i = r.el.offsetParent === s, a = i ? r.el.offsetTop : r.el.getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop, o = i ? r.el.offsetHeight : r.el.getBoundingClientRect().height;
		if (n === "vertical") _(`top: ${a}px; height: ${o}px; left: 0; right: 0;`);
		else {
			let e = i ? r.el.offsetLeft : r.el.getBoundingClientRect().left - s.getBoundingClientRect().left + s.scrollLeft, t = i ? r.el.offsetWidth : r.el.getBoundingClientRect().width;
			_(`left: ${e}px; width: ${t}px; top: ${a}px; height: ${o}px;`);
		}
	}, x = typeof ResizeObserver < "u" ? new ResizeObserver(() => {
		c(() => b(o.activeTab(), o.tabs(), o.orientation()));
	}) : void 0;
	return v(() => x?.disconnect()), f(() => [
		o.activeTab(),
		o.tabs(),
		o.orientation()
	], ([e, t, n]) => {
		if (b(e, t, n), x) {
			x.disconnect(), s && x.observe(s);
			for (let e of t) e.el && x.observe(e.el);
		}
	}), t(m, r({
		get component() {
			return e?.as || "div";
		},
		role: "tablist",
		get "aria-orientation"() {
			return o.orientation();
		},
		ref: (t) => {
			s = t, e?.ref?.(t);
		},
		get class() {
			return y("relative flex", o.orientation() === "vertical" ? "flex-col" : "flex-row", e?.style);
		}
	}, n, { get children() {
		return [(() => {
			var t = w();
			return l(() => ({
				e: u(d()),
				t: u(y("absolute rounded transition-[left,top,width,height] duration-[220ms] ease-[var(--ease-in-out)] bg-primary-600 z-0 pointer-events-none", e?.indicatorStyle))
			}), ({ e, t: n }, r) => {
				g(t, e, r?.e), p(t, n, r?.t);
			}), t;
		})(), h(() => e?.children)];
	} }));
}, O = (n) => {
	let o = i(n, "children", "style", "ref", "as", "value"), s = C(), [c, l] = a(-1), u;
	e(() => {
		if (l(s.registerTab({
			value: n.value,
			index: -1
		})), u) return s.registerTriggerEl(n.value, u), b(u, () => !f());
	});
	let d = () => s.activeTab() === n.value, f = () => s.lockedTabs().includes(n.value), p = () => d() || c() === 0 && !s.tabs().some((e) => e.value === s.activeTab()), h = (e) => {
		e && (s.setActiveTab(e.value), e.el?.focus());
	};
	return t(m, r({
		get component() {
			return n?.as || "button";
		},
		ref: (e) => {
			u = e, n?.ref?.(e);
		},
		role: "tab",
		type: "button",
		get tabindex() {
			return p() ? 0 : -1;
		},
		get "aria-selected"() {
			return d() ? "true" : "false";
		},
		get "aria-disabled"() {
			return f() ? "true" : void 0;
		},
		get "data-state"() {
			return d() ? "active" : "inactive";
		},
		onClick: () => {
			f() || s.setActiveTab(n.value);
		},
		onKeyDown: (e) => {
			let t = s.tabs(), n = t.length, r = s.orientation() === "vertical", i = (e) => !!e && !s.lockedTabs().includes(e.value), a = (e, r) => {
				for (let a = 1; a <= n; a++) {
					let o = t[((e + r * a) % n + n) % n];
					if (i(o)) return o;
				}
			}, o = r ? "ArrowUp" : "ArrowLeft", l = r ? "ArrowDown" : "ArrowRight";
			e.key === l && (e.preventDefault(), h(a(c(), 1))), e.key === o && (e.preventDefault(), h(a(c(), -1))), e.key === "Home" && (e.preventDefault(), h(a(-1, 1))), e.key === "End" && (e.preventDefault(), h(a(n, -1)));
		},
		get class() {
			return y("relative z-10 px-3 py-1 rounded text-sm transition-colors duration-[180ms] ease-[var(--ease-out)] focus:outline-none", d() ? "text-white" : "text-text-secondary hover:text-text-primary", f() ? "opacity-40 cursor-not-allowed" : "cursor-pointer", n?.style);
		}
	}, o, { get children() {
		return n?.children;
	} }));
}, k = (e) => {
	let n = i(e, "children", "style", "ref", "as", "value"), { activeTab: a } = C();
	return h(() => h(() => a() === e.value)() ? t(m, r({
		get component() {
			return e?.as || "div";
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? d(n, t) : e && (e.ref = t);
		},
		role: "tabpanel",
		tabindex: 0,
		"data-state": "active",
		get class() {
			return y("focus:outline-none", e?.style);
		}
	}, n, { get children() {
		return e?.children;
	} })) : void 0);
}, A = (e) => {
	let n = i(e, "style", "ref", "as", "prevLabel", "nextLabel", "saveLabel", "onNext", "onPrev", "onSave"), a = C(), o = () => a.tabs().findIndex((e) => e.value === a.activeTab()), c = () => o() === 0, l = () => o() === a.tabs().length - 1, u = async () => {
		let t = a.tabs()[o() + 1];
		t && (e?.onNext && await e.onNext(a.activeTab(), t.value) === !1 || a.setActiveTab(t.value));
	}, f = () => {
		let t = a.tabs()[o() - 1];
		t && (e?.onPrev && e.onPrev(a.activeTab(), t.value) === !1 || a.setActiveTab(t.value));
	};
	return t(m, r({
		get component() {
			return e?.as || "div";
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? d(n, t) : e && (e.ref = t);
		},
		get class() {
			return y("flex items-center justify-between mt-4", e?.style);
		}
	}, n, { get children() {
		return [t(s, {
			get when() {
				return !c();
			},
			get fallback() {
				return T();
			},
			get children() {
				return t(x, {
					variant: "unstyled",
					size: "none",
					onClick: f,
					class: "cursor-pointer px-4 py-1.5 rounded text-sm border border-border text-text-secondary hover:bg-bg-surface-2 transition-colors",
					get children() {
						return e?.prevLabel || "← Prev";
					}
				});
			}
		}), t(s, {
			get when() {
				return !l();
			},
			get fallback() {
				return t(x, {
					variant: "unstyled",
					size: "none",
					type: "submit",
					get onClick() {
						return e?.onSave;
					},
					class: "cursor-pointer px-4 py-1.5 rounded text-sm bg-primary-600 text-on-primary hover:bg-primary-500 transition-colors",
					get children() {
						return e?.saveLabel || "Save";
					}
				});
			},
			get children() {
				return t(x, {
					variant: "unstyled",
					size: "none",
					onClick: u,
					class: "cursor-pointer px-4 py-1.5 rounded text-sm bg-primary-600 text-on-primary hover:bg-primary-500 transition-colors",
					get children() {
						return e?.nextLabel || "Next →";
					}
				});
			}
		})];
	} }));
};
export { E as Tabs, k as TabsContent, D as TabsList, A as TabsNav, O as TabsTrigger, C as useTabs };
