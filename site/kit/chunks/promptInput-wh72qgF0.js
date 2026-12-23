import { B as e, D as t, F as n, L as r, M as i, O as a, P as o, S as s, T as c, _ as l, b as u, c as d, d as f, f as p, k as m, l as h, m as g, o as _, s as v, u as y, y as b, z as x } from "./web-eTrTSiU0.js";
import { t as S } from "./cn-BcNrc0lC.js";
import { c as C, o as w } from "./motion-hyq8DZYY.js";
import { Dropdown as T, DropdownContent as E, DropdownItem as D, DropdownTrigger as O } from "./dropdown-DubXm0uD.js";
import { t as k } from "./spinner-DFt0U6HP.js";
// src/components/_common/promptInput/context.ts
var A = a(null);
function j() {
	let e = n(A);
	if (!e) throw Error("PromptInput subcomponents must be used inside <PromptInput> or <PromptInputProvider>");
	return e;
}
function M() {
	return j().attachments;
}
// src/components/_common/promptInput/index.tsx
var ee = /* @__PURE__ */ b("<form><input type=file class=sr-only tabindex=-1 aria-hidden=true>"), N = /* @__PURE__ */ b("<div>"), P = /* @__PURE__ */ b("<textarea>"), F = /* @__PURE__ */ b("<div><div class=\"min-w-0 flex-1\"><p class=\"truncate font-medium text-text-primary leading-tight\"></p></div><button type=button class=\"flex h-4 w-4 shrink-0 items-center justify-center rounded text-text-tertiary transition-colors hover:bg-bg-surface-3 hover:text-text-primary cursor-pointer\"><svg width=10 height=10 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2.5 stroke-linecap=round aria-hidden=true><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\">"), te = /* @__PURE__ */ b("<img class=\"h-6 w-6 shrink-0 rounded object-cover border border-border-subtle\">"), ne = /* @__PURE__ */ b("<span class=\"flex h-6 w-6 shrink-0 items-center justify-center rounded bg-bg-surface-3 text-text-secondary\"><svg width=13 height=13 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z\"></path><polyline points=\"14 2 14 8 20 8\">"), re = /* @__PURE__ */ b("<p class=\"truncate text-[10px] text-text-tertiary leading-tight\">"), I = /* @__PURE__ */ b("<button>"), L = /* @__PURE__ */ b("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=currentColor aria-hidden=true><rect x=5 y=5 width=14 height=14 rx=2>"), R = /* @__PURE__ */ b("<svg width=14 height=14 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"></path><path d=\"M3 3v5h5\">"), z = /* @__PURE__ */ b("<svg width=14 height=14 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2.3 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"m5 12 7-7 7 7\"></path><path d=\"M12 19V5\">"), B = /* @__PURE__ */ b("<svg width=14 height=14 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round aria-hidden=true><path d=\"M12 5v14\"></path><path d=\"M5 12h14\">"), V = /* @__PURE__ */ b("<svg width=13 height=13 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48\">"), H = /* @__PURE__ */ b("<span>"), U = /* @__PURE__ */ b("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round class=\"text-text-tertiary shrink-0\"aria-hidden=true><path d=\"m6 9 6 6 6-6\">"), W = /* @__PURE__ */ b("<span class=truncate>"), G = /* @__PURE__ */ b("<svg width=13 height=13 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2.4 stroke-linecap=round stroke-linejoin=round class=shrink-0 aria-hidden=true><polyline points=\"20 6 9 17 4 12\">");
function K(e) {
	return !e || e <= 0 ? "" : e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
}
function q(e, t) {
	if (!t || !t.trim()) return !0;
	let n = t.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
	if (n.length === 0) return !0;
	let r = (e.type || "").toLowerCase(), i = e.name.toLowerCase();
	return n.some((e) => e.startsWith(".") ? i.endsWith(e) : e.endsWith("/*") ? r.startsWith(e.slice(0, -1)) : r === e);
}
var J = (e) => {
	let [n, r] = i(e.initialInput ?? ""), [a, s] = i(e.initialAttachments ?? []), c, l = (e) => {
		let t = Array.from(e);
		if (t.length === 0) return;
		let n = t.map((e) => ({
			id: `att-${o()}`,
			file: e,
			name: e.name,
			size: e.size,
			type: e.type || "application/octet-stream",
			url: e.type.startsWith("image/") && typeof URL.createObjectURL == "function" ? URL.createObjectURL(e) : void 0
		}));
		s((e) => [...e, ...n]);
	}, u = (e) => {
		s((t) => {
			let n = t.find((t) => t.id === e);
			return n?.url && typeof URL.revokeObjectURL == "function" && URL.revokeObjectURL(n.url), t.filter((t) => t.id !== e);
		});
	}, d = () => {
		s((e) => {
			for (let t of e) t.url && typeof URL.revokeObjectURL == "function" && URL.revokeObjectURL(t.url);
			return [];
		});
	};
	x(() => {
		d();
	});
	let f = {
		text: n,
		setText: r,
		clearText: () => r(""),
		attachments: {
			files: a,
			add: l,
			remove: u,
			clear: d,
			openFileDialog: () => c?.()
		},
		isDragging: () => !1,
		disabled: () => !1,
		submitForm: () => {}
	};
	return f._registerDialog = (e) => {
		c = e;
	}, t(A, {
		value: f,
		get children() {
			return e.children;
		}
	});
};
function Y(e) {
	let [n, r] = i(""), [a, s] = i([]), [c, l] = i(!1), u, v, y = (t) => {
		if (e.disabled) return;
		let n = Array.from(t);
		if (n.length === 0) return;
		let r = e.multiple ?? !0, i = e.maxFiles, c = e.maxFileSize, l = e.accept, u = [], d = a().length;
		for (let t of n) if (!q(t, l)) e.onError?.({
			code: "accept",
			message: `File "${t.name}" does not match accepted types (${l}).`
		});
		else if (c !== void 0 && t.size > c) e.onError?.({
			code: "max_file_size",
			message: `File "${t.name}" exceeds max size (${K(c)}).`
		});
		else {
			if (i !== void 0 && d + u.length >= i) {
				e.onError?.({
					code: "max_files",
					message: `Maximum of ${i} attachment${i === 1 ? "" : "s"} allowed.`
				});
				break;
			}
			if (u.push({
				id: `att-${o()}`,
				file: t,
				name: t.name,
				size: t.size,
				type: t.type || "application/octet-stream",
				url: t.type.startsWith("image/") && typeof URL.createObjectURL == "function" ? URL.createObjectURL(t) : void 0
			}), !r) break;
		}
		u.length !== 0 && (r ? s((e) => [...e, ...u]) : (C(), s([u[0]])));
	}, b = (e) => {
		s((t) => {
			let n = t.find((t) => t.id === e);
			return n?.url && typeof URL.revokeObjectURL == "function" && URL.revokeObjectURL(n.url), t.filter((t) => t.id !== e);
		});
	}, C = () => {
		s((e) => {
			for (let t of e) t.url && typeof URL.revokeObjectURL == "function" && URL.revokeObjectURL(t.url);
			return [];
		});
	}, w = () => {
		e.disabled || v?.click();
	}, T = () => {
		e.disabled || (typeof u?.requestSubmit == "function" ? u.requestSubmit() : u?.dispatchEvent(new Event("submit", {
			cancelable: !0,
			bubbles: !0
		})));
	}, E = (t) => {
		if (t.preventDefault(), e.disabled) return;
		let r = {
			text: n(),
			files: a()
		};
		e.onSubmit?.(r, t);
	};
	return m(() => !(!e.globalDrop || e.disabled), (e) => {
		if (!e || typeof document > "u") return;
		let t = 0, n = (e) => {
			e.dataTransfer?.types?.includes("Files") && (t++, l(!0));
		}, r = (e) => {
			e.dataTransfer?.types?.includes("Files") && e.preventDefault();
		}, i = () => {
			t = Math.max(0, t - 1), t === 0 && l(!1);
		}, a = (e) => {
			t = 0, l(!1), e.dataTransfer?.files?.length && (e.preventDefault(), y(e.dataTransfer.files));
		};
		return document.addEventListener("dragenter", n), document.addEventListener("dragover", r), document.addEventListener("dragleave", i), document.addEventListener("drop", a), () => {
			document.removeEventListener("dragenter", n), document.removeEventListener("dragover", r), document.removeEventListener("dragleave", i), document.removeEventListener("drop", a);
		};
	}), x(() => {
		C();
	}), t(A, {
		value: {
			text: n,
			setText: r,
			clearText: () => r(""),
			attachments: {
				files: a,
				add: y,
				remove: b,
				clear: C,
				openFileDialog: w
			},
			isDragging: c,
			disabled: () => !!e.disabled,
			submitForm: T
		},
		get children() {
			var t = ee(), n = t.firstChild;
			t.addEventListener("drop", (t) => {
				l(!1), e.disabled || t.dataTransfer?.files?.length && (t.preventDefault(), t.stopPropagation(), y(t.dataTransfer.files));
			}), t.addEventListener("dragleave", (e) => {
				let t = e.relatedTarget;
				t && e.currentTarget.contains(t) || l(!1);
			}), t.addEventListener("dragover", (t) => {
				!e.disabled && t.dataTransfer?.types?.includes("Files") && (t.preventDefault(), l(!0));
			}), t.addEventListener("submit", E);
			var r = u;
			typeof r == "function" || Array.isArray(r) ? p(() => r, t) : u = t, n.addEventListener("change", (e) => {
				let t = e.currentTarget.files;
				t && t.length > 0 && y(t), e.currentTarget.value = "";
			});
			var i = v;
			return typeof i == "function" || Array.isArray(i) ? p(() => i, n) : v = n, h(t, () => e.children, null), d(() => ({
				e: f(S("relative flex w-full flex-col overflow-hidden rounded-xl border bg-bg-surface text-text-primary transition-[border-color,background-color] duration-[150ms] ease-[var(--ease-out)]", c() ? "border-primary-500 bg-primary-subtle-bg/30" : "border-border focus-within:border-primary-500", e.disabled ? "opacity-60 pointer-events-none" : "", e.class, e.style)),
				t: e.accept,
				a: e.multiple ?? !0
			}), ({ e, t: r, a: i }, a) => {
				_(t, e, a?.e), r !== a?.t && g(n, "accept", r), i !== a?.a && g(n, "multiple", i);
			}), t;
		}
	});
}
function X(e) {
	let t = r(e, "children", "class", "style");
	var n = N();
	return l(n, [{ get class() {
		return S("flex flex-wrap items-center gap-2 border-b border-border-subtle px-4 py-2.5 text-xs text-text-secondary", e.class, e.style);
	} }, t], !0), h(n, () => e.children), n;
}
function ie(e) {
	let t = r(e, "children", "class", "style");
	var n = N();
	return l(n, [{ get class() {
		return S("flex flex-col gap-2 px-4 pt-3.5 pb-2", e.class, e.style);
	} }, t], !0), h(n, () => e.children), n;
}
function ae(e) {
	let t = r(e, "children", "class", "style");
	var n = N();
	return l(n, [{ get class() {
		return S("flex items-center justify-between gap-3 px-3.5 pb-3 pt-1.5", e.class, e.style);
	} }, t], !0), h(n, () => e.children), n;
}
function oe(e) {
	let t = r(e, "children", "class", "style");
	var n = N();
	return l(n, [{ get class() {
		return S("flex flex-wrap items-center gap-1", e.class, e.style);
	} }, t], !0), h(n, () => e.children), n;
}
function se(t) {
	let n = j(), r, i = () => t.value !== void 0, a = () => i() ? t.value ?? "" : n.text(), o = () => {
		if (!r) return;
		r.style.height = "auto";
		let e = t.maxHeight ?? 192, n = Math.min(r.scrollHeight, e);
		r.style.height = `${n}px`, r.style.overflowY = r.scrollHeight > e ? "auto" : "hidden";
	};
	m(() => a(), () => {
		o();
	}), e(() => {
		o();
	});
	let s = (e) => {
		t.onKeyDown?.(e), e.defaultPrevented || (t.submitOnEnter ?? !0) && e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), n.submitForm());
	}, c = (e) => {
		let t = e.clipboardData?.files;
		t && t.length > 0 && (e.preventDefault(), n.attachments.add(t));
	};
	var l = P();
	l.addEventListener("paste", c), l._$$keydown = s, l._$$input = (e) => {
		let r = e.currentTarget.value;
		i() || n.setText(r), t.onInput?.(r, e), t.onChange?.(r), o();
	};
	var h = r;
	return typeof h == "function" || Array.isArray(h) ? p(() => h, l) : r = l, d(() => ({
		e: t.name ?? "message",
		t: t.rows ?? 1,
		a: t.disabled || n.disabled(),
		o: a(),
		i: t.placeholder ?? "Ask anything or type a prompt...",
		n: t["aria-label"] ?? t.placeholder ?? "Prompt input",
		s: f(S("min-h-[52px] w-full resize-none border-0 bg-transparent px-0.5 py-1.5 text-sm leading-relaxed text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-0 disabled:cursor-not-allowed", t.class, t.style)),
		h: u()
	}), ({ e, t, a: n, o: r, i, n: a, s: o, h: s }, c) => {
		e !== c?.e && g(l, "name", e), t !== c?.t && g(l, "rows", t), n !== c?.a && g(l, "disabled", n), r === c?.o && s || (l.value = r ?? ""), i !== c?.i && g(l, "placeholder", i), a !== c?.n && g(l, "aria-label", a), _(l, o, c?.s);
	}), l;
}
function Z(e) {
	let t = M(), n = C(), r = () => e.data.type.startsWith("image/") && !!e.data.url, i = () => K(e.data.size);
	var a = F(), o = a.firstChild, s = o.firstChild, c = o.nextSibling;
	return p(() => n, a), h(a, (() => {
		var t = y(() => !!r());
		return () => t() ? (() => {
			var t = te();
			return d(() => ({
				e: e.data.url,
				t: e.data.name
			}), ({ e, t: n }, r) => {
				e !== r?.e && g(t, "src", e), n !== r?.t && g(t, "alt", n);
			}), t;
		})() : ne();
	})(), o), h(s, () => e.data.name), h(o, (() => {
		var e = y(() => !!i());
		return () => e() ? (() => {
			var e = re();
			return h(e, i), e;
		})() : void 0;
	})(), null), c._$$click = () => e.onRemove ? e.onRemove(e.data.id) : t.remove(e.data.id), d(() => ({
		e: f(S("group relative inline-flex max-w-[220px] items-center gap-2 rounded-lg border border-border bg-bg-surface-2 px-2 py-1.5 text-xs text-text-primary", e.class)),
		t: `Remove ${e.data.name}`
	}), ({ e, t }, n) => {
		_(a, e, n?.e), t !== n?.t && g(c, "aria-label", t);
	}), a;
}
function ce(e) {
	let n = M();
	return y(() => y(() => n.files().length > 0)() ? (() => {
		var r = N();
		return h(r, t(s, {
			get each() {
				return n.files();
			},
			children: (r) => e.children ? e.children(r, n.remove) : t(Z, { data: r })
		})), d(() => f(S("flex flex-wrap items-center gap-1.5 pb-1", e.class)), (e, t) => {
			_(r, e, t);
		}), r;
	})() : void 0);
}
function le(t) {
	let n = r(t, "variant", "size", "tooltip", "children", "class", "style"), i;
	e(() => {
		if (i) return w(i, () => !t.disabled);
	});
	let a = () => t.variant === "active" ? "border-primary-subtle-border bg-primary-subtle-bg text-primary-600 dark:text-primary-300" : t.variant === "outline" ? "border-border bg-bg-surface-2 text-text-secondary hover:border-border-strong hover:text-text-primary" : "border-transparent bg-transparent text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary", o = () => t.size === "icon" || !t.size && !t.children ? "h-7 w-7 px-0" : "h-7 px-2 gap-1.5";
	var s = I();
	l(s, [{
		type: "button",
		get title() {
			return t.tooltip ?? t.title;
		},
		get class() {
			return S("inline-flex items-center justify-center rounded-md border text-xs font-medium transition-[background-color,color,border-color] duration-[140ms] ease-[var(--ease-out)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed", a(), o(), t.class, t.style);
		}
	}, n], !0);
	var c = i;
	return typeof c == "function" || Array.isArray(c) ? p(() => c, s) : i = s, h(s, () => t.children), s;
}
function ue(n) {
	let i = j(), a = r(n, "status", "onStop", "allowEmptySubmit", "hasText", "children", "class", "style", "disabled", "onClick"), o;
	e(() => {
		if (o) return w(o, () => !g());
	});
	let s = () => n.status ?? "ready", u = () => s() === "streaming", d = () => s() === "submitted", f = () => s() === "error", m = () => typeof n.hasText == "function" ? n.hasText() : typeof n.hasText == "boolean" ? n.hasText : i.text().trim().length > 0 || i.attachments.files().length > 0, g = () => n.disabled || i.disabled() ? !0 : u() || d() || n.allowEmptySubmit ? !1 : !m();
	var _ = I();
	l(_, [{
		get type() {
			return u() ? "button" : "submit";
		},
		get disabled() {
			return g();
		},
		get "aria-label"() {
			return u() ? "Stop generating" : d() ? "Submitting prompt" : f() ? "Retry prompt" : "Send prompt";
		},
		onClick: (e) => {
			u() && (e.preventDefault(), n.onStop?.());
		},
		get class() {
			return S("inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-medium transition-[background-color,color,border-color,opacity] duration-[150ms] ease-[var(--ease-out)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed", f() ? "border-danger-subtle-border bg-danger-subtle-bg text-danger-subtle-text hover:bg-danger-subtle-bg" : u() ? "border-warning-subtle-border bg-warning-subtle-bg text-warning-subtle-text hover:bg-warning-subtle-bg" : d() ? "border-info-subtle-border bg-info-subtle-bg text-info-subtle-text" : "border-primary-700/40 bg-primary-600 text-white hover:bg-primary-500", n.class, n.style);
		}
	}, a], !0);
	var v = o;
	return typeof v == "function" || Array.isArray(v) ? p(() => v, _) : o = _, h(_, (() => {
		var e = y(() => !n.children);
		return () => e() ? [
			t(c, {
				get when() {
					return d();
				},
				get children() {
					return t(k, {
						size: 14,
						class: "text-info-subtle-text"
					});
				}
			}),
			t(c, {
				get when() {
					return u();
				},
				get children() {
					return L();
				}
			}),
			t(c, {
				get when() {
					return f();
				},
				get children() {
					return R();
				}
			}),
			t(c, {
				get when() {
					return s() === "ready";
				},
				get children() {
					return z();
				}
			})
		] : n.children;
	})()), _;
}
var de = T;
function fe(e) {
	return t(O, {
		type: "button",
		get style() {
			return S("w-auto inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-bg-surface-2 text-text-secondary hover:bg-bg-surface-3 hover:text-text-primary cursor-pointer", e.style);
		},
		get children() {
			return t(c, {
				get when() {
					return e.children;
				},
				get fallback() {
					return B();
				},
				get children() {
					return e.children;
				}
			});
		}
	});
}
function pe(e) {
	return t(E, {
		get alignEnd() {
			return e.alignEnd;
		},
		get style() {
			return S("min-w-[180px] p-1", e.style);
		},
		get children() {
			return e.children;
		}
	});
}
var me = D;
function Q(e) {
	let n = M();
	return t(D, {
		onClick: () => {
			n.openFileDialog(), e.onClick?.();
		},
		class: "flex items-center gap-2 text-xs",
		get children() {
			return [V(), (() => {
				var t = H();
				return h(t, () => e.label ?? "Add photos or files"), t;
			})()];
		}
	});
}
var $ = a(null);
function he(e) {
	let [n, r] = i(e.defaultValue ?? "");
	return t($, {
		value: {
			value: () => e.value === void 0 ? n() : e.value,
			onValueChange: (t) => {
				e.value === void 0 && r(t), e.onValueChange?.(t);
			}
		},
		get children() {
			return t(T, { get children() {
				return e.children;
			} });
		}
	});
}
function ge(e) {
	return t(O, {
		type: "button",
		get style() {
			return S("w-auto inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-bg-surface-2 px-2.5 text-xs font-medium text-text-primary transition-colors hover:border-border-strong hover:bg-bg-surface-3 cursor-pointer", e.class, e.style);
		},
		get children() {
			return [(() => {
				var t = H();
				return h(t, () => e.children), t;
			})(), U()];
		}
	});
}
function _e(e) {
	return t(E, {
		get alignEnd() {
			return e.alignEnd;
		},
		get style() {
			return S("min-w-[200px] rounded-lg border border-border-strong bg-bg-surface p-1.5", e.class, e.style);
		},
		get children() {
			return e.children;
		}
	});
}
function ve(e) {
	var t = N();
	return h(t, () => e.children), d(() => f(S("py-0.5 not-last:border-b not-last:border-border-subtle not-last:pb-1.5 not-last:mb-1", e.class)), (e, n) => {
		_(t, e, n);
	}), t;
}
function ye(e) {
	var t = N();
	return h(t, () => e.children), d(() => f(S("px-2.5 py-1 text-[11px] font-medium text-text-tertiary", e.class)), (e, n) => {
		_(t, e, n);
	}), t;
}
function be(e) {
	let r = n($), i = () => r?.value() === e.value;
	return t(D, {
		onClick: () => r?.onValueChange(e.value),
		get class() {
			return S("flex items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-xs transition-colors", i() ? "bg-primary-subtle-bg text-primary-600 dark:text-primary-300 font-medium" : "text-text-primary hover:bg-bg-surface-2", e.class);
		},
		get children() {
			return [(() => {
				var t = W();
				return h(t, () => e.children), t;
			})(), t(c, {
				get when() {
					return i();
				},
				get children() {
					return G();
				}
			})];
		}
	});
}
v([
	"input",
	"keydown",
	"click"
]);
export { Y as PromptInput, Y as default, Q as PromptInputActionAddAttachments, de as PromptInputActionMenu, pe as PromptInputActionMenuContent, me as PromptInputActionMenuItem, fe as PromptInputActionMenuTrigger, Z as PromptInputAttachment, ce as PromptInputAttachments, ie as PromptInputBody, le as PromptInputButton, ae as PromptInputFooter, X as PromptInputHeader, J as PromptInputProvider, he as PromptInputSelect, _e as PromptInputSelectContent, ve as PromptInputSelectGroup, be as PromptInputSelectItem, ye as PromptInputSelectLabel, ge as PromptInputSelectTrigger, ue as PromptInputSubmit, se as PromptInputTextarea, oe as PromptInputTools, M as usePromptInputAttachments, j as usePromptInputController };
