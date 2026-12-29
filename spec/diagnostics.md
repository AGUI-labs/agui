# AGUI diagnostics

Compiler and runtime emit the same format. An AI agent reads `hint` to fix its output, so hints are part of the contract.

```json
{ "code": "UI2004", "severity": "error",
  "message": "Prop 'varient' is not defined on Card",
  "pointer": "/root/props/varient",
  "hint": { "didYouMean": "variant", "allowed": ["title", "variant"] } }
```

`pointer` is an RFC 6901 JSON Pointer into the source document.

| Range | Meaning |
|---|---|
| UI1xxx | parse / shape |
| UI2xxx | registry and props |
| UI3xxx | semantics (keys, actions, bindings) |
| UI4xxx | limits and security |
| UI5xxx | runtime patch (reserved) |

| Code | Meaning | Hint fields |
|---|---|---|
| UI1001 | Invalid JSON | `line`, `column` |
| UI1002 | Document is not an object | |
| UI1003 | Unsupported or missing `specVersion` | `allowed` |
| UI1004 | Missing `root` | |
| UI1005 | Node is not an object | |
| UI1006 | Node missing `kind` | `allowed` |
| UI1007 | Text `value` must be a string or binding | |
| UI1008 | Element missing `tag` / component missing `name` | |
| UI1009 | Unknown node kind | `allowed`, `didYouMean` |
| UI1010 | `children` must be an array | |
| UI1011 | `key` must be a string | |
| UI1012 | `props` / `state` / `on` has the wrong shape | |
| UI1013 | `visible` on a fragment (it has no element of its own) | `fix` |
| UI1014 | Unknown field on a node or the document (a misspelled key is never silently ignored) | `allowed`, `didYouMean` |
| UI2001 | Component not in registry | `available`, `didYouMean`, `synonymFor` (every component that lists the word as a synonym) |
| UI2002 | Element tag not allowed | `allowed`, `didYouMean` |
| UI2004 | Prop not defined on component | `allowed`, `didYouMean` |
| UI2005 | Required prop missing | `prop`, `type`, `description` |
| UI2006 | Prop has wrong type or a value outside its enum | `expected` / `allowed`, `didYouMean` |
| UI2007 | Children not allowed here | `allow` |
| UI2008 | Event not defined | `allowed`, `didYouMean` |
| UI2009 | Array item has the wrong type, a value outside its enum, or is a binding/expression (items are plain values) | `expected`, `allowed` |
| UI2010 | Unknown field inside an array item | `allowed`, `didYouMean` |
| UI2011 | Array item is missing a required field | `field`, `type` |
| UI2012 | `slot` used outside a composite component's template | `allowed` |
| UI2013 | Composite components nested too deep (16): a composite that uses itself | |
| UI2017 | warning: the component is deprecated (the registry says what to use instead); old documents still compile | |
| UI2018 | A core `Box` prop is not written literally (a binding or expression), is not a checked colour (theme name or `#rgb`, `#rrggbb`, `#rrggbbaa`), an `https` picture address, or a number in range, or `gradientFrom`/`gradientTo` are not given together | `use` |
| UI2019 | A document-defined component (`components`) has an unusable name (capital letter, then letters and digits) or one the registry already has, or is `Box` | |
| UI2020 | A document-defined component has no `template` object, or is not a valid definition | |
| UI2014 | Attribute not allowed on an `element` (anything but the HTML attributes AGUI lists, `data-*` and `aria-*`; `on*` is UI4003) | `allowed`, `also`, `didYouMean` |
| UI2015 | `style` on an `element` or a component is not a literal string, or has `url()`, other resource-loading functions, `@`, a backslash, `expression`, `var()` without a fallback, `position` other than static/relative, or a viewport-height unit (`vh`, `dvh`, `svh`, `lvh`, `vmin`, `vmax`: a preview grows without end) | `use` |
| UI2016 | `class` on an `element` or a component is not a literal string, or names a class the registry does not list (the host has no CSS for it). Only when the registry lists classes (`styles.classes`) | `didYouMean`, `registryClasses` |
| UI3001 | Duplicate key | `firstSeenAt` |
| UI3002 | Action missing or not allowlisted | `allowed`, `didYouMean` |
| UI3003 | Binding refers to undeclared state | `declared`, `didYouMean` |
| UI3004 | Malformed binding | |
| UI3005 | Action parameter missing or unknown | `allowed`, `didYouMean`, `missing`, `parameters` |
| UI3006 | Action parameter value invalid (undeclared target, bad op, type mismatch, undeclared resource) | `declared`, `allowed`, `expected`, `didYouMean` |
| UI3007 | `event.<field>` not carried by this event | `available` |
| UI3008 | State declaration invalid (missing `type`, or `initial` does not match it at any depth; a set without `items` of `string`/`number`, or with duplicate `initial` values; a nested field that is not a list `{type: array, items}` or an object `{type: object, fields}`, or deeper than 4 levels) | `allowed`, `expected` |
| UI3009 | warning: state declared but never shown (changing it has no visible effect) | `fix` |
| UI3010 | warning: state shown but no action ever changes it | `fix` |
| UI3011 | Expression or `visible` type error (wrong argument type, `visible` not boolean, `if` branches differ, bound prop of the wrong type) | `expected`, `got` |
| UI3012 | Unknown expression function | `allowed`, `didYouMean` |
| UI3013 | Malformed expression (missing `args`, wrong argument count, unknown key) | `min`, `max`, `allowed` |
| UI4001 | Tree too deep (max 64) | |
| UI4002 | Too many nodes (max 100,000) | |
| UI3014 | Resource declaration invalid (not an object, missing `url` or `into`, `path`/`auto` of the wrong type, `mergeBy` not a field of the `into` rows) | `fix`, `fields`, `didYouMean` |
| UI3015 | Resource names a state that is not declared, or `loading`/`error` has the wrong state type | `declared`, `expected`, `didYouMean` |
| UI3016 | An array or set state used where a value is needed (shown, compared); only `each.of` (arrays), `length`, `has` (sets) and a whole-array prop binding accept it | `use` |
| UI3017 | `each` is wrong: no/invalid `of`, bad `as`, no children, `of` naming a set, or nested inside another `each` | `example`, `fix` |
| UI3019 | Resource url template wrong: a placeholder in the host, `{` or `}` unmatched, not a state name, or an array state | `example` |
| UI3021 | An array state bound to an array prop does not fit the prop's `items`: scalar vs object, a wrong field type, or a required field the state lacks | `state`, `stateItems`, `propItems` |
| UI2021 | Warning: a Box `accent` or `onAccent` has no effect because the registry has no `hooks` | `fix` |
| UI3030 | A mutation has no valid `method` (POST, PUT, PATCH or DELETE; a GET is a resource) | `allowed`, `didYouMean` |
| UI3031 | A mutation `body` is not an object of JSON key to state name or `{"literal": value}`, or names a state that is not declared | `declared`, `didYouMean`, `example` |
| UI3032 | A mutation `then` is not a list, or starts another mutation (no chains in v1) | `fix` |
| UI3020 | A resource url sends a secret: the placeholder state is bound to a password field (an enum prop of the component with value `password`), or its name contains password, passwd, secret, token, cookie, cvv or ssn. The name rule is a net with holes; the bind rule is the one to rely on | `fix` |
| UI3018 | Item binding or list field wrong: unknown field (`didYouMean`), object bound without a field, plain value bound with a field | `allowed`, `didYouMean` |
| UI4003 | Inline event-handler prop (`onclick`...) | `use` |
| UI4004 | URL scheme not allowed | `allowedSchemes` |
| UI4006 | Host not allowed: the host (CLI `--allow-host`, `AGUI_ALLOW_HOSTS`, wasm `check_with_hosts`) set a list of servers and this address on another server points elsewhere: a resource, `nav.go`, a link or picture in any prop or list item (`href`, `primaryHref`, `image`, `links[].href`), or an address the document puts in state. `//host` counts as another server. Not a spec rule: the document is checked against a policy the host chose | `allowedHosts`, `fix` |
| UI4005 | Expression nested deeper than 16 levels | |
| UI4010 | A link to a page of the site (`href`, a `...Href` prop or `nav.go` to an address that starts with `/` and has no file extension) names no page in `pages/`. Only for a page of a project with a `pages/` folder | `allowed`, `didYouMean` |
| UI4011 | `meta.title`, `meta.description` or `meta.image` of a page, the layout or a project's only document is not a text, `meta` is not an object, or the picture is not a file of `public/` (its name is compared letter by letter). A key that looks like a misspelled one of the three is a warning. Only in a project | `allowed`, `didYouMean` |

