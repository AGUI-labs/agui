---
title: Use AGUI with solidUI (your UI library)
description: A real example of putting AGUI on top of an existing component library, end to end, using the solidUI registry that is already published.
group: Tutorials
order: 13
---

# Use AGUI with solidUI (your UI library)

You do not rewrite your component library to use AGUI. You put **two thin layers** on top of it, and the library stays exactly as it is. solidUI is the worked example: 73 of its components are exposed to agents, and the real Solid components draw them.

## What you will learn

1. See the published solidUI registry and a document written for it.
2. Understand the adapter: the layer that draws each component.
3. Follow the steps to put AGUI on top of your own library.


```
Your library (solidUI, unchanged)
   ^                 ^
   | 2. adapter      | 1. manifest
   | (code, per      | (JSON, no code,
   |  framework)     |  what the agent sees)
   +------ AGUI compiler + runtime ------+
```

| Layer | What it is | Where it is for solidUI |
|---|---|---|
| **Your library** | The components you already have | `src/components/_common/*` (Button, Card, Select, Modal...) |
| **1. Manifest** | Names the components an agent may use: props, events, children, a sentence on when to use each | `vendor/solidui/manifest.json`, published at `https://solid-ui-eta.vercel.app/agui/manifest.json` |
| **2. Adapter** | A function per component that reads AGUI's props and draws your real component | `src/agui/components.tsx` and `src/agui/solidHost.tsx` |

The agent only ever sees layer 1. That is why it cannot use a component you did not list, and why you can swap layer 2 for another framework later.

## See the published registry

solidUI's registry is already online. Check any document against it **from the link**, pinned to the exact version:

```sh
agui check doc.json --registry "https://solid-ui-eta.vercel.app/agui/manifest.json#sha256=1158db4e0dc13921f5573c092d92a589cb9cd70b1d7581c7b2e2945b42aa068e"
```

```
ok: no errors (0 warning(s))
```

(Version `solidui@0.3.0`. If the hash ever stops matching, AGUI refuses the file, which means the library changed and you should look before you trust it. More on pinning in [Connect an external registry](registries.md).)

