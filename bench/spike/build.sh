#!/bin/sh
set -e
cd "$(dirname "$0")"
rm -rf dist gen && mkdir -p dist gen
for v in direct:b batched:c; do
  feat=${v%%:*}; name=${v##*:}
  cargo build --release --target wasm32-unknown-unknown --lib --no-default-features --features $feat
  wasm-bindgen --target web --out-dir gen/$name --no-typescript target/wasm32-unknown-unknown/release/uirt_spike.wasm
  cp gen/$name/uirt_spike_bg.wasm dist/$name.wasm
done
bun build ts/a.ts ts/b.ts ts/c.ts ts/bench.ts --outdir dist --target browser --minify --format esm
cp web/index.html dist/index.html
ls -l dist
