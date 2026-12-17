# Luna

Language for Universal Native Applications. A versioned JSON UI language that AI agents write, a Rust compiler that checks it against a component registry and tells the agent exactly what is wrong, and a Rust runtime (browser first) that runs the result. The goal: agents build UI easily, without choosing a framework. The framework is the host's choice.

```
prompt -> model -> Luna JSON -> compiler (errors + hints, fix loop) -> artifact -> runtime -> UI in your components
```

Live status, numbers and open work: the "Luna status" artifact (`docs/status.html` is its source). **Architecture, explained from zero: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).** (`docs/architecture.html` is the older decision record; the TypeScript-runtime design is archived in `docs/archive/`.)

## What exists

| Part | Where | State |
|---|---|---|
| Spec 1.0 to 1.5: `visible`, 17 typed expressions, typed arrays, Table, `resources` (https fetch, `fields`, `{state}` in urls), `nav.go`, array state, `each`, `list.*` actions | `spec/`, `tests/conformance` (135 fixtures) | done |
| Compiler: parse, resolve, validate, flat node table, pinned artifact, all errors at once with JSON Pointer and hints | `crates/luna-compiler` | done |
| CLI: `luna check` / `build` (document from a file or stdin `-`, `--json` report), `luna registry check` | `crates/luna-cli` | done |
| Compiler as wasm (browser, Node), same answers as the CLI | `crates/luna-compiler-wasm`, `packages/web/test-compiler.mjs` | done |
| Runtime in Rust: state, fine-grained updates, `visible`, `each`, resources, command buffer; wasm ~112 KB gzip | `crates/luna-runtime` | browser only |
| Browser SDK `@luna/web` (not on npm) | `packages/web` | done |
| Registries: `minimal-ui` (10 components), `solidui` (24), pinned by `#sha256=` links | `registry/`, `docs/REGISTRY.md` | done |
| Agent skill (how to write Luna, JavaScript analogies, common errors) | `skills/luna/SKILL.md` | done |
| Studio: prompt -> UI with the compiler fix loop | `tools/studio/` + solidUI `/luna/studio` | local only |
| MCP server (`luna_language`, `luna_components`, `luna_check`) | `tools/mcp/` | tested at protocol level, not with a real client |
| Agent eval (validity, behaviour on the Rust runtime, prompt arms) | `eval/` | small samples |

Not done: native renderers (Swift/Kotlin), hosted registry, nested `each` and item keys (rows are matched by position), a Chart component, a hosted Studio (needs a backend with an API key), `@luna/web` on npm.

## Try it

```sh
cargo build --release
target/release/luna check spec/examples/counter.broken.json --registry registry/minimal-ui/manifest.json
echo '{"specVersion":"1","root":{"kind":"component","name":"Buton"}}' | target/release/luna check - --registry registry/solidui/manifest.json --json
target/release/luna registry check registry/solidui/manifest.json --examples ../solidUI/src/luna/gallery.json
cargo test                                   # conformance, runtime, CLI, wasm-compiler crate
./packages/web/build.sh                      # runtime + compiler to wasm
node packages/web/test.mjs                   # real Chrome: SDK checks
node packages/web/test-compiler.mjs          # wasm compiler agrees with the Rust compiler on every fixture
node tools/mcp/test.mjs                      # MCP protocol checks
node tools/studio/server.mjs                 # local server for solidUI's /luna/studio
node eval/run.mjs --limit 3                  # agent eval (uses the claude CLI)
node tools/sync-solidui.mjs --to ../solidUI  # refresh what solidUI's /luna pages show
```

## Layout

```
spec/           JSON Schemas, diagnostics codes, examples
registry/       registry manifests (minimal-ui, solidui) + examples and demos for solidui
crates/         luna-types, luna-registry (+ manifest lint), luna-compiler, luna-compiler-wasm, luna-runtime, luna-cli
packages/web/   @luna/web: wasm runtime + DOM host + plain-DOM components, compiler wasm, browser tests
skills/luna/    the agent skill
tests/          conformance fixtures
eval/           agent eval harness, prompts (prompt.mjs), tasks, behaviour scenarios, results
tools/          studio server, MCP server, sync to solidUI, schema check, JS reference preview (no each/resources)
bench/spike/    TS vs Rust/WASM benchmark
docs/           status, architecture, registry guide, priorities
```
