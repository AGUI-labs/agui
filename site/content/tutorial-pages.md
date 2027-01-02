---
title: Pages, routes and the layout
description: A site with many pages. Every file in src/pages/ is a page at its own address, src/pages/layout.json is the frame around them, src/components, src/state and src/api hold what pages share, and links move between pages without a reload.
group: Tutorials
order: 10.5
---

# Pages, routes and the layout

A project made with `agui init` is a **site**. Everything you write is in `src/`: a `src/pages/` folder where every file is one page, and three folders for what pages share (components, global state, API calls). Where a page file sits in the folder is the page's address, like in Next.js. One file, `src/pages/layout.json`, is not a page: it is the frame (top bar, footer) around every page.

## What you will learn

- How a file's place in `src/pages/` becomes its address (its **route**)
- How to share a top bar and a footer between pages with `src/pages/layout.json`
- How to share components, state and API calls with `src/components/`, `src/state/` and `src/api/`
- How to style pages with `src/styles.css` (and Tailwind), and serve files from `public/`
- How to use your own font
- How the dark and light themes work, and the toggle
- How to link pages: `href` and `nav.go`
- How `agui check`, `agui test`, `agui dev` and `agui build` work with pages

## The folder is the map of the site

```
my-app/
├── agui.json                    settings: registry, folders, output, allowHosts
├── registry/manifest.json       the components the pages may use
├── public/
│   └── logo.png                 served as it is, at /logo.png
├── content/
│   └── blog/first-post.md       Markdown files: the list /api/blog
└── src/
    ├── styles.css               your CSS, on every page
    ├── components/
    │   └── page-header.json     components every page may use
    ├── state/
    │   └── todos.json           global state, kept between pages
    ├── api/
    │   └── users.json           one file per server: GET and POST
    └── pages/
        ├── layout.json          the frame around every page (not a page)
        ├── index.json           /
        ├── todos.json           /todos
        ├── users.json           /users
        ├── about.json           /about
        └── docs/
            ├── index.json       /docs
            └── start.md         /docs/start (a page in Markdown)
```

| File | Route |
|---|---|
| `src/pages/index.json` | `/` |
| `src/pages/about.json` | `/about` |
| `src/pages/docs/index.json` | `/docs` |
| `src/pages/docs/start.json` | `/docs/start` |

The rules:

- **A new page is a new file.** Save `src/pages/pricing.json` and `/pricing` exists. `agui dev` picks it up at once.
- **A folder is a part of the address.** `src/pages/docs/start.json` is `/docs/start`.
- **`index.json` is the folder's own page.** `src/pages/index.json` is `/`, `src/pages/docs/index.json` is `/docs`.
- **Names are lower-case letters, digits and `-`**, because they are part of the address: `about-us.json` works, `About Us.json` is refused with the reason.

Each folder can be moved in `agui.json`: `"pages"`, `"components"`, `"state"`, `"api"`, `"styles"` and `"public"`. A project made before `src/` (with `pages/` at the top) works as it did.

## The layout: one top bar for every page

`src/pages/layout.json` defines a component named `Layout` under `components`. Its template is the frame: the top bar, then `{"kind": "slot"}` where the page goes, then the footer. This is the one `agui init` writes, shortened:

```json
{
  "specVersion": "1",
  "components": {
    "Layout": {
      "template": {
        "kind": "component", "name": "Box", "props": { "direction": "column" },
        "children": [
          { "kind": "component", "name": "Navbar",
            "props": { "brand": "My AGUI app", "class": "topbar", "sticky": true,
                       "links": [{ "label": "Home", "href": "/" }, { "label": "Todos", "href": "/todos" }, { "label": "About", "href": "/about" }] } },
          { "kind": "element", "tag": "main", "props": { "class": "mx-auto w-full max-w-3xl grow px-6 py-12" }, "children": [{ "kind": "slot" }] },
          { "kind": "element", "tag": "footer", "props": { "class": "mx-auto w-full max-w-3xl px-6 py-8", "style": "flex: none" },
            "children": [{ "kind": "text", "value": "© My AGUI app. Made with AGUI." }] }
        ]
      }
    }
  },
  "root": {
    "kind": "component", "name": "Layout",
    "children": [{ "kind": "component", "name": "Text", "props": { "text": "Each page shows here." } }]
  }
}
```

