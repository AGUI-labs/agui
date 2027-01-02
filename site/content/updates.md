---
title: What is new
description: What is new in every version of AGUI, the newest first.
group: Updates
order: 30
---

# What is new

To get the newest version run `agui update`; `agui update --check` only says if there is one. The files to download are on [GitHub Releases](https://github.com/Frame-Square/agui/releases).

> **Limits:** AGUI is pre-alpha. Before 1.0 anything can change from one version to the next.

## v0.3.5 pre-alpha

**2 January 2027.** Static sites from your data and from Markdown files.

Run `agui update`. Your files need no change; only a page named `src/pages/404.json` now also shows at every wrong address.

- Static sites from your data: one page for each item of a list (`src/pages/blog/[slug].json`), and `"build": true` on a resource writes its answer in the page when the site is built. See [Pages](tutorial-pages.md#a-static-site-from-your-data).
- A Markdown file in `src/pages/` is a page: `src/pages/about.md` is `/about`, in the site's layout. See [Pages](tutorial-pages.md#a-markdown-file-as-a-page).
- Markdown pages: write `content/blog/first-post.md` with a front matter, and `src/pages/blog/[slug].json` makes a page for each file. HTML in the Markdown is shown as text. See [Pages](tutorial-pages.md#markdown-pages).
- A page that was deleted is taken out of `dist/` by the next `agui build`.
- Your own icon: put `icon.svg`, `icon.png` or `favicon.ico` in `public/`, and the browser's tab shows it.
- Your own scripts on every page, for visitor counts or a chat window: `"scripts": ["/chat.js"]` in `agui.json`. See [Pages](tutorial-pages.md#your-own-scripts).
- Your own page for a wrong address: `src/pages/404.json`. **If you have a page with this name already**, it now shows at every wrong address, and `/404` itself is answered with the status 404.
- `agui build` writes `search.json`, what every page says, for [a search box](tutorial-pages.md#a-search-box-for-your-site).
- A Markdown page with `layout: Name` that is no component now says so about its front matter, with the names of your components. In the screen editor, a part of a Markdown page says where to change it, instead of "Reading the selected part…".
- A link to the page that is open already (the same address) no longer draws the page again: it only goes to the top, and what was typed or opened on the page stays. A link with another `?query` still draws the page again.
- A built page's CSS animations keep running when the page comes to life, instead of starting again.
- The screen editor: the fields of a part you just added stay where they are. Before, they moved down a moment later, so a quick click on a field could close its section instead.

## v0.3.4 pre-alpha

**1 January 2027.** `agui build` is fast for a site with many pages.

Run `agui update`. Your files need no change.

- `agui build` is fast for a site with many pages: 400 pages take 0.6 seconds instead of 9. It reads the project's files once, not again for every page. `agui dev`, `agui test` and the screen editor check the pages in the same way. The built files are the same, byte for byte.

## v0.3.3 pre-alpha

**1 January 2027.** Pages show at once, before their script has run, and Select, DatePicker, TimePicker and Kanban work as they should.

Run `agui update`, then `agui build` again. Your files need no change.

- `agui build` puts every page in its HTML as it looks, drawn by the page's own components. The browser shows it as soon as the HTML and the CSS are there, and the script takes over without a jump or an empty moment. What a visitor types or presses before that is kept. See [Pages](tutorial-pages.md#the-page-is-there-before-its-script).
- Select and DatePicker work with the keyboard alone: arrows, Home, End, Enter, Space and Escape; letters in a Select; Page Up and Page Down for the month in a DatePicker.
- TimePicker works with the keyboard alone too: the arrows move in and between the columns, Enter picks, Escape closes, Delete clears.
- A component that is joined to no state keeps what a visitor does with it: a DatePicker shows the chosen date, a Modal closes, a file leaves the FileUpload list. Before, such a component went back to how it was. Join it to a state when the page has to know the value.
- A Kanban card can go back into an empty column, and a fast drop no longer stops the board.
- A click on the label of a Switch turns it.
- A built page file that was cut off (a broken upload) no longer empties the page: the page before it stays.

## v0.3.2 pre-alpha

**31 December 2026.** Installing takes seconds and needs no Rust, and big pages open faster.

Run `agui update`. Your files need no change.

- A page reads its built file once. Before, the browser read it two or three times. (A site with shared state still reads it twice.) A screen of 10,000 parts is built in 70 ms instead of 83 ms; a small page is as fast as before. See [Benchmarks](#/benchmarks).
- The install line downloads the ready `agui` in a few seconds and needs no Rust. Before, it built `agui` on your computer, which took minutes.
- `agui update` shows one line with the percentage. It no longer builds the code again with cargo when you have the newest version already, and what cargo prints is shown only when a build fails.
- `early.js` works when you paste it into a page, as [Embed AGUI](tutorial-embed.md) says. Before, a comment in it ended the script early, and clicks made before the page was ready were lost.

## v0.3.1 pre-alpha

**31 December 2026.** AI agents can write a new page in TextDSL, with about 72% less output than JSON, and the developer tools show you the source of a page.

Run `agui update`. Your files need no change. A project made with an older version does not get the new skill file `DSL.md`; there `agui_language` explains TextDSL to your agent.

### TextDSL for new pages

- AI agents can write a new page in [TextDSL](reference-text.md) too, with the new MCP tool `agui_dsl`. AGUI makes the JSON file from it and checks it first. Your files stay JSON.
- `agui dsl` does the same for agents that have a shell and no MCP tools, and shows a JSON page as TextDSL.
- `agui init` puts a skill for it, `DSL.md`, next to the AGUI skill.
- For a new page TextDSL cost 23% less and took 33% less time than JSON in our tests. The pages were right about as often in both forms. One of the two models was measured only in part. See [Benchmarks](#/benchmarks).
- A new page with a name the site cannot be built with is refused before it is written.

### Developer tools

- A new tool, **Page source**: the file of the open page, as JSON or as TextDSL, the short form AI agents use. See [Page source](tutorial-devtools.md#page-source).

## v0.3.0 pre-alpha

**31 December 2026.** Pages are smaller and show sooner, and AI agents use far fewer tokens.

Run `agui update`, then `agui build` in your project to get the smaller pages. Your files need no change.

### Smaller, faster pages

- The first download is smaller. The start page of the `basic` template loads 267 KB (gzip) in 35 files, and 30 KB of animation code a moment later. Before, it was 416 KB in 52 files, all at once.
- A small page shows in about half the time: 57 ms, before 110 ms. This was measured on one laptop with the files on the same computer, so yours will differ.
- The animation code (about 30 KB) loads about a second after the page, or as soon as you move the mouse, touch the page or press a key. Until it is there, a dialog or menu opens without its animation.
- The runtime comes in two sizes, and the page picks the right one: 116 KB, or 160 KB for a page that uses the function `matches`.

### AI agents

- Two new MCP tools: `agui_read` shows a page in TextDSL, a short text form, and `agui_edit` changes only the part you ask for. Your files stay JSON. A change that adds a mistake is not written. See [Make and change pages in TextDSL](ai-agents.md#make-and-change-pages-in-textdsl).
- With these tools a small change took about 110 output tokens and 1 second, against about 1,560 tokens and 5 seconds for writing the whole page again. In a project made with an older version your agent asks before it uses them. All 20 test changes on two small Gemini models were right the first time.
- `agui_components` gives a shorter list. In our tests the whole prompt became 47% shorter. One of the two models made a few more mistakes on its first try with new screens (17 of 24 right, before 20); after the compiler's hints all 24 were valid.

### Known problems

- Select and DatePicker cannot be used fully with the keyboard, and a Kanban card cannot be dragged back into an empty column. v0.2.2 has these problems too.
- In the `basic` and `tailwind` templates, a user you add on the Users page disappears again: the public demo API does not keep it. The `server` template has an API of its own that does.
- In the screen editor, a double-click on a button of a Hero changes the title. Change the button's text in the sidebar.

## v0.2.2 pre-alpha

**30 December 2026.** Search engines can read the sites you build, and the safety checks close several gaps. Please update: v0.2.1 has a link that could run a script.

### Safety

- A `javascript:` address is an error in every prop and list item, and a source in AISources with such an address is no link. An element's address that comes from state can no longer run a script either.
- `allowHosts`, `--allow-host` and `--deny-external` now check every link and picture: `primaryHref`, `image`, the links of a Navbar or Footer, and addresses kept in state. `//other-site.com` is refused. The error says how to fix it. See [Safety](safety.md).
- **If your `allowHosts` is not empty**, add the sites your pages link to. In a project made with the `basic` template of an older version these are `github.com` and `agui-site.vercel.app`.
- `agui build` and `agui test` in a project follow `--allow-host` and `--deny-external`; before, they ignored them. `agui dev` follows a change of `allowHosts` without a restart.

### Sites that search engines can read

- Every page has its own title, description and picture for a shared link: `meta` in the page's file, written in the HTML by `agui build`. See [Pages](tutorial-pages.md).
- Search engines and readers without JavaScript get the page's words: `agui build` writes the headings, texts, links and pictures of every page in its HTML.
- `agui build` writes a `404.html`, and with `"url"` in `agui.json` a `sitemap.xml` and a `robots.txt`. `agui start` answers 404 for an address that is no page.
- The skill for coding agents has a guide for public sites, `SEO.md`: titles, headings, real links, text that is in the HTML, and a list to check at the end. `agui init` puts it in every new project.

### Templates

- The five templates of `agui init` have a new, calmer look: one width for the top bar, the page and the footer, less text, and links that can be reached on a phone. The users page also shows when it loads, when it is empty and when it fails. See [Templates](tutorial-templates.md).

### AI agents

- `agui init` puts the AGUI skill in `.agents/skills/agui/`, one copy for every agent: Codex, Cursor and Gemini CLI find it there by themselves, and a short file in `.claude/skills/agui/` leads Claude Code to it. Codex also gets the AGUI MCP server, in `.codex/config.toml`. Projects you already have keep working as they are.
- `agui init` in a folder that has files already, like your own `AGENTS.md`, keeps them and names them.

### Components

- `CodeBlock` is new: code in colours with a file name, its language and a Copy button. It knows JSON, shell, JavaScript, TypeScript, TSX, HTML and CSS. See [CodeBlock](#/components/solidui/codeblock).
- Pale colours in code are stronger in every theme, so code is easier to read.

### Edit on the screen

- A part you drag goes with the mouse, the parts around the line make room, and everything glides to its new place. Adding, copying, moving, deleting and Undo are smooth too. With "reduce motion" set on your computer nothing glides.
- A part you drag in an open Modal stays in it; it could land on the page behind.
- Code and texts with line breaks have a field of several lines. Before, an edit joined the lines.
- The Ask AI tab is gone. Use your own AI agent on the project: see [AI agents](ai-agents.md).

### Update

- `agui update` now also notices when the files of a version were replaced without a new number. An agui 0.2.2 from before this change does not know it yet: run the [install line](getting-started.md#step-1-install) once, or download the file again.

### Pages

- A picture from `public/` (`/photo.jpg`) shows in a Hero, a Testimonial and a Carousel, and a phone number can be a link: `tel:+441130000000`.
- A link to a part of a page (`/#pricing`, `/about#team`) scrolls there, also when the address is opened directly.

## v0.2.1 pre-alpha

**28 December 2026.** The editor is easier to read and use, and a theme can take the place of an app's own colours.

### An easier sidebar

- The four tabs have names: Design, Add, Theme and Ask AI. The buttons say what they do: Up, Down, Copy, Delete, Add.
- Options have plain names (Main button, Boldness, Space inside), the title comes first, and a line at the bottom says what each option does.
- Text shows only the options that change something in the part you selected.
- The colours of a Box are chosen by name.
- The dark/light button of a Navbar works as soon as it is switched on.

### Themes

- When an app's own CSS covers the theme, the Theme tab says so. **Use the theme's colours** takes out only those lines, and Undo puts them back. See [Edit on the screen](tutorial-edit.md).
- A theme picked in the editor keeps what you changed by hand in `agui.json`.

### Fixes

- `agui start --edit`: the editor's own page shows new CSS at once.
- The outline of a selected part follows a picture that loads late.
- AGUI is now at `Frame-Square/agui` on GitHub. `agui update` finds the ready files there, also from the old address.

## v0.2.0 pre-alpha

**28 December 2026.** The first version with ready files to download, for macOS, Linux and Windows. It has everything built since v0.1.0. In short: AGUI went from checking single screens to building whole apps, and those apps can now be edited on the screen.

### Install and update

- `agui update` gets the newest version. It downloads the ready file, checks it and replaces the old one, with no Rust needed.
- Ready files for macOS (Apple and Intel), Linux (x64) and Windows (x64), each with a checksum.
- An install script for macOS, Linux and Windows. It builds AGUI from its code and installs Rust first when it is missing.

### Edit the page on the screen

- Click any part of the page and change it: text, props, style, colours, pictures. The change is saved in your own file. Works in `agui dev` and in `agui start --edit`. See [Edit on the screen](tutorial-edit.md).
- Drag a part to another place on the page. Move, copy or remove it with the buttons on the part itself.
- Add components from a list that shows what each one is for.
- Put text, pictures, video or any component inside an Accordion, Card, Modal and every other component that holds content.
- Edit lists one item at a time: slides, tabs, links, options.
- Pick a theme, brand colour, greys and corners for the whole site.
- Ask AI to change the selected part, with your own key.
- Undo every change. When the compiler refuses one, the file stays as it was.
- The panel sits beside the page, not over it, and its edge can be dragged.

### Whole apps, not only screens

- `agui init` makes a project from a template: basic, base, tailwind, landing or server.
- `agui dev` shows the app on your computer and updates it on every save. `agui test` checks every page, `agui build` writes the site, `agui start` runs it.
- Many pages: each file in `src/pages/` is a page, with a shared layout, shared components and shared state. See [Many pages](tutorial-pages.md).
- A data API with no code: a file in `data/` becomes an API that can list, add, change and delete, with search, filter and sort.
- Tailwind is built in. No Node or npm is needed.
- Dark and light theme, with a button to switch.
- Developer tools in `agui dev`: errors, server calls, a reactivity graph, components and events. See [Developer tools](tutorial-devtools.md).

### The language

- Send data with POST and other methods (mutations), then refresh what changed.
- Form checks with a message for each rule, and `before`, `after` and `matches` for dates and patterns.
- Objects, sets and nested state, up to 4 levels deep.
- Lists: change or remove the item that matches, replace a whole list, and keep the user's changes while new data loads.
- Your own components, written inside a document.
- Warnings for deprecated components, and other names (synonyms) that lead to the right one.

### Layout and look

- `Box`: one component for layout and look, with gradients, patterns, shapes, tilt, glow, blur and borders.
- A layout engine that places parts by coordinates, with anchors, layers, stacks and grids.
- `Stack` now puts parts on top of each other. For one below the other use `Column`.
- 86 solidUI components in the registry (42 in v0.1.0), tested for readable text in every theme.

### AI

- An MCP server inside the command (`agui mcp`). `agui init` sets it up for the common AI coding tools.
- `agui init` also adds the AGUI skill, so your AI tool knows how to write AGUI.
- Turn a picture of a screen into AGUI in the [AI Playground](#/ai).
- More models in the AI Playground, among them OpenAI's list, Gemini and DeepSeek, and example prompts in three levels.

### Speed

- A page downloads only the components it uses, and loads them earlier.
- Smaller runtime, compressed files and caching in `agui start`.
- A page opened again shows its data at once.

### This site

- A new home page with a live demo, search, dark and light theme, and benchmarks.

## v0.1.0 pre-alpha

**17 December 2026.** The first version. It could check one screen and draw it. It had no files to download: you built it from its code.

### The language

- A screen as JSON, with state, bindings, events and actions, show and hide, lists, and data from an API.

### The compiler

- Written in Rust. Every mistake comes back with an error code, the place in the JSON and a way to fix it.

### The runtime

- About 112 KB gzipped. It runs a checked screen in the browser.

### The command

- `check`, `build`, `registry check` and `ssr` (the first screen as HTML).

### Components

- Two sets: solidUI (42 components) and Native (29, plain DOM).
- Registries for your own components, pinned by a hash.

### Safety rules

- No code from the AI runs, no passwords in addresses, and a list of the servers a screen may talk to.

### For AI agents

- The skill, an MCP server (it needed Node) and a script that sends mistakes back to the model until the screen is right.

### The site

- The docs, the Playground and the AI Playground.
