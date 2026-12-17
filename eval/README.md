# Luna eval

Tests the one assumption the project rests on: **an agent produces good UIs more cheaply and reliably by writing Luna JSON than by writing HTML/Tailwind.**

## Run

```sh
cargo build --release
node eval/run.mjs                         # all 30 tasks, luna + html, model sonnet
node eval/run.mjs --limit 3               # pilot
node eval/run.mjs --model haiku --max-fix 2 --gens luna
```

Uses the `claude` CLI in headless mode (your logged-in account, no API key). Roughly $0.013 (luna) and $0.019 (html) per task at list price with sonnet. Results go to `eval/results/<timestamp>/` (summary.md, results.json, every raw output).

- **luna**: system prompt generated from the registry manifest. Output checked by `luna build`; on errors the diagnostics go back to the model, up to `--max-fix` times.
- **html**: plain HTML + Tailwind CDN. No validator exists, so its "valid" only means a full HTML document came back.

## First run (sonnet, 30 tasks, 2026-12-16)

| | luna | html |
|---|---|---|
| valid on first try | 30/30 | 30/30 (weak check) |
| fix rounds needed | 0 | n/a |
| avg output tokens | 654 | 1,321 |
| avg cost per task | $0.0127 | $0.0192 |
| avg seconds per task | 8.7 | 12.2 |

Output is about half the tokens and a third cheaper than HTML. Input is larger for luna (about 6.0k vs 4.4k tokens, the registry description), already counted in the cost.

## What this run does and does not show

- **The fix loop was never exercised.** Zero errors in 30 tasks, so nothing here says the diagnostics-feedback loop works. The tasks are too easy for the registry (9 components written for them) and the model is strong. Need harder tasks, a weaker model (`--model haiku`), and a registry the prompt does not describe so tidily.
- **"Valid" overstates correctness.** 8 of 30 outputs (contact, greeting, login, newsletter, search, settings, stats-header, wizard) read the typed text with `{"bind": "event.value"}`. The spec defines no such thing, and the validator accepts it because action parameters (`target`, `value`, `op`, `to`) are not validated. The model's guess is consistent, which suggests the spec should define it. Until then a valid document can still be wrong.
- **Quality is not measured.** No renderer exists, so nobody has looked at the UIs. Token and cost savings mean little if the result looks worse.
- **One model, one registry, one run.** No variance estimate. The "react + shadcn" and A2UI-format generators from the plan are not built.
- **Per-call overhead.** The CLI adds a fixed prompt of roughly 600 tokens to every call. It affects both generators equally.

## After the first run

- Action parameters are now defined and validated (see `spec/diagnostics.md`), and `Input.change` declares its `value` payload, so `event.value` is a real part of the spec.
- Re-checking the 30 saved outputs against the stricter validator: 29 pass. `stats-header` fails (`UI3005`): its Refresh button uses `resource.refetch` with no resource, which the model could not have named because the spec had no `resources`. The earlier "valid" result hid that.
- A reference preview renderer exists (`tools/preview`), so screenshots are possible. The eval does not use it yet.

## Next

1. Make tasks harder and rerun with `--model haiku` so the fix loop is actually exercised.
2. Render each valid output with `tools/preview` and the html outputs in Chrome; compare screenshots.
3. Add the react and A2UI generators.

## Behaviour checks (P1, 2026-12-17)

`eval/behaviour.json` holds click/type/assert scenarios for 15 of the 20 stretch tasks (not bar-chart, clock, country-select, gallery, theme-toggle: nothing to drive). `tools/behave.mjs <results dir>` runs them in headless Chrome against the rendered pages; `node eval/run.mjs ... --behave` does render + behave in one go. `--fix-warnings` feeds validator warnings into the fix loop.

Scenarios are written from the task prompt, not from a model's output, and use tolerant regexes (button text, "page text changed", "page text back to start"). Sanity check: the same scenarios score 7/15 on the old spec-1.0 outputs and 15/15 on spec-1.1 outputs, so they do discriminate.