The 73 components are on the [components page](#/components). Here is a document written for exactly that registry. It is the kind of thing an agent produces from "a settings card with a notifications switch and a plan picker":

```agui-live title=settings rows=60
{
  "specVersion": "1",
  "state": {
    "notify": { "type": "boolean", "initial": true },
    "plan": { "type": "string", "initial": "Pro" },
    "saved": { "type": "boolean", "initial": false }
  },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Settings", "subtitle": "Account" },
    "children": [
      { "kind": "component", "name": "Switch", "props": { "label": "Email notifications", "checked": { "bind": "state.notify" } },
        "on": { "change": [{ "action": "state.set", "target": "notify", "value": { "bind": "event.checked" } }] } },
      { "kind": "component", "name": "Select", "props": { "label": "Plan", "options": ["Free", "Pro", "Team"], "value": { "bind": "state.plan" } },
        "on": { "change": [{ "action": "state.set", "target": "plan", "value": { "bind": "event.value" } }] } },
      { "kind": "component", "name": "Button", "props": { "label": "Save", "variant": "primary" },
        "on": { "press": [{ "action": "state.set", "target": "saved", "value": true }] } },
      { "kind": "component", "name": "Badge", "props": { "label": { "fn": "concat", "args": ["Plan: ", { "bind": "state.plan" }] } } },
      { "kind": "component", "name": "Text", "props": { "text": "Saved." }, "visible": { "bind": "state.saved" } }
    ]
  }
}
```

> The preview on the right is **not a mock-up**: it runs the real solidUI components (bundled from solidUI into `site/kit`) on the AGUI runtime, so it looks and behaves like your app. Switch the theme in the header to see both.

## How the adapter works

This is the whole contract for one component. In solidUI, `Button` is the library's own `Button`; the adapter only maps AGUI's props onto it:

```tsx
// src/agui/components.tsx (solidUI)
Button: (c) => (
  <Button
    variant={(c.p("variant") ?? "primary") as ButtonVariant}
    size={(c.p("size") ?? "sm") as ButtonSize}
    disabled={c.p("disabled") === true}
    loading={c.p("loading") === true}
    onClick={() => c.emit("press")}
  >
    {String(c.p("label") ?? "")}
  </Button>
),
```

- `c.p("label")` reads a prop. It is reactive, so when the runtime changes state the right piece of the UI updates.
- `c.emit("press")` tells the runtime the user pressed the button. The runtime runs the actions the document attached to `press`. **Your component never runs AGUI logic.**
- The library's component is used as is, with its own styles, accessibility and animations.

A small wrapper (`solidHost.tsx`, about 50 lines) turns each of these functions into the shape the AGUI host expects: `({ props, emit }) => ({ el, mount, set, dispose })`. You write it once per framework, not once per component.

## Put AGUI on top of your own library: the steps

1. **Pick the components to expose.** Start small (10 to 25). Everything you list is something an agent may use, so leave out anything dangerous or confusing.
2. **Write the manifest.** One entry per component: `semantics` (when to use it), `props` with types, enums and defaults, `events` with payloads, `children`. Copy the style of `vendor/solidui/manifest.json`. Free-form `class` and `style` props invite guessing, so leave them out.
3. **Write the adapter.** One small function per component, like `Button` above. Map each AGUI prop to your component's prop; call `emit` from its event handlers.
4. **Check the registry.** Every example must compile and every component must be used by one:

```sh
agui registry check registry/my-ui/manifest.json --examples registry/my-ui/examples.json
```

5. **Publish the manifest as a link** (any static host; solidUI serves it from `public/agui/manifest.json`) and pin it by hash.
6. **Mount in your app**:

```js
import { mount } from "@agui/web";          // packages/web
import { myKit } from "./my-ui-adapter.js";  // { Button: ..., Card: ..., ... }
await mount(document.getElementById("app"), artifact, myKit);
```

7. **Give the link to your agents** ([Use AGUI with an AI agent](ai-agents.md)). They now build UI in your components.

## What changes in your existing library

Nothing. No new props, no new dependencies, no changes to its build. The manifest is a JSON file next to it, and the adapter is a new file that imports its components. If you remove AGUI tomorrow, the library is untouched.

## A different framework later

The manifest and the documents do not mention Solid. To support React, keep the same manifest and write a React adapter (the repository has a working three-component example in `packages/web/examples/react`). Documents that agents already produced keep working. A shadcn (React) registry would be a second manifest plus a React adapter.

## What to watch

- **The manifest is the product surface.** A prop your adapter ignores is a bug the agent will hit. Test every prop and enum value.
- **Version it.** When you change a component's props, publish a new manifest version and update the pin, so old documents are checked against the version they were written for.
- **Compound components need a decision.** `Select` in solidUI is really `Select` + `SelectItem` + `SelectTrigger`; AGUI exposes one `Select` with an `options` array, and the adapter assembles the compound parts. Expose the **simple** shape to the agent and hide the plumbing in the adapter.

## How this page shows the real components

solidUI is built into a standalone bundle (`kit/agui-kit.js`, `kit/agui-kit.css` and `kit/chunks/`, from `src/agui/kit-entry.ts` and `vite.agui-kit.config.ts` in solidUI). `agui-kit.js` is small (about 5 KB gzip): each component's code is a chunk of its own, and the AGUI host loads only the chunks of the components a page uses, before it draws the page. A page with a Navbar, a Card and a Button never downloads the Kanban, the editor or the icon set. The animation code is a chunk too: it loads about a second after the page, or as soon as the mouse moves or somebody touches the page or presses a key, and until then things open without their animation. Each preview on this site is a small page in an iframe that loads that bundle and the AGUI runtime. The iframe keeps solidUI's global styles from touching the docs, and lets popups (Modal, Select, Tooltip) work. To refresh the bundle after changing solidUI (it rebuilds the kit, copies it with its chunks, and checks it against the manifest):

```sh
cd agui && node tools/pull-solidui.ts && node site/build.ts
```

## Next

[Registries](registries.md) covers publishing and pinning. [Safety](safety.md) lists what a document can never do.
