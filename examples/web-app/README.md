# Example web app (src -> dist)

A tiny app built on Luna, to show what a build contains.

```sh
node examples/web-app/build.mjs            # needs target/release/luna and packages/web/pkg-esm (./packages/web/build.sh)
npx serve examples/web-app/dist -s         # any static server with a fallback to index.html
```

- `src/screens/*.json`: the screens. Plain Luna documents, no JavaScript.
- `src/assets/*`: images. Documents refer to them as `/assets/hero.svg`.
- `src/main.mjs`: the only app code (about 15 lines): fetch a screen, `mount` it, route `nav.go`.
- `dist/`: the build output. Screens are compiled by `luna build --strip`, files get a content hash in the name, the Luna host and wasm are copied into `dist/luna/`.

Images: `Image` and `Avatar` accept an `https://` URL or a path on your own site (`/assets/a.png`, `./a.png`). `javascript:`, `data:` and `//host` are refused.
