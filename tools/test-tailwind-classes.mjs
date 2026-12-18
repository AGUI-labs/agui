// node tools/test-tailwind-classes.mjs : the class vocabulary comes from a theme, holds only real Tailwind utilities, and never an arbitrary value.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { build, candidates } from "./tailwind-classes.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tw = path.join(root, "../solidUI/node_modules/tailwindcss");
let fails = 0;
const ok = (c, m) => { console.log(`${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
if (!fs.existsSync(path.join(tw, "dist/lib.mjs"))) { console.log("skip: no tailwindcss package next to this repo (../solidUI/node_modules/tailwindcss)"); process.exit(0); }
const theme = `@theme { --color-danger: #dc2626; --color-primary: #2563eb; --color-danger-600: #b91c1c; --color-primary-hover: #1d4ed8; --color-bg-surface: #111; --color-text-secondary: #999; --radius-md: 6px; --text-lg: 18px; }
:root[data-theme="light"] { --color-danger: #f00; }`;
const { classes, css } = await build({ themeCss: theme, tailwindDir: tw });
const has = (c) => classes.includes(c);
ok(has("bg-danger") && has("text-danger") && has("border-danger") && has("bg-primary"), "theme colours give bg-, text- and border- classes");
ok(has("text-white") && has("bg-black"), "white and black exist although the theme has neither");
ok(!has("bg-danger-600") && !has("bg-primary-hover"), "numbered shades and hover states stay out of the list");
ok(!has("text-bg-surface") && has("bg-bg-surface") && has("text-text-secondary"), "a surface is not a text colour, a text token is");
ok(has("rounded-md") && has("text-lg") && has("px-4") && has("flex") && has("justify-between") && has("hover:bg-danger"), "radius, text size, spacing, layout and hover are there");
ok(!classes.some((c) => /[\[\]()#]/.test(c)), "no arbitrary values such as w-[13px] or bg-[url(...)]");
ok(classes.every((c) => /^[A-Za-z0-9_:/.-]+$/.test(c)), "every name is plain");
ok(classes.every((c) => css.includes("." + c.replace(/[^a-zA-Z0-9_-]/g, "\\$&") + " ") || css.includes("." + c.replace(/[^a-zA-Z0-9_-]/g, "\\$&") + ":") || css.includes("." + c.replace(/[^a-zA-Z0-9_-]/g, "\\$&") + ",") || css.includes("." + c.replace(/[^a-zA-Z0-9_-]/g, "\\$&") + "{")), "the CSS has a rule for every listed class");
ok(!/data-theme|--color-danger:\s*#f00/.test(css), "rules outside @theme in the theme file are not copied into the CSS");
ok(/background-color:\s*var\(--color-danger\)/.test(css), "colours stay variables, so the host's theme switch still works");
ok(!/url\s*\(/.test(css), "no url() in the CSS");
ok(/@layer components \{/.test(css) && !/^\.[a-z]/m.test(css.replace(/@layer components \{[\s\S]*\n\}\n$/, "")), "all rules are inside @layer components, so they never beat the host's own utilities");
ok(candidates(theme).length > classes.length, "candidates Tailwind has no rule for are dropped");
process.exit(fails ? 1 : 0);
