---
title: Show and hide
description: Make any node appear only when a condition is true.
group: Tutorials
order: 7
---

# Show and hide

Any node except a fragment can have `"visible"`. It takes `true`, `false`, a binding to a boolean state, or an expression that returns a boolean. The node exists only while it is true.

## What you will learn

1. Show or hide any node with `visible`.
2. Choose between hiding a node and disabling it.
3. Build a dialog that opens and closes.


```agui-live title=visible rows=48
{
  "specVersion": "1",
  "state": {
    "agree": { "type": "boolean", "initial": false },
    "name": { "type": "string", "initial": "" }
  },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Sign up" },
    "children": [
      { "kind": "component", "name": "Input", "props": { "label": "Name", "value": { "bind": "state.name" } },
        "on": { "change": [{ "action": "state.set", "target": "name", "value": { "bind": "event.value" } }] } },
      { "kind": "component", "name": "Text", "props": { "text": "Please enter your name." },
        "visible": { "fn": "eq", "args": [{ "fn": "length", "args": [{ "bind": "state.name" }] }, 0] } },
      { "kind": "component", "name": "Checkbox", "props": { "label": "I agree to the terms", "checked": { "bind": "state.agree" } },
        "on": { "change": [{ "action": "state.set", "target": "agree", "value": { "bind": "event.checked" } }] } },
      { "kind": "component", "name": "Button", "props": { "label": "Create account", "variant": "primary" },
        "visible": { "fn": "and", "args": [{ "bind": "state.agree" }, { "fn": "gt", "args": [{ "fn": "length", "args": [{ "bind": "state.name" }] }, 0] }] } }
    ]
  }
}
```

The hint is visible while the name is empty. The button appears only when the box is ticked **and** the name has at least one character.

## Show or hide versus disable

Use `visible` when the thing should not exist (an error message, a "loading" spinner, a confirmation). Use a component's `disabled` prop when the thing should stay but not react. Both accept expressions.

## A dialog

The `Modal` component has its own boolean `open` prop, and a `close` event for the user's close button. Open it with an action and close it from the event.

```agui-live title=dialog rows=50
{
  "specVersion": "1",
  "state": { "open": { "type": "boolean", "initial": false } },
  "root": {
    "kind": "component", "name": "Column", "children": [
      { "kind": "component", "name": "Button", "props": { "label": "Delete project", "variant": "danger" },
        "on": { "press": [{ "action": "state.set", "target": "open", "value": true }] } },
      { "kind": "component", "name": "Modal", "props": { "open": { "bind": "state.open" }, "title": "Are you sure?" },
        "on": { "close": [{ "action": "state.set", "target": "open", "value": false }] },
        "children": [
          { "kind": "component", "name": "Text", "props": { "text": "This cannot be undone." } },
          { "kind": "component", "name": "Button", "props": { "label": "Cancel", "variant": "secondary" },
            "on": { "press": [{ "action": "state.set", "target": "open", "value": false }] } }
        ] }
    ]
  }
}
```

## Next

[Lists](/agui-docs/tutorial-lists) shows how to repeat part of the screen for every item of an array.
