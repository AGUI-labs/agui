import { A as e, M as t, c as n, d as r, g as i, k as a, l as o, m as s, o as c, u as l, v as u, y as d } from "./web-eTrTSiU0.js";
import { t as f } from "./cn-BcNrc0lC.js";
// src/components/_common/unicodeSpinner/index.tsx
var p = /* @__PURE__ */ d("<span role=status aria-busy=true style=line-height:1><span aria-hidden=true class=\"inline-block h-[1.3em] shrink-0 overflow-hidden text-center align-middle whitespace-nowrap tabular-nums\">"), m = /* @__PURE__ */ d("<span>"), h = [
	{
		label: "Braille",
		names: /* @__PURE__ */ "braille.braillewave.dna.scan.rain.scanline.pulse.snake.sparkle.cascade.columns.orbit.breathe.waverows.checkerboard.helix.fillsweep.diagswipe.ring.bounce.heartbeat.equalizer.matrix.spiral.shimmer.typing".split(".")
	},
	{
		label: "Block & Box",
		names: [
			"cursor",
			"blocks",
			"blockwave",
			"shade",
			"quadsnake",
			"corners",
			"tracer"
		]
	},
	{
		label: "Arrows & Geometric",
		names: [
			"chevrons",
			"dash",
			"compass",
			"arc",
			"halfmoon",
			"diamond",
			"line"
		]
	}
], g = {
	braille: {
		frames: [
			"⠋",
			"⠙",
			"⠹",
			"⠸",
			"⠼",
			"⠴",
			"⠦",
			"⠧",
			"⠇",
			"⠏"
		],
		interval: 80
	},
	braillewave: {
		frames: [
			"⠁",
			"⠉",
			"⠙",
			"⠚",
			"⠒",
			"⠂",
			"⠂",
			"⠒",
			"⠲",
			"⠴",
			"⠤",
			"⠄"
		],
		interval: 80
	},
	dna: {
		frames: [
			"⣾",
			"⣽",
			"⣻",
			"⢿",
			"⡿",
			"⣟",
			"⣯",
			"⣷"
		],
		interval: 80
	},
	scan: {
		frames: [
			"⠈",
			"⠐",
			"⠠",
			"⢀",
			"⡀",
			"⠄",
			"⠂",
			"⠁"
		],
		interval: 90
	},
	rain: {
		frames: [
			"⠅",
			"⠃",
			"⠉",
			"⠘",
			"⠰",
			"⠤",
			"⠆",
			"⠇"
		],
		interval: 90
	},
	scanline: {
		frames: [
			"▏",
			"▎",
			"▍",
			"▌",
			"▋",
			"▊",
			"▉",
			"█",
			"▉",
			"▊",
			"▋",
			"▌",
			"▍",
			"▎"
		],
		interval: 60
	},
	pulse: {
		frames: [
			"◐",
			"◓",
			"◑",
			"◒"
		],
		interval: 120
	},
	snake: {
		frames: [
			"▹▹▹▹▹",
			"▸▹▹▹▹",
			"▹▸▹▹▹",
			"▹▹▸▹▹",
			"▹▹▹▸▹",
			"▹▹▹▹▸"
		],
		interval: 120
	},
	sparkle: {
		frames: [
			"✶",
			"✸",
			"✹",
			"✺",
			"✹",
			"✷"
		],
		interval: 90
	},
	cascade: {
		frames: [
			"⠁",
			"⠃",
			"⠇",
			"⡇",
			"⣇",
			"⣧",
			"⣷",
			"⣿"
		],
		interval: 90
	},
	columns: {
		frames: [
			"⡀",
			"⡄",
			"⡆",
			"⡇",
			"⣇",
			"⣧",
			"⣷",
			"⣿",
			"⢿",
			"⠿",
			"⠟",
			"⠏"
		],
		interval: 80
	},
	orbit: {
		frames: [
			"◜",
			"◠",
			"◝",
			"◞",
			"◡",
			"◟"
		],
		interval: 100
	},
	breathe: {
		frames: [
			"·",
			"•",
			"●",
			"•"
		],
		interval: 220
	},
	waverows: {
		frames: [
			"⣀",
			"⣄",
			"⣤",
			"⣦",
			"⣶",
			"⣷",
			"⣿",
			"⣷",
			"⣶",
			"⣦",
			"⣤",
			"⣄"
		],
		interval: 80
	},
	checkerboard: {
		frames: ["▚", "▞"],
		interval: 180
	},
	helix: {
		frames: [
			"⢹",
			"⢺",
			"⢼",
			"⣸",
			"⣇",
			"⡧",
			"⡗",
			"⡏"
		],
		interval: 90
	},
	fillsweep: {
		frames: [
			"▁",
			"▂",
			"▃",
			"▄",
			"▅",
			"▆",
			"▇",
			"█"
		],
		interval: 70
	},
	diagswipe: {
		frames: [
			"⬋",
			"⬊",
			"⬈",
			"⬉"
		],
		interval: 120
	},
	ring: {
		frames: [
			"○",
			"◔",
			"◑",
			"◕",
			"●",
			"◕",
			"◑",
			"◔"
		],
		interval: 100
	},
	bounce: {
		frames: [
			"⠁",
			"⠂",
			"⠄",
			"⡀",
			"⢀",
			"⠠",
			"⠐",
			"⠈"
		],
		interval: 100
	},
	heartbeat: {
		frames: [
			"♡",
			"❤",
			"♡"
		],
		interval: 260
	},
	equalizer: {
		frames: [
			"▂▅▇▃",
			"▃▂▅▇",
			"▇▃▂▅",
			"▅▇▃▂"
		],
		interval: 100
	},
	matrix: {
		frames: [
			"0101",
			"1010",
			"0110",
			"1001"
		],
		interval: 150
	},
	spiral: {
		frames: [
			"◴",
			"◷",
			"◶",
			"◵"
		],
		interval: 120
	},
	shimmer: {
		frames: ["●"],
		interval: 1e3
	},
	typing: {
		frames: [
			".  ",
			".. ",
			"...",
			"   "
		],
		interval: 350
	},
	cursor: {
		frames: ["▌", " "],
		interval: 500
	},
	blocks: {
		frames: [
			"▖",
			"▘",
			"▝",
			"▗"
		],
		interval: 120
	},
	blockwave: {
		frames: [
			"▁",
			"▂",
			"▃",
			"▄",
			"▅",
			"▆",
			"▇",
			"█",
			"▇",
			"▆",
			"▅",
			"▄",
			"▃",
			"▂"
		],
		interval: 70
	},
	shade: {
		frames: [
			"░",
			"▒",
			"▓",
			"█",
			"▓",
			"▒"
		],
		interval: 120
	},
	quadsnake: {
		frames: [
			"▘",
			"▝",
			"▗",
			"▖"
		],
		interval: 140
	},
	corners: {
		frames: [
			"┌",
			"┐",
			"┘",
			"└"
		],
		interval: 150
	},
	tracer: {
		frames: [
			"[■   ]",
			"[ ■  ]",
			"[  ■ ]",
			"[   ■]",
			"[  ■ ]",
			"[ ■  ]"
		],
		interval: 90
	},
	chevrons: {
		frames: [
			"◢",
			"◣",
			"◤",
			"◥"
		],
		interval: 120
	},
	dash: {
		frames: [
			"-",
			"\\",
			"|",
			"/"
		],
		interval: 100
	},
	compass: {
		frames: [
			"↑",
			"↗",
			"→",
			"↘",
			"↓",
			"↙",
			"←",
			"↖"
		],
		interval: 100
	},
	arc: {
		frames: [
			"◜",
			"◝",
			"◞",
			"◟"
		],
		interval: 100
	},
	halfmoon: {
		frames: ["◐", "◑"],
		interval: 180
	},
	diamond: {
		frames: [
			"◇",
			"◈",
			"◆",
			"◈"
		],
		interval: 150
	},
	line: {
		frames: [
			"╴",
			"─",
			"━",
			"─"
		],
		interval: 110
	}
};
function _(d) {
	let [h, _] = t(0), v = e(() => g[d.name ?? "braille"]), y = () => d.colorMode ?? "solid";
	a(() => [v(), d.intervalMs], ([e, t]) => {
		if (_(0), e.frames.length <= 1) return;
		let n = setInterval(() => {
			_((t) => (t + 1) % e.frames.length);
		}, t ?? e.interval);
		return () => clearInterval(n);
	});
	let b = () => v().frames[h() % v().frames.length], x = e(() => Math.max(1, ...v().frames.map((e) => e.length))), S = e(() => {
		let e = y(), t = d.colors ?? [];
		return e === "gradient" && t.length >= 2 ? {
			"background-image": `linear-gradient(90deg, ${t.join(", ")})`,
			"-webkit-background-clip": "text",
			"background-clip": "text",
			color: "transparent"
		} : e === "cycle" && t.length > 0 ? { color: t[h() % t.length] } : { color: d.color ?? "currentColor" };
	});
	var C = p(), w = C.firstChild;
	return o(w, b), o(C, (() => {
		var e = l(() => !!d.label);
		return () => e() ? (() => {
			var e = m();
			return o(e, () => d.label), n(() => r(f("text-text-secondary", d.shimmerLabel && "unicode-spinner-shimmer")), (t, n) => {
				c(e, t, n);
			}), e;
		})() : null;
	})(), null), n(() => ({
		e: d.label ?? "Loading",
		t: r(f("inline-flex items-center gap-1.5 font-mono leading-none", d.class)),
		a: `${d.size ?? 14}px`,
		o: {
			...S(),
			width: `${Math.max(1.3, x() * .95)}em`
		}
	}), ({ e, t, a: n, o: r }, a) => {
		e !== a?.e && s(C, "aria-label", e), c(C, t, a?.t), n !== a?.a && i(C, "font-size", n), u(w, r, a?.o);
	}), C;
}
export { h as UNICODE_SPINNER_CATEGORIES, g as UNICODE_SPINNER_FRAMES, _ as UnicodeSpinner, _ as default };
