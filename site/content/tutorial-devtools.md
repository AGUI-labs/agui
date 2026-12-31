---
title: Developer tools
description: agui dev puts a toolbar at the bottom left of every page: errors, server calls, a reactivity graph, the component tree and the events. What each tool shows and how to use it to find a bug.
group: Tutorials
order: 10.7
---

# Developer tools

Run `agui dev` and open a page. At the bottom left there is a toolbar:

![The toolbar: Edit, Errors, Server calls, Reactivity graph, Components, Events, Page source, then the AGUI mark and the version](images/devtools-toolbar.webp)

Each icon opens its tool in a window over the page. Click the icon again, or the × at the window's top right, to close it; the button beside the × makes the window fill the screen. Esc closes it too. The × at the end of the toolbar puts the toolbar away: only the AGUI mark stays at the bottom left, and a click on it brings the toolbar back (an error brings it back by itself). The toolbar remembers all this, and which tool was open, so a reload keeps it.

The tools exist only in `agui dev`. A built site (`agui build`, `agui start`) has none of it: nothing to turn off before you ship. (`agui start --edit` adds only Edit, for people who log in: see [Edit the page on the screen](tutorial-edit.md).)

| Tool (icon) | Use it to answer |
|---|---|
| Edit (a pencil) | Change this text, this prop, add or remove a component, right here. [Its own guide](tutorial-edit.md) |
| Errors (a circle with !) | Why did my change not show? |
| Server calls (an arrow up, an arrow down) | Did the page ask the server? What did it send, what came back, how long did it take? |
| Reactivity graph (boxes joined through a circle) | What changes this state, and what on the screen follows it? |
| Components (a box in a box) | What did the page draw, and with which props? |
| Events (a pointer) | What did the person do, and with what payload? |
| Page source (angle brackets) | Which file is this page, and what is in it? |

## Errors

When a save has errors, the compiler's messages show here, and the window opens by itself. The page keeps its last good version while you fix it, so you never get a blank screen. A red badge on the icon says there is an error even when the window is closed. When the next save is good, the window closes again.

![Errors: a component name with a typo, and the compiler suggesting the right one](images/devtools-errors.webp)

Each message names the file, the place in it (`/root/children/0/children/6/name`), and often the fix (`did you mean ...?`). The codes are in the [diagnostics reference](reference-diagnostics.md).

## Server calls

Every [resource and mutation](tutorial-api.md) the page runs, newest first: the method and URL, ok or failed, which resource or mutation it was, how long it took. An orange badge on the icon means a request is still on its way.

![Server calls: the GET of the page and a POST that added a user, with its request body and its answer](images/devtools-server-calls.webp)

Click a call to see its request body and the server's answer. After a mutation, the answers under its path are old: the ones on screen are fetched again, and that second GET shows in the list too.

A row marked **cache** means no request went out for it: the page opened again and its answer came from the [cache](tutorial-api.md#the-cache). With no call selected, the right side shows the cache itself: each URL, how old its answer is, and a button to empty it.

## Reactivity graph

How the page's [state](tutorial-state.md) moves, in three columns:

- **Writes**: what changes a state. An event (`Input.change`, `Button.press`) whose action sets it, a resource that fills it with its answer and its loading flag, a mutation.
- **State**: every state of the page, with its value now.
- **Reads**: what follows it on the screen. A component prop (`Button` prop `disabled`), a text, a `visible` condition (`shown when`), a list. A part hidden right now says `(hidden)`.

Lines join them. Green comes from events, purple from the server, orange goes to the screen.

![Reactivity graph: newName is selected; Input.change and the addUser mutation write it, the Input's value and the Add button's disabled read it](images/devtools-graph.webp)

Click a state to light only its lines. The side shows who writes it and who reads it, and its value. Click the value to change it: type JSON of the state's type (`"Ada"`, `3`, `true`, a list) and press **Set**, and the page follows at once, as if an event had set it. A value of another type is refused with the reason.

Type in the filter to keep only the states, events or components that match. The count at the top says how many boxes and lines are shown.

## Components

The tree the page drew: components by name, with their label or text beside them, and the elements a `Box` became.

![Components: the tree of the users page; the Table row is selected, its props are on the right and it is outlined on the page](images/devtools-components.webp)

- Hover a row to outline that part on the page, with its name.
- Click a row to see its props as they are now (after every `{state}` in them is filled in).
- Click ⌄ or › to close or open a row, or use **Open all** and **Close all**.
- The filter finds a component by its name, a prop or a text; `x of y` says how many rows match.

## Events

What the person did, newest first: the time, the component, the event (`press`, `change`, `submit` ...) and its payload, the value the action gets as `{event.value}`.

![Events: typing in an Input sends a change for every key, then the Add button sends press](images/devtools-events.webp)

## Page source

The file of the page you are looking at. Two buttons show it in two forms:

- **JSON**: the file as it is in `src/pages`.
- **textDSL**: the same page in the short form AI agents write and read. See [textDSL](reference-text.md).

![Page source: the users page in textDSL, with the file's name, its length and the Copy button](images/devtools-source.webp)

The number beside the file's name is how many characters the form you see has, so you can compare the two. **Copy** puts the text on the clipboard. The window follows you to the next page, and shows a save at once.

You only read here: to change the page, use Edit or your editor. The file on disk stays JSON, whichever form you look at. A file that is not valid JSON, or has something textDSL has no word for, shows only as JSON, and the window says so.

## Finding a bug

| What you see | Where to look |
|---|---|
| A change does not show | Errors: the page is still the last good version. |
| A list stays empty | Server calls: did the GET go out, is it ok, does the answer have the field the resource reads (`fields`, `into`)? |
| A button does nothing | Events: did the press arrive? Then the graph: does that event write the state you expected? |
| A part does not appear or never goes away | Graph: click the state of its `visible` and look at its value. Change it to test. |
| A component looks wrong | Components: click it and check its props. |
