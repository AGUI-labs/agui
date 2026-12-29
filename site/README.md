# AGUI documentation site

A static website with the whole documentation: install, tutorials, reference, connecting AI agents and external registries, a page for each of the 24 components, and a playground. Every example is editable and runs on the **real** compiler and runtime (both Rust, compiled to wasm), in the browser, with no server.

```sh
./packages/web/build.sh     # once: builds the wasm runtime and compiler (see the main README for the tools it needs)
node site/build.ts         # writes site/dist
node site/serve.ts         # http://localhost:4300   (node site/serve.ts 8080 for another port)
```

`site/dist` is plain static files (about 20 MB, a page is 60 to 240 KB). Host it anywhere: GitHub Pages, Netlify, Vercel, S3, nginx. Every page is a file of its own (`/introduction` is `introduction/index.html`), so no server rewrite rules are needed; the host must serve the site at the top of its address, and `404.html` for an address that is not there. The old `#/page` addresses go to the new ones. Set `SITE_URL` when the site is hosted somewhere else: it is in the canonical links, `sitemap.xml` and `llms.txt`. It must be served over http(s), not opened as a `file://` page, because browsers do not load wasm from files.

| Path | What it is |
|---|---|
| `content/*.md` | The pages. Frontmatter: `title`, `description`, `group`, `order`. A fenced block starting with `agui-live` becomes an editable example (`mock=weather` picks a fake API) |
| `data/` | `manifest.json` (the registry), `gallery.json` (one example per component), `lists.json` (list and API demos). Refresh them with `node tools/sync-site.ts` (it pulls solidUI's registry into `vendor/solidui` first) |
| `src/` | `style.css` and `app.js` (routing, live examples, playground) |
| `build.ts`, `serve.ts` | Build and local server |

The same pages also exist inside solidUI at `/agui-docs`. `site/content` is the copy that ships with AGUI.

## Previews use the real solidUI components

`kit/agui-kit.js` and `kit/agui-kit.css` are a standalone build of solidUI's Solid kit (about 200 KB gzip). Each preview is an iframe (`src/preview.html`) that loads it with the AGUI runtime. The steps to rebuild the kit are on the "Use AGUI with solidUI" page. `node tools/sync-site.ts` rebuilds it, and refreshes `data/` (manifest, gallery, lists, solidUI catalog), in one go; `node site/test-previews.mjs` checks that every registry component draws.

## Two component sets

The sidebar has two accordions (opening one closes the other): **solidUI** (all components of the solidUI library (89 entries now) in six categories, taken from solidUI's own catalog in `data/solid-catalog.json`; the ones in the AGUI registry, 73 today, also run live) and **Native** (29 AGUI components drawn with plain DOM, `src/native.css`). Every component page has JSON / Catalog / Preview Catalog tabs, Import, Details & Behavior and API & Props. Components without an AGUI registry entry show their real import, notes and props and say so. There is also a Benchmarks page (numbers from `eval/` and `tools/bench-runtime.ts`) and a Playground. Refresh the catalog with `bun` from solidUI's `src/inspector/catalog.ts`.
