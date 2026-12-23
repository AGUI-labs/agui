import { B as e, D as t, F as n, I as r, L as i, M as a, O as o, T as s, c, d as l, i as u, l as d, o as f, t as p, u as m, y as h } from "./web-eTrTSiU0.js";
import { t as g } from "./cn-BcNrc0lC.js";
import { t as _ } from "./button-DAVRUlz5.js";
// src/components/_common/stepper/context.ts
var v = o(), y = () => {
	let e = n(v);
	if (!e) throw Error("Stepper component must be inside [Stepper]");
	return e;
}, b = /* @__PURE__ */ h("<div><!><!>"), x = /* @__PURE__ */ h("<div aria-hidden=true><div>"), S = /* @__PURE__ */ h("<svg width=14 height=14 viewBox=\"0 0 14 14\"fill=none><path d=\"M2 7l3.5 3.5L12 3\"stroke=white stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), C = /* @__PURE__ */ h("<span>"), w = /* @__PURE__ */ h("<div>"), T = (e) => {
	let [n, r] = a(e?.defaultValue || ""), [i, o] = a([]), s = () => e?.orientation || "horizontal", c = (t) => {
		let n = 0;
		return o((e) => {
			let r = e.findIndex((e) => e.value === t.value);
			return r === -1 ? (n = e.length, [...e, {
				...t,
				index: n
			}]) : (n = r, e);
		}), n === 0 && !e?.defaultValue && r(t.value), n;
	}, l = (e, t) => {
		o((n) => n.map((n) => n.value === e ? {
			...n,
			el: t
		} : n));
	}, u = (e) => {
		let t = i().findIndex((e) => e.value === n()), r = i().findIndex((t) => t.value === e);
		return r < t ? "completed" : r === t ? "active" : "upcoming";
	};
	return t(v, {
		get value() {
			return {
				activeStep: n,
				setActiveStep: r,
				registerStep: c,
				registerStepEl: l,
				steps: i,
				orientation: s,
				getStatus: u,
				onSave: e?.onSave
			};
		},
		get children() {
			return e?.children;
		}
	});
}, E = (e) => {
	let n = i(e, "children", "style", "ref", "as"), a = y();
	return t(p, r({
		get component() {
			return e?.as || "div";
		},
		role: "list",
		get "aria-orientation"() {
			return a.orientation();
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? u(n, t) : e && (e.ref = t);
		},
		get class() {
			return g("relative flex", a.orientation() === "vertical" ? "flex-col items-start w-full" : "flex-row items-start w-full", e?.style);
		}
	}, n, { get children() {
		return e?.children;
	} }));
}, D = (n) => {
	let o = i(n, "children", "style", "ref", "as", "value", "label"), u = y(), [h, v] = a(-1), w;
	e(() => {
		v(u.registerStep({
			value: n.value,
			index: -1,
			label: n.label
		})), w && u.registerStepEl(n.value, w);
	});
	let T = () => u.getStatus(n.value), E = () => h() === u.steps().length - 1, D = () => g("relative z-10 flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold border-2 transition-all duration-300 shrink-0", T() === "completed" ? "bg-primary-600 border-primary-600 text-on-primary" : T() === "active" ? "bg-bg-surface border-primary-600 text-primary-600 dark:text-primary-300" : "bg-bg-surface border-border text-text-tertiary");
	return t(p, r({
		get component() {
			return n?.as || "div";
		},
		ref: (e) => {
			w = e, n?.ref?.(e);
		},
		role: "listitem",
		get "data-status"() {
			return T();
		},
		get class() {
			return g("flex", u.orientation() === "vertical" ? "flex-col items-start w-full" : E() ? "flex-row items-start shrink-0" : "flex-row items-start flex-1 min-w-0", n?.style);
		}
	}, o, { get children() {
		return [(() => {
			var e = b(), r = e.firstChild, i = r.nextSibling;
			return d(e, t(_, {
				variant: "unstyled",
				size: "none",
				get class() {
					return D();
				},
				onClick: () => {
					T() === "completed" && u.setActiveStep(n.value);
				},
				get "aria-current"() {
					return T() === "active" ? "step" : void 0;
				},
				get "aria-label"() {
					return n.label || n.value;
				},
				get children() {
					return m(() => m(() => T() === "completed")() ? S() : (() => {
						var e = C();
						return d(e, () => h() + 1), e;
					})());
				}
			}), r), d(e, (() => {
				var e = m(() => !!n.label);
				return () => e() ? (() => {
					var e = C();
					return d(e, () => n.label), c(() => l(g("text-xs font-medium whitespace-nowrap transition-colors duration-300", T() === "active" ? "text-primary-600 dark:text-primary-300 font-semibold" : T() === "completed" ? "text-text-primary" : "text-text-tertiary")), (t, n) => {
						f(e, t, n);
					}), e;
				})() : void 0;
			})(), i), c(() => l(g("flex items-center shrink-0", u.orientation() === "vertical" ? "flex-row gap-3" : "flex-col gap-1.5")), (t, n) => {
				f(e, t, n);
			}), e;
		})(), t(s, {
			get when() {
				return !E();
			},
			get children() {
				var e = x(), t = e.firstChild;
				return c(() => ({
					e: l(g("overflow-hidden rounded-full bg-border", u.orientation() === "vertical" ? "w-0.5 h-8 ml-4 my-1.5" : "h-0.5 flex-1 mx-3 mt-4")),
					t: l(g("bg-primary-600 transition-all duration-[320ms] ease-[var(--ease-out)]", u.orientation() === "vertical" ? T() === "completed" ? "w-full h-full" : "w-full h-0" : T() === "completed" ? "h-full w-full" : "h-full w-0"))
				}), ({ e: n, t: r }, i) => {
					f(e, n, i?.e), f(t, r, i?.t);
				}), e;
			}
		})];
	} }));
}, O = (e) => {
	let n = i(e, "children", "style", "ref", "as", "value"), { activeStep: a } = y();
	return m(() => m(() => a() === e.value)() ? t(p, r({
		get component() {
			return e?.as || "div";
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? u(n, t) : e && (e.ref = t);
		},
		role: "tabpanel",
		tabindex: 0,
		"data-state": "active",
		get class() {
			return g("focus:outline-none", e?.style);
		}
	}, n, { get children() {
		return e?.children;
	} })) : void 0);
}, k = (e) => {
	let n = i(e, "style", "ref", "as", "prevLabel", "nextLabel", "saveLabel", "onNext", "onPrev"), a = y(), o = () => a.steps().findIndex((e) => e.value === a.activeStep()), c = () => o() === 0, l = () => o() === a.steps().length - 1, d = () => {
		let t = a.steps()[o() + 1];
		t && (e?.onNext && e.onNext(a.activeStep(), t.value) === !1 || a.setActiveStep(t.value));
	}, f = () => {
		let t = a.steps()[o() - 1];
		t && (e?.onPrev && e.onPrev(a.activeStep(), t.value) === !1 || a.setActiveStep(t.value));
	};
	return t(p, r({
		get component() {
			return e?.as || "div";
		},
		ref(t) {
			var n = e?.ref;
			typeof n == "function" || Array.isArray(n) ? u(n, t) : e && (e.ref = t);
		},
		get class() {
			return g("flex items-center justify-between mt-6", e?.style);
		}
	}, n, { get children() {
		return [t(s, {
			get when() {
				return !c();
			},
			get fallback() {
				return w();
			},
			get children() {
				return t(_, {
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
				return t(_, {
					variant: "unstyled",
					size: "none",
					onClick: () => a.onSave?.(),
					class: "cursor-pointer px-4 py-1.5 rounded text-sm bg-primary-600 text-white hover:bg-primary-500 transition-colors",
					get children() {
						return e?.saveLabel || "Save";
					}
				});
			},
			get children() {
				return t(_, {
					variant: "unstyled",
					size: "none",
					onClick: d,
					class: "cursor-pointer px-4 py-1.5 rounded text-sm bg-primary-600 text-white hover:bg-primary-500 transition-colors",
					get children() {
						return e?.nextLabel || "Next →";
					}
				});
			}
		})];
	} }));
};
export { T as Stepper, O as StepperContent, D as StepperItem, E as StepperList, k as StepperNav, y as useStepper };
