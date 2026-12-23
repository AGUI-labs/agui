---
title: Pages, routes and the layout
description: A site with many pages. Every file in pages/ is a page at its own address, pages/layout.json is the frame around them, and links move between pages without a reload.
group: Tutorials
order: 10.5
---

# Pages, routes and the layout

A project made with `agui init` is a **site**: a `pages/` folder where every file is one page. Where a file sits in the folder is the page's address, like in Next.js. One file, `pages/layout.json`, is not a page: it is the frame (top bar, footer) around every page.

## What you will learn

- How a file's place in `pages/` becomes its address (its **route**)
- How to share a top bar and a footer between pages with `pages/layout.json`
- How to link pages: `href` and `nav.go`
- How `agui check`, `agui test`, `agui dev` and `agui build` work with pages

## The folder is the map of the site

```
my-app/
├── agui.json                 settings (registry, output folder)
├── registry/manifest.json    the components the pages may use
└── pages/
    ├── layout.json           the frame around every page (not a page)
    ├── index.json            /
    ├── about.json            /about
    ├── pricing.json          /pricing
    └── docs/
        ├── index.json        /docs
        └── start.json        /docs/start
```

| File | Route |
|---|---|
| `pages/index.json` | `/` |
| `pages/about.json` | `/about` |
| `pages/docs/index.json` | `/docs` |
| `pages/docs/start.json` | `/docs/start` |

The rules:

- **A new page is a new file.** Save `pages/pricing.json` and `/pricing` exists. `agui dev` picks it up at once.
- **A folder is a part of the address.** `pages/docs/start.json` is `/docs/start`.
- **`index.json` is the folder's own page.** `pages/index.json` is `/`, `pages/docs/index.json` is `/docs`.
- **Names are lower-case letters, digits and `-`**, because they are part of the address: `about-us.json` works, `About Us.json` is refused with the reason.

## The layout: one top bar for every page

`pages/layout.json` defines a component named `Layout` under `components`. Its template is the frame: the top bar, then `{"kind": "slot"}` where the page goes, then the footer. This is the one `agui init` writes:

```json
{
  "specVersion": "1",
  "meta": { "registry": "registry/manifest.json" },
  "components": {
    "Layout": {
      "template": {
        "kind": "component", "name": "Column", "props": { "gap": "lg" },
        "children": [
          { "kind": "component", "name": "Navbar",
            "props": { "brand": "My AGUI app", "links": [{ "label": "Home", "href": "/" }, { "label": "About", "href": "/about" }] } },
          { "kind": "slot" },
          { "kind": "component", "name": "Box", "props": { "padding": "xl", "textAlign": "center" },
            "children": [{ "kind": "component", "name": "Text", "props": { "text": "Made with AGUI." } }] }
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

**State the top bar needs** (a menu open or closed) goes in the layout's `state`. Each page also has its own `state`; it starts again when you open the page.

## Links between pages

A link to a page is its route, written as an address that starts with `/`:

| Where | How |
|---|---|
| Navbar, Footer, Breadcrumb links | `{ "label": "Pricing", "href": "/pricing" }` |
| Props that end in `Href` (Hero `primaryHref`, CallToAction `buttonHref`, PricingPlan `ctaHref`, Navbar `actionHref`) | `"primaryHref": "/pricing"` |
| A Button, or anything with an event | `"on": { "press": [{ "action": "nav.go", "to": "/pricing" }] }` |
| A part of a page | `"/about#team"` |

The page changes **without a reload**: the address bar follows and the browser's back and forward buttons work. Links to other sites (`https://...`), `mailto:` and `#anchors` work as usual.

**A link to a page that does not exist is an error.** Every link that starts with `/` and has no file extension must name a page:

```
error[UI4010]: Link to '/pricng', but there is no page for it in pages/ (add pages/pricng.json, or link to a page that exists)
  --> /root/children/0/props/links/1/href
  = did you mean "/pricing"?
  = allowed: ["/","/about","/pricing"]
```

An AI agent reads the same message and fixes the link, or adds the page.

## The commands

```sh
agui check pages/pricing.json   # one page, with the layout added and its links checked against the pages
agui test                        # the layout and every page: no errors, no warnings, it runs, every link reaches a page
agui dev                         # http://localhost:4400 shows every page at its address; saving any file rebuilds
agui build                       # dist/: an index.html per page, ready for any static host
```

`agui test` prints one line per file:

```
ok   pages/layout.json compiles against solidui@0.7.0: no errors, no warnings
ok   pages/index.json (/) compiles against solidui@0.7.0: no errors, no warnings
ok   pages/index.json (/) runs: the runtime built the first screen
ok   pages/about.json (/about) compiles against solidui@0.7.0: no errors, no warnings
ok   pages/about.json (/about) runs: the runtime built the first screen

5 passed, 0 failed
```

`agui build` writes the same small page at every route, so `/about` works on any static host (Vercel, Netlify, GitHub Pages, `npx serve`) without rewrite rules:

```
dist/
├── index.html               /
├── about/index.html         /about
├── docs/start/index.html    /docs/start
├── routes.json              {"/": "pages/index.artifact.json", "/about": "pages/about.artifact.json", ...}
├── pages/                   the checked pages (artifacts)
└── agui/                    the runtime and the components
```

The page reads `routes.json`, finds the page for the address and shows it. Each page is compiled on its own, so a broken page does not stop the others in `agui dev` (it keeps its last good version on screen), but `agui build` writes nothing until every page is clean.

## With an AI agent

The notes `agui init` writes (`AGENTS.md`) and the AGUI skill tell the agent these rules, so you can ask in plain words:

- *"Add a pricing page with three plans and link it from the top bar."* The agent writes `pages/pricing.json`, adds `{ "label": "Pricing", "href": "/pricing" }` to the Navbar in `pages/layout.json`, and runs `agui check`.
- *"Put a Contact link in the footer of every page."* It changes only `pages/layout.json`.
- *"Add a docs section with a getting-started page."* It writes `pages/docs/index.json` and `pages/docs/start.json`.

The MCP tool `agui_check` does the same checks: give it `file: "pages/pricing.json"`.

## A project with one document

A project from before `pages/` (an `agui.json` with `"document": "ui.json"` and no `pages/` folder) works as it did: one screen, one artifact. To make it a site, move `ui.json` to `pages/index.json` and remove `document` from `agui.json`.

## Not yet

- Pages with a part of the address that changes (`/tours/[id]`) are not supported: make one page per address.
- State is not shared between pages; each page starts its own `state` when it opens.

Next: [Run AGUI in your own app](tutorial-embed.md), or every option in the [CLI reference](reference-cli.md).
