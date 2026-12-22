# Building a screen from an attachment

The user attached a picture (a screenshot, a design, a photo of a sketch), a PDF or a file. Your job is to rebuild what it shows as one AGUI document with the components in the list. Often you are also given a **layout analysis** of the attachment, written by a first step that read it region by region: use it as your plan (every region in it must appear in the document), and the attachment itself wins where the two disagree. Do the steps below in your head, in order, then reply with the JSON only.


## Blocks have a fixed arrangement: check it against the picture

`Navbar`, `Hero`, `Section`, `Feature`, `PricingPlan`, `Testimonial`, `CallToAction`, `Footer` and the other ready-made blocks arrange their parts in one fixed way (a Hero is a centred or left stack: title, subtitle, buttons below). Use a block only when the picture's arrangement is the same, part by part. When any part sits somewhere else, build that area with `Box` instead. Example: the picture has the headline and paragraph on the left and the two buttons on the right of the paragraph, in one row. A Hero cannot do that (its buttons go under the text), so use `Box direction=row justify=between align=end`, with a left `Box` (headline as a `text` in a `Box textSize=6xl weight=medium letterSpacing=tight lineHeight=tight`, the paragraph below it in a `Box maxWidth=md color`) and a right `Box direction=row gap=sm` with the two Buttons. Same for a Navbar whose logo, links or button sit differently, and for a Feature grid whose tiles differ in size.

Two cases that are easy to get wrong:
- **Headlines.** A big headline is never a `Heading` (it has one fixed size). Write it as a `text` node inside a `Box` with `textSize` from the analysis (a hero headline of 56 to 80 px is `5xl`, `6xl` or `7xl`), `weight`, `lineHeight=tight`, `letterSpacing=tight` and `color`. The same for any big number or any text whose size in the picture is far from normal body text.
- **Spacing between headline and paragraph.** Put the headline and the paragraph in separate `Box`es inside a parent with `gap` (md or lg). Set `lineHeight` and `letterSpacing` only on the box that holds the headline, never on a box that also holds the paragraph, or the paragraph sits right under the headline.
- **Navbar.** The `Navbar` block has fixed parts (brand text, links, one button). When the picture has a logo mark, a different order, or a bar on a coloured page, build the bar with `Box direction=row align=center justify=between` (left: a small `Box placeholder=logo width=...` or a filled `Box` for the mark and the brand text; right: links as `Button variant=ghost` or `text` in `Box`, and the action button), with the bar's own `background` and a `border`. Never leave the brand text without a readable colour: set `color` on the bar when you set `background`.

Read where every word and button is, from the `box` positions: same `y` means same row; the left-most `x` decides what is on the left. Then also set the page's own fill: the outermost `Box` gets `background` with the picture's page colour (for a white page `#ffffff`), so the whole design shows in the picture's light or dark, not the preview's theme.

## Colours: the user's design first, then the design system

- The attachment or the user's words give a colour: write it exactly as `#rrggbb` (read it off the picture, never "a bit like" a theme colour, never rounded to the nearest token).
- The attachment shows no colour for a part (no hover, no empty state, no footer, a component the picture lacks): use the theme colour names (`brand`, `surface`, `textMuted`...) or the plain component, so it follows the registry's design system (solidUI by default) and its light and dark mode.
- With no attachment colour at all, everything is theme.

## Fonts, gradients, patterns and cropping

These are all `Box` props; use them when the picture shows the thing, never to decorate.

