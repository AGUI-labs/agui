#!/usr/bin/env node
// One command that runs every check AGUI has, in order, and prints one table. Run it after every task.
//
//   node tools/verify-all.ts            everything (about 3 to 5 minutes: it opens a real browser)
//   node tools/verify-all.ts --fast     no browser, no solidUI tests (about 1 minute)
//   node tools/verify-all.ts --json     the table as JSON on the last line, for another program
//
// Exit code 0 only when every step passed. A step that cannot run here (solidUI not next to this repo) is "skipped", never "passed".
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const solidui = path.resolve(root, "../solidUI");
const fast = process.argv.includes("--fast"), asJson = process.argv.includes("--json");
const bin = "target/release/agui";
/** A step: its name, the command, its arguments, and where it runs (this repo when left out). */
type Step = [name: string, cmd: string, args: string[], cwd?: string];
const node = (f: string): [string, string[]] => ["node", [f]];

const steps: Step[] = [
  ["rust: build release binary", "cargo", ["build", "--release", "-q"]],
  ["rust: all crate tests", "cargo", ["test", "-q", "--workspace"]],
  ["web: the small JS files in the agui binary are made from the current sources", "node", ["tools/small-js.ts", "--check"]],
  ["web: element attribute rules (Rust = JS)", ...node("packages/web/test-attrs.mjs")],
  // the SDK stays plain JS; strict tsc reads its JSDoc (and index.d.ts). Needs `npm install` in packages/web once.
  ["web: SDK type check (strict tsc, JSDoc)", "packages/web/node_modules/.bin/tsc", ["-p", "packages/web"]],
  // the tools written in TypeScript (MCP server, pull and sync scripts, newer tests): Node runs them as they are, tsc checks them. Needs `npm install` in tools once.
  ["tools: TypeScript type check (strict tsc)", "tools/node_modules/.bin/tsc", ["-p", "tools"]],
  // the docs site's browser code stays JS too: site/tsconfig.json checks its JSDoc (with the tools' tsc)
  ["site: browser code type check (strict tsc, JSDoc)", "tools/node_modules/.bin/tsc", ["-p", "site"]],
  ["web: server render", ...node("packages/web/test-ssr.mjs")],
  ["web: the page is on the screen before its script and the live one takes its place unseen, every component and template (Chrome)", ...node("packages/web/test-first-html.mjs")],
  ["web: the words of a page in its HTML, against the real components; JavaScript off; 404 and sitemap (browser)", ...node("packages/web/test-words.mjs")],
  ["web: component mapping", ...node("packages/web/test-mapping.mjs")],
  ["web: host and runtime", ...node("packages/web/test.mjs")],
  ["web: component sets on null props and late placeholders (browser)", ...node("packages/web/test-impl-edges.ts")],
  ["web: layout engine in the browser", ...node("packages/web/test-layout.mjs")],
  ["web: registry components in layout rectangles", ...node("packages/web/test-layout-components.mjs")],
  ["web: picture to engine tree and document", ...node("packages/web/test-layout-picture.mjs")],
  ["web: layout engine overflow, stacking, hit test, patches, stack and grid (browser)", ...node("packages/web/test-layout-engine-m6-m10.mjs")],
  ["web: document placement = layout engine", ...node("packages/web/test-layout-document.mjs")],
  ["web: form checks with a message per rule (compile, kit, browser)", ...node("packages/web/test-form-checks.mjs")],
  ["web: POST and mutations end to end (compile, kit, mock server, browser)", ...node("packages/web/test-mutations.mjs")],
  ["web: text scales with its frame (textScale, browser)", ...node("packages/web/test-layout-textscale.mjs")],
  ["site: preview answers POST from the demo mocks (browser)", ...node("site/test-preview-send.mjs")],
  ["web: a Button is readable in any Box, theme and preset; accent recolours it (browser)", ...node("packages/web/test-button-contrast.mjs")],
  ["registry: solidUI manifest and kit describe the same components, from one pull", "node", ["tools/pull-solidui.ts", "--check"]],
  ["web: every registry component's text is readable on its background in all themes (browser)", ...node("packages/web/test-component-contrast.mjs")],
  ["web: Box font, three-colour gradient and pattern in real Chrome", ...node("packages/web/test-box-look.mjs")],
  ["cli: agui init and agui dev make a working starter project (Chrome)", ...node("packages/web/test-starter.mjs")],
  ["cli: the developer tools of agui dev: errors, server calls, reactivity graph, components, events (Chrome)", ...node("packages/web/test-devtools.mjs")],
  ["cli: the data API's query: search, filter, sort a list from data/ on a page, the editor changes one item (Chrome)", ...node("packages/web/test-data-query.mjs")],
  ["cli: Tailwind built in, no npm: breakpoints, hover, dark:, the kit's look kept, live on save, build and start (Chrome)", ...node("packages/web/test-tailwind.mjs")],
  ["cli: the theme (solidUI's, Tailwind's colours), class and style on components, and their sections in the editor (Chrome)", ...node("packages/web/test-theme.mjs")],
  ["web: class and style on a component: kept when it changes, overlapping declarations, !important (Chrome)", ...node("packages/web/test-dress.mjs")],
  ["web: a project with one screen: Tailwind in dev and build, a mistake in agui.json shows at once (Chrome)", ...node("packages/web/test-one-page.mjs")],
  ["web: dragging parts in the screen editor (browser)", ...node("packages/web/test-editor-drag.mjs")],
  ["web: what is inside a part, and lists, in the screen editor (browser)", ...node("packages/web/test-editor-inside.mjs")],
  ["cli: the screen editor: change, add, move, delete, refused changes, undo in agui dev; login and changes in agui start --edit (Chrome)", ...node("packages/web/test-editor.mjs")],
  ["web: object state (fields read and changed one at a time) in Chrome", ...node("packages/web/test-object-state.mjs")],
  ["web: list and object event payloads (table selection, upload) with the solidUI kit in Chrome", ...node("packages/web/test-event-payloads.mjs")],
  ["web: resource mergeBy keeps rows the user adds or edits while the list loads, in Chrome", ...node("packages/web/test-resource-merge.mjs")],
  ["web: the resource cache (like TanStack Query): shown at once, keep, one request per URL, refetch, mutations make answers old, in Chrome", ...node("packages/web/test-query-cache.mjs")],
  ["web: nested state (Footer columns with their links from state, nested object fields) with the solidUI kit in Chrome", ...node("packages/web/test-nested-state.mjs")],
  ["web: before / after / matches (date range and code pattern errors, Save disabled) in Chrome", ...node("packages/web/test-date-pattern.mjs")],
  ["web: Stack is layers (solidUI kit and plain DOM): front child placed by align inside the back one; Column still vertical, in Chrome", ...node("packages/web/test-stack-layers.mjs")],
  ["web: Navbar and Hero buttons are readable in any theme, preset and Box (browser)", ...node("packages/web/test-landing-buttons.mjs")],
  ["web: wasm compiler = CLI", ...node("packages/web/test-compiler.mjs")],
  ["skill: examples compile", ...node("tools/check-skill.ts")],
  ["docs: home page examples compile, links between pages work on GitHub and the site", ...node("tools/check-docs.ts")],
  ["picture skill: every component it names exists", ...node("tools/check-image-skill.ts")],
  ["skill: registry skill", ...node("tools/check-registry-skill.ts")],
  ["schemas validate", ...node("tools/validate-schemas.ts")],
  ["registry: solidui check", bin, ["registry", "check", "vendor/solidui/manifest.json"]],
  ["registry: minimal-ui check", bin, ["registry", "check", "registry/minimal-ui/manifest.json"]],
  ["mcp: server tools", ...node("tools/mcp/test.ts")],
  ["mcp: the solidui registry read live from solidUI's manifest (path, https link, fallback)", ...node("tools/mcp/test-live.ts")],
  ["tools: model benchmark (stub model)", ...node("tools/test-bench.mjs")],
  ["tools: theme tokens", ...node("tools/test-theme-tokens.mjs")],
  ["tools: registry import", ...node("tools/test-registry-import.mjs")],
  ["tools: tailwind classes", ...node("tools/test-tailwind-classes.mjs")],
  ["site: build", ...node("site/build.ts")],
];
if (!fast) {
  steps.push(["site: every page has its own address and file, links open in place (browser)", ...node("site/test-pages.mjs")]);
  steps.push(["site: AI playground end to end (browser)", ...node("site/test-ai.mjs")]);
  steps.push(["site: every registry component preview draws (browser)", ...node("site/test-previews.mjs")]);
  steps.push(["solidUI: agui tests", "bunx", ["vitest", "run", "src/agui"], solidui]);
}

