// src/utils/menuKeyboardNav.ts
function e(e) {
	let t = () => Array.from(e.querySelectorAll("[role=\"menuitem\"], [role=\"menuitemcheckbox\"], [role=\"menuitemradio\"]"));
	e.contains(document.activeElement) || t()[0]?.focus();
	let n = (e) => {
		let n = t();
		if (n.length === 0) return;
		let r = n.indexOf(document.activeElement);
		e.key === "ArrowDown" ? (e.preventDefault(), n[(r + 1) % n.length]?.focus()) : e.key === "ArrowUp" ? (e.preventDefault(), n[(r - 1 + n.length) % n.length]?.focus()) : e.key === "Home" ? (e.preventDefault(), n[0]?.focus()) : e.key === "End" && (e.preventDefault(), n[n.length - 1]?.focus());
	};
	return e.addEventListener("keydown", n), () => e.removeEventListener("keydown", n);
}
export { e as t };
