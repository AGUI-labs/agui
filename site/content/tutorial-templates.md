---
title: Templates and a server of your own
description: agui init asks for the app's name and a template (basic, base, tailwind, landing, server). The server template adds a Node backend that the pages call at /api.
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
  │  ○ tailwind  basic, styled with all of Tailwind (needs Node: npm install)
  │  ○ landing   a product landing page: hero, features, quotes, pricing, call to action
  │  ○ server    basic with a backend of your own: a Node server for /api and the built site (needs Node)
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
| `tailwind` | `basic`, with the cards styled by Tailwind classes; `src/app.css`, `package.json` and a dev script | `npm install`, then `npm run dev` |
| `landing` | A product page: Navbar, Hero, Features, Testimonials, Pricing, a call to action, Footer, and an About page | `agui dev` |
| `server` | `basic`, with the users from your own backend: `server/index.mjs` (plain Node), `/api/users` in `src/api/users.json`, `package.json` | `npm run dev` |

Every template has `public/logo.png`, the notes and the AGUI skill for AI agents, and a `.gitignore`. Each one passes `agui test` as soon as it is made.

## tailwind: all of Tailwind

You write CSS in `src/app.css`:

```css
@import "tailwindcss" source(none);
@source "./pages";
@source "./components";
```

`npm run dev` runs Tailwind and `agui dev` side by side. Tailwind writes `src/styles.css` with only the classes your pages and components use, on every save, and agui allows every class in that file. So you can use any Tailwind class in a page:

```json
{ "kind": "element", "tag": "div", "props": { "class": "rounded-2xl bg-rose-600 p-4 md:p-8" }, "children": [{ "kind": "text", "value": "Hi" }] }
```

- Edit `src/app.css`, never `src/styles.css`: Tailwind writes it.
- A class that no page used before is in `src/styles.css` after the save. Until then `agui check` says UI2016; run `npm run css` to write it at once.
- `npm run build` writes the CSS minified, then runs `agui build`.

## server: a backend of your own

```
server/index.mjs     the backend: routes under /api, and dist/ for every other address
src/api/users.json   "url": "/api/users": the pages call it on the same site
agui.json            "proxy": { "/api": "http://localhost:8787" }
package.json         npm run dev, npm run build, npm start
```

`server/index.mjs` is plain Node, with no packages. Its routes are a table: a method and a path, and a function that returns a status and JSON.

```js
const routes = {
  "GET /api/users": () => [200, users],
  "POST /api/users": (body) => { /* check body.name, add the user */ return [201, user]; },
};
```

The pages call it with a path on the same site, with no host:

```json
"resources": { "users": { "url": "/api/users", "into": "users", "loading": "usersLoading", "error": "usersError" } },
"mutations": { "addUser": { "method": "POST", "url": "/api/users", "body": { "name": "newName" }, "then": [{ "action": "resource.refetch", "resource": "users" }] } }
```

How the same `/api/users` works everywhere:

- **While you work**, `npm run dev` starts the server on port 8787 and `agui dev` on 4400. `agui dev` passes every address under `/api` to the server, with its method, body and headers, because `agui.json` says `"proxy": { "/api": "http://localhost:8787" }`. If the server is not running, the page gets a 502 that says how to start it.
- **Online**, `npm run build` writes `dist/` and `npm start` runs the server alone: it answers `/api` and hosts `dist/` (every page address gets its `index.html`). Put it on any host that runs Node; `PORT` sets the port.

A same-site path needs no `allowHosts`: it reaches no other server. `//host/...` (another host) and `http://...` are still error UI4004. To add an API: add the route in `server/index.mjs`, a file in `src/api/` that calls it, and a page that shows its state.

The data lives in memory, so it starts again when the server restarts. Swap the `users` array for a database when you need one.

## Live reload

`agui dev` keeps one connection open to every page it serves (Server-Sent Events, at `/__agui/events`). When you save a file, the server sends the new build state on it, and the page updates or shows the errors. The page does not ask over and over: in the browser's network tab, the stream is one request that stays open. A built site (`agui build`) has none of this.

Next: [Pages, routes and the layout](tutorial-pages.md), or every flag in the [CLI reference](reference-cli.md).
