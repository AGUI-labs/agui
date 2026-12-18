---
title: Functions (expressions)
description: Compute values from state with pure functions: math, comparison, text and choices.
group: Tutorials
order: 6
---

# Functions (expressions)

A prop does not have to be a fixed value or a plain binding. It can be an **expression**: a function applied to arguments.

## What you will learn

1. Use an **expression** instead of a fixed value.
2. Do math, compare, join text and choose between values.
3. Know what functions cannot do, and why.


```json
{ "fn": "concat", "args": ["Total: ", { "bind": "state.total" }] }
```

Arguments can be values, bindings or other expressions, so you can nest them. Expressions are **pure**: they only read state and return a value. They have no loops, variables or side effects, so they always finish quickly. (To change state you use an [action](/agui-docs/tutorial-state), not a function.)

## The functions

| Group | Functions |
|---|---|
| Compare | `eq`, `neq` (any two values of the same type), `gt`, `gte`, `lt`, `lte` (numbers) |
| Logic | `not`, `and`, `or` |
| Math | `add`, `sub`, `mul`, `min`, `max` |
| Text | `concat` (joins anything into text), `length` (characters in a string, or items in an array) |
| Choose | `if` (condition, value when true, value when false) |

The compiler type-checks them: `add` with a string argument is an error (UI3011), and the two branches of `if` must have the same type.

## A price calculator

```agui-live title=calculator rows=52
{
  "specVersion": "1",
  "state": {
    "qty": { "type": "number", "initial": 2 }
  },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Order" },
    "children": [
      { "kind": "component", "name": "Row", "children": [
        { "kind": "component", "name": "Button", "props": { "label": "-", "disabled": { "fn": "lte", "args": [{ "bind": "state.qty" }, 1] } },
          "on": { "press": [{ "action": "state.update", "target": "qty", "op": "dec" }] } },
        { "kind": "component", "name": "Badge", "props": { "label": { "fn": "concat", "args": ["Qty ", { "bind": "state.qty" }] } } },
        { "kind": "component", "name": "Button", "props": { "label": "+" },
          "on": { "press": [{ "action": "state.update", "target": "qty", "op": "inc" }] } }
      ] },
      { "kind": "component", "name": "Text",
        "props": { "text": { "fn": "concat", "args": ["Total: ₹", { "fn": "mul", "args": [{ "bind": "state.qty" }, 120] }] } } },
      { "kind": "component", "name": "Text",
        "props": { "text": { "fn": "if", "args": [
          { "fn": "gte", "args": [{ "bind": "state.qty" }, 5] },
          "Bulk discount applies", "Order 5 or more for a discount"
        ] } } }
    ]
  }
}
```

Things to notice:

- The "-" button is `disabled` while `qty <= 1`: an expression that returns a boolean.
- The total is a `mul` inside a `concat`.
- `if` picks one of two texts. Try changing `5` to `3`.

## What functions cannot do

They cannot loop, fetch, or change state. If you need to repeat something, use [lists](/agui-docs/tutorial-lists). If you need data from a server, use [API calls](/agui-docs/tutorial-api). Full table with argument counts: [expressions reference](/agui-docs/reference-expressions).

## Next

[Show and hide](/agui-docs/tutorial-visibility) uses expressions as conditions. The [expressions reference](/agui-docs/reference-expressions) lists all 17 functions.
