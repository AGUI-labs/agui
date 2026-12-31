#!/bin/sh
# Builds the AGUI runtime to wasm and generates the JS glue. Two runtimes:
#   pkg-esm/            what a page loads: no layout engine and no regular expressions
#   pkg-esm/full/       everything, for a page that uses the function `matches` (index.mjs picks it) and for layout.mjs
#   pkg/                everything, no-modules, so a page can inline it (tools/preview)
set -e
cd "$(dirname "$0")/../.."
wasm=target/wasm32-unknown-unknown/wasm/agui_runtime.wasm
# profile "wasm": opt-level "z", see Cargo.toml
cargo build --profile wasm --target wasm32-unknown-unknown -p agui-runtime --features wasm --lib
rm -rf packages/web/pkg packages/web/pkg-esm && mkdir -p packages/web/pkg packages/web/pkg-esm/full
wasm-bindgen --target no-modules --no-typescript --out-dir packages/web/pkg $wasm
wasm-bindgen --target web --out-dir packages/web/pkg-esm/full $wasm
cargo build --profile wasm --target wasm32-unknown-unknown -p agui-runtime --no-default-features --features wasm --lib
wasm-bindgen --target web --out-dir packages/web/pkg-esm $wasm
for f in pkg-esm pkg-esm/full; do gzip -c packages/web/$f/agui_runtime_bg.wasm | wc -c | awk -v f=$f '{print f, "wasm gzip bytes:", $1}'; done
# the same JavaScript without its comments and spaces, for the pages agui makes (needs bun)
node tools/small-js.ts
# The compiler for JavaScript hosts (playground, Studio checks): packages/web/compiler-esm
cargo build --release --target wasm32-unknown-unknown -p agui-compiler-wasm --features wasm --lib
rm -rf packages/web/compiler-esm && mkdir -p packages/web/compiler-esm
wasm-bindgen --target web --out-dir packages/web/compiler-esm target/wasm32-unknown-unknown/release/agui_compiler_wasm.wasm
gzip -c packages/web/compiler-esm/agui_compiler_wasm_bg.wasm | wc -c | awk '{print "compiler wasm gzip bytes:", $1}'
