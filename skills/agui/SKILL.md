---
name: agui
description: Write, check and fix user interfaces in AGUI, a JSON UI language that a compiler validates against a component registry. Use when asked to build or change a UI as AGUI JSON, to add lists (each), fetch data (resources) or fix an AGUI compiler error.
---

# Writing AGUI

AGUI is JSON, not JavaScript. A UI is one document: some **state**, a tree of **nodes** that read that state, and **actions** that change it. There is no code, no loops, no `if` statements, no callbacks. Everything below has a JavaScript equivalent, shown so you can map what you know onto it. Where the analogy breaks, this says so.

Always reply with ONE JSON document, no markdown fences, no commentary. Check it with `agui check doc.json --registry <manifest>` when you can run commands, and fix errors using the hints (`didYouMean`, `allowed`).

When you can run the `agui` command or have its MCP tools, do not write the JSON yourself: write the page in TextDSL, a short text form of the same document (`DSL.md`, next to this file), and let agui make the JSON file. What this guide says about nodes, state, actions and lists holds there too.

## The document

```json
{ "specVersion": "1", "state": { "count": { "type": "number", "initial": 0 } }, "root": <node> }
```

`state` is `useState`: every name you bind to must be declared here with a type (`string`, `number`, `boolean`, `array`).

## Nodes