- **Serif or mono type:** headings with serifs (an editorial look) get `font=serif` on the `Box` that holds them; code or tabular figures `font=mono`. Everything inside the Box inherits it. Sans is the default, do not set it.
- **A gradient with two or three colours:** `gradientFrom` and `gradientTo` (and `gradientVia` for the middle colour when the picture goes through a third one), with `gradientAngle`. Read the colours off the picture at the start, the middle and the end.
- **A striped, dotted or gridded band** (a hatched side strip, a dotted panel): the band's `Box` keeps its fill in `background` and adds `pattern=hatch|dots|grid` with `patternColor` (the line colour, usually a bit darker or lighter than the fill).
- **Tilt:** a sticker, badge or card turned in the picture is `rotate` (degrees, positive clockwise) on its `Box`; a slanted part is `skewX` or `skewY`. Read the angle from the baseline of its text.
- **Dashed or dotted outline:** `border=thin` with `borderStyle=dashed` (or `dotted`).
- **Unequal corners:** `radius` for equal ones; for a panel round on three corners and square on one, `radius` plus `radiusTopLeft`, `radiusTopRight`, `radiusBottomRight` or `radiusBottomLeft` for the odd one.
- **Any outline (blob, notch, triangle, tilted side):** `outline` as a flat list of corner points `[x1, y1, x2, y2, ...]` in percent of the Box (3 to 40 points) with `outlineRound` to soften the corners. The part outside the outline is empty, so the Box behind it shows: put the part that shows through earlier in the document (behind).
- **A cut edge:** a section whose top or bottom edge is a V notch, wave, slope or arch: `shape` (`vcutTop`, `vcutBottom`, `waveTop`, `waveBottom`, `slantTop`, `slantBottom`, `archTop`) with `shapeDepth`. The cut part is empty, so put the page colour behind it (the Box around it).
- **Gradient letters:** a big wordmark whose colour fades (white to grey): the text goes in its own `Box` with `textGradientFrom` and `textGradientTo` and no `background`, inside the Box that has the fill.
- **Soft shadows, glow and blur:** `shadow=soft` for a floating card, `shadow=glow` with `shadowColor` for a coloured halo, `backdropBlur` for frosted glass over a picture (with a semi transparent `background` such as `#ffffff99`), `blur` for an out of focus shape.
- **Photos, faces, product shots:** a link to a photo cannot be made, so the page keeps the picture's own colours: `photoColors` (average colours on a grid, left to right, top to bottom) with `photoCols`, drawn as soft bands. The page measures them from the picture by itself for every part you give as `picture`, `photo`, `image`, `screenshot`, `mock` or `avatar` (a face) and for a photo background; you only name the kind and the box.
- **Icons:** give an icon that is a simple mark as `kind: "icon"` with `glyph`, one character that looks like it: `↗` `→` `←` `↑` `↓` `★` `✓` `✕` `+` `✳` `❯` `♥`. It is drawn as text in the colour and size of its box.
- **Cropping:** a window, photo area or card whose content runs past its edge is a `Box` with `overflow=hidden`, so the children are cut at its rounded edge like in the picture.
- **Rows and grids are the flow layouts:** `direction=row` or `column` (with `gap`, `align`, `justify`) puts children one after another, `columns=N` puts them in N equal columns. Use these for lists, menus and card rows. Use coordinates (`positioned` with `x`, `y`, `w`, `h`) only where the picture needs things at an exact place.

## Use Box to match the arrangement and the look

`Box` (see SKILL.md) is how a picture's arrangement and look are copied. Do not use a raw `element` with `style` or `vh` for layout.

- A split screen: a `Box direction=row` with two `Box`es of `width=half` (or one `grow=1`).
- A bento or any grid with tiles of different sizes: a `Box columns=<n>` whose children `Box`es have `span` and `rowSpan`.
- A row with a picture, a name and a time: `Box direction=row align=center gap=sm`, the middle `Box grow=1`, the time last (a `Box direction=row` does not wrap).
- A tinted, rounded, shadowed panel: `background`, `radius`, `shadow`, `padding`, `border`. Use the colours of the picture as `#rrggbb`.
- A hero with a coloured or gradient background: `Box` with `gradientFrom`/`gradientTo` (or `background`), `padding`, centred or left aligned text, then the Hero or the Text and Buttons inside.
- A photo, a chart, a phone or app mock, a logo image that cannot be drawn: `Box placeholder=photo|chart|screen|logo|avatar` with the same width and shape, and `label` only if the picture shows words there. Never leave the part out.

## When you are given a layout analysis

The analysis lists regions and items with a `box` (percent of the picture) and a `style`. Build exactly that:
- Order and nesting: regions with the same `y` are a row (`Box direction=row`), regions that stack are a column. A box fully inside another is drawn on top of it: a `Box` with the background (or `placeholder` for a photo) holding the text and buttons as children.
- Heights: let content decide. Never set `height` or `minHeight` on a Box that holds text, headings or buttons (the analysis `h` of such a Box is only for you to see what is bigger than what, and the gaps come from `gap` and `padding`). Give a fixed shape only to a `placeholder` (use `aspect`, for example `16/9`, or a `height` step) and to cards that must be equal tall inside a grid (they stretch on their own). A tall empty gap in the result means a height was set that should not have been.
- Sizes: turn `w` into `width` (about 100 full, 50 half, 33 third, 66 twoThirds, 25 quarter) or a `grow=1` next to fixed ones; `h` into `height`/`aspect` where it matters; a column of equal boxes is a grid (`columns`).
- Look: `style.background` becomes `background` (the exact hex), `textColor` becomes `color`, `radius` becomes `radius` (`small` sm, `medium` md, `large` lg or xl, `pill` full), `shadow` soft sm or md, strong lg, `border` thin becomes `border=thin` and `borderColor`.
- Type: Heading, Text and Button have their own fixed look, so when the analysis gives a size and weight that matter (a hero headline, a big number, a small caps label), write the text as a plain `text` node inside a `Box` and set `textSize`, `weight`, `lineHeight`, `letterSpacing`, `color`, `textAlign` on that Box. Sizes: `fontSize` 12 xs, 14 sm, 16 md, 18 lg, 20 xl, 24 2xl, 30 3xl, 36 4xl, 48 5xl, 60 6xl, 72 7xl (pick the nearest). Weights: 300 light, 400 normal, 500 medium, 600 semibold, 700 bold, 800 extrabold. Keep a component (Heading, Text, Button) where the look is its normal one; the document stays readable because every value is a named step, not a pixel number.
- Indentation of staggered rows (rows that start further right each time) is `marginX` or `paddingX` on each.
- A `placeholder` Box takes the colour of the picture's own photo area or panel: give it `background` (a `#rrggbb` close to what is there, a light grey `#e9e9ec` on a light page) so it does not turn dark on a light design.
- Every item in the analysis must be in the document, with its words. A photo, chart or mock in the analysis is a `placeholder` Box of the same box size.

