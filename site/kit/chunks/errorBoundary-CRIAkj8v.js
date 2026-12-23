import { D as e, l as t, x as n, y as r } from "./web-eTrTSiU0.js";
import { t as i } from "./button-DAVRUlz5.js";
// src/components/_common/errorBoundary/index.tsx
var a = /* @__PURE__ */ r("<div role=alert class=\"flex w-full flex-col items-center justify-center gap-3 rounded-lg border border-danger-subtle-border bg-danger-subtle-bg/50 p-6 text-center\"><p class=\"text-sm font-semibold text-text-primary\"></p><p class=\"max-w-md text-xs text-danger-subtle-text\"></p><div class=\"flex items-center gap-2\"><!><!>");
function o(e, t) {
	return e instanceof Error && e.message ? e.message : typeof e == "string" && e.trim() ? e : e && typeof e == "object" && "message" in e && typeof e.message == "string" ? e.message : t;
}
function s(r) {
	return e(n, {
		fallback: (n, s) => {
			let c = o(n(), r.fallbackMessage ?? "Something went wrong while showing this section.");
			var l = a(), u = l.firstChild, d = u.nextSibling, f = d.nextSibling, p = f.firstChild, m = p.nextSibling;
			return t(u, () => r.title ?? "Something went wrong"), t(d, c), t(f, e(i, {
				variant: "primary",
				size: "sm",
				onClick: () => s(),
				children: "Try again"
			}), p), t(f, e(i, {
				variant: "secondary",
				size: "sm",
				onClick: () => window.location.reload(),
				children: "Reload page"
			}), m), l;
		},
		get children() {
			return r.children;
		}
	});
}
export { s as AppErrorBoundary };
