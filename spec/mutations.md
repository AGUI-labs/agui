# POST and mutations (design draft, card f9)

Status: built (compiler UI3030..UI3032, runtime `Mutate` effect, web host, tests). Decisions taken: literals in `body` yes; confirm and credentials are host options; no chains in v1.

## Why

Resources are GET only: a page can read data but cannot send a login, a sign-up form, a new todo or a delete. Without this an AI cannot build a working form against a real server. Everything else a form needs (field checks, state, events) already exists.

## The shape

A `mutations` block next to `resources`. A resource reads on its own; a mutation runs only when a user event says so.

```json
"state": {
  "email": { "type": "string", "initial": "" },
  "password": { "type": "string", "initial": "" },
  "busy": { "type": "boolean", "initial": false },
  "err": { "type": "string", "initial": "" },
  "token": { "type": "string", "initial": "" }
},
"mutations": {
  "signIn": {
    "method": "POST",
    "url": "https://api.example.com/login",
    "body": { "email": "email", "password": "password" },
    "into": "token", "path": "data.token",
    "loading": "busy", "error": "err",
    "then": [ { "action": "nav.go", "to": "/home" } ]
  }
}
```

Button: `"on": { "press": [ { "action": "mutation.run", "mutation": "signIn" } ] }`

## Rules (the compiler checks all of them)

1. `method` is one of POST, PUT, PATCH, DELETE. GET stays a resource.
2. `url`: `https://`, or a path on the site that serves the page (`/api/users`), with the same host allow-list and `{state}` placeholders as resources (UI4004, UI4006, UI3019).
3. `body`: an object of JSON key to state name (a flat map, like `fields`). The runtime sends the current values as JSON (`content-type: application/json`). A key that names a missing state is an error. Passwords may be sent in a body (the whole point of a login); they stay forbidden in a url (UI3020).
4. A mutation never runs on load and never by itself. Only `mutation.run` from an event starts it. A second `mutation.run` while one is in flight is ignored (no double submit).
5. `loading` (boolean state) and `error` (string state) work like on resources. `into`/`path`/`fields` store the answer the same way.
6. `then`: a list of actions that run only after a success (2xx and valid JSON). Allowed: `state.set`, `list.*`, `resource.refetch`, `nav.go`. No `mutation.run` inside `then` (no chains in v1).
7. On failure the old state stays, `error` gets the server's message (`message` or `error` field of the JSON, else `HTTP <status>`), `then` does not run.
8. No custom headers in the document. The host decides credentials (cookies, an auth header). A document cannot invent or read a secret header.

## Fixes the resource problem on the way (card i2)

Resource response vs add-row race: a mutation's `then` should use `resource.refetch` rather than writing the list by hand, so the server stays the source of truth. A resource that is still loading when a `list.append` happens keeps the appended row only if it is declared `"merge": "append"` (i2, not part of v1).

## Runtime and host

- Rust runtime: a new effect `Mutate { method, url, body, into... }` returned from `dispatch`, same as `Fetch` today; the host performs it and reports `MutationDone { name, ok, json }`.
- Web host (`packages/web/host.js`): `fetch(url, { method, body, credentials })`, then call the runtime with the result.
- Compiler: new top-level key `mutations`, new action `mutation.run`, new diagnostics UI3030..UI3035 (unknown mutation, bad method, body key missing, `then` action not allowed, mutation.run in then, no state written).

## Tests to build with it

- Rust unit tests per rule above (accept and reject).
- Wasm = CLI parity for the new diagnostics.
- Browser end to end with a local server: login form (POST, token stored, nav), failure message shown, double click sends one request, `then` refetch updates a list.
- A live Gemini run: "build a login form that posts to https://api.example.com/login".

## Open decisions (need the owner)

1. Body as a flat state map only, or may it also contain literal values (`"source": "web"`)? Suggestion: allow `{ "literal": ... }` entries.
2. Should the host be able to require a confirmation for DELETE? Suggestion: yes, a host option, not a document field.
3. Is `credentials: include` (cookies) on by default? Suggestion: off; the host turns it on.
4. Are chains (`mutation.run` in `then`) wanted later? Suggestion: not in v1.