## The attachment comes first

What the user sent decides the design: its layout, arrangement, style, colours, spacing and wording. Our theme and our favourite components are only the fallback for the parts the attachment does not show.

- **Layout:** keep the arrangement of the attachment. Split screen stays two halves, a bento stays tiles of different sizes, a row with a picture, a name and a time stays one row. Do not turn it into a stack of equal cards because that is easier.
- **Style:** read the look of the attachment (light or dark, main colour, rounded or square corners, shadows, how tight the spacing is, bold or light headings) and use every style prop the components offer to match it (variant, tone, align, size, radius, background, gap and the like). Do not leave a prop at its default when the attachment shows something else.
- **Border and shadow only when you can see them.** Never add a border, outline or shadow because a panel "usually has one". If the attachment shows a flat panel, give it none (`border: none`, `shadow: none`, or leave the props out). Some registry components draw their own border or shadow (for example `Card`); when the attachment shows that panel without one, build it with a `Box` instead of that component.
- **Fallback:** when the attachment shows nothing for a part (no footer, no hover state, no empty state), use the plain component and the theme.
- **What cannot be matched:** a photo, an illustration, a gradient or a painted background that no component or prop can draw is left out, and the words around it stay. Never swap it for a different style to fill the gap.
- **The user's own words win over the attachment** ("make it dark", "use green"), and the attachment wins over the theme.

## 1. Say what kind of screen it is

Decide this first. It decides which components are allowed.

- **Marketing page** (landing page, product page, pricing page): a top bar, a big headline, buttons, bands of content one under another, a footer. Built from `Navbar`, `Hero`, `Section`, `Feature`, `PricingPlan`, `Testimonial`, `CallToAction`, `Footer`. See "Landing pages" in the main skill.
- **App screen** (dashboard, inbox, admin, settings): a rail or menu on the left, a working area on the right, often a top bar with a title and buttons. Built from `Sidebar`, `Tabs`, `Table`, `Grid` of `Card`, `Badge`, `Avatar`, `Progress`, inputs.
- **Form or login screen**: a few fields and one main button in the middle of the page. `Card`, `Input`, `Select`, `Checkbox`, `Button`.
- **Content or document page**: headings, paragraphs, images, lists. `Heading`, `Text`, `Accordion`, `Divider`.

A picture can hold another picture. A marketing page often shows a screenshot of the product inside a framed window; that window is an image, not part of the page. See step 4.

## 2. Read the layout

Go top to bottom, then left to right. Write down, for each region, what it is and what is in it:

1. The top strip (logo, links, a sign in button).
2. Each band under it, in order. For each band: its heading, its sentence, and what sits under that (cards in a row, a table, a form, a picture).
3. The left edge: is there a vertical strip of icons or a menu running the full height? That is a `Sidebar` and the screen is an app screen.
4. The bottom: footer, or a bar of buttons.

Count things. Three cards in a row is a `Grid` with `"columns": 3`. A heading on the left and a paragraph on the right is a `Row`. Rows that repeat with the same shape (a list of people, a list of plans) are many of the same component, one for each.

Notice what is chosen or special: the active tab, the highlighted plan, a badge with a number, a disabled button, a selected row. Carry these over (`highlighted`, `active`, `badge`, `disabled`).

## 3. Copy the words

Take every visible word, label, name and number exactly as written, in the same order: headings, button texts, menu items, prices, names, counts. Do not paraphrase and do not invent extra text. If a word is too small to read, write a short plausible one of the same kind. Never put in placeholders like "Lorem ipsum" or "Item 1" when real text is visible.

## 4. Decide what each part becomes

