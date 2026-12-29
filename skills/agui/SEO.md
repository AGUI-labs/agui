# Pages that search engines and AI search can read

Read this when you write or change a page of a public site (not a dashboard or a screen behind a login). It makes pages that can be found and understood. It cannot promise a place in the results, so never promise one to the user.

`agui build` writes one HTML file per page: its title, description, headings, text, links and pictures. A reader that runs no script sees only that file. So the rule behind everything here: **what matters must be in the file.**

## 1. Ask first, invent nothing

Ask the user for what you do not know: what they offer, for whom, where, prices, opening hours, phone, and the site's address. Leave out what they do not give, and say at the end what is missing. Never write invented reviews, ratings, customer numbers, awards, prices or addresses. Use `Testimonial` only for words a real customer said, given by the user.

## 2. One page, one subject

Make a page for each thing people look for: each main service or product, prices, contact. Do not make many near copies ("Plumber in A", "Plumber in B") with only a word changed: search engines treat that as spam.

- The file name is the address: `src/pages/bike-repair.json` is `/bike-repair`. Use short, real words with `-`, not `page-2`. Keep it once the site is online; if it must change, the old address needs a redirect, set up at the host.
- Delete the starter's sample pages (`todos`, `users`) and their links, and rewrite `index`, `about` and the footer. The quotes, names and prices in a template are samples: replace them with real ones or remove them. Remember: every page left in `src/pages/` is published and listed in the sitemap. `agui build` does not remove the files of a page you deleted: delete the `dist/` folder before the last build.

## 3. Title, description and one main heading

The facts in these examples are examples: use the user's own.

```json
{
  "specVersion": "1",
  "meta": {
    "title": "Bike repair in Leeds: prices and times | Hill Cycles",
    "description": "Brakes, gears, punctures and full services in Leeds. A puncture costs £12 and is done while you wait.",
    "image": "/share.png"
  },
  "root": { "kind": "component", "name": "Layout", "children": [
    { "kind": "component", "name": "Hero", "props": {
      "title": "Bike repair in Leeds", "subtitle": "Most repairs are done the same day. Bring the bike in, no booking needed.",
      "primaryLabel": "See repair prices", "primaryHref": "/prices", "align": "start" } },
    { "kind": "component", "name": "Section", "props": { "title": "How long does a repair take?", "align": "start" }, "children": [
      { "kind": "component", "name": "Text", "props": { "text": "A puncture takes about 20 minutes. A full service takes one working day." } } ] }
  ] }
}
```

- `title`: different on every page, the page's subject first, then the site's name. Not "Home". Long titles are cut off in results, so put the important words first.
- `description`: one or two sentences about this page, with its facts. Search engines may show it, or choose other text from the page. A list of keywords does not help.
- Write both in every page. In `src/pages/layout.json` put only a shared `image`: a title there would repeat on every page that forgot its own.
- One main heading (`h1`) per page. `Hero` writes its `title` as `h1`, so a page with a Hero has no `Heading` with `"level": 1`. Without a Hero, start with `Heading` level 1.
- `Section` and `CallToAction` titles are `h2`; `Card`, `Feature` and `PricingPlan` titles are `h3`. `Heading` takes level 1, 2 or 3 (2 when you leave it out). Do not jump from 1 to 3, and do not choose a level for its size. Good order helps people and screen readers; it is not a ranking trick.
- Write in one language per page, title and description too. The HTML file says English; for another language put the page's content in an element that names it: `{ "kind": "element", "tag": "div", "props": { "lang": "hi" }, "children": [ ... ] }`.

## 4. Real links

A crawler follows an address (`href`), not a button's action. `nav.go` on a `Button` moves a person, but leaves no link in the file.

- Use `href` props: Navbar `links`, Footer `columns`, Breadcrumb `items`, `primaryHref`, `buttonHref`, `ctaHref`. Keep `nav.go` for steps after an action, like a sent form.
- Every page needs a link from another page. The menu holds the main ones; link the rest from text where they fit:

```json
{ "kind": "element", "tag": "p", "children": [
  { "kind": "text", "value": "Not sure what is wrong? Read " },
  { "kind": "element", "tag": "a", "props": { "href": "/about", "class": "underline" }, "children": [{ "kind": "text", "value": "who repairs your bike" }] },
  { "kind": "text", "value": " or bring it in." }
] }
```

- The words of a link say where it goes: "See repair prices", not "Click here". Underline a link inside text, so people see it.

## 5. Text that answers

