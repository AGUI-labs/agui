// src/reactive/createFloatingPopper.ts
function e(e, t, n = "bottom-start", r = 8) {
	let i = () => {
		let i = e(), a = t();
		if (!i || !a) return;
		let o = i.getBoundingClientRect(), s = a.getBoundingClientRect(), c = o.bottom + r, l = o.left;
		switch (n) {
			case "top":
				c = o.top - s.height - r, l = o.left + (o.width - s.width) / 2;
				break;
			case "top-start":
				c = o.top - s.height - r, l = o.left;
				break;
			case "top-end":
				c = o.top - s.height - r, l = o.right - s.width;
				break;
			case "bottom-end":
				l = o.right - s.width;
				break;
			case "bottom-start":
				l = o.left;
				break;
			case "bottom":
				l = o.left + (o.width - s.width) / 2;
				break;
			case "left":
				l = o.left - s.width - r, c = o.top;
				break;
			case "right": l = o.right + r, c = o.top;
		}
		c + s.height > window.innerHeight - 8 && (c = o.top - s.height - r), l + s.width > window.innerWidth - 8 && (l = o.right - s.width), l < 8 && (l = 8), c < 8 && (c = 8), a.style.position = "fixed", a.style.top = `${c}px`, a.style.left = `${l}px`, a.style.zIndex = "9999", a.style.visibility = "visible";
	}, a = t();
	a && (a.style.visibility = "hidden"), i();
	let o = requestAnimationFrame(() => {
		i(), requestAnimationFrame(i);
	});
	return window.addEventListener("resize", i), window.addEventListener("scroll", i, !0), () => {
		cancelAnimationFrame(o), window.removeEventListener("resize", i), window.removeEventListener("scroll", i, !0);
	};
}
export { e as t };