The `main` around the slot takes the free height (`grow`), so on a short page the footer stays at the bottom of the window. It also gives every page its width (`max-w-3xl`) and the space around it, so a page sets neither.

The class `topbar` is in `src/styles.css`. It makes the top bar as wide as the page, and on a phone, where the Navbar hides its links, it shows them on a line of their own.

The `components` and `state` of the layout are added to every page before it is checked and built, so a page uses `Layout` without defining it. A page wraps its content in it:

```json
{
  "specVersion": "1",
  "root": {
    "kind": "component", "name": "Layout",
    "children": [
      { "kind": "component", "name": "Heading", "props": { "text": "Pricing", "level": 1 } },
      { "kind": "component", "name": "Text", "props": { "text": "Pick the plan that fits you." } }
    ]
  }
}
```

- Change the top bar once, in the layout, and every page has it. Never copy it into pages.
- What a page defines itself wins: a page can have its own `components` and `state` next to the layout's.
- A page that does not use `Layout` is drawn without the frame (a full-screen sign-in page, for example).
- The `root` of `layout.json` is only a preview of the frame, so the file checks on its own. It is not a page.

**Which page is open.** Give `Layout` a prop, like `active`, and set it in each page: `{ "kind": "component", "name": "Layout", "props": { "active": "/pricing" }, ... }`. The template reads it with `{ "bind": "props.active" }`.

## Shared components: `src/components/`

A file in `src/components/` defines components under `components`, the same way a page does. Every component there can be used on every page, by name:

```json
{
  "components": {
    "PageHeader": {
      "props": { "title": { "type": "string" }, "subtitle": { "type": "string", "default": "" } },
      "template": {
        "kind": "component", "name": "Box", "props": { "direction": "column", "gap": "sm" },
        "children": [
          { "kind": "component", "name": "Heading", "props": { "text": { "bind": "props.title" }, "level": 1 } },
          { "kind": "component", "name": "Text", "props": { "text": { "bind": "props.subtitle" } } }
        ]
      }
    }
  }
}
```

```json
{ "kind": "component", "name": "PageHeader", "props": { "title": "Pricing", "subtitle": "Pick the plan that fits you." } }
```

Change `PageHeader` once and every page that uses it changes. A component only one page needs can stay in that page's own `components`. Components are made of the registry's components, so the compiler checks them like everything else.

## Global state: `src/state/`

Each page has its own `state`, and it starts again every time the page opens. A state in `src/state/` is **global**:

```json
{
  "state": {
    "todos": {
      "type": "array",
      "items": { "fields": { "title": "string", "done": "boolean" } },
      "initial": [{ "title": "Read src/pages/todos.json", "done": true }]
    }
  }
}
```

- Any page uses it without declaring it: `{ "bind": "state.todos" }`, or an action with `"target": "todos"`. In the starter, `/todos` adds to the list and `/` shows how many there are.
- Its value is kept while the person moves between pages (and when `agui dev` rebuilds after a save). A reload of the browser starts it again from `initial`.
- Put state here when several pages need it or it must survive moving between pages: a cart, a list being built, the signed-in user's name.

## API calls: `src/api/`

Put each server in its own file in `src/api/`: its `resources` (GET into state), its `mutations` (POST, PUT, PATCH or DELETE from a button) and the `state` they fill:

```json
{
  "state": {
    "users": { "type": "array", "items": { "fields": { "name": "string", "email": "string" } }, "initial": [] },
    "usersLoading": { "type": "boolean", "initial": false },
    "newName": { "type": "string", "initial": "" },
    "savedId": { "type": "number", "initial": 0 }
  },
  "resources": {
    "users": { "url": "https://jsonplaceholder.typicode.com/users", "into": "users", "loading": "usersLoading" }
  },
  "mutations": {
    "addUser": { "method": "POST", "url": "https://jsonplaceholder.typicode.com/users", "body": { "name": "newName" }, "into": "savedId", "path": "id",
                 "then": [{ "action": "list.append", "target": "users", "value": { "name": { "bind": "state.newName" }, "email": "(added just now)" } }] }
  }
}
```

A page that uses any state, resource or mutation of the file gets the **whole file**: the page only shows the state and runs the actions.

```json
{ "kind": "component", "name": "Table", "props": { "columns": [{ "key": "name", "label": "Name" }], "rows": { "bind": "state.users" } } }
{ "kind": "component", "name": "Button", "props": { "label": "Add" }, "on": { "press": [{ "action": "mutation.run", "mutation": "addUser" }] } }
```