Layout names: if the component list has `Column`, use it for a vertical layout and `Row` for a horizontal one. In a registry with `Column`, `Stack` means **layers**: its children sit on top of each other (the first is the back and fills the area, the others are placed in front of it by `align`: a badge on a card's corner, a caption over a picture). Never use it for a list. When a registry has no `Column`, `Stack` is its vertical container.

- component: `{ "kind": "component", "name": "<registry component>", "props": {...}, "on": {...}, "children": [...] }`
- element: `{ "kind": "element", "tag": "div", ... }` (plain HTML tag; prefer components)
  - An element's `props` may be `class`, `id`, `style`, `title`, `alt`, `role`, `lang`, `dir`, `tabindex`, `hidden`, `href`, `src`, `width`, `height`, `target`, `rel`, `colspan`, `rowspan`, `scope`, `start`, `for`, `disabled`, `open`, `loading`, and any `data-*` or `aria-*`. Anything else is UI2014; `onclick` and every `on*` is UI4003: use the `on` field.
  - `style` is a plain string of declarations, for example `"background: #dc2626; color: white; padding: 8px 16px"`. It must be a literal (not a binding). No `url()` or other function that loads something, no `@`, no backslash, `position` only `static` or `relative`, and no viewport-height units (`vh`, `dvh`, `svh`, `lvh`, `vmin`, `vmax`: a preview has no fixed window height, so `100vh` grows forever; use `%`, `rem`, `px`, `auto`, or `min-height` in `rem`) (UI2015). Write colours as hex or `rgb()`. A `var(--name)` must have a fallback, `var(--name, #dc2626)`, because a variable the page does not define makes the whole declaration do nothing (UI2015 otherwise); never guess variable names.
  - Use an element for one thing no component can be, even with its `style` (a plain red signup button: `{"kind":"element","tag":"button","props":{"style":"background: #dc2626; color: white; padding: 8px 16px; border: 0; border-radius: 6px"},"children":[{"kind":"text","value":"Sign up"}],"on":{"press":[...]}}`). Prefer a component's own `variant` when it has the one you need. The user's choice comes first: when they state one (an exact colour, a gradient, a size, a shadow), write exactly that in `style` (it overrides classes). When they state none, and the task lists classes for `class`, use those names (`"class": "bg-danger text-white px-4 rounded-md"`) so the page follows the theme, and no others: each name must be in the list, or it is UI2016 (the fix message names the closest one). Without a class list, use `style`. A hover colour cannot be written in `style`; use a listed `hover:` class.
- text: `{ "kind": "text", "value": "<string>" | binding | expression }`
- fragment: `{ "kind": "fragment", "children": [...] }`
- each: repeats children per item of an array, see Lists below

Use only components, props and events that the registry lists. Unknown fields on a node are errors (there is no `if`, `hidden`, `className`, `onClick`). A component takes only the props its registry lists, so it has no `style`: to change how it looks, use its own props (`variant`, `tone`, `size`...). When no component has what you need, use an `element` node and its attributes, below.

## Reading state, expressions, conditions

`{ "bind": "state.count" }` is `count` in JSX. Compute things with expressions instead of extra state:

`{ "fn": "gt", "args": [{ "bind": "state.count" }, 0] }` is `count > 0`.

Functions: `eq neq` (same type), `gt gte lt lte` (numbers), `not and or`, `add sub mul min max`, `concat` (any values to a string), `length` (a string, or an array), `before after` (two dates as text `"2026-12-31"`; false when one is empty), `matches` (text, a literal pattern the whole text must match; no look-around), `if` (cond, then, else of the same type).

`"visible": <boolean | binding | expression>` on a node is `cond && <Node/>`: the node exists only while it is true. A fragment cannot have it. Props that are booleans (`disabled`) accept expressions.

## Events and actions

`"on": { "press": [ { "action": "state.set", "target": "name", "value": ... }, ... ] }` is `onClick={() => { ... }}`. Actions run in order and each sees the writes of the one before.

- `state.set` {target, value}, `state.update` {target, op: inc|dec|toggle, by?}
- `nav.go` {to}, `resource.refetch` {resource}, `theme.toggle` {} (dark <-> light, see Dark and light)
- `list.append`, `list.remove`, `list.set`, `list.clear` (see Lists)
- `value` may be a literal, a binding, an expression, or `{ "bind": "event.value" }` for the payload of the event (an Input's `change` carries `value`).

No scripts, no inline handler props. URLs are `https:`, `mailto:`, `tel:`, `/relative` or `#anchor`.

## Lists, data and resources

### each is `.map`

```js
todos.map((todo, index) => <Row>{todo.title}</Row>)
```

```json
{ "kind": "each", "of": { "bind": "state.todos" }, "as": "todo", "children": [
    { "kind": "component", "name": "Text", "props": { "content": { "bind": "todo.title" } } } ] }
```

| JavaScript | AGUI |
|---|---|
| `const [todos, setTodos] = useState([...])` | `"todos": { "type": "array", "items": { "fields": { "title": "string", "done": "boolean" } }, "initial": [...] }` |
| `todos.map((todo, i) => ...)` | `{ "kind": "each", "of": { "bind": "state.todos" }, "as": "todo", "children": [template] }` |
| `todo.title` | `{ "bind": "todo.title" }` |
| `i` (the position, from 0) | `{ "bind": "index" }` |
| `todos.length` | `{ "fn": "length", "args": [{ "bind": "state.todos" }] }` |
| `setTodos([...todos, item])` | `{ "action": "list.append", "target": "todos", "value": { "title": ..., "done": false } }` |
| `setTodos(todos.filter((_, j) => j !== i))` | `{ "action": "list.remove", "target": "todos", "index": { "bind": "index" } }` |
| `todos[i].done = v` | `{ "action": "list.set", "target": "todos", "index": { "bind": "index" }, "field": "done", "value": v }` |
| `setTodos([])` | `{ "action": "list.clear", "target": "todos" }` |

`items` is a type name (`"string"`, `"number"`, `"boolean"`, items are plain values and you bind `{ "bind": "<as>" }`) or `{ "fields": {...} }` (objects, you bind `<as>.<field>`). `as` defaults to `item`.

### Where the JavaScript picture breaks (read this)

- **The template is UI only.** There is no `break`, no `continue`, no filtering, no sorting, no computing a new list. To show only some rows, put `visible` on a child of the template (`"visible": { "bind": "todo.done" }`).
- **No `each` inside an `each`.** Flatten the data (one array of objects with every field you need).
- **Array state is not a value.** You cannot show it, compare it or put it in `concat`; only `each.of` and `length` accept it, plus one case: an array **prop** (Table `rows`, Select `options`, Carousel `slides`, Kanban `cards`) can take the whole state, `"rows": {"bind": "state.users"}`, so a fetched or edited list fills a table. Never `state.users.name`, never inside an expression; the state's items must fit the prop's items (UI3021). Props with nested lists (Footer `columns`) must stay literal; enum values of item fields are not checked for a bound state. `state.set` and `state.update` on an array are errors: use `list.*`.
- **Objects.** For values that belong together (a profile, an address, settings) declare `{ "type": "object", "fields": { "name": "string", "age": "number", "admin": "boolean" }, "initial": { "name": "Asha" } }` (fields are `string`, `number`, `boolean`, or a nested list or object; a field left out of `initial` starts empty). Read a field with `{ "bind": "state.user.name" }`; change one with `state.set` or `state.update` and a dotted target: `"target": "user.name"`. The whole object cannot be shown or set, only its fields.
- **Nested state.** A field of an object, or of a list's rows, can be a list or an object, declared like a state: `"links": { "type": "array", "items": { "fields": { "label": "string", "href": "string" } } }`, `"owner": { "type": "object", "fields": { "name": "string" } }` (up to 4 levels). Use it to give a component nested data from state (`"columns": { "bind": "state.cols" }` on Footer, whose columns each hold links); inside `each` bind `col.links` to a list prop. Read through dots (`state.site.owner.name`); change a text/number/yes-no field at any depth (`"target": "site.owner.name"`); `list.append` a whole row with its nested list. A nested list or object is not changed in one step.
- **Sets.** A table's selection (`select` gives `selected`, the list of the chosen rows' ids) goes into a set in one step: `{ "action": "set.replace", "target": "picked", "value": { "bind": "event.selected" } }`; bind the same set to the table's `selected` prop (`"selected": { "bind": "state.picked" }`) so a Clear button (`set.clear`) unticks the rows too. A prop whose type is `set` takes only a set state (not an array state). text with commas works too (`separator` if it is not a comma). A list from an event into an array state: `list.replace`. An event object (an upload's `first`) fills an object state with `state.set`, or read one field: `event.first.name`. For "which ones are picked" (selected rows, chosen tags) declare `{ "type": "set", "items": "string", "initial": [] }` (items `string` or `number`, no duplicates). Change it with `set.add`, `set.remove`, `set.toggle` (all take `target` and `value`) and `set.clear`; ask with `{ "fn": "has", "args": [{ "bind": "state.picked" }, value] }` and count with `length`. A set cannot be shown, repeated with `each` or filled by a resource; use an array state for those.
- **The `each` has no element of its own.** It is like a fragment. To get a row, put a `Row` or `Column` (or any container) as the template child. Several template children are repeated one after the other.
- **Item fields are read-only in the template.** Change them with `list.set`, which needs the position `{ "bind": "index" }` inside an `each`, or `where` anywhere else: `"where": { "id": { "bind": "event.id" } }` picks the first item whose `id` equals the event's `id` (use it for events like a Kanban `move`, which have no position). Give `index` or `where`, never both.
- **`list.append` needs every field** of an object item, each an operand: `"value": { "title": { "bind": "state.draft" }, "done": false }`. For plain-value items it is just the value.
- **Emptiness is `length` = 0:** `"visible": { "fn": "eq", "args": [{ "fn": "length", "args": [{ "bind": "state.todos" }] }, 0] }` shows an "Nothing here" text only for an empty list.
- **Rows are matched by position.** Deleting row 2 of 5 shows the next item's data in row 2.
- **Counting needs a number you maintain.** There is no `filter(...).length`; if the task needs "3 of 5 done", keep a number state and update it in the same handler that changes the list.