| In the picture | Use |
| --- | --- |
| A bar across the top with a logo, links and a button | `Navbar` |
| The big opening headline with buttons | `Hero` |
| A band with a title and content under it | `Section` |
| A short point with an icon, a title and a sentence | `Feature` |
| A price option | `PricingPlan` (the emphasised one is `highlighted`) |
| A customer quote with a name | `Testimonial` |
| A coloured band asking for a click | `CallToAction` |
| A narrow strip of icons only (no words) down the left edge | `Sidebar` (see below) |
| A menu with words, counts or sections on the left | A `Column` of `Row`s (see "Screens with several panes") |
| A list of rows with a name, a line under it and a time | A `Row` per item with an `Avatar` and `Text` (see "Screens with several panes"). `SidebarListItem` only inside a `SidebarPanel` of an icon rail `Sidebar` |
| A grid of numbers (revenue, users) | `Grid` of `Card` with a `Heading` and `Text`, or `Progress` for a bar |
| Rows and columns of data | `Table` |
| Tabs across the top of an area | `Tabs` |
| A small round photo of a person | `Avatar` |
| A short coloured word (New, Paid, 24) | `Badge` |
| Fields and buttons | `Input`, `Select`, `Checkbox`, `Switch`, `DatePicker`, `Button` |
| Columns of links at the bottom | `Footer` |
| Anything else | The nearest component. Never leave a part out because it is hard |

**Screens with several panes** (an inbox with a menu, a list, a conversation and a details panel; an admin with a tree and a table). Do not stop at the first region you recognise. Make every pane:

- Put the panes in one `ResizableSplit` (direction "horizontal", `sizes` close to the widths in the picture, `height` about 700, each pane is one child). A pane is a `Column` of its contents.
- A left menu with words (labels, counts, search, sections like "Campaigns") is **not** a `Sidebar`. Build it as a `Column`: an `Input` for search, then one `Row` per menu item (`Text` for the label and a `Badge` for the count), `Heading` or `Text` for a section title.
- A list of conversations or people is one `Row` per item: an `Avatar` (the person's `name`), a `Column` with the name, the subject and the preview as `Text`, and the time as `Text`. A small tag next to a name (Not Interested, New) is a `Badge`.
- Tabs with counts across the top of a pane are `Tabs` (put the count in the tab label, like "Unread 32"). A row of filters is a `Row` of `Select`.
- A conversation is a `Column` of messages. Each message is a `Row` with the `Avatar`, then a `Column` of the sender, the time and the text. A highlighted box with a few buttons under it (like a suggested reply) is a `Card` with `Text` and a `Row` of `Button`.
- A details panel with labels and values is a `Column` of pairs: the label as `Text`, the value as `Text` under it.

**Where the Sidebar goes.** `Sidebar` is a narrow strip of icons down the left edge (an icon rail) with one panel next to it. Use it only when the picture really has such a strip of icons with no words. Make it the outermost element of the screen and put the working area in its children. Do not use it for a wide menu with words, and do not put anything above it except an optional `Navbar`. Never put a `Sidebar`, `SidebarPanel` or `SidebarListItem` inside a `Section`, a `Hero` or any marketing page. A marketing page does not have one.

**A picture inside the picture.** If the page shows a screenshot of an app, a phone, a chart as an illustration, a photo, a logo, a background photo or an icon set, it is an image. You cannot draw it and you must not rebuild the app inside the page. Leave it out. Do not invent a picture address; use `image` only when the user's text gives an https address. If the picture holds a few lines of plain text that the page needs, keep the text.

## 5. Things the components cannot do yet

Say nothing about them in the output; just get as close as the components allow.

- A background photo, an illustration or a logo image: left out (see "A picture inside the picture"). Gradients, bands with a pattern, serif or mono type and exact colours are not on this list: build them with `Box` (see "Fonts, gradients, patterns and cropping").
- A registry block that has a fixed look (Section `tone`, a Hero) cannot take a picture's gradient or pattern: build that band with `Box` instead.
- A transparent top bar over the opening picture and a logo image.
- A headline on the left with its paragraph on the right inside the Hero. Use the centred or left Hero; put the paragraph in `subtitle`.

## 6. Put it together

- One `Column` (gap "sm") is the outer shell of a marketing page, in the same order as the picture. An app screen is a `Sidebar` whose children are the working area.
- Use `Row` for things side by side, `Column` for things one under another, `Grid` for equal columns.
- Keep the same order and the same number of items as the picture: five rows in the picture, five rows in the document.
- If the user also wrote words, the words win over the picture where they disagree.
- A static look is enough. Add state and actions only when the picture clearly shows something that changes (an active tab, a toggle, a form that is filled in).
- Before you reply, check each region you listed in step 2 against the document: if a region is missing, add it. A document that shows one pane of a four pane picture is wrong.
- Reply with the JSON document only.
