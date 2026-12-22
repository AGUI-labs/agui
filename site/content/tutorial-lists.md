---
title: Lists
description: Show an array with each, and add, remove and change items with list actions.
group: Tutorials
order: 8
---

# Lists

A list is an **array state** plus an **`each`** node that repeats a template once per item.

## What you will learn

1. Declare an array state and repeat a template with `each`.
2. Add, remove and change items with the list actions.
3. Know the rules: one level of `each`, matching by position.


## Declare an array

```json
"state": {
  "todos": {
    "type": "array",
    "items": { "fields": { "title": "string", "done": "boolean" } },
    "initial": [{ "title": "Write the spec", "done": true }]
  }
}
```

`items` says what each element is: a plain type (`"string"`, `"number"`, `"boolean"`) or an object with typed `fields`. The compiler checks every initial item.

## Repeat with `each`

```json
{ "kind": "each", "of": { "bind": "state.todos" }, "as": "todo", "children": [ ... ] }
```

Inside, `{ "bind": "todo.title" }` reads a field of the current item (for plain-value items just `{ "bind": "todo" }`), and `{ "bind": "index" }` is the 0-based position.

## A todo list

```agui-live title=todos rows=60
{
  "specVersion": "1",
  "state": {
    "todos": { "type": "array", "items": { "fields": { "title": "string", "done": "boolean" } },
      "initial": [{ "title": "Write the spec", "done": true }, { "title": "Ship the runtime", "done": false }] },
    "draft": { "type": "string", "initial": "" }
  },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Todos" },
    "children": [
      { "kind": "component", "name": "Row", "children": [
        { "kind": "component", "name": "Input", "props": { "label": "New todo", "value": { "bind": "state.draft" } },
          "on": { "change": [{ "action": "state.set", "target": "draft", "value": { "bind": "event.value" } }] } },
        { "kind": "component", "name": "Button",
          "props": { "label": "Add", "variant": "primary", "disabled": { "fn": "eq", "args": [{ "fn": "length", "args": [{ "bind": "state.draft" }] }, 0] } },
          "on": { "press": [
            { "action": "list.append", "target": "todos", "value": { "title": { "bind": "state.draft" }, "done": false } },
            { "action": "state.set", "target": "draft", "value": "" }
          ] } }
      ] },
      { "kind": "each", "of": { "bind": "state.todos" }, "as": "todo", "children": [
        { "kind": "component", "name": "Row", "children": [
          { "kind": "component", "name": "Checkbox", "props": { "label": { "bind": "todo.title" }, "checked": { "bind": "todo.done" } },
            "on": { "change": [{ "action": "list.set", "target": "todos", "index": { "bind": "index" }, "field": "done", "value": { "bind": "event.checked" } }] } },
          { "kind": "component", "name": "Button", "props": { "label": "Remove", "variant": "ghost", "size": "sm" },
            "on": { "press": [{ "action": "list.remove", "target": "todos", "index": { "bind": "index" } }] } }
        ] }
      ] },
      { "kind": "component", "name": "Text",
        "props": { "text": { "fn": "concat", "args": [{ "fn": "length", "args": [{ "bind": "state.todos" }] }, " items"] } } }
    ]
  }
}
```

The four list actions: `list.append` (add to the end), `list.remove` (by `index`, or by `where` when the event has no position), `list.set` (change one item, or one `field` of it) and `list.clear`.

## Rules to remember

- **One level only.** An `each` inside another `each` is an error (UI3017).
- **An array is not a value.** You cannot show it or compare it. Only `each.of` and `length` accept an array state (UI3016). One exception: a component prop that is itself an array (Table `rows`, Select `options`) can take the whole state, `"rows": {"bind": "state.users"}`. Then the table follows every fetch and every `list.append`. The state's items must fit the prop (UI3021).
- Items are matched by **position**, not by an id. Removing the first item shifts the others up.

## Lists you give to a component

A few components take a fixed array as a prop, like `Select.options` (`["Free", "Pro"]`) and `Table.columns` / `Table.rows`. Those arrays are written straight in the document; see [Select](/agui-docs/components/Select) and [Table](/agui-docs/components/Table).

## Which ones are chosen: a set prop

Some props say which items are chosen, like `VirtualizedTable.selected` (the ticked rows, by id). Their type is `set`: bind a **set** state to them, not an array state. Fill the set from the table's `select` event and the table and the set stay in step, so other buttons can change the selection too:

```json
"state": { "picked": { "type": "set", "items": "string", "initial": [] } },
...
{ "kind": "component", "name": "VirtualizedTable",
  "props": { "columns": [...], "rows": [...], "selectable": true, "selected": { "bind": "state.picked" } },
  "on": { "select": [{ "action": "set.replace", "target": "picked", "value": { "bind": "event.selected" } }] } },
{ "kind": "component", "name": "Button", "props": { "label": "Clear" }, "on": { "press": [{ "action": "set.clear", "target": "picked" }] } }
```

An array state there is an error (UI2006, with the fix: declare it as a set). A set of numbers for a prop of text items is UI3021. A literal list works too (`"selected": ["r1", "r2"]`), each value once.

## Next

[API calls](/agui-docs/tutorial-api) fills a list from a server.
