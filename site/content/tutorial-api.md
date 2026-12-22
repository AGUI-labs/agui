---
title: API calls (resources)
description: Load data from a server into state, show loading and error states, and refetch.
group: Tutorials
order: 9
---

# API calls (resources)

A document cannot run code, so it cannot call `fetch`. It declares a **resource** instead: "this URL, and put the answer into this state". The runtime makes the request. The compiler checks it before anything runs.

## What you will learn

1. Declare a **resource**: a URL whose answer goes into state.
2. Show loading, error and success states.
3. Refetch, and fill a list from an API, within the limits AGUI sets on purpose.


```json
"resources": {
  "weather": {
    "url": "https://api.example.com/weather?city=Pune",
    "fields": { "city": "data.city", "temp": "data.temperature" },
    "loading": "busy",
    "error": "err"
  }
}
```

| Field | Meaning |
|---|---|
| `url` | An `https://` address. Only GET. |
| `into` + `path` | Put one value (or an array) into one state. `path` digs into the JSON: `data.city`, `items.0.name`. |
| `fields` | Instead of `into`: fill several states from one answer, `{ "state": "path" }`. All or nothing. |
| `loading` | A boolean state that is `true` from the start of the request until the answer. |
| `error` | A string state that stays empty, or holds a message when the request or the conversion fails. |
| `auto` | Default `true`: fetch when the UI appears. `false` waits for `resource.refetch`. |
| `mergeBy` | With `into` a list of rows: the rows' key field (`"id"`). The answer is merged with what the user did while it loaded, instead of replacing it. See below. |

## Show one answer in several states

All the examples on this page use a fake server (`api.example.com`), so they work offline and answer after a short delay.

```agui-live title=weather mock=weather rows=70
{
  "specVersion": "1",
  "state": {
    "city": { "type": "string", "initial": "Pune" },
    "name": { "type": "string", "initial": "-" },
    "temp": { "type": "number", "initial": 0 },
    "sky": { "type": "string", "initial": "" },
    "busy": { "type": "boolean", "initial": false },
    "err": { "type": "string", "initial": "" }
  },
  "resources": {
    "weather": {
      "url": "https://api.example.com/weather?city={city}",
      "fields": { "name": "data.city", "temp": "data.temperature", "sky": "data.sky" },
      "loading": "busy", "error": "err"
    }
  },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Weather" },
    "children": [
      { "kind": "component", "name": "Select", "props": { "label": "City", "options": ["Pune", "Delhi", "Mumbai", "Atlantis"], "value": { "bind": "state.city" } },
        "on": { "change": [
          { "action": "state.set", "target": "city", "value": { "bind": "event.value" } },
          { "action": "resource.refetch", "resource": "weather" }
        ] } },
      { "kind": "component", "name": "Row", "visible": { "bind": "state.busy" }, "children": [
        { "kind": "component", "name": "Spinner" },
        { "kind": "component", "name": "Text", "props": { "text": "Loading..." } }
      ] },
      { "kind": "component", "name": "Text", "props": { "text": { "bind": "state.err" } },
        "visible": { "fn": "gt", "args": [{ "fn": "length", "args": [{ "bind": "state.err" }] }, 0] } },
      { "kind": "component", "name": "Heading", "props": { "text": { "bind": "state.name" }, "level": 3 },
        "visible": { "fn": "not", "args": [{ "bind": "state.busy" }] } },
      { "kind": "component", "name": "Text",
        "props": { "text": { "fn": "concat", "args": [{ "bind": "state.temp" }, " °C, ", { "bind": "state.sky" }] } },
        "visible": { "fn": "not", "args": [{ "bind": "state.busy" }] } }
    ]
  }
}
```

What each piece does:

- **`{city}` in the URL** is replaced by the current value of the `city` state (safely encoded) at the moment each request starts. It may appear after the host, never in it.
- **`resource.refetch`** in the Select's handler starts a new request after `city` is set. An older request still in flight is ignored.
- **`loading`** drives the spinner; **`error`** drives the message. Choose "Atlantis": the fake server has no such city, the request fails, `err` gets a message and the old value stays.
- The first frame already shows `busy = true`, because `auto` is on.

