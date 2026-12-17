#!/bin/sh
# Builds the Luna runtime to wasm and generates the JS glue (no-modules, so a page can inline it).
set -e
cd "$(dirname "$0")/../.."
cargo build --release --target wasm32-unknown-unknown -p luna-runtime --features wasm --lib
rm -rf packages/web/pkg && mkdir -p packages/web/pkg
wasm-bindgen --target no-modules --no-typescript --out-dir packages/web/pkg target/wasm32-unknown-unknown/release/luna_runtime.wasm
ls -l packages/web/pkg
gzip -c packages/web/pkg/luna_runtime_bg.wasm | wc -c | awk '{print "wasm gzip bytes:", $1}'
# ES module build for the SDK (npm / bundlers)
rm -rf packages/web/pkg-esm && mkdir -p packages/web/pkg-esm
wasm-bindgen --target web --out-dir packages/web/pkg-esm target/wasm32-unknown-unknown/release/luna_runtime.wasm
# The compiler for JavaScript hosts (playground, Studio checks): packages/web/compiler-esm
cargo build --release --target wasm32-unknown-unknown -p luna-compiler-wasm --features wasm --lib
rm -rf packages/web/compiler-esm && mkdir -p packages/web/compiler-esm
wasm-bindgen --target web --out-dir packages/web/compiler-esm target/wasm32-unknown-unknown/release/luna_compiler_wasm.wasm
gzip -c packages/web/compiler-esm/luna_compiler_wasm_bg.wasm | wc -c | awk '{print "compiler wasm gzip bytes:", $1}'
