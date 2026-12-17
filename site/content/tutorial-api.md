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
3. Refetch, and fill a list from an API, within the limits Luna sets on purpose.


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

## Show one answer in several states

All the examples on this page use a fake server (`api.example.com`), so they work offline and answer after a short delay.

```luna-live title=weather mock=weather rows=70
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

```luna-live title=prices mock=prices rows=56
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

## Limits (on purpose)

- GET only, `https://` only, no cookies, no custom headers, 15 seconds then it gives up. A failed request keeps the previous value and sets `error`.
- You cannot send data to a server (no POST). Luna is for showing and navigating, not yet for submitting.
- A URL placeholder can never carry a password-like value (UI3020), and you can restrict which servers a document may contact (UI4006). See [Safety](/luna-docs/safety).
- Browsers enforce CORS: the server must allow your page to read its answer.

## Next

[Safety](/luna-docs/safety) explains which servers a document may talk to and how you control that. [Components: use and create](/luna-docs/tutorial-components) shows how to add your own.
