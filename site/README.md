# Luna documentation site

A static website with the whole documentation: install, tutorials, reference, connecting AI agents and external registries, a page for each of the 24 components, and a playground. Every example is editable and runs on the **real** compiler and runtime (both Rust, compiled to wasm), in the browser, with no server.

```sh
./packages/web/build.sh     # once: builds the wasm runtime and compiler (see the main README for the tools it needs)
node site/build.mjs         # writes site/dist
node site/serve.mjs         # http://localhost:4300   (node site/serve.mjs 8080 for another port)
```

`site/dist` is plain static files (about 1 MB). Host it anywhere: GitHub Pages, Netlify, Vercel, S3, nginx. It uses `#/page` addresses, so no server rewrite rules are needed. It must be served over http(s), not opened as a `file://` page, because browsers do not load wasm from files.

| Path | What it is |
|---|---|
| `content/*.md` | The pages. Frontmatter: `title`, `description`, `group`, `order`. A fenced block starting with `luna-live` becomes an editable example (`mock=weather` picks a fake API) |
| `data/` | `manifest.json` (the registry), `gallery.json` (one example per component), `lists.json` (list and API demos). Refresh them with `node tools/sync-solidui.mjs` |
| `src/` | `style.css` and `app.js` (routing, live examples, playground) |
| `build.mjs`, `serve.mjs` | Build and local server |

The same pages also exist inside solidUI at `/luna-docs`. `site/content` is the copy that ships with Luna.
