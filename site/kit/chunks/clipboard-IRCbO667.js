// src/utils/clipboard.ts
var e = async (e) => {
	if (!e) return !1;
	try {
		if (typeof navigator < "u" && navigator.clipboard?.writeText) return await navigator.clipboard.writeText(e), !0;
		if (typeof document < "u") {
			let t = document.createElement("textarea");
			t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t), t.select();
			let n = document.execCommand("copy");
			return t.remove(), n;
		}
		return !1;
	} catch (e) {
		return console.error("Failed to copy:", e), !1;
	}
};
export { e as t };
