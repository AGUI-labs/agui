import { A as e, D as t, S as n, T as r, c as i, d as a, l as o, m as s, o as c, u as l, v as u, y as d } from "./web-eTrTSiU0.js";
import { t as f } from "./cn-BcNrc0lC.js";
// src/components/_common/skeleton/skeleton.tsx
var p = /* @__PURE__ */ d("<div aria-busy=true role=status>"), m = /* @__PURE__ */ d("<div>"), ee = (e) => {
	var t = p();
	return o(t, () => e.children), i(() => ({
		e: a(e.class),
		t: a(e.style),
		a: e["aria-label"] ?? "Loading"
	}), ({ e, t: n, a: r }, i) => {
		c(t, e, i?.e), u(t, n, i?.t), r !== i?.a && s(t, "aria-label", r);
	}), t;
}, h = (e) => {
	var t = m();
	return i(() => ({
		e: a(f("skeleton-shimmer rounded", e.class)),
		t: a(e.style)
	}), ({ e, t: n }, r) => {
		c(t, e, r?.e), u(t, n, r?.t);
	}), t;
}, g = (e) => {
	let t = () => e.size ?? "h-10 w-10";
	var n = m();
	return i(() => ({
		e: a(f("skeleton-shimmer shrink-0 rounded-full", t(), e.class)),
		t: a(e.style)
	}), ({ e, t }, r) => {
		c(n, e, r?.e), u(n, t, r?.t);
	}), n;
}, te = {
	full: "w-full",
	"3/4": "w-3/4",
	"2/3": "w-2/3",
	"1/2": "w-1/2",
	"1/3": "w-1/3",
	"1/4": "w-1/4"
}, _ = {
	Root: ee,
	Box: h,
	Circle: g,
	Text: (e) => {
		let r = () => e.lines ?? 1, s = () => te[e.width ?? "full"];
		var l = m();
		return o(l, t(n, {
			get each() {
				return Array.from({ length: r() });
			},
			children: (t, n) => (() => {
				var t = m();
				return i(() => a(f("skeleton-shimmer h-3 rounded", n() === r() - 1 && r() > 1 ? "w-2/3" : s(), e.lineClass)), (e, n) => {
					c(t, e, n);
				}), t;
			})()
		})), i(() => ({
			e: a(f("flex flex-col gap-2", e.class)),
			t: a(e.style)
		}), ({ e, t }, n) => {
			c(l, e, n?.e), u(l, t, n?.t);
		}), l;
	},
	Pill: (e) => {
		var t = m();
		return i(() => ({
			e: a(f("skeleton-shimmer h-6 rounded-full", e.width ?? "w-20", e.class)),
			t: a(e.style)
		}), ({ e, t: n }, r) => {
			c(t, e, r?.e), u(t, n, r?.t);
		}), t;
	}
}, ne = /* @__PURE__ */ d("<div class=\"flex items-center gap-3 rounded-lg border border-border bg-bg-surface px-4 py-3\"><div class=\"min-w-0 flex-1 space-y-2\"><!><!>"), re = /* @__PURE__ */ d("<div class=\"flex flex-col gap-3 rounded-lg border border-border bg-bg-surface px-4 py-4\"><div class=\"flex items-center justify-between\"><!><!></div><div class=\"flex flex-col gap-2\">"), v = /* @__PURE__ */ d("<div class=\"flex items-center justify-between gap-3 px-2 py-2\"><div class=\"flex min-w-0 flex-1 items-center gap-2\"><!><!>"), y = /* @__PURE__ */ d("<div class=\"flex items-center gap-3 rounded-lg border border-border bg-bg-surface px-4 py-4\"><div class=\"min-w-0 flex-1 space-y-2\"><!><!>"), b = /* @__PURE__ */ d("<div class=\"grid grid-cols-2 gap-3 md:grid-cols-4\">"), x = /* @__PURE__ */ d("<div class=\"grid grid-cols-1 gap-3 lg:grid-cols-2\"><!><!>");
function S() {
	var e = ne(), n = e.firstChild, r = n.firstChild, i = r.nextSibling;
	return o(e, t(_.Box, { class: "h-10 w-10 shrink-0 rounded" }), n), o(n, t(_.Text, {
		width: "1/4",
		lineClass: "h-5"
	}), r), o(n, t(_.Text, {
		width: "1/2",
		lineClass: "h-3"
	}), i), e;
}
function C() {
	var e = re(), r = e.firstChild, i = r.firstChild, a = i.nextSibling, s = r.nextSibling;
	return o(r, t(_.Text, {
		width: "1/4",
		lineClass: "h-4"
	}), i), o(r, t(_.Pill, { width: "w-16" }), a), o(s, t(n, {
		get each() {
			return Array.from({ length: 3 });
		},
		children: () => (() => {
			var e = v(), n = e.firstChild, r = n.firstChild, i = r.nextSibling;
			return o(n, t(_.Circle, { size: "h-8 w-8" }), r), o(n, t(_.Text, {
				width: "1/2",
				lineClass: "h-3"
			}), i), o(e, t(_.Pill, { width: "w-14" }), null), e;
		})()
	})), e;
}
function w(e) {
	return t(_.Root, {
		get class() {
			return e.class ?? "flex h-full w-full flex-col gap-3 pb-3";
		},
		"aria-label": "Loading dashboard",
		get children() {
			return [
				(() => {
					var e = y(), n = e.firstChild, r = n.firstChild, i = r.nextSibling;
					return o(e, t(_.Circle, { size: "h-12 w-12" }), n), o(n, t(_.Text, {
						width: "1/3",
						lineClass: "h-5"
					}), r), o(n, t(_.Text, {
						width: "2/3",
						lineClass: "h-3"
					}), i), e;
				})(),
				(() => {
					var e = b();
					return o(e, t(n, {
						get each() {
							return Array.from({ length: 4 });
						},
						children: () => t(S, {})
					})), e;
				})(),
				(() => {
					var e = x(), n = e.firstChild, r = n.nextSibling;
					return o(e, t(C, {}), n), o(e, t(C, {}), r), e;
				})()
			];
		}
	});
}
// src/components/_common/skeleton/presets/jobDetailPanelSkeleton.tsx
var T = /* @__PURE__ */ d("<div class=\"mb-5 space-y-2.5\"><div class=\"flex items-center gap-2\"><!><!>"), E = /* @__PURE__ */ d("<header class=\"shrink-0 border-b border-border-subtle px-5 pb-4 pt-5\"><div class=\"flex items-start justify-between gap-3\"><div class=\"flex min-w-0 flex-1 gap-3\"><div class=\"min-w-0 flex-1 space-y-2\"><div class=\"flex flex-wrap items-center gap-2\"><!><!></div></div></div><div class=\"flex shrink-0 gap-2\"><!><!>"), D = /* @__PURE__ */ d("<div class=\"min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-4\"><div class=\"mb-5 grid grid-cols-2 gap-4 rounded-lg border border-border-subtle bg-bg-surface-2/60 px-4 py-3 sm:grid-cols-3\"></div><!><!>"), O = /* @__PURE__ */ d("<div class=\"min-w-0 space-y-1\"><!><!>");
function k() {
	var e = T(), n = e.firstChild, r = n.firstChild, i = r.nextSibling;
	return o(n, t(_.Box, { class: "h-3.5 w-3.5" }), r), o(n, t(_.Text, {
		width: "1/4",
		lineClass: "h-4"
	}), i), o(e, t(_.Text, {
		lines: 3,
		width: "full",
		lineClass: "h-3"
	}), null), e;
}
function A(e) {
	return t(_.Root, {
		get class() {
			return e.class ?? "flex h-full w-full flex-col rounded-lg border border-border bg-bg-surface";
		},
		"aria-label": "Loading job details",
		get children() {
			return [(() => {
				var e = E(), n = e.firstChild.firstChild, r = n.firstChild, i = r.firstChild, a = i.firstChild, s = a.nextSibling, c = n.nextSibling, l = c.firstChild, u = l.nextSibling;
				return o(n, t(_.Circle, { size: "h-12 w-12" }), r), o(i, t(_.Text, {
					width: "1/2",
					lineClass: "h-5"
				}), a), o(i, t(_.Pill, { width: "w-16" }), s), o(r, t(_.Text, {
					width: "2/3",
					lineClass: "h-3"
				}), null), o(c, t(_.Box, { class: "h-8 w-20" }), l), o(c, t(_.Box, { class: "h-8 w-8" }), u), e;
			})(), (() => {
				var e = D(), r = e.firstChild, i = r.nextSibling, a = i.nextSibling;
				return o(r, t(n, {
					get each() {
						return Array.from({ length: 6 });
					},
					children: () => (() => {
						var e = O(), n = e.firstChild, r = n.nextSibling;
						return o(e, t(_.Text, {
							width: "1/2",
							lineClass: "h-2.5"
						}), n), o(e, t(_.Text, {
							width: "3/4",
							lineClass: "h-3.5"
						}), r), e;
					})()
				})), o(e, t(k, {}), i), o(e, t(k, {}), a), e;
			})()];
		}
	});
}
// src/components/_common/skeleton/presets/moduleContentSkeleton.tsx
var j = /* @__PURE__ */ d("<div class=\"w-full max-w-3xl space-y-4\"><!><div class=\"grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3\"><!><!><!>");
function M(e) {
	return t(_.Root, {
		get class() {
			return e.class ?? "flex h-full min-h-[200px] w-full flex-col gap-5 p-4";
		},
		"aria-label": "Loading module",
		get children() {
			var e = j(), n = e.firstChild, r = n.nextSibling, i = r.firstChild, a = i.nextSibling, s = a.nextSibling;
			return o(e, t(_.Text, {
				width: "1/3",
				lineClass: "h-5"
			}), n), o(e, t(_.Text, {
				width: "2/3",
				lineClass: "h-3"
			}), r), o(r, t(_.Box, { class: "h-24 w-full" }), i), o(r, t(_.Box, { class: "h-24 w-full" }), a), o(r, t(_.Box, { class: "h-24 w-full" }), s), e;
		}
	});
}
// src/components/_common/skeleton/presets/pipelineCardsSkeleton.tsx
var N = /* @__PURE__ */ d("<div class=\"rounded-md border border-l-4 border-border border-l-primary-500 bg-bg-surface px-4 py-3\"><div class=\"flex items-start justify-between gap-4\"><div class=\"min-w-0 flex-1 space-y-3\"><div class=\"flex flex-wrap items-center gap-2\"><!><!></div><div class=\"flex flex-wrap gap-6\"><!><!></div></div><div class=\"flex w-28 shrink-0 flex-col items-end gap-1\"><div class=\"flex w-full items-center gap-1.5 rounded bg-bg-surface-2 p-1\"><div class=\"min-w-0 flex-1 space-y-1\"><!><!>");
function P() {
	var e = N(), n = e.firstChild.firstChild, r = n.firstChild, i = r.firstChild, a = i.nextSibling, s = r.nextSibling, c = s.firstChild, l = c.nextSibling, u = n.nextSibling, d = u.firstChild, f = d.firstChild, p = f.firstChild, m = p.nextSibling;
	return o(r, t(_.Pill, { width: "w-20" }), i), o(r, t(_.Text, {
		width: "1/4",
		lineClass: "h-2.5"
	}), a), o(n, t(_.Text, {
		lines: 2,
		width: "3/4",
		lineClass: "h-4"
	}), s), o(s, t(_.Text, {
		width: "1/4",
		lineClass: "h-3"
	}), c), o(s, t(_.Text, {
		width: "1/4",
		lineClass: "h-3"
	}), l), o(u, t(_.Text, {
		width: "full",
		lineClass: "h-2"
	}), d), o(d, t(_.Circle, { size: "h-7 w-7" }), f), o(f, t(_.Text, {
		width: "full",
		lineClass: "h-2"
	}), p), o(f, t(_.Text, {
		width: "3/4",
		lineClass: "h-2"
	}), m), e;
}
function F(e) {
	let r = () => e.count ?? 2;
	return t(_.Root, {
		get class() {
			return e.class ?? "grid grid-cols-1 gap-4 sm:grid-cols-2";
		},
		get children() {
			return t(n, {
				get each() {
					return Array.from({ length: r() });
				},
				children: () => t(P, {})
			});
		}
	});
}
// src/components/_common/skeleton/presets/profileSettingsSkeleton.tsx
var I = /* @__PURE__ */ d("<div class=\"mb-4 w-full space-y-2\"><!><!>"), L = /* @__PURE__ */ d("<div class=mb-2><div class=mt-2>"), R = /* @__PURE__ */ d("<div class=\"grid flex-1 grid-cols-1 gap-6 py-4 md:grid-cols-[180px_minmax(0,1fr)]\"><div class=space-y-2><!><!></div><div class=\"max-w-2xl space-y-2\"><!><!>"), z = /* @__PURE__ */ d("<div class=\"mb-4 w-full space-y-2\"><div class=\"relative h-32 w-full rounded border border-dashed border-border bg-bg-surface-2/50\"><div class=\"absolute left-2 top-2\">");
function B() {
	var e = I(), n = e.firstChild, r = n.nextSibling;
	return o(e, t(_.Text, {
		width: "1/4",
		lineClass: "h-3"
	}), n), o(e, t(_.Box, { class: "h-9 w-full" }), r), e;
}
function V(e) {
	let r = () => e.fieldCount ?? 2;
	return t(_.Root, {
		get class() {
			return e.class ?? "flex h-full w-full flex-col rounded-lg border border-border bg-bg-surface p-5";
		},
		get children() {
			return [(() => {
				var e = L(), n = e.firstChild;
				return o(e, t(_.Text, {
					width: "1/3",
					lineClass: "h-5"
				}), n), o(n, t(_.Text, {
					width: "1/2",
					lineClass: "h-3"
				})), e;
			})(), (() => {
				var i = R(), a = i.firstChild, s = a.firstChild, c = s.nextSibling, u = a.nextSibling, d = u.firstChild, f = d.nextSibling;
				return o(a, t(_.Text, {
					width: "1/2",
					lineClass: "h-4"
				}), s), o(a, t(_.Text, {
					lines: 2,
					width: "full",
					lineClass: "h-3"
				}), c), o(u, t(n, {
					get each() {
						return Array.from({ length: r() });
					},
					children: () => t(B, {})
				}), d), o(u, (() => {
					var n = l(() => !!e.showLogoUpload);
					return () => n() ? (() => {
						var e = z(), n = e.firstChild, r = n.firstChild;
						return o(e, t(_.Text, {
							width: "1/3",
							lineClass: "h-3"
						}), n), o(r, t(_.Box, { class: "h-16 w-16" })), e;
					})() : void 0;
				})(), f), i;
			})()];
		}
	});
}
// src/components/_common/skeleton/presets/sidebarSkeleton.tsx
var H = /* @__PURE__ */ d("<li class=\"flex items-center gap-2 rounded p-1.5\"><div class=\"skeleton-shimmer h-7 w-7 shrink-0 rounded\"aria-hidden=true></div><div class=\"skeleton-shimmer h-3.5 flex-1 rounded\"aria-hidden=true>"), U = /* @__PURE__ */ d("<div class=my-2><div aria-hidden=true></div><ul class=\"-mt-2 space-y-1\">"), W = /* @__PURE__ */ d("<div class=\"w-full rounded border border-border-subtle bg-bg-surface p-1\"><div class=\"skeleton-shimmer-brand flex h-10 w-full items-center gap-3 rounded px-2\"><div class=\"skeleton-shimmer h-8 w-8 shrink-0 rounded\"aria-hidden=true></div><div class=\"skeleton-shimmer h-3.5 w-20 rounded\"aria-hidden=true></div></div><div class=\"mt-1 pl-5\"><div class=\"skeleton-shimmer h-3 w-28 rounded\"aria-hidden=true>");
function G() {
	return H();
}
function K(e) {
	var r = U(), a = r.firstChild, s = a.nextSibling;
	return o(s, t(n, {
		get each() {
			return Array.from({ length: e.itemCount });
		},
		children: () => t(G, {})
	})), i(() => `skeleton-shimmer mb-3 h-2.5 rounded ${e.labelWidth ?? "w-14"}`, (e, t) => {
		c(a, e, t);
	}), r;
}
function q(e) {
	let n = () => e.actionItems ?? 3, i = () => e.toolItems ?? 3, a = () => e.showHeader ?? !0, o = () => e.showTools ?? !0;
	return t(_.Root, {
		get class() {
			return e.class ?? "w-full";
		},
		"aria-label": "Loading sidebar",
		get children() {
			return [
				t(r, {
					get when() {
						return a();
					},
					get children() {
						return W();
					}
				}),
				t(K, { get itemCount() {
					return n();
				} }),
				t(r, {
					get when() {
						return o();
					},
					get children() {
						return t(K, {
							labelWidth: "w-10",
							get itemCount() {
								return i();
							}
						});
					}
				})
			];
		}
	});
}
// src/components/_common/skeleton/presets/spaceCardsSkeleton.tsx
var J = /* @__PURE__ */ d("<div class=\"flex h-[132px] w-[260px] min-w-[260px] shrink-0 flex-col rounded-md border border-border bg-bg-surface p-3\"><div class=\"flex items-start justify-between gap-4\"><div class=\"min-w-0 flex-1 space-y-2\"><!><!></div></div><div class=\"mt-2 space-y-1.5\"><!><!></div><div class=\"mt-auto flex justify-end pt-2\">"), Y = /* @__PURE__ */ d("<div class=\"flex gap-3 overflow-hidden\">");
function X() {
	var e = J(), n = e.firstChild, r = n.firstChild, i = r.firstChild, a = i.nextSibling, s = n.nextSibling, c = s.firstChild, l = c.nextSibling, u = s.nextSibling;
	return o(r, t(_.Text, {
		width: "1/4",
		lineClass: "h-2.5"
	}), i), o(r, t(_.Text, {
		width: "3/4",
		lineClass: "h-4"
	}), a), o(s, t(_.Text, {
		width: "full",
		lineClass: "h-2.5"
	}), c), o(s, t(_.Text, {
		width: "2/3",
		lineClass: "h-2.5"
	}), l), o(u, t(_.Box, { class: "h-7 w-24" })), e;
}
function ie(e) {
	let r = () => e.count ?? 3;
	return t(_.Root, {
		get class() {
			return e.class ?? "w-full min-w-0";
		},
		get children() {
			var e = Y();
			return o(e, t(n, {
				get each() {
					return Array.from({ length: r() });
				},
				children: () => t(X, {})
			})), e;
		}
	});
}
// src/components/_common/skeleton/presets/spaceDetailHeaderSkeleton.tsx
var ae = /* @__PURE__ */ d("<div class=\"flex items-center justify-between gap-2\"><div class=\"flex gap-1\"><!><!>"), oe = /* @__PURE__ */ d("<div class=\"mt-3 space-y-2\"><!><!>"), se = /* @__PURE__ */ d("<div class=\"mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4\">"), ce = /* @__PURE__ */ d("<div class=\"rounded-md border border-border-subtle p-3\"><div class=\"mt-2 flex items-baseline gap-2\"><!><!>");
function le(e) {
	return t(_.Root, {
		get class() {
			return e.class ?? "min-h-0 shrink-0 rounded-lg border border-border bg-bg-surface p-3";
		},
		get children() {
			return [
				(() => {
					var e = ae(), n = e.firstChild, r = n.firstChild, i = r.nextSibling;
					return o(e, t(_.Pill, { width: "w-16" }), n), o(n, t(_.Box, { class: "h-8 w-8" }), r), o(n, t(_.Box, { class: "h-8 w-8" }), i), e;
				})(),
				(() => {
					var e = oe(), n = e.firstChild, r = n.nextSibling;
					return o(e, t(_.Text, {
						width: "1/3",
						lineClass: "h-6"
					}), n), o(e, t(_.Text, {
						lines: 2,
						width: "2/3",
						lineClass: "h-3"
					}), r), e;
				})(),
				t(r, {
					get when() {
						return e.showStats;
					},
					get children() {
						var e = se();
						return o(e, t(n, {
							get each() {
								return Array.from({ length: 4 });
							},
							children: () => (() => {
								var e = ce(), n = e.firstChild, r = n.firstChild, i = r.nextSibling;
								return o(e, t(_.Text, {
									width: "3/4",
									lineClass: "h-2.5"
								}), n), o(n, t(_.Text, {
									width: "1/4",
									lineClass: "h-6"
								}), r), o(n, t(_.Text, {
									width: "1/2",
									lineClass: "h-3"
								}), i), e;
							})()
						})), e;
					}
				})
			];
		}
	});
}
// src/components/_common/skeleton/presets/tableSkeleton.tsx
var ue = /* @__PURE__ */ d("<div class=\"flex items-start gap-2\"><div class=\"min-w-0 flex-1 space-y-2\"><!><!>"), de = /* @__PURE__ */ d("<div class=\"flex items-center justify-start\">"), fe = /* @__PURE__ */ d("<div class=\"w-full space-y-1.5\"><!><!>"), pe = /* @__PURE__ */ d("<div class=\"overflow-hidden rounded-lg border border-border bg-bg-surface\"><table class=w-full><thead class=bg-bg-surface-2><tr><!><!></tr></thead><tbody>"), me = /* @__PURE__ */ d("<div class=\"mb-2 mt-2 w-fit rounded-md border border-border p-1\"><div class=\"inline-flex flex-row items-center gap-2\">"), he = /* @__PURE__ */ d("<div class=\"skeleton-shimmer h-7 w-16 rounded px-3\"aria-hidden=true><span class=sr-only>"), Z = /* @__PURE__ */ d("<th class=\"w-[50px] p-3 text-start\">"), ge = /* @__PURE__ */ d("<th class=\"p-3 text-start\">"), _e = /* @__PURE__ */ d("<tr class=\"border-t border-border-subtle\"><!><!>"), Q = /* @__PURE__ */ d("<td class=p-3>"), ve = /* @__PURE__ */ d("<div class=\"flex items-center justify-between border-t border-border-subtle px-4 py-3\"><div class=\"flex gap-2\"><!><!><!>");
function ye() {
	var e = ue(), n = e.firstChild, r = n.firstChild, i = r.nextSibling;
	return o(e, t(_.Circle, { size: "h-9 w-9" }), n), o(n, t(_.Text, {
		width: "3/4",
		lineClass: "h-3.5"
	}), r), o(n, t(_.Text, {
		width: "1/2",
		lineClass: "h-2.5"
	}), i), e;
}
function be(e) {
	var n = de();
	return o(n, (() => {
		var n = l(() => e.index % 3 == 0);
		return () => n() ? t(ye, {}) : l(() => e.index % 3 == 1)() ? (() => {
			var e = fe(), n = e.firstChild, r = n.nextSibling;
			return o(e, t(_.Text, {
				width: "3/4",
				lineClass: "h-3"
			}), n), o(e, t(_.Text, {
				width: "1/2",
				lineClass: "h-2.5"
			}), r), e;
		})() : t(_.Pill, { width: "w-20" });
	})()), n;
}
function xe(e) {
	let r = () => e.rows ?? 4, i = () => e.columns ?? 4;
	return t(_.Root, {
		get class() {
			return e.class ?? "w-full";
		},
		get children() {
			return [l(() => l(() => !!e.showTabs)() ? (() => {
				var e = me(), r = e.firstChild;
				return o(r, t(n, {
					each: [
						"ALL",
						"ACTIVE",
						"PAUSED"
					],
					children: (e) => (() => {
						var t = he(), n = t.firstChild;
						return o(n, e), t;
					})()
				})), e;
			})() : null), (() => {
				var a = pe(), s = a.firstChild.firstChild, c = s.firstChild, u = c.firstChild, d = u.nextSibling, f = s.nextSibling;
				return o(c, (() => {
					var n = l(() => !!e.selectable);
					return () => n() ? (() => {
						var e = Z();
						return o(e, t(_.Box, { class: "h-4 w-4" })), e;
					})() : null;
				})(), u), o(c, t(n, {
					get each() {
						return Array.from({ length: i() });
					},
					children: () => (() => {
						var e = ge();
						return o(e, t(_.Text, {
							width: "2/3",
							lineClass: "h-3"
						})), e;
					})()
				}), d), o(f, t(n, {
					get each() {
						return Array.from({ length: r() });
					},
					children: (r, a) => (() => {
						var r = _e(), s = r.firstChild, c = s.nextSibling;
						return o(r, (() => {
							var n = l(() => !!e.selectable);
							return () => n() ? (() => {
								var e = Q();
								return o(e, t(_.Box, { class: "h-4 w-4" })), e;
							})() : null;
						})(), s), o(r, t(n, {
							get each() {
								return Array.from({ length: i() });
							},
							children: (e, n) => (() => {
								var e = Q();
								return o(e, t(be, { get index() {
									return n() + a();
								} })), e;
							})()
						}), c), r;
					})()
				})), o(a, (() => {
					var n = l(() => e.showPagination !== !1);
					return () => n() ? (() => {
						var e = ve(), n = e.firstChild, r = n.firstChild, i = r.nextSibling, a = i.nextSibling;
						return o(e, t(_.Text, {
							width: "1/4",
							lineClass: "h-3"
						}), n), o(n, t(_.Box, { class: "h-7 w-7" }), r), o(n, t(_.Box, { class: "h-7 w-7" }), i), o(n, t(_.Box, { class: "h-7 w-7" }), a), e;
					})() : null;
				})(), null), a;
			})()];
		}
	});
}
// src/components/_common/skeleton/index.tsx
var Se = /* @__PURE__ */ d("<ul role=status aria-live=polite aria-label=\"Loading list\">"), Ce = /* @__PURE__ */ d("<li><div class=\"p-2 rounded-md flex items-center justify-between gap-2\"><div class=\"flex items-center gap-3 min-w-0 flex-1\"><div class=\"h-8 w-8 rounded bg-bg-surface-3 shrink-0\"></div><div class=\"min-w-0 flex-1 flex flex-col gap-1.5\"><div></div><div></div></div></div><div class=\"flex items-center gap-1.5 shrink-0 ml-2\"><div class=\"h-4 w-4 rounded bg-bg-surface-3/80\"></div><div class=\"h-4 w-4 rounded bg-bg-surface-3/80\"></div><div class=\"h-2 w-2 rounded-full bg-bg-surface-3 ml-0.5\">");
function $(r) {
	let s = e(() => Array.from({ length: r.rows ?? 6 }, (e, t) => t));
	var l = Se();
	return o(l, t(n, {
		get each() {
			return s();
		},
		children: (e) => (() => {
			var t = Ce(), n = t.firstChild.firstChild.firstChild.nextSibling.firstChild, r = n.nextSibling;
			return i(() => ({
				e: ["p-1", { "border-b border-border-subtle": e < s().length - 1 }],
				t: a(["h-3.5 rounded bg-bg-surface-3", e % 2 == 0 ? "w-32" : "w-24"]),
				a: a(["h-2.5 rounded bg-bg-surface-3/70", e % 2 == 0 ? "w-20" : "w-28"])
			}), ({ e, t: i, a }, o) => {
				c(t, e, o?.e), c(n, i, o?.t), c(r, a, o?.a);
			}), t;
		})()
	})), i(() => a(f("mt-2 rounded-md border border-border-subtle bg-bg-surface-2 animate-pulse", r.class)), (e, t) => {
		c(l, e, t);
	}), l;
}
export { w as DashboardSkeleton, A as JobDetailPanelSkeleton, M as ModuleContentSkeleton, F as PipelineCardsSkeleton, V as ProfileSettingsSkeleton, $ as SidebarPanelSkeleton, $ as default, q as SidebarSkeleton, _ as Skeleton, ie as SpaceCardsSkeleton, le as SpaceDetailHeaderSkeleton, xe as TableSkeleton };
