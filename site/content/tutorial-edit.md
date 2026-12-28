---
title: Edit the page on the screen
description: Change a text or a prop, add, move, copy and remove components, or ask AI for a change, right on the page. Every change is written to your JSON files after the compiler checks it. In agui dev for the developer, and with agui start --edit for the people who run the site.
group: Tutorials
order: 10.8
---

# Edit the page on the screen

An AI writes your pages, but a small change should not need a new prompt or a JSON file. With the **Edit** tool you click a part of the page and change it where it is:

- change a text, by double-clicking it;
- change a prop (a label, a variant, a size...) in a form, and its style (colours, padding, corners, Tailwind classes);
- change the theme of the whole site;
- add a component before, after or inside the selected one;
- drag it to another place on the page, move it up or down, copy it, remove it;
- edit its JSON;
- ask AI for a change to the selected part (with a Gemini key).

Every change is written to your files in `src/`, keeping their formatting, so `git diff` shows only what changed. The compiler checks it first: a change that would break the page is not written, and its report shows instead.

![Edit: the heading of a PageHeader is selected; the Design tab offers this PageHeader's title and subtitle, and the design of every PageHeader behind its own button](images/edit-panel.webp)

It works in two places:

| Where | Who | How to open it |
|---|---|---|
| `agui dev` | You, while you build | The pencil, first in the [developer tools](tutorial-devtools.md) toolbar |
| `agui start --edit` | The people who run the site (a shop owner, an editor) | Log in at `/__agui/login` with the edit password; the pencil is then the only tool |

## In agui dev

Run `agui dev`, open a page and click the pencil at the bottom left. The panel opens on the right. The page makes room for it, and stops reacting to clicks: a click now selects. Drag the edge between the page and the panel to give one of them more room (a double-click sets it back).

- **Hover** a part: its outline and name show.
- **Click** it: it is selected (violet outline). The **Design** tab shows its name and the parts around it (click one of those names to select it).
- **Double-click** a text: a box opens on it. Type, then Enter to save or Esc to cancel.
- **Esc** closes the text box, then clears the selection, then closes the tool. The page works as usual again.

The panel has four tabs:

| Tab | For |
|---|---|
| **Design** | the selected part: its texts and props, its look, its JSON |
| **Add** | every component there is, to read about and to add |
| **Theme** | the look of the whole site |
| **Ask AI** | a change in your own words |

When you click a part while **Theme** is open, the panel goes to **Design**. **Add** and **Ask AI** stay open, so you can choose where to add, or which part to ask about. The line at the end of the panel says what the option under the pointer does. The result of each change (saved, or why not) shows at the bottom of the panel.

### Change a prop

The **Content** section of **Design** has the props of the component, from the [registry](registries.md). Those that are set or needed show first; **More options** shows the rest. Each has a control that fits it: a list for a choice (`variant`: `primary`, `danger`...), a text box for a text or a number, a list of items for a list (see below), JSON for an object. A change is saved when the control loses focus or you press Enter. In a list, the first choice (**Default**) removes the prop. An empty text box removes it too, unless the prop is required.

A prop that reads state (`{"bind": "state.name"}`) shows as a chip: change it in its JSON (under **For developers**).

### What is inside a part

An `Accordion`, a `Card`, a `Modal`, a `Section`, a `Box`: other parts go inside them. When one is selected, **What is inside** is the first section:

![An Accordion is selected and open: What is inside lists its Text, Image and Button, with buttons to add a text, an image, a video, a button or any other component](images/edit-inside.webp)

- **Text**, **Image**, **Video** and **Button** add one inside, at the end, and select it, so you can fill it in. **More** opens the **Add** tab for any other component.
- Each part inside is in the list: click it to select it. The names above (`div`, `Accordion`) go back to what is around it.
- What is closed opens while you edit it: an `Accordion`, a `Popover`, and a `Modal`, `Drawer` or `BottomSheet` that a state opens (`"open": {"bind": "state.show"}`). It closes again when you select something else, and nothing about that is saved.
- A closed dialog cannot be clicked on the page. With nothing selected, press **List all parts** and find it by its name.

### Lists: slides, tabs, links, options

Some components take their content as a list: the slides of a `Carousel`, the names of `Tabs`, the options of a `Select`, the columns and links of a `Footer`, the rows of a `Table`. Each item has its line under **Content**: click it to change its fields, the arrows move it, the cross removes it, and **+ Add** adds one more. A list that comes from state is not changed here.

### Add, move, copy, remove

The buttons under the name of the selected part:

| Button | Does |
|---|---|
| **Add** (a plus) | Opens the **Add** tab. Pick where (**before**, **after** or **inside** the selected one) and press the **+** of a component. It comes with the props it needs. The panel then goes back to **Design**, with the new part selected |
| **Up**, **Down** (arrows) | Swaps it with the part before or after it, in the same list. A heading above a paragraph: select the paragraph, press **Up**, and it is above the heading |
| **Copy** | Adds a second one right after it, the same in every way |
| **Delete** (a bin, or the Delete key) | Takes it off the page. Nothing is selected after it, so a second Delete takes nothing else |

Move, copy and remove work on a part inside a list of parts (the children of a Box, a Row, a page). The page itself, or the root of a component, has no place to move to: then they are greyed out, and their tooltip says why.

### Drag a part to another place

Hold the mouse down on a part and move it: a violet line shows where it goes, and a label at the pointer says it in words (`Card: below HeroSlide`). Let go, and it is there, in the file too. Near the top or the bottom of the window the page scrolls.

| Let go | It goes |
|---|---|
| near the top or bottom of a part | above or below it |
| near the left or right side of a part | beside it: both are put in a row, which becomes a column where there is no room (a phone) |
| in the middle of a part that holds others (a Box, a Card, a section), or in the space between them | inside it |

**Esc** while dragging leaves everything as it was, the selection too, and **Undo** brings the part back. The selected part has its name on the page, with a handle (six dots, for a finger too) and a **bin** that removes it.

- A part of a shared component (the title of a `HeroSlide`) moves the whole component. To move parts inside its design, press **Change every HeroSlide** first.
- One card of a [list](tutorial-lists.md) cannot be dragged: its place comes from the data. The part around the whole list is selected instead: drag that by its handle.
- The mouse drags the part right under it. To move what is around it (a Box with its buttons), select that by its name in the panel and drag it by its handle.
- A part of the layout (the menu, the footer) is on every page: it is moved in the layout's design, not on one page.
- Parts take their place in the page's flow, they are not pinned to a pixel: so the page still fits a phone.

### The components: what there is

The **Add** tab lists every component in groups (Layout, Inputs, Data...), your own from `src/components/` first. Type to search: `button`, `chart`, `dropdown`. Click a name to read about it: what it is for, its props with their values and defaults, its events, and whether other parts go inside it. **+** adds it next to the selected part, or at the end of the page when nothing is selected. **Text (plain)** adds words with no component.

### Style

The other sections of **Design** change the look of the selected component. Click the name of a section to open or close it:

| Section | Changes |
|---|---|
| **Text** | size, boldness, align, colour |
| **Size and space** | width, space inside (padding), space outside (margin) |
| **Background** | the colour behind it |
| **Corners, border, shadow** | how round it is, a line around it, a shadow under it |
| **For developers** | classes, the whole style as CSS, and the part's JSON |

The colours are the theme's (they follow dark and light), or any colour from the picker. A size can be any number of pixels: type `13` and it is saved as `13px`, or `8 16` for two sides. **CSS classes** takes [Tailwind classes](tutorial-pages.md) (`rounded-full shadow-lg hover:bg-sky-600`) and the classes of `src/styles.css`. A look that is not set is the component's own: clear a value to go back to it. **Text** shows only what works on the part you selected: a Hero sets the size and colour of its own words, so those are not offered.

In the file they are two more props, which every component of the registry takes, for its outermost element:

```json
{ "kind": "component", "name": "Button", "props": { "label": "Buy", "style": "border-radius: 9999px", "class": "shadow-lg" } }
```

A `Box` has its own props for this, shown in the same sections (its other props are under **More for this box**), and your own component is styled in its design. What opens over the page (`Modal`, `Drawer`, `BottomSheet`, `Toast`) does not take them.

### The theme of the whole site

The **Theme** tab changes every component at once, and is saved in `agui.json`: one of solidUI's themes, dark or light, a brand colour and greys from Tailwind's palette (or any brand colour), square or round corners. The same by hand: [Theme](tutorial-pages.md#theme).

When the app's own CSS (`src/styles.css`) sets the theme's colours for the whole page, with a rule stronger than the theme's, they cover it and a theme you pick does not show. The tab then says so. **Use the theme's colours** takes only those lines out of the CSS; Undo puts them back. Other colours you wrote in the CSS stay as they are.

### The JSON

Open **For developers** in the **Design** tab, then **Edit as JSON**, to see the selected part as it is in the file. Change anything (an action, a binding, the children) and press **Save JSON**.

### Undo

**Undo** (the curved arrow at the top of the panel), or Cmd+Z (Ctrl+Z), takes back the last change, then the one before, and so on. What was selected before that change is selected again. Undo refuses when the file changed since in another way (you saved it in your editor): your own change is never lost.

### When the compiler says no

Nothing is written. The panel shows the reason; **Details** opens the same report as `agui check`:

![The compiler refused a change: Bage is not a component; did you mean Badge?](images/edit-refused.webp)

### A part that repeats: change only this one

Some parts are drawn from one design many times:

- a part of a [shared component](tutorial-templates.md): every `PageHeader`, every `ProductCard` has the same parts;
- a card in a [list](tutorial-lists.md): `each` draws one card per product.

Click such a part and the panel changes **only the one you clicked**:

![The second todo is selected: the panel shows that item's title and done, saved in src/state/todos.json, and the design of every Checkbox behind its own button](images/edit-item.webp)

- **This item** (a card of a list): the fields of that one product, `name`, `price`, `badge`... Change one, and only that product changes. Double-clicking the product's name on the card does the same. Where it is saved depends on where the list comes from:

  | The list comes from | The change goes to |
  |---|---|
  | `"initial"` of its state, written in a file | that item, in that file |
  | the [data API](reference-cli.md) (`data/products.json`, at `/api/products`) | that item, in `data/products.json` |
  | another server (your backend, behind `"proxy"`) | nowhere: AGUI cannot change another server's data. The panel says which server and address it comes from, so you change it there |

- **This PageHeader** (a shared component used on this page): the props written on this use of it. The heading shows `{"bind": "props.title"}`: double-click it, and the change goes to this page's `title`, not to the component.

The design, the same for every copy (add a part to every card, remove the badge from all of them), waits behind **Change every ProductCard** (**Change all 6** for a list of six that is not a shared component). The usual buttons are then there, with a reminder that the change shows on all of them, and **Done** to go back. The Delete key never removes a repeated part without that step.

## Ask AI

Start `agui dev` with a Gemini API key:

```sh
GEMINI_API_KEY=... agui dev
```

Select a part, open the **Ask AI** tab, describe the change ("make this a danger button that says Leave", "add a Contact button next to it") and press **Change it**. The AI gets the [skill](ai-agents.md), the registry and the page file, and answers with the new JSON of the selected part (and new state when it needs some). The compiler checks the answer; when it has errors, they go back to the AI, up to three tries. Only the selected part changes, and Undo takes it back like any change.

The AI can take from a few seconds to a minute. You can go on changing other parts meanwhile: its answer lands on the part you asked about, even when that part has moved. When you changed or removed that part yourself, the answer is not used, and the panel says so.

The key stays on the server: it is not written to the project and never reaches the page. The model is `gemini-3.5-flash` (when it is busy, `gemini-3.5-flash-lite`); to choose another, add it to `agui.json`:

```json
{ "ai": { "model": "gemini-3.5-flash-lite" } }
```

## On the running site: agui start --edit

Let the people who run the site change it, with no developer and no AI agent:

```sh
agui build
AGUI_EDIT_PASSWORD='a long password' agui start --edit
```

`agui start` prints the login address. Open `/__agui/login`, type the password, and the site's pages have the pencil (and only the pencil). Everything above works the same: a change is checked, written to `src/`, and the site is built again into `dist/`, so every visitor sees it on their next visit. **Log out** at the top of the panel ends the session.

![The login page of agui start --edit](images/edit-login.webp)

What protects it:

- Without `AGUI_EDIT_PASSWORD` (at least 8 characters) `agui start --edit` does not start.
- A visitor who did not log in gets the site as `agui build` made it: no editor, no source map, and every edit request is refused.
- The login sets a cookie that scripts cannot read (`HttpOnly`, `SameSite=Strict`, `Secure` behind https), valid for 12 hours. A wrong password waits a second; after 10 wrong ones in 10 minutes, every try is refused for the rest of those minutes.
- Put the site behind https (most hosts do), so the password and the cookie are never sent in the clear.

The files change on the server. Keep `src/` in git and commit what the editors changed, or it is lost on the next deploy.

## How it finds the file

The compiler keeps, for each node it builds, the place in the JSON it came from (`/root/children/0/children/2`). The page knows that place for every part on the screen, so a click gives the server the exact node. The server finds its file (the page, `layout.json`, or the file of a shared component), changes only that node in the text, and compiles the whole site again before it keeps the change. A built site (`agui build`) strips these places from its files.

The requests go to `POST /__agui/edit` on the server that served the page. In `agui dev` they must carry a secret the page got from the server, and come to `localhost` (or an IP address), so another site cannot change your files through your browser. In `agui start --edit` they need the login.

## Next

- [Developer tools](tutorial-devtools.md): the other tools in the same toolbar.
- [Pages and shared parts](tutorial-pages.md): where each file lives.
- [Use AGUI with an AI agent](ai-agents.md): let an agent write whole pages.
