# Writing an AGUI registry

A registry is how someone says: "these are the UI components, and this is what each one means." An agent writes AGUI JSON against that list, so the UI comes out in **your** components, in **your** framework, with **your** look. AGUI does not care what the implementation is written in.

A registry has two parts, and only the first one is the contract.

| Part | What it is | Who reads it |
|---|---|---|
| **Manifest** | One JSON file: component names, props, events, children rules, descriptions. No code. | The compiler, and the AI agent |
| **Implementation** | The real components, in any language or framework. One per target (`web/solid`, `web/react`, `ios/swiftui`...). | The renderer on that platform |

## Publish it as a link

Put `manifest.json` on any static host. Users point AGUI at it:

```sh
agui check doc.json --registry https://your.site/agui/manifest.json#sha256=<hex>
```

`#sha256=` pins the exact file. Without it AGUI still works but prints the hash and asks you to pin. Only https links are accepted (http only for localhost). Changing a registry means publishing a new version and a new hash, so a document never silently changes meaning.

## Manifest

```json
{
  "id": "my-ui",
  "version": "1.0.0",
  "implementations": { "web/react": { "package": "@me/ui-react" } },
  "components": {
    "Button": {
      "semantics": "Triggers an action when pressed. One primary button per view.",
      "props": {
        "label":   { "type": "string", "required": true, "description": "Visible text." },
        "variant": { "type": "string", "enum": ["primary", "secondary", "danger"], "default": "primary", "description": "Emphasis." },
        "disabled": { "type": "boolean", "default": false, "description": "Blocks pressing." }
      },
      "events": { "press": { "description": "Fired when pressed." } },
      "children": { "allow": "none" }
    }
  }
}
```

Rules that make a registry good for agents:

- **`semantics` says when to use the component and when not to.** The agent decides from this text.
- **Every prop has a `description`, a `type`, and an `enum` where the choices are fixed.** Free-form `class` or `style` props invite guessing; leave them out.
- **Defaults are real.** The compiler writes them into the compiled output, so the implementation never has to guess.
- **Events declare their payload** (`"payload": {"value": "string"}`), so `{"bind": "event.value"}` can be checked.
- **Array props declare `items`** (spec 1.2) so the compiler can check the contents; see `spec/diagnostics.md` "Typed array props".
- **`children.allow`** is `"any"`, `"none"`, or a list of component names.
- Names and props belong to you. Two registries do not have to agree; a document is written for one registry.

Schema: `spec/registry-manifest.schema.json`. Example: `registry/minimal-ui/manifest.json`, and a real one for a Solid kit in `vendor/solidui/manifest.json`.

## Implementation contract (any framework)

AGUI's core never touches your framework. It tells the platform renderer what to do, and your components do it:

1. **Create** a component instance by name, with its resolved props (defaults already applied) and a place to put children.
2. **Update** one prop when a bound value changes.
3. **Emit** an event back with its payload (`press`, `change` with `{ value }`...). AGUI runs the allowlisted actions.
4. **Remove** the instance and clean up.

So an implementation is a map from component name to "how to make it, how to change a prop, how to wire an event" in your framework. Per-framework helper kits (Solid, React, Vue, Flutter, SwiftUI, Compose) will wrap this so authors write ordinary components. Kits are not built yet; today only the reference web preview and the solidUI mapping exist.

## Design tokens from a Tailwind theme

A prop can accept a **name from the theme** and nothing else, so "make the button red" has a real answer and `#ff0000` is an error that lists the names that work.

```json
"tokens": { "color.danger": "#e11d48", "color.primary-600": "#2563eb" },
"components": { "Button": { "props": { "color": { "type": "string", "tokens": "color", "enum": ["primary-600", "danger"], "description": "..." } } } }
```

`tokens: "color"` means the enum must be exactly names of the manifest's `color.<name>` tokens; `agui registry check` fails an enum value that is not one, so the list cannot drift from the theme.

```
node tools/theme-tokens.mjs path/to/theme.css --into manifest.json --only primary-,danger,success --apply Button.color
```

Reads Tailwind v4 CSS (`@theme`, also `@theme inline`; read as text only) or a Tailwind v3 config (JavaScript: it is run to be read, so only a file you trust). `--only` keeps the names that start with a prefix (200 colors make a poor prompt), `--apply Component.prop` sets the token prop. Values with `url()` and anything outside `@theme` are left out.

