---
title: Run AGUI in your own app
description: Mount a compiled document in a web page, handle navigation, and bring your own components.
group: Tutorials
order: 11
---

# Run AGUI in your own app

You need three things in the page: the **artifact** (from `agui build --strip`), an **implementation** (the components), and the **SDK** (`mount`).

## What you will learn

1. Build the browser SDK once and `mount` a document.
2. Bring your own components.
3. Check documents in the browser, and render the first screen on the server.


## 1. Build the SDK once

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130
./packages/web/build.sh
```

This produces the runtime as WebAssembly (about 114 KB gzipped) in `packages/web/pkg-esm`. A second build, `pkg-esm/full` (about 159 KB), also knows the function `matches`; `mount` loads it by itself for a document that uses it. `packages/web/min` has the same JavaScript without comments and spaces (making it needs [Bun](https://bun.sh)). The `packages/web` folder is the package `@agui/web`. It is not on npm yet: copy the folder or import it by path.

## 2. Mount

```html
<div id="app"></div>
<script type="module">
  import { mount, solidUi } from "./packages/web/index.mjs";

  const artifact = await (await fetch("/counter.artifact.json")).text();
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

How to write one is in [Components: use and create](tutorial-components.md).

**Loading only what a page uses.** An implementation may have a `load(names)` method (not enumerable, so it is not a component). `mount` calls it with the names of the components the artifact draws and waits for it, next to loading the wasm. solidUI's kit uses it to fetch only those components' code. A plain object without `load` works as before.

## 4. Check in the browser too

The compiler also ships as wasm (`packages/web/compiler-esm`, about 315 KB gzipped). That is how the [playground](#/playground) works: the same Rust code as the CLI runs in your tab. Use it to validate a document before mounting when it comes from an untrusted or AI source.

## SSR and CSR

AGUI draws with a Rust runtime (wasm) and a host that makes DOM. There are two ways to get the first screen to the user.

### SSR: the server sends the finished first screen

`agui ssr` runs the artifact once, with the same runtime, and writes the first screen as HTML. The page shows it before any wasm has loaded, which helps first paint and search engines. The browser then mounts the same artifact over it.

```sh
agui build screen.json --registry registry/minimal-ui/manifest.json --strip -o screen.artifact.json
agui ssr screen.artifact.json -o screen.html      # the HTML for <div id="app">
```

```html
<div id="app"><!-- contents of screen.html --></div>
<script type="module">
  import { mount, minimalUi } from "@agui/web";
  const artifact = await (await fetch("/screen.artifact.json")).text();
  // hydrate: build the live UI off-page, keep what the user already did, then swap in one step
  await mount(document.getElementById("app"), artifact, minimalUi, { hydrate: true });
</script>
```

To also keep clicks and typing that happen **before** the wasm has loaded, record them with the 600-byte `early.js`. Put it inline right after the server HTML:

```html
<div id="app"><!-- server HTML --></div>
<script>/* contents of @agui/web/early.js */ AguiEarly(document.getElementById("app"))</script>
```

`hydrate: true` then does four things: it keeps text the user typed, a toggled checkbox and an opened section, it keeps focus and the caret, it swaps the DOM in one step, and it replays the recorded clicks and typing on the live UI. Where the server HTML does not match the artifact (an old page against a new artifact), it is replaced and what was recorded there is dropped, never replayed onto another kind of element. `replace: true` does only the swap.

From Node, call the CLI (`agui ssr -`, artifact on stdin, HTML on stdout) while you build or in your server.

**What it does and does not do**

- It matches the browser. A test mounts 29 Native components in Chrome and compares the DOM with the server HTML.
- It never fetches. A resource that starts on mount shows its loading state in the HTML, and the browser fetches after mounting. The CLI lists those on stderr.
- Text and attributes are escaped, and unsafe image sources are dropped, even from a hand-edited artifact.
- That match is for the Native kit. With solidUI the HTML is what the components say (headings, texts, links, pictures), for search engines and readers with no script; it does not look like the components, so keep it out of sight until they are there. The pages `agui build` writes do have solidUI's look: `agui` draws them with the kit's own code (see [Pages](tutorial-pages.md#the-page-is-there-before-its-script)). They use `takeOver: true`: like `hydrate`, but the live UI is drawn in a hidden copy of the root, which then takes the root's place. It is `root` of what `mount` answers.
- Hydration swaps the DOM instead of reusing the server's elements. State, focus and early input are carried over, but a click that is half done or a text selection starts again.

### CSR: the browser gets everything

Fetch the artifact in the browser and mount it. Use this for screens an agent writes while the user is on the page, or per-user screens.

```js
const artifact = await (await fetch("/screens/dashboard.artifact.json")).text();
const app = await mount(root, artifact, myKit);
// a new artifact arrives:
app.dispose();
await mount(root, nextArtifact, myKit);
```

### Rules for both

- **Check before you mount.** Run `agui check` or `agui build` on the server or in CI, or use the compiler wasm in the browser. Never mount raw agent output.
- **Pin the registry.** The artifact carries the registry version and hash.
- **Inlining the artifact in HTML?** Escape `<` as `\u003c` so a string cannot close the script tag.
- **In a Solid app with the solidUI kit,** server HTML is not available yet; pass the artifact with `getHydrationWriter()` and `takeHydrationValue()` around `<WasmAGUI/>`. See [Use AGUI with solidUI](solidui.md).

## What happens at runtime

The runtime keeps the state. When an event arrives, it runs the actions, marks the bindings that depend on what changed, and sends the host a short list of commands (create, set prop, set text, insert, remove, listen). It does not diff a tree. Updating a counter touches one text node.

## Next

[Registries](registries.md) shows how to publish and pin the registry your app uses. [Use AGUI with solidUI](solidui.md) is a full worked example.
