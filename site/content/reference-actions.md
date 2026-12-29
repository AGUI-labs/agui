---
title: Actions reference
description: The 8 actions an event can run, with their parameters.
group: Reference
order: 23
---

# Actions reference

An event handler is a list of actions, run in order. Each sees the writes of the ones before it.

## What you will learn

- Find every action, with its parameters.


```json
"on": { "press": [ { "action": "state.update", "target": "count", "op": "inc" } ] }
```

| Action | Parameters |
|---|---|
| `state.set` | `target` (declared state), `value` (a literal of the state's type, a binding, or `event.<field>`) |
| `state.update` | `target`, `op`: `inc` or `dec` (number state) or `toggle` (boolean state), optional `by` (number, default 1) |
| `list.append` | `target` (array state), `value` (a plain value, or an object with every field) |
| `list.remove` | `target`, and `index` (usually `{ "bind": "index" }`) or `where` |
| `list.set` | `target`, `index` or `where`, `value`, and `field` for object items |
| `list.clear` | `target` |
| `set.replace` | `target` (a set state), `value` (an event's list, or text), `separator` (optional, default `,`) | The whole set at once: an event's list (`{ "bind": "event.selected" }`) is taken as it is; text is split at the separator. Parts are trimmed, empty parts dropped, each member kept once (for a number set, parts that are not numbers are dropped). `{ "action": "set.replace", "target": "picked", "value": { "bind": "event.selected" } }` |
| `list.replace` | `target` (an array state of `"string"` or `"number"` items), `value` (an event's list, or a literal list) | The whole list at once, in order, repeats kept, each value converted to the item type: `{ "action": "list.replace", "target": "files", "value": { "bind": "event.files" } }`. A list of objects is changed with `list.append`, `list.set` and `list.remove`. |
| `set.add`, `set.remove`, `set.toggle` | `target` (a set state), `value` (one string or number, like the set's items) |
| `set.clear` | `target` |
| `nav.go` | `to`: an `https:` URL, `mailto:`, `tel:`, a `/relative` path or an `#anchor` |
| `resource.refetch` | `resource` (declared in `resources`): starts a new request; an older one still in flight is ignored |
| `theme.toggle` | nothing: switches the page between the dark theme (the default) and the light one. The choice is kept for the next visit (`localStorage` `agui-theme`). Put it on a button, like a Navbar's `action` |

`where` picks the item by its fields instead of its position: `"where": { "id": { "bind": "event.id" } }` takes the first item whose `id` equals the event's `id`. Use it for events that do not come from inside an `each` (a Kanban `move`). Give `index` or `where`, not both.

## Notes

- `state.set` and `state.update` on an array state are errors (UI3006): use the `list.*` actions. On a set state use `set.*`.
- A set (`"type": "set"`, `"items": "string"` or `"number"`) holds each value once. `set.toggle` adds a value that is missing and removes one that is there. Read it with `has(set, value)` and `length(set)`.
- An `index` outside the list, or a `where` that matches nothing, is ignored, not an error.
- Values are converted to the declared item types, so a list never holds a wrong type.
- Unknown actions are UI3002 (with `didYouMean`), missing or unknown parameters UI3005.

## Next

[Expressions reference](reference-expressions.md) covers the functions that compute values. The [State and actions](tutorial-state.md) tutorial uses them one at a time.

## Lists and objects an event carries

Most events carry plain fields (`event.value`, `event.id`). Some carry a list or an object; the manifest names their type (`"selected": "string[]"`, `"first": {"fields": {"name": "string", "size": "number"}}`).

- A list goes into state with `set.replace` or `list.replace`, or is counted with `{ "fn": "length", "args": [{ "bind": "event.selected" }] }`. It cannot be shown as text directly (UI3016).
- An object fills an object state whole with `state.set` (`{ "action": "state.set", "target": "file", "value": { "bind": "event.first" } }`): every field of the state must be in the event's object with the same type (UI3006 otherwise); fields the state does not declare are left out. One field is read as `event.first.name`, with its type checked like any other value.
