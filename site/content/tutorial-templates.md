---
title: Templates and a server of your own
description: agui init asks for the app's name and a template (basic, base, tailwind, landing, server). The server template adds a backend with no code: data/users.json is an API at /api/users, saved by agui.
group: Tutorials
order: 10.6
---

# Templates and a server of your own

`agui init` asks two things, like `create-vite` or `create-solid`: the app's name and a template.

```
$ agui init

  ◆ Project name (my-app)
  │  my-shop
  ◆ Which template? (↑/↓ and Enter)
  │  ● basic     pages, a shared component, global state, API calls and styles (recommended)
  │  ○ base      the least: a layout and one page, empty folders for the rest
  │  ○ tailwind  basic, with a home page styled with Tailwind classes (built into agui: no npm)
  │  ○ landing   a product landing page: hero, features, a quote, pricing, call to action
  │  ○ server    basic with a backend: data/users.json is an API at /api/users, saved by agui itself (no Node)
```

Move with the arrow keys (or `j` / `k`, or the option's number) and press Enter. The name is the folder, and it becomes the app's name in the top bar, the footer and the README: `my-shop` shows as "My Shop".

## Without questions

Scripts, CI and AI agents give the answers as flags. Without a terminal, `agui init` never asks: it takes the `basic` template.

```sh
agui init my-shop                          # basic
agui init my-shop --template tailwind      # any template by name
agui init my-shop --template server --yes  # --yes (or -y): never ask, even in a terminal
```

## The templates

| Template | What you get | Start it |
|---|---|---|
| `basic` | Home, Todos (state), Users (API calls), About; `PageHeader` in `src/components/`, the todo list in `src/state/`, the users API in `src/api/`, classes in `src/styles.css` | `agui dev` |
| `base` | A layout and one page with a counter; `src/components/`, `src/state/` and `src/api/` are empty | `agui dev` |
| `tailwind` | `basic`, with the home page styled by Tailwind classes. No npm: agui writes the CSS | `agui dev` |
| `landing` | A product page: Navbar, Hero, Features, a Testimonial, Pricing, a call to action, a footer, and an About page. The quote and the prices are placeholders to replace | `agui dev` |
| `server` | `basic`, with the users from the data API: `data/users.json` is `/api/users` (read, add, change, remove, saved in the file), called by `src/api/users.json`. No Node | `agui dev` |

Every template has `public/logo.png`, the notes and the AGUI skill for AI agents, and a `.gitignore`. Each one passes `agui test` as soon as it is made. They share one look: one width for the top bar, the page and the footer, in the dark and the light theme, and in every [theme](tutorial-pages.md#theme).

## tailwind: Tailwind, built in

Every template can use any Tailwind class; this one shows it on the home page. There is nothing to install: `agui dev` and `agui build` write the CSS of the Tailwind classes your pages and components use, and the compiler accepts them.

```json
{ "kind": "element", "tag": "div", "props": { "class": "rounded-2xl bg-rose-600 p-4 md:p-8 hover:bg-rose-500" }, "children": [{ "kind": "text", "value": "Hi" }] }
```

See [Styles](tutorial-pages.md#styles-srcstylescss-and-tailwind) for how it works.

## server: a backend with no code

```
data/users.json      the data: a list of objects with an id
src/api/users.json   "url": "/api/users": the pages call it on the same site
agui.json            "data": "data"
```

`agui` itself is the backend. Each file in `data/` is an API, and every change is saved back to the file:

| Request | Does |
|---|---|
| `GET /api/users` | the list |
| `GET /api/users/3` | one item |
| `POST /api/users` | adds the JSON object sent; agui gives the `id` and answers the new item (201) |
| `PUT /api/users/3` | replaces the item (it keeps its id) |
| `PATCH /api/users/3` | changes only the fields sent |
| `DELETE /api/users/3` | removes it |

The pages call it with a path on the same site, with no host:

```json
"resources": { "users": { "url": "/api/users", "into": "users", "loading": "usersLoading", "error": "usersError" } },
"mutations": { "addUser": { "method": "POST", "url": "/api/users", "body": { "name": "newName", "email": "newEmail" }, "then": [{ "action": "resource.refetch", "resource": "users" }] } }
```

For one item, put its id in the url from state: `"url": "/api/users/{editId}"` with `"method": "DELETE"`.

### Search, filter, sort and pages of a list

A `GET` of a list takes a query, so a shop's search needs no server code:

| Query | Gives |
|---|---|
| `?q=desk lamp` | the items with every word somewhere in their text or number fields, any case |
| `?category=Home` (any field) | the items whose field is that value, any case; `?category=Home&category=Audio` is either |
| `?sort=price`, `?sort=-price`, `?sort=category,-rating` | low to high, high to low, by one field and then another |
| `?limit=10&offset=20` | a page of the list |

An empty value filters nothing, so one url serves the search box and the filters, empty or not:

```json
"resources": { "products": { "url": "/api/products?q={query}&category={category}&sort={sort}", "into": "products" } }
```

Set the state and fetch again in the same handler: `[{ "action": "state.set", "target": "query", "value": { "bind": "event.value" } }, { "action": "resource.refetch", "resource": "products" }]`. A field that no item has (`?categry=Home`) is answered 400 with the fields there are, never an empty list. A list in `data/` can be changed on the screen too: the screen editor changes the one item clicked, in the file.

How the same `/api/users` works everywhere:

- **While you work**, `agui dev` serves the pages and the data API together.
- **Online**, `agui build` writes `dist/` and `agui start` serves `dist/` and the data API, with nothing else installed. `PORT` sets the port. Put it on any host that runs a program (a VPS, Render, Fly); a static host serves the pages but not the data API.

To add an API: add `data/orders.json` (`[]` to start empty), a file in `src/api/` that calls `/api/orders`, and a page that shows its state.

A same-site path needs no `allowHosts`. `//host/...` (another host) and `http://...` are still error UI4004.

**A backend of your own**, in any language, still works: run it next to `agui dev` and add `"proxy": { "/ext": "http://localhost:8787" }` to `agui.json`. `agui dev` sends every address under `/ext` to it, with its method, body and headers. If it is not running, the page gets a 502 that says so.

## Live reload

`agui dev` keeps one connection open to every page it serves (Server-Sent Events, at `/__agui/events`). When you save a file, the server sends the new build state on it, and the page updates or shows the errors. The page does not ask over and over: in the browser's network tab, the stream is one request that stays open. A built site (`agui build`) has none of this.

Next: [Pages, routes and the layout](tutorial-pages.md), or every flag in the [CLI reference](reference-cli.md).
