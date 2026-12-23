import { D as e, H as t, M as n, S as r, T as i, a, b as o, c as s, d as c, k as l, l as u, m as d, o as f, t as p, u as m, y as h } from "./web-eTrTSiU0.js";
import { t as g } from "./lazy-part-E9PuX6qS.js";
import { BottomSheet as _ } from "./bottomSheet-Drfn3Z2E.js";
import { Dropdown as ee, DropdownContent as te, DropdownItem as ne, DropdownTrigger as re, useDropdown as v } from "./dropdown-DubXm0uD.js";
import { Stepper as y, StepperItem as b, StepperList as x, StepperNav as S, useStepper as C } from "./stepper-Z2zrP1z9.js";
import { Tabs as w, TabsList as ie, TabsTrigger as ae, useTabs as oe } from "./tabs-BpwTuYRO.js";
import { Avatar as T } from "./avatar-DeK891jd.js";
import { Drawer as E } from "./drawer-DhoykPUk.js";
import { Input as D } from "./inputField-Bx2M-hHy.js";
import { Modal as O } from "./modal-NX5xqDui.js";
import { Select as se, SelectContent as ce, SelectItem as le, SelectPlaceholder as ue, SelectTrigger as de } from "./select-xyEzO1tH.js";
import { Skeleton as fe } from "./skeleton-DsPzOwhe.js";
// src/agui/validate.ts
var k = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, A = /^\+?[0-9 ()\-]{7,20}$/, j = (e) => {
	try {
		let t = new URL(e);
		return (t.protocol === "https:" || t.protocol === "http:") && t.hostname.includes(".");
	} catch {
		return !1;
	}
};
function M(e, t) {
	let n = e == null ? "" : String(e), r = N(n, t.checks);
	if (r) return r;
	let i = (e) => t.message ? t.message : e;
	if (n === "") return t.required ? i("This field is required") : "";
	if (t.type === "email" && !k.test(n)) return i("Enter a valid email address");
	if (t.type === "url" && !j(n)) return i("Enter a valid web address, like https://example.com");
	if (t.type === "tel" && !A.test(n)) return i("Enter a valid phone number");
	if (t.type === "number") {
		let e = Number(n);
		if (!Number.isFinite(e)) return i("Enter a number");
		if (t.min != null && e < t.min) return i(`Must be at least ${t.min}`);
		if (t.max != null && e > t.max) return i(`Must be at most ${t.max}`);
	}
	if (t.minLength != null && n.length < t.minLength) return i(`Use at least ${t.minLength} characters`);
	if (t.maxLength != null && n.length > t.maxLength) return i(`Use at most ${t.maxLength} characters`);
	if (t.pattern && t.pattern.length <= 200) try {
		if (!RegExp(`^(?:${t.pattern})$`).test(n)) return i("Does not match the required format");
	} catch {}
	return "";
}
function N(e, t) {
	if (!Array.isArray(t)) return "";
	let n = (e, t) => e.message ? e.message : t;
	if (e === "") {
		let e = t.find((e) => e && e.rule === "required");
		return e ? n(e, "This field is required") : "";
	}
	for (let r of t) {
		if (!r || typeof r != "object") continue;
		let t = Number(e);
		switch (r.rule) {
			case "email":
				if (!k.test(e)) return n(r, "Enter a valid email address");
				break;
			case "url":
				if (!j(e)) return n(r, "Enter a valid web address, like https://example.com");
				break;
			case "tel":
				if (!A.test(e)) return n(r, "Enter a valid phone number");
				break;
			case "number":
				if (!Number.isFinite(t)) return n(r, "Enter a number");
				break;
			case "min":
				if (typeof r.value == "number" && !(t >= r.value)) return n(r, `Must be at least ${r.value}`);
				break;
			case "max":
				if (typeof r.value == "number" && !(t <= r.value)) return n(r, `Must be at most ${r.value}`);
				break;
			case "minLength":
				if (typeof r.value == "number" && e.length < r.value) return n(r, `Use at least ${r.value} characters`);
				break;
			case "maxLength":
				if (typeof r.value == "number" && e.length > r.value) return n(r, `Use at most ${r.value} characters`);
				break;
			case "pattern": if (typeof r.pattern == "string" && r.pattern.length <= 200) try {
				if (!RegExp(`^(?:${r.pattern})$`).test(e)) return n(r, "Does not match the required format");
			} catch {}
		}
	}
	return "";
}
var P = /^(\d{4})-(\d{2})-(\d{2})$/, F = (e) => {
	let t = P.exec(e);
	if (!t) return !1;
	let n = new Date(Number(t[1]), Number(t[2]) - 1, Number(t[3]));
	return n.getFullYear() === Number(t[1]) && n.getMonth() === Number(t[2]) - 1 && n.getDate() === Number(t[3]);
};
function I(e, t) {
	let n = e == null ? "" : String(e), r = (e) => t.message ? t.message : e;
	return n === "" ? t.required ? r("Pick a date") : "" : F(n) ? t.min && F(t.min) && n < t.min ? r(`Pick ${t.min} or later`) : t.max && F(t.max) && n > t.max ? r(`Pick ${t.max} or earlier`) : "" : r("Pick a valid date");
}
// src/agui/components-core.tsx
var L = /* @__PURE__ */ h("<div>"), R = /* @__PURE__ */ h("<div class=agui-layers>"), z = /* @__PURE__ */ h("<div class=agui-layer>"), B = /* @__PURE__ */ h("<h3 class=\"mb-1 text-sm font-semibold text-text-primary\">"), V = /* @__PURE__ */ h("<p class=\"mb-3 text-xs text-text-secondary\">"), H = /* @__PURE__ */ h("<div class=space-y-3>"), pe = /* @__PURE__ */ h("<p class=\"text-xs leading-relaxed text-text-secondary\">"), me = /* @__PURE__ */ h("<hr class=border-border>"), U = /* @__PURE__ */ h("<div class=\"flex flex-col gap-1\"><!><!><!>"), W = /* @__PURE__ */ h("<span class=\"ml-0.5 text-danger-subtle-text\"aria-hidden=true>*"), he = /* @__PURE__ */ h("<label class=\"flex items-center gap-2 text-xs text-text-primary\"><input type=checkbox class=\"size-4 accent-primary-600\">"), ge = /* @__PURE__ */ h("<div class=\"flex items-center justify-between gap-3\"><span class=\"text-xs font-medium text-text-primary\">"), _e = /* @__PURE__ */ h("<div class=space-y-1><!><!>"), ve = /* @__PURE__ */ h("<div class=\"flex items-center justify-between text-xs\"><span class=text-text-secondary></span><span class=\"font-mono text-text-primary\">%"), ye = /* @__PURE__ */ h("<table class=\"w-full border-collapse text-xs text-text-primary\"><thead><tr class=\"border-b border-border\"></tr></thead><tbody>"), be = /* @__PURE__ */ h("<caption class=\"mb-2 text-left text-sm font-semibold\">"), xe = /* @__PURE__ */ h("<th>"), Se = /* @__PURE__ */ h("<tr class=\"border-b border-border-subtle\">"), Ce = /* @__PURE__ */ h("<td>"), we = /* @__PURE__ */ h("<h3 class=\"mb-3 text-sm font-semibold text-text-primary\">"), G = /* @__PURE__ */ h("<div class=\"flex flex-col gap-1\"><!><!>"), K = /* @__PURE__ */ h("<span class=\"text-xs font-medium text-text-primary\">"), Te = /* @__PURE__ */ h("<span class=\"text-xs font-medium text-text-primary\"><!><!>"), Ee = /* @__PURE__ */ h("<p class=\"text-xs text-danger-subtle-text\"data-form-error>"), De = /* @__PURE__ */ h("<span class=text-danger aria-hidden=true> *"), Oe = /* @__PURE__ */ h("<h2 class=\"mb-3 text-base font-semibold text-text-primary\">"), q = /* @__PURE__ */ h("<span>"), ke = /* @__PURE__ */ h("<nav aria-label=Breadcrumb><ol class=\"flex flex-wrap items-center gap-1.5 text-xs text-text-secondary\">"), Ae = /* @__PURE__ */ h("<li class=\"flex items-center gap-1.5\"><!><!>"), je = /* @__PURE__ */ h("<span aria-hidden=true>/"), Me = /* @__PURE__ */ h("<a class=\"hover:text-text-primary hover:underline\">"), Ne = /* @__PURE__ */ h("<span class=\"inline-flex items-center gap-2\"><!><!>"), Pe = /* @__PURE__ */ h("<span class=\"text-xs text-text-secondary\">"), Fe = g("accordion", () => import("./accordion-aP5GJUWG.js"), "Accordion"), Ie = g("accordion", () => import("./accordion-aP5GJUWG.js"), "AccordionItem"), Le = g("contextMenu", () => import("./contextMenu-DMppjDzw.js"), "ContextMenu"), Re = g("contextMenu", () => import("./contextMenu-DMppjDzw.js"), "ContextMenuContent"), ze = g("contextMenu", () => import("./contextMenu-DMppjDzw.js"), "ContextMenuItem"), Be = g("contextMenu", () => import("./contextMenu-DMppjDzw.js"), "ContextMenuTrigger"), Ve = g("footer", () => import("./footer-99oCq7CJ.js"), "Footer"), He = g("label", () => import("./label-CcrpoIDe.js"), "Label"), Ue = g("button", () => import("./button-DAVRUlz5.js").then((e) => e.n), "Button"), We = g("copyable", () => import("./copyable-D_sdaXr9.js"), "Copyable"), Ge = g("multiSelect", () => import("./multiSelect-CeZtYFl6.js"), "MultiSelect"), Ke = g("statusDot", () => import("./statusDot-BYayfF_p.js"), "StatusDot"), qe = g("timePicker", () => import("./timePicker-CyoskBG-.js"), "TimePicker"), Je = g("card", () => import("./card-C_gRML0E.js"), "Card"), Ye = g("fileTree", () => import("./fileTree-4cauJhMV.js"), "FileTree"), Xe = g("popover", () => import("./popover-CaC-xJw7.js"), "Popover"), Ze = g("popover", () => import("./popover-CaC-xJw7.js"), "PopoverContent"), Qe = g("popover", () => import("./popover-CaC-xJw7.js"), "PopoverTrigger"), $e = g("datePicker", () => import("./datePicker-DwRJIFeq.js"), "DatePicker"), et = g("emptyState", () => import("./emptyState-CQ-xINNl.js"), "EmptyState"), tt = g("image", () => import("./image-KEra9HAF.js"), "Image"), nt = g("pills", () => import("./pills-D-UxX9Pu.js"), "Pills"), rt = g("pills", () => import("./pills-D-UxX9Pu.js"), "PillsLabel"), it = g("progress", () => import("./progress-CbLpIXKa.js"), "Progress"), at = g("spinner", () => import("./spinner-DFt0U6HP.js").then((e) => e.n), "Spinner"), ot = g("switch", () => import("./switch-D1tHz3fS.js"), "default"), J = g("tooltip", () => import("./tooltip-BHwP5aUE.js"), "default"), Y = {
	sm: "gap-2",
	md: "gap-3",
	lg: "gap-5"
}, st = {
	1: "sm:grid-cols-1",
	2: "sm:grid-cols-2",
	3: "sm:grid-cols-3",
	4: "sm:grid-cols-4"
}, ct = {
	1: "text-xl",
	2: "text-base",
	3: "text-sm"
}, X = (e) => e == null ? "" : String(e), Z = (e) => String(e).padStart(2, "0"), Q = (e) => {
	let t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(X(e));
	return t ? new Date(Number(t[1]), Number(t[2]) - 1, Number(t[3])) : null;
}, lt = (e) => e ? `${e.getFullYear()}-${Z(e.getMonth() + 1)}-${Z(e.getDate())}` : "", $ = (e) => Array.isArray(e) ? e.filter((e) => e && typeof e == "object") : [], ut = (e) => typeof e == "string" && /^(https:|mailto:|\/(?!\/)|#)/.test(e) ? e : void 0;
function dt(t) {
	let n = v();
	return e(ne, {
		get "aria-disabled"() {
			return t.item.disabled === !0 ? "true" : void 0;
		},
		onClick: () => {
			t.item.disabled !== !0 && (t.c.emit("select", { id: X(t.item.id) }), n.close());
		},
		get children() {
			return X(t.item.label);
		}
	});
}
function ft(e) {
	let t = C();
	return l(() => X(e.c.p("value")), (e) => {
		e && e !== t.activeStep() && t.setActiveStep(e);
	}), l(() => t.activeStep(), (t) => {
		t && t !== X(e.c.p("value")) && e.c.emit("change", { value: t });
	}), null;
}
function pt(e) {
	let t = oe();
	return l(() => X(e.c.p("value")), (e) => {
		e && e !== t.activeTab() && t.setActiveTab(e);
	}), l(() => t.activeTab(), (t) => {
		t && t !== X(e.c.p("value")) && e.c.emit("change", { value: t });
	}), null;
}
var mt = (e) => X(e).split(",").map((e) => e.trim()).filter(Boolean), ht = (e) => {
	let t = /^(\d{1,2}):(\d{2})/.exec(X(e));
	return t ? {
		hours: Number(t[1]),
		minutes: Number(t[2])
	} : null;
}, gt = (e) => e ? `${Z(e.hours)}:${Z(e.minutes)}` : "", _t = {
	Column: (e) => (() => {
		var t = L();
		return u(t, () => e.children), s(() => c(["flex flex-col", Y[e.p("gap")] ?? "gap-3"]), (e, n) => {
			f(t, e, n);
		}), t;
	})(),
	Stack: (t) => (() => {
		var n = R();
		return u(n, e(r, {
			get each() {
				return t.parts ?? [];
			},
			children: (e) => (() => {
				var t = z();
				return u(t, e), t;
			})()
		})), s(() => typeof t.p("align") == "string" ? t.p("align") : "center", (e) => {
			d(n, "data-align", e);
		}), n;
	})(),
	Row: (e) => (() => {
		var t = L();
		return u(t, () => e.children), s(() => c(["flex flex-wrap items-center", Y[e.p("gap")] ?? "gap-3"]), (e, n) => {
			f(t, e, n);
		}), t;
	})(),
	Grid: (e) => (() => {
		var t = L();
		return u(t, () => e.children), s(() => c([
			"grid",
			Y[e.p("gap")] ?? "gap-3",
			st[e.p("columns")] ?? "sm:grid-cols-2"
		]), (e, n) => {
			f(t, e, n);
		}), t;
	})(),
	Card: (t) => e(Je, {
		style: "p-4",
		get children() {
			return [
				e(i, {
					get when() {
						return t.p("title");
					},
					get children() {
						var e = B();
						return u(e, () => X(t.p("title"))), e;
					}
				}),
				e(i, {
					get when() {
						return t.p("subtitle");
					},
					get children() {
						var e = V();
						return u(e, () => X(t.p("subtitle"))), e;
					}
				}),
				(() => {
					var e = H();
					return u(e, () => t.children), e;
				})()
			];
		}
	}),
	Heading: (t) => e(p, {
		get component() {
			return `h${t.p("level") ?? 2}`;
		},
		get class() {
			return [ct[t.p("level") ?? 2], "font-semibold tracking-tight text-text-primary"];
		},
		get children() {
			return X(t.p("text"));
		}
	}),
	Text: (e) => (() => {
		var t = pe();
		return u(t, () => X(e.p("text"))), t;
	})(),
	Badge: (t) => e(nt, { get children() {
		return e(rt, { get title() {
			return X(t.p("label"));
		} });
	} }),
	Divider: () => me(),
	Button: (t) => e(Ue, {
		get variant() {
			return t.p("variant") ?? "primary";
		},
		get size() {
			return t.p("size") ?? "sm";
		},
		get disabled() {
			return t.p("disabled") === !0;
		},
		get loading() {
			return t.p("loading") === !0;
		},
		onClick: () => t.emit("press"),
		get children() {
			return X(t.p("label"));
		}
	}),
	Input: (t) => {
		let [r, a] = n(!1), o = () => ({
			type: t.p("inputType") ?? "text",
			required: t.p("required") === !0,
			minLength: typeof t.p("minLength") == "number" ? t.p("minLength") : void 0,
			maxLength: typeof t.p("maxLength") == "number" ? t.p("maxLength") : void 0,
			min: typeof t.p("min") == "number" ? t.p("min") : void 0,
			max: typeof t.p("max") == "number" ? t.p("max") : void 0,
			pattern: t.p("pattern") == null ? void 0 : X(t.p("pattern")),
			message: t.p("message") == null || t.p("message") === "" ? void 0 : X(t.p("message")),
			checks: Array.isArray(t.p("checks")) ? t.p("checks") : void 0
		}), s = () => M(t.p("value"), o()), c = () => t.p("error") ? X(t.p("error")) : r() ? s() : "";
		var l = U(), d = l.firstChild, f = d.nextSibling, p = f.nextSibling;
		return u(l, (() => {
			var n = m(() => !!t.p("label"));
			return () => n() ? e(D.Label, { get children() {
				return [m(() => X(t.p("label"))), e(i, {
					get when() {
						return t.p("required") === !0;
					},
					get children() {
						return W();
					}
				})];
			} }) : void 0;
		})(), d), u(l, e(D.Field, {
			get type() {
				return t.p("inputType") ?? "text";
			},
			get placeholder() {
				return X(t.p("placeholder"));
			},
			get value() {
				return X(t.p("value"));
			},
			get disabled() {
				return t.p("disabled") === !0;
			},
			get "aria-invalid"() {
				return c() ? "true" : void 0;
			},
			get "aria-required"() {
				return t.p("required") === !0 ? "true" : void 0;
			},
			onInput: (e) => {
				let n = e.currentTarget.value;
				t.emit("change", {
					value: n,
					valid: M(n, o()) === ""
				});
			},
			onBlur: (e) => {
				a(!0);
				let n = e.currentTarget.value;
				t.emit("blur", {
					value: n,
					valid: M(n, o()) === ""
				});
			}
		}), f), u(l, (() => {
			var t = m(() => !!c());
			return () => t() ? e(D.Error, { get children() {
				return c();
			} }) : void 0;
		})(), p), l;
	},
	Checkbox: (e) => (() => {
		var t = he(), n = t.firstChild;
		return n.addEventListener("change", (t) => e.emit("change", { checked: t.currentTarget.checked })), u(t, () => X(e.p("label")), null), s(() => ({
			e: e.p("checked") === !0,
			t: e.p("disabled") === !0,
			a: o()
		}), ({ e, t, a: r }, i) => {
			e === i?.e && r || (n.checked = e), t !== i?.t && d(n, "disabled", t);
		}), t;
	})(),
	Switch: (t) => (() => {
		var n = ge(), r = n.firstChild;
		return u(r, () => X(t.p("label"))), u(n, e(ot, {
			get checked() {
				return t.p("checked") === !0;
			},
			get isDisabled() {
				return t.p("disabled") === !0;
			},
			onCheckedChange: (e) => t.emit("change", { checked: e })
		}), null), n;
	})(),
	Progress: (t) => (() => {
		var n = _e(), r = n.firstChild, i = r.nextSibling;
		return u(n, (() => {
			var e = m(() => !!t.p("label"));
			return () => e() ? (() => {
				var e = ve(), n = e.firstChild, r = n.nextSibling, i = r.firstChild;
				return u(n, () => X(t.p("label"))), u(r, () => Number(t.p("value") ?? 0), i), e;
			})() : void 0;
		})(), r), u(n, e(it, {
			get value() {
				return Number(t.p("value") ?? 0);
			},
			get variant() {
				return t.p("variant") ?? "primary";
			},
			get indeterminate() {
				return t.p("indeterminate") === !0;
			}
		}), i), n;
	})(),
	Accordion: (t) => e(Fe, { get children() {
		return e(Ie, {
			get title() {
				return X(t.p("title"));
			},
			get open() {
				return t.p("open") === !0;
			},
			get children() {
				return t.children;
			}
		});
	} }),
	Image: (t) => e(tt, {
		get src() {
			return X(t.p("src"));
		},
		get alt() {
			return X(t.p("alt"));
		},
		get caption() {
			return t.p("caption");
		},
		get aspectRatio() {
			return t.p("aspectRatio") ?? "auto";
		},
		get zoomable() {
			return t.p("zoomable") === !0;
		}
	}),
	Spinner: (t) => e(at, { get size() {
		return Number(t.p("size") ?? 16);
	} }),
	EmptyState: (t) => e(et, {
		get title() {
			return X(t.p("title"));
		},
		get description() {
			return t.p("message");
		}
	}),
	Table: (t) => {
		let n = () => t.p("columns") ?? [], i = () => t.p("rows") ?? [];
		var a = ye(), o = a.firstChild, l = o.firstChild, d = o.nextSibling;
		return u(a, (() => {
			var e = m(() => !!t.p("caption"));
			return () => e() ? (() => {
				var e = be();
				return u(e, () => X(t.p("caption"))), e;
			})() : void 0;
		})(), o), u(l, e(r, {
			get each() {
				return n();
			},
			children: (e) => (() => {
				var t = xe();
				return u(t, () => e.label), s(() => c(["px-2 py-1.5 font-medium text-text-secondary", e.align === "right" ? "text-right" : "text-left"]), (e, n) => {
					f(t, e, n);
				}), t;
			})()
		})), u(d, e(r, {
			get each() {
				return i();
			},
			children: (t) => (() => {
				var i = Se();
				return u(i, e(r, {
					get each() {
						return n();
					},
					children: (e) => (() => {
						var n = Ce();
						return u(n, () => X(t[e.key])), s(() => c(["px-2 py-1.5", e.align === "right" ? "text-right" : "text-left"]), (e, t) => {
							f(n, e, t);
						}), n;
					})()
				})), i;
			})()
		})), a;
	},
	Skeleton: (t) => e(fe.Text, { get lines() {
		return Number(t.p("lines") ?? 3);
	} }),
	Avatar: (t) => e(T.Root, {
		get shape() {
			return t.p("shape") ?? "circle";
		},
		get children() {
			return e(T.Container, { get children() {
				return [e(i, {
					get when() {
						return t.p("src");
					},
					get children() {
						return e(T.Image, {
							get src() {
								return X(t.p("src"));
							},
							get alt() {
								return X(t.p("name"));
							}
						});
					}
				}), e(T.Fallback, { get text() {
					return X(t.p("name"));
				} })];
			} });
		}
	}),
	Tooltip: (t) => e(J, {
		as: "span",
		get title() {
			return X(t.p("title"));
		},
		get placement() {
			return t.p("placement") ?? "top";
		},
		get children() {
			return t.children;
		}
	}),
	Modal: (t) => e(O.Root, {
		get open() {
			return t.p("open") === !0;
		},
		onOpenChange: (e) => !e && t.emit("close"),
		get children() {
			return e(O.Body, {
				get placement() {
					return t.p("placement") ?? "center";
				},
				class: "w-full max-w-md rounded-2xl border border-border bg-bg-surface p-4",
				get children() {
					return [e(i, {
						get when() {
							return t.p("title");
						},
						get children() {
							var e = we();
							return u(e, () => X(t.p("title"))), e;
						}
					}), (() => {
						var e = H();
						return u(e, () => t.children), e;
					})()];
				}
			});
		}
	}),
	Select: (t) => {
		let n = () => Array.isArray(t.p("options")) ? t.p("options").map((e) => ({
			key: X(e),
			value: X(e)
		})) : [];
		var i = G(), a = i.firstChild, o = a.nextSibling;
		return u(i, (() => {
			var e = m(() => !!t.p("label"));
			return () => e() ? (() => {
				var e = K();
				return u(e, () => X(t.p("label"))), e;
			})() : void 0;
		})(), a), u(i, e(se, {
			get options() {
				return n();
			},
			get value() {
				return X(t.p("value"));
			},
			onValueChange: (e) => t.emit("change", { value: e.value }),
			get children() {
				return [e(de, {
					style: "border border-border bg-bg-surface-2 text-text-primary px-3 py-2",
					get children() {
						return e(ue, { get children() {
							return X(t.p("placeholder"));
						} });
					}
				}), e(ce, {
					style: "p-2 min-w-[200px]",
					get children() {
						return e(r, {
							get each() {
								return n();
							},
							children: (t) => e(le, {
								item: t,
								get children() {
									return t.value;
								}
							})
						});
					}
				})];
			}
		}), o), i;
	},
	DatePicker: (t) => {
		let [r, i] = n(!1), a = () => ({
			required: t.p("required") === !0,
			min: t.p("min") == null ? void 0 : X(t.p("min")),
			max: t.p("max") == null ? void 0 : X(t.p("max")),
			message: t.p("message") ? X(t.p("message")) : void 0
		}), o = () => t.p("error") ? X(t.p("error")) : r() || t.p("value") ? I(t.p("value"), a()) : "";
		var s = U(), c = s.firstChild, l = c.nextSibling, d = l.nextSibling;
		return u(s, (() => {
			var e = m(() => !!t.p("label"));
			return () => e() ? (() => {
				var e = Te(), n = e.firstChild, r = n.nextSibling;
				return u(e, () => X(t.p("label")), n), u(e, (() => {
					var e = m(() => t.p("required") === !0);
					return () => e() ? W() : void 0;
				})(), r), e;
			})() : void 0;
		})(), c), u(s, e($e, {
			get mode() {
				return t.p("mode") === "month" ? "month" : "single";
			},
			get value() {
				return Q(t.p("value"));
			},
			get minDate() {
				return Q(t.p("min")) ?? void 0;
			},
			get maxDate() {
				return Q(t.p("max")) ?? void 0;
			},
			onChange: (e) => {
				i(!0);
				let n = lt(e);
				t.emit("change", {
					value: n,
					valid: I(n, a()) === ""
				});
			}
		}), l), u(s, (() => {
			var e = m(() => !!o());
			return () => e() ? (() => {
				var e = Ee();
				return u(e, o), e;
			})() : void 0;
		})(), d), s;
	},
	Drawer: (t) => e(E, {
		get open() {
			return t.p("open") === !0;
		},
		get side() {
			return t.p("side") ?? "right";
		},
		get size() {
			return t.p("size") ?? "md";
		},
		onOpenChange: (e) => !e && t.emit("close"),
		get children() {
			return e(E.Content, {
				get side() {
					return t.p("side") ?? "right";
				},
				get size() {
					return t.p("size") ?? "md";
				},
				get children() {
					return [e(i, {
						get when() {
							return t.p("title");
						},
						get children() {
							return e(E.Header, { get children() {
								return e(E.Title, { get children() {
									return X(t.p("title"));
								} });
							} });
						}
					}), e(E.Body, { get children() {
						return t.children;
					} })];
				}
			});
		}
	}),
	Label: (t) => e(He, {
		get for() {
			return X(t.p("for")) || void 0;
		},
		get children() {
			return [m(() => X(t.p("text"))), e(i, {
				get when() {
					return t.p("required") === !0;
				},
				get children() {
					return De();
				}
			})];
		}
	}),
	Dropdown: (t) => e(ee, { get children() {
		return [e(re, { get children() {
			return X(t.p("label"));
		} }), e(te, { get children() {
			return e(r, {
				get each() {
					return $(t.p("items"));
				},
				children: (n) => e(dt, {
					item: n,
					c: t
				})
			});
		} })];
	} }),
	ContextMenu: (t) => e(Le, { get children() {
		return [e(Be, { get children() {
			return t.children;
		} }), e(Re, { get children() {
			return e(r, {
				get each() {
					return $(t.p("items"));
				},
				children: (n) => e(ze, {
					get variant() {
						return n.destructive === !0 ? "destructive" : "default";
					},
					get disabled() {
						return n.disabled === !0;
					},
					onSelect: () => t.emit("select", { id: X(n.id) }),
					get children() {
						return X(n.label);
					}
				})
			});
		} })];
	} }),
	BottomSheet: (t) => e(_.Root, {
		get open() {
			return t.p("open") === !0;
		},
		onOpenChange: (e) => !e && t.emit("close"),
		get children() {
			return e(_.Body, { get children() {
				return [e(i, {
					get when() {
						return t.p("title");
					},
					get children() {
						var e = Oe();
						return u(e, () => X(t.p("title"))), e;
					}
				}), m(() => t.children)];
			} });
		}
	}),
	Stepper: (t) => {
		let n = () => Array.isArray(t.p("steps")) ? t.p("steps").map(X) : [];
		return e(y, {
			get defaultValue() {
				return X(t.p("value")) || n()[0] || "";
			},
			onSave: () => t.emit("save"),
			get children() {
				return [
					e(ft, { c: t }),
					e(x, { get children() {
						return e(r, {
							get each() {
								return n();
							},
							children: (t) => e(b, {
								value: t,
								label: t
							})
						});
					} }),
					e(S, {})
				];
			}
		});
	},
	Footer: (t) => e(Ve, {
		get brand() {
			return m(() => !!t.p("brand"))() ? (() => {
				var e = q();
				return u(e, () => X(t.p("brand"))), e;
			})() : void 0;
		},
		get tagline() {
			return m(() => t.p("tagline") == null)() ? void 0 : X(t.p("tagline"));
		},
		get statusLabel() {
			return m(() => t.p("statusLabel") == null)() ? void 0 : X(t.p("statusLabel"));
		},
		get columns() {
			return $(t.p("columns")).map((e) => ({
				title: X(e.title),
				links: $(e.links).map((e) => ({
					label: X(e.label),
					href: ut(e.href) ?? "#"
				}))
			}));
		},
		get bottomLeft() {
			return m(() => t.p("copyright") == null)() ? void 0 : X(t.p("copyright"));
		}
	}),
	Popover: (t) => e(Xe, { get children() {
		return [e(Qe, { get children() {
			return X(t.p("label"));
		} }), e(Ze, { get children() {
			return t.children;
		} })];
	} }),
	Breadcrumb: (n) => {
		let i = () => Array.isArray(n.p("items")) ? n.p("items") : [], o = (e) => typeof e == "string" && /^(https:|mailto:|\/(?!\/)|#)/.test(e) ? e : void 0;
		var l = ke(), p = l.firstChild;
		return u(p, e(r, {
			get each() {
				return i();
			},
			children: (e, n) => (() => {
				var r = Ae(), l = r.firstChild, p = l.nextSibling;
				return u(r, (() => {
					var e = m(() => n() > 0);
					return () => e() ? je() : void 0;
				})(), l), u(r, (() => {
					var r = m(() => !!(o(e.href) && n() < i().length - 1));
					return () => r() ? (() => {
						var n = Me(), r = t();
						return u(n, () => X(e.label)), s(() => o(e.href), (e) => {
							d(n, "href", e), a(n, r);
						}), n;
					})() : (() => {
						var t = q();
						return u(t, () => X(e.label)), s(() => ({
							e: n() === i().length - 1 ? "page" : void 0,
							t: c(n() === i().length - 1 ? "text-text-primary" : "")
						}), ({ e, t: n }, r) => {
							e !== r?.e && d(t, "aria-current", e), f(t, n, r?.t);
						}), t;
					})();
				})(), p), r;
			})()
		})), l;
	},
	FileTree: (t) => {
		let n = () => {
			let e = Array.isArray(t.p("nodes")) ? t.p("nodes") : [], n = /* @__PURE__ */ new Map();
			for (let t of e) n.set(String(t.id), {
				id: String(t.id),
				name: X(t.name),
				type: t.type === "folder" ? "folder" : "file",
				badge: t.badge,
				children: t.type === "folder" ? [] : void 0
			});
			let r = [];
			for (let t of e) {
				let e = n.get(String(t.id)), i = t.parent == null ? void 0 : n.get(String(t.parent));
				i && i.type === "folder" && i !== e ? i.children.push(e) : r.push(e);
			}
			return r;
		};
		return e(Ye, {
			get nodes() {
				return n();
			},
			onSelect: (e) => t.emit("select", { id: e.id })
		});
	},
	Tabs: (t) => e(w, {
		get defaultValue() {
			return X(t.p("value")) || (Array.isArray(t.p("tabs")) ? X(t.p("tabs")[0]) : "");
		},
		get children() {
			return [e(pt, { c: t }), e(ie, { get children() {
				return e(r, {
					get each() {
						return m(() => !!Array.isArray(t.p("tabs")))() ? t.p("tabs").map(X) : [];
					},
					children: (t) => e(ae, {
						value: t,
						children: t
					})
				});
			} })];
		}
	}),
	MultiSelect: (t) => e(Ge, {
		get options() {
			return (Array.isArray(t.p("options")) ? t.p("options") : []).map((e) => ({
				value: X(e),
				label: X(e)
			}));
		},
		get value() {
			return mt(t.p("value"));
		},
		get mode() {
			return t.p("mode") === "single" ? "single" : "multiple";
		},
		get placeholder() {
			return X(t.p("placeholder")) || "Select...";
		},
		get searchable() {
			return t.p("searchable") !== !1;
		},
		get disabled() {
			return t.p("disabled") === !0;
		},
		onChange: (e) => t.emit("change", { value: e.join(",") })
	}),
	TimePicker: (t) => (() => {
		var n = G(), r = n.firstChild, i = r.nextSibling;
		return u(n, (() => {
			var e = m(() => !!t.p("label"));
			return () => e() ? (() => {
				var e = K();
				return u(e, () => X(t.p("label"))), e;
			})() : void 0;
		})(), r), u(n, e(qe, {
			get format() {
				return t.p("format") === "12h" ? "12h" : "24h";
			},
			get value() {
				return ht(t.p("value"));
			},
			onChange: (e) => t.emit("change", { value: gt(e) })
		}), i), n;
	})(),
	StatusDot: (t) => (() => {
		var n = Ne(), r = n.firstChild, i = r.nextSibling;
		return u(n, e(Ke, {
			get status() {
				return X(t.p("status"));
			},
			get size() {
				return Number(t.p("size")) || 8;
			}
		}), r), u(n, (() => {
			var e = m(() => !!t.p("label"));
			return () => e() ? (() => {
				var e = Pe();
				return u(e, () => X(t.p("label"))), e;
			})() : void 0;
		})(), i), n;
	})(),
	Copyable: (t) => e(We, {
		get value() {
			return X(t.p("value"));
		},
		get display() {
			return m(() => t.p("display") == null)() ? void 0 : X(t.p("display"));
		},
		showOnHover: !1,
		iconPosition: "end"
	})
};
export { _t as CORE };
