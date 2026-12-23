import { A as e, D as t, F as n, I as r, L as i, M as a, O as o, P as s, S as c, _ as l, c as u, d, f, g as p, i as m, k as h, l as g, m as _, o as v, s as y, t as b, u as x, y as S } from "./web-eTrTSiU0.js";
import { t as C } from "./cn-BcNrc0lC.js";
import { t as w } from "./formErrors-Bewf_bmu.js";
import { t as T } from "./container-BVSI3X8A.js";
import { Label as E } from "./label-CcrpoIDe.js";
import { Text as D } from "./text-Cp6whIF5.js";
import { t as O } from "./lucide-lazy-DiIjrs2z.js";
// src/components/_common/uploadMedia/context.ts
var k = o(), A = () => {
	let e = n(k);
	if (!e) throw Error("Upload media component must be inside [UploadMedia.Root]");
	return e;
}, j = /* @__PURE__ */ S("<div><div class=\"rounded-2xl border border-border bg-bg-surface p-5 shadow-sm\"><div role=button aria-label=\"Drop your files here or browse\"><div class=\"mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-bg-surface text-text-primary shadow-xs\"></div><p class=\"text-sm font-medium text-text-primary\">Drop your files here or <span class=\"underline decoration-border underline-offset-2\">browse</span></p><p class=\"mt-1 text-xs text-text-tertiary\"></p></div><input type=file class=hidden aria-hidden=true>"), M = /* @__PURE__ */ S("<div class=\"mb-4 text-center\"><!><!>"), N = /* @__PURE__ */ S("<h3 class=\"text-xl font-semibold tracking-tight text-text-primary\">"), P = /* @__PURE__ */ S("<p class=\"mt-1 text-xs text-text-secondary\">"), F = /* @__PURE__ */ S("<div role=list aria-label=\"Uploaded files\"class=\"mt-4 space-y-2.5\">"), I = /* @__PURE__ */ S("<div role=listitem class=\"rounded-xl border border-border bg-bg-surface p-3 transition-colors\"><div class=\"flex items-center gap-3\"><div class=\"flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-bg-base text-[11px] font-semibold text-text-secondary\"></div><div class=\"min-w-0 flex-1\"><p class=\"truncate text-sm font-medium text-text-primary\"></p><p class=\"mt-0.5 text-xs text-text-tertiary tabular-nums\"></p></div><button type=button class=\"inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary transition-colors cursor-pointer\">"), L = /* @__PURE__ */ S("<div role=progressbar aria-valuemin=0 aria-valuemax=100 class=\"mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-bg-surface-2\"><div class=\"h-full rounded-full bg-text-primary transition-all duration-300\">");
function R(e) {
	if (e <= 0) return "0 B";
	let t = [
		"B",
		"KB",
		"MB",
		"GB"
	], n = e, r = 0;
	for (; n >= 1024 && r < t.length - 1;) n /= 1024, r++;
	return `${n >= 10 || r === 0 ? Math.round(n) : Number(n.toFixed(1))} ${t[r]}`;
}
function z(e) {
	if (e.badge) return e.badge.toUpperCase();
	let t = e.name.split(".");
	return t.length > 1 ? t[t.length - 1].slice(0, 4).toUpperCase() : "FILE";
}
function B(n) {
	let r, [i, o] = a(!1), [l, m] = a([]), y = e(() => n.files ?? l()), b = () => n.multiple ?? !0;
	h(() => n.files, (e) => {
		e !== void 0 && m(e);
	});
	let S = (e) => {
		if (!e || e.length === 0 || n.disabled) return;
		let t = Array.from(e);
		if (n.onFilesAdded) {
			n.onFilesAdded(t);
			return;
		}
		let r = t.map((e) => ({
			id: `file-${s()}-${e.name}`,
			name: e.name,
			sizeBytes: e.size || 1048576,
			status: "done"
		}));
		m((e) => b() ? [...e, ...r] : r);
	}, w = (e) => {
		if (e.status === "uploading") {
			if (n.onCancelFile) {
				n.onCancelFile(e.id);
				return;
			}
		} else if (n.onRemoveFile) {
			n.onRemoveFile(e.id);
			return;
		}
		m((t) => t.filter((t) => t.id !== e.id));
	}, T = (e) => typeof e.progress == "number" ? Math.min(100, Math.max(0, e.progress)) : e.uploadedBytes !== void 0 && e.sizeBytes > 0 ? Math.min(100, Math.max(0, Math.round(e.uploadedBytes / e.sizeBytes * 100))) : 50;
	var E = j(), D = E.firstChild, k = D.firstChild, A = k.firstChild, B = A.nextSibling.nextSibling, V = k.nextSibling;
	return g(E, (() => {
		var e = x(() => !!(n.title || n.subtitle));
		return () => e() ? (() => {
			var e = M(), t = e.firstChild, r = t.nextSibling;
			return g(e, (() => {
				var e = x(() => !!n.title);
				return () => e() ? (() => {
					var e = N();
					return g(e, () => n.title), e;
				})() : void 0;
			})(), t), g(e, (() => {
				var e = x(() => !!n.subtitle);
				return () => e() ? (() => {
					var e = P();
					return g(e, () => n.subtitle), e;
				})() : void 0;
			})(), r), e;
		})() : void 0;
	})(), D), k.addEventListener("drop", (e) => {
		e.preventDefault(), o(!1), S(e.dataTransfer?.files ?? null);
	}), k.addEventListener("dragleave", () => o(!1)), k.addEventListener("dragover", (e) => {
		e.preventDefault(), n.disabled || o(!0);
	}), k._$$keydown = (e) => {
		e.key !== "Enter" && e.key !== " " || n.disabled || (e.preventDefault(), r?.click());
	}, k._$$click = () => !n.disabled && r?.click(), g(A, t(O, {
		name: "CloudUpload",
		size: 20
	})), g(B, () => n.maxSizeLabel ?? "Max file size up to 1 GB"), V.addEventListener("change", (e) => {
		S(e.currentTarget.files), e.currentTarget.value = "";
	}), f(() => (e) => {
		r = e;
	}, V), g(D, (() => {
		var e = x(() => y().length > 0);
		return () => e() ? (() => {
			var e = F();
			return g(e, t(c, {
				get each() {
					return y();
				},
				children: (e) => {
					let n = () => e.status === "uploading", r = () => T(e);
					var i = I(), a = i.firstChild.firstChild, o = a.nextSibling, s = o.firstChild, c = s.nextSibling, l = o.nextSibling;
					return g(a, () => z(e)), g(s, () => e.name), g(c, (() => {
						var t = x(() => !!(n() && e.uploadedBytes !== void 0));
						return () => t() ? [
							x(() => R(e.uploadedBytes)),
							" of ",
							x(() => R(e.sizeBytes))
						] : R(e.sizeBytes);
					})()), l._$$click = () => w(e), g(l, t(O, {
						get name() {
							return n() ? "X" : "Trash2";
						},
						size: 15
					})), g(i, (() => {
						var t = x(() => !!n());
						return () => t() ? (() => {
							var t = L(), n = t.firstChild;
							return u(() => ({
								e: r(),
								t: `Upload progress for ${e.name}`,
								a: `${r()}%`
							}), ({ e, t: r, a: i }, a) => {
								e !== a?.e && _(t, "aria-valuenow", e), r !== a?.t && _(t, "aria-label", r), i !== a?.a && p(n, "width", i);
							}), t;
						})() : void 0;
					})(), null), u(() => n() ? `Cancel upload ${e.name}` : `Remove ${e.name}`, (e) => {
						_(l, "aria-label", e);
					}), i;
				}
			})), e;
		})() : void 0;
	})(), null), u(() => ({
		e: d(C("w-full max-w-md", n.class)),
		t: n.disabled ? -1 : 0,
		a: d([
			"rounded-xl border border-dashed px-6 py-9 text-center transition-colors cursor-pointer select-none",
			i() ? "border-primary-500 bg-primary-500/8" : "border-border-subtle bg-bg-base/70 hover:bg-bg-base",
			n.disabled ? "opacity-50 pointer-events-none" : ""
		]),
		o: n.accept,
		i: b(),
		n: n.disabled
	}), ({ e, t, a: n, o: r, i, n: a }, o) => {
		v(E, e, o?.e), t !== o?.t && _(k, "tabIndex", t), v(k, n, o?.a), r !== o?.o && _(V, "accept", r), i !== o?.i && _(V, "multiple", i), a !== o?.n && _(V, "disabled", a);
	}), E;
}
y(["click", "keydown"]);
// src/components/_common/uploadMedia/index.tsx
var V = /* @__PURE__ */ S("<input>"), H = /* @__PURE__ */ S("<div class=\"mt-2 flex flex-wrap gap-2\">"), U = /* @__PURE__ */ S("<div><img class=\"h-9 w-9 rounded object-cover\"><span class=\"max-w-[140px] truncate text-xs text-text-primary\"></span><button type=button class=\"absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-5 w-5 items-center justify-center rounded border border-danger-subtle-border bg-danger-subtle-bg text-xs text-danger-subtle-text hover:brightness-110 cursor-pointer\">×"), W = {
	Root: (e) => {
		let [n, r] = a([]), i = () => !!e.isMultiple, o = () => e.records !== void 0 && e.setRecords !== void 0, s = () => o() ? e.records() : n(), c = (t) => {
			let n = s().filter((e) => !t.some((t) => t.url === e.url));
			for (let e of n) if (e.url.startsWith("blob:")) try {
				URL.revokeObjectURL(e.url);
			} catch {}
			o() ? e.setRecords(t) : r(t), e.onRecordsChange?.(t);
		};
		return t(k, {
			value: {
				records: () => s(),
				setRecords: (e) => {
					let t = s(), n = typeof e == "function" ? e(t) : e;
					return c(n), n;
				},
				toggleRecords: (e) => {
					c(s().filter((t) => t.url !== e));
				},
				isMultiple: i,
				handleFileChange: (e) => {
					let t = e.target, n = Array.from(t.files ?? []);
					if (n.length === 0) return;
					let r = n.map((e) => ({
						url: URL.createObjectURL(e),
						type: e.type,
						name: e.name
					})), a = i() ? [...s(), ...r] : r;
					c(a), t.value = "";
				}
			},
			get children() {
				return e.children;
			}
		});
	},
	Group: T,
	Input: (e) => {
		let { handleFileChange: t, isMultiple: n, records: r } = A(), a = i(e, "onChange", "disabled", "type"), o = () => !n() && r().length >= 1;
		var s = V();
		return l(s, [a, {
			type: "file",
			get disabled() {
				return o();
			},
			hidden: !0,
			onChange: (n) => {
				t?.(n), typeof e.onChange == "function" && e.onChange(n);
			}
		}], !1), s;
	},
	Container: T,
	Label: E,
	Icon: T,
	Error: (e) => {
		let n = i(e, "children", "as", "style", "ref", "class");
		return t(b, r({
			ref(t) {
				var n = e.ref;
				typeof n == "function" || Array.isArray(n) ? m(n, t) : e.ref = t;
			},
			get component() {
				return e.as || "p";
			},
			get class() {
				return C(w, e.style, e.class);
			},
			"data-form-error": ""
		}, n, { get children() {
			return e.children;
		} }));
	},
	Text: D,
	Preview: (e) => {
		let { records: n, toggleRecords: r } = A();
		var i = H();
		return g(i, t(c, {
			get each() {
				return n();
			},
			children: (t) => (() => {
				var n = U(), i = n.firstChild, a = i.nextSibling, o = a.nextSibling;
				return g(a, () => t.name), o._$$click = () => r(t.url), u(() => ({
					e: d(C("relative flex items-center gap-2 rounded-md border border-border bg-bg-surface-2 p-1.5 pr-7", e.style, e.class)),
					t: t.url,
					a: t.name,
					o: `Remove ${t.name}`
				}), ({ e, t, a: r, o: a }, s) => {
					v(n, e, s?.e), t !== s?.t && _(i, "src", t), r !== s?.a && _(i, "alt", r), a !== s?.o && _(o, "aria-label", a);
				}), n;
			})()
		})), i;
	},
	FileUpload: B
};
y(["click"]);
export { B as FileUpload, W as UploadMedia };
