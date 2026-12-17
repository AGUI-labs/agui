---
title: Run Luna in your own app
description: Mount a compiled document in a web page, handle navigation, and bring your own components.
group: Tutorials
order: 11
---

# Run Luna in your own app

You need three things in the page: the **artifact** (from `luna build --strip`), an **implementation** (the components), and the **SDK** (`mount`).

## 1. Build the SDK once

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130
./packages/web/build.sh
```

This produces the runtime as WebAssembly (about 112 KB gzipped) in `packages/web/pkg-esm`. The `packages/web` folder is the package `@luna/web`. It is not on npm yet: copy the folder or import it by path.

## 2. Mount

```html
<div id="app"></div>
<script type="module">
  import { mount, solidUi } from "./packages/web/index.mjs";

  const artifact = await (await fetch("/counter.artifact.json")).json();
  const app = await mount(document.getElementById("app"), artifact, solidUi, {
    onNavigate: (to) => router.push(to),   // optional: handle nav.go yourself
  });

  // later: app.dispose();
</script>
```

Serve the folder over http (for example `npx serve .`). wasm does not load from a `file://` address.

| Option | Meaning |
|---|---|
| `onNavigate(to)` | Called by `nav.go`. `#anchor` changes the hash on its own; other targets leave the page unless you handle them here (client-side routing). |
| `fetch` | Your own `fetch`, e.g. to add a fake server in tests. Resources go through it. |
| `wasm` | Where to load the wasm from, if you host it elsewhere. |

## 3. Your own components

`implementation` is an object of `{ ComponentName: contract-function }`. Merge yours over a ready set:

```js
await mount(root, artifact, { ...solidUi, Rating: myRating });
```

How to write one is in [Components: use and create](/luna-docs/tutorial-components).

## 4. Check in the browser too

The compiler also ships as wasm (`packages/web/compiler-esm`, about 166 KB gzipped). That is how the [playground](#/playground) works: the same Rust code as the CLI runs in your tab. Use it to validate a document before mounting when it comes from an untrusted or AI source.

## What happens at runtime

The runtime keeps the state. When an event arrives, it runs the actions, marks the bindings that depend on what changed, and sends the host a short list of commands (create, set prop, set text, insert, remove, listen). It does not diff a tree. Updating a counter touches one text node.
