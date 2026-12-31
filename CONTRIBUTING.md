# Contributing to AGUI

Thanks for helping. This page is for changing AGUI itself. To **use** AGUI, start with the [README](README.md).

## Set up

You need Rust (stable), Node.js 22.18+ and Google Chrome (for the browser tests). Then:

```sh
git clone https://github.com/Frame-Square/agui.git
cd agui
cargo build --release
cd tools && npm install && cd ..             # the helper tools (ajv, puppeteer-core), once
```

Rebuilding the browser runtime and compiler (wasm) also needs `rustup target add wasm32-unknown-unknown`, `cargo install wasm-bindgen-cli --version 0.2.130` and [Bun](https://bun.sh).

## Check everything

One command runs every check: Rust tests, type checks, the browser tests in Chrome, the docs site, and, when a solidUI checkout sits next to this folder (`../solidUI`), solidUI's AGUI tests (otherwise that step says "skipped"):

```sh
node tools/verify-all.ts          # everything (a few minutes)
node tools/verify-all.ts --fast   # no browser and no solidUI tests (about 1 minute)
```

Run it before you open a pull request. Every step must pass.

## Build and test

```sh
cargo test                                   # conformance (138 fixtures), runtime, CLI, wasm compiler
./packages/web/build.sh                      # runtime + compiler to wasm
node packages/web/test.mjs                   # real Chrome: SDK checks
node packages/web/test-ssr.mjs               # server HTML equals the browser DOM for all 29 Native components; hydration keeps input
node packages/web/test-compiler.mjs          # wasm compiler agrees with the Rust compiler on every fixture
node packages/web/examples/react/test.mjs    # the React host example
node tools/mcp/test.ts                      # MCP protocol checks
node tools/check-skill.ts                   # the examples in the skill compile
node tools/studio/server.ts                 # local prompt-to-preview Studio (uses the claude CLI)
node eval/run.ts --limit 3                  # agent eval (uses the claude CLI)
node tools/sync-solidui.ts --to ../solidUI  # push the wasm runtime, compiler and skill into solidUI
node tools/vendor-solidui.ts --from ../solidUI  # pull solidUI's own registry here as a pinned copy (vendor/solidui)
node tools/pull-solidui.ts --from ../solidUI    # the whole pull: manifest regenerated and copied, kit rebuilt, site data refreshed, then checked that manifest and kit name the same components (writes vendor/solidui/pull.json)
node tools/pull-solidui.ts --check               # only the check, no solidUI checkout needed (verify-all runs it)
node tools/pull-solidui.ts --watch               # pull now, then again whenever solidUI rebuilds its manifest (in solidUI: bun run agui:watch rebuilds it on every save)
```

The helper tools need `cd tools && npm install` once (ajv, puppeteer-core).

## Where things are

```
spec/           JSON Schemas, diagnostics codes, examples
registry/       registry manifests (minimal-ui, solidui) + examples and demos
crates/         agui-types, agui-registry, agui-compiler, agui-compiler-wasm, agui-runtime, agui-cli
packages/web/   @agui/web: wasm runtime + DOM host + plain-DOM components, compiler wasm, React example
skills/agui/    the agent skill
tests/          conformance fixtures
eval/           agent eval harness, prompts, tasks, behaviour scenarios, results
tools/          agent-loop, MCP server, Studio server, sync to solidUI, schema check
bench/spike/    TS vs Rust/WASM benchmark
docs/           architecture, registry guide, priorities, status, README images
```

## What works and what is next

Working: spec 1.0 to 1.5, compiler, CLI, compiler and runtime as wasm, browser SDK, two registries plus a React example, agent skill, MCP server, agent loop, local Studio, eval harness, docs site and playground in solidUI.

Not done: native renderers (Swift, Kotlin), a hosted registry and hosted Studio, nested `each` and item keys (rows are matched by position), a Chart component, POST requests, `@agui/web` on npm, a release on crates.io (today: `cargo install --git`), ready-made binaries (`.github/workflows/release.yml` builds them when a `v*` tag is pushed; no tag yet).

To understand how the parts fit together, read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): every part explained from zero.
