import { A as e, B as t, D as n, M as r, S as i, c as a, d as o, l as s, m as c, o as l, s as u, u as d, y as f } from "./web-eTrTSiU0.js";
import { t as p } from "./cn-BcNrc0lC.js";
import { t as m } from "./button-DAVRUlz5.js";
import { Input as h } from "./inputField-Bx2M-hHy.js";
import { Modal as g } from "./modal-NX5xqDui.js";
// src/components/_common/diffViewer/index.tsx
var _ = /* @__PURE__ */ f("<div class=\"flex items-center justify-between\"><span class=text-text-secondary>Next / Previous file</span><span class=\"font-mono text-text-primary\">j / k"), v = /* @__PURE__ */ f("<div class=\"flex items-center justify-between\"><span class=text-text-secondary>Mark active file viewed</span><span class=\"font-mono text-text-primary\">v"), y = /* @__PURE__ */ f("<div class=\"flex items-center justify-between\"><span class=text-text-secondary>Toggle Split / Unified</span><span class=\"font-mono text-text-primary\">s"), b = /* @__PURE__ */ f("<div class=\"flex items-center justify-between\"><span class=text-text-secondary>Toggle this help</span><span class=\"font-mono text-text-primary\">?"), ee = /* @__PURE__ */ f("<div><div class=\"flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-bg-surface-2/50 px-4 py-2.5\"><div class=\"flex flex-wrap items-center gap-2.5\"><span class=\"text-sm font-semibold text-text-primary\"></span><span class=\"font-mono text-[11px] text-emerald-700 dark:text-emerald-400\">+</span><span class=\"font-mono text-[11px] text-rose-600 dark:text-rose-400\">-</span></div><div class=\"flex flex-wrap items-center gap-2\"><div class=\"inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-bg-surface px-2.5 py-1 text-[11px] text-text-secondary\"><svg width=14 height=14 viewBox=\"0 0 20 20\"class=-rotate-90 aria-hidden=true><circle cx=10 cy=10 r=7 fill=none stroke=var(--color-border-subtle) stroke-width=2.5></circle><circle cx=10 cy=10 r=7 fill=none stroke=\"var(--color-success-500, #10b981)\"stroke-width=2.5 stroke-dasharray=43.98 stroke-linecap=round></circle></svg><span class=\"font-mono tabular-nums\">/<!> viewed</span></div><div class=\"inline-flex rounded-lg border border-border bg-bg-surface p-0.5\"><!><!></div><!><!><!></div></div><div class=\"grid min-h-[420px] grid-cols-1 lg:grid-cols-[240px_1fr]\"><aside class=\"flex flex-col border-b border-border-subtle bg-bg-surface-2/30 p-3 lg:border-r lg:border-b-0\"><div class=mb-2.5></div><div class=\"flex flex-col gap-1 overflow-y-auto\"></div></aside><div class=\"flex min-w-0 flex-col gap-3 overflow-y-auto p-3.5\">"), te = /* @__PURE__ */ f("<span class=\"rounded-md border border-border-subtle bg-bg-surface px-2 py-0.5 font-mono text-[11px] text-text-secondary\"> ← <!>"), ne = /* @__PURE__ */ f("<button type=button><div class=\"flex min-w-0 items-center gap-1.5\"><span></span><span></span></div><span class=\"shrink-0 font-mono text-[10px]\"><span class=\"text-emerald-700 dark:text-emerald-400\">+</span> <span class=\"text-rose-600 dark:text-rose-400\">-"), re = /* @__PURE__ */ f("<div><div class=\"flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-bg-surface-2/60 px-3 py-2\"><div class=\"flex min-w-0 items-center gap-2\"><span class=\"truncate font-mono text-xs font-medium text-text-primary\"></span><!></div><div class=\"flex items-center gap-2\"><span class=\"font-mono text-[10px]\"><span class=\"text-emerald-700 dark:text-emerald-400\">+</span> <span class=\"text-rose-600 dark:text-rose-400\">-"), ie = /* @__PURE__ */ f("<span class=\"rounded bg-bg-surface px-1.5 py-0.5 font-mono text-[9px] text-text-tertiary\">generated"), x = /* @__PURE__ */ f("<div class=\"overflow-x-auto font-mono text-[11px] leading-relaxed\">"), S = /* @__PURE__ */ f("<div class=\"flex items-center justify-between bg-bg-surface-2/20 px-3 py-2.5 text-xs text-text-secondary\"><span>"), ae = /* @__PURE__ */ f("<div><div class=\"border-y border-border-subtle/60 bg-info-subtle-bg/40 px-3 py-1 text-[10px] text-info-subtle-text\">"), oe = /* @__PURE__ */ f("<div class=\"divide-y divide-border-subtle/40\">"), se = /* @__PURE__ */ f("<div><span class=\"w-9 shrink-0 select-none px-1.5 py-0.5 text-right text-[10px] text-text-tertiary\"></span><span class=\"w-9 shrink-0 select-none border-r border-border-subtle/50 px-1.5 py-0.5 text-right text-[10px] text-text-tertiary\"></span><span class=\"w-5 shrink-0 select-none text-center text-text-tertiary\"></span><span class=\"whitespace-pre pr-3 py-0.5\">"), ce = /* @__PURE__ */ f("<div class=\"grid grid-cols-2 divide-x divide-border-subtle/60\"><div><span class=\"w-8 shrink-0 select-none px-1.5 py-0.5 text-right text-[10px] text-text-tertiary\"></span><span class=\"min-w-0 flex-1 whitespace-pre-wrap break-words px-2 py-0.5\"></span></div><div><span class=\"w-8 shrink-0 select-none px-1.5 py-0.5 text-right text-[10px] text-text-tertiary\"></span><span class=\"min-w-0 flex-1 whitespace-pre-wrap break-words px-2 py-0.5\">");
function C(u) {
	let [f, C] = r(() => u.initialLayout ?? "unified"), [w, le] = r(""), [T, E] = r(() => u.files[0]?.id ?? ""), [D, O] = r({}), [k, A] = r(() => {
		let e = {};
		for (let t of u.files) t.isLargeOrGenerated && (e[t.id] = !0);
		return e;
	}), [ue, j] = r(!1), M = e(() => {
		let e = w().trim().toLowerCase();
		return e ? u.files.filter((t) => t.path.toLowerCase().includes(e)) : u.files;
	}), N = e(() => {
		let e = 0, t = 0, n = 0;
		for (let r of u.files) e += r.additions, t += r.deletions, D()[r.id] && n++;
		return {
			add: e,
			del: t,
			viewed: n,
			total: u.files.length
		};
	}), de = () => N().total > 0 ? N().viewed / N().total : 0, P = (e) => {
		O((t) => ({
			...t,
			[e]: !t[e]
		}));
	}, F = (e) => {
		A((t) => ({
			...t,
			[e]: !t[e]
		}));
	}, I = (e) => {
		let t = {};
		for (let n of u.files) t[n.id] = e;
		A(t);
	};
	t(() => {
		if (typeof window > "u") return;
		let e = (e) => {
			let t = e.target;
			if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
			let n = M();
			if (n.length === 0) return;
			let r = Math.max(0, n.findIndex((e) => e.id === T()));
			if (e.key === "j") {
				let e = n[Math.min(n.length - 1, r + 1)];
				e && E(e.id);
			} else if (e.key === "k") {
				let e = n[Math.max(0, r - 1)];
				e && E(e.id);
			} else if (e.key === "v") {
				let e = n[r];
				e && P(e.id);
			} else e.key === "s" ? C((e) => e === "unified" ? "split" : "unified") : e.key === "?" && j((e) => !e);
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	});
	let L = (e) => {
		let t = [], n = 0;
		for (; n < e.length;) {
			let r = e[n];
			if (r.type === "context") t.push({
				left: r,
				right: r
			}), n++;
			else if (r.type === "del") {
				let i = e[n + 1];
				i && i.type === "add" ? (t.push({
					left: r,
					right: i
				}), n += 2) : (t.push({ left: r }), n++);
			} else t.push({ right: r }), n++;
		}
		return t;
	};
	var R = ee(), z = R.firstChild, B = z.firstChild, V = B.firstChild, H = V.nextSibling, fe = H.nextSibling, U = B.nextSibling, W = U.firstChild, G = W.firstChild, pe = G.firstChild.nextSibling, K = G.nextSibling, q = K.firstChild, me = q.nextSibling, J = W.nextSibling, Y = J.firstChild, he = Y.nextSibling, X = J.nextSibling, Z = X.nextSibling, ge = Z.nextSibling, Q = z.nextSibling.firstChild, $ = Q.firstChild, _e = $.nextSibling, ve = Q.nextSibling;
	return s(V, () => u.title ?? "Diff Viewer"), s(B, (() => {
		var e = d(() => !!(u.baseRef && u.headRef));
		return () => e() ? (() => {
			var e = te(), t = e.firstChild, n = t.nextSibling;
			return s(e, () => u.baseRef, t), s(e, () => u.headRef, n), e;
		})() : void 0;
	})(), H), s(H, () => N().add, null), s(fe, () => N().del, null), s(K, () => N().viewed, q), s(K, () => N().total, me), s(J, n(m, {
		get variant() {
			return f() === "unified" ? "primary" : "ghost";
		},
		size: "sm",
		onClick: () => C("unified"),
		class: "px-2 py-0.5 text-[11px]",
		children: "Unified"
	}), Y), s(J, n(m, {
		get variant() {
			return f() === "split" ? "primary" : "ghost";
		},
		size: "sm",
		onClick: () => C("split"),
		class: "px-2 py-0.5 text-[11px]",
		children: "Split"
	}), he), s(U, n(m, {
		variant: "ghost",
		size: "sm",
		onClick: () => I(!1),
		class: "px-2 py-1 text-[11px]",
		children: "Expand all"
	}), X), s(U, n(m, {
		variant: "ghost",
		size: "sm",
		onClick: () => I(!0),
		class: "px-2 py-1 text-[11px]",
		children: "Collapse"
	}), Z), s(U, n(m, {
		variant: "default",
		size: "sm",
		onClick: () => j(!0),
		title: "Keyboard shortcuts (?)",
		class: "px-2 py-1 font-mono text-[11px]",
		children: "?"
	}), ge), s($, n(h.Field, {
		get value() {
			return w();
		},
		onInput: (e) => le(e.currentTarget.value),
		placeholder: "Filter files...",
		"aria-label": "Filter changed files"
	})), s(_e, n(i, {
		get each() {
			return M();
		},
		children: (e) => {
			let t = () => T() === e.id, n = () => !!D()[e.id];
			var r = ne(), i = r.firstChild, c = i.firstChild, u = c.nextSibling, d = i.nextSibling.firstChild, f = d.nextSibling.nextSibling;
			return r._$$click = () => E(e.id), s(u, () => e.path.split("/").pop()), s(d, () => e.additions, null), s(f, () => e.deletions, null), a(() => ({
				e: o(p("flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors cursor-pointer", t() ? "bg-primary-subtle-bg text-primary-600 dark:text-primary-300" : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary")),
				t: o(p("h-1.5 w-1.5 shrink-0 rounded-full", n() ? "bg-emerald-500" : "bg-text-tertiary/60")),
				a: o(p("truncate font-mono text-[11px]", n() && "line-through opacity-70"))
			}), ({ e, t, a: n }, i) => {
				l(r, e, i?.e), l(c, t, i?.t), l(u, n, i?.a);
			}), r;
		}
	})), s(ve, n(i, {
		get each() {
			return M();
		},
		children: (e) => {
			let t = () => !!k()[e.id], r = () => !!D()[e.id], c = () => T() === e.id;
			var u = re(), h = u.firstChild.firstChild, g = h.firstChild, _ = g.nextSibling, v = h.nextSibling, y = v.firstChild.firstChild, b = y.nextSibling.nextSibling;
			return u._$$click = () => E(e.id), s(h, n(m, {
				variant: "ghost",
				size: "sm",
				onClick: (t) => {
					t.stopPropagation(), F(e.id);
				},
				class: "px-1.5 py-0.5 font-mono text-[10px]",
				get children() {
					return t() ? "▸" : "▾";
				}
			}), g), s(g, () => e.path), s(h, (() => {
				var t = d(() => !!e.isLargeOrGenerated);
				return () => t() ? ie() : void 0;
			})(), _), s(y, () => e.additions, null), s(b, () => e.deletions, null), s(v, n(m, {
				get variant() {
					return r() ? "success" : "default";
				},
				size: "sm",
				onClick: (t) => {
					t.stopPropagation(), P(e.id);
				},
				class: "px-2 py-0.5 text-[11px]",
				get children() {
					return r() ? "✓ Viewed" : "Mark viewed";
				}
			}), null), s(u, (() => {
				var r = d(() => !t());
				return () => r() ? (() => {
					var t = x();
					return s(t, n(i, {
						get each() {
							return e.hunks;
						},
						children: (e) => (() => {
							var t = ae(), r = t.firstChild;
							return s(r, () => e.header), s(t, (() => {
								var t = d(() => f() === "unified");
								return () => t() ? n(i, {
									get each() {
										return e.lines;
									},
									children: (e) => (() => {
										var t = se(), n = t.firstChild, r = n.nextSibling, i = r.nextSibling, c = i.nextSibling;
										return s(n, () => e.oldLine ?? ""), s(r, () => e.newLine ?? ""), s(i, (() => {
											var t = d(() => e.type === "add");
											return () => t() ? "+" : e.type === "del" ? "-" : " ";
										})()), s(c, () => e.content), a(() => o(p("flex min-w-max items-stretch", e.type === "add" && "bg-emerald-500/12 text-emerald-900 dark:text-emerald-200", e.type === "del" && "bg-rose-500/12 text-rose-900 dark:text-rose-200")), (e, n) => {
											l(t, e, n);
										}), t;
									})()
								}) : (() => {
									var t = oe();
									return s(t, n(i, {
										get each() {
											return L(e.lines);
										},
										children: (e) => (() => {
											var t = ce(), n = t.firstChild, r = n.firstChild, i = r.nextSibling, c = n.nextSibling, u = c.firstChild, f = u.nextSibling;
											return s(r, () => e.left?.oldLine ?? ""), s(i, (() => {
												var t = d(() => !!e.left);
												return () => t() ? `${e.left.type === "del" ? "-" : " "} ${e.left.content}` : " ";
											})()), s(u, () => e.right?.newLine ?? ""), s(f, (() => {
												var t = d(() => !!e.right);
												return () => t() ? `${e.right.type === "add" ? "+" : " "} ${e.right.content}` : " ";
											})()), a(() => ({
												e: o(p("flex min-w-0 items-stretch", e.left?.type === "del" && "bg-rose-500/12 text-rose-900 dark:text-rose-200")),
												t: o(p("flex min-w-0 items-stretch", e.right?.type === "add" && "bg-emerald-500/12 text-emerald-900 dark:text-emerald-200"))
											}), ({ e, t }, r) => {
												l(n, e, r?.e), l(c, t, r?.t);
											}), t;
										})()
									})), t;
								})();
							})(), null), a(() => o(f() === "unified" ? "min-w-max" : "w-full"), (e, n) => {
								l(t, e, n);
							}), t;
						})()
					})), t;
				})() : (() => {
					var t = S(), r = t.firstChild;
					return s(r, () => e.isLargeOrGenerated ? "Generated / lockfile diff collapsed by default." : "Diff collapsed."), s(t, n(m, {
						variant: "default",
						size: "sm",
						onClick: (t) => {
							t.stopPropagation(), F(e.id);
						},
						class: "px-2.5 py-0.5 text-[11px]",
						children: "Show diff"
					}), null), t;
				})();
			})(), null), a(() => o(p("overflow-hidden rounded-xl border bg-bg-surface transition-colors", c() ? "border-primary-subtle-border" : "border-border-subtle")), (e, t) => {
				l(u, e, t);
			}), u;
		}
	})), s(R, n(g.Root, {
		get open() {
			return ue();
		},
		onOpenChange: j,
		get children() {
			return n(g.Body, {
				class: "max-w-sm rounded-2xl border border-border bg-bg-surface p-5 shadow-xl",
				get children() {
					return [
						n(g.Header, {
							class: "mb-3",
							get children() {
								return [n(g.Title, {
									class: "text-sm font-bold text-text-primary",
									children: "Diff Viewer Shortcuts"
								}), n(g.Subtitle, {
									class: "mt-0.5 text-xs text-text-secondary",
									children: "Navigate and review changed files quickly."
								})];
							}
						}),
						n(g.Content, {
							class: "space-y-2 text-xs",
							get children() {
								return [
									_(),
									v(),
									y(),
									b()
								];
							}
						}),
						n(g.Footer, {
							class: "mt-4 flex justify-end",
							get children() {
								return n(m, {
									variant: "primary",
									size: "sm",
									onClick: () => j(!1),
									children: "Close"
								});
							}
						})
					];
				}
			});
		}
	}), null), a(() => ({
		e: o(p("flex flex-col overflow-hidden rounded-2xl border border-border bg-bg-surface shadow-xs", u.class)),
		t: 43.98 * (1 - de())
	}), ({ e, t }, n) => {
		l(R, e, n?.e), t !== n?.t && c(pe, "stroke-dashoffset", t);
	}), R;
}
u(["click"]);
export { C as DiffViewer };