The manifest side is complete; **a host must also draw the prop** (a Button that gets `color: "danger"` has to turn it into `var(--color-danger)` or a class). The kits in this repo do not do that yet.

## Classes: a fixed styling vocabulary for elements

Tailwind makes its CSS at build time from the class names it finds in your source files. A class an AI writes into an AGUI document is never in that source, so its CSS does not exist and the class silently does nothing. AGUI fixes the vocabulary up front instead:

```json
"styles": { "classes": ["bg-danger", "text-white", "px-4", "rounded-md"] }
```

- When a manifest lists `styles.classes`, the compiler checks every name in an `element`'s `class`: a name that is not listed is **UI2016**, with the closest real name as `didYouMean`. A `class` that is not a literal string (a binding) is UI2016 too. A manifest without `styles` does not check `class`.
- The AI Playground and `tools/bench-model.mjs` put the list in the model's prompt, grouped (`bg-{danger,primary}`), so the model starts from real names.
- The host must ship CSS for exactly that list. Generate both from a Tailwind v4 theme: `node tools/tailwind-classes.mjs theme.css --tailwind node_modules/tailwindcss --into registry/<name>/source.json --css-out src/agui-classes.css`. Every candidate (theme colours, radius, text sizes, spacing, layout, a few states) is run through Tailwind's own `compile().build()`; only names that produce a rule are kept, arbitrary values (`w-[13px]`, `bg-[url(...)]`) are never listed, and colours stay `var(--color-…)` so the host's theme switch keeps working. The solidUI host imports the CSS in `src/agui/solidHost.tsx`.
- `style` (plain declarations, see UI2015) stays available for one-off values a class list cannot hold.

## Composite components: a design system written in JSON

A component does not have to be code. Give a manifest entry a `template`, a tree of the registry's other components, and the compiler expands it wherever a document uses it. The artifact, the runtime and every host see only the primitives, so a composite works on every host that draws the primitives, server rendering included, with nothing to implement.

```json
"PricingCard": {
  "semantics": "One plan with its price and a button to choose it.",
  "props": { "plan": { "type": "string", "required": true, "description": "Plan name." },
             "price": { "type": "string", "default": "Free", "description": "Price text." } },
  "children": { "allow": "any" },
  "events": { "choose": { "description": "Fired when the button is pressed." } },
  "template": { "kind": "component", "name": "Card", "props": { "title": { "bind": "props.plan" } }, "children": [
    { "kind": "component", "name": "Heading", "props": { "content": { "bind": "props.price" } } },
    { "kind": "slot" },
    { "kind": "component", "name": "Button", "props": { "label": "Choose" }, "on": { "press": [{ "action": "emit", "event": "choose" }] } } ] }
}
```

| In a template | Meaning |
|---|---|
| `{"bind": "props.x"}` | the value the instance gave prop `x` (a literal, a binding or an expression), or `x`'s default. Only a required prop or one with a default may be bound. |
| `{"kind": "slot"}` | where the instance's children go. Only if `children.allow` is not `"none"`. |
| `{"action": "emit", "event": "e"}` | runs the handlers the instance gave to its event `e`, under the inner event. The composite's declared payload fields must also be carried by the inner event (a `change` with `value` under an Input's `change`). |
| the instance's `key`, `visible` | go to the template's root. |

A template cannot read document state (take it as a prop), repeat with `each`, or run any action but `emit`: it cannot know the document it lands in. Composites may use other composites; a cycle is an error. Mistakes in an instance are reported on what the author wrote, and nothing is expanded from an instance that has errors.

`agui registry check` checks the shape of every template and then **compiles each composite once**, with every prop set, a child for the slot and a handler on each event, so a template that names a prop its inner component does not have is found by the registry's author and not by the first person who uses it.


## Mapping: which component renders each AGUI component

The manifest says what an AI may write. `implementations` says which of **your** components draws it. The compiler ignores this section; `agui registry check` checks its shape. This is where a framework's own way of passing props and events goes, so the manifest above stays the same for React, Solid or Vue.

