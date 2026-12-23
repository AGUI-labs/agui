import { A as e, D as t, I as n, M as r, S as i, b as a, c as o, d as s, f as c, g as l, k as u, l as d, o as f, s as p, u as m, y as h } from "./web-eTrTSiU0.js";
import { t as g } from "./cn-BcNrc0lC.js";
import { s as _ } from "./motion-hyq8DZYY.js";
import { Avatar as v } from "./avatar-DeK891jd.js";
import { t as y } from "./button-DAVRUlz5.js";
import { Dropdown as b, DropdownContent as x, DropdownItem as S, DropdownTrigger as C } from "./dropdown-DubXm0uD.js";
import { t as w } from "./horizontalSlider-C47kKWU5.js";
import { Input as T } from "./inputField-Bx2M-hHy.js";
import { Modal as E } from "./modal-NX5xqDui.js";
// src/components/_common/kanban/index.tsx
var D = /* @__PURE__ */ h("<div class=\"mt-3 flex items-center justify-between gap-2 border-t border-border-subtle/70 pt-2.5\"><span class=\"font-mono text-[11px] text-text-tertiary\"> columns · Drag cards across columns</span><div class=\"flex items-center gap-1.5\"><!><!>"), O = /* @__PURE__ */ h("<div><label class=\"mb-1 block text-xs font-medium text-text-secondary\">Title"), k = /* @__PURE__ */ h("<div class=\"grid grid-cols-2 gap-3\"><div><label class=\"mb-1 block text-xs font-medium text-text-secondary\">Stream</label></div><div><label class=\"mb-1 block text-xs font-medium text-text-secondary\">Column"), A = /* @__PURE__ */ h("<div class=\"grid grid-cols-2 gap-3\"><div><label class=\"mb-1 block text-xs font-medium text-text-secondary\">Effort (days)</label></div><div><label class=\"mb-1 block text-xs font-medium text-text-secondary\">Target Date"), ee = /* @__PURE__ */ h("<div class=\"flex items-center gap-4 pt-1 text-xs text-text-secondary\"><label class=\"inline-flex cursor-pointer items-center gap-1.5\"><input type=checkbox>On path to launch</label><label class=\"inline-flex cursor-pointer items-center gap-1.5\"><input type=checkbox>Blocked"), te = /* @__PURE__ */ h("<div><div class=\"flex flex-col gap-2.5 border-b border-border-subtle/80 pb-3 lg:flex-row lg:items-center lg:justify-between\"><div class=shrink-0><div class=\"flex items-center gap-2\"><h3 class=\"text-base font-bold tracking-tight text-text-primary\">Sprint Board</h3><span class=\"inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-success-subtle-border bg-success-subtle-bg px-2 py-0.5 text-[11px] font-medium text-success-subtle-text\"><span class=\"h-1.5 w-1.5 rounded-full bg-success-500\"></span>On track</span></div><p class=\"mt-0.5 text-xs text-text-secondary\"> tasks open · Ships <span class=\"font-medium text-text-primary\"></span></p></div><div class=\"flex flex-wrap items-center gap-2 lg:flex-nowrap\"><div class=\"w-40 shrink-0 sm:w-44\"></div><!><!><!></div></div><!><!><!><!>"), ne = /* @__PURE__ */ h("<div><div class=\"mb-2.5 flex items-center justify-between gap-2 px-1\"><div class=\"flex min-w-0 items-center gap-1.5\"><span class=\"h-2 w-2 shrink-0 rounded-full\"></span><span class=\"truncate whitespace-nowrap text-xs font-semibold text-text-primary\"></span><span></span></div></div><div class=\"flex flex-1 flex-col gap-2\"><!><!></div><!>"), re = /* @__PURE__ */ h("<div class=\"mb-2 rounded-lg border border-primary-subtle-border bg-bg-surface px-2.5 py-1.5 text-[11px] shadow-md\"><div class=\"flex items-center gap-1.5 font-medium text-text-primary\"><span class=\"h-1.5 w-1.5 rounded-full\"></span></div><div class=\"mt-0.5 flex items-center gap-1.5 text-text-secondary\"><span>Ships <!> →</span><span class=\"font-semibold text-text-primary\"></span><span>"), ie = /* @__PURE__ */ h("<div draggable=true><div class=\"flex items-center justify-between gap-1 text-[10px] text-text-tertiary\"><div class=\"flex min-w-0 items-center gap-1\"><span class=\"h-1.5 w-1.5 shrink-0 rounded-full\"></span><span class=\"shrink-0 font-mono\"></span><span class=shrink-0>·</span><span class=\"truncate text-text-secondary\"></span></div></div><div class=\"mt-1 text-[12px] font-medium leading-snug text-text-primary transition-colors duration-150 group-hover:text-primary-500\"></div><div class=\"mt-2.5 flex items-center justify-between gap-1.5\"><div class=\"flex items-center gap-0.5\"></div><span>/<!>d</span></div><div class=\"mt-2 flex items-center justify-between gap-1.5\"><div class=\"flex items-center gap-1\"><!><!></div><span>"), ae = /* @__PURE__ */ h("<span class=\"shrink-0 rounded bg-warning-subtle-bg px-1 py-0.5 text-[9px] font-medium text-warning-subtle-text\">Blocked"), oe = /* @__PURE__ */ h("<span class=\"h-1.5 w-1.5 rounded-[2px] transition-colors duration-200\">"), se = /* @__PURE__ */ h("<span class=\"inline-flex shrink-0 items-center whitespace-nowrap rounded border border-border-subtle bg-bg-surface-2/80 px-1 py-0.5 font-mono text-[9px] text-text-secondary\">#"), ce = /* @__PURE__ */ h("<div class=\"flex h-16 items-center justify-center rounded-xl border border-dashed border-primary-500/60 bg-primary-subtle-bg/20 text-[11px] font-medium text-primary-500\">Release to move here"), le = /* @__PURE__ */ h("<div class=\"sticky bottom-3 z-20 mx-auto flex w-fit items-center gap-3 rounded-full border border-border bg-bg-surface/95 px-3.5 py-1.5 text-xs shadow-lg backdrop-blur-sm\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-success-subtle-bg text-[10px] font-bold text-success-subtle-text\">✓</span><span class=text-text-primary><strong class=font-semibold></strong> → </span><span class=text-text-tertiary>ships </span><span class=\"h-3.5 w-px bg-border-subtle\">"), ue = /* @__PURE__ */ h("<div class=\"flex flex-col gap-3\"><div><label class=\"mb-1 block text-xs font-medium text-text-secondary\">Move to column</label><div class=\"flex flex-wrap gap-1.5\"></div></div><div class=\"flex items-center justify-between rounded-lg border border-border-subtle bg-bg-surface-2/60 p-3\"><div class=text-xs><div class=\"font-medium text-text-primary\">Logged Effort</div><div class=text-text-secondary> / <!> days</div></div><div class=\"flex items-center gap-1.5\"><!><!>");
function j(e) {
	let t = e.match(/\d+/);
	return t ? Number(t[0]) : 3;
}
function de(e, t, n) {
	let r = t - e, i = r > 0 ? -r : r < 0 ? Math.abs(r) : 0, a = j(n);
	return {
		nextDate: `${Math.max(1, Math.min(28, a + i))} ${n.replace(/\d+/g, "").trim() || "Dec"}`,
		deltaDays: i
	};
}
var M = (e) => t(y, n({
	variant: "default",
	size: "sm"
}, e));
function fe(n) {
	let [p, h] = r(() => n.cards), [j, fe] = r(""), [N, pe] = r("all"), [P, F] = r("status"), [me, he] = r({}), [I, L] = r(null), [R, z] = r(null), [B, V] = r(null), [ge, H] = r(!1), [U, W] = r(""), [G, _e] = r("iOS"), [K, ve] = r(() => n.columns[0]?.id ?? "backlog"), [ye, be] = r("3"), [xe, Se] = r("5 Dec"), [q, Ce] = r(!0), [we, Te] = r(!1), [J, Y] = r(null);
	u(() => n.cards, (e) => {
		h(e);
	});
	let Ee = e(() => {
		let e = /* @__PURE__ */ new Set();
		for (let t of p()) e.add(t.stream);
		return Array.from(e);
	}), De = e(() => {
		let e = j().trim().toLowerCase(), t = N();
		return p().filter((n) => t !== "all" && n.stream !== t ? !1 : !e || n.title.toLowerCase().includes(e) || n.key.toLowerCase().includes(e) || n.stream.toLowerCase().includes(e) || n.assignee.name.toLowerCase().includes(e));
	}), X = e(() => {
		if (P() === "status") return n.columns;
		let e = [
			"#3b82f6",
			"#10b981",
			"#8b5cf6",
			"#f59e0b",
			"#ec4899"
		];
		return Ee().map((t, n) => ({
			id: `stream:${t}`,
			title: t,
			color: e[n % e.length]
		}));
	}), Oe = (e) => {
		if (P() === "stream" && e.startsWith("stream:")) {
			let t = e.slice(7);
			return De().filter((e) => e.stream === t);
		}
		return De().filter((t) => t.columnId === e);
	}, ke = () => n.initialVisiblePerColumn ?? 3, Ae = (e, t) => {
		let r = p().find((t) => t.id === e);
		if (!r) return;
		if (P() === "stream" && t.startsWith("stream:")) {
			let n = t.slice(7);
			if (r.stream === n) return;
			h((t) => t.map((t) => t.id === e ? {
				...t,
				stream: n
			} : t));
			return;
		}
		if (r.columnId === t) return;
		let i = n.columns.findIndex((e) => e.id === r.columnId), a = n.columns.findIndex((e) => e.id === t), o = n.columns[a], s = de(i, a, r.targetDate), c = r.columnId;
		h((n) => n.map((n) => n.id === e ? {
			...n,
			columnId: t,
			targetDate: o?.doneMetricLabel ? "done" : s.nextDate
		} : n)), n.onCardMove?.(e, t, c), V({
			cardId: r.id,
			cardTitle: r.title,
			fromColumnId: c,
			toColumnId: t,
			toColumnTitle: o?.title ?? t,
			shipLabel: o?.doneMetricLabel ? "done" : s.nextDate
		});
	}, je = () => {
		let e = B();
		e && (h((t) => t.map((t) => t.id === e.cardId ? {
			...t,
			columnId: e.fromColumnId
		} : t)), n.onCardMove?.(e.cardId, e.fromColumnId, e.toColumnId), V(null));
	}, Me = () => {
		let e = U().trim();
		if (!e) return;
		let t = Math.max(1, Number(ye()) || 3), r = {
			id: `k_${Date.now()}`,
			key: `PLT-${240 + p().length}`,
			title: e,
			columnId: K(),
			stream: G().trim() || "iOS",
			completedDays: 0,
			totalDays: t,
			targetDate: xe().trim() || "5 Dec",
			assignee: {
				name: "Maya Chen",
				initials: "MC",
				color: "#3b82f6"
			},
			onPathToLaunch: q(),
			blocked: we(),
			hasSpec: !0
		};
		h((e) => [r, ...e]), n.onCardCreate?.(r), W(""), Te(!1), H(!1);
	}, Ne = e(() => {
		let e = I();
		return e ? p().find((t) => t.id === e) ?? null : null;
	}), Pe = e(() => {
		let e = n.columns[n.columns.length - 1];
		return p().filter((t) => t.columnId !== e?.id).length;
	});
	var Z = te(), Fe = Z.firstChild, Ie = Fe.firstChild, Le = Ie.firstChild.nextSibling, Re = Le.firstChild, ze = Re.nextSibling, Q = Ie.nextSibling, Be = Q.firstChild, Ve = Be.nextSibling, He = Ve.nextSibling, Ue = He.nextSibling, We = Fe.nextSibling, Ge = We.nextSibling, Ke = Ge.nextSibling, qe = Ke.nextSibling, $ = _();
	return (typeof $ == "function" || Array.isArray($)) && c(() => $, Z), d(Le, Pe, Re), d(ze, () => n.shipDateLabel ?? "Thu 3 Dec"), d(Be, t(T.Field, {
		get value() {
			return j();
		},
		onInput: (e) => fe(e.currentTarget.value),
		placeholder: "Search key, title...",
		"aria-label": "Search kanban tasks"
	})), d(Q, t(b, { get children() {
		return [t(C, {
			as: M,
			class: "shrink-0 whitespace-nowrap",
			get children() {
				return ["Group: ", m(() => P() === "status" ? "Status" : "Stream")];
			}
		}), t(x, { get children() {
			return [t(S, {
				onClick: () => F("status"),
				children: "Group by Status"
			}), t(S, {
				onClick: () => F("stream"),
				children: "Group by Stream"
			})];
		} })];
	} }), Ve), d(Q, t(b, { get children() {
		return [t(C, {
			as: M,
			class: "shrink-0 whitespace-nowrap",
			get children() {
				return m(() => N() === "all")() ? "All streams" : N();
			}
		}), t(x, { get children() {
			return [t(S, {
				onClick: () => pe("all"),
				children: "All streams"
			}), t(i, {
				get each() {
					return Ee();
				},
				children: (e) => t(S, {
					onClick: () => pe(e),
					children: e
				})
			})];
		} })];
	} }), He), d(Q, t(y, {
		variant: "primary",
		size: "sm",
		class: "shrink-0 whitespace-nowrap",
		onClick: () => H(!0),
		children: "+ New task"
	}), Ue), d(Z, t(w.Root, {
		variant: "scroll",
		layout: "overlay",
		gap: 12,
		scrollStep: 256,
		hideScrollbar: !0,
		showNavigation: "never",
		get itemCount() {
			return X().length;
		},
		get children() {
			return [t(w.Viewport, { get children() {
				return t(w.Track, {
					class: "items-stretch",
					get children() {
						return t(i, {
							get each() {
								return X();
							},
							children: (r) => {
								let a = () => Oe(r.id), c = () => !!me()[r.id], u = () => ke(), p = () => c() ? a() : a().slice(0, u()), h = () => Math.max(0, a().length - u()), _ = () => R() === r.id && I() !== null, b = e(() => {
									let e = Ne();
									if (!e || !_() || P() !== "status") return null;
									let t = n.columns.findIndex((t) => t.id === e.columnId), i = n.columns.findIndex((e) => e.id === r.id);
									return t === -1 || i === -1 || t === i ? null : de(t, i, e.targetDate);
								});
								var x = ne(), S = x.firstChild, C = S.firstChild.firstChild, w = C.nextSibling, T = w.nextSibling, E = S.nextSibling, D = E.firstChild, O = D.nextSibling, k = E.nextSibling;
								return x.addEventListener("drop", (e) => {
									e.preventDefault();
									let t = I() ?? e.dataTransfer?.getData("text/plain");
									t && Ae(t, r.id), L(null), z(null);
								}), x.addEventListener("dragleave", (e) => {
									let t = e.relatedTarget;
									t && e.currentTarget.contains(t) || R() === r.id && z(null);
								}), x.addEventListener("dragover", (e) => {
									e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = "move"), R() !== r.id && z(r.id);
								}), d(w, () => r.title), d(T, () => a().length), d(x, (() => {
									var e = m(() => !!b());
									return () => e() ? (() => {
										var e = re(), t = e.firstChild, n = t.firstChild, i = t.nextSibling.firstChild, a = i.firstChild.nextSibling, c = i.nextSibling, u = c.nextSibling;
										return d(t, () => r.title, null), d(i, () => Ne()?.targetDate, a), d(c, () => b().nextDate), d(u, (() => {
											var e = m(() => b().deltaDays > 0);
											return () => e() ? `+${b().deltaDays}d` : `${b().deltaDays}d`;
										})()), o(() => ({
											e: r.color,
											t: s(g("rounded px-1 py-0.2 font-mono text-[10px] font-semibold", b().deltaDays < 0 ? "bg-success-subtle-bg text-success-subtle-text" : "bg-warning-subtle-bg text-warning-subtle-text"))
										}), ({ e, t }, r) => {
											e !== r?.e && l(n, "background-color", e), f(u, t, r?.t);
										}), e;
									})() : void 0;
								})(), E), d(E, t(i, {
									get each() {
										return p();
									},
									children: (e) => {
										let n = () => e.completedDays > e.totalDays, a = () => Math.min(10, Math.max(e.totalDays, e.completedDays, 1)), c = () => Math.min(a(), e.completedDays), u = () => I() === e.id;
										var p = ie(), h = p.firstChild, _ = h.firstChild.firstChild, y = _.nextSibling, b = y.nextSibling.nextSibling, x = h.nextSibling, S = x.nextSibling, C = S.firstChild, w = C.nextSibling, T = w.firstChild, E = T.nextSibling, D = S.nextSibling.firstChild, O = D.firstChild, k = O.nextSibling, A = D.nextSibling;
										return p._$$click = () => Y(e), p.addEventListener("dragend", () => {
											L(null), z(null);
										}), p.addEventListener("dragstart", (t) => {
											t.dataTransfer?.setData("text/plain", e.id), t.dataTransfer && (t.dataTransfer.effectAllowed = "move"), requestAnimationFrame(() => {
												L(e.id);
											});
										}), d(y, () => e.key), d(b, () => e.stream), d(h, (() => {
											var t = m(() => !!e.blocked);
											return () => t() ? ae() : void 0;
										})(), null), d(x, () => e.title), d(C, t(i, {
											get each() {
												return Array.from({ length: a() });
											},
											children: (t, i) => {
												let a = () => i() < c(), s = () => n() && i() >= e.totalDays;
												var u = oe();
												return o(() => a() ? s() ? "#ef4444" : r.color : "var(--color-border-subtle, #e2e8f0)", (e) => {
													l(u, "background-color", e);
												}), u;
											}
										})), d(w, () => e.completedDays, T), d(w, () => e.totalDays, E), d(D, t(v.Root, {
											shape: "circle",
											get children() {
												return t(v.Container, {
													class: "h-4.5 w-4.5 border border-border-subtle",
													get children() {
														return t(v.Fallback, {
															class: "text-[8px]",
															get text() {
																return e.assignee.name;
															}
														});
													}
												});
											}
										}), O), d(D, (() => {
											var t = m(() => !!e.prNumber);
											return () => t() ? (() => {
												var t = se();
												return d(t, () => e.prNumber, null), t;
											})() : void 0;
										})(), k), d(A, () => e.targetDate), o(() => ({
											e: s(g("group cursor-grab rounded-xl border bg-bg-surface p-3 shadow-2xs will-change-transform transition-[transform,box-shadow,border-color,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-sm active:cursor-grabbing", I() !== null && "pointer-events-none", u() ? "border-primary-500 opacity-50 shadow-md" : "border-border-subtle/80")),
											t: r.color,
											a: s(g("shrink-0 whitespace-nowrap font-mono text-[10px]", n() ? "font-semibold text-danger-500" : "text-text-tertiary")),
											o: s(g("shrink-0 whitespace-nowrap font-mono text-[10px]", e.targetDate === "done" ? "font-medium text-success-500" : "text-text-tertiary"))
										}), ({ e, t, a: n, o: r }, i) => {
											f(p, e, i?.e), t !== i?.t && l(_, "background-color", t), f(w, n, i?.a), f(A, r, i?.o);
										}), p;
									}
								}), D), d(E, (() => {
									var e = m(() => !!_());
									return () => e() ? ce() : void 0;
								})(), O), d(x, (() => {
									var e = m(() => h() > 0);
									return () => e() ? t(y, {
										variant: "ghost",
										size: "sm",
										onClick: () => he((e) => ({
											...e,
											[r.id]: !c()
										})),
										class: "mt-2 w-full justify-center text-[11px] text-text-secondary",
										get children() {
											return m(() => !!c())() ? "Show less ⌃" : `${h()} more ⌄`;
										}
									}) : void 0;
								})(), k), o(() => ({
									e: s(g("flex min-h-[340px] w-[244px] shrink-0 flex-col rounded-xl border p-2.5 transition-[background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]", _() ? "border-primary-500 bg-primary-subtle-bg/35 shadow-sm" : "border-border-subtle/70 bg-bg-surface-2/35")),
									t: r.color,
									a: s(g("shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors duration-200", _() ? "bg-primary-500 text-white" : "bg-bg-surface text-text-secondary border border-border-subtle"))
								}), ({ e, t, a: n }, r) => {
									f(x, e, r?.e), t !== r?.t && l(C, "background-color", t), f(T, n, r?.a);
								}), x;
							}
						});
					}
				});
			} }), (() => {
				var e = D(), n = e.firstChild, r = n.firstChild, i = n.nextSibling, a = i.firstChild, o = a.nextSibling;
				return d(n, () => X().length, r), d(i, t(w.Previous, {
					ariaLabel: "Scroll columns left",
					class: "inline-flex h-8 w-8 items-center justify-center rounded-md bg-zinc-950 text-white shadow-xs transition-colors hover:bg-zinc-800 disabled:opacity-35 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 cursor-pointer"
				}), a), d(i, t(w.Next, {
					ariaLabel: "Scroll columns right",
					class: "inline-flex h-8 w-8 items-center justify-center rounded-md bg-zinc-950 text-white shadow-xs transition-colors hover:bg-zinc-800 disabled:opacity-35 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 cursor-pointer"
				}), o), e;
			})()];
		}
	}), We), d(Z, (() => {
		var e = m(() => !!B());
		return () => e() ? (() => {
			var e = le(), n = e.firstChild.nextSibling, r = n.firstChild, i = n.nextSibling;
			return d(r, () => B().cardTitle), d(n, () => B().toColumnTitle, null), d(i, () => B().shipLabel, null), d(e, t(y, {
				variant: "ghost",
				size: "sm",
				onClick: je,
				class: "px-2 py-0.5 text-xs font-semibold text-primary-500",
				children: "Undo"
			}), null), e;
		})() : void 0;
	})(), Ge), d(Z, t(E.Root, {
		get open() {
			return ge();
		},
		onOpenChange: H,
		get children() {
			return t(E.Body, {
				class: "max-w-md rounded-2xl border border-border bg-bg-surface p-5 shadow-xl",
				get children() {
					return [
						t(E.Header, {
							class: "mb-3",
							get children() {
								return [t(E.Title, {
									class: "text-base font-bold text-text-primary",
									children: "Create Kanban Task"
								}), t(E.Subtitle, {
									class: "mt-0.5 text-xs text-text-secondary",
									children: "Add a new work item to the sprint board."
								})];
							}
						}),
						t(E.Content, {
							class: "flex flex-col gap-3",
							get children() {
								return [
									(() => {
										var e = O();
										return d(e, t(T.Field, {
											get value() {
												return U();
											},
											onInput: (e) => W(e.currentTarget.value),
											placeholder: "e.g. Offline sync conflict resolver"
										}), null), e;
									})(),
									(() => {
										var e = k(), r = e.firstChild, a = r.nextSibling;
										return d(r, t(T.Field, {
											get value() {
												return G();
											},
											onInput: (e) => _e(e.currentTarget.value),
											placeholder: "iOS, Backend, QA..."
										}), null), d(a, t(b, { get children() {
											return [t(C, {
												as: M,
												class: "w-full justify-between",
												get children() {
													return n.columns.find((e) => e.id === K())?.title ?? K();
												}
											}), t(x, { get children() {
												return t(i, {
													get each() {
														return n.columns;
													},
													children: (e) => t(S, {
														onClick: () => ve(e.id),
														get children() {
															return e.title;
														}
													})
												});
											} })];
										} }), null), e;
									})(),
									(() => {
										var e = A(), n = e.firstChild, r = n.nextSibling;
										return d(n, t(T.Field, {
											type: "number",
											get value() {
												return ye();
											},
											onInput: (e) => be(e.currentTarget.value)
										}), null), d(r, t(T.Field, {
											get value() {
												return xe();
											},
											onInput: (e) => Se(e.currentTarget.value),
											placeholder: "5 Dec"
										}), null), e;
									})(),
									(() => {
										var e = ee(), t = e.firstChild, n = t.firstChild, r = t.nextSibling.firstChild;
										return n.addEventListener("change", (e) => Ce(e.currentTarget.checked)), r.addEventListener("change", (e) => Te(e.currentTarget.checked)), o(() => ({
											e: q(),
											t: we(),
											a: a()
										}), ({ e, t, a: i }, a) => {
											e === a?.e && i || (n.checked = e), t === a?.t && i || (r.checked = t);
										}), e;
									})()
								];
							}
						}),
						t(E.Footer, {
							class: "mt-4 flex justify-end gap-2",
							get children() {
								return [t(y, {
									variant: "ghost",
									size: "sm",
									onClick: () => H(!1),
									children: "Cancel"
								}), t(y, {
									variant: "primary",
									size: "sm",
									onClick: Me,
									children: "Create task"
								})];
							}
						})
					];
				}
			});
		}
	}), Ke), d(Z, t(E.Root, {
		get open() {
			return J() !== null;
		},
		onOpenChange: (e) => {
			e || Y(null);
		},
		get children() {
			return t(E.Body, {
				class: "max-w-md rounded-2xl border border-border bg-bg-surface p-5 shadow-xl",
				get children() {
					return [
						t(E.Header, {
							class: "mb-3",
							get children() {
								return [t(E.Title, {
									class: "text-base font-bold text-text-primary",
									get children() {
										return m(() => !!J())() ? `${J().key} · ${J().title}` : "Task";
									}
								}), t(E.Subtitle, {
									class: "mt-0.5 text-xs text-text-secondary",
									get children() {
										return m(() => !!J())() ? `${J().stream} · Assigned to ${J().assignee.name}` : "";
									}
								})];
							}
						}),
						t(E.Content, { get children() {
							return m(() => m(() => !!J())() ? (() => {
								var e = ue(), r = e.firstChild, a = r.firstChild.nextSibling, o = r.nextSibling.firstChild, s = o.firstChild.nextSibling, c = s.firstChild, l = c.nextSibling, u = o.nextSibling, f = u.firstChild, p = f.nextSibling;
								return d(a, t(i, {
									get each() {
										return n.columns;
									},
									children: (e) => t(y, {
										get variant() {
											return J().columnId === e.id ? "primary" : "default";
										},
										size: "sm",
										onClick: () => {
											Ae(J().id, e.id), Y((t) => t ? {
												...t,
												columnId: e.id
											} : null);
										},
										get children() {
											return e.title;
										}
									})
								})), d(s, () => J().completedDays, c), d(s, () => J().totalDays, l), d(u, t(y, {
									variant: "default",
									size: "sm",
									onClick: () => {
										let e = Math.max(0, J().completedDays - 1), t = {
											...J(),
											completedDays: e
										};
										h((e) => e.map((e) => e.id === J().id ? t : e)), Y(t), n.onCardUpdate?.(t);
									},
									children: "-1d"
								}), f), d(u, t(y, {
									variant: "default",
									size: "sm",
									onClick: () => {
										let e = J().completedDays + 1, t = {
											...J(),
											completedDays: e
										};
										h((e) => e.map((e) => e.id === J().id ? t : e)), Y(t), n.onCardUpdate?.(t);
									},
									children: "+1d"
								}), p), e;
							})() : void 0);
						} }),
						t(E.Footer, {
							class: "mt-4 flex w-full items-center justify-between gap-2",
							get children() {
								return [t(y, {
									variant: "danger",
									size: "sm",
									onClick: () => {
										let e = J();
										e && (h((t) => t.filter((t) => t.id !== e.id)), n.onCardDelete?.(e.id), Y(null));
									},
									children: "Delete"
								}), t(y, {
									variant: "primary",
									size: "sm",
									onClick: () => Y(null),
									children: "Done"
								})];
							}
						})
					];
				}
			});
		}
	}), qe), o(() => s(g("relative flex flex-col gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-3.5 shadow-xs", n.class)), (e, t) => {
		f(Z, e, t);
	}), Z;
}
p(["click"]);
export { fe as Kanban };
