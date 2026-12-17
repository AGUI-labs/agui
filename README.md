# Luna

Language for Universal Native Applications. A versioned JSON UI language that AI agents write, a compiler that validates it against a component registry, and (later) one Rust runtime with thin per-language SDKs.

Priorities: [`docs/PRIORITIES.md`](docs/PRIORITIES.md). Architecture and decisions: [`docs/architecture.html`](docs/architecture.html) (also `docs/ARCHITECTURE.md`, which predates the Rust-core decision).

## Status

Step 0 to 3 of the build order. Working now:

- `spec/`: JSON Schemas for the UI spec and registry manifest, diagnostics codes.
- `crates/luna-compiler`: parse, resolve against a registry manifest, validate, lower to a flat node table, emit a pinned artifact. Collects all errors; no panics.
- `crates/luna-cli`: `luna check` and `luna build`.
- `registry/minimal-ui` (9 components, used by the eval) and `registry/solidui` (23 components, built by `registry/solidui/build.mjs`, which also writes the copy in the solidUI repo at `public/luna/manifest.json`).
- `docs/REGISTRY.md`: how anyone writes their own registry (manifest + implementation in any framework).
- Registry by direct link: `luna check doc.json --registry https://host/manifest.json#sha256=<hex>`. https only (http for localhost), pin check, 1 MiB cap, on-disk cache, `--offline`. A document can also name its registry in `meta.registry`.
- `tests/conformance`: 30 fixtures every implementation must pass.
- `tools/preview`: reference web preview. Renders a compiled artifact in the browser with working state and actions (`node tools/preview/preview.mjs spec.json out.html`). A dev tool, not the Rust runtime.
- `tools/validate-schemas.mjs`: checks the JSON Schemas agree with the compiler (ajv).
- `eval/`: agent eval harness (`node eval/run.mjs`), first results in `eval/README.md`.
- `bench/spike`: the TS vs Rust (WASM) benchmark spike from the architecture doc.

Not built: the Rust runtime, signals, native renderers, SDKs, hosted registry. (The preview renderer is a stand-in so you can see output.)

## Try it

```sh
cargo build --release
target/release/luna build spec/examples/counter.json --registry registry/minimal-ui/manifest.json -o /tmp/counter.artifact.json
target/release/luna check spec/examples/signup.json --registry registry/minimal-ui/manifest.json   # visible, expressions, disabled
target/release/luna check spec/examples/counter.broken.json --registry registry/minimal-ui/manifest.json
cargo test
(cd tools && npm install && node validate-schemas.mjs && node preview/test.mjs)   # schema check + browser test
node eval/run.mjs --limit 3                                                         # agent eval (uses the claude CLI)
```

## Layout

```
spec/           JSON Schemas, diagnostics, examples
registry/       registry manifests (metadata only)
crates/         luna-types, luna-registry, luna-compiler, luna-cli
tests/          conformance fixtures
eval/           agent eval harness and results
tools/          schema check, reference web preview
bench/spike/    TS vs Rust/WASM benchmark
docs/           architecture
```
