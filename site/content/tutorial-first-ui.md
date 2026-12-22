---
title: Your first UI
description: Build a profile card from nothing, one node at a time.
group: Tutorials
order: 4
---

# Your first UI

Every example on this page is editable. Change it and watch the right side.

## What you will learn

1. Write a document with one component.
2. Put components inside each other.
3. Read a compiler error and fix it.


## A document with one component

The smallest useful document is `specVersion` and a `root`. Here the root is a `Text` component.

```agui-live title=hello rows=12
{
  "specVersion": "1",
  "root": { "kind": "component", "name": "Text", "props": { "text": "Hello from AGUI" } }
}
```

`kind` says it is a registry component, `name` says which one, `props` fills its settings. Try removing `"text"`: the compiler says a required prop is missing (UI2005) and tells you its type.

## Put components inside each other

Some components hold children. `Card` and `Column` do. `Column` places its children one under another, `Row` in a line, and `Stack` puts them on top of each other in layers (a badge over a picture's corner).

```agui-live title=profile rows=34
{
  "specVersion": "1",
  "root": {
    "kind": "component", "name": "Card",
    "props": { "title": "Asha Rao", "subtitle": "Product designer" },
    "children": [
      { "kind": "component", "name": "Row", "children": [
        { "kind": "component", "name": "Avatar", "props": { "name": "Asha Rao" } },
        { "kind": "component", "name": "Badge", "props": { "label": "Pro plan" } }
      ] },
      { "kind": "component", "name": "Text", "props": { "text": "Works on onboarding and billing." } },
      { "kind": "component", "name": "Button", "props": { "label": "Message", "variant": "primary" } }
    ]
  }
}
```

## Make mistakes on purpose

The point of AGUI is that mistakes are cheap. Change `"Row"` to `"Rwo"`, then `"variant": "primary"` to `"variant": "big"`, then add a prop `"colour": "red"` to the Button. Each one gives a different error with a path and a fix.

> A component only accepts the props its registry lists, with the types it lists. That is why an AI cannot invent `"colour"`. Open the page of any [component](/agui-docs/components) to see exactly what it accepts.

## Next

[State and actions](/agui-docs/tutorial-state) makes the card react to clicks. Then [Functions](/agui-docs/tutorial-functions) and [Lists](/agui-docs/tutorial-lists).
