// node tools/test-theme-tokens.mjs : the Tailwind theme reader, and what the compiler does with a token prop.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { applyTokens, fromTailwindConfig, parseThemeCss, readTheme } from "./theme-tokens.mjs";
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const bin = path.join(root, "target/release/agui");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agui-theme-"));

// Tailwind v4 CSS
const css = `/* theme */ @import "tailwindcss";
@theme {
  /* surfaces */ --color-primary-600: #2563eb; --color-danger: oklch(0.6 0.2 25);
  --color-bad: url(https://evil.example/x.png);
  --radius-md: 8px; --spacing-4: 1rem; --ease-out: cubic-bezier(0,0,.2,1);
}
@theme inline { --color-surface: var(--surface); }
.not-theme { --color-ignored: red; }`;
const t = parseThemeCss(css);
ok(t.tokens["color.primary-600"] === "#2563eb" && t.tokens["color.danger"] === "oklch(0.6 0.2 25)" && t.tokens["radius.md"] === "8px" && t.tokens["space.4"] === "1rem", "v4 CSS: colors, radius and spacing are read, comments are skipped");
ok(t.tokens["color.surface"] === "var(--surface)", "@theme inline is read too");
ok(!("color.ignored" in t.tokens) && !("color.bad" in t.tokens), "variables outside @theme and values with url() are not taken");
ok(t.skipped.ease === 1 && t.skipped.color === 1, "what was left out is counted: " + JSON.stringify(t.skipped));

// Tailwind v3 config (nested colors, DEFAULT, extend, fontSize tuple)
const c = fromTailwindConfig({ theme: { colors: { white: "#fff", brand: { DEFAULT: "#09f", 500: "#0af", "hover": "#08e" } }, extend: { colors: { danger: "#e11" }, borderRadius: { xl: "12px" }, fontSize: { sm: ["14px", "20px"] } } } });
ok(c.tokens["color.brand"] === "#09f" && c.tokens["color.brand-500"] === "#0af" && c.tokens["color.danger"] === "#e11" && c.tokens["radius.xl"] === "12px" && c.tokens["text.sm"] === "14px", "v3 config: nested colors flatten to brand-500, DEFAULT is the plain name, extend and tuples work");
const cfgFile = path.join(dir, "tailwind.config.mjs");
fs.writeFileSync(cfgFile, "export default { theme: { extend: { colors: { danger: '#e11' } } } };");
ok((await readTheme(cfgFile)).tokens["color.danger"] === "#e11", "a config file is loaded from disk");
let threw = false; try { await readTheme(path.join(dir, "theme.txt")); } catch { threw = true; }
ok(threw, "any other file type is refused");

// apply to a manifest, then registry check and the compiler
const base = JSON.parse(fs.readFileSync(path.join(root, "registry/minimal-ui/manifest.json"), "utf8"));
const m = JSON.parse(JSON.stringify(base));
const r = applyTokens(m, t.tokens, { group: "color", only: ["primary-", "danger"], apply: ["Button.color"] });
ok(r.set[0] === "Button.color" && m.components.Button.props.color.tokens === "color" && JSON.stringify(m.components.Button.props.color.enum) === '["primary-600","danger"]', "--apply sets a token prop whose enum is the chosen names");
ok(base.components.Button.props.color === undefined, "the original manifest object was not touched by the copy");
let nothing = false; try { applyTokens(JSON.parse(JSON.stringify(base)), t.tokens, { group: "color", only: ["zzz"], apply: ["Button.color"] }); } catch { nothing = true; }
ok(nothing, "no name left after --only: refused, not an empty enum");
let unknown = false; try { applyTokens(JSON.parse(JSON.stringify(base)), t.tokens, { apply: ["Nope.color"] }); } catch { unknown = true; }
ok(unknown, "a component that is not in the manifest is refused");
const mf = path.join(dir, "m.json"); fs.writeFileSync(mf, JSON.stringify(m));
const chk = spawnSync(bin, ["registry", "check", mf, "--json"], { encoding: "utf8" });
ok(chk.status === 0, "agui registry check accepts the manifest with tokens");
const doc = (color) => JSON.stringify({ specVersion: "1", root: { kind: "component", name: "Button", props: { label: "Sign up", color } } });
const run = (color) => spawnSync(bin, ["check", "-", "--registry", mf, "--json"], { input: doc(color), encoding: "utf8" });
ok(run("danger").status === 0 && run("primary-600").status === 0, "the compiler accepts a name from the theme");
const bad = JSON.parse(run("#ff0000").stdout);
ok(bad.errors === 1 && bad.diagnostics[0].hint.allowed.includes("danger"), "a hex value is an error that lists the real names, which the model can fix from");
ok(run("red-500").status === 1, "a name that is not in the theme is an error");

// the registry check catches an enum that drifted from the theme
const drift = JSON.parse(JSON.stringify(m)); drift.components.Button.props.color.enum.push("hotpink");
fs.writeFileSync(mf, JSON.stringify(drift));
const d = spawnSync(bin, ["registry", "check", mf], { encoding: "utf8" });
ok(d.status === 1 && /hotpink/.test(d.stdout + d.stderr), "an enum value that is not a theme token fails agui registry check");

// the real solidUI theme, if it is next to this repo
const real = "/Users/shekhars/Documents/Projects/solidUI/src/styles/theme.css";
if (fs.existsSync(real)) { const x = parseThemeCss(fs.readFileSync(real, "utf8")); ok(Object.keys(x.tokens).filter((k) => k.startsWith("color.")).length > 50 && x.tokens["color.danger"], "solidUI's real theme.css: its colors are read"); }
fs.rmSync(dir, { recursive: true, force: true });
console.log(fails ? `${fails} FAILED` : "all ok"); process.exit(fails ? 1 : 0);
