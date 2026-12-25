#!/bin/sh
# Builds the AGUI runtime to wasm and generates the JS glue (no-modules, so a page can inline it).
set -e
cd "$(dirname "$0")/../.."
# the runtime: profile "wasm" (opt-level "s", see Cargo.toml), smaller to download
cargo build --profile wasm --target wasm32-unknown-unknown -p agui-runtime --features wasm --lib
rm -rf packages/web/pkg && mkdir -p packages/web/pkg
wasm-bindgen --target no-modules --no-typescript --out-dir packages/web/pkg target/wasm32-unknown-unknown/wasm/agui_runtime.wasm
ls -l packages/web/pkg
gzip -c packages/web/pkg/agui_runtime_bg.wasm | wc -c | awk '{print "wasm gzip bytes:", $1}'
# ES module build for the SDK (npm / bundlers)
rm -rf packages/web/pkg-esm && mkdir -p packages/web/pkg-esm
wasm-bindgen --target web --out-dir packages/web/pkg-esm target/wasm32-unknown-unknown/wasm/agui_runtime.wasm
# The compiler for JavaScript hosts (playground, Studio checks): packages/web/compiler-esm
cargo build --release --target wasm32-unknown-unknown -p agui-compiler-wasm --features wasm --lib
rm -rf packages/web/compiler-esm && mkdir -p packages/web/compiler-esm
wasm-bindgen --target web --out-dir packages/web/compiler-esm target/wasm32-unknown-unknown/release/agui_compiler_wasm.wasm
gzip -c packages/web/compiler-esm/agui_compiler_wasm_bg.wasm | wc -c | awk '{print "compiler wasm gzip bytes:", $1}'
