# AGUI with React

AGUI does not need a framework, but if your components are React (shadcn, your own), this is the whole adapter: `reactHost.mjs`, about 40 lines.

| File | What it is |
|---|---|
| `registry.json` | the manifest: three components (Stack, Text, Button), props and events. No code |
| `components.mjs` | three ordinary React components |
| `reactHost.mjs` | `fromReact(components)`: each AGUI node becomes a small React root; the runtime sets props, React redraws; `Slot` is where a container's children go |
| `counter.json` | an AGUI document, compiled against `registry.json` |
| `test.mjs` | builds, bundles with esbuild, mounts in real Chrome, clicks, disposes |

```sh
npm install && node test.mjs
```

What this shows: the document and the compiler do not change when the components are React. What it does not show: a real shadcn registry. That means writing a manifest for shadcn's components (names, props, events) and one adapter entry each; the work is the manifest and the wrappers, not AGUI.

Limits: each AGUI node is its own React root, which is simple but not the cheapest way to draw many nodes; React context and portals do not cross roots (a Modal that portals to `document.body` works, a component that reads a context provided by a parent AGUI node does not).
