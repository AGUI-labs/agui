---
title: Edit the page on the screen
description: Change a text or a prop, add, move, copy and remove components, or ask AI for a change, right on the page. Every change is written to your JSON files after the compiler checks it. In agui dev for the developer, and with agui start --edit for the people who run the site.
group: Tutorials
order: 10.8
---

# Edit the page on the screen

An AI writes your pages, but a small change should not need a new prompt or a JSON file. With the **Edit** tool you click a part of the page and change it where it is:

- change a text, by double-clicking it;
- change a prop (a label, a variant, a size...) in a form;
- add a component before, after or inside the selected one;
- move it up or down, copy it, remove it;
- edit its JSON;
- ask AI for a change to the selected part (with a Gemini key).

Every change is written to your files in `src/`, keeping their formatting, so `git diff` shows only what changed. The compiler checks it first: a change that would break the page is not written, and its report shows instead.

![Edit: the heading is selected; the panel shows its props, the buttons to add, move, copy and remove, and Ask AI](images/edit-panel.webp)

It works in two places:

| Where | Who | How to open it |
|---|---|---|
| `agui dev` | You, while you build | The pencil, first in the [developer tools](tutorial-devtools.md) toolbar |
| `agui start --edit` | The people who run the site (a shop owner, an editor) | Log in at `/__agui/login` with the edit password; the pencil is then the only tool |

## In agui dev

Run `agui dev`, open a page and click the pencil at the bottom left. The panel opens on the right, and the page stops reacting to clicks: a click now selects.

- **Hover** a part: its outline and name show.
- **Click** it: it is selected (violet outline). The panel shows its name, its file and the path to it (click one of the names above it to select a parent).
- **Double-click** a text: a box opens on it. Type, then Enter to save or Esc to cancel.
- **Esc** closes the text box, then clears the selection, then closes the tool. The page works as usual again.

### Change a prop

The **Props** list has a control for every prop the component has, from the [registry](registries.md): a list for a choice (`variant`: `primary`, `danger`...), a text box for a text or a number, JSON for a list or an object. A change is saved when the control loses focus or you press Enter. In a list, the first choice (**default** or **not set**) removes the prop. An empty text box removes it too, unless the prop is required.

A prop that reads state (`{"bind": "state.name"}`) shows as a chip: change it in the JSON part below.

### Add, move, copy, remove

| Button | Does |
|---|---|
| **+ Add** | Opens the list of components. Pick where (**before**, **after** or **inside** the selected one), type to search (`button`, `image`, `table`...), click one. It comes with the props it needs, and is selected next. **Text (plain)** adds words with no component. |
| **↑ Up**, **↓ Down** | Moves it among its siblings |
| **Duplicate** | Adds a copy right after it |
| **Delete** (or the Delete key) | Removes it, and selects its parent |

### The JSON

Open **JSON** to see the selected part as it is in the file. Change anything (an action, a binding, the children) and press **Save JSON**.

### Undo

**Undo** at the top of the panel, or Cmd+Z (Ctrl+Z), takes back the last change, then the one before, and so on. Undo refuses when the file changed since in another way (you saved it in your editor): your own change is never lost.

### When the compiler says no

Nothing is written. The panel shows the reason, with the same report as `agui check`:

![The compiler refused a change: Bage is not a component; did you mean Badge?](images/edit-refused.webp)

### A part of a shared component

A part inside a [shared component](tutorial-templates.md) (a `PageHeader` in `src/components/`) lives in that component's file. The panel says so: a change there shows on **every** page that uses it. **Select this PageHeader instead** selects the instance on this page, to change only its props.

A text that comes from a prop of the component (the heading shows `{"bind": "props.title"}`) is the exception: double-click it, or change it in the form (marked `← title`), and the change goes to the instance's `title` on this page, not to the component.

## Ask AI

Start `agui dev` with a Gemini API key:

```sh
GEMINI_API_KEY=... agui dev
```

Select a part, describe the change under **Ask AI** ("make this a danger button that says Leave", "add a Contact button next to it") and press **Change it**. The AI gets the [skill](ai-agents.md), the registry and the page file, and answers with the new JSON of the selected part (and new state when it needs some). The compiler checks the answer; when it has errors, they go back to the AI, up to three tries. Only the selected part changes, and Undo takes it back like any change.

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
