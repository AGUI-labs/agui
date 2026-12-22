---
title: Forms and validation
description: Build a sign-up form whose fields check themselves, show errors, and keep Submit off until the form is good.
group: Tutorials
order: 12
---

# Forms and validation

A form field checks itself. You say the rule in its props; the field shows the error and tells you in its events whether it is valid.

## What you will learn

1. Put a field's own rules in its props: `required`, `inputType`, `pattern`, `checks`.
2. Check two fields against each other (confirm password) with `error`.
3. Keep **Submit** disabled until every field is valid, using `event.valid`.

## One field's rules

```json
{ "kind": "component", "name": "Input",
  "props": { "label": "Email", "inputType": "email", "required": true, "message": "Enter a valid email" } }
```

`inputType` can be `email`, `url`, `tel` or `number`. `required`, `minLength`, `maxLength`, `min`, `max` and `pattern` (a regular expression the whole text must match) work the same way. `message` replaces the built-in error text. The error shows after the person leaves the field.

Several rules, each with its own message, go in `checks`. They run in order and the first one that fails shows its message:

```json
"checks": [
  { "rule": "required", "message": "Password is required" },
  { "rule": "minLength", "value": 8, "message": "At least 8 characters" },
  { "rule": "pattern", "pattern": "(?=.*[0-9]).+", "message": "Add a number" }
]
```

## Two fields against each other

A rule that compares fields cannot live in one field's props. Put it in `error`: the field shows it at once when it is not empty.

```json
"error": { "fn": "if", "args": [
  { "fn": "and", "args": [
    { "fn": "gt", "args": [{ "fn": "length", "args": [{ "bind": "state.confirm" }] }, 0] },
    { "fn": "neq", "args": [{ "bind": "state.password" }, { "bind": "state.confirm" }] } ] },
  "Passwords do not match", "" ] }
```

## Keep Submit off until the form is good

`change` and `blur` carry `valid`. Store it in one boolean state per field, then disable the button until all of them are true.

## A sign-up form

```agui-live title=signup rows=90
{
  "specVersion": "1",
  "state": {
    "name": { "type": "string", "initial": "" },
    "email": { "type": "string", "initial": "" },
    "password": { "type": "string", "initial": "" },
    "confirm": { "type": "string", "initial": "" },
    "nameOk": { "type": "boolean", "initial": false },
    "emailOk": { "type": "boolean", "initial": false },
    "passwordOk": { "type": "boolean", "initial": false },
    "done": { "type": "boolean", "initial": false }
  },
  "root": {
    "kind": "component", "name": "Card", "props": { "title": "Create your account" },
    "children": [
      { "kind": "component", "name": "Input",
        "props": { "label": "Name", "value": { "bind": "state.name" }, "required": true, "message": "Tell us your name" },
        "on": { "change": [
          { "action": "state.set", "target": "name", "value": { "bind": "event.value" } },
          { "action": "state.set", "target": "nameOk", "value": { "bind": "event.valid" } } ] } },
      { "kind": "component", "name": "Input",
        "props": { "label": "Email", "inputType": "email", "value": { "bind": "state.email" }, "required": true, "message": "Enter a valid email" },
        "on": { "change": [
          { "action": "state.set", "target": "email", "value": { "bind": "event.value" } },
          { "action": "state.set", "target": "emailOk", "value": { "bind": "event.valid" } } ] } },
      { "kind": "component", "name": "Input",
        "props": { "label": "Password", "inputType": "password", "value": { "bind": "state.password" },
          "checks": [
            { "rule": "required", "message": "Password is required" },
            { "rule": "minLength", "value": 8, "message": "At least 8 characters" },
            { "rule": "pattern", "pattern": "(?=.*[0-9]).+", "message": "Add a number" } ] },
        "on": { "change": [
          { "action": "state.set", "target": "password", "value": { "bind": "event.value" } },
          { "action": "state.set", "target": "passwordOk", "value": { "bind": "event.valid" } } ] } },
      { "kind": "component", "name": "Input",
        "props": { "label": "Confirm password", "inputType": "password", "value": { "bind": "state.confirm" },
          "error": { "fn": "if", "args": [
            { "fn": "and", "args": [
              { "fn": "gt", "args": [{ "fn": "length", "args": [{ "bind": "state.confirm" }] }, 0] },
              { "fn": "neq", "args": [{ "bind": "state.password" }, { "bind": "state.confirm" }] } ] },
            "Passwords do not match", "" ] } },
        "on": { "change": [{ "action": "state.set", "target": "confirm", "value": { "bind": "event.value" } }] } },
      { "kind": "component", "name": "Button",
        "props": { "label": "Sign up", "variant": "primary",
          "disabled": { "fn": "not", "args": [{ "fn": "and", "args": [
            { "bind": "state.nameOk" }, { "bind": "state.emailOk" }, { "bind": "state.passwordOk" },
            { "fn": "gt", "args": [{ "fn": "length", "args": [{ "bind": "state.confirm" }] }, 0] },
            { "fn": "eq", "args": [{ "bind": "state.password" }, { "bind": "state.confirm" }] } ] }] } },
        "on": { "press": [{ "action": "state.set", "target": "done", "value": true }] } },
      { "kind": "component", "name": "Text", "props": { "text": "Account created." }, "visible": { "bind": "state.done" } }
    ]
  }
}
```

Type in the fields: errors appear when you leave one, and **Sign up** stays off until every rule passes and the two passwords match.

## Rules to remember

- Let the field check itself. Do not write your own error `Text` for a rule a prop already covers.
- Dates are text: use `min` and `max` on a DatePicker, never `lt` or `gt` (UI3011).
- Which props a field has comes from the registry: check the component's list.