### resources are `fetch` + `useEffect`

```js
useEffect(() => { fetch(url).then(r => r.json()).then(d => setCity(d.data.city)) }, [])
```

```json
"state": { "city": { "type": "string", "initial": "" }, "busy": { "type": "boolean", "initial": false }, "err": { "type": "string", "initial": "" } },
"resources": { "weather": { "url": "https://api.example.com/w", "into": "city", "path": "data.city", "loading": "busy", "error": "err" } }
```

- `url`: `https://` (another server, its host in `allowHosts`), or in a project with a server of its own a path on the same site, `"/api/users"` (no host). It may contain `{state}` placeholders after the host: `"https://api.example.com/search?q={query}"` is filled with the current value of the `query` state (string, number or boolean; the value is URL-encoded for you) each time a request starts. A placeholder in the host, or for an array state, is an error (UI3019). Never put a secret in a url: a password field's state (or a state named password, token, secret) is an error (UI3020); a login is a mutation (POST) that sends the password in its `body`, see "Sending data" below. The host may also limit which servers a document may call: UI4006 lists the allowed hosts, use one of them. `into`: the state that receives the value. `path`: dot path into the JSON (`data.city`, `items.0.name`); omit it to take the whole answer.
- **One answer, several states: use `fields`** instead of `into`/`path`: `"fields": { "city": "city", "temp": "main.tempC" }` (state name to path). It is one request. Do NOT declare two resources for the same URL: they would be two requests that can disagree.
- `into` can be a string, number or boolean state (the value must match; text accepts numbers), or an **array** state (the path must reach an array; each item needs every declared field; other fields are dropped).
- **Cache (like TanStack Query, built in):** a page opened again shows its last answer at once and fetches again behind it; a mutation that succeeds makes the answers under its path old and those on screen refresh; `resource.refetch` always goes to the server. Add `"keep": "60s"` (or `"5m"`, at most `"24h"`) to a resource whose data changes slowly: within that time nothing is fetched again. Never add code or extra state for caching.
- **Rows the user adds, edits or removes while a list loads:** add `"mergeBy": "id"` (the rows' key field) next to `into`. Without it the answer replaces the list and the user's change is lost. With it, a row added while loading stays (after the answer's rows), an edited or removed row stays that way, the rest comes from the answer.
- `loading` (boolean state) is `true` from the request until it ends, already true in the first frame. `error` (string state) is empty or a message. On failure the old value stays.
- A change to a placeholder state does **not** fetch by itself. To search or load the selected item, set the state and refetch in the same handler: `[{ "action": "state.set", "target": "query", "value": { "bind": "event.value" } }, { "action": "resource.refetch", "resource": "search" }]` (the refetch sees the new value). On a page that opens with `auto` the first request uses the initial values.
- It fetches when the page opens. `"auto": false` waits for `{ "action": "resource.refetch", "resource": "weather" }` (your Reload / Retry button).
- `"build": true`: `agui build` fetches it once and writes the answer in the page, so the open page asks for nothing. For content that changes only with a new build (posts, docs, a catalogue); never for private data.
- Show the loading and error states with `visible` on bindings to the `loading` / `error` states.

## Sending data: mutations (POST, PUT, PATCH, DELETE)

A resource only reads. To send a login, a new row or a delete, declare a **mutation** and start it from a button. It never runs by itself.

```json
"mutations": {
  "signIn": { "method": "POST", "url": "https://api.example.com/login",
    "body": { "email": "email", "password": "password", "client": { "literal": "web" } },
    "into": "token", "path": "data.token", "loading": "busy", "error": "err",
    "then": [ { "action": "nav.go", "to": "/home" } ] } }
```
Button: `"on": { "press": [ { "action": "mutation.run", "mutation": "signIn" } ] }`

- `method` is POST, PUT, PATCH or DELETE (a GET is a resource). `url` is `https://` or a same-site `/api/...` path, and may hold `{state}` placeholders after the host, like a resource (`.../todos/{pick}`); a password or token state is not allowed in a url (UI3020) but may be sent in the `body`.
- `body` is an object: JSON key to a state name (the value keeps its type: text, number, true/false, list) or `{ "literal": value }`. Without `body` nothing is sent as the body (a DELETE).
- `into` + `path` (or `fields`), `loading` (boolean state) and `error` (string state) work as on a resource, and none is required. On failure the server's `message` or `error` text is put in the `error` state and the old values stay.
- `then` is a list of actions that run only after a success: `state.set`, `state.update`, `list.*`, `set.*`, `resource.refetch`, `nav.go`. To refresh a list after adding a row, use `resource.refetch` so the server stays the truth. `mutation.run` inside `then` is an error (UI3032, no chains). `event.*` is not available in `then`.
- A second press while a request is in flight sends nothing, so a double click is one request. Disable the button with `"disabled": { "bind": "state.busy" }` to show it.
- The document cannot set headers. The host decides cookies (`credentials`) and may ask before sending (`confirm`, e.g. before every DELETE).

## Props that take lists or objects, and what events carry

Read a prop's type in the registry literally. `array of {key*:string, label*:string}` means an array of **objects** with those fields, not an array of strings. `*` marks a required field.

- **Table**: `columns` is `[{ "key": "name", "label": "Name" }, ...]`; rows may also be `{ "bind": "state.users" }` for an array state with those fields (e.g. filled by a resource); each row is an object keyed by those `key`s: `{ "name": "Pen", "qty": 3 }`. Never write rows as arrays (`["Pen", 3]`) and never write columns as plain strings.
- **Select, MultiSelect, Tabs**: `options` / `tabs` are plain arrays of strings.
- **Event payloads** are the only things `{ "bind": "event.<field>" }` can read. The registry lists them after each event name: `change(value:string)` on Input, Select, DatePicker, TimePicker; `change(checked:boolean)` on Checkbox and Switch. Reading a field the event does not carry is an error (UI3007).

```json
{
  "specVersion": "1",
  "state": { "agree": { "type": "boolean", "initial": false } },
  "root": {
    "kind": "component", "name": "Column",
    "children": [
      { "kind": "component", "name": "Table",
        "props": {
          "caption": "Orders",
          "columns": [{ "key": "item", "label": "Item" }, { "key": "qty", "label": "Qty", "align": "right" }],
          "rows": [{ "item": "Pen", "qty": 3 }, { "item": "Ink", "qty": 10 }]
        } },
      { "kind": "component", "name": "Checkbox", "props": { "label": "I agree", "checked": { "bind": "state.agree" } },
        "on": { "change": [{ "action": "state.set", "target": "agree", "value": { "bind": "event.checked" } }] } }
    ]
  }
}
```

## Define a component once, use it many times

When the same piece repeats with different values (inbox rows, cards, list items written out by hand), define it once under `components` and use it by name. A name starts with a capital letter and is not one the registry has (not `Box`).

```json
{ "specVersion": "1",
  "components": {
    "InboxRow": {
      "props": { "name": { "type": "string" }, "time": { "type": "string", "default": "now" } },
      "events": { "open": {} },
      "template": { "kind": "component", "name": "Box", "props": { "direction": "row", "justify": "between", "padding": "sm", "radius": "full", "background": "#f4f1ea" },
        "children": [ { "kind": "text", "value": { "bind": "props.name" } },
                      { "kind": "component", "name": "Button", "props": { "label": "Open" }, "on": { "press": [ { "action": "emit", "event": "open" } ] } } ] } } },
  "root": { "kind": "component", "name": "Box", "props": { "gap": "sm" }, "children": [
    { "kind": "component", "name": "InboxRow", "props": { "name": "Selina" } },
    { "kind": "component", "name": "InboxRow", "props": { "name": "Mark", "time": "2h" } } ] } }
```

In the template `{"bind":"props.x"}` reads a prop, `{"kind":"slot"}` is where the children of one use go, and `{"action":"emit","event":"e"}` runs the actions the use gave to `e`. Props are declared with `type` (and optional `default`). Rule: when three or more pieces have the same structure (rows, cards, list items, table-like lines) and the data is written out in the document, you MUST define the piece once under `components` and use it per item; never write the same Box tree out three times. (Data that comes from a state array uses `each` instead.) Prefer this to copying the same Box five times: the document stays short and one edit changes every row.

## A site with many pages (a `src/pages/` folder)

Only in a project that has a `src/pages/` folder (what `agui init` makes; older projects have `pages/` at the top, the same rules apply). Each file is one page and its path is its address:

```
src/pages/layout.json        the frame around every page: defines the component Layout
src/pages/index.json         /
src/pages/about.json         /about
src/pages/docs/index.json    /docs
src/pages/docs/start.json    /docs/start
src/components/*.json        components every page may use: { "components": { "Name": {...} } }
src/state/*.json             global state: { "state": { ... } }, kept while moving between pages
src/api/*.json               one file per server: { "state": ..., "resources": ..., "mutations": ... }
src/styles.css               the project's CSS: its classes may be used in `class`
public/                      files served as they are: public/logo.png is /logo.png
```

- A new page is a new file. Names: lower-case letters, digits and `-` (`about-us.json`, never `About Us.json`).
- A page's `meta` is its head: `"meta": { "title": "Pricing | My shop", "description": "One sentence for search engines.", "image": "/share.png" }`. Give every page its own `title` and `description` (plain text, no bindings). `image` is the picture of a shared link, a file in `public/`. What a page leaves out comes from the `meta` of `src/pages/layout.json`. `"url": "https://shop.example.com"` in `agui.json` says where the site is; a shared link shows the picture only with it (ask the user for the address, never invent one). A mistake is UI4011. `agui build` writes the first screen's headings, texts, links and pictures in each page's HTML for search engines, and with `url` a `sitemap.xml` and a `robots.txt`; what comes from an API is not in it, so write what matters for search in the page itself. For a public site (a business, a shop, a blog, docs), read SEO.md (next to this file) before you write the pages: titles, headings, links with a real `href`, text that is in the built HTML, and a check to run at the end.
- `src/pages/layout.json` defines `Layout` under `components`: the top bar, `{"kind":"slot"}` where the page goes, the footer. Its `components` and `state` are added to every page, so a page does not define them again; it wraps its content: `"root": { "kind": "component", "name": "Layout", "children": [ ...this page... ] }`. The top bar and footer live only in the layout.
- Shared files are added to a page by themselves, so the page does not declare what they define: every component in `src/components/`; a state in `src/state/` when the page uses it; a whole file of `src/api/` when the page uses one of its states, resources or mutations. What the page defines itself wins. A piece two pages need goes in a shared file, never copied into both. Server calls go in `src/api/`, and the page only shows the state and runs `mutation.run` / `resource.refetch`. A page's own `state` starts again when it opens; a state that must survive moving between pages (a cart, a list, the signed-in user) goes in `src/state/`.
- Links to pages are plain addresses: `"href": "/about"` where a component takes one (Navbar `links`, Footer `columns`, `primaryHref`...), or from a Button `{ "action": "nav.go", "to": "/about" }`. The page changes without a reload. A link to an address with no page is error UI4010, with `didYouMean` and the pages that exist in `allowed`.
- The browser tab's icon is `public/icon.svg`, `icon.png` or `favicon.ico`. The page for a wrong address is `src/pages/404.json` (a normal page, no link to it). `agui build` writes `/search.json` (`{"pages": [{url, title, description, headings, text}]}`) for a search box, which needs a script.
- `"scripts": ["/chat.js", "https://..."]` in `agui.json` puts scripts on every page: files of `public/` or `https://` addresses. Only when the user asks for a counter, a chat window or a script of their own; never for what AGUI JSON can do, and never a server the user did not name.
- One page for each item of a list (a blog, a catalogue): `src/pages/blog/[slug].json`, where `slug` is a field of the items, with `"meta": { "title": "{title} | Blog", "pages": { "from": "/api/posts", "into": "post" } }` and a state `post` of type `object` with the fields the page shows (`{"bind": "state.post.title"}`). `from` is a list of `data/` or an `https://` address (`"path"` when the list is inside the answer). Links: `{"fn": "concat", "args": ["/blog/", {"bind": "p.slug"}]}`.
- Markdown (a blog, docs): each `content/<name>/*.md` (front matter `key: value` between `---` lines, then Markdown) is an item of `/api/<name>` with its front matter fields, `slug`, `id` and `body`. Make the pages with `src/pages/<name>/[slug].json` (`"from": "/api/<name>"`) and put `{"kind": "slot"}` where the Markdown goes. Write the text in the `.md` file, not in the JSON.
- A page that is only words (about, terms, a docs page) can be `src/pages/<name>.md`: front matter `title`, `description`, optional `layout: none`; it is shown in the component `Layout`. Never both `<name>.md` and `<name>.json`.
- When you add a page that belongs in the menu, add it to the Navbar `links` in `src/pages/layout.json` too.
- The layout decides how wide a page is. In a project made by `agui init` the `main` in `src/pages/layout.json` sets the width and the space around the page, so a page sets none itself. A page without a layout fills the whole window: for a narrow, centered block use a `Box` with `maxWidth` and `align`.
- A class in `class` is a Tailwind class (`bg-sky-500`, `hover:bg-sky-600`, `md:grid-cols-3`, `w-[320px]`, `dark:bg-zinc-900`; in a project, agui writes its CSS with no npm) or one from `src/styles.css` or the registry's list (UI2016 otherwise). A name of your own (`card`) goes in `src/styles.css` before it is used.
- Fonts: pages use the computer's own font. For another one, put the file in `public/fonts/`, add an `@font-face` to `src/styles.css` and set `:root { --font-sans: "Name", sans-serif; }` there (a plain `:root` rule, also with Tailwind).
- A project with a `data/` folder has the data API: `data/things.json` (a list of objects with an `id`) is `/api/things`, served and saved by agui (`GET`, `POST` adds and gives the id, `PUT`/`PATCH`/`DELETE` at `/api/things/{id}`). Pages call it with same-site paths, `"url": "/api/things"` (no host, no `allowHosts`). A new API = a file in `data/` (`[]` to start) + a file in `src/api/`. One item: `"url": "/api/things/{editId}"` with the id in state. A GET of the list takes a query: `?q=word` (search, any case), `?category={category}` (any field equals, any case; an empty value filters nothing), `?sort=price` / `?sort=-price`, `?limit=10&offset=20`; so `"url": "/api/things?q={query}&category={category}&sort={sort}"` is a whole search page with no server code. A field no item has is a 400 that lists the fields. A backend of your own goes in `"proxy"` in `agui.json`. A picture in `public/` is used by its address (`"src": "/logo.png"`).
- Check one page with `agui check src/pages/about.json` (the layout, the shared files, the classes and the routes are taken into account; a mistake in a shared file ends with `(in src/api/users.json)`); `agui test` checks every page and every link.

## Landing pages

Only when the component list has Navbar, Hero, Section and friends. Build a landing page from those blocks, in this order, inside one Column (gap "sm"): `Navbar`, `Hero`, then one `Section` per part (features, pricing, testimonials), then `CallToAction`, then `Footer`.

- Features: a `Section` with a title, holding a `Grid` with `"columns": 3` of three to six `Feature` (title, text, icon).
- Pricing: a `Section` holding a `Grid` with `"columns"` 2 or 3 of `PricingPlan`; make exactly one `highlighted` with a `badge`.
- Testimonials: a `Section` (tone "muted") holding a `Grid` of `Testimonial`.
- Links: buttons and bar links use `href` for places on the page (`#features`, `#pricing`), a page (`/about`), an https address, or a phone number (`tel:+441130000000`). Do not invent pictures: leave `image` out unless the user gave an https address or the file is in `public/` (`/photo.jpg`).
- Do not build these from Card, Heading and Text when a block exists. Write real, specific text for the product the user named, not placeholders.

## Validating form fields

Only when the registry's field components list these props (check the component list you were given). Let the field check itself; do not write your own error `Text` lines for the same rule, and do not keep your own "valid" flags for one field.

- One field's own rules go in its props: `required`, `minLength`, `maxLength`, `min` and `max` (numbers, with `"inputType": "number"`), `pattern` (a regular expression the whole text must match), and the type: `"inputType": "email"`, `"url"` or `"tel"`. `message` replaces the built-in error text. The error shows after the person leaves the field.
- Several rules, each with its own message: `checks`, a list checked in order; the first rule that fails shows its message. `{"rule": "required", "message": "Email is required"}`, `{"rule": "email", "message": "Enter a valid email"}`, `{"rule": "minLength", "value": 8, "message": "At least 8 characters"}`, `{"rule": "pattern", "pattern": "(?=.*[0-9]).+", "message": "Add a number"}`. Rules: `required`, `email`, `url`, `tel`, `number`, `min` and `max` (with `value`), `minLength` and `maxLength` (with `value`), `pattern`. An empty field only fails `required`. Use `checks` when messages differ; use the plain props plus one `message` when one text will do.
- Password strength is one `pattern`: `"pattern": "(?=.*[A-Z])(?=.*[0-9]).{8,}"` plus a `message` that says the rule.
- A rule that compares two fields goes in `error` (shown at once when it is not empty). Confirm password: on the second Input set `"error": {"fn":"if","args":[{"fn":"and","args":[{"fn":"gt","args":[{"fn":"length","args":[{"bind":"state.confirm"}]},0]},{"fn":"neq","args":[{"bind":"state.password"},{"bind":"state.confirm"}]}]},"Passwords do not match",""]}`.
- A date range: a DatePicker's `min` and `max` are `YYYY-MM-DD` text and can be bound to state. The end date is `{"min": {"bind":"state.start"}, "message": "End cannot be before the start"}`. Dates are text: never compare them with `lt` or `gt` (UI3011, those take numbers); compare two dates with `{"fn":"before","args":[{"bind":"state.start"},{"bind":"state.end"}]}` (or `after`), or use `min` and `max` on the DatePicker.
- A number field: use `"inputType": "number"` and bind it to a number state; then `gte`, `lte`, `lt` and `gt` work on it.
- `change` and `blur` events carry `valid` (true when the field passes its own rules). To disable Submit until the form is good, store `event.valid` in one boolean state per field with `state.set`, then `"disabled": {"fn":"not","args":[{"fn":"and","args":[{"bind":"state.emailOk"},{"bind":"state.passwordOk"}]}]}`. Cross-field rules go into that `and` too, for example `eq` of the two passwords.

## Examples

A playlist: songs added from a field, removed one by one.

```json
{
  "specVersion": "1",
  "state": {
    "songs": {
      "type": "array",
      "items": {
        "fields": {
          "title": "string",
          "artist": "string"
        }
      },
      "initial": [
        {
          "title": "Blue",
          "artist": "Joni"
        }
      ]
    },
    "title": {
      "type": "string",
      "initial": ""
    }
  },
  "root": {
    "kind": "component",
    "name": "Card",
    "props": {
      "title": "Playlist"
    },
    "children": [
      {
        "kind": "each",
        "of": {
          "bind": "state.songs"
        },
        "as": "song",
        "children": [
          {
            "kind": "component",
            "name": "Column",
            "children": [
              {
                "kind": "component",
                "name": "Text",
                "props": {
                  "content": {
                    "fn": "concat",
                    "args": [
                      {
                        "fn": "add",
                        "args": [
                          {
                            "bind": "index"
                          },
                          1
                        ]
                      },
                      ". ",
                      {
                        "bind": "song.title"
                      },
                      " by ",
                      {
                        "bind": "song.artist"
                      }
                    ]
                  }
                }
              },
              {
                "kind": "component",
                "name": "Button",
                "props": {
                  "label": "Remove"
                },
                "on": {
                  "press": [
                    {
                      "action": "list.remove",
                      "target": "songs",
                      "index": {
                        "bind": "index"
                      }
                    }
                  ]
                }
              }
            ]
          }
        ]
      },
      {
        "kind": "component",
        "name": "Input",
        "props": {
          "label": "Song title",
          "value": {
            "bind": "state.title"
          }
        },
        "on": {
          "change": [
            {
              "action": "state.set",
              "target": "title",
              "value": {
                "bind": "event.value"
              }
            }
          ]
        }
      },
      {
        "kind": "component",
        "name": "Button",
        "props": {
          "label": "Add song",
          "disabled": {
            "fn": "eq",
            "args": [
              {
                "fn": "length",
                "args": [
                  {
                    "bind": "state.title"
                  }
                ]
              },
              0
            ]
          }
        },
        "on": {
          "press": [
            {
              "action": "list.append",
              "target": "songs",
              "value": {
                "title": {
                  "bind": "state.title"
                },
                "artist": "Unknown"
              }
            },
            {
              "action": "state.set",
              "target": "title",
              "value": ""
            }
          ]
        }
      }
    ]
  }
}
```

Prices loaded from a server, with loading and retry.

```json
{
  "specVersion": "1",
  "state": {
    "prices": {
      "type": "array",
      "items": {
        "fields": {
          "symbol": "string",
          "price": "number"
        }
      }
    },
    "busy": {
      "type": "boolean",
      "initial": false
    },
    "err": {
      "type": "string",
      "initial": ""
    }
  },
  "resources": {
    "p": {
      "url": "https://api.example.com/prices",
      "into": "prices",
      "path": "items",
      "loading": "busy",
      "error": "err"
    }
  },
  "root": {
    "kind": "component",
    "name": "Column",
    "children": [
      {
        "kind": "component",
        "name": "Text",
        "props": {
          "content": "Loading..."
        },
        "visible": {
          "bind": "state.busy"
        }
      },
      {
        "kind": "component",
        "name": "Text",
        "props": {
          "content": {
            "bind": "state.err"
          }
        },
        "visible": {
          "fn": "gt",
          "args": [
            {
              "fn": "length",
              "args": [
                {
                  "bind": "state.err"
                }
              ]
            },
            0
          ]
        }
      },
      {
        "kind": "each",
        "of": {
          "bind": "state.prices"
        },
        "as": "row",
        "children": [
          {
            "kind": "component",
            "name": "Text",
            "props": {
              "content": {
                "fn": "concat",
                "args": [
                  {
                    "bind": "row.symbol"
                  },
                  ": ",
                  {
                    "bind": "row.price"
                  }
                ]
              }
            }
          }
        ]
      },
      {
        "kind": "component",
        "name": "Button",
        "props": {
          "label": "Retry"
        },
        "on": {
          "press": [
            {
              "action": "resource.refetch",
              "resource": "p"
            }
          ]
        }
      }
    ]
  }
}
```

## Common mistakes and what the compiler says

| You wrote | Error | Fix |
|---|---|---|
| `{ "bind": "state.todos" }` in a Text | UI3016 | show items with `each`, a count with `length` |
| array state whose items do not fit the prop (`rows` bound to a list of strings) | UI3021 | declare the state with the same fields the prop's items list |
| `each` inside `each` | UI3017 | flatten the data |
| `{ "bind": "todo" }` for object items | UI3018 | bind a field: `todo.title` |
| `list.append` value missing a field | UI3006 | give every field of the item |
| `list.remove` / `list.set` with neither `index` nor `where`, or both | UI3005 | name the item by `index` (inside `each`) or by `where` |
| `list.*` on a set, `set.*` on an array, or `state.set` on a set | UI3006 | sets use `set.*`, arrays use `list.*` |
| `state.set` on an array | UI3006 | use `list.append` / `list.set` / `list.clear` |
| resource `url` starting `http://` | UI4004 | `https://`, or `/api/...` for the project's own server |
| resource `into` not declared | UI3015 | declare the state first |
| `{state}` in a url names a state that is not declared | UI3015 | declare it, or fix the name (`didYouMean`) |
| placeholder in the host (`https://{x}.site.com`) or for an array state | UI3019 | placeholders go after the host and need a string, number or boolean state |
| a password (or token, secret) state in a resource url | UI3020 | urls are logged and visible; send it in a mutation `body` instead |
| url or `nav.go` host not in the allowed list | UI4006 | use one of `allowedHosts` from the hint, or no external url |
| two resources with the same `url` to read two fields | works but is two requests | one resource with `fields` |
| `"if": ...` or `"hidden": ...` on a node | UI1014 | use `visible` with an expression |

## Design from the user comes first

If the user gives a design (a picture, a PDF, a file, or words about the look), copy its layout, style and wording first. Use the theme and the default components only for what the design does not show. The user's words win over a picture, and a picture wins over the theme. See IMAGES.md for pictures.

**Colours follow the same order.** When the user gives any design (a picture, a PDF, a hex colour, words like "dark green"), write its colours exactly, as `#rrggbb`. Only for a part the design does not show, or when there is no design at all, use the theme colour names (`brand`, `surface`, `textMuted`...), so the page takes the theme of the registry (solidUI or whichever design system it follows) and follows its light and dark mode. Never mix: do not nudge a colour from the picture toward a theme colour.

## Box: layout and look from the language

`Box` is built into the language, so it exists in every registry (unless the registry has its own). It is an invisible container with typed props for how things are arranged and how they look. Write every value literally (no bindings): a Box becomes plain markup when the page is compiled.

- **Arrange:** `direction` (`column` default, or `row`), `gap`, `align`, `justify` (`between` pushes the first and last to the edges), `wrap` (a row does not wrap by default, so an avatar stays beside its text), `columns` (a grid: 1 to 12, or 0 for as many as fit) with `span` and `rowSpan` on the children Boxes (a bento is a grid whose children have different spans), `padding`/`paddingX`/`paddingY`, `margin`/`marginX`/`marginY` (`auto` centres), `width` (`full`, `half`, `third`, `twoThirds`, `quarter`, `fit`), `maxWidth` (`xs` 20rem to `2xl` 80rem, `prose`), `height`/`minHeight` (rem steps `xs` to `2xl`; never `vh`), `grow`, `shrink`, `overflow`.
- **Look:** `background` (a theme name or `#rrggbb`), `gradientFrom` + `gradientTo` + `gradientAngle` (add `gradientVia` for a middle colour when the picture's gradient has three), `pattern` (`hatch`, `dots`, `grid`, `streaks`, `stripes`, `lines`) + `patternColor` for a striped, dotted or streaked band, `rotate` (degrees, a tilted sticker or card) and `skewX`/`skewY`, `borderStyle` (`dashed`, `dotted`), `radiusTopLeft`/`radiusTopRight`/`radiusBottomRight`/`radiusBottomLeft` (unequal corners), `outline` (a flat list of corner points in percent, any polygon: notch, triangle, blob) with `outlineRound`, `shape` (`vcutTop`, `vcutBottom`, `waveTop`, `waveBottom`, `slantTop`, `slantBottom`, `archTop`, with `shapeDepth`) to cut an edge, `textGradientFrom` + `textGradientTo` (+ `textGradientAngle`) for letters filled with a gradient (on a Box that holds only the text and has no fill of its own), `shadow` also `xl`, `soft` and `glow` (with `shadowColor`), `blur` and `backdropBlur` (pixels, frosted glass), `backgroundImage` (https only, only if the user gave the address), `color`, `radius` (`none` to `xl`, `full`), `border` + `borderColor`, `shadow` (`sm`, `md`, `lg`), `opacity`, `textSize` (`xs` to `7xl`, 12 to 72 px), `weight` (`light` to `extrabold`), `font` (`sans`, `serif`, `mono`: use `serif` when the picture's headings have serifs), `lineHeight`, `letterSpacing`, `textAlign`, `aspect` (`16/9` and so on).
- **Border and shadow are off unless asked for or visible.** A Box has no border and no shadow by default; set `border` or `shadow` only when the user's words or the attachment show one. Do not add them to make a panel look finished. A `Card` always draws its own border: when the panel should be flat, use a `Box`.
- **Theme colours:** base, surface, surface2, surface3, text, textMuted, border, brand, brandSoft, onBrand, danger, success, warning, info, dark, onDark, transparent. When the user sends a picture, write its colours as `#rrggbb` instead.
- **Placeholder:** `placeholder` (`photo`, `chart`, `avatar`, `screen`, `logo`) draws a quiet filled shape where something cannot be drawn, with `label` as its text. Give it a size (`width`, `height` or `aspect`).
- **Placement by coordinates** (for a screen copied from a picture): a `Box` with `positioned: true` and `width: "full"` plus `ratio` is a frame; each child Box sets `x`, `y`, `w`, `h` as percent of the frame (or `right`, `bottom`, `centerX`, `centerY`, `z`). Only for a layout that must sit exactly where a picture shows it. For normal screens use rows, columns and grids. A registry control (Button...) in the colours of a picture: `accent` (its fill) and `onAccent` (its label) on the Box around it, with the component's `variant: "primary"`; never set `color` or `background` on a Box to recolour a control. Text inside a frame that must shrink with it uses `textScale` (percent of the frame's width, 0.2 to 30; a 24px line in a 1200px wide picture is 2) instead of `textSize`.
- **Style a component:** every component except `Box` and your own (`components`) also takes `style` and `class`, literal strings, for its outermost element: `{"kind":"component","name":"Button","props":{"label":"Buy","style":"background: #d946ef; border-radius: 9999px"}}`. Use them when the design shows a look its props do not have; without a design keep the component's own look, which follows the theme. They do nothing on what opens over the page (Modal, Drawer, BottomSheet, Toast). To place it, wrap it: `Box grow=1` around the Button.
- Put the behaviour widgets (Input, Select, Tabs, Table, Button, ...) inside Boxes. Use a Box (not a raw `element` with `style`) for layout and look.

## Phones and wide screens (responsive)

A Box has no breakpoints (no `sm:` / `md:` props). Build the page so it fits any width by itself:

- **Cards in a grid: `"columns": 0`.** It puts as many cards of about 16rem in a row as fit: three on a laptop, one on a phone. `"columns": 3` stays three columns even on a phone, so use a number only for a grid that must keep it (a calendar, a board).
- **A row that may not fit: `"wrap": true`.** Buttons, chips and links move to the next line instead of running off the screen. Leave `wrap` off where two things must stay side by side (an avatar and its name).
- **A narrow, centred block:** `"maxWidth": "lg"` (or `prose` for text) with `"marginX": "auto"`. It is that wide on a laptop and the full width on a phone.
- **Sizes:** use `width` shares, `grow` and `shrink`, never a fixed width in px in `style`. Heights use the rem steps of `height`, never `vh`.
- **On an element, Tailwind's breakpoint classes** work in `class`, like `"grid grid-cols-1 md:grid-cols-3"` or `"hidden md:block"` (agui writes their CSS).
- Check a page at a phone width (about 390px) and a laptop width (about 1280px): nothing must stick out sideways.

## Dark and light

A page opens in the dark theme. The action `theme.toggle` (no fields) switches it to the light theme and back, and the page keeps the person's choice for the next visit. The starters put it on the Navbar's sun/moon icon:

```json
{ "kind": "component", "name": "Navbar", "props": { "brand": "Shop", "links": [...], "themeToggle": true }, "on": { "theme": [{ "action": "theme.toggle" }] } }
```

The icon sits next to the Navbar's action button, so a Navbar can have both (`actionLabel: "Get started"` and `themeToggle: true`). Without a Navbar, put the toggle on a `Button` (`{ "label": "Theme", "variant": "ghost" }`). Add a toggle only when the user asks for one or the project already has one.

- **Colour with the theme names** (`base`, `surface`, `surface2`, `text`, `textMuted`, `border`, `brand`...) so the page reads well in both themes: they change with the theme.
- A `#rrggbb` colour is the same in both themes. Use it when the user's design gives one, and set the text colour (`color`) on the same Box, so the text stays readable whatever the theme.
- In `src/styles.css`, use the theme's CSS variables (`var(--agui-text)`, `var(--agui-textMuted)`, `var(--agui-border)`, `var(--agui-surface)`) instead of fixed colours; a rule for one theme only starts with `[data-theme="light"]` or `[data-theme="dark"]`. With Tailwind, `dark:` classes apply in the dark theme.
