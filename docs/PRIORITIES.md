# Luna priorities (17 December 2026)

The product goal: **AI agents build UI easily**, and when they get it wrong they are told exactly what to fix. Order is by what most reduces the risk that the idea is wrong, then by what unblocks the next thing. Live numbers are in the status artifact (`docs/status.html`); this file is the order and the reasons.

## Done, and what the evidence says

| Milestone | Result | Caveat |
|---|---|---|
| Spec expressive enough (1.1: `visible`, expressions) | haiku on 20 stretch tasks 14/20 -> 17-20/20 valid first try | spec and prompt changed together; one model |
| Eval measures behaviour, not only validity | 15 scenarios in headless Chrome; old outputs 7/15, new 15/15 | scenarios corrected after reading outputs |
| Registry as a pinned link, framework-neutral; solidui registry (24 components); Table (1.2) | eval on it: all tasks valid after the fix loop | catalog is a Solid API, so the manifest is curated, not generated |
| Rust runtime + wasm + browser SDK | 10k-node mount equals a JS reference (~60 ms), burst slower (12 vs 9 ms); 5,000-row list edits cost O(rows) | speed is not the reason for Rust: one core with validation |
| Resources, `nav.go`, arrays, `each`, list actions (1.3, 1.4), `fields` and `{state}` urls (1.5) | 135 conformance fixtures, 29 runtime tests, 20 browser checks | rows matched by position |
| Agent skill + prompt arms | telling the model anything at all is what matters; skill = short reference on 9 tasks | 1-2 runs per cell, Claude models only, same author wrote skill and scenarios |
| Studio (prompt -> UI), playground (wasm compiler), Solid kit on the Rust runtime | 6/6 prompts valid on the first draft; all 24 components render identically on both engines | Studio is local only; "valid" is not "right" |
| `luna check --json` object + stdin, `luna registry check`, MCP server | CLI, wasm-parity (135 fixtures) and MCP protocol tests | MCP not tried with a real client |

## Next, in order

1. **Decide the Luna position and test it.** The claim "a UI protocol beats agents writing HTML/React directly" is untested on safety, multi-platform and fix-loop value; we only measured validity and cost. Add those comparisons to the eval before building more.
2. **Hosted Studio.** A backend route with the model API key on the server (the local server uses your logged-in CLI). Needed before anyone but you can use it. Decide the model, rate limits and where it runs.
3. **Make `--indent` the default prompt** (0 of 18 lost brackets vs ~4 of 18) after measuring its token cost on the same tasks.
4. **Language gaps, each needs a design decision:**
   - Nested `each` and item `key`. They share one prerequisite: object items with an array field. That changes the item type system (compiler, runtime coercion, resources extraction). Workaround today: flatten, rows match by position.
   - Chart component: registry data + kit + plain-DOM implementation; changes the manifest hash (redeploy).
5. **`@luna/web` and the compiler on npm**, then `luna init`. Needs a version and name decision.
6. **Real MCP client test** (Claude Desktop or Claude Code), then publish instructions.
7. **Later:** native renderers (Swift/Kotlin), hosted registry, plugin sandboxing, benchmarks against React and Solid, binary artifact.

## Yours, not mine

Commit and deploy solidUI (new manifest hash `1158db4e...` is live-compatible; `gallery.json`, `/luna/*` pages), decide whether `/luna/*` goes to production (prerender list is static). The name **Luna is final** (decided by the owner); still to choose: npm scope/package names, domain, GitHub org (the name is also used by an unrelated crypto token and the plain `luna` / `luna-ui` npm names are taken).
