---
title: Actions reference
description: The 8 actions an event can run, with their parameters.
group: Reference
order: 23
---

# Actions reference

An event handler is a list of actions, run in order. Each sees the writes of the ones before it.

## What you will learn

- Find the eight actions, with their parameters.


```json
"on": { "press": [ { "action": "state.update", "target": "count", "op": "inc" } ] }
```

| Action | Parameters |
|---|---|
| `state.set` | `target` (declared state), `value` (a literal of the state's type, a binding, or `event.<field>`) |
| `state.update` | `target`, `op`: `inc` or `dec` (number state) or `toggle` (boolean state), optional `by` (number, default 1) |
| `list.append` | `target` (array state), `value` (a plain value, or an object with every field) |
| `list.remove` | `target`, `index` (usually `{ "bind": "index" }`) |
| `list.set` | `target`, `index`, `value`, and `field` for object items |
| `list.clear` | `target` |
| `nav.go` | `to`: an `https:` URL, `mailto:`, a `/relative` path or an `#anchor` |
| `resource.refetch` | `resource` (declared in `resources`): starts a new request; an older one still in flight is ignored |

## Notes

- `state.set` and `state.update` on an array state are errors (UI3006): use the `list.*` actions.
- An `index` outside the list is ignored, not an error.
- Values are converted to the declared item types, so a list never holds a wrong type.
- Unknown actions are UI3002 (with `didYouMean`), missing or unknown parameters UI3005.

## Next

[Expressions reference](/agui-docs/reference-expressions) covers the functions that compute values. The [State and actions](/agui-docs/tutorial-state) tutorial uses them one at a time.