## Fill a list from an API

Use `into` with an array state. `path` must reach an array, and every item is checked against the declared `items`.

```agui-live title=prices mock=prices rows=56
{
  "specVersion": "1",
  "state": {
    "prices": { "type": "array", "items": { "fields": { "name": "string", "price": "number" } }, "initial": [] },
    "busy": { "type": "boolean", "initial": false },
    "err": { "type": "string", "initial": "" }
  },
  "resources": {
    "prices": { "url": "https://api.example.com/prices", "into": "prices", "path": "items", "loading": "busy", "error": "err" }
  },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Prices" },
    "children": [
      { "kind": "component", "name": "Text", "props": { "text": "Loading prices..." }, "visible": { "bind": "state.busy" } },
      { "kind": "component", "name": "Text", "props": { "text": { "bind": "state.err" } }, "visible": { "fn": "gt", "args": [{ "fn": "length", "args": [{ "bind": "state.err" }] }, 0] } },
      { "kind": "each", "of": { "bind": "state.prices" }, "as": "p", "children": [
        { "kind": "component", "name": "Row", "children": [
          { "kind": "component", "name": "Text", "props": { "text": { "bind": "p.name" } } },
          { "kind": "component", "name": "Badge", "props": { "label": { "fn": "concat", "args": ["₹", { "bind": "p.price" }] } } }
        ] }
      ] },
      { "kind": "component", "name": "Button", "props": { "label": "Reload", "variant": "secondary", "disabled": { "bind": "state.busy" } },
        "on": { "press": [{ "action": "resource.refetch", "resource": "prices" }] } }
    ]
  }
}
```

## Sending data (POST, PUT, PATCH, DELETE)

A resource only reads. To send something, declare a **mutation** and start it from a button. It never runs by itself.

```json
"mutations": {
  "signIn": {
    "method": "POST", "url": "https://api.example.com/login",
    "body": { "email": "email", "password": "password" },
    "into": "token", "path": "data.token", "loading": "busy", "error": "err",
    "then": [ { "action": "nav.go", "to": "/home" } ]
  }
}
```

The button: `"on": { "press": [ { "action": "mutation.run", "mutation": "signIn" } ] }`.

- `body` maps a JSON key to a state name (or `{ "literal": "web" }`). The values keep their types. A password may go in the body, never in the url.
- `loading`, `error` and `into` work as on a resource. After a failure the server's `message` is shown in `error` and `then` does not run.
- `then` runs only after a success: set states, change lists, `resource.refetch` (the usual way to refresh a list after adding a row), `nav.go`. No chains.
- A double click sends one request. The document cannot set headers; the host decides cookies (`credentials`) and can ask first (`confirm`, for example before every DELETE).

## Limits (on purpose)

- `https://` only, no custom headers, 15 seconds then it gives up. A resource is GET only and sends no cookies. A failed request keeps the previous value and sets `error`.
- A URL placeholder can never carry a password-like value (UI3020), and you can restrict which servers a document may contact (UI4006). See [Safety](/agui-docs/safety).
- Browsers enforce CORS: the server must allow your page to read its answer.

## Next

[Safety](/agui-docs/safety) explains which servers a document may talk to and how you control that. [Components: use and create](/agui-docs/tutorial-components) shows how to add your own.

## Keep what the user does while a list loads

A list that loads from the server and that the user can also change (add a row, edit one, remove one) has a race: the user adds a row while the answer is on its way, the answer arrives and replaces the whole list, and the new row is gone. `"mergeBy": "id"` fixes it. The answer is merged by the rows' key:

| While the answer loaded, the user… | After the answer |
|---|---|
| added a row | it stays, after the answer's rows (unless the answer already has that key) |
| edited a row | the edit stays |
| removed a row | it stays removed |
| did nothing to a row | the answer's version, in the answer's order; rows the answer no longer has go |

```json
"resources": { "todos": { "url": "https://api.example.com/todos", "into": "todos", "mergeBy": "id", "loading": "busy" } }
```

The next answer is merged the same way against this one, so a refetch while loading loses nothing either. Save the user's changes with a mutation: the merge keeps them on screen, it does not send them anywhere.