A page that uses nothing of the file does not get it, so it sends no request. Another server must be in `allowHosts` in `agui.json`, with an `https://` address. A server of your own is called with a path on the same site, like `"url": "/api/users"`: see [Templates and a server of your own](tutorial-templates.md).

**A mistake in a shared file** is shown on the page that uses it, and names the file:

```
error[UI1014]: Unknown field 'inot' (in src/api/users.json)
  --> /resources/users/inot
  = did you mean "into"?
```

What a page (or the layout) defines itself wins over a shared file with the same name.

## Styles: `src/styles.css` and Tailwind

The components have their own look, and Box props set space, color and size. For anything more, write CSS in `src/styles.css` and use its classes on an element:

```json
{ "kind": "element", "tag": "div", "props": { "class": "panel" }, "children": [ { "kind": "text", "value": "A line above, space around" } ] }
```

- `src/styles.css` is loaded on every page, and `agui dev` reloads it on every save. Plain rules in it win over the components' CSS.
- Every class it defines may be used.
- **Every Tailwind class works**, with no npm and no Node: `bg-sky-500`, `hover:bg-sky-600`, `md:grid-cols-3`, `w-[320px]`, `text-white/80`, `dark:bg-zinc-900`. `agui dev` and `agui build` find the classes your pages and components use and write their CSS to `/tailwind.css`, loaded after the components' CSS. A project with one screen (`"document"` in `agui.json`, no pages) has it too.

  ```json
  { "kind": "element", "tag": "div", "props": { "class": "grid gap-4 p-6 md:grid-cols-3 rounded-xl bg-zinc-900" }, "children": [] }
  ```

- A word that is neither (`bg-sky-5000`, `panle`) is error UI2016 with the closest name (`panle` → `panel`).
- The components keep their own look: the classes solidUI already has (`flex`, `hidden`, `p-6`...) are left to it, and the rest are written after its CSS, so `p-10 md:p-16` works as in Tailwind. Your own rules in `src/styles.css` win over all of it.
- A class cannot load anything from another server: `bg-[url(https://...)]` is refused (UI2016), a file of the site is fine (`bg-[url(/hero.png)]`). For a picture from elsewhere use a Box's `backgroundImage` or an `Image`, and `allowHosts`.
- To turn it off: `"tailwind": false` in `agui.json`. Then only the classes of `src/styles.css` and the about 430 the registry lists are allowed.

## Fonts

A page uses the computer's own font (San Francisco on a Mac, Segoe UI on Windows, Roboto on Android), so it downloads no font file. To use your own, put the font in `public/fonts/` and name it in `src/styles.css`:

```css
@font-face {
  font-family: "Inter";
  src: url("/fonts/Inter.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}

:root {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: ui-monospace, Menlo, monospace; /* code and numbers */
}
```

Every component follows `--font-sans`. Use a plain `:root` rule as above. A font from a server works too: `@import url("https://fonts.example.com/inter.css");` at the top of the file.

## Theme

`"theme"` in `agui.json` sets the look of every page. The [Edit tool](tutorial-edit.md) has a button for each choice.

```json
{ "theme": { "preset": "ocean", "mode": "light", "brand": "sky", "gray": "slate", "corners": "round" } }
```

| Key | Values | Without it |
|---|---|---|
| `preset` | a solidUI theme: `ink`, `solidui`, `slate`, `ocean`, `sage`, `violet`, `rose`, `warm` | `ink` |
| `mode` | `dark` or `light`: how a page opens | `dark` |
| `brand` | a Tailwind colour (`red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`) or `#0ea5e9` | the preset's |
| `gray` | Tailwind's `slate`, `gray`, `zinc`, `neutral` or `stone`, for backgrounds, borders and text | the preset's |
| `corners` | `square` or `round` | the preset's |

Only a preset: `"theme": "ocean"`. The label on a brand button turns dark by itself on a bright colour. A theme that does not exist is an error in `agui check`, `agui test` and `agui build`. A colour written by hand on a page (`#rrggbb`, `bg-sky-500`) stays as it is; the theme names (`brand`, `surface`...) follow.

## Dark and light