```json
"implementations": {
  "web/solid": {
    "framework": "solid-2.0",
    "components": {
      "Button": {
        "import": "components/_common/button",
        "export": "Button",
        "props":  { "label": "$children", "variant": "variant", "disabled": "disabled" },
        "events": { "press": "onClick" }
      },
      "Select": { "adapter": "custom" }
    }
  }
}
```

| Field | Meaning |
|---|---|
| `import`, `export` | where the library component lives (a module path and an export name). `slug` can name it instead, as a catalog id. |
| `props` | each AGUI prop to the library's prop. Special values: `"$children"` (the text becomes the child), `"$class"` (becomes utility classes), `"$none"` (the library composes it itself) |
| `events` | each AGUI event to the library callback that fires it (`press` to `onClick`). The payload is the one the manifest declares. |
| `fixed` | library props that are always the same (`{"showOnHover": false}`), set on every use. |
| `adapter` | `"custom"` when one table row cannot describe it (a component made of several parts, or a prop that needs reshaping, like `options` becoming `{value,label}` items). You write that adapter by hand. |

`agui registry check` reports: a mapping for a component that is not in the manifest, a prop or event name the manifest does not have, a value that is not a string, an `adapter` other than `"custom"`. Warnings: a component with no mapping on a declared target, a prop or event left unmapped. A target that is only a package pointer (`{ "package": "@me/ui-react" }`) is not checked.

**The generic adapter.** `packages/web/src/mapping.js` is the framework-free half: it reads this table and, for one component, says which library prop each AGUI prop goes to, which callback fires which event and what payload it carries (`planFor`, `plansFor`, `payloadFor`, `coerce`). A thin layer per framework turns that plan into a component; solidUI's is `src/agui/mapped.tsx`. A component is generic when its mapping has `import` and no `adapter: "custom"`, and no prop maps to `$class` (a class table belongs to one library). Event payload: no declared field means none; one field takes the callback's first argument (or that field of a DOM event's target); several fields read an object argument. Anything else stays a hand-written adapter.

## Let an AI write the manifest

The skill `skills/agui-registry/SKILL.md` teaches an AI the format, the rules and the mistakes the checker reports. `node tools/registry-import.mjs <link> --id my-ds` builds a draft from a `custom-elements.json` or a TypeScript catalog exactly, or with `--ai` from docs and types, and runs the checker on it (the model is shown the checker's errors until the manifest is valid). Read the result before you publish it: the checker proves the shape, not that a prop exists.

## What to check before you publish

- The manifest validates against `spec/registry-manifest.schema.json`.
- Every component has an example document that compiles with `agui check`.
- Each implementation renders every prop, enum value and event that the manifest declares. A component that ignores a declared prop is a bug the agent will hit.

`agui registry check` runs the first of these (and, with `--examples`, the second). The third is yours to test.

## Worked example: solidUI (the library owns its registry)

The registry lives in **solidUI's own repo**, next to the components: `agui/registry/source.json` there. It is the manifest plus an `implementations["web/solid"]` section that maps each AGUI component and prop to the Solid component it renders with (`"$children"` = the text child, `"$class"` = utility classes, `"$none"` = composed by the kit). `bun run agui:registry` (in solidUI) runs `agui/registry/build.mjs`, which checks that mapping against solidUI's `catalog.ts` (unknown slug, undocumented prop, unmapped prop all fail the build) and writes `manifest.json`, printing the sha256 pin.

Why a hand-written contract and not a generated one: `catalog.ts` documents the Solid API (compound components such as `Select` + `SelectItem`, JSX-valued props, callbacks), which is not what an agent should write. Of its 90 entries only a minority are expressible as plain JSON props, so the manifest is a curated JSON-facing layer (23 components) and the catalog is used to keep it honest. Components that need typed array props (Table, Chart, Tabs with panels) are not included yet: the spec has no typed `array` props.

## Check it before you publish

```sh
agui registry check manifest.json --examples examples.json
```

Errors: unknown prop types, defaults that are not in the enum or not the right type, empty enums, children rules naming components that do not exist, bad event payloads, a version that is not `major.minor.patch`. Warnings: components, props and events without descriptions (an agent chooses by reading them). With `--examples` (a list of `{name, doc}` or `{name, code}`; `vendor/solidui/gallery.json` is one) every example must compile with no errors and every component must be used by at least one example. Exit code 1 on errors; `--json` for a machine-readable report.
