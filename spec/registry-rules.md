# Registry manifest rules

One format for every UI library. A manifest that follows these rules can be written by any model, checked by any machine, and bound to any framework. Each rule says who enforces it.

**Enforced by:** `schema` = `spec/registry-manifest.schema.json` (hand it to a model as its output schema); `check` = `agui registry check` (errors fail it, warnings do not); `review` = a person reads it, because no tool can tell.

## The file

| # | Rule | Enforced by |
|---|---|---|
| R1 | One JSON object with `id`, `version` (`major.minor.patch`) and `components`. `compat` and `implementations` are optional. | schema, check |
| R2 | The manifest holds no code and nothing framework-specific. State, data passing and lifecycle belong to AGUI's runtime. | review |

## Components

| # | Rule | Enforced by |
|---|---|---|
| R3 | Component names are PascalCase: a capital letter, then letters and digits (`DatePicker`). | schema, check |
| R4 | Every component has `semantics`: one or two sentences saying what it is and when to use it. The AI chooses by reading it. | schema (present), review (good) |
| R5 | `children.allow` is `"any"`, `"none"` or a list of component names that exist here. | schema, check |
| R6 | A library's parts that make one thing (`Select` + `SelectItem`) are described as **one** component with an array prop. A document never assembles parts. | review |
| R7 | Only what a person can set from JSON is listed. No `class`, `style`, `ref`, render functions, JSX props, objects of code or internal state. | review |
| R8 | Nothing is invented. If you are unsure a prop exists, leave it out. | review |

## Props

| # | Rule | Enforced by |
|---|---|---|
| R9 | A prop has `type` (`string`, `number`, `boolean`, `array` or `set`) and a `description`. | schema, check |
| R10 | Prop names are camelCase (`inputType`). | schema, check (warning) |
| R11 | Fixed choices use `enum`. Enum values are of the prop's type, and `default` is one of them. | check |
| R12 | `default` is the component's real default, as a JSON value of the right type (`false`, not `"false"`). | check (type), review (real) |
| R13 | `required` is only for props the component cannot work without. A required prop has no default. | check (warning) |
| R14a | A `set` prop says which ones are chosen (a table's ticked rows): `items` is `"string"` or `"number"`. A document binds a set state with those items to it, or writes a list of unique values. | check |
| R14 | An `array` prop has `items`: `"string"`, `"number"`, `"boolean"`, `"scalar"`, a closed object `{type:"object", fields:{...}}` or an open map `{type:"object", values:"scalar"}`. | check (warning) |

## Events

| # | Rule | Enforced by |
|---|---|---|
| R15 | An event is named after the user's action, camelCase, with no `on` prefix and no framework name (`press`, `change`, `close`). | schema (camelCase), check (the `on` prefix, as a warning) |
| R16 | An event has a `description`. | schema, check |
| R17 | `payload` lists the fields the event carries, each `string`, `number`, `boolean`, a list `string[]` or `number[]`, or an object `{"fields": {"name": "string", ...}}` whose fields are plain types (`{"value":"string"}`, `{"selected":"string[]"}`, `{"first":{"fields":{"name":"string","size":"number"}}}`). No payload means it carries nothing. | schema, check |

## Mapping (optional)

| # | Rule | Enforced by |
|---|---|---|
| R18 | `implementations[target].components[Name]` names where the real component lives and how AGUI's props and events map to it. Fields: `import`, `export`, `slug`, `props`, `events`, `adapter: "custom"`. See `docs/REGISTRY.md`. | check |
| R19 | A mapped prop or event must exist in the manifest. Every prop is mapped, to a library prop or `"$children"`, `"$class"`, `"$none"`. | check |

## Names every library should share

Binding is easiest when the same idea has the same name in every registry. Use these when the library has the concept; invent a name only when it does not.

| Idea | Name | Type |
|---|---|---|
| Visible text of a control | `label` | string |
| Text content | `text` | string |
| Heading above a block | `title` | string |
| Current value | `value` | string or number |
| On or off | `checked` (Checkbox, Switch) | boolean |
| Shown or hidden | `open` | boolean |
| Blocks interaction | `disabled` | boolean |
| Waiting | `loading` | boolean |
| Hint when empty | `placeholder` | string |
| Visual emphasis | `variant` | string enum |
| Size | `size` | string enum |
| Choices to pick from | `options` (Select, MultiSelect), `tabs` (Tabs) | array of string |
| Spacing between children | `gap` | string enum |
| User pressed it | `press` | no payload |
| Value changed | `change` | `value` (text, number, choice) or `checked` (Checkbox, Switch) |
| Dismissed | `close` | no payload |
| Opened | `open` | no payload |

A library whose own name differs (`onValueChange`, `isDisabled`) keeps it in `implementations`, not in the manifest. That is the whole point of the mapping.

## Checking

```sh
agui registry check manifest.json            # R1, R3 to R5, R9 to R19
node tools/validate-schemas.mjs              # the schema itself, and what it must reject
```

`skills/agui-registry/SKILL.md` is the same rules written for a model to follow, with examples that `tools/check-registry-skill.mjs` runs through the checker.


## Hooks: letting a document recolour components

A registry may list `hooks` so a `Box` can recolour its components without knowing their markup. Roles: `accent` (the main-action colour) and `onAccent` (the text on it). Each role maps CSS variable names (`--name`) to a value template: `{c}` is the colour, and `color-mix(in srgb, {c} 86%, white)` style text may shade it. The components must read those variables (solidUI: `bg-primary-600` is `var(--color-primary-600)`, the primary Button text is `var(--color-on-primary)`). `agui registry check` refuses a role other than these two, a name that is not `--lowercase-dashes`, and a template that is not `{c}` or color-mix.
