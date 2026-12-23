import { A as e, B as t, D as n, M as r, P as i, S as a, T as o, c as s, d as c, f as l, g as u, k as ee, l as d, m as f, o as p, s as m, u as h, y as g } from "./web-eTrTSiU0.js";
import { t as _ } from "./cn-BcNrc0lC.js";
import { t as v } from "./createOutsideClick-DZOsfv1f.js";
import { t as y } from "./lucide-lazy-DiIjrs2z.js";
import { Dropdown as b, DropdownContent as x, DropdownItem as S, DropdownTrigger as C } from "./dropdown-DubXm0uD.js";
// src/components/_common/textEditor/index.tsx
var te = /* @__PURE__ */ g("<span>"), w = /* @__PURE__ */ g("<div role=region><div class=\"px-3 pt-3 pb-2 flex items-center justify-between gap-2\"><div role=toolbar aria-label=\"Text formatting\"class=\"inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-border-subtle bg-bg-base/60 p-1\"><div class=\"h-4 w-px bg-border-subtle mx-1\"aria-hidden=true></div><button type=button aria-label=Bold><span class=\"font-bold text-[13px]\">B</span></button><button type=button aria-label=Italic><span class=\"italic font-serif text-[13px]\">I</span></button><button type=button aria-label=Underline><span class=\"underline text-[13px]\">U</span></button><div class=\"h-4 w-px bg-border-subtle mx-1\"aria-hidden=true></div><button type=button aria-label=\"Bulleted list\"></button><button type=button aria-label=\"Numbered list\"></button><div class=\"h-4 w-px bg-border-subtle mx-1\"aria-hidden=true></div><button type=button aria-label=Blockquote></button><button type=button aria-label=\"Code block\"></button><button type=button aria-label=\"Insert link\"></button></div><button type=button aria-label=\"Clear editor\"class=\"inline-flex items-center justify-center h-9 w-9 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/15 active:scale-95 transition-all cursor-pointer shrink-0\"></button></div><div class=\"relative px-4 pt-2 pb-3\"><div class=\"flex items-start gap-2.5 min-h-[54px]\"><div class=\"relative z-50 pt-0.5 shrink-0\"><button type=button aria-label=\"Insert emoji\"class=\"inline-flex items-center justify-center h-6 w-6 rounded-full text-text-tertiary hover:text-text-primary hover:bg-bg-surface-2 transition-colors cursor-pointer\"></button></div><div class=\"relative flex-1 min-w-0\"><div role=textbox aria-multiline=true style=outline:none></div></div></div><!><!></div><input type=file multiple class=hidden aria-hidden=true><div class=\"px-3 py-2.5 border-t border-border-subtle flex items-center justify-between gap-2\"><div class=\"flex items-center gap-1\"><button type=button aria-label=\"Add attachment\"class=\"inline-flex items-center justify-center h-8 w-8 rounded-lg bg-bg-surface-2 hover:bg-bg-surface-3 text-text-primary transition-colors cursor-pointer\"></button><button type=button></button><button type=button aria-label=\"Add video\"class=\"inline-flex items-center justify-center h-8 w-8 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-surface-2 transition-colors cursor-pointer\"></button><button type=button aria-label=\"AI assist\"class=\"inline-flex items-center justify-center h-8 w-8 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-surface-2 transition-colors cursor-pointer\"></button></div><div class=\"inline-flex items-center rounded-lg border border-transparent hover:border-border-subtle transition-colors\"><button type=button aria-label=\"Send message\"class=\"inline-flex items-center justify-center h-8 px-2.5 rounded-l-lg text-text-tertiary hover:text-primary-500 hover:bg-bg-surface-2 transition-colors cursor-pointer\"></button><span class=\"h-4 w-px bg-border-subtle\"aria-hidden=true>"), ne = /* @__PURE__ */ g("<div role=menu aria-label=\"Emoji picker\"class=\"absolute left-0 top-8 z-50 flex items-center gap-1 rounded-xl border border-border bg-bg-surface-2 p-1.5 shadow-lg\">"), re = /* @__PURE__ */ g("<button type=button class=\"h-7 w-7 rounded-lg hover:bg-bg-surface-3 flex items-center justify-center text-sm cursor-pointer transition-colors\">"), ie = /* @__PURE__ */ g("<span aria-hidden=true class=\"pointer-events-none absolute left-0 top-0 text-sm text-text-tertiary select-none\">"), ae = /* @__PURE__ */ g("<div role=listbox aria-label=\"Mention suggestions\"class=\"absolute z-50 w-56 rounded-xl border border-border bg-bg-surface-2 p-1 shadow-lg\"><div class=\"px-2 py-1 text-[11px] font-medium text-text-tertiary\">Mention someone"), oe = /* @__PURE__ */ g("<button type=button role=option class=\"w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs text-text-primary hover:bg-bg-surface-3 transition-colors cursor-pointer text-left\"><span class=\"font-medium truncate\"></span><span class=\"text-text-tertiary font-mono text-[11px]\">@"), se = /* @__PURE__ */ g("<div role=list aria-label=Attachments class=\"mt-3 flex flex-wrap items-center gap-2.5\">"), ce = /* @__PURE__ */ g("<div role=listitem class=\"relative group h-12 w-12 rounded-xl border border-border bg-bg-surface-2 overflow-visible shrink-0\"><div class=\"h-full w-full rounded-xl overflow-hidden flex items-center justify-center bg-bg-base\"></div><!><!><button type=button class=\"absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-bg-surface-3 text-text-primary border border-border opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity flex items-center justify-center cursor-pointer shadow-xs\">"), le = /* @__PURE__ */ g("<div class=\"flex flex-col items-center justify-center px-1 text-center\"><span class=\"text-[9px] text-text-tertiary truncate max-w-[40px] mt-0.5\">"), ue = /* @__PURE__ */ g("<img class=\"h-full w-full object-cover\">"), de = /* @__PURE__ */ g("<span aria-label=Uploading class=\"absolute -top-1.5 -left-1.5 h-4 w-4 rounded-full bg-bg-surface border border-border flex items-center justify-center shadow-xs\"><span class=\"h-2.5 w-2.5 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin\">"), fe = /* @__PURE__ */ g("<span aria-label=Uploaded class=\"absolute -top-1.5 -left-1.5 h-4 w-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs\">"), pe = /* @__PURE__ */ g("<span aria-label=\"Upload failed\"class=\"absolute -top-1.5 -left-1.5 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow-xs\">!"), me = [
	{
		label: "Body 1",
		tag: "p"
	},
	{
		label: "Body 2",
		tag: "p"
	},
	{
		label: "Heading 1",
		tag: "h1"
	},
	{
		label: "Heading 2",
		tag: "h2"
	},
	{
		label: "Heading 3",
		tag: "h3"
	},
	{
		label: "Quote",
		tag: "blockquote"
	},
	{
		label: "Code",
		tag: "pre"
	}
], he = [
	"😊",
	"😃",
	"👍",
	"🔥",
	"🎉",
	"❤️",
	"🚀",
	"👀",
	"✅"
], ge = [
	{
		id: "oliviarox",
		label: "Olivia Rox",
		handle: "oliviarox"
	},
	{
		id: "shekhar",
		label: "Shekhar S",
		handle: "shekhar"
	},
	{
		id: "alex",
		label: "Alex Chen",
		handle: "alex"
	},
	{
		id: "maya",
		label: "Maya Rao",
		handle: "maya"
	}
];
function T(e, t) {
	if (typeof document < "u" && typeof document.execCommand == "function") try {
		document.execCommand(e, !1, t);
	} catch {}
}
function _e(e) {
	let t = e.replace(/[<>&"']/g, "");
	return `<span data-mention="${t}" contenteditable="false" class="inline-flex items-center rounded-md bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 text-[0.92em] font-medium mx-0.5 select-all">@${t}</span>&nbsp;`;
}
function E(m) {
	let g = i(), E, ve, ye, [be, xe] = r(void 0), [Se, Ce] = r(void 0), [we, Te] = r(void 0), [Ee, De] = r(void 0), [Oe, ke] = r({
		top: 40,
		left: 40
	}), [D, Ae] = r(m.initialBlockStyle ?? "Body 1"), [je, Me] = r(new Set(m.initialFormats ?? [])), [Ne, O] = r(m.initialHtml ?? ""), [k, A] = r(""), [Pe, j] = r([]), [M, N] = r(!1), [P, F] = r(!1), [I, Fe] = r(!1);
	v(M, Se, we, () => N(!1)), v(P, be, Ee, () => F(!1));
	let Ie = e(() => m.attachments ?? Pe()), Le = e(() => m.mentions ?? ge), Re = e(() => m.emojis ?? he), ze = e(() => {
		let e = k().trim(), t = Ne().replace(/<br\s*\/?>/gi, "").trim();
		return e.length === 0 && t.length === 0;
	});
	ee(() => m.attachments, (e) => {
		e !== void 0 && j(e);
	}), t(() => {
		E && m.initialHtml && (E.innerHTML = m.initialHtml, O(E.innerHTML), A(E.textContent ?? ""));
	});
	let L = () => {
		if (!E) return;
		let e = E.innerHTML, t = E.textContent ?? "";
		O(e), A(t), m.onChange?.({
			html: e,
			text: t
		});
	}, R = (e) => {
		if (m.disabled) return;
		E?.focus();
		let t = new Set(je());
		switch (t.has(e) ? t.delete(e) : t.add(e), Me(t), e) {
			case "bold":
				T("bold");
				break;
			case "italic":
				T("italic");
				break;
			case "underline":
				T("underline");
				break;
			case "unorderedList":
				T("insertUnorderedList");
				break;
			case "orderedList":
				T("insertOrderedList");
				break;
			case "blockquote":
				T("formatBlock", "blockquote");
				break;
			case "code": T("formatBlock", "pre");
		}
		L();
	}, Be = (e, t) => {
		Ae(e), E?.focus(), T("formatBlock", t), L();
	}, Ve = (e) => {
		if (!E || m.disabled) return;
		E.focus();
		let t = typeof window < "u" ? window.getSelection() : null;
		if (t && t.rangeCount > 0 && E.contains(t.anchorNode)) {
			let n = t.getRangeAt(0);
			n.deleteContents();
			let r = document.createElement("div");
			r.innerHTML = e;
			let i = document.createDocumentFragment(), a = null;
			for (; r.firstChild;) a = i.appendChild(r.firstChild);
			if (n.insertNode(i), a) {
				let e = document.createRange();
				e.setStartAfter(a), e.collapse(!0), t.removeAllRanges(), t.addRange(e);
			}
		} else E.innerHTML = `${E.innerHTML}${e}`;
		L();
	}, He = (e) => {
		Ve(e), N(!1);
	}, Ue = (e) => {
		if (E) {
			let e = typeof window < "u" ? window.getSelection() : null;
			if (e && e.rangeCount > 0 && E.contains(e.anchorNode)) {
				let t = e.getRangeAt(0);
				if (t.collapsed && t.startContainer.nodeType === Node.TEXT_NODE && t.startOffset > 0) {
					let e = t.startContainer;
					e.data[t.startOffset - 1] === "@" && e.deleteData(t.startOffset - 1, 1);
				}
			}
		}
		Ve(_e(e.handle)), F(!1);
	}, We = () => {
		if (m.disabled) return;
		let e = typeof window < "u" && typeof window.prompt == "function" ? window.prompt("Enter link URL", "https://") : "https://";
		e && (E?.focus(), T("createLink", e), L());
	}, Ge = () => {
		m.disabled || (E && (E.innerHTML = ""), O(""), A(""), Me(/* @__PURE__ */ new Set()), m.attachments === void 0 && j([]), m.onChange?.({
			html: "",
			text: ""
		}), m.onClear?.());
	}, Ke = (e) => {
		if (!e || e.length === 0) return;
		let t = Array.from(e);
		if (m.onAttachFiles) {
			m.onAttachFiles(t);
			return;
		}
		let n = t.map((e) => ({
			id: `att-${i()}-${e.name}`,
			name: e.name,
			url: e.type.startsWith("image/") && typeof URL.createObjectURL == "function" ? URL.createObjectURL(e) : void 0,
			status: "done"
		}));
		j((e) => [...e, ...n]);
	}, qe = (e) => {
		m.onRemoveAttachment ? m.onRemoveAttachment(e) : j((t) => t.filter((t) => t.id !== e));
	}, z = (e = "now") => {
		m.disabled || m.onSend?.({
			html: Ne(),
			text: k(),
			blockStyle: D(),
			attachments: Ie(),
			sendMode: e
		});
	}, Je = () => {
		if (!ve || typeof window > "u") return;
		let e = ve.getBoundingClientRect(), t = window.getSelection();
		if (!t || t.rangeCount === 0) return;
		let n = t.getRangeAt(0).cloneRange();
		if (typeof n.getBoundingClientRect != "function") return;
		let r = n.getBoundingClientRect();
		if (r.top === 0 && r.left === 0 && n.startContainer.nodeType === Node.TEXT_NODE && n.startOffset > 0) {
			let e = document.createRange();
			e.setStart(n.startContainer, n.startOffset - 1), e.setEnd(n.startContainer, n.startOffset), r = e.getBoundingClientRect();
		}
		if (r.top === 0 && r.left === 0) return;
		let i = r.left - e.left, a = Math.max(12, Math.min(i, Math.max(12, e.width - 224 - 12))), o = r.bottom - e.top + 6;
		ke({
			top: o,
			left: a
		});
	}, Ye = () => {
		N(!1), F(!0), typeof requestAnimationFrame == "function" ? requestAnimationFrame(() => Je()) : Je();
	}, Xe = (e) => {
		e.key === "@" ? Ye() : e.key === "Escape" && (P() && F(!1), M() && N(!1)), (e.metaKey || e.ctrlKey) && e.key === "Enter" ? (e.preventDefault(), z("now")) : (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b" ? (e.preventDefault(), R("bold")) : (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "i" ? (e.preventDefault(), R("italic")) : (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "u" && (e.preventDefault(), R("underline"));
	}, B = (e) => je().has(e), V = (e) => _("inline-flex items-center justify-center h-7 w-7 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none", e ? "bg-bg-surface-2 text-text-primary shadow-xs border border-border-subtle" : "text-text-secondary hover:text-text-primary hover:bg-bg-surface-2/70");
	var H = w(), Ze = H.firstChild, Qe = Ze.firstChild, $e = Qe.firstChild, U = $e.nextSibling, W = U.nextSibling, G = W.nextSibling, K = G.nextSibling.nextSibling, q = K.nextSibling, J = q.nextSibling.nextSibling, Y = J.nextSibling, et = Y.nextSibling, tt = Qe.nextSibling, X = Ze.nextSibling, nt = X.firstChild, rt = nt.firstChild, Z = rt.firstChild, it = rt.nextSibling, Q = it.firstChild, at = nt.nextSibling, ot = at.nextSibling, st = X.nextSibling, ct = st.nextSibling.firstChild, lt = ct.firstChild, $ = lt.nextSibling, ut = $.nextSibling, dt = ut.nextSibling, ft = ct.nextSibling, pt = ft.firstChild;
	return d(Qe, n(b, { get children() {
		return [n(C, {
			type: "button",
			"aria-label": "Text style",
			class: "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs font-medium text-text-primary hover:bg-bg-surface-2 transition-colors cursor-pointer",
			get children() {
				return [(() => {
					var e = te();
					return d(e, D), e;
				})(), n(y, {
					name: "ChevronDown",
					size: 13,
					class: "text-text-tertiary"
				})];
			}
		}), n(x, {
			placement: "bottom-start",
			class: "min-w-[140px]",
			get children() {
				return n(a, {
					each: me,
					children: (e) => n(S, {
						onClick: () => Be(e.label, e.tag),
						get class() {
							return _("text-xs", D() === e.label ? "font-semibold text-primary-500" : "");
						},
						get children() {
							return e.label;
						}
					})
				});
			}
		})];
	} }), $e), U._$$click = () => R("bold"), W._$$click = () => R("italic"), G._$$click = () => R("underline"), K._$$click = () => R("unorderedList"), d(K, n(y, {
		name: "List",
		size: 14
	})), q._$$click = () => R("orderedList"), d(q, n(y, {
		name: "ListOrdered",
		size: 14
	})), J._$$click = () => R("blockquote"), d(J, n(y, {
		name: "Quote",
		size: 13
	})), Y._$$click = () => R("code"), d(Y, n(y, {
		name: "Code",
		size: 14
	})), et._$$click = We, d(et, n(y, {
		name: "SquareArrowOutUpRight",
		size: 13
	})), tt._$$click = Ge, d(tt, n(y, {
		name: "Trash2",
		size: 15
	})), l(() => (e) => {
		ve = e;
	}, X), Z._$$click = () => {
		F(!1), N((e) => !e);
	}, l(() => (e) => Ce(e), Z), d(Z, n(y, {
		name: "Smile",
		size: 17
	})), d(rt, (() => {
		var e = h(() => !!M());
		return () => e() ? (() => {
			var e = ne();
			return l(() => (e) => Te(e), e), d(e, n(a, {
				get each() {
					return Re();
				},
				children: (e) => (() => {
					var t = re();
					return t._$$click = () => He(e), d(t, e), t;
				})()
			})), e;
		})() : void 0;
	})(), null), d(it, (() => {
		var e = h(() => !!ze());
		return () => e() ? (() => {
			var e = ie();
			return d(e, () => m.placeholder ?? "Write a message..."), e;
		})() : void 0;
	})(), Q), Q._$$keydown = Xe, Q._$$input = L, f(Q, "id", g), l(() => (e) => {
		E = e, xe(e);
	}, Q), d(X, (() => {
		var e = h(() => !!P());
		return () => e() ? (() => {
			var e = ae();
			return l(() => (e) => De(e), e), d(e, n(a, {
				get each() {
					return Le();
				},
				children: (e) => (() => {
					var t = oe(), n = t.firstChild, r = n.nextSibling;
					return t._$$click = () => Ue(e), d(n, () => e.label), d(r, () => e.handle, null), t;
				})()
			}), null), s(() => ({
				e: `${Oe().top}px`,
				t: `${Oe().left}px`
			}), ({ e: t, t: n }, r) => {
				t !== r?.e && u(e, "top", t), n !== r?.t && u(e, "left", n);
			}), e;
		})() : void 0;
	})(), at), d(X, (() => {
		var e = h(() => Ie().length > 0);
		return () => e() ? (() => {
			var e = se();
			return d(e, n(a, {
				get each() {
					return Ie();
				},
				children: (e) => (() => {
					var t = ce(), r = t.firstChild, i = r.nextSibling, a = i.nextSibling, c = a.nextSibling;
					return d(r, n(o, {
						get when() {
							return e.url;
						},
						get fallback() {
							var t = le(), r = t.firstChild;
							return d(t, n(y, {
								name: "Code",
								size: 14,
								class: "text-text-tertiary"
							}), r), d(r, () => e.name), t;
						},
						children: (t) => (() => {
							var n = ue();
							return s(() => ({
								e: t(),
								t: e.name
							}), ({ e, t }, r) => {
								e !== r?.e && f(n, "src", e), t !== r?.t && f(n, "alt", t);
							}), n;
						})()
					})), d(t, (() => {
						var t = h(() => e.status === "uploading");
						return () => t() ? de() : void 0;
					})(), i), d(t, (() => {
						var t = h(() => e.status === "done");
						return () => t() ? (() => {
							var e = fe();
							return d(e, n(y, {
								name: "Check",
								size: 10,
								strokeWidth: 3
							})), e;
						})() : void 0;
					})(), a), d(t, (() => {
						var t = h(() => e.status === "error");
						return () => t() ? pe() : void 0;
					})(), c), c._$$click = () => qe(e.id), d(c, n(y, {
						name: "X",
						size: 10
					})), s(() => `Remove ${e.name}`, (e) => {
						f(c, "aria-label", e);
					}), t;
				})()
			})), e;
		})() : void 0;
	})(), ot), st.addEventListener("change", (e) => {
		Ke(e.currentTarget.files), e.currentTarget.value = "";
	}), l(() => (e) => {
		ye = e;
	}, st), lt._$$click = () => ye?.click(), d(lt, n(y, {
		name: "Plus",
		size: 16
	})), $._$$click = () => {
		let e = !I();
		Fe(e), m.onVoiceClick?.(e);
	}, d($, n(y, {
		name: "Mic",
		size: 16
	})), ut._$$click = () => m.onVideoClick?.(), d(ut, n(y, {
		name: "Video",
		size: 16
	})), dt._$$click = () => m.onAiAssist?.(k()), d(dt, n(y, {
		name: "Sparkles",
		size: 16
	})), d(ct, n(b, { get children() {
		return [n(C, {
			type: "button",
			"aria-label": "More actions",
			class: "inline-flex items-center justify-center h-8 w-8 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-surface-2 transition-colors cursor-pointer",
			get children() {
				return n(y, {
					name: "Ellipsis",
					size: 16
				});
			}
		}), n(x, {
			placement: "top-start",
			class: "min-w-[160px]",
			get children() {
				return [
					n(S, {
						onClick: Ye,
						class: "text-xs",
						children: "Insert @mention"
					}),
					n(S, {
						onClick: () => ye?.click(),
						class: "text-xs",
						children: "Attach files"
					}),
					n(S, {
						onClick: Ge,
						class: "text-xs text-red-500",
						children: "Clear message"
					})
				];
			}
		})];
	} }), null), pt._$$click = () => z("now"), d(pt, n(y, {
		name: "SendHorizontal",
		size: 16
	})), d(ft, n(b, { get children() {
		return [n(C, {
			type: "button",
			"aria-label": "Send options",
			class: "inline-flex items-center justify-center h-8 px-1.5 rounded-r-lg text-text-tertiary hover:text-text-primary hover:bg-bg-surface-2 transition-colors cursor-pointer",
			get children() {
				return n(y, {
					name: "ChevronDown",
					size: 14
				});
			}
		}), n(x, {
			placement: "top-end",
			class: "min-w-[170px]",
			get children() {
				return [
					n(S, {
						onClick: () => z("now"),
						class: "text-xs",
						children: "Send now"
					}),
					n(S, {
						onClick: () => z("resolve"),
						class: "text-xs",
						children: "Send & mark resolved"
					}),
					n(S, {
						onClick: () => z("schedule"),
						class: "text-xs",
						children: "Schedule send"
					})
				];
			}
		})];
	} }), null), s(() => ({
		e: m["aria-label"] ?? "Rich text editor",
		t: c(_("w-full rounded-2xl border border-border bg-bg-surface text-text-primary shadow-sm transition-colors", m.disabled ? "opacity-60 pointer-events-none" : "", m.class)),
		a: B("bold") ? "true" : "false",
		o: c(V(B("bold"))),
		i: B("italic") ? "true" : "false",
		n: c(V(B("italic"))),
		s: B("underline") ? "true" : "false",
		h: c(V(B("underline"))),
		r: B("unorderedList") ? "true" : "false",
		d: c(V(B("unorderedList"))),
		l: B("orderedList") ? "true" : "false",
		u: c(V(B("orderedList"))),
		c: B("blockquote") ? "true" : "false",
		w: c(V(B("blockquote"))),
		m: B("code") ? "true" : "false",
		f: c(V(B("code"))),
		y: c(V(!1)),
		g: M() ? "true" : "false",
		p: m["aria-label"] ?? "Message content",
		b: !m.disabled,
		T: ["w-full min-h-[44px] border-0 bg-transparent text-sm leading-relaxed text-text-primary outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 break-words", {
			"font-semibold text-lg": D() === "Heading 1",
			"font-semibold text-base": D() === "Heading 2",
			"font-medium text-sm": D() === "Heading 3",
			"font-mono text-xs bg-bg-base/70 rounded-lg p-2": D() === "Code",
			"border-l-2 border-primary-500 pl-3 italic text-text-secondary": D() === "Quote"
		}],
		A: I() ? "Stop voice recording" : "Voice input",
		O: I() ? "true" : "false",
		I: c(["inline-flex items-center justify-center h-8 w-8 rounded-lg transition-colors cursor-pointer", I() ? "bg-red-500/12 text-red-500" : "text-text-tertiary hover:text-text-primary hover:bg-bg-surface-2"])
	}), ({ e, t, a: n, o: r, i, n: a, s: o, h: s, r: c, d: l, l: u, u: ee, c: d, w: m, m: h, f: g, y: _, g: v, p: y, b, T: x, A: S, O: C, I: te }, w) => {
		e !== w?.e && f(H, "aria-label", e), p(H, t, w?.t), n !== w?.a && f(U, "aria-pressed", n), p(U, r, w?.o), i !== w?.i && f(W, "aria-pressed", i), p(W, a, w?.n), o !== w?.s && f(G, "aria-pressed", o), p(G, s, w?.h), c !== w?.r && f(K, "aria-pressed", c), p(K, l, w?.d), u !== w?.l && f(q, "aria-pressed", u), p(q, ee, w?.u), d !== w?.c && f(J, "aria-pressed", d), p(J, m, w?.w), h !== w?.m && f(Y, "aria-pressed", h), p(Y, g, w?.f), p(et, _, w?.y), v !== w?.g && f(Z, "aria-expanded", v), y !== w?.p && f(Q, "aria-label", y), b !== w?.b && f(Q, "contentEditable", b), p(Q, x, w?.T), S !== w?.A && f($, "aria-label", S), C !== w?.O && f($, "aria-pressed", C), p($, te, w?.I);
	}), H;
}
m([
	"click",
	"input",
	"keydown"
]);
export { E as TextEditor, E as default };