## Action parameters

Actions are allowlisted and their parameters are part of the spec.

| Action | Parameters |
|---|---|
| `state.set` | `target` (declared state), `value` (literal, `{"bind":"state.x"}` or `{"bind":"event.<field>"}`). A literal must match the state's type. |
| `state.update` | `target` (declared state), `op` (`inc`, `dec` need a number state; `toggle` needs a boolean), optional `by` (number) |
| `list.append` | `target` (array state), `value`: a plain value, or for object items an object with every field (each an operand) |
| `list.remove` | `target`, and which item: `index` (operand, usually `{"bind":"index"}`) **or** `where` (see below) |
| `list.set` | `target`, which item (`index` or `where`), `value`, and `field` for object items |
| `list.clear` | `target` |
| `set.replace` | `target` (set state), `value` (an event's list, or text), `separator` (optional, 1 to 3 characters, default `,`) |
| `list.replace` | `target` (array state of plain items), `value` (an event's list, or a literal list of plain values) |
| `set.add` / `set.remove` / `set.toggle` | `target` (set state), `value` (one scalar of the set's item type) |
| `set.clear` | `target` |
| `nav.go` | `to` (`https:`, `mailto:`, `tel:`, `/relative` or `#anchor`) |
| `resource.refetch` | `resource` (declared in the document's `resources`): starts a new request, an older one still in flight is ignored |
| `theme.toggle` | no fields: the host switches the page between the dark theme (default) and the light one and keeps the choice |

`where` is an object of field values, `{"id": {"bind":"event.id"}}`: the action takes the first item whose listed fields all equal them (several fields mean AND). Use it when the event does not come from inside an `each` (a Kanban `move`) and so has no position. Exactly one of `index` and `where` is required (UI3005 for none or both); `where` needs object items, every key must be a field of the items (UI3018) and every value must fit that field's type (UI3006). If nothing matches, nothing changes.

`event.<field>` reads the payload of the event the handler is attached to. The registry manifest declares each component event's payload, for example `Input.change` carries `value`. Plain elements: `change` carries `value`; `press` and `submit` carry nothing.

## Conditional rendering and expressions (spec 1.1)

Any node except a fragment may carry `"visible"`: `true`/`false`, `{"bind":"state.x"}` or an expression. The node exists only while it is true. Hidden nodes keep their place; their descendants are not shown either.

An expression is `{"fn": name, "args": [operand, ...]}`. An operand is a string, number, boolean, binding or expression. Expressions are pure functions of state: no loops, no variables, no side effects, so they always terminate and cost is bounded by size.

| Function | Arguments | Result |
|---|---|---|
| `eq`, `neq` | 2, same type | boolean |
| `gt`, `gte`, `lt`, `lte` | 2 numbers | boolean |
| `not` | 1 boolean | boolean |
| `and`, `or` | 2+ booleans | boolean |
| `add`, `mul`, `min`, `max` | 2+ numbers | number |
| `sub` | 2 numbers | number |
| `concat` | 2+ of any type | string |
| `length` | 1 string, array or set | number |
| `has` | 2: a set state, a value of its item type | boolean |
| `if` | boolean, then, else (same type) | that type |
| `before`, `after` | 2 dates as text (`YYYY-MM-DD`, optional `THH:MM` or `THH:MM:SS`); a literal must be a real date (UI3011) | boolean, false when either is empty or not a date |
| `matches` | text, a literal pattern of at most 200 characters that compiles (UI3011) | boolean: the whole text matches (anchored at both ends; linear time, no look-around) |

Typing: state bindings take the declared state type; `event.<field>` is untyped (accepted anywhere a type is expected). A string prop accepts any scalar; a number or boolean prop needs that type. Event bindings are allowed only in action values.

## Action semantics

The actions of one handler run in order, and each action sees the writes of the ones before it (`state.update count inc` followed by `state.set total = count * 10` uses the new count). A renderer whose signals update lazily must keep a synchronous copy for handlers; the solidUI kit does (`runtime.ts`), and its tests fail if it does not. State shown on screen updates after the handler finishes.

## Typed array props (spec 1.2)

A manifest prop of `type: "array"` may declare `items`, the shape of every element:

| `items` | Meaning |
|---|---|
| `"string"`, `"number"`, `"boolean"`, `"scalar"` | every element is that type (`scalar` = string, number or boolean) |
| `{"type":"object","fields":{"key":{"type":"string","required":true,"enum":[...]}}}` | closed object: unknown fields (UI2010), missing required fields (UI2011), wrong types or enum values (UI2009) are errors |
| `{"type":"object","values":"scalar"}` | open map: any keys, every value of that type (a table row) |

Array contents written in the document are fixed: elements cannot be bindings or expressions. To show data that changes (a fetched list, items the user adds), give the whole prop one array state instead: `"rows": {"bind": "state.users"}`. Only the whole state works (not `state.users.name`, not an expression), the state must be an array whose items fit the prop's `items` (UI3021), and the host gets the new array on every change. Limits: only string, number and boolean field types are compared, so an `enum` on an item field (UI2009 for a literal array) is not enforced for a bound state, and a prop whose items hold a nested list (Footer `columns[].links[]`) cannot take a state at all, because array-state fields are scalars. Write those as literals. Example: `Table.columns` is `[{key,label,align?}]`, `Table.rows` is a list of `{columnKey: value}` maps.

## Resources (spec 1.3)

A resource is one HTTPS GET whose JSON answer lands in a declared state. It is declarative: no code, no URL templating yet.

```json
"state": { "city": {"type":"string","initial":"-"}, "busy": {"type":"boolean"}, "err": {"type":"string"} },
"resources": { "weather": { "url": "https://api.example.com/w", "into": "city", "path": "data.city", "loading": "busy", "error": "err" } }
```

| Field | Meaning |
|---|---|
| `url` | required: `https://host/...`, or a path on the site that serves the page, `/api/...` (no host, so no other server: `//host` is refused). Anything else is UI4004. May contain `{state}` placeholders after the host (spec 1.5): the current value of a declared string, number or boolean state, percent-encoded, at the time each request starts. A placeholder in the host, an unmatched brace, a name that is not a state identifier or an array state is UI3019; an undeclared state is UI3015. Changing a placeholder state does not fetch by itself: set it and `resource.refetch` in the same handler |
| `into` | the state that receives the value (a scalar or an array state). Use `into` or `fields`, not both |
| `path` | optional with `into`: dot path into the JSON, `data.city`, `items.0.title` |
| `fields` | instead of `into`: `{ "<state>": "<path>", ... }`. One request fills several states, for example `{"city": "city", "temp": "main.tempC"}`. All or nothing: if one field does not convert, none is written and `error` says which (`temp: expected a number, got a string`) |
| `loading` | optional boolean state: `true` from the request until its answer |
| `error` | optional string state: empty, or a message when the request or the conversion failed |
| `auto` | optional, default `true`: fetch when the UI mounts. `false` waits for `resource.refetch` |
| `mergeBy` | optional, with `into` a list of rows: the key field. The answer is merged with rows the user added, changed or removed since the last answer (or since the first request) instead of replacing them |

Runtime rules (every implementation must follow them; the Rust runtime does):
- The first frame already shows `loading = true` for `auto` resources.
- A string state accepts a string, number or boolean from the JSON (numbers become text). A number state needs a number, a boolean state a boolean. Anything else, a missing path or invalid JSON sets `error` and leaves `into` unchanged.
- A failed request or conversion keeps the previous value. A new request clears `error`.
- Each request has an id; an answer for an older id is dropped.
- The host sends no cookies and gives up after 15 seconds. Only `https:` URLs are fetched, even if a hand-edited artifact says otherwise.
- States named by a resource count as written (no UI3010 warning for them).

`nav.go` is passed to the host. `#anchor` changes the hash; other targets leave the page unless the app supplies its own `onNavigate` (client-side routing).

## Array state and `each` (spec 1.4)

```json
"state": { "todos": { "type": "array", "items": { "fields": { "title": "string", "done": "boolean" } }, "initial": [] } },
...
{ "kind": "each", "of": { "bind": "state.todos" }, "as": "todo", "children": [
    { "kind": "component", "name": "Text", "props": { "content": { "bind": "todo.title" } } },
    { "kind": "component", "name": "Button", "props": { "label": "Delete" },
      "on": { "press": [ { "action": "list.remove", "target": "todos", "index": { "bind": "index" } } ] } } ] }
```

- **State:** `"type": "array"` with `items`: `"string"|"number"|"boolean"`, or `{"fields": {name: type}}` where a type is a scalar or a nested list `{"type": "array", "items": ...}` or object `{"type": "object", "fields": {...}}` (up to 4 levels). Every item is checked all the way down (UI3008). Default `[]`.
- **`each`:** `of` is a binding to one array state, `as` names the item (default `item`; not `state`, `event`, `index`). Its `children` are a template, repeated once per item, in place (the `each` has no element of its own, like a fragment). `visible` on the `each` itself is not allowed; put it on a child.
- **Inside the template:** `{"bind":"<as>"}` for plain-value items, `{"bind":"<as>.<field>"}` for object items, `{"bind":"index"}` for the 0-based position. They work in props, text, `visible`, expressions and action values. Template nodes can also read ordinary state.
- **One level:** an `each` inside an `each` is UI3017.
- **Sets (1.7):** `"type": "set"` with `items` `"string"` or `"number"` and an optional `initial` without duplicates (UI3008): a list that holds each value once, in insertion order. Change it with `set.add`, `set.remove`, `set.toggle`, `set.clear`; read it with `has(set, value)` and `length(set)`. `list.*` and `state.set` on a set are UI3006, `set.*` on anything else too. A set cannot be shown, repeated with `each` (UI3017) or filled by a resource (UI3015); an array prop may take it like an array state (`"options": {"bind": "state.picked"}`).
- **Arrays are not values:** only `each.of`, `length` and a whole-array prop binding (`"rows": {"bind": "state.users"}` on a prop of type array) accept an array state (UI3016). `{"fn":"length","args":[{"bind":"state.todos"}]}` counts items. `state.set` and `state.update` on an array state are UI3006.
- **List actions** are in the action table. An `index` that is not a whole number inside the list, or a `where` that matches no item, is ignored (no error). A `where` cannot match an item field named `bind` or `fn` (use `index`). Values are converted to the declared item types, so an array never holds a wrong type, even when the value came from loosely typed event data (`event.value` into a number field gives `0` if it is not numeric).
- **Resources** may fill an array state: `path` must reach an array, each item is checked strictly (numbers must be numbers, a missing field is an error, extra fields are dropped). On any error nothing is written and `error` is set (`item 3: 'n': expected a number, got a string`).

Runtime rules:
- Copies of the template are matched to items **by position**, not by identity. Deleting row 2 of 5 updates rows 2 to 4 with the next item's values and removes the last copy. A row's own DOM state (typed text, focus) belongs to the position, not to the item. A `key` per item is a later extension.
- Only what reads a changed item field is updated: flipping one `done` touches that row's badge, not the list.
- Rows under a hidden parent cost nothing, and come back with current data.
- Copies are limited by `MAX_NODES` like the rest of the tree only at compile time; the runtime does not cap the item count.
