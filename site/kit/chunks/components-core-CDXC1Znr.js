import { D as e, H as t, M as n, S as r, T as i, a, b as o, c as s, d as c, k as l, l as u, m as d, o as f, t as p, u as m, y as h } from "./web-eTrTSiU0.js";
import { t as g } from "./lazy-part-E9PuX6qS.js";
import { BottomSheet as _ } from "./bottomSheet-BBR6M6wv.js";
import { Dropdown as ee, DropdownContent as te, DropdownItem as ne, DropdownTrigger as re, useDropdown as ie } from "./dropdown-DubXm0uD.js";
import { Stepper as v, StepperItem as y, StepperList as b, StepperNav as x, useStepper as S } from "./stepper-DKmgwx_q.js";
import { Tabs as C, TabsList as w, TabsTrigger as ae, useTabs as oe } from "./tabs-BOwDxtVj.js";
import { Avatar as T } from "./avatar-DeK891jd.js";
import { Drawer as E } from "./drawer-DhoykPUk.js";
import { Input as D } from "./inputField-Bx2M-hHy.js";
import { Modal as O } from "./modal-DF0dhHin.js";
import { Select as se, SelectContent as ce, SelectItem as le, SelectPlaceholder as ue, SelectTrigger as de } from "./select-COSAq5Lr.js";
import { Skeleton as fe } from "./skeleton-DsPzOwhe.js";
import { t as k } from "./addresses-BIkPMgoE.js";
// src/agui/validate.ts
var A = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, j = /^\+?[0-9 ()\-]{7,20}$/, M = (e) => {
	try {
		let t = new URL(e);
		return (t.protocol === "https:" || t.protocol === "http:") && t.hostname.includes(".");
	} catch {
		return !1;
	}
};
function N(e, t) {
	let n = e == null ? "" : String(e), r = P(n, t.checks);
	if (r) return r;
	let i = (e) => t.message ? t.message : e;
	if (n === "") return t.required ? i("This field is required") : "";
	if (t.type === "email" && !A.test(n)) return i("Enter a valid email address");
	if (t.type === "url" && !M(n)) return i("Enter a valid web address, like https://example.com");
	if (t.type === "tel" && !j.test(n)) return i("Enter a valid phone number");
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
function P(e, t) {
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
				if (!A.test(e)) return n(r, "Enter a valid email address");
				break;
			case "url":
				if (!M(e)) return n(r, "Enter a valid web address, like https://example.com");
				break;
			case "tel":
				if (!j.test(e)) return n(r, "Enter a valid phone number");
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
var F = /^(\d{4})-(\d{2})-(\d{2})$/, I = (e) => {
	let t = F.exec(e);
	if (!t) return !1;
	let n = new Date(Number(t[1]), Number(t[2]) - 1, Number(t[3]));
	return n.getFullYear() === Number(t[1]) && n.getMonth() === Number(t[2]) - 1 && n.getDate() === Number(t[3]);
};
function L(e, t) {
	let n = e == null ? "" : String(e), r = (e) => t.message ? t.message : e;
	return n === "" ? t.required ? r("Pick a date") : "" : I(n) ? t.min && I(t.min) && n < t.min ? r(`Pick ${t.min} or later`) : t.max && I(t.max) && n > t.max ? r(`Pick ${t.max} or earlier`) : "" : r("Pick a valid date");
}
// src/agui/components-core.tsx
var R = /* @__PURE__ */ h("<div>"), z = /* @__PURE__ */ h("<div class=agui-layers>"), B = /* @__PURE__ */ h("<div class=agui-layer>"), V = /* @__PURE__ */ h("<h3 class=\"mb-1 text-sm font-semibold text-text-primary\">"), pe = /* @__PURE__ */ h("<p class=\"mb-3 text-xs text-text-secondary\">"), H = /* @__PURE__ */ h("<div class=space-y-3>"), me = /* @__PURE__ */ h("<p class=\"text-xs leading-relaxed text-text-secondary\">"), he = /* @__PURE__ */ h("<hr class=border-border>"), U = /* @__PURE__ */ h("<div class=\"flex flex-col gap-1\"><!><!><!>"), W = /* @__PURE__ */ h("<span class=\"ml-0.5 text-danger-subtle-text\"aria-hidden=true>*"), ge = /* @__PURE__ */ h("<label class=\"flex items-center gap-2 text-xs text-text-primary\"><input type=checkbox class=\"size-4 accent-primary-600\">"), _e = /* @__PURE__ */ h("<div class=\"flex items-center justify-between gap-3\"><span class=\"text-xs font-medium text-text-primary\">"), ve = /* @__PURE__ */ h("<div class=space-y-1><!><!>"), ye = /* @__PURE__ */ h("<div class=\"flex items-center justify-between text-xs\"><span class=text-text-secondary></span><span class=\"font-mono text-text-primary\">%"), be = /* @__PURE__ */ h("<table class=\"w-full border-collapse text-xs text-text-primary\"><thead><tr class=\"border-b border-border\"></tr></thead><tbody>"), xe = /* @__PURE__ */ h("<caption class=\"mb-2 text-left text-sm font-semibold\">"), Se = /* @__PURE__ */ h("<th>"), Ce = /* @__PURE__ */ h("<tr class=\"border-b border-border-subtle\">"), we = /* @__PURE__ */ h("<td>"), Te = /* @__PURE__ */ h("<h3 class=\"mb-3 text-sm font-semibold text-text-primary\">"), G = /* @__PURE__ */ h("<div class=\"flex flex-col gap-1\"><!><!>"), K = /* @__PURE__ */ h("<span class=\"text-xs font-medium text-text-primary\">"), Ee = /* @__PURE__ */ h("<span class=\"text-xs font-medium text-text-primary\"><!><!>"), De = /* @__PURE__ */ h("<p class=\"text-xs text-danger-subtle-text\"data-form-error>"), Oe = /* @__PURE__ */ h("<span class=text-danger aria-hidden=true> *"), ke = /* @__PURE__ */ h("<h2 class=\"mb-3 text-base font-semibold text-text-primary\">"), q = /* @__PURE__ */ h("<span>"), Ae = /* @__PURE__ */ h("<nav aria-label=Breadcrumb><ol class=\"flex flex-wrap items-center gap-1.5 text-xs text-text-secondary\">"), je = /* @__PURE__ */ h("<li class=\"flex items-center gap-1.5\"><!><!>"), Me = /* @__PURE__ */ h("<span aria-hidden=true>/"), Ne = /* @__PURE__ */ h("<a class=\"hover:text-text-primary hover:underline\">"), Pe = /* @__PURE__ */ h("<span class=\"inline-flex items-center gap-2\"><!><!>"), Fe = /* @__PURE__ */ h("<span class=\"text-xs text-text-secondary\">"), Ie = g("accordion", () => import("./accordion-aP5GJUWG.js"), "Accordion"), Le = g("accordion", () => import("./accordion-aP5GJUWG.js"), "AccordionItem"), Re = g("contextMenu", () => import("./contextMenu-DMppjDzw.js"), "ContextMenu"), ze = g("contextMenu", () => import("./contextMenu-DMppjDzw.js"), "ContextMenuContent"), Be = g("contextMenu", () => import("./contextMenu-DMppjDzw.js"), "ContextMenuItem"), Ve = g("contextMenu", () => import("./contextMenu-DMppjDzw.js"), "ContextMenuTrigger"), He = g("footer", () => import("./footer-99oCq7CJ.js"), "Footer"), Ue = g("label", () => import("./label-CcrpoIDe.js"), "Label"), We = g("button", () => import("./button-rFkBUlHj.js").then((e) => e.n), "Button"), Ge = g("copyable", () => import("./copyable-BvIoymZu.js"), "Copyable"), Ke = g("multiSelect", () => import("./multiSelect-CeZtYFl6.js"), "MultiSelect"), qe = g("statusDot", () => import("./statusDot-BYayfF_p.js"), "StatusDot"), Je = g("timePicker", () => import("./timePicker-CyoskBG-.js"), "TimePicker"), Ye = g("card", () => import("./card-Butu04L6.js"), "Card"), Xe = g("fileTree", () => import("./fileTree-4cauJhMV.js"), "FileTree"), Ze = g("popover", () => import("./popover-CaC-xJw7.js"), "Popover"), Qe = g("popover", () => import("./popover-CaC-xJw7.js"), "PopoverContent"), $e = g("popover", () => import("./popover-CaC-xJw7.js"), "PopoverTrigger"), et = g("datePicker", () => import("./datePicker-DwRJIFeq.js"), "DatePicker"), tt = g("emptyState", () => import("./emptyState-agr0Rg5_.js"), "EmptyState"), nt = g("image", () => import("./image-KEra9HAF.js"), "Image"), rt = g("pills", () => import("./pills-D-UxX9Pu.js"), "Pills"), it = g("pills", () => import("./pills-D-UxX9Pu.js"), "PillsLabel"), at = g("progress", () => import("./progress-CbLpIXKa.js"), "Progress"), ot = g("spinner", () => import("./spinner-Ctsl44Ge.js").then((e) => e.n), "Spinner"), J = g("switch", () => import("./switch-D1tHz3fS.js"), "default"), st = g("tooltip", () => import("./tooltip-BHwP5aUE.js"), "default"), Y = {
	sm: "gap-2",
	md: "gap-3",
	lg: "gap-5"
}, ct = {
	1: "sm:grid-cols-1",
	2: "sm:grid-cols-2",
	3: "sm:grid-cols-3",
	4: "sm:grid-cols-4"
}, lt = {
	1: "text-xl",
	2: "text-base",
	3: "text-sm"
}, X = (e) => e == null ? "" : String(e), Z = (e) => String(e).padStart(2, "0"), Q = (e) => {
	let t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(X(e));
	return t ? new Date(Number(t[1]), Number(t[2]) - 1, Number(t[3])) : null;
}, ut = (e) => e ? `${e.getFullYear()}-${Z(e.getMonth() + 1)}-${Z(e.getDate())}` : "", $ = (e) => Array.isArray(e) ? e.filter((e) => e && typeof e == "object") : [];
function dt(t) {
	let n = ie();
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
	let t = S();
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
		var t = R();
		return u(t, () => e.children), s(() => c(["flex flex-col", Y[e.p("gap")] ?? "gap-3"]), (e, n) => {
			f(t, e, n);
		}), t;
	})(),
	Stack: (t) => (() => {
		var n = z();
		return u(n, e(r, {
			get each() {
				return t.parts ?? [];
			},
			children: (e) => (() => {
				var t = B();
				return u(t, e), t;
			})()
		})), s(() => typeof t.p("align") == "string" ? t.p("align") : "center", (e) => {
			d(n, "data-align", e);
		}), n;
	})(),
	Row: (e) => (() => {
		var t = R();
		return u(t, () => e.children), s(() => c(["flex flex-wrap items-center", Y[e.p("gap")] ?? "gap-3"]), (e, n) => {
			f(t, e, n);
		}), t;
	})(),
	Grid: (e) => (() => {
		var t = R();
		return u(t, () => e.children), s(() => c([
			"grid",
			Y[e.p("gap")] ?? "gap-3",
			ct[e.p("columns")] ?? "sm:grid-cols-2"
		]), (e, n) => {
			f(t, e, n);
		}), t;
	})(),
	Card: (t) => e(Ye, {
		style: "p-4",
		get children() {
			return [
				e(i, {
					get when() {
						return t.p("title");
					},
					get children() {
						var e = V();
						return u(e, () => X(t.p("title"))), e;
					}
				}),
				e(i, {
					get when() {
						return t.p("subtitle");
					},
					get children() {
						var e = pe();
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
			return [lt[t.p("level") ?? 2], "font-semibold tracking-tight text-text-primary"];
		},
		get children() {
			return X(t.p("text"));
		}
	}),
	Text: (e) => (() => {
		var t = me();
		return u(t, () => X(e.p("text"))), t;
	})(),
	Badge: (t) => e(rt, { get children() {
		return e(it, { get title() {
			return X(t.p("label"));
		} });
	} }),
	Divider: () => he(),
	Button: (t) => e(We, {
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
		}), s = () => N(t.p("value"), o()), c = () => t.p("error") ? X(t.p("error")) : r() ? s() : "";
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
					valid: N(n, o()) === ""
				});
			},
			onBlur: (e) => {
				a(!0);
				let n = e.currentTarget.value;
				t.emit("blur", {
					value: n,
					valid: N(n, o()) === ""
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
		var t = ge(), n = t.firstChild;
		return n.addEventListener("change", (t) => e.emit("change", { checked: t.currentTarget.checked })), u(t, () => X(e.p("label")), null), s(() => ({
			e: e.p("checked") === !0,
			t: e.p("disabled") === !0,
			a: o()
		}), ({ e, t, a: r }, i) => {
			e === i?.e && r || (n.checked = e), t !== i?.t && d(n, "disabled", t);
		}), t;
	})(),
	Switch: (t) => (() => {
		var n = _e(), r = n.firstChild;
		return u(r, () => X(t.p("label"))), u(n, e(J, {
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
		var n = ve(), r = n.firstChild, i = r.nextSibling;
		return u(n, (() => {
			var e = m(() => !!t.p("label"));
			return () => e() ? (() => {
				var e = ye(), n = e.firstChild, r = n.nextSibling, i = r.firstChild;
				return u(n, () => X(t.p("label"))), u(r, () => Number(t.p("value") ?? 0), i), e;
			})() : void 0;
		})(), r), u(n, e(at, {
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
	Accordion: (t) => e(Ie, { get children() {
		return e(Le, {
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
	Image: (t) => e(nt, {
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
	Spinner: (t) => e(ot, { get size() {
		return Number(t.p("size") ?? 16);
	} }),
	EmptyState: (t) => e(tt, {
		get title() {
			return X(t.p("title"));
		},
		get description() {
			return t.p("message");
		}
	}),
	Table: (t) => {
		let n = () => t.p("columns") ?? [], i = () => t.p("rows") ?? [];
		var a = be(), o = a.firstChild, l = o.firstChild, d = o.nextSibling;
		return u(a, (() => {
			var e = m(() => !!t.p("caption"));
			return () => e() ? (() => {
				var e = xe();
				return u(e, () => X(t.p("caption"))), e;
			})() : void 0;
		})(), o), u(l, e(r, {
			get each() {
				return n();
			},
			children: (e) => (() => {
				var t = Se();
				return u(t, () => e.label), s(() => c(["px-2 py-1.5 font-medium text-text-secondary", e.align === "right" ? "text-right" : "text-left"]), (e, n) => {
					f(t, e, n);
				}), t;
			})()
		})), u(d, e(r, {
			get each() {
				return i();
			},
			children: (t) => (() => {
				var i = Ce();
				return u(i, e(r, {
					get each() {
						return n();
					},
					children: (e) => (() => {
						var n = we();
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
	Tooltip: (t) => e(st, {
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
							var e = Te();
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
		}), o = () => t.p("error") ? X(t.p("error")) : r() || t.p("value") ? L(t.p("value"), a()) : "";
		var s = U(), c = s.firstChild, l = c.nextSibling, d = l.nextSibling;
		return u(s, (() => {
			var e = m(() => !!t.p("label"));
			return () => e() ? (() => {
				var e = Ee(), n = e.firstChild, r = n.nextSibling;
				return u(e, () => X(t.p("label")), n), u(e, (() => {
					var e = m(() => t.p("required") === !0);
					return () => e() ? W() : void 0;
				})(), r), e;
			})() : void 0;
		})(), c), u(s, e(et, {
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
				let n = ut(e);
				t.emit("change", {
					value: n,
					valid: L(n, a()) === ""
				});
			}
		}), l), u(s, (() => {
			var e = m(() => !!o());
			return () => e() ? (() => {
				var e = De();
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
	Label: (t) => e(Ue, {
		get for() {
			return X(t.p("for")) || void 0;
		},
		get children() {
			return [m(() => X(t.p("text"))), e(i, {
				get when() {
					return t.p("required") === !0;
				},
				get children() {
					return Oe();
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
	ContextMenu: (t) => e(Re, { get children() {
		return [e(Ve, { get children() {
			return t.children;
		} }), e(ze, { get children() {
			return e(r, {
				get each() {
					return $(t.p("items"));
				},
				children: (n) => e(Be, {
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
						var e = ke();
						return u(e, () => X(t.p("title"))), e;
					}
				}), m(() => t.children)];
			} });
		}
	}),
	Stepper: (t) => {
		let n = () => Array.isArray(t.p("steps")) ? t.p("steps").map(X) : [];
		return e(v, {
			get defaultValue() {
				return X(t.p("value")) || n()[0] || "";
			},
			onSave: () => t.emit("save"),
			get children() {
				return [
					e(ft, { c: t }),
					e(b, { get children() {
						return e(r, {
							get each() {
								return n();
							},
							children: (t) => e(y, {
								value: t,
								label: t
							})
						});
					} }),
					e(x, {})
				];
			}
		});
	},
	Footer: (t) => e(He, {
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
					href: k(e.href) ?? "#"
				}))
			}));
		},
		get bottomLeft() {
			return m(() => t.p("copyright") == null)() ? void 0 : X(t.p("copyright"));
		}
	}),
	Popover: (t) => e(Ze, { get children() {
		return [e($e, { get children() {
			return X(t.p("label"));
		} }), e(Qe, { get children() {
			return t.children;
		} })];
	} }),
	Breadcrumb: (n) => {
		let i = () => Array.isArray(n.p("items")) ? n.p("items") : [];
		var o = Ae(), l = o.firstChild;
		return u(l, e(r, {
			get each() {
				return i();
			},
			children: (e, n) => (() => {
				var r = je(), o = r.firstChild, l = o.nextSibling;
				return u(r, (() => {
					var e = m(() => n() > 0);
					return () => e() ? Me() : void 0;
				})(), o), u(r, (() => {
					var r = m(() => !!(k(e.href) && n() < i().length - 1));
					return () => r() ? (() => {
						var n = Ne(), r = t();
						return u(n, () => X(e.label)), s(() => k(e.href), (e) => {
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
				})(), l), r;
			})()
		})), o;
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
		return e(Xe, {
			get nodes() {
				return n();
			},
			onSelect: (e) => t.emit("select", { id: e.id })
		});
	},
	Tabs: (t) => e(C, {
		get defaultValue() {
			return X(t.p("value")) || (Array.isArray(t.p("tabs")) ? X(t.p("tabs")[0]) : "");
		},
		get children() {
			return [e(pt, { c: t }), e(w, { get children() {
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
	MultiSelect: (t) => e(Ke, {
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
		})(), r), u(n, e(Je, {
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
		var n = Pe(), r = n.firstChild, i = r.nextSibling;
		return u(n, e(qe, {
			get status() {
				return X(t.p("status"));
			},
			get size() {
				return Number(t.p("size")) || 8;
			}
		}), r), u(n, (() => {
			var e = m(() => !!t.p("label"));
			return () => e() ? (() => {
				var e = Fe();
				return u(e, () => X(t.p("label"))), e;
			})() : void 0;
		})(), i), n;
	})(),
	Copyable: (t) => e(Ge, {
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