const rows: { name: string; status: "pass" | "FAIL" | "skipped"; ms: number; note: string }[] = [];
for (const [name, cmd, args, cwd] of steps) {
  const dir = cwd || root;
  if (!fs.existsSync(dir)) { rows.push({ name, status: "skipped", ms: 0, note: `${dir} not found` }); console.log(`skip  ${name}`); continue; }
  const t0 = Date.now();
  // a step that opens a real browser can time out when the machine is busy (card b1): it gets one more try, and the table says so
  const usesBrowser = /test-(ssr|words|layout|layout-components|layout-document|form-checks|mutations|layout-textscale|button-contrast|component-contrast|landing-buttons|preview-send|ai|previews)\.mjs|packages\/web\/test\.mjs/.test(args.join(" "));
  const attempt = () => {
    const r = spawnSync(cmd, args, { cwd: dir, encoding: "utf8", maxBuffer: 256 << 20, timeout: 15 * 60 * 1000 });
    const out = `${r.stdout || ""}${r.stderr || ""}`;
    // some of our test scripts print FAIL lines and still exit 0 in older versions: treat a FAIL line as a failure too
    const failLines = out.split("\n").filter((l) => /^(FAIL|not ok)\b/i.test(l.trim()));
    return { r, out, failLines, ok: r.status === 0 && !failLines.length && !r.error };
  };
  let a = attempt(), retried = false;
  if (!a.ok && usesBrowser) { retried = true; console.log(`retry ${name}: failed once, trying again (a browser step can time out under load)`); a = attempt(); }
  const { r, out, failLines, ok } = a;
  rows.push({ name, status: ok ? "pass" : "FAIL", ms: Date.now() - t0, note: ok ? (retried ? "passed on the second try" : "") : (failLines[0] || out.trim().split("\n").slice(-6).join(" | ") || String(r.error || "")).slice(0, 400) });
  console.log(`${ok ? "pass" : "FAIL"}  ${name}  (${((Date.now() - t0) / 1000).toFixed(1)}s)${retried && ok ? "  [passed on the second try]" : ""}`);
  if (!ok) console.log(out.trim().split("\n").slice(-12).map((l) => "      " + l).join("\n"));
}

const failed = rows.filter((r) => r.status === "FAIL"), skipped = rows.filter((r) => r.status === "skipped");
console.log(`\n${rows.length - failed.length - skipped.length} passed, ${failed.length} failed, ${skipped.length} skipped${fast ? " (fast: browser and solidUI steps not run)" : ""}`);
for (const f of failed) console.log(`  FAILED: ${f.name}: ${f.note}`);
if (asJson) console.log(JSON.stringify({ fast, passed: rows.length - failed.length - skipped.length, failed: failed.length, skipped: skipped.length, rows }));
process.exit(failed.length ? 1 : 0);
