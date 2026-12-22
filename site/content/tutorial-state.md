---
title: State and actions
description: Remember values, change them when the user clicks or types, and show them.
group: Tutorials
order: 5
---

# State and actions

**State** is what the UI remembers. **Actions** change it. **Bindings** show it. AGUI has no code for this: you declare, bind and list actions.

## What you will learn

1. Declare **state** and show it with a **binding**.
2. Change it with **actions** when someone clicks or types.
3. Run several actions in order, and read what the user typed (`event.value`).


## 1. Declare, show, change

```agui-live title=counter rows=30
{
  "specVersion": "1",
  "state": { "count": { "type": "number", "initial": 0 } },
  "root": {
    "kind": "component", "name": "Column", "children": [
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

```agui-live title=greeting rows=36
{
  "specVersion": "1",
  "state": { "name": { "type": "string", "initial": "" } },
  "root": {
    "kind": "component", "name": "Column", "children": [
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

```agui-live title=toggle rows=34
{
  "specVersion": "1",
  "state": {
    "on": { "type": "boolean", "initial": false },
    "taps": { "type": "number", "initial": 0 }
  },
  "root": {
    "kind": "component", "name": "Column", "children": [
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

All eight actions are in the [actions reference](/agui-docs/reference-actions).

## 4. Several values as one: an object

When a few values belong together (a profile: name, age, admin), declare them as one **object** state instead of three:

```json
"user": { "type": "object", "fields": { "name": "string", "age": "number", "admin": "boolean" }, "initial": { "name": "Asha" } }
```

Each field is text, a number or yes/no. A field you leave out of `initial` starts empty (`""`, `0`, `false`). Read one field with `state.user.name`. Change one with `state.set` or `state.update` and a **target with a dot**: `"target": "user.name"`. The other fields stay as they are.

```agui-live title=profile rows=70
{
  "specVersion": "1",
  "state": {
    "user": { "type": "object", "fields": { "name": "string", "age": "number", "admin": "boolean" },
      "initial": { "name": "Asha", "age": 30 } }
  },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Profile" },
    "children": [
      { "kind": "component", "name": "Input", "props": { "label": "Name", "value": { "bind": "state.user.name" } },
        "on": { "change": [{ "action": "state.set", "target": "user.name", "value": { "bind": "event.value" } }] } },
      { "kind": "component", "name": "Text", "props": { "content": { "fn": "concat", "args": [{ "bind": "state.user.name" }, ", ", { "bind": "state.user.age" }] } } },
      { "kind": "component", "name": "Text", "props": { "content": { "fn": "if", "args": [{ "bind": "state.user.admin" }, "Admin", "Member"] } } },
      { "kind": "component", "name": "Button", "props": { "label": "Birthday" },
        "on": { "press": [{ "action": "state.update", "target": "user.age", "op": "inc" }] } },
      { "kind": "component", "name": "Button", "props": { "label": "Toggle admin" },
        "on": { "press": [{ "action": "state.update", "target": "user.admin", "op": "toggle" }] } }
    ]
  }
}
```

Rules: you cannot show or set the whole object, only a field (`UI3003`, `UI3006` say so and list the fields); a misspelt field comes back with `didYouMean`.

## 5. Lists and objects inside: nested state

A field may itself be a list or an object, written the same way a state is: `{ "type": "array", "items": ... }` or `{ "type": "object", "fields": { ... } }`. Rows of a list can hold a list too. This is how a footer's link columns (each column has its own links) or a site's owner come from state:

```json
"cols": { "type": "array",
  "items": { "fields": { "title": "string",
    "links": { "type": "array", "items": { "fields": { "label": "string", "href": "string" } } } } },
  "initial": [{ "title": "Product", "links": [{ "label": "Pricing", "href": "/pricing" }] }] },
"site": { "type": "object",
  "fields": { "name": "string", "owner": { "type": "object", "fields": { "name": "string", "age": "number" } } } }
```

- **Give it to a component** whose prop takes that shape: `"columns": { "bind": "state.cols" }` on Footer. The compiler compares the shape all the way down (a link without `href` is `UI3021`, naming the field).
- **Read through dots**: `state.site.owner.name`, or inside an `each` over `cols`: `col.title`, and `col.links` for a component prop that takes a list. A list or an object is not text: count a list with `length`, show an object's fields.
- **Change** a text, number or yes/no field at any depth: `"target": "site.owner.name"`. Add a whole row with `list.append`, nested list included: `{ "title": "Company", "links": [{ "label": "About", "href": "/about" }] }`. A nested list or object is not changed in one step (`UI3006`); a list the user edits belongs in its own array state.
- Up to 4 levels. `initial` is checked all the way down, and a server answer (`resources`) must have every declared field at every level.

## Two warnings you may see

- **UI3009**: a state is declared but never shown. Changing it has no visible effect.
- **UI3010**: a state is shown but no action ever changes it. It will always show its initial value.

They are warnings, not errors: the document still runs, but it is probably not what you meant.

## Next

[Functions](/agui-docs/tutorial-functions) computes values from state. [Show and hide](/agui-docs/tutorial-visibility) makes parts of the screen appear only when a condition is true. The [actions reference](/agui-docs/reference-actions) lists all eight actions.