Every page opens in the dark theme (or the light one, with `"mode": "light"` in the [theme](#theme)). The action `theme.toggle` switches it to the light theme and back, and the browser keeps the choice for the next visit (it is stored as `agui-theme` in `localStorage`). The starters put it on the top bar's sun/moon icon (`themeToggle`), in `src/pages/layout.json`:

```json
{
  "kind": "component",
  "name": "Navbar",
  "props": { "brand": "My Shop", "links": [{ "label": "Home", "href": "/" }], "themeToggle": true },
  "on": { "theme": [{ "action": "theme.toggle" }] }
}
```

The icon shows a sun in the dark theme and a moon in the light one. The Navbar's action button (`actionLabel`) stays free for the main action, like "Get started". Any button can run it too: `"on": { "press": [{ "action": "theme.toggle" }] }`.

To look right in both themes:

- Colour Boxes with the theme names (`surface`, `text`, `textMuted`, `border`, `brand`...): they change with the theme. A `#rrggbb` colour stays the same in both, so set the text `color` on the same Box.
- In `src/styles.css`, use the theme's variables, like `color: var(--agui-textMuted)` and `border: 1px solid var(--agui-border)`. A rule for one theme starts with `[data-theme="light"]` or `[data-theme="dark"]`.
- Tailwind's `dark:` classes (`dark:bg-zinc-900`) apply in the dark theme, and follow `theme.toggle`.

## Files as they are: `public/`

Everything in `public/` is served at its own address and copied into `dist/` by `agui build`: `public/logo.png` is `/logo.png`, so a page writes `{ "kind": "component", "name": "Image", "props": { "src": "/logo.png", "alt": "Logo" } }`. Put pictures, icons and `robots.txt` there.

**The site's icon** (in the browser's tab) is the first of these that is in `public/`: `icon.svg`, `icon.png`, `favicon.svg`, `favicon.png`, `favicon.ico`. With none of them it is AGUI's.

## Your own scripts

For visitor counts, a chat window or a few lines of your own, name the scripts in `agui.json`:

```json
{ "scripts": ["/chat.js", "https://plausible.io/js/script.js"] }
```

- Each one is a file of `public/` or an `https://` address. It is on every page, in this order. The page never waits for it, and it does not wait for the page: in `agui dev`, and for what comes from an API, the parts may not be there yet when it starts. Listen on `document` rather than on a part.
- A file that is not there, or an `http://` address, is an error, and nothing is built. A script from another server also needs that server in `allowHosts` when the list is there, as it is in a project made by `agui init`: `"allowHosts": [..., "plausible.io"]`.
- A script runs once for a visit, not again when the person moves to another page. The address changes with `history.pushState`, which most counters follow by themselves.
- When a service gives you a `<script>` tag with more in it (`data-website-id="..."`), make that tag in a file of `public/`: `const s = document.createElement("script"); s.src = "https://..."; s.dataset.websiteId = "..."; document.head.append(s);`
- A script can do anything on your pages, and AGUI does not check what is in it. Add only what you trust. It should not change the parts AGUI drew: they are drawn again when their data changes.

After a change of `scripts` or of the icon, reload the page in `agui dev`.

## The page for a wrong address

Add `src/pages/404.json`, a page like any other, with the `Layout` if you want the top bar and the footer. It shows at every address that is no page. In `agui dev` open `/404` to see it and to change it.

`agui build` writes it to `dist/404.html`, which Vercel, Netlify, GitHub Pages and `agui start` show with the status 404. It is not in `sitemap.xml`, and search engines are told to leave it out. Without this file AGUI's own short message is shown. A `404.html` in `public/` wins over both.

## A search box for your site

`agui build` writes `dist/search.json`, and `agui dev` answers it too: what every page says.

```json
{ "pages": [{ "url": "/about", "title": "About | App", "description": "...", "headings": ["About"], "text": "About This page is ..." }] }
```

Menus and footers are left out (Navbar, Sidebar, Breadcrumb, Footer, and the `nav` and `footer` tags), and so is what comes from an API (without `"build": true`) or is in a closed Modal. Every page is in the list, except the 404 page. A `search.json` in `public/` is used instead.

AGUI JSON cannot search in a text by itself, so the box is a small script. Save this as `public/search.js`, add `"scripts": ["/search.js"]` to `agui.json`, and put a link to `#search` in your Navbar (`{ "label": "Search", "href": "#search" }`):

```js
const box = document.createElement("dialog"), input = document.createElement("input"), list = document.createElement("ul");
input.type = "search"; input.placeholder = "Search"; input.setAttribute("aria-label", "Search");
box.append(input, list); document.body.append(box);
let pages;
async function find() {
  pages ??= (await (await fetch("/search.json")).json()).pages;
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length ? pages.filter((p) => words.every((w) => (p.title + " " + p.text).toLowerCase().includes(w))) : [];
  list.replaceChildren(...hits.slice(0, 8).map((p) => {
    const li = document.createElement("li"), a = document.createElement("a");
    a.href = p.url; a.textContent = p.title; li.append(a); return li;
  }));
}
input.addEventListener("input", find);
list.addEventListener("click", () => box.close());
// any link to "#search" opens it
document.addEventListener("click", (e) => {
  if (e.target.closest?.('a[href="#search"]')) { e.preventDefault(); box.showModal(); }
}, true);
```

Its look is yours, in `src/styles.css`. To start with:

```css
dialog { margin: 12vh auto auto; width: min(32rem, 90vw); padding: 1rem; border: 1px solid var(--agui-border); border-radius: 4px; }
dialog::backdrop { background: rgb(0 0 0 / 0.5); }
dialog input { width: 100%; padding: 0.5rem; }
dialog li a { display: block; padding: 0.5rem; }
```

## Title, description and picture of a page

Each page says what it is in `meta`:

```json
{
  "specVersion": "1",
  "meta": {
    "title": "Pricing | My shop",
    "description": "Three plans, no hidden costs.",
    "image": "/share.png"
  },
  "root": { "kind": "component", "name": "Layout", "children": [] }
}
```

- `title` is the name in the browser's tab and in search results. It changes when the person moves to another page.
- `description` is the text under the title in search results.
- `image` is the picture people see when they share the link. It is a file in `public/`, or an `https://` address.

What a page leaves out comes from the `meta` of `src/pages/layout.json`, so a picture for the whole site is written once, there.

`agui build` writes all three in the page's HTML file, where search engines and chat apps read them. A shared link needs the whole address of the picture, so say in `agui.json` where the site is:

```json
{ "url": "https://shop.example.com" }
```

A picture that is not in `public/`, or a title that is not a plain text, is error UI4011. A key that looks misspelled (`titel`) is a warning. Your own keys in `meta` are free.

A project with one document and no `src/pages/` works the same way: `meta` in that document, pictures in `public/`.

## Links between pages

A link to a page is its route, written as an address that starts with `/`:

| Where | How |
|---|---|
| Navbar, Footer, Breadcrumb links | `{ "label": "Pricing", "href": "/pricing" }` |
| Props that end in `Href` (Hero `primaryHref`, CallToAction `buttonHref`, PricingPlan `ctaHref`, Navbar `actionHref`) | `"primaryHref": "/pricing"` |
| A Button, or anything with an event | `"on": { "press": [{ "action": "nav.go", "to": "/pricing" }] }` |
| A part of a page | `"/about#team"` |

The page changes **without a reload**: the address bar follows and the browser's back and forward buttons work. Links to other sites (`https://...`), `mailto:`, `tel:` and `#anchors` work as usual.

**A link to a page that does not exist is an error.** Every link that starts with `/` and has no file extension must name a page (in pages and in shared files):

```
error[UI4010]: Link to '/pricng', but there is no page for it in src/pages/ (add src/pages/pricng.json, or link to a page that exists)
  --> /root/children/0/props/links/1/href
  = did you mean "/pricing"?
  = allowed: ["/","/about","/pricing"]
```

An AI agent reads the same message and fixes the link, or adds the page.

## The commands

```sh
agui check src/pages/pricing.json   # one page, with the layout, the shared files and the CSS classes added, its links checked
agui test                           # the layout and every page: no errors, no warnings, it runs, every link reaches a page
agui dev                            # http://localhost:4400 shows every page at its address; saving any file in src/ rebuilds
agui build                          # dist/: an index.html per page, ready for any static host
```

`agui test` prints one line per file:

```
ok   src/pages/layout.json compiles against solidui@0.7.0: no errors, no warnings
ok   src/pages/index.json (/) compiles against solidui@0.7.0: no errors, no warnings
ok   src/pages/index.json (/) runs: the runtime built the first screen
ok   src/pages/about.json (/about) compiles against solidui@0.7.0: no errors, no warnings
ok   src/pages/about.json (/about) runs: the runtime built the first screen
ok   src/pages/todos.json (/todos) compiles against solidui@0.7.0: no errors, no warnings
ok   src/pages/todos.json (/todos) runs: the runtime built the first screen
ok   src/pages/users.json (/users) compiles against solidui@0.7.0: no errors, no warnings
ok   src/pages/users.json (/users) runs: the runtime built the first screen

9 passed, 0 failed
```

`agui build` writes an HTML file for every route, so `/about` works on any static host (Vercel, Netlify, GitHub Pages, `npx serve`) without rewrite rules:

```
dist/
├── index.html               /
├── about/index.html         /about
├── docs/start/index.html    /docs/start
├── 404.html                 an address that is no page (src/pages/404.json)
├── search.json              what every page says, for a search box
├── sitemap.xml, robots.txt  for search engines, when agui.json has "url"
├── routes.json              {"routes": {"/": "pages/index.artifact.json", ...}, "sharedState": ["todos"]}
├── styles.css               src/styles.css
├── logo.png                 everything in public/
├── pages/                   the checked pages (artifacts)
└── agui/                    the runtime and the components
```

The page reads `routes.json`, finds the page for the address and shows it. Each page is compiled on its own, so a broken page does not stop the others in `agui dev` (it keeps its last good version on screen), but `agui build` writes nothing until every page is clean.

## A static site from your data

`agui build` makes a static site: an HTML file for every page, which any host can serve. With two settings the data is in those files too, so a blog, a shop's catalogue or the docs of a product need no server at all.

**One page for each item of a list.** Put the list in `data/posts.json`:

```json
[{ "id": 1, "slug": "first-post", "title": "First post", "summary": "How it began", "body": "Long ago..." }]
```

and make one page for all of them, with a field's name in square brackets as its file name, `src/pages/blog/[slug].json`:

```json
{
  "specVersion": "1",
  "meta": {
    "title": "{title} | Blog",
    "description": "{summary}",
    "pages": { "from": "/api/posts", "into": "post" }
  },
  "state": {
    "post": { "type": "object", "fields": { "title": "string", "body": "string" }, "initial": {} }
  },
  "root": {
    "kind": "component", "name": "Layout",
    "children": [
      { "kind": "component", "name": "Heading", "props": { "text": { "bind": "state.post.title" }, "level": 1 } },
      { "kind": "component", "name": "Text", "props": { "text": { "bind": "state.post.body" } } }
    ]
  }
}
```

This gives `/blog/first-post`, and one more page for every item you add.

- `from` is the list: `/api/posts` is `data/posts.json`, and a query works (`/api/posts?status=live`, see [the data API](tutorial-templates.md)). It can also be an `https://` address (in `allowHosts`, if `agui.json` has that list) or one of your `proxy`, with `path` when the list is inside the answer (`"path": "items"`).
- `into` is the state that gets the item: an object with the fields the page shows. **Only these fields get into the site.** A field that an item does not have, or that is `null`, keeps the value you wrote in `initial`.
- `{title}` in `title`, `description` and `image` is a field of the item.
- The field in the file's name is the address: lower-case letters, digits and `-`, at most 200. Two items with the same one are an error.

**Data in the page.** A resource with `"build": true` is fetched once, by `agui build`, and its answer is written in the page. The list of all posts:

```json
"resources": { "posts": { "url": "/api/posts?sort=-id", "into": "posts", "build": true } }
```

The page shows it at once, with no loading, and search engines, `search.json` and readers without JavaScript get it. The browser asks nothing when the page opens. `resource.refetch` still fetches it again. A page that changes this data itself (a form with a mutation) needs it in the mutation's `then`: an answer that was built in is not fetched again by itself.

- The data is as old as the build: run `agui build` again when it changes. For what must be new at each visit (a stock, a price) leave `build` out.
- What is in a page is public. Do not build in an answer that is not for everybody. The resource's address stays in the page too, so never write a key in it (`?key=...`). The address in `from` does not get into the site.
- When a server does not answer, or the state cannot take the answer, the build stops and writes nothing. It waits 30 seconds and takes at most 20 MB.
- `agui check` and `agui test` ask the server of a `[slug].json` list too, to know which pages there are. They do not fetch `"build": true` resources.
- Every item needs each field its state declares; write `""` where there is nothing. (The page of one item, `[slug].json`, may lack some.)
- `agui dev` fetches these resources live, and makes the pages of a list again when a file in `data/` changes. A list from an `https://` address is asked once: start `agui dev` again to get a new one.
- `agui dev` writes its own, live pages into `dist/` too: run `agui build` last, before you upload the folder.
- A page whose item or file is gone is taken out of `dist/` by the next build.

## Markdown pages

Write a blog or docs in Markdown: one `.md` file for each page, in a folder of `content/`.

`content/blog/first-post.md`:

```markdown
---
title: My first post
description: How this blog began
date: 2027-01-01
tags: [news, agui]
---
## Why I started

Some **bold** words, a [link](/about) and a list:

- one
- two
```

The lines between the two `---` at the top are the front matter: one `key: value` on each line. A value is a text (in quotes when it has ` #` in it), a number, `true` or `false`, or a list: `[a, b]`, `[]`, or lines of `- a` under the key. A date like `2027-01-01` stays a text, so it sorts as a date. It is not all of YAML: there are no nested values, and `null`, `~` and `True` are texts. `body` and `id` are made by AGUI, so they are no keys of yours.

A folder of `content/` is a list of the data API, read only: `content/blog/` is `/api/blog`. Each file is one item, with the fields of its front matter, `slug` (the file's name, or `slug:` in the front matter), `id` (the slug) and `body` (the Markdown). So the pages are made as in [A static site from your data](#a-static-site-from-your-data), with `{"kind": "slot"}` where the Markdown goes. `src/pages/blog/[slug].json`:

```json
{
  "specVersion": "1",
  "meta": {
    "title": "{title} | Blog",
    "description": "{description}",
    "pages": { "from": "/api/blog", "into": "post" }
  },
  "state": {
    "post": { "type": "object", "fields": { "title": "string", "date": "string" }, "initial": {} }
  },
  "root": {
    "kind": "component", "name": "Layout",
    "children": [
      { "kind": "component", "name": "Heading", "props": { "text": { "bind": "state.post.title" }, "level": 1 } },
      { "kind": "component", "name": "Text", "props": { "text": { "bind": "state.post.date" } } },
      { "kind": "slot" }
    ]
  }
}
```

The list of all posts, newest first, built into the page `src/pages/blog/index.json`:

```json
{
  "specVersion": "1",
  "meta": { "title": "Blog" },
  "state": {
    "posts": { "type": "array", "items": { "fields": { "slug": "string", "title": "string", "date": "string" } }, "initial": [] }
  },
  "resources": { "posts": { "url": "/api/blog?sort=-date", "into": "posts", "build": true } },
  "root": {
    "kind": "component", "name": "Layout",
    "children": [
      { "kind": "component", "name": "Heading", "props": { "text": "Blog", "level": 1 } },
      { "kind": "each", "of": { "bind": "state.posts" }, "as": "p", "children": [
        { "kind": "element", "tag": "a", "props": { "href": { "fn": "concat", "args": ["/blog/", { "bind": "p.slug" }] } },
          "children": [{ "kind": "text", "value": { "bind": "p.title" } }] }
      ] }
    ]
  }
}
```

Every post needs each field the list declares (`date` here), as in [A static site from your data](#a-static-site-from-your-data).

- Headings, paragraphs, **bold**, *italic*, ~~struck~~, `code`, lists, task lists, links, pictures, tables (with the alignment of their columns), quotes, code blocks and lines are AGUI elements, in the theme's colours, in light and dark. A heading with words gets an `id` for a link to it (`## Why I started` is `#why-i-started`; a second `## Why I started` is `#why-i-started-1`).
- HTML in the Markdown is shown as text, never run. A link goes to `https:`, `mailto:`, `tel:`, `#a-heading` or a place of the site that starts with `/`, and a picture to `https:` or `/`; when `agui.json` has `allowHosts`, the server must be in it. Another link (`other-post`, `http:`) shows only its words. Put pictures in `public/` and write `/pic.png`.
- A file is `name.md` in lower-case letters, digits and `-`, because its name is the page's address; it is at most 2 MB. Files whose name starts with `.`, other files and folders inside are left out. A folder of `content/` is named with letters, digits, `-` and `_`.
- Quotes and lists inside each other deeper than 24 levels are shown one level up.
- `agui dev` and `agui start` answer `/api/blog` with every field of the front matter. A site built for a static host has only the fields a page declares, and the Markdown of each page.
- A link to a page of the site that does not exist stops the build, as in a page.
- `agui dev` makes the pages again when a `.md` file is saved. In the screen editor the Markdown part says to change its `.md` file.
- The folder is `agui.json` `"content"`, else `content`. A name is used once: `data/blog.json` and `content/blog/` together are an error.
- Not yet: code is not coloured, and footnotes and HTML are plain text.

### A Markdown file as a page

A `.md` file in `src/pages/` is a page of its own, with no JSON: `src/pages/about.md` is `/about`, `src/pages/docs/start.md` is `/docs/start`, and `src/pages/index.md` is `/`.

```markdown
---
title: About | My site
description: Who we are
---
# About us

We make things.
```

- The words are in the component `Layout` of `src/pages/layout.json`, when it has one, so the page has the site's top bar and footer. `layout: Other` puts them in another component, `layout: none` in none.
- `title`, `description` and `image` of the front matter are the page's own; other keys are not used. Without `title`, the first `# heading` is the title.
- The rules of [Markdown pages](#markdown-pages) hold: HTML is text, a link to a missing page stops the build.
- `about.md` and `about.json` together are an error: one address, one file.
- The page has no state and no buttons of its own. For those, write the page in JSON.

## The page is there before its script

`agui build` runs the first screen of every page once, with the page's own components, and puts it in the page's HTML file. The browser shows it as soon as the HTML and the CSS are there. Then the script draws the live page out of sight and puts it in the same place in one step: nothing moves, and there is no empty moment.

What a visitor does before the script is ready is kept: text that was typed, a ticked box, the focus and the scroll place stay, and a click on a button is done as soon as the page is live. Links work at once.

A few things only the visitor's browser knows, so they can change when the script is ready:

- What comes from an API, unless the resource has `"build": true`. The page shows its loading state until the answer is there.
- Dates and long numbers of the components that write them (DatePicker, AIContext, VirtualizedTable): the build writes them the American way, and the browser the visitor's way.
- A Modal, Drawer or Toast that is open when the page starts: it comes with the script.

When a page cannot be drawn this way, its HTML has only its words, and the components come with the script. `AGUI_DEBUG=1 agui build` says which page and why. `agui dev` shows a page when its script is ready, as before.

## Search engines and readers without JavaScript

The HTML of every page has what its first screen says: headings, texts, links, pictures and tables. Search engines, AI crawlers and people with JavaScript off read that. When something on the screen is closed (an Accordion, the menu of a small screen), its words are not in the look, so the build adds all the words of the page once more in a `<noscript>`, for readers with no script.

What comes from an API is in it only when the resource has [`"build": true`](#a-static-site-from-your-data). A closed Modal or Drawer is left out too.

With `"url"` in `agui.json` the build also writes `sitemap.xml` with every page and a `robots.txt` that names it. An address that is no page gets `404.html`, and `agui start` answers 404. Your own `sitemap.xml` or `robots.txt` in `public/` is used instead.

To see what a search engine gets, open `dist/about/index.html` in an editor, or run `curl http://localhost:4400/about` while `agui start` runs.

## With an AI agent

The notes `agui init` writes (`AGENTS.md`) and the AGUI skill tell the agent these rules, so you can ask in plain words:

- *"Add a pricing page with three plans and link it from the top bar."* The agent writes `src/pages/pricing.json`, adds `{ "label": "Pricing", "href": "/pricing" }` to the Navbar in `src/pages/layout.json`, and runs `agui check`.
- *"Put a Contact link in the footer of every page."* It changes only `src/pages/layout.json`.
- *"Show the products from our API on a shop page, with a cart that stays when I move between pages."* It writes `src/api/products.json`, the cart in `src/state/cart.json`, and `src/pages/shop.json`, and adds the server to `allowHosts`.

The MCP tool `agui_check` does the same checks: give it `file: "src/pages/pricing.json"`. With `agui_dsl` an agent makes a new page, and with `agui_read` and `agui_edit` it changes one, with far fewer tokens: see [Make and change pages in TextDSL](ai-agents.md#make-and-change-pages-in-textdsl).

## A project with one document

A project from before pages (an `agui.json` with `"document": "ui.json"` and no pages folder) works as it did: one screen, one artifact. To make it a site, move `ui.json` to `src/pages/index.json` and remove `document` from `agui.json`.

## Not yet

- Pages with a part of the address that changes (`/tours/[id]`) are not supported: make one page per address.
- Global state lives in the open browser tab: a reload starts it again from `initial`.

Next: [Run AGUI in your own app](tutorial-embed.md), or every option in the [CLI reference](reference-cli.md).
