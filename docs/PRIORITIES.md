# Luna priorities (17 December 2026)

Order is by what most reduces the risk that the whole idea is wrong, then by what unblocks later work.

## What the evidence says

| Run | Result |
|---|---|
| sonnet, 30 easy tasks | 30/30 valid first try, half the output tokens of HTML, no fix loop used |
| haiku, 20 stretch tasks | 14/20 valid first try, all 20 valid after the fix loop (1.3 calls on average) |
| Re-check with state lints | At least 5 outputs are valid but wrong: `toggle-panel` (panel always visible), `todo-check` (ticks do nothing), `password-strength` and `clock` (label never changes), `product` (state never shown) |

So the diagnostics loop works (errors are mostly `UI3005`, action parameters, and get fixed in one round). The real problem is different: **the language cannot express common interactive UI**, so the model fakes it and the validator still says "valid".

## P0 (DONE 2026-12-17): make the spec expressive enough (blocks the core claim)

Result: spec 1.1 has `visible`, 17 typed expression functions, expression-valued props (`disabled`), and rejects unknown node fields (UI1014). Haiku on the 20 stretch tasks went from 14/20 to 20/20 valid on the first try, and the outputs for toggle-panel, tabs and password-strength read as genuinely working. Caveats: spec and prompt changed together, one run, one model; five of the eight behaviour tasks were only smoke-tested. Known gap: an expression used for an enum prop (e.g. `variant`) is not checked against the enum.

Missing today. The stretch tasks keep running into it (I read toggle-panel, tabs and clock outputs closely; the other tasks below are inferred from their wording, not inspected): conditional rendering (`visible` on a node), derived values (compare, add/subtract, length, concatenate, if), state-driven props (`disabled`). Keep the set small and typed, no code strings.
Done when: the stretch tasks that need them (toggle-panel, tabs, line-total, password-strength, qty-min, stepper-wizard, form-error, char-count) can be written correctly and the validator can reject the wrong versions.

## P1 (DONE 2026-12-17, see eval/README.md): make the eval measure behaviour, not only validity

Result: 15 scenarios run in headless Chrome; haiku x3 and sonnet x1 on spec 1.1 all pass 15/15 after the fix loop (first-try valid 17-19/20). The same scenarios score 7/15 on spec-1.0 outputs. Caveat: scenarios were corrected three times after reading outputs; five tasks have no scenario.

- Per-task interaction checks run in the preview (click, type, assert text), starting with the 8 tasks above.
- Feed warnings (`UI3009`, `UI3010`) back into the fix loop and see whether the model repairs the fakes.
- Rerun on sonnet and haiku. Already built: the gallery and screenshots (`--render`).

## P2 (PARTLY DONE 2026-12-17): registry coverage

Done: `registry/solidui` is 23 components with a drift-checked mapping to solidUI's catalog (`build.mjs`), written to `solidUI/public/luna/manifest.json` (not deployed, not committed); preview has a stand-in implementation; eval on it: haiku 16/20 and 20/20, sonnet 18/20 first try, all 20/20 after fix loop, behaviour 15/15. Finding: the 90-entry catalog is a Solid API, not a JSON contract, so a generated manifest would be wrong; the manifest is curated and the catalog only audits it. Not done: the real Solid kit, Table/Chart/Tabs-with-panels (need typed array props in the spec), deploy.

Stretch tasks asked for Checkbox, Select, Tabs, Dialog, Table, Image, Chart. Registry is data, so this is cheap, but it only matters once P0 lands (Tabs and Dialog need conditional rendering).

## P3: settle the strategy questions with data

- **Decided for now: the registry is a direct link to a manifest file** (any static host), pinned by `#sha256=`. No hosted registry service yet. First real registry: solidUI, at `https://solid-ui-eta.vercel.app/luna/manifest.json` (deployed; file is in `solidUI/public/luna/manifest.json`). Open: does an agent do better with the manifest fetched by link than pasted in the prompt? (Eval variant.)
- A2UI compatibility: adapter or wire format. Decide after P0, because the spec shape may change.

## P4 (first slice DONE 2026-12-17: Solid kit in solidUI/src/luna, 17/23 components, 8 tests):  Rust runtime, signals, SDKs, hosted registry, native renderers

Wait for P0. The runtime's semantics (when a node exists, what recomputes) come straight from conditionals and expressions, so building it first means rebuilding it. Order after P0: runtime core (tree, signals, patch) -> `renderer-web-batched` -> TS SDK -> Swift/Kotlin SDKs -> hosted registry service (only if direct links stop being enough).

## Not now

Multi-platform renderers, binary artifacts, plugin sandboxing, benchmarks against React and Solid.
