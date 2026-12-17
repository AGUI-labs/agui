---
title: State and actions
description: Remember values, change them when the user clicks or types, and show them.
group: Tutorials
order: 5
---

# State and actions

**State** is what the UI remembers. **Actions** change it. **Bindings** show it. Luna has no code for this: you declare, bind and list actions.

## What you will learn

1. Declare **state** and show it with a **binding**.
2. Change it with **actions** when someone clicks or types.
3. Run several actions in order, and read what the user typed (`event.value`).


## 1. Declare, show, change

```luna-live title=counter rows=30
{
  "specVersion": "1",
  "state": { "count": { "type": "number", "initial": 0 } },
  "root": {
    "kind": "component", "name": "Stack", "children": [
      { "kind": "component", "name": "Heading", "props": { "text": { "bind": "state.count" }, "level": 2 } },
      { "kind": "component", "name": "Row", "children": [
        { "kind": "component", "name": "Button", "props": { "label": "-1" },
          "on": { "press": [{ "action": "state.update", "target": "count", "op": "dec" }] } },
        { "kind": "component", "name": "Button", "props": { "label": "+1", "variant": "primary" },
          "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc" }] } },
        { "kind": "component", "name": "Button", "props": { "label": "+10", "variant": "secondary" },
          "on": { "press": [{ "action": "state.update", "target": "count", "op": "inc", "by": 10 }] } }
      ] }
    ]
  }
}
```

- `"state"` declares `count`, a number that starts at 0.
- `{ "bind": "state.count" }` is a **binding**: the heading always shows the current value.
- `"on": { "press": [ ... ] }` lists the actions that run when the button is pressed.
- `state.update` with `op` `inc`, `dec` or `toggle` changes a value in place; `by` sets the step.

Change `"target": "count"` to `"target": "cont"`: the compiler says that state is not declared and suggests `count`.

## 2. Read what the user typed

Components tell the runtime what happened through **events**. An `Input` has a `change` event that carries the new text. Read it with `{ "bind": "event.value" }` and store it with `state.set`.

```luna-live title=greeting rows=36
{
  "specVersion": "1",
  "state": { "name": { "type": "string", "initial": "" } },
  "root": {
    "kind": "component", "name": "Stack", "children": [
      { "kind": "component", "name": "Input",
        "props": { "label": "Your name", "value": { "bind": "state.name" } },
        "on": { "change": [{ "action": "state.set", "target": "name", "value": { "bind": "event.value" } }] } },
      { "kind": "component", "name": "Text",
        "props": { "text": { "fn": "concat", "args": ["Hello, ", { "bind": "state.name" }] } } }
    ]
  }
}
```

Which fields an event carries is in the registry. `Input.change` carries `value`, `Checkbox.change` and `Switch.change` carry `checked`. Using a field the event does not carry is an error (UI3007).

## 3. Several actions in order

A handler may list many actions. They run in order, and each sees what the ones before it wrote.

```luna-live title=toggle rows=34
{
  "specVersion": "1",
  "state": {
    "on": { "type": "boolean", "initial": false },
    "taps": { "type": "number", "initial": 0 }
  },
  "root": {
    "kind": "component", "name": "Stack", "children": [
      { "kind": "component", "name": "Switch", "props": { "label": "Lights", "checked": { "bind": "state.on" } },
        "on": { "change": [{ "action": "state.set", "target": "on", "value": { "bind": "event.checked" } }] } },
      { "kind": "component", "name": "Button", "props": { "label": "Flip" },
        "on": { "press": [
          { "action": "state.update", "target": "on", "op": "toggle" },
          { "action": "state.update", "target": "taps", "op": "inc" }
        ] } },
      { "kind": "component", "name": "Text", "props": { "text": { "fn": "concat", "args": ["Flipped ", { "bind": "state.taps" }, " times"] } } }
    ]
  }
}
```

All eight actions are in the [actions reference](/luna-docs/reference-actions).

## Two warnings you may see

- **UI3009**: a state is declared but never shown. Changing it has no visible effect.
- **UI3010**: a state is shown but no action ever changes it. It will always show its initial value.

They are warnings, not errors: the document still runs, but it is probably not what you meant.

## Next

[Functions](/luna-docs/tutorial-functions) computes values from state. [Show and hide](/luna-docs/tutorial-visibility) makes parts of the screen appear only when a condition is true. The [actions reference](/luna-docs/reference-actions) lists all eight actions.