| run | first-try valid | valid after fix loop | behaviour |
|---|---|---|---|
| haiku, spec 1.1, run 1 | 17/20 | 20/20 | 15/15 |
| haiku, spec 1.1, run 2 | 19/20 | 20/20 | 15/15 |
| haiku, spec 1.1, run 3 | 19/20 | 20/20 | 15/15 |
| sonnet, spec 1.1 | 19/20 | 20/20 | 15/15 |
| haiku, spec 1.1, `--fix-warnings` | 18/20 | 20/20 | 15/15 |

Caveats, read these:
- Three scenarios were wrong the first time (two-counters and like assumed counts start at 0; tabs matched a word that appears in another tab's text). Each was verified by reading the model output before changing the scenario. All runs were re-scored with the final scenarios, so the table is consistent, but the scenarios were tuned on these outputs.
- "Passes the scenario" is not "looks good". Visual quality is still unmeasured.
- First-try failures are now specific and cheap to prevent: UI1013 (visible on a fragment, 6x), UI3013 (wrong argument count, 3x), UI1014 (invented field, 1x), UI1001 (bad JSON, 1x). The fix loop repaired every one.
- `--fix-warnings` changed nothing measurable here: warnings appear in only 1-2 outputs per run (UI3010 on clock/bar-chart, which have nothing to change).
- Still one model family, 20 tasks, same author wrote tasks, spec and scenarios.

## solidui registry (P2, 2026-12-17)

`node eval/run.mjs --registry solidui ...` runs the same 20 stretch tasks against `registry/solidui` (23 components) instead of `minimal-ui`. Rendering and behaviour use the reference preview's solidui component set (`tools/preview/render.js`), which is my stand-in for the real Solid kit, not solidUI itself.

| run | first-try valid | after fix loop | behaviour (15 scenarios) |
|---|---|---|---|
| haiku | 16/20 | 20/20 | 15/15 |
| haiku | 20/20 | 20/20 | 15/15 |
| sonnet | 18/20 | 20/20 | 15/15 |

Agents picked the new components where they fit (Checkbox for todo ticks, Modal, Select, Switch, Accordion, Image). First-try failures: UI1014 invented field (4), bad JSON (2); warnings UI3010 on clock/bar-chart.

Scenario revision 4: after the registry changed, three scenarios were fixed because they assumed buttons (todo-check, accordion now also click checkbox labels and `<summary>`) or one input field (form-error types into all inputs and no longer expects an exact "same text" after success). All eight runs on both registries were re-scored with the final scenarios; the spec-1.0 baseline still scores 7/15. Scenarios have now been tuned on these outputs four times, so treat 15/15 as "no regression found", not proof.

## Lists and resources: does telling the model help? (`tasks.lists.json`)

9 tasks (6 list tasks, 3 that fetch data) and `behaviour.lists.json` (scenarios with mocked `fetch`, run on the Rust runtime).
`--prompt` picks how the model is told about arrays, `each`, list actions and resources:

| arm | what the model gets |
|---|---|
| `base` | nothing (the original prompt) |
| `terse` | the facts as a short reference |
| `skill` | `skills/luna/SKILL.md`: JavaScript analogies (`each` is `.map`), where the analogy breaks, two full examples, common errors |

```
node eval/run.mjs --model haiku --tasks-file tasks.lists.json --prompt skill --gens luna --behave --behaviour eval/behaviour.lists.json
node tools/analyze-arms.mjs [--since HH-MM]     # table by model and arm; counts real `each` / `resources` use
node tools/check-skill.mjs                      # every complete document in SKILL.md must compile
```

Results (17 Dec 2026; haiku 2 runs, sonnet 1 run per arm, 9 tasks per run):

| arm | first-try valid | valid after fix loop | behaviour | tasks using `each` (of 7) | using `resources` (of 3) |
|---|---|---|---|---|---|
| base | 5-6/9 haiku, 9/9 sonnet | 8/9, 9/9 | 4-6/9 | 0 | 0 |
| terse | 8-9/9 haiku, 9/9 sonnet | 9/9 | 9/9 | 5 | 3 |
| skill | 9/9 in all 3 runs | 9/9 | 9/9 | 5 | 3 |

What this does and does not show:
- **Telling the model anything at all is what matters.** Without it, no output uses `each` or `resources`. The models fake lists with fixed slots (`t1`..`t5`) and fake loading with hard-coded text, and still pass short behaviour scenarios, which is why `analyze-arms` counts structure and the list scenarios add 6 items (a first version with 2 let a 5-slot fake pass).
- **The analogy-rich skill did not measurably beat the terse reference** on these 9 tasks (both 9/9 behaviour; skill had fewer first-try errors, but the first skill version had 3 of 27 bracket errors that disappeared once its examples were pretty-printed, so some of that gap is formatting, not teaching). Two tasks (a fixed list of 3 items) are legitimately written without `each`, so 5 of 7 is the ceiling in practice.
- **The experiment found three real problems:** the language could not fill two states from one answer (the skill's first advice, "one resource per field", made two requests that could disagree: fixed with `fields`); the scenarios could not tell a fake list from a real one; compact single-line examples make haiku lose track of brackets.
- Caveats: 9 tasks, 1 to 2 runs per cell, only Claude models, scenarios and skill written by the same author, skill examples are in the same shape as some tasks (playlist vs todo).

## Regression check: the 20 stretch tasks with the skill prompt, and the bracket problem

`--prompt skill` on `tasks.stretch.json` (haiku, one run): 17/20 valid first try, 19/20 after fixes, behaviour 14/14 of the tasks that produced a page. One task (`pagination`) never became valid: the JSON was cut by a missing bracket (UI1001) in all 3 attempts. Earlier runs on spec 1.1 were 17-20/20 first try and 20/20 after fixes, so this is at the edge of run-to-run noise (one run, one model).

To see whether the skill causes the bracket errors, 3 tasks x 6 runs, no fix loop (haiku): base prompt 2 of 18 outputs had UI1001, skill prompt 3 of 18 (plus one UI1014). Not distinguishable at this size. The failure is the model writing deeply nested one-line JSON and losing a bracket.

`--indent` adds one sentence to the system prompt ("write the JSON indented with 2 spaces, one property or array item per line"): the same 3 tasks x 6 runs gave 0 of 18 first-try errors. Cost: more output tokens (about 2,100 per task on these 3 tasks; the same tasks without `--indent` were not measured for tokens). Caveat: 18 runs, one model; whether to make it the default is a decision, not yet taken.

## solidUI's /luna pages

`node tools/sync-solidui.mjs --to ../solidUI` regenerates what solidUI's /luna pages show (gallery, list/resource demos, the wasm runtime + DOM host, the skill). Run it after changing the manifest, `registry/solidui/examples.mjs`, `demos.mjs`, the runtime or `SKILL.md`.

## Studio: prompt -> UI (`tools/studio/`)

`tools/studio/generate.mjs` is the eval's generate loop as a library: the model (through the `claude` CLI, no tools) writes a Luna document, the compiler checks it, errors go back for up to 2 fix rounds, the compiled artifact comes out. `tools/studio/server.mjs` serves it on `127.0.0.1:8787` (`POST /generate` streams NDJSON events; only localhost pages may call it; prompts are capped at 2,000 characters; at most 3 at once) and solidUI's `/luna/studio` page uses it. `eval/prompt.mjs` is the system prompt, shared by the eval and Studio (the 12 prompt variants were compared byte for byte before and after moving it).

Checked: one prompt ("todo list with a count") gave a valid document on the first draft, rendered on the Rust runtime in solidUI and worked when clicked, with no console errors. Not checked: the page's display of a failing draft (the fix loop did not trigger in this run), other prompts, and anything outside localhost. A hosted version needs its own backend with an API key kept on the server.
