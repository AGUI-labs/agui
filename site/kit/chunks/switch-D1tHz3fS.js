import { B as e, D as t, M as n, O as r, b as i, c as a, f as o, l as s, m as c, y as l } from "./web-eTrTSiU0.js";
import { o as u } from "./motion-hyq8DZYY.js";
// src/constants/app.ts
var d = {
	TEXT: "text",
	PASSWORD: "password",
	FILE: "file",
	HIDDEN: "hidden",
	RADIO: "radio",
	DATE: "date",
	CHECKBOX: "checkbox",
	COLOR: "color",
	EMAIL: "email",
	WEEK: "week",
	URL: "url",
	TIME: "time",
	TEL: "tel",
	SUBMIT: "submit",
	SEARCH: "search",
	RESET: "reset",
	RANGE: "range",
	NUMBER: "number",
	MONTH: "month",
	IMAGE: "image",
	DATETIME_LOCAL: "datetime-local",
	BUTTON: "button"
}, f = r(), p = /* @__PURE__ */ l("<label class=\"relative inline-block w-10 h-6 cursor-pointer rounded\"><input class=\"sr-only peer\">"), m = /* @__PURE__ */ l("<div class=\"w-full h-full bg-bg-surface-3 border border-border transition-colors duration-[180ms] ease-[var(--ease-out)] peer-checked:bg-primary-600 peer-checked:border-primary-600 rounded\">"), h = /* @__PURE__ */ l("<div class=\"absolute top-1 left-1 w-4 h-4 bg-white transition-transform duration-[180ms] ease-[var(--ease-out)] peer-checked:translate-x-4 shadow-sm rounded-xs\">"), g = (r) => {
	let [l, g] = n(r?.defaultChecked ?? !1), _ = () => r.isDisabled === !0, v = () => r.checked !== void 0, y = () => v() ? r.checked : l(), b = () => {
		if (_()) return;
		let e = !y();
		v() || g(e), r.onCheckedChange?.(e);
	}, x;
	return e(() => {
		if (x) return u(x, () => !_());
	}), t(f, {
		value: {
			checked: y,
			toggle: b
		},
		get children() {
			var e = p(), t = e.firstChild;
			return o(() => (e) => x = e, e), t.addEventListener("change", b), s(e, () => r?.children ?? [m(), h()], null), a(() => ({
				e: d.CHECKBOX,
				t: y(),
				a: _(),
				o: i()
			}), ({ e, t: n, a: r, o: i }, a) => {
				e !== a?.e && c(t, "type", e), n === a?.t && i || (t.checked = n), r !== a?.a && c(t, "disabled", r);
			}), e;
		}
	});
};
export { g as default };
