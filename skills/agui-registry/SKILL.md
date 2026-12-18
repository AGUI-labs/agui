---
name: agui-registry
description: Write an AGUI registry manifest for a component library or design system, from its docs, types or source. Use when asked to make, extend or fix a manifest.json for AGUI, or to describe a UI library so an AI can build screens with it as AGUI JSON.
---

# Writing an AGUI registry manifest

A registry is the menu an AI orders from. The **manifest** is one JSON file that says which components exist, what each one is for, which props and events it has, and what may sit inside it. The compiler checks every AGUI document against it; the AI reads it to know what it may write. It has no code, and nothing in it depends on a framework: the state and data passing of React, Solid, Vue or Angular stay in the implementation, not here. AGUI's runtime owns state.

Reply with ONE JSON object, no fences, no commentary. Check it with `agui registry check manifest.json` and fix what it reports.

## Shape

```json
{
  "id": "my-ui",
  "version": "0.1.0",
  "compat": { "spec": "^1" },
  "components": { "Button": { "semantics": "Triggers an action.", "props": {}, "children": { "allow": "none" }, "events": {} } }
}
```

- `id` is required. `version` is `major.minor.patch`.
- Component names start with a capital letter: letters and digits only (`Button`, `DatePicker`, not `date-picker` or `Input.Field`).

## A component

```json
"Button": {
  "semantics": "Triggers an action when pressed. One primary button per view.",
  "props": {
    "label":    { "type": "string",  "required": true, "description": "Visible text." },
    "variant":  { "type": "string",  "enum": ["primary", "secondary", "danger"], "default": "primary", "description": "Emphasis." },
    "disabled": { "type": "boolean", "default": false, "description": "Blocks pressing." }
  },
  "children": { "allow": "none" },
  "events": { "press": { "description": "Fired when pressed." } }
}
```

- **`semantics`** is one or two sentences: what it is and when to use it (and when not). The AI chooses components by reading this.
- **`type`** is `string`, `number`, `boolean` or `array`. Nothing else.
- **`description`** on every prop and event. Say what it does, in a few words.
- **`enum`** wherever the choices are fixed. Every enum value must be of the prop's type. A `default` must be one of them.
- **`default`** must be the real default of the component, of the right type. A `required` prop must not have one.
- **`required`** only for props the component cannot work without (a Button's `label`).
- **`children.allow`** is `"any"` (it wraps other components), `"none"` (it is a leaf), or a list of component names that exist in this manifest.

## Props that hold lists or objects

An `array` prop declares `items`, the shape of each element, so the compiler can check what is inside:

```json
"Select": {
  "semantics": "A dropdown to pick one option from a list.",
  "props": {
    "options": { "type": "array", "items": "string", "required": true, "description": "The choices, as plain strings." },
    "value":   { "type": "string", "description": "The chosen option. Bind it to state to read it back." }
  },
  "children": { "allow": "none" },
  "events": { "change": { "description": "Fired when the user picks an option.", "payload": { "value": "string" } } }
},
"Table": {
  "semantics": "A grid of rows and columns for comparing records.",
  "props": {
    "columns": { "type": "array", "required": true, "description": "What to show: one object per column.",
      "items": { "type": "object", "fields": {
        "key":   { "type": "string", "required": true },
        "label": { "type": "string", "required": true },
        "align": { "type": "string", "enum": ["left", "right"] } } } },
    "rows": { "type": "array", "required": true, "description": "One object per row, keyed by the column keys.",
      "items": { "type": "object", "values": "scalar" } }
  },
  "children": { "allow": "none" }
}
```

`items` is `"string"`, `"number"`, `"boolean"` or `"scalar"` (string, number or boolean); or a closed object `{ "type": "object", "fields": { ... } }`; or an open map `{ "type": "object", "values": "scalar" }`. Array contents are fixed in the document: they cannot be bindings or expressions.

## Events

An event is something the user does that the document can react to. List the ones a screen needs (`press`, `change`, `close`), not every DOM event.

- Name events after the user's action, not the framework's callback: `press`, not `onClick`.
- Declare the **payload** so `{ "bind": "event.value" }` can be checked. Payload fields are only `string`, `number` or `boolean`. A text field's `change` carries `value:string`; a Checkbox's carries `checked:boolean`.
- No payload means the event carries nothing.

## Names to reuse

The same idea gets the same name in every registry, so documents and bindings look alike across libraries. Use these when the library has the concept; invent a name only when it does not.

| Idea | Name |
|---|---|
| Visible text of a control / text content / heading | `label` / `text` / `title` |
| Current value | `value` (string or number) |
| On or off | `checked` (Checkbox, Switch) |
| Shown or hidden | `open` |
| Blocks interaction / waiting | `disabled` / `loading` |
| Hint when empty | `placeholder` |
| Emphasis / size / spacing | `variant` / `size` / `gap` (string enums) |
| Choices | `options` (Select, MultiSelect), `tabs` (Tabs): arrays of strings |
| Events | `press` (no payload), `change` (`value` or `checked`), `close`, `open` |

Props are camelCase (`inputType`), events are the user's action without `on` (`press`, not `onClick`). If the library calls it something else (`isDisabled`, `onValueChange`), keep its name in `implementations`, not here. The full rule list, numbered, is `spec/registry-rules.md`.

## What to leave out

List only what a person can set from JSON.

- Leave out: `class`, `className`, `style`, `ref`, render functions, JSX/slot props, objects of code, callbacks that take non-primitive arguments, internal state.
- A library often has pieces that make up one thing (`Select` and `SelectItem`; `Tabs`, `TabList`, `Tab`). Describe the **whole thing as one component** with an `options` or `tabs` array, as above. A document should not need to assemble parts.
- Do not invent props the library does not have. If you are unsure a prop exists, leave it out; a missing prop is harmless, a made-up one is a bug the AI will hit.
- Do not describe what a component looks like. Describe what it is for.

## Which framework renders it (optional)

`implementations` is a pointer to the real components, keyed by target. The compiler ignores it; it is for humans and for the renderer on that platform.

```json
"implementations": {
  "web/solid": {
    "framework": "solid-2.0",
    "components": { "Button": { "slug": "button", "props": { "label": "$children", "variant": "variant", "disabled": "disabled" } } }
  }
}
```

`props` maps each AGUI prop to the prop of the library's component. Special values: `"$children"` (the text becomes the child), `"$class"` (becomes utility classes), `"$none"` (the library composes it itself). This is where framework differences go: the manifest above it stays the same for React, Solid or Vue.

## Check it

```sh
agui registry check manifest.json
agui registry check manifest.json --examples examples.json
```

Errors (fix all): unknown prop type, empty enum, enum value of the wrong type, a default that is not an enum value or not of the type, a children rule naming a component that does not exist, a payload field that is not string/number/boolean, a bad version, a bad component name. Warnings (fix them too): no `semantics`, no `description`, an `array` without `items`, `required` together with a `default`.

With `--examples` every example must compile against the manifest and every component must appear in at least one. Publish `manifest.json` on any https host and pin it: `agui check doc.json --registry https://host/manifest.json#sha256=<hex>`.

## Common mistakes

- A prop typed `object` or `function`: only `string`, `number`, `boolean`, `array` exist. Split an object into props, or leave it out.
- Table `columns` or Select `options` as a bare `"type": "array"`: add `items`.
- Event names copied from the framework (`onClick`, `onValueChange`): name the user's action.
- A `default` copied from the docs as text (`"false"`): it must be the JSON value (`false`).
- `semantics` that repeats the name ("A button."): say when to use it.
