# Writing a Luna registry

A registry is how someone says: "these are the UI components, and this is what each one means." An agent writes Luna JSON against that list, so the UI comes out in **your** components, in **your** framework, with **your** look. Luna does not care what the implementation is written in.

A registry has two parts, and only the first one is the contract.

| Part | What it is | Who reads it |
|---|---|---|
| **Manifest** | One JSON file: component names, props, events, children rules, descriptions. No code. | The compiler, and the AI agent |
| **Implementation** | The real components, in any language or framework. One per target (`web/solid`, `web/react`, `ios/swiftui`...). | The renderer on that platform |

## Publish it as a link

Put `manifest.json` on any static host. Users point Luna at it:

```sh
luna check doc.json --registry https://your.site/luna/manifest.json#sha256=<hex>
```

`#sha256=` pins the exact file. Without it Luna still works but prints the hash and asks you to pin. Only https links are accepted (http only for localhost). Changing a registry means publishing a new version and a new hash, so a document never silently changes meaning.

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

Schema: `spec/registry-manifest.schema.json`. Example: `registry/minimal-ui/manifest.json`, and a real one for a Solid kit in `registry/solidui/manifest.json`.

## Implementation contract (any framework)

Luna's core never touches your framework. It tells the platform renderer what to do, and your components do it:

1. **Create** a component instance by name, with its resolved props (defaults already applied) and a place to put children.
2. **Update** one prop when a bound value changes.
3. **Emit** an event back with its payload (`press`, `change` with `{ value }`...). Luna runs the allowlisted actions.
4. **Remove** the instance and clean up.

So an implementation is a map from component name to "how to make it, how to change a prop, how to wire an event" in your framework. Per-framework helper kits (Solid, React, Vue, Flutter, SwiftUI, Compose) will wrap this so authors write ordinary components. Kits are not built yet; today only the reference web preview and the solidUI mapping exist.

## What to check before you publish

- The manifest validates against `spec/registry-manifest.schema.json`.
- Every component has an example document that compiles with `luna check`.
- Each implementation renders every prop, enum value and event that the manifest declares. A component that ignores a declared prop is a bug the agent will hit.

A `luna registry check` command that runs these is planned, not built.

## Worked example: solidUI (registry/solidui)

`registry/solidui/source.json` is the manifest plus an `implementations["web/solid"]` section that maps each Luna component and prop to the Solid component it renders with (`"$children"` = the text child, `"$class"` = utility classes, `"$none"` = composed by the kit). `node --experimental-strip-types registry/solidui/build.mjs --publish-to <solidUI>/public/luna` checks that mapping against solidUI's `catalog.ts` (unknown slug, undocumented prop, unmapped prop all fail the build) and writes `manifest.json`, printing the sha256 pin.

Why a hand-written contract and not a generated one: `catalog.ts` documents the Solid API (compound components such as `Select` + `SelectItem`, JSX-valued props, callbacks), which is not what an agent should write. Of its 90 entries only a minority are expressible as plain JSON props, so the manifest is a curated JSON-facing layer (23 components) and the catalog is used to keep it honest. Components that need typed array props (Table, Chart, Tabs with panels) are not included yet: the spec has no typed `array` props.

## Check it before you publish

```sh
luna registry check manifest.json --examples examples.json
```

Errors: unknown prop types, defaults that are not in the enum or not the right type, empty enums, children rules naming components that do not exist, bad event payloads, a version that is not `major.minor.patch`. Warnings: components, props and events without descriptions (an agent chooses by reading them). With `--examples` (a list of `{name, doc}` or `{name, code}`; `registry/solidui/gallery.json` is one) every example must compile with no errors and every component must be used by at least one example. Exit code 1 on errors; `--json` for a machine-readable report.
