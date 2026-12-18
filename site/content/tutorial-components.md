---
title: Components: use and create
description: Where components come from, how to add one to the registry, and how to write its implementation.
group: Tutorials
order: 10
---

# Components: use and create

An AGUI component has **two halves** that live in different places:

## What you will learn

1. Understand the two halves of a component: its description and its drawing code.
2. Add a component to a registry.
3. Write and connect its implementation, then test it.


| Half | What it is | Who reads it |
|---|---|---|
| **Description** (registry manifest) | JSON: name, props, events, children rules, what it is for. No code. | The compiler and the AI agent |
| **Implementation** | Real code that draws it: DOM, React, Solid... | The browser host |

The AI only ever sees the description. That is why one document can run on any framework.

## Use a component

Look it up in the [component list](/agui-docs/components), copy its JSON, and put it in the tree. Each page has a live editor.

```agui-live title=use rows=26
{
  "specVersion": "1",
  "root": {
    "kind": "component", "name": "Progress",
    "props": { "label": "Upload", "value": 65, "variant": "success" }
  }
}
```

## Create a component, step 1: describe it

Add an entry to your registry's `manifest.json`. This is a complete `Rating` component:

```json
"Rating": {
  "semantics": "Shows a score out of five stars. Use for review scores.",
  "props": {
    "value": { "type": "number", "required": true, "description": "Score from 0 to 5." },
    "size":  { "type": "string", "enum": ["sm", "md"], "default": "md", "description": "Star size." }
  },
  "events": {
    "change": { "payload": { "value": "number" }, "description": "The user picked a new score." }
  },
  "children": { "allow": "none" }
}
```

`semantics` matters: it is what the AI reads to decide when to use the component. Write it like a sentence for a new colleague. Then check the registry itself:

```sh
agui registry check registry/my-ui/manifest.json
```

It reports wrong types, bad defaults, enums that do not match, and children rules naming unknown components.

## Create a component, step 2: implement it

An implementation is a function that receives the current props and a way to send events, and returns the element plus an update function:

```js
// plain DOM
export const implementation = {
  Rating: ({ props, emit }) => {
    const el = document.createElement("div");
    const draw = (value) => { el.textContent = "★".repeat(value) + "☆".repeat(5 - value); };
    draw(props.value);
    el.addEventListener("click", () => emit("change", { value: Math.min(5, (props.value ?? 0) + 1) }));
    return {
      el,                                   // the element the host puts on the page
      set: (name, value) => { if (name === "value") draw(value); },   // called when a prop changes
    };
  },
};
```

The contract is only this: `({ props, emit }) => ({ el, mount?, set?, dispose? })`.

| Piece | Meaning |
|---|---|
| `props` | The starting values of the props |
| `emit(event, payload)` | Tell the runtime something happened, like `emit("press")` |
| `el` | The element to insert |
| `mount` | For components with children: the element that children go into |
| `set(name, value)` | The runtime calls this when a bound prop changes; update only what changed |
| `dispose` | Clean up listeners |

You can write the same component as a React or Solid component and wrap it. The repository has working examples: `packages/web/examples/react` (three React components behind the same contract) and `src/agui/solidHost.tsx` in solidUI (24 Solid components).

## Create a component, step 3: connect and test

1. Mount a document that uses it, with your implementation: `mount(root, artifact, { ...solidUi, ...implementation })`. See [Run AGUI in your own app](/agui-docs/tutorial-embed).
2. Pin the registry so agents always see the same version: use the link with `#sha256=<hash>` that `agui check` prints in its report.

> Today solidUI's registry has 73 components. A shadcn (React) registry is planned: it needs only a manifest and a React implementation, because the compiler and runtime do not change.

## Next

[Run AGUI in your own app](/agui-docs/tutorial-embed) mounts a document in your page. [Registries](/agui-docs/registries) shows how to publish yours.