- Think of what a person would type or ask, and answer it in the first sentence under a heading. Then the details.
- Use the words customers use, naturally: repeating a keyword is spam. Give facts only this site has: prices, times, materials, how the work is done, photos of real work. There is no ideal number of words.
- Real questions with answers help readers. Text inside an `Accordion` is in the file, also when it is closed. Do not promise a special "FAQ" result, and never hide text for search engines.

## 6. State and API data

- In the file: text written in the page, and the `initial` value of a state, with the lists drawn from it.
- Not in the file: what a `resource` loads, parts whose `visible` is false at first, what is inside a closed `Modal`, `Drawer`, `BottomSheet`, `Popover`, `Dropdown` or `Tooltip`, and the options of a `Select`. Some search engines run scripts and may see loaded data; many other readers do not.
- So write names, descriptions and prices that people search for in the page itself, and load only what changes often (stock, a cart, live times). A price in the text must be changed when the real price changes.
- A search or filter on one page gives no page per item. A thing that should be found alone needs its own file in `src/pages/`.

## 7. Pictures

- A picture with meaning is an `Image` with `alt` that says what it shows, near the text it belongs to: `{ "kind": "component", "name": "Image", "props": { "src": "/repair-stand.jpg", "alt": "A mechanic adjusts the gears of a red road bike" } }`. In a Hero use `image` with `imageAlt`. The address is a file in `public/` (`/shop.jpg`) or starts with `https://`.
- No list of keywords. A Box's `backgroundImage` is decoration: it has no `alt`, so it says nothing to a search engine. Text belongs on the page, not inside a picture.
- Name files with words (`red-road-bike.jpg`, not `IMG_0042.jpg`). `meta.image` is the picture of a shared link, a file in `public/`. If the user has none, leave it out.

## 8. The site's address

`"url": "https://..."` in `agui.json` is the real address of the site. **Ask the user; never guess it.** With it `agui build` adds whole addresses for shared links, a canonical link, `sitemap.xml` and `robots.txt` (a file of the same name in `public/` wins). Without it, build anyway and tell the user what is missing. Everything in `dist/` is public: AGUI has no setting that hides one page from search, so never put private things there.

## 9. A local business, a shop

- **Local business:** the name, full address, phone, area served and opening hours as text, the same everywhere, in the footer or on a contact page. Put the town in the title and main heading of the pages where it matters. Tell the user to keep their profile on the map services up to date with the same facts: that is outside the site.

```json
{ "kind": "component", "name": "Table", "props": {
  "caption": "Opening hours",
  "columns": [{ "key": "day", "label": "Day" }, { "key": "open", "label": "Open" }],
  "rows": [{ "day": "Monday to Friday", "open": "9:00 to 18:00" }, { "day": "Saturday", "open": "10:00 to 16:00" }] } }
```

- Write the phone number as text, and make it a link so a phone can call it: `{ "label": "Call 0113 000 0000", "href": "tel:+441130000000" }`. An email address works the same way: `{ "label": "Write to the shop", "href": "mailto:shop@example.com" }`.
- **Shop:** a page for each product or group that people look for, with name, what it is, size or material, price with currency, delivery and returns, and links to its group and back.

## 10. Being quoted by AI search

It is the same work: clear pages that can be read. No special file, hidden text or "AI version" of a page is needed. What helps a reader quote you: a sentence that is true and complete by itself ("A full service costs £60 and takes one working day", not "It is quick and cheap"), who wrote it and when it was checked, and a link to the source of a number that is not yours. Use only real names and dates.

## Before you say it is done

Run `agui test`, delete the `dist/` folder, run `agui build`, then read the files: `/` is `dist/index.html`, `/prices` is `dist/prices/index.html`. This lists each page's title, description, headings and links:

```sh
grep -roE '<title>[^<]*|<meta name="description"[^>]*>|<h[1-6][^>]*>[^<]*|<a [^>]*>[^<]*|<img [^>]*>' dist --include=index.html
```

- [ ] Every page has its own title and its own description, and they fit the page.
- [ ] Every page has exactly one `<h1>`, and no heading level is skipped.
- [ ] The main text, prices and contact facts are inside `<div id="app">`.
- [ ] Every page has an `<a href>` to it from another page, and the link's words say where it goes.
- [ ] Every `<img>` with meaning has a true `alt`, and its file is in `public/` (`agui test` does not check that).
- [ ] No sample page, sample text or invented fact is left.
- [ ] With `url`: `dist/sitemap.xml` lists only pages meant for the public, at the right address.
- [ ] Tell the user what is missing (address, share picture, real reviews), and that after publishing they can add the site to the search engines' own webmaster tools to see how it does.
