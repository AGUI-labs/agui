# Layout and style vocabulary (draft, Phase 1)

Status: first version built. The compiler has the core `Box` (props below except `layers`, `responsive` and `Row`/`Column` shortcuts), the `vh` rule (UI2015) and UI2018. Not yet: `layers`, `responsive`, reusable definitions, structured props on `element`.

How it works: `Box` is a macro. The compiler checks its props (tokens, checked colours, https pictures) and replaces it with a plain `div` and a literal `style` (a picture behind children becomes a one-cell grid with an `img`). The artifact never holds a Box, so runtime and hosts need no new code; a host only maps the theme names to its colours with `--agui-<name>` CSS variables (fallbacks are built in). A registry that lists its own `Box` keeps it.

## Why

A document can already say what a screen *is* (components) and what it *does* (state, events). It cannot say well how it *looks and is arranged*. Today that is only possible with a raw `element` and a free `style` string, or with the few props each registry component happens to have. A model that sees a picture cannot copy a split screen, a bento, a tinted card, a hero with a background, or a row with a picture beside its text, so it replaces them with stacks of equal cards.

The goal: any registry (solidUI, minimal-ui, a customer's design system) gets the same layout and style vocabulary from the language itself. Registries then list only behaviour widgets and design-system components.

Rule of precedence: **what the user sends wins** (words, then picture or file), **the theme and the default components are the fallback** for anything the design does not show.

## What is added

Two things, both in the core language and checked by the compiler:

1. **`Box`**, a core container node. Every host must render it. It takes the layout and style props below. It is the "div with tokens".
2. **Style props on `element`**: the same props, as structured fields, next to the existing `style` string (which stays, with its safety rules).

Registry components do not get these props. To style or place one, wrap it in a `Box`. (A registry may still offer its own `variant`, `tone` and so on.)

## Layout props

| Prop | Values | Meaning |
|---|---|---|
| `direction` | `row`, `column` (default `column`) | main axis |
| `wrap` | `true`, `false` (default `false`) | rows wrap; default no wrap, so an avatar stays beside its text |
| `gap` | `none`, `xs`, `sm`, `md`, `lg`, `xl` | space between children |
| `align` | `start`, `center`, `end`, `stretch`, `baseline` | cross axis |
| `justify` | `start`, `center`, `end`, `between`, `around` | main axis |
| `padding`, `paddingX`, `paddingY` | spacing tokens | inside space |
| `margin`, `marginX`, `marginY` | spacing tokens or `auto` | outside space |
| `width` | `auto`, `full`, `half`, `third`, `twoThirds`, `quarter`, `fit`, or a size token | share of the parent |
| `minWidth`, `maxWidth` | size tokens (`xs` 20rem, `sm` 24rem, `md` 32rem, `lg` 48rem, `xl` 64rem, `2xl` 80rem, `prose` 65ch) | limits |
| `height`, `minHeight` | `auto`, `full`, size tokens in rem. Never `vh`. | |
| `grow`, `shrink` | `0`, `1` | flex sizing inside a row or column |
| `columns` | `1` to `12`, or `auto` | makes this Box a grid with that many columns |
| `span`, `rowSpan` | `1` to `12` | how many grid columns or rows this Box takes inside a grid parent |
| `overflow` | `visible`, `hidden`, `scroll`, `auto` | |
| `layers` | `true` | children are stacked on top of each other, first at the bottom (the overlay use of a stack) |
| `responsive` | `stackOnMobile`, `hideOnMobile`, `hideOnDesktop` | one switch, not media queries |

## Style props

| Prop | Values | Meaning |
|---|---|---|
| `background` | theme token (`surface`, `surface2`, `muted`, `brand`, `danger`, ...), a colour `#rrggbb`, a gradient preset, or a gradient object | fill |
| `backgroundImage` | an `https` address | picture behind the children |
| `backgroundFit` | `cover`, `contain` | |
| `gradient` | `{ "from": colour, "to": colour, "angle": 0 to 360 }` | linear gradient |
| `color` | theme token or `#rrggbb` | text colour |
| `radius` | `none`, `sm`, `md`, `lg`, `xl`, `full` | corners |
| `border` | `none`, `thin`, `medium`, plus `borderColor` token or colour | |
| `shadow` | `none`, `sm`, `md`, `lg` | |
| `opacity` | `0` to `1` | |
| `blur` | `none`, `sm`, `md` | backdrop blur (glass panels) |
| `accent`, `onAccent` | a colour each | Recolour the registry's components inside the Box (a Button, a Switch) to a main-action colour and the text on it, through the CSS variables the registry names in its manifest `hooks` (solidUI: `--color-primary-*`, `--color-on-primary`). The component keeps its behaviour. A registry without hooks gives UI2021 |
| `textScale` | a number, 0.2 to 30: text size in percent of the nearest frame's width (`positioned` Box), so text shrinks with the picture | `font-size` in `cqw`; the frame is a size container |
| `textSize` | `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl` | |
| `weight` | `normal`, `medium`, `semibold`, `bold` | |
| `textAlign` | `start`, `center`, `end` | |
| `aspect` | `1/1`, `4/3`, `16/9`, `3/2` | fixed shape (placeholders, images) |

A **colour** is `#rgb`, `#rrggbb`, `#rrggbbaa`, or a theme token. The user's exact colours are written as given. Nothing else (no `rgb()` strings, names, `var()`), so a colour is always checkable.

## Placement by coordinates

A picture is a set of places, not a flow. A `Box` with `positioned: true` is a **frame**: one cell, every child is placed in it. A child `Box` is placed with `x`, `y` (its left and top edge), `w`, `h` (size), or `right` / `bottom` (anchored to the far edge), or `centerX` / `centerY` (0 is exactly centred, a number moves it by that percent), and `z` (stacking). All numbers are percent of the parent frame, so the document scales with it. The frame needs a shape: `width` with `ratio` (width divided by height) or a `height`.

Rules, the same as the layout engine's: `x` and `w` win over `right`; `x` and `right` without `w` stretch; `centerX` wins over `x`. The compiler writes plain CSS (the frame is a one-cell grid and a placed child uses `grid-area:1/1; position:relative` offsets), never `position:absolute`, so a node cannot cover the page. A browser test checks that the rectangles equal what the Rust layout engine computes for the same numbers.

Not yet: sizes that follow the text (intrinsic), pixel lengths, `min`/`max`, clipping and z-order rules beyond `z`. Text inside a placed Box does not shrink to fit; a Box that is too small clips or overflows.

## Placeholders

`Box` with `placeholder: "photo" | "chart" | "avatar" | "screen" | "logo"` draws a quiet filled shape of its size and `aspect`, with an optional `label`. A picture that holds a photo, a chart or a mock window keeps its place in the layout instead of the part being dropped. The compiler never loads anything for it.

## Checks (compiler)

- Props are typed: an unknown prop is UI2004 with `didYouMean`; a value outside its list is the existing value error with the allowed list.
- Colours and addresses: hex only; `backgroundImage` only `https`; no `url()`, no functions except the gradient object (UI2015 stays for the `style` string).
- `height`/`minHeight` take no viewport units. `layers` children may not use absolute positioning: the host does the stacking.
- A `Box` used as a flex child may set `grow`, `shrink`, `width`; `span` and `rowSpan` only make sense inside a `columns` parent (warning otherwise).

## Hosts

Each host renders the props once, with no per-component work: web (Solid and server renderer) maps them to CSS custom properties and a few classes; other hosts map the same tokens to their own layout system. Tokens resolve through the active theme, so changing the theme changes every `Box`.

## Registries

A manifest may ignore all of this. If it lists `layout: "core"` it declares that its host renders `Box`. minimal-ui and solidUI both will.

## How the AI uses it (skill)

1. Read the picture: arrangement, sizes, colours, radius, shadows, spacing, text sizes.
2. Build the arrangement with `Box` (`direction`, `columns`, `span`, `layers`, `justify`).
3. Match the look with style props, using the exact colours from the picture.
4. Put behaviour widgets (Input, Tabs, Select, Table, Button) inside the Boxes.
5. Parts that cannot be drawn become `placeholder` Boxes.

## Open questions

- Exact colours from a picture, or snapped to the nearest theme token? (Draft: exact when the user sends a picture, tokens otherwise.)
- Reusable definitions inside a document (one `ConversationRow` used eight times): separate spec, step 6.
- Should `Row` and `Column` stay as registry components, or become shortcuts for `Box direction=...`? (Draft: they stay, documented as shortcuts.)
