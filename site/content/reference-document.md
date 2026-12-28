---
title: Document format
description: Every field an AGUI document may have, in one place.
group: Reference
order: 21
---

# Document format


## What you will learn

- Find every field a document may have, in one place.

## Top level

| Field | Required | Meaning |
|---|---|---|
| `specVersion` | yes | The string `"1"` |
| `root` | yes | One node |
| `state` | no | Declared state: `{ "name": { "type", "initial", "items"?, "fields"? } }`. Types: `string`, `number`, `boolean`, `array`, `set`, `object` (named fields, read as `state.user.name`, changed with `"target": "user.name"`). A field (of an object or of a list's rows) can be a nested list `{type: array, items}` or object `{type: object, fields}`, up to 4 levels |
| `resources` | no | API calls: `{ "name": { "url", "into" or "fields", ... } }` |
| `meta` | no | About the document, not on the screen: `title`, `description` and `image` of the page (see [Pages](tutorial-pages.md)), `registry` (which registry to check against). Other keys are free |

Any other field is an error (UI1014) with a "did you mean". A misspelled key is never ignored.

## State

| `type` | `initial` | Notes |
|---|---|---|
| `string` | text | |
| `number` | a number | |
| `boolean` | `true` / `false` | |
| `array` | a list | Needs `items`: `"string"`, `"number"`, `"boolean"`, or `{ "fields": { "name": "string" } }` |

## Nodes

| `kind` | Fields |
|---|---|
| `component` | `name`, `props`, `children`, `on`, `visible`, `key` |
| `element` | `tag` (from a short allowlist), `props`, `children`, `on`, `visible`, `key` |
| `text` | `value` (string or binding), `visible` |
| `fragment` | `children` (no `visible`: it has no element) |
| `each` | `of` (binding to an array state), `as` (item name), `children` |

## Operands

Anywhere a value goes (props, action values) you can write:

| Form | Example |
|---|---|
| A plain value | `"Save"`, `3`, `true` |
| A binding to state | `{ "bind": "state.count" }` |
| An event field | `{ "bind": "event.value" }` (only in action values) |
| An item or position inside `each` | `{ "bind": "todo.title" }`, `{ "bind": "index" }` |
| An expression | `{ "fn": "add", "args": [1, 2] }` |

## Limits

Depth 64, 100,000 nodes, expression depth 16, document size is up to you. The compiler fails with UI4001, UI4002 or UI4005 beyond these.

## Next

[Actions reference](reference-actions.md) and [Expressions reference](reference-expressions.md) cover the two things a document can run. [Error codes](reference-diagnostics.md) lists what the compiler can say.
