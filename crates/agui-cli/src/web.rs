//! The browser side of a project made by `agui init`: the AGUI web host and runtime (copied into this program from packages/web, so
//! `cargo install` is enough), the page that shows the artifact, the local server of `agui dev` (the page updates on every save) and
//! the static site `agui build` writes.

use std::io::{Read, Write};
use std::net::{IpAddr, Ipv4Addr, SocketAddr, TcpListener, TcpStream};
use std::sync::{Arc, Mutex};
use std::time::Duration;

/// The files a page needs to run an artifact: path in the site, content type, bytes. packages/web/build.sh rebuilds the wasm.
pub const ASSETS: &[(&str, &str, &[u8])] = &[
    ("agui/index.mjs", "text/javascript", include_bytes!("../../../packages/web/min/index.mjs")),
    ("agui/mount.mjs", "text/javascript", include_bytes!("../../../packages/web/min/mount.mjs")),
    ("agui/src/host.js", "text/javascript", include_bytes!("../../../packages/web/min/src/host.js")),
    ("agui/src/impl-minimal.js", "text/javascript", include_bytes!("../../../packages/web/min/src/impl-minimal.js")),
    ("agui/src/impl-solidui.js", "text/javascript", include_bytes!("../../../packages/web/min/src/impl-solidui.js")),
    ("agui/src/mapping.js", "text/javascript", include_bytes!("../../../packages/web/min/src/mapping.js")),
    ("agui/src/attrs.js", "text/javascript", include_bytes!("../../../packages/web/min/src/attrs.js")),
    ("agui/pkg-esm/agui_runtime.js", "text/javascript", include_bytes!("../../../packages/web/min/pkg-esm/agui_runtime.js")),
    ("agui/pkg-esm/agui_runtime_bg.wasm", "application/wasm", include_bytes!("../../../packages/web/pkg-esm/agui_runtime_bg.wasm")),
    // the runtime with regular expressions, for a page that uses `matches`
    ("agui/pkg-esm/full/agui_runtime.js", "text/javascript", include_bytes!("../../../packages/web/min/pkg-esm/full/agui_runtime.js")),
    ("agui/pkg-esm/full/agui_runtime_bg.wasm", "application/wasm", include_bytes!("../../../packages/web/pkg-esm/full/agui_runtime_bg.wasm")),
    // the look of the Native kit (registry minimal-ui), the components `agui init` starts with
    ("agui/logo.png", "image/png", include_bytes!("../../../docs/assets/agui-logo.png")),
    ("agui/icon.png", "image/png", include_bytes!("../../../docs/assets/agui-icon-64.png")),
    ("agui/native.css", "text/css", include_bytes!("../../../site/src/native.css")),
    // the real solidUI components (registry solidui, what `agui init` starts with), bundled from the solidUI repo by tools/sync-site.ts.
    // No font files: a page uses the computer's own font until the project sets one (see the font rule in `page`)
    ("agui/kit/agui-kit.js", "text/javascript", include_bytes!("../../../site/kit/agui-kit.js")),
    ("agui/kit/agui-kit.css", "text/css", include_bytes!("../../../site/kit/agui-kit.css")),
];

// solidUI's components, one chunk each (made by build.rs from site/kit/chunks): the kit loads a page's chunks when it draws the page
include!(concat!(env!("OUT_DIR"), "/kit_chunks.rs"));

/// Every file a site needs next to its pages: `ASSETS` and the kit's chunks.
pub fn assets() -> impl Iterator<Item = &'static (&'static str, &'static str, &'static [u8])> {
    ASSETS.iter().chain(KIT_CHUNKS.iter())
}

/// The version of the runtime and the kit, from their bytes (`v-` and 10 hex digits). A page loads them from
/// `/agui/<version>/...`, so a browser may keep them for good: a new agui with other files is another address.
pub fn asset_version() -> &'static str {
    static V: std::sync::OnceLock<String> = std::sync::OnceLock::new();
    V.get_or_init(|| {
        use sha2::{Digest, Sha256};
        let mut h = Sha256::new();
        for (p, _, b) in assets() {
            h.update(p.as_bytes());
            h.update((b.len() as u64).to_le_bytes());
            h.update(b);
        }
        let hex: String = h.finalize().iter().take(5).map(|b| format!("{b:02x}")).collect();
        format!("v-{hex}")
    })
}

/// Where an asset is in a site: `agui/index.mjs` is `agui/<version>/index.mjs`.
pub fn asset_path(rel: &str) -> String {
    match rel.strip_prefix("agui/") {
        Some(rest) => format!("agui/{}/{rest}", asset_version()),
        None => rel.to_string(),
    }
}

/// The asset at an address: `/agui/<version>/kit/agui-kit.css`, or the same without the version (sites built before it).
fn asset_at(path: &str) -> Option<&'static (&'static str, &'static str, &'static [u8])> {
    let rel = path.strip_prefix('/')?;
    let rel = match rel.strip_prefix("agui/").and_then(|r| r.strip_prefix(asset_version())).and_then(|r| r.strip_prefix('/')) {
        Some(rest) => format!("agui/{rest}"),
        None => rel.to_string(),
    };
    assets().find(|(p, _, _)| *p == rel)
}

/// Writes the assets into a built site at their versioned addresses, and the icon and logo also at `agui/` (a page of
/// the project may name `/agui/logo.png`). The folders of older versions in `agui/` are removed. Returns bytes written.
fn write_assets(dir: &std::path::Path) -> Result<usize, String> {
    let mut total = 0;
    let w = |rel: &str, bytes: &[u8]| -> Result<usize, String> {
        let p = dir.join(rel);
        if let Some(parent) = p.parent() {
            std::fs::create_dir_all(parent).map_err(|e| format!("cannot create {}: {e}", parent.display()))?;
        }
        unlink(&p)?;
        std::fs::write(&p, bytes).map_err(|e| format!("cannot write {}: {e}", p.display()))?;
        Ok(bytes.len())
    };
    for (rel, _, bytes) in assets() {
        total += w(&asset_path(rel), bytes)?;
        if *rel == "agui/icon.png" || *rel == "agui/logo.png" {
            total += w(rel, bytes)?;
        }
    }
    let old = |n: &str| n.len() == 12 && n.starts_with("v-") && n[2..].bytes().all(|b| b.is_ascii_hexdigit()) && n != asset_version();
    for e in std::fs::read_dir(dir.join("agui")).into_iter().flatten().flatten() {
        if e.file_name().to_str().is_some_and(old) && e.path().is_dir() {
            let _ = std::fs::remove_dir_all(e.path());
        }
    }
    Ok(total)
}

/// What `page` mounts for a project with a pages/ folder: the routes table, then the page for the address.
pub const ROUTES: &str = "@routes";

/// The page: mounts `artifact` (a file next to it) with the components of its registry. With `ROUTES` it reads /routes.json
/// and shows the page for the address, and moves between pages without reloading (links, nav.go, back and forward).
/// `dev` adds the part that asks the dev server for news after every save and shows compiler errors over the page.
pub fn page(artifact: &str, dev: bool) -> String {
    let dev_part = if dev { DEV_SCRIPT } else { "" };
    let multi = artifact == ROUTES;
    // a site with pages lives at the root of its host, so every page (/about, /tours/everest) finds the same files
    let base = if multi { "/" } else { "./" };
    let dev_js = if dev { "true" } else { "false" };
    // the screen editor's key for this run of agui dev (see edit::token): only this page can change the project
    // the runtime and the kit, at their version's address (kept by the browser for good, see asset_version)
    let ab = format!("{base}agui/{}/", asset_version());
    let theme = crate::theme::of(std::path::Path::new("."));
    let (preset, mode, html_class) = (&theme.preset, if theme.light { "light" } else { "dark" }, if theme.light { "" } else { " class=\"dark\"" });
    let theme_css = theme.css();
    let (title, no_title, missing) = (NO_HEAD, crate::pages::NO_TITLE, crate::pages::MISSING);
    let here = std::path::Path::new(".");
    // the project's own icon and scripts (files of public/, next to the page)
    let near = |a: &str| if a.starts_with('/') { format!("{base}{}", &a[1..]) } else { a.to_string() };
    let icon = crate::pages::icon(here).map(near).unwrap_or_else(|| format!("{ab}icon.png"));
    // after the page's own script, which never waits for them (a slow server of a counter must not hold up the page)
    let scripts: String = crate::pages::scripts(here).unwrap_or_default().iter().map(|s| {
        let kind = if s.split('?').next().is_some_and(|p| p.ends_with(".mjs")) { " type=\"module\"" } else { " defer" };
        format!("<script{kind} src=\"{}\"></script>\n", esc(&near(s)))
    }).collect();
    let edit_meta = if dev { format!(r#"<meta name="agui-edit" content="{}">"#, crate::edit::token()) } else { String::new() };
    format!(
        r#"<!doctype html>
<html lang="en" data-theme="{mode}" data-preset="{preset}"{html_class}>
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script>/* the mode is agui.json's (dark when it says none); theme.toggle keeps the person's choice for the next visit */try{{const t=localStorage.getItem("agui-theme");if(t==="light"||t==="dark"){{const r=document.documentElement;r.dataset.theme=t;r.classList.toggle("dark",t==="dark")}}}}catch{{}}</script>
{title}{edit_meta}
<link rel="icon" href="{icon}">
<style>
:root[data-theme=dark]{{--n-bg:#0e0a0c;--n-fill:#1b1519;--n-line:#2e262b}}
:root[data-theme=dark]{{color-scheme:dark}}:root[data-theme=light]{{color-scheme:light}}html,body{{background:var(--color-bg-base,var(--n-bg));margin:0}}body{{padding:0}}
html[data-theme=dark],html[data-theme=dark] body{{background:#0e0a0c}}
/* the computer's own fonts, so a page downloads none. A project sets its own in src/styles.css: :root {{ --font-sans: "Inter", sans-serif; }}
   (a plain :root rule wins over this :where one; this one wins over the components' font, which is in a Tailwind layer) */
:where(:root){{--font-sans:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;--font-mono:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace}}
/* every screen gets the whole window: a landing page, a dashboard, an app */
#app{{min-height:100vh}}
[data-wait] #app{{display:none!important}}
#app .figure figcaption:empty{{display:none}}
/* the AGUI logo of the starter page: no picture frame, logo-sized */
#app figure:has(img[src$="/logo.png"])>div{{border:0;background:none}}
#app img[src$="/logo.png"]{{width:96px;height:auto;aspect-ratio:auto 1;margin:0 auto 8px;border:0;border-radius:0;background:none}}
/* a site: the layout fills the window's height, so a Box with grow around the page keeps the footer at the bottom */
#app.site{{display:flex;flex-direction:column}}#app.site>*{{flex:1 0 auto;display:flex;flex-direction:column}}#app.site>*>*{{flex:1 0 auto}}
/* Markdown pages (content/): the theme's colours, with the kit and without it */
[data-agui-md]{{line-height:1.7;overflow-wrap:break-word;color:var(--color-text-primary,inherit)}}
[data-agui-md]>*{{margin:0 0 1em}}[data-agui-md]>*:last-child{{margin-bottom:0}}
[data-agui-md] :is(h1,h2,h3,h4,h5,h6){{line-height:1.25;font-weight:700;margin:1.6em 0 .6em;scroll-margin-top:80px}}[data-agui-md]>:is(h1,h2,h3,h4,h5,h6):first-child{{margin-top:0}}
[data-agui-md] h1{{font-size:2em}}[data-agui-md] h2{{font-size:1.5em}}[data-agui-md] h3{{font-size:1.25em}}[data-agui-md] h4{{font-size:1.1em}}[data-agui-md] :is(h5,h6){{font-size:1em}}
[data-agui-md] a{{color:var(--color-text-link,var(--color-primary,#2563eb));text-decoration:underline;text-underline-offset:2px}}
[data-agui-md] :is(ul,ol){{padding-left:1.6em}}[data-agui-md] ul{{list-style:disc}}[data-agui-md] ol{{list-style:decimal}}[data-agui-md] li+li{{margin-top:.3em}}[data-agui-md] li>:is(ul,ol){{margin-top:.3em}}
[data-agui-md] blockquote{{border-left:3px solid var(--color-border-strong,var(--n-line,#d4d4d8));padding-left:1em;color:var(--color-text-secondary,inherit)}}
[data-agui-md] code{{font-family:var(--font-mono);font-size:.9em;background:var(--color-code-bg,rgba(127,127,127,.14));color:var(--color-code-text,inherit);padding:.1em .35em;border-radius:4px}}
[data-agui-md] pre{{font-family:var(--font-mono);background:var(--color-code-bg,rgba(127,127,127,.14));padding:1em;border-radius:4px;overflow-x:auto;line-height:1.5}}[data-agui-md] pre code{{background:none;padding:0;font-size:.9em}}
[data-agui-md] img{{max-width:100%;height:auto}}[data-agui-md] hr{{border:0;border-top:1px solid var(--color-border,var(--n-line,#d4d4d8));margin:2em 0}}
[data-agui-md] table{{border-collapse:collapse;display:block;overflow-x:auto}}[data-agui-md] :is(th,td){{border:1px solid var(--color-border,var(--n-line,#d4d4d8));padding:.4em .8em;text-align:left}}[data-agui-md] th{{font-weight:600}}
#agui-note{{max-width:520px;margin:40px auto;padding:0 20px;color:var(--n-mut)}}
</style>
<style id="agui-theme">{theme_css}</style>
</head>
<body>
<div id="app"></div>
<script type="module">
import {{ mount, createQueryCache }} from "{ab}mount.mjs";
let root = document.getElementById("app"), app;
// the page is on the screen already, as `agui build` drew it: the live one takes its place in one step (see look.rs)
let drawn = root.hasAttribute("data-first");
const css = (href) => document.querySelector(`link[href="${{href}}"]`) ? Promise.resolve() : new Promise((ok) => {{ const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; l.onload = l.onerror = ok; document.head.append(l); }});
const MULTI = {multi}, DEV = {dev_js};
let fresh = DEV; // the CSS is loaded again each time the page is shown (agui dev, and an editor in agui start --edit)
if (MULTI) root.classList.add("site");
// the project's own CSS (src/styles.css, served at /styles.css), first in the head: the components' CSS is in Tailwind layers, so
// plain CSS (not in a layer, like .panel) still wins over it, while Tailwind utilities from the project never undo the components'
// own (a generated .hidden after the Navbar's md:flex would hide its links). In dev it is loaded again after every save.
// the Tailwind classes of the pages (/tailwind.css, written by agui), last: after the kit's CSS, in its layer (see tailwind.rs)
function twCss() {{
  const old = document.querySelectorAll("link[data-tw-css]");
  if (old.length && !fresh) return Promise.resolve();
  return new Promise((ok) => {{ const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.twCss = ""; l.href = (MULTI ? "/" : "") + "tailwind.css" + (fresh ? "?v=" + Date.now() : ""); l.onload = () => {{ old.forEach((o) => o.remove()); ok(); }}; l.onerror = () => {{ if (old.length) l.remove(); ok(); }}; // (not there: the last good one stays)
    document.head.append(l); }});
}}
function userCss() {{
  if (!MULTI) return Promise.resolve();
  const old = document.querySelectorAll("link[data-user-css]");
  if (old.length && !fresh) return Promise.resolve();
  return new Promise((ok) => {{ const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.userCss = ""; l.href = "/styles.css" + (fresh ? "?v=" + Date.now() : ""); l.onload = () => {{ old.forEach((o) => o.remove()); ok(); }}; l.onerror = () => {{ if (old.length) l.remove(); ok(); }}; // (not there: the last good one stays)
    document.head.prepend(l); }});
}}
// one load at a time: a second one would take out a link that still loads, and that one would never say it is done
let cssTurn = Promise.resolve();
const styles = () => (cssTurn = cssTurn.then(() => Promise.all([userCss(), twCss()])));
// the page for an address: "/about/" and "/about/index.html" are "/about"
const routeOf = (p) => {{ p = p.replace(/\/index\.html$/, "/"); return p.length > 1 ? p.replace(/\/+$/, "") : p; }};
// the project's page for an address that is no page (src/pages/404.json), when it has one
const NONE = "{missing}", here = () => routeOf(location.pathname), isPage = () => here() !== NONE && !!routes[here()];
let routes = {{}}, META = {{}}, SITE, SHARED = [], kept = {{}}, base = {{}};
// resource answers by URL for the whole visit: a page opened again shows its data at once (and fetches again behind it)
const queryCache = createQueryCache();
async function artifactUrl() {{
  if (!MULTI) {{
    // agui dev: the document's title may have changed since the page was opened
    if (DEV) {{ const d = new DOMParser().parseFromString(await (await fetch("/", {{ cache: "no-store" }})).text(), "text/html"); META[routeOf(location.pathname)] = {{ title: d.title, description: d.querySelector('meta[name="description"]')?.content }}; }}
    return "./{artifact}";
  }}
  const at = here(), site = await (await fetch("/routes.json", {{ cache: DEV ? "no-store" : "no-cache" }})).json();
  routes = site.routes || {{}}; SHARED = site.sharedState || []; META = site.meta || {{}}; SITE = site.url;
  const a = routes[at] ?? routes[NONE];
  return a ? "/" + a : null;
}}
// the page's whole address, when agui.json says where the site is ("url")
const canon = document.querySelector('link[rel="canonical"]'), ogUrl = document.querySelector('meta[property="og:url"]');
// the tab's title, the description and the page's address follow the page
function head() {{
  if (!MULTI && !DEV) return;
  const m = META[here()] ?? META[NONE] ?? {{}};
  document.title = m.title || "{no_title}";
  if (canon && ogUrl && SITE) {{
    if (isPage()) {{ canon.href = ogUrl.content = SITE + here(); document.head.append(canon, ogUrl); }} else {{ canon.remove(); ogUrl.remove(); }}
  }}
  if (isPage()) document.querySelector('meta[name="robots"][content="noindex"]')?.remove();
  let d = document.querySelector('meta[name="description"]');
  if (!m.description) return d?.remove();
  if (!d) {{ d = document.createElement("meta"); d.name = "description"; document.head.append(d); }}
  d.content = m.description;
}}
// the part of the page the address names (/about#team), again when parts that load late move it, until the person scrolls
let shown;
function toPart() {{
  if (!location.hash) return;
  const find = () => {{ try {{ return document.getElementById(decodeURIComponent(location.hash.slice(1))); }} catch {{ return null; }} }};
  const at = location.href, stop = new AbortController();
  for (const e of ["wheel", "touchstart", "keydown", "mousedown"]) addEventListener(e, () => stop.abort(), {{ once: true, passive: true, signal: stop.signal }});
  // under a bar that stays at the top (a sticky menu) the part would be hidden: leave room for it
  const bar = () => Math.max(0, ...document.elementsFromPoint(innerWidth / 2, 1).map((e) => {{ for (; e && e !== root; e = e.parentElement) if (/sticky|fixed/.test(getComputedStyle(e).position)) {{ const r = e.getBoundingClientRect(); return r.height < innerHeight / 3 ? r.bottom : 0; }} return 0; }}));
  const step = () => {{ const el = !stop.signal.aborted && location.href === at && find(); if (!el) return; el.scrollIntoView(); const h = bar() - el.getBoundingClientRect().top; if (h > 0) scrollBy(0, -h); }};
  step(); for (const ms of [100, 400, 1000]) setTimeout(step, ms); setTimeout(() => stop.abort(), 1100);
}}
// another part of the page that is shown: only a scroll, the page keeps its state
const samePage = (u) => app && shown === routeOf(u.pathname) + u.search;
// moving to another page of the site: no reload, the address and the back button follow
function go(to) {{
  if (MULTI && to.startsWith("/") && !to.startsWith("//") && routes[routeOf(to.split(/[?#]/)[0])]) {{
    const u = new URL(to, location.href);
    if (u.href !== location.href) history.pushState(null, "", to); // the same address again is no new step back
    // the page that is shown already (the same address, or only another part of it): a scroll, the page is not drawn again
    if (samePage(u)) {{ if (u.hash) toPart(); else scrollTo(0, 0); }} else show().then(() => {{ if (location.hash) toPart(); else scrollTo(0, 0); }});
  }} else if (to.startsWith('#')) location.hash = to; else location.assign(to);
}}
if (MULTI) {{
  addEventListener("popstate", () => {{ if (samePage(location)) toPart(); /* without a part the browser puts the scroll back */ else show().then(toPart); }});
  document.addEventListener("click", (e) => {{
    const a = e.target.closest?.("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== "_self")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !routes[routeOf(u.pathname)]) return;
    e.preventDefault(); go(u.pathname + u.search + u.hash);
  }});
}}
// takes away what is shown now: the page before, or the words the page was served with
function clear() {{ drawn = false; app?.dispose(); app = undefined; root.replaceChildren(); delete document.documentElement.dataset.wait; }}
// one page at a time: a second address that is asked for while a page is being drawn waits for it
let turn = Promise.resolve();
const show = () => {{ const t = turn.then(showNow); turn = t.catch(() => {{}}); return t; }};
// shows the artifact; the components follow the registry it was built for
async function showNow() {{
  // the address this page is drawn for; until it is drawn no page counts as shown (a link to it draws it, see samePage)
  const page = routeOf(location.pathname) + location.search;
  shown = undefined;
  const url = await artifactUrl();
  head();
  if (!url) {{ clear(); root.textContent = `No page for ${{location.pathname}}. The pages are: ${{Object.keys(routes).join(", ")}}`; return true; }}
  const r = await fetch(url, {{ cache: DEV ? "no-store" : "no-cache" }});
  if (!r.ok) return false;
  // the text as it is: the runtime reads it. Only the values of shared states need the object
  let artifact = await r.text();
  // global state (src/state): keep its values while moving between pages, and across a save in agui dev
  if (app) for (const n of SHARED) {{ const v = app.state(n); if (v !== undefined) kept[n] = v; }}
  // but a state whose own file changed since (the editor, a save) starts from the file again
  if (SHARED.length) {{
    const doc = JSON.parse(artifact);
    let put = false;
    // a state agui build filled from its server ("build": true) has that value, as a page that fetches it would
    const filled = new Set(DEV ? [] : Object.values(doc.resources || {{}}).filter((r) => r.build && r.auto === false).flatMap((r) => [r.into, r.loading, r.error, ...Object.keys(r.fields || {{}})]));
    for (const n of SHARED) if (doc.state?.[n]) {{
      if (filled.has(n)) {{ delete kept[n]; continue; }}
      const now = JSON.stringify(doc.state[n].initial);
      if (base[n] !== undefined && base[n] !== now) delete kept[n];
      base[n] = now;
      if (n in kept) {{ doc.state[n].initial = kept[n]; put = true; }}
    }}
    if (put) artifact = JSON.stringify(doc);
  }}
  const reg = /"registry"\s*:\s*\{{\s*"([^"]+)"/.exec(artifact)?.[1];
  // a built file ends with its hash. Another text is a web page (a host's answer to a missing file) or a file that was cut off:
  // this throws then, before anything is cleared, so the page before stays
  if (!reg || !/"contentHash"\s*:\s*"[^"]*"\s*\}}\s*$/.test(artifact)) JSON.parse(artifact);
  // solidui: the real solidUI components and their CSS; minimal-ui: the plain-DOM Native kit
  const kit = reg === "solidui" ? (await css("{ab}kit/agui-kit.css"), (await import("{ab}kit/agui-kit.js")).solidKit) : reg === "minimal-ui" ? (await css("{ab}native.css"), (await import("{ab}index.mjs")).minimalUi) : null;
  await styles();
  const takeOver = drawn && !!kit;
  if (takeOver) drawn = false; else clear();
  if (!kit) {{ root.textContent = `This page has components for the registries solidui and minimal-ui; the document uses "${{reg}}". Mount the artifact in your own app with that registry's components (see packages/web in the AGUI repository).`; return true; }}
  app = await mount(root, artifact, kit, {{ onNavigate: go, queryCache, takeOver }});
  root = app.root; root.removeAttribute("data-first");
  shown = page;
  return true;
}}
await show();
// (a page that was on the screen is at its part already, see PART: not once more when the person has moved since)
if (!window.aguiMoved) toPart();
{{ const free = () => setTimeout(() => {{ document.documentElement.style.scrollPaddingTop = ""; }}, 300); if (document.readyState === "complete") free(); else addEventListener("load", free, {{ once: true }}); }}
{dev_part}
</script>
{scripts}</body>
</html>
"#
    )
}

/// What `page` writes for the head; `with_head` puts a page's own there.
const NO_HEAD: &str = "<title>AGUI app</title>";

fn esc(s: &str) -> String {
    s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

/// The page with its own title, its description and what a shared link shows (Open Graph, read by WhatsApp, Slack, X and
/// others). `at` is the address of the site and the page's route: a shared link needs whole addresses.
pub fn with_head(html: &str, h: &crate::pages::Head, at: Option<(&str, &str)>) -> String {
    let mut out = format!("<title>{}</title>", esc(&h.title));
    let mut tag = |kind: &str, name: &str, v: &str| {
        if !v.is_empty() {
            out.push_str(&format!("\n<meta {kind}=\"{name}\" content=\"{}\">", esc(v)));
        }
    };
    tag("name", "description", &h.description);
    tag("property", "og:type", "website");
    tag("property", "og:title", &h.title);
    tag("property", "og:description", &h.description);
    let image = match at {
        Some((url, _)) if h.image.starts_with('/') => format!("{url}{}", h.image),
        _ => h.image.clone(),
    };
    tag("property", "og:image", &image);
    tag("name", "twitter:card", if image.is_empty() { "summary" } else { "summary_large_image" });
    if let Some((url, route)) = at {
        let here = format!("{url}{route}");
        tag("property", "og:url", &here);
        out.push_str(&format!("\n<link rel=\"canonical\" href=\"{}\">", esc(&here)));
    }
    html.replacen(NO_HEAD, &out, 1)
}

/// The head of the page at an address, from the text of routes.json, and its route. An address that is no page has the head of
/// the project's 404 page, else the plain title, and no route.
fn head_at(routes_json: &str, path: &str) -> (crate::pages::Head, Option<String>) {
    let path = path.strip_suffix("/index.html").unwrap_or(path).trim_end_matches('/');
    let route = if path.is_empty() { "/" } else { path };
    let table: serde_json::Value = serde_json::from_str(routes_json).unwrap_or_default();
    let meta = table["meta"].get(route).filter(|_| route != crate::pages::MISSING);
    let head = meta.or_else(|| table["meta"].get(crate::pages::MISSING)).unwrap_or(&serde_json::Value::Null);
    (crate::pages::Head::from_json(head), meta.map(|_| route.to_string()))
}

/// The page with its first screen inside `#app`. As its components draw it, it is on the screen at once and the script puts the live
/// page in its place (`early.js` keeps what a person presses before that). When it could not be drawn, only what it says is there,
/// for a reader with no script: a search engine, an AI crawler, a person with JavaScript off. With a script that stays out of
/// sight and the real components take its place; if they have not come after five seconds (a slow or broken connection) the
/// words are shown.
fn with_first(html: &str, first: &crate::look::First) -> String {
    if !first.look.is_empty() {
        // a closed part (a dialog, an accordion) is not in the look: a reader with no script gets the words of the whole page
        let words = if first.words.is_empty() { String::new() } else { format!("\n<noscript><style>#app{{display:none!important}}</style><main>{}</main></noscript>", first.words) };
        return html.replacen(APP, &format!("<div id=\"app\"{} data-first>{}</div>\n<script>{}AguiEarly(document.getElementById(\"app\"));{PART}</script>{words}", if html.contains("const MULTI = true") { " class=\"site\"" } else { "" }, first.look, EARLY.trim_end().trim_end_matches(';').to_string() + ";"), 1);
    }
    if first.words.is_empty() {
        return html.to_string();
    }
    html.replacen(APP, &format!("<script>document.documentElement.dataset.wait=\"\";setTimeout(()=>delete document.documentElement.dataset.wait,5000)</script>\n<div id=\"app\">{}</div>", first.words), 1)
}
/// A page that is on the screen before its script: the part its address names (`/about#team`), under a bar that stays at the top, also
/// for a link to a part that is pressed then. The browser goes to the part once more by itself when everything has loaded: the padding
/// keeps it under the bar then too, and goes away after that. It notes that the person has moved, so the live page does not go there again,
/// and the browser's own move is taken back.
const PART: &str = r#"(()=>{const go=()=>{const app=document.querySelector("[data-first]");let e;try{e=app&&location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}if(!e)return;e.scrollIntoView();const bar=Math.max(0,...document.elementsFromPoint(innerWidth/2,1).map((x)=>{for(;x&&x!==app;x=x.parentElement)if(/sticky|fixed/.test(getComputedStyle(x).position)){const r=x.getBoundingClientRect();return r.height<innerHeight/3?r.bottom:0}return 0})),h=bar-e.getBoundingClientRect().top;if(h>0){scrollBy(0,-h);document.documentElement.style.scrollPaddingTop=bar+"px"}};go();addEventListener("hashchange",go);for(const t of["wheel","touchstart","keydown","mousedown"])addEventListener(t,()=>{window.aguiMoved=true},{once:true,passive:true});let y;addEventListener("scroll",()=>{y=scrollY},{passive:true});addEventListener("load",()=>{if(window.aguiMoved&&y!==undefined&&y!==scrollY)scrollTo({left:scrollX,top:y,behavior:"instant"})},{once:true})})()"#;
const EARLY: &str = include_str!("../../../packages/web/min/early.js");
const APP: &str = "<div id=\"app\"></div>";

/// In the files a build adds by itself (404.html, sitemap.xml, robots.txt), so the next build knows them from the project's own.
const WRITTEN: &str = "written by agui build";

/// The text with a short hash of itself next to WRITTEN: a copy that a person changed is theirs, not a build's.
fn stamped(text: &str) -> String {
    text.replacen(WRITTEN, &format!("{WRITTEN} {}", short_hash(text)), 1)
}
fn short_hash(text: &str) -> String {
    use sha2::Digest;
    sha2::Sha256::digest(text.as_bytes()).iter().take(6).map(|b| format!("{b:02x}")).collect()
}
fn written_before(bytes: &[u8]) -> bool {
    let Ok(text) = std::str::from_utf8(bytes) else { return false };
    let Some(i) = text.find(WRITTEN).map(|i| i + WRITTEN.len()) else { return false };
    text.get(i + 1..i + 13).is_some_and(|h| short_hash(&format!("{}{}", &text[..i], &text[i + 13..])) == h)
}

/// The page for an address that is no page, from `page`'s HTML or the project's own 404 page. Search engines leave it out.
fn missing_page(html: &str) -> String {
    html.replacen("</title>", &format!("</title>\n<meta name=\"robots\" content=\"noindex\">\n<!-- {WRITTEN} -->"), 1)
}

const DEV_SCRIPT: &str = r#"// agui dev: the developer tools (state, components, network, events, errors: the AGUI button at the bottom left), and live
// reload: ask the server for news; on a new good build show it again, on errors show them in the tools' Errors tab
const tools = (await import("/__agui/devtools.js")).attach({ getApp: () => app });
// live reload: one open connection (Server-Sent Events); the dev server sends the build state when a file changes
let seen = -1, down = false;
const events = new EventSource("/__agui/events");
events.onmessage = async (e) => {
  const s = JSON.parse(e.data);
  if (down) { down = false; tools.errors(null); }
  if (s.version === seen) return;
  const first = seen === -1; seen = s.version;
  if (s.ok) { tools.errors(null); if (!first) { await show(); tools.changed?.(); console.info("[agui] updated"); } }
  else tools.errors("agui: the document has errors, so the page shows the last good version.\n\n" + s.report);
};
events.onerror = () => {
  if (!down && events.readyState !== EventSource.OPEN) { down = true; tools.errors("agui: the dev server stopped. Run agui dev again: this page reconnects by itself."); }
};
"#;

/// What the screen editor needs to know: the components it can add and their props (the registry, with the built-in Box),
/// and whether the "ai" change works (a key is set).
fn editor_info() -> serde_json::Value {
    let registry = crate::scaffold::config().and_then(|p| crate::source::load(&p.registry, false)).map(|l| l.json);
    match registry {
        Ok(mut m) => {
            if let (Some(own), Some(core)) = (m.get_mut("components").and_then(|c| c.as_object_mut()), agui_compiler::core_components().get("components").and_then(|c| c.as_object()).cloned()) {
                for (k, v) in core {
                    own.entry(k).or_insert(v);
                }
            }
            if let Some(all) = m.get_mut("components").and_then(|c| c.as_object_mut()) {
                // the group each component is shown under ("Inputs", "Data"...), as in solidUI's gallery
                static GROUPS: std::sync::OnceLock<Vec<(String, String)>> = std::sync::OnceLock::new();
                let groups = GROUPS.get_or_init(|| {
                    let g: serde_json::Value = serde_json::from_str(include_str!("../../../site/data/gallery.json")).unwrap_or_default();
                    g["items"].as_array().into_iter().flatten().filter_map(|i| Some((i["name"].as_str()?.to_string(), i["group"].as_str()?.to_string()))).collect()
                });
                for (k, g) in groups {
                    if let Some(c) = all.get_mut(k).and_then(|c| c.as_object_mut()) {
                        c.insert("group".into(), g.clone().into());
                    }
                }
                if let Some(b) = all.get_mut("Box").and_then(|c| c.as_object_mut()) {
                    b.entry("group").or_insert("Layout".into());
                }
                // the project's own components (src/components/ and the layout's)
                for (k, c) in crate::pages::own_components(std::path::Path::new(".")) {
                    all.insert(k, c);
                }
            }
            serde_json::json!({"ok": true, "registry": {"id": m.get("id"), "components": m.get("components")}, "theme": crate::pages::config(std::path::Path::new(".")).get("theme"), "themes": crate::theme::choices(), "own": crate::theme::own_colors(std::path::Path::new(".")), "ai": crate::ai::available()})
        }
        Err(e) => serde_json::json!({"ok": false, "error": e}),
    }
}

/// The developer tools' script, served by `agui dev` only (a built site never has it).
const DEVTOOLS: &[u8] = include_bytes!("../../../packages/web/src/devtools.js");

/// What the dev server knows about the latest build. `version` goes up after every build, good or bad.
#[derive(Default)]
pub struct Status {
    pub version: u64,
    pub ok: bool,
    /// the compiler's messages as the terminal shows them
    pub report: String,
    /// the last artifact that compiled, as JSON text
    pub artifact: Option<String>,
    /// a project with pages: each page's last good artifact by its path (`pages/about.artifact.json`), and the routes table
    pub pages: std::collections::BTreeMap<String, String>,
    pub routes: Option<String>,
}

/// Opens the port. The default port moves on to the next free one; a port the user chose must be free.
pub fn listen(host: IpAddr, port: Option<u16>) -> Result<(TcpListener, u16), String> {
    const DEFAULT: u16 = 4400;
    match port {
        Some(p) => TcpListener::bind(SocketAddr::new(host, p))
            .map(|l| (l, p))
            .map_err(|e| format!("cannot open port {p} on {host}: {e}. Stop the program that uses it, or pick another with --port <number>")),
        None => {
            for p in DEFAULT..DEFAULT + 20 {
                if let Ok(l) = TcpListener::bind(SocketAddr::new(host, p)) {
                    if p != DEFAULT {
                        eprintln!("port {DEFAULT} is in use, using {p}");
                    }
                    return Ok((l, p));
                }
            }
            Err(format!("ports {DEFAULT} to {} are all in use: pick one with --port <number>", DEFAULT + 19))
        }
    }
}

/// This computer's address on the local network, for the `Network:` line. Connecting a UDP socket sends nothing.
pub fn lan_ip() -> Option<IpAddr> {
    let s = std::net::UdpSocket::bind("0.0.0.0:0").ok()?;
    s.connect("192.0.2.1:9").ok()?;
    s.local_addr().ok().map(|a| a.ip()).filter(|ip| !ip.is_loopback())
}

/// Answers requests until the program stops: one thread per connection.
pub fn serve(listener: TcpListener, state: Arc<Mutex<Status>>, artifact_name: String) {
    std::thread::spawn(move || {
        for stream in listener.incoming().flatten() {
            let (state, name) = (state.clone(), artifact_name.clone());
            std::thread::spawn(move || {
                let _ = answer(stream, &state, &name);
            });
        }
    });
}

fn answer(mut s: TcpStream, state: &Mutex<Status>, artifact_name: &str) -> std::io::Result<()> {
    s.set_read_timeout(Some(Duration::from_secs(5)))?;
    let mut buf = Vec::new();
    let mut chunk = [0u8; 2048];
    while !buf.windows(4).any(|w| w == b"\r\n\r\n") && buf.len() < 16 * 1024 {
        let n = s.read(&mut chunk)?;
        if n == 0 {
            break;
        }
        buf.extend_from_slice(&chunk[..n]);
    }
    let head = String::from_utf8_lossy(&buf);
    let mut parts = head.lines().next().unwrap_or("").split_whitespace();
    let (method, target) = (parts.next().unwrap_or(""), parts.next().unwrap_or("/"));
    let path = target.split(['?', '#']).next().unwrap_or("/");
    let send = |s: &mut TcpStream, code: &str, ctype: &str, body: &[u8]| -> std::io::Result<()> {
        write!(s, "HTTP/1.1 {code}\r\nContent-Type: {ctype}\r\nContent-Length: {}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n", body.len())?;
        if method != "HEAD" {
            s.write_all(body)?;
        }
        s.flush()
    };
    // the data API: data/users.json is /api/users (GET, POST, PUT, PATCH, DELETE), saved to the file; the same in agui start
    if artifact_name == ROUTES && path.starts_with(crate::data::PREFIX) && (crate::data::serves(std::path::Path::new("."), path) || crate::markdown::serves(std::path::Path::new("."), path)) {
        let body = read_body(&mut s, &buf, &head)?;
        if let Some((code, bytes)) = crate::data::handle(std::path::Path::new("."), method, target, &body) {
            return send(&mut s, code, "application/json", &bytes);
        }
    }
    // agui.json "proxy": {"/api": "http://localhost:8787"}: the project's own server answers these addresses, so a page calls
    // "/api/users" in agui dev the same way it does when that server hosts the built site
    if artifact_name == ROUTES {
        if let Some(target) = proxy_target(std::path::Path::new("."), path) {
            let url = format!("{}{}", target.trim_end_matches('/'), target_path(target_of(&head), path));
            let body = read_body(&mut s, &buf, &head)?;
            let (code, ctype, bytes) = forward(method, &url, &head, &body);
            write!(s, "HTTP/1.1 {code}\r\nContent-Type: {ctype}\r\nContent-Length: {}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n", bytes.len())?;
            s.write_all(&bytes)?;
            return s.flush();
        }
    }
    // the screen editor (POST only): what can be added (the registry), and the changes, written to the project's files
    if method == "POST" && (path == "/__agui/editor" || path == "/__agui/edit" || path == "/__agui/source") {
        let body = read_body(&mut s, &buf, &head)?;
        if !crate::edit::allowed(&head, |h, n| header(h, n).map(String::from)) {
            return send(&mut s, "403 Forbidden", "application/json", br#"{"ok":false,"error":"only the page agui dev serves can edit this project"}"#);
        }
        let answer = if path == "/__agui/editor" {
            editor_info()
        } else if path == "/__agui/source" {
            match serde_json::from_slice::<serde_json::Value>(&body).unwrap_or_default()["path"].as_str() {
                Some(at) => page_source(artifact_name, at),
                None => serde_json::json!({"ok": false, "error": "give path: the address of a page, like {\"path\": \"/about\"}"}),
            }
        } else {
            match serde_json::from_slice::<serde_json::Value>(&body) {
                Ok(req) => crate::edit::handle(std::path::Path::new("."), &req),
                Err(e) => serde_json::json!({"ok": false, "error": format!("not JSON: {e}")}),
            }
        };
        return send(&mut s, "200 OK", "application/json", answer.to_string().as_bytes());
    }
    if method != "GET" && method != "HEAD" {
        // read what the request sent first: closing with unread bytes resets the connection (Linux), and the client never
        // gets the answer
        let _ = read_body(&mut s, &buf, &head);
        return send(&mut s, "405 Method Not Allowed", "text/plain; charset=utf-8", b"only GET and HEAD");
    }
    if path == "/" || path == "/index.html" {
        // made for each request: the theme in agui.json may have changed
        return send(&mut s, "200 OK", "text/html; charset=utf-8", dev_page(state, artifact_name, path).as_bytes());
    }
    if artifact_name == ROUTES {
        if path == "/routes.json" {
            let routes = state.lock().unwrap().routes.clone().unwrap_or_else(|| "{}".into());
            return send(&mut s, "200 OK", "application/json", routes.as_bytes());
        }
        if let Some(rel) = path.strip_prefix('/').filter(|p| p.starts_with("pages/")) {
            let art = state.lock().unwrap().pages.get(rel).cloned();
            return match art {
                Some(a) => send(&mut s, "200 OK", "application/json", a.as_bytes()),
                None => send(&mut s, "404 Not Found", "text/plain; charset=utf-8", b"no good build of this page yet: fix the errors shown in the terminal"),
            };
        }
    }
    if path == "/__agui/events" {
        return events(s, state);
    }
    if path == "/__agui/devtools.js" {
        return send(&mut s, "200 OK", "text/javascript; charset=utf-8", DEVTOOLS);
    }

    if path == "/__agui/status" {
        let st = state.lock().unwrap();
        let body = serde_json::json!({ "version": st.version, "ok": st.ok, "report": st.report, "agui": env!("CARGO_PKG_VERSION") }).to_string();
        return send(&mut s, "200 OK", "application/json", body.as_bytes());
    }
    if path.strip_prefix('/') == Some(artifact_name) {
        let art = state.lock().unwrap().artifact.clone();
        return match art {
            Some(a) => send(&mut s, "200 OK", "application/json", a.as_bytes()),
            None => send(&mut s, "404 Not Found", "text/plain; charset=utf-8", b"no good build yet: fix the errors shown in the terminal"),
        };
    }
    if let Some((_, ctype, bytes)) = asset_at(path) {
        return send(&mut s, "200 OK", ctype, bytes);
    }
    let here = std::path::Path::new(".");
    if path == "/tailwind.css" {
        return send(&mut s, "200 OK", "text/css; charset=utf-8", crate::tailwind::css(here).as_bytes());
    }
    if artifact_name == ROUTES {
        if path == "/styles.css" {
            let css = std::fs::read(crate::pages::styles_file(here)).unwrap_or_default();
            return send(&mut s, "200 OK", "text/css; charset=utf-8", &css);
        }
    }
    if let Some(bytes) = public_file(&crate::pages::public_dir(here), path) {
        return send(&mut s, "200 OK", content_type(path), &bytes);
    }
    if artifact_name == ROUTES && path == "/search.json" {
        let (table, pages) = { let st = state.lock().unwrap(); (st.routes.clone().unwrap_or_default(), st.pages.clone()) };
        return send(&mut s, "200 OK", "application/json", dev_search(&table, &pages).as_bytes());
    }
    // any other address without a file extension is a page of the site: the page script picks it from the routes
    if artifact_name == ROUTES && !path.rsplit('/').next().unwrap_or("").contains('.') && !path.starts_with("/__agui/") {
        let known = head_at(state.lock().unwrap().routes.as_deref().unwrap_or("{}"), path).1.is_some();
        return send(&mut s, if known { "200 OK" } else { "404 Not Found" }, "text/html; charset=utf-8", dev_page(state, artifact_name, path).as_bytes());
    }
    send(&mut s, "404 Not Found", "text/plain; charset=utf-8", b"not found")
}

/// The text of /search.json (see search.rs).
fn search_list(pages: &[serde_json::Value]) -> String {
    stamped(&format!("{{\"note\":\"{WRITTEN}\",\"pages\":{}}}", serde_json::Value::from(pages)))
}

/// The same in `agui dev`, made when a page asks for it.
fn dev_search(routes_json: &str, pages: &std::collections::BTreeMap<String, String>) -> String {
    let table: serde_json::Value = serde_json::from_str(routes_json).unwrap_or_default();
    let list: Vec<serde_json::Value> = table["routes"].as_object().into_iter().flatten().filter(|(r, _)| *r != crate::pages::MISSING).filter_map(|(r, a)| {
        let said = agui_runtime::ssr::render_words(pages.get(a.as_str()?)?).ok()?.html;
        Some(crate::search::entry(r, &crate::pages::Head::from_json(&table["meta"][r]), &said))
    }).collect();
    search_list(&list)
}

/// The file of the page at an address, for the developer tools: as it is, and in TextDSL.
fn page_source(artifact_name: &str, path: &str) -> serde_json::Value {
    let here = std::path::Path::new(".");
    let no = |e: String| serde_json::json!({ "ok": false, "error": e });
    let file = if artifact_name == ROUTES {
        let route = if path == "/index.html" { "/".into() } else { format!("/{}", path.trim_matches('/')) };
        match crate::pages::discover_some(here).map(|(all, _)| all.into_iter().find(|p| p.route == route)) {
            Ok(Some(p)) => p.file,
            Ok(None) => return no(format!("There is no page at {path}.")),
            Err(e) => return no(e),
        }
    } else {
        match crate::scaffold::config() {
            Ok(p) => std::path::PathBuf::from(p.doc),
            Err(e) => return no(e),
        }
    };
    let name = crate::pages::label(here, &file);
    // a link among the pages may lead to another file of this computer (.env, agui.json): that one is not shown
    if let (Ok(real), Ok(home)) = (file.canonicalize(), crate::pages::dir(here).canonicalize().or_else(|_| here.canonicalize())) {
        let elsewhere = artifact_name == ROUTES && !real.starts_with(&home);
        if elsewhere || real.extension().is_none_or(|x| x != "json") || real.file_name().is_some_and(|f| f == "agui.json") {
            return no(if real.extension().is_some_and(|x| x == "md") && !elsewhere { format!("{name} is written in Markdown: open it in your editor.") } else { format!("{name} is not a page of this project (a link to another file?): it is not shown here.") });
        }
    }
    match std::fs::read_to_string(&file) {
        Err(e) => no(format!("Cannot read {name}: {e}")),
        Ok(json) => {
            let dsl = crate::mcp::lines_of(&json, &name).ok();
            let why = match (&dsl, serde_json::from_str::<serde_json::Value>(&json)) {
                (Some(_), _) => String::new(),
                (None, Err(e)) => format!("{name} is not valid JSON ({e}). Mend it to see it as TextDSL."),
                (None, Ok(_)) => "This page has something TextDSL has no word for, or a mistake. See it as JSON.".into(),
            };
            serde_json::json!({ "ok": true, "file": name, "json": json, "dsl": dsl, "why": why })
        }
    }
}

/// The page `agui dev` serves at an address, with that page's title.
fn dev_page(state: &Mutex<Status>, artifact_name: &str, path: &str) -> String {
    let head = if artifact_name == ROUTES {
        head_at(state.lock().unwrap().routes.as_deref().unwrap_or("{}"), path).0
    } else {
        crate::scaffold::config().map(|p| crate::pages::head_of_document(std::path::Path::new(&p.doc))).unwrap_or_else(|_| crate::pages::Head::from_json(&serde_json::Value::Null))
    };
    with_head(&page(artifact_name, true), &head, None)
}

/// `agui start`: the built site (the out folder) and the data API, for running the app for real. One thread per connection.
pub fn start(listener: TcpListener, project: std::path::PathBuf, out: std::path::PathBuf, edit: bool) {
    // the runtime and the kit compressed before the first visitor asks (brotli at its best takes a moment for the wasm)
    let warm = out.join("agui").join(asset_version());
    std::thread::spawn(move || {
        for (rel, ctype, _) in assets() {
            if let (Some(rest), true) = (rel.strip_prefix("agui/"), compressible(ctype)) {
                if let Ok(bytes) = std::fs::read(warm.join(rest)) {
                    let tag = etag(&bytes);
                    for enc in ["br", "gzip"] {
                        packed(&tag, enc, &bytes);
                    }
                }
            }
        }
    });
    for stream in listener.incoming().flatten() {
        let (project, out) = (project.clone(), out.clone());
        std::thread::spawn(move || {
            // keep-alive: the browser sends its next GET on the same connection (a page asks for about 60 files), until it
            // closes it, sends something else, or stays quiet for 10 s
            while let Ok(s) = stream.try_clone() {
                if !matches!(answer_start(s, &project, &out, edit), Ok(true)) {
                    break;
                }
            }
        });
    }
}

/// `agui start --edit`: the pages' artifacts with their source pointers, for logged-in editors (every visitor gets dist/).
static EDIT_ARTS: Mutex<Vec<(String, String)>> = Mutex::new(Vec::new());

pub fn set_edit_artifacts(arts: Vec<(String, String)>) {
    *EDIT_ARTS.lock().unwrap() = arts;
}

/// The script `agui start --edit` adds to its pages: an editor (who logged in) gets the editor; nobody else loads anything.
const EDIT_SCRIPT: &str = r#"// agui start --edit: a person who logged in at /__agui/login changes the site here
if (document.cookie.split("; ").includes("agui_editing=1")) {
  (await import("/__agui/devtools.js")).attach({ getApp: () => app, editOnly: true, token: "session", reload: () => { fresh = true; return show(); } });
}"#;

/// A page of the site as `agui start --edit` serves it: the built page (a save builds it again), with the editor's loader.
fn page_edit(out: &std::path::Path, path: &str) -> String {
    let routes = std::fs::read_to_string(out.join("routes.json")).unwrap_or_default();
    let (head, route) = head_at(&routes, path);
    let built = route.as_deref().and_then(|r| std::fs::read_to_string(out.join(r.trim_start_matches('/')).join("index.html")).ok());
    with_editor(&built.unwrap_or_else(|| with_head(&page(ROUTES, false), &head, None)))
}

/// A page with the loader of the screen editor at the end of its own script.
fn with_editor(html: &str) -> String {
    // (the end of the page's own script: the project's scripts may come after it)
    match html.find(PAGE_SCRIPT).and_then(|i| html[i..].find("</script>").map(|e| i + e)) {
        Some(i) => format!("{}{EDIT_SCRIPT}\n{}", &html[..i], &html[i..]),
        None => html.to_string(),
    }
}

/// How the page's own script starts.
const PAGE_SCRIPT: &str = "<script type=\"module\">\nimport { mount,";

const LOGIN_PAGE: &str = r#"<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Edit the site</title>
<link rel="icon" href="/agui/icon.png">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0e0a0c;color:#e5e7eb;font:15px/1.5 ui-sans-serif,system-ui,sans-serif}
form{width:min(340px,90vw);padding:28px;border:1px solid #2e262b;border-radius:8px;background:#1b1519}h1{font-size:18px;margin:0 0 4px}p{margin:0 0 16px;color:#9ca3af;font-size:13px}
input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:5px;border:1px solid #3a3e45;background:#26282c;color:#fff;font:inherit}button{margin-top:12px;width:100%;padding:10px;border:0;border-radius:5px;background:#6d5bd0;color:#fff;font:600 14px ui-sans-serif,system-ui,sans-serif;cursor:pointer}
.err{color:#fca5a5;font-size:13px;margin-top:10px;min-height:20px}</style></head>
<body><form id="f"><h1>Edit the site</h1><p>Log in to change this site's pages.</p>
<input id="pw" type="password" placeholder="Password" autocomplete="current-password" autofocus><button>Log in</button><div class="err" id="err"></div></form>
<script>f.onsubmit=async(e)=>{e.preventDefault();err.textContent="";const r=await fetch("/__agui/login",{method:"POST",headers:{"content-type":"application/json","x-agui-edit":"1"},body:JSON.stringify({password:pw.value})});const a=await r.json().catch(()=>({}));if(a.ok)location.assign("/");else err.textContent=a.error||"refused";};</script>
</body></html>"#;

/// What a browser may get compressed: text, JavaScript, JSON, wasm, SVG.
fn compressible(ctype: &str) -> bool {
    ctype.starts_with("text/") || ctype.contains("javascript") || ctype.contains("json") || ctype.contains("wasm") || ctype.contains("svg") || ctype.contains("xml")
}

/// The compression the browser takes: brotli, else gzip (an `Accept-Encoding` value with `q=0` is refused).
fn encoding(head: &str) -> Option<&'static str> {
    let accept = header(head, "accept-encoding")?.to_ascii_lowercase();
    let takes = |name: &str| accept.split(',').any(|t| {
        let mut parts = t.split(';');
        parts.next().map(str::trim) == Some(name) && !parts.any(|q| matches!(q.trim(), "q=0" | "q=0.0" | "q=0.00" | "q=0.000"))
    });
    if takes("br") { Some("br") } else if takes("gzip") { Some("gzip") } else { None }
}

/// The ETag of a body: its hash.
fn etag(bytes: &[u8]) -> String {
    use sha2::{Digest, Sha256};
    let hex: String = Sha256::digest(bytes).iter().take(8).map(|b| format!("{b:02x}")).collect();
    format!("\"{hex}\"")
}

fn compress(enc: &str, bytes: &[u8], best: bool) -> Vec<u8> {
    use std::io::Write as _;
    if enc == "br" {
        let mut out = Vec::new();
        {
            let mut w = brotli::CompressorWriter::new(&mut out, 4096, if best { 11 } else { 5 }, 22);
            let _ = w.write_all(bytes);
        }
        out
    } else {
        let mut w = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::new(if best { 9 } else { 6 }));
        let _ = w.write_all(bytes);
        w.finish().unwrap_or_default()
    }
}

/// A file compressed at its best, made once per content (by ETag) and kept while agui start runs.
fn packed(tag: &str, enc: &'static str, bytes: &[u8]) -> Arc<Vec<u8>> {
    static PACKED: Mutex<Vec<(String, &'static str, Arc<Vec<u8>>)>> = Mutex::new(Vec::new());
    if let Some((_, _, b)) = PACKED.lock().unwrap().iter().find(|(t, e, _)| t == tag && *e == enc) {
        return b.clone();
    }
    let b = Arc::new(compress(enc, bytes, true));
    let mut all = PACKED.lock().unwrap();
    if all.len() > 2000 {
        all.clear(); // a site whose files keep changing: start again rather than grow
    }
    all.push((tag.to_string(), enc, b.clone()));
    b
}

/// An answer of `agui start`. A file (`cache` is not `no-store`) gets an ETag, and a 304 with no body when the browser
/// sends that ETag back; a body over 1 KB that compresses goes as brotli or gzip when the browser takes it.
#[allow(clippy::too_many_arguments)]
fn send_start(s: &mut TcpStream, head: &str, method: &str, code: &str, ctype: &str, body: &[u8], cache: &str, keep: bool) -> std::io::Result<()> {
    let conn = if keep { "keep-alive" } else { "close" };
    let file = code == "200 OK" && cache != "no-store";
    let tag = if file { Some(etag(body)) } else { None };
    let mut extra = String::new();
    if let Some(t) = &tag {
        extra.push_str(&format!("ETag: {t}\r\n"));
        if header(head, "if-none-match").is_some_and(|v| v.split(',').any(|x| x.trim().trim_start_matches("W/") == t)) {
            write!(s, "HTTP/1.1 304 Not Modified\r\nCache-Control: {cache}\r\n{extra}Connection: {conn}\r\n\r\n")?;
            return s.flush();
        }
    }
    let squeeze = compressible(ctype) && body.len() >= 1024;
    if squeeze {
        extra.push_str("Vary: Accept-Encoding\r\n");
    }
    let enc = if squeeze { encoding(head) } else { None };
    let packed_body;
    let out: &[u8] = match (enc, &tag) {
        (Some(e), Some(t)) => {
            packed_body = packed(t, e, body);
            &packed_body
        }
        (Some(e), None) => {
            packed_body = Arc::new(compress(e, body, false));
            &packed_body
        }
        (None, _) => body,
    };
    if let Some(e) = enc {
        extra.push_str(&format!("Content-Encoding: {e}\r\n"));
    }
    write!(s, "HTTP/1.1 {code}\r\nContent-Type: {ctype}\r\nContent-Length: {}\r\nCache-Control: {cache}\r\nX-Content-Type-Options: nosniff\r\n{extra}Connection: {conn}\r\n\r\n", out.len())?;
    if method != "HEAD" {
        s.write_all(out)?;
    }
    s.flush()
}

/// The cache of a file of a built site: the runtime and the kit at their version's address for good, the rest asked again
/// each time (a 304 when it did not change).
fn file_cache(path: &str) -> &'static str {
    let versioned = path.strip_prefix("/agui/").is_some_and(|r| r.starts_with(asset_version()) && r[asset_version().len()..].starts_with('/'));
    if versioned { "public, max-age=31536000, immutable" } else { "no-cache" }
}

/// Answers one request of `agui start`. True when the connection stays open for the next one (keep-alive).
fn answer_start(s: TcpStream, project: &std::path::Path, out: &std::path::Path, edit: bool) -> std::io::Result<bool> {
    let keep = std::cell::Cell::new(false);
    answer_one(s, project, out, edit, &keep)?;
    Ok(keep.get())
}

fn answer_one(mut s: TcpStream, project: &std::path::Path, out: &std::path::Path, edit: bool, kept: &std::cell::Cell<bool>) -> std::io::Result<()> {
    s.set_read_timeout(Some(Duration::from_secs(10)))?;
    let mut buf = Vec::new();
    let mut chunk = [0u8; 2048];
    while !buf.windows(4).any(|w| w == b"\r\n\r\n") && buf.len() < 16 * 1024 {
        let n = s.read(&mut chunk)?;
        if n == 0 {
            break;
        }
        buf.extend_from_slice(&chunk[..n]);
    }
    if buf.is_empty() {
        return Ok(()); // the browser closed the connection
    }
    let head = String::from_utf8_lossy(&buf).to_string();
    let mut parts = head.lines().next().unwrap_or("").split_whitespace();
    let (method, target) = (parts.next().unwrap_or("").to_string(), parts.next().unwrap_or("/").to_string());
    let version = parts.next().unwrap_or("");
    let path = target.split(['?', '#']).next().unwrap_or("/").to_string();
    // the connection stays open after a GET or HEAD with nothing after its head (HTTP/1.1, no "Connection: close")
    let head_end = buf.windows(4).position(|w| w == b"\r\n\r\n").map(|i| i + 4);
    let keep = matches!(method.as_str(), "GET" | "HEAD")
        && version == "HTTP/1.1"
        && head_end == Some(buf.len())
        && !header(&head, "connection").is_some_and(|c| c.eq_ignore_ascii_case("close"));
    let send = |s: &mut TcpStream, code: &str, ctype: &str, body: &[u8], cache: &str| {
        kept.set(keep);
        send_start(s, &head, &method, code, ctype, body, cache, keep)
    };
    if path.starts_with(crate::data::PREFIX) && (crate::data::serves(project, &path) || crate::markdown::serves(project, &path)) {
        let body = read_body(&mut s, &buf, &head)?;
        if let Some((code, bytes)) = crate::data::handle(project, &method, &target, &body) {
            return send(&mut s, code, "application/json", &bytes, "no-store");
        }
    }
    // --edit: the login, the editor and its changes, for people who know the edit password
    let hdr = |h: &str, n: &str| header(h, n).map(String::from);
    if edit && path.starts_with("/__agui/") {
        let body = if method == "POST" { read_body(&mut s, &buf, &head)? } else { vec![] };
        let json = |s: &mut TcpStream, code: &str, v: serde_json::Value, cookies: &[String]| -> std::io::Result<()> {
            let b = v.to_string();
            let set: String = cookies.iter().map(|c| format!("Set-Cookie: {c}\r\n")).collect();
            write!(s, "HTTP/1.1 {code}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\n{set}Connection: close\r\n\r\n", b.len())?;
            s.write_all(b.as_bytes())?;
            s.flush()
        };
        // a cookie marked Secure when the site is reached over https (through a proxy that says so)
        let secure = if hdr(&head, "x-forwarded-proto").as_deref() == Some("https") { "; Secure" } else { "" };
        match (method.as_str(), path.as_str()) {
            ("GET", "/__agui/login") => return send(&mut s, "200 OK", "text/html; charset=utf-8", LOGIN_PAGE.as_bytes(), "no-store"),
            ("POST", "/__agui/login") => {
                if hdr(&head, "x-agui-edit").is_none() {
                    return json(&mut s, "403 Forbidden", serde_json::json!({"ok": false, "error": "log in from the login page"}), &[]);
                }
                let given = serde_json::from_slice::<serde_json::Value>(&body).ok().and_then(|v| v.get("password").and_then(|p| p.as_str()).map(String::from)).unwrap_or_default();
                return match crate::edit::login(&given) {
                    Ok(session) => json(&mut s, "200 OK", serde_json::json!({"ok": true}), &[format!("agui_edit={session}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200{secure}"), format!("agui_editing=1; Path=/; SameSite=Strict; Max-Age=43200{secure}")]),
                    Err(e) => json(&mut s, "403 Forbidden", serde_json::json!({"ok": false, "error": e}), &[]),
                };
            }
            ("POST", "/__agui/logout") => {
                crate::edit::logout(&head, hdr);
                return json(&mut s, "200 OK", serde_json::json!({"ok": true}), &["agui_edit=; Path=/; Max-Age=0".into(), "agui_editing=; Path=/; Max-Age=0".into()]);
            }
            ("GET", "/__agui/devtools.js") => return send(&mut s, "200 OK", "text/javascript; charset=utf-8", DEVTOOLS, "no-store"),
            ("POST", "/__agui/editor" | "/__agui/edit") => {
                if !crate::edit::session_ok(&head, hdr, true) {
                    return json(&mut s, "403 Forbidden", serde_json::json!({"ok": false, "error": "log in again at /__agui/login"}), &["agui_editing=; Path=/; Max-Age=0".into()]);
                }
                let mut answer = if path == "/__agui/editor" {
                    editor_info()
                } else {
                    match serde_json::from_slice::<serde_json::Value>(&body) {
                        Ok(req) => {
                            let mut a = crate::edit::handle(project, &req);
                            // a change was written: the site is built again, for every visitor
                            let changed = a.get("ok") == Some(&serde_json::Value::Bool(true)) && req.get("op").and_then(|o| o.as_str()) != Some("node");
                            if changed {
                                let _build = crate::scaffold::BUILD_LOCK.lock().unwrap_or_else(|e| e.into_inner());
                                match crate::scaffold::build_for_edit() {
                                    Ok(arts) => set_edit_artifacts(arts),
                                    Err(e) => {
                                        eprintln!("agui: {e}");
                                        a["notBuilt"] = e.into();
                                    }
                                }
                            }
                            a
                        }
                        Err(e) => serde_json::json!({"ok": false, "error": format!("not JSON: {e}")}),
                    }
                };
                if path == "/__agui/editor" {
                    answer["edit"] = serde_json::json!("start");
                }
                return json(&mut s, "200 OK", answer, &[]);
            }
            _ => {}
        }
    }
    // an editor's page reads the artifacts with their source pointers
    if edit && path.starts_with("/pages/") && crate::edit::session_ok(&head, hdr, false) {
        if let Some((_, a)) = EDIT_ARTS.lock().unwrap().iter().find(|(name, _)| format!("/{name}") == path) {
            return send(&mut s, "200 OK", "application/json", a.as_bytes(), "no-store");
        }
    }
    if method != "GET" && method != "HEAD" {
        let _ = read_body(&mut s, &buf, &head); // unread bytes would reset the connection before the answer arrives
        return send(&mut s, "405 Method Not Allowed", "text/plain; charset=utf-8", b"only GET and HEAD", "no-store");
    }
    // a file of the site; an address without an extension is a page: <route>/index.html, else index.html (the page script
    // shows "not found" for a route it does not know)
    let last = path.rsplit('/').next().unwrap_or("");
    if last.contains('.') {
        return match public_file(out, &path) {
            Some(bytes) => send(&mut s, "200 OK", content_type(&path), &bytes, file_cache(&path)),
            None => send(&mut s, "404 Not Found", "text/plain; charset=utf-8", b"not found", "no-store"),
        };
    }
    let route = path.trim_end_matches('/');
    let page = if route.is_empty() { None } else { public_file(out, &format!("{route}/index.html")) };
    if page.is_none() && !route.is_empty() {
        // no such page: the site's own 404.html (from public/, else the one agui build writes)
        let html = std::fs::read(out.join("404.html")).ok();
        // (the editor is there too: this page is changed like any other, at /404)
        let html = if edit { html.map(|h| String::from_utf8(h).map(|t| with_editor(&t).into_bytes()).unwrap_or_else(|e| e.into_bytes())) } else { html };
        let ctype = if html.is_some() { "text/html; charset=utf-8" } else { "text/plain; charset=utf-8" };
        return send(&mut s, "404 Not Found", ctype, html.as_deref().unwrap_or(b"not found"), "no-store");
    }
    match page.or_else(|| std::fs::read(out.join("index.html")).ok()) {
        Some(_) if edit => send(&mut s, "200 OK", "text/html; charset=utf-8", page_edit(out, &path).as_bytes(), "no-store"),
        Some(html) => send(&mut s, "200 OK", "text/html; charset=utf-8", &html, "no-cache"),
        None => send(&mut s, "404 Not Found", "text/plain; charset=utf-8", b"no site built: run agui build", "no-store"),
    }
}

/// Live reload: a Server-Sent Events stream that sends the build state now and after every build (a comment every 15 s keeps
/// the connection open). Ends when the page goes away.
fn events(mut s: TcpStream, state: &Mutex<Status>) -> std::io::Result<()> {
    write!(s, "HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-store\r\nConnection: keep-alive\r\n\r\nretry: 1000\n\n")?;
    let mut sent: Option<u64> = None;
    let mut quiet = std::time::Instant::now();
    loop {
        let msg = {
            let st = state.lock().unwrap();
            (sent != Some(st.version)).then(|| (st.version, serde_json::json!({ "version": st.version, "ok": st.ok, "report": st.report }).to_string()))
        };
        if let Some((v, body)) = msg {
            write!(s, "data: {body}\n\n")?;
            s.flush()?;
            sent = Some(v);
            quiet = std::time::Instant::now();
        } else if quiet.elapsed() > Duration::from_secs(15) {
            s.write_all(b": ping\n\n")?;
            s.flush()?;
            quiet = std::time::Instant::now();
        }
        std::thread::sleep(Duration::from_millis(100));
    }
}

/// The server that answers `path`, from agui.json "proxy" (`{"/api": "http://localhost:8787"}`): the longest prefix that is the
/// whole path or is followed by `/`.
pub fn proxy_target(project: &std::path::Path, path: &str) -> Option<String> {
    let cfg = crate::pages::config(project);
    let map = cfg.get("proxy")?.as_object()?;
    map.iter()
        .filter(|(prefix, to)| {
            let p = prefix.trim_end_matches('/');
            !p.is_empty() && to.as_str().is_some_and(|t| t.starts_with("http://") || t.starts_with("https://")) && (path == p || path.starts_with(&format!("{p}/")))
        })
        .max_by_key(|(prefix, _)| prefix.len())
        .and_then(|(_, to)| to.as_str().map(String::from))
}

/// The request line's target: `/api/users?q=1`.
fn target_of(head: &str) -> &str {
    head.lines().next().and_then(|l| l.split_whitespace().nth(1)).unwrap_or("/")
}

/// The path and query to send on (the fragment never reaches a server).
fn target_path<'a>(target: &'a str, path: &'a str) -> &'a str {
    if target.starts_with('/') { target.split('#').next().unwrap_or(path) } else { path }
}

/// The request body: what came with the head, then the rest up to Content-Length (at most 10 MB).
fn read_body(s: &mut TcpStream, buf: &[u8], head: &str) -> std::io::Result<Vec<u8>> {
    let Some(end) = buf.windows(4).position(|w| w == b"\r\n\r\n") else { return Ok(vec![]) };
    let len = header(head, "content-length").and_then(|v| v.parse::<usize>().ok()).unwrap_or(0).min(10 << 20);
    let mut body = buf[end + 4..].to_vec();
    let mut chunk = [0u8; 8192];
    while body.len() < len {
        let n = s.read(&mut chunk)?;
        if n == 0 {
            break;
        }
        body.extend_from_slice(&chunk[..n]);
    }
    body.truncate(len);
    Ok(body)
}

fn header<'a>(head: &'a str, name: &str) -> Option<&'a str> {
    head.lines().skip(1).take_while(|l| !l.is_empty()).find_map(|l| {
        let (k, v) = l.split_once(':')?;
        k.trim().eq_ignore_ascii_case(name).then(|| v.trim())
    })
}

/// Sends the request on and returns the answer: status line, content type, body. A server that does not answer is a 502
/// that says how to start it.
fn forward(method: &str, url: &str, head: &str, body: &[u8]) -> (String, String, Vec<u8>) {
    let agent = ureq::AgentBuilder::new().timeout(Duration::from_secs(30)).redirects(0).build();
    let mut req = agent.request(method, url);
    for h in ["content-type", "accept", "authorization", "cookie"] {
        if let Some(v) = header(head, h) {
            req = req.set(h, v);
        }
    }
    let res = if body.is_empty() && (method == "GET" || method == "HEAD" || method == "DELETE") { req.call() } else { req.send_bytes(body) };
    let resp = match res {
        Ok(r) => r,
        Err(ureq::Error::Status(_, r)) => r,
        Err(e) => {
            let msg = format!("the server for this address does not answer ({url}): {e}. Start it next to agui dev, or serve the data from data/<name>.json with no server (see agui --help, data)");
            return ("502 Bad Gateway".into(), "text/plain; charset=utf-8".into(), msg.into_bytes());
        }
    };
    let code = format!("{} {}", resp.status(), resp.status_text());
    let ctype = resp.header("content-type").unwrap_or("application/octet-stream").to_string();
    let mut bytes = vec![];
    let _ = resp.into_reader().take(50 << 20).read_to_end(&mut bytes);
    (code, ctype, bytes)
}

/// `agui build` in a project: the page, the artifact and the runtime in one folder that any static server can host.
pub fn write_site(dir: &std::path::Path, artifact_name: &str, artifact: &str, head: &crate::pages::Head) -> Result<usize, String> {
    let w = |rel: &str, bytes: &[u8]| -> Result<usize, String> {
        let p = dir.join(rel);
        if let Some(parent) = p.parent() {
            std::fs::create_dir_all(parent).map_err(|e| format!("cannot create {}: {e}", parent.display()))?;
        }
        unlink(&p)?;
        std::fs::write(&p, bytes).map_err(|e| format!("cannot write {}: {e}", p.display()))?;
        Ok(bytes.len())
    };
    let here = std::path::Path::new(".");
    let url = crate::pages::site_url(here)?;
    // public/ first, so the files AGUI writes win over one with the same name
    let mut total = add_public(here, dir)?;
    let html = with_head(&page(artifact_name, false), head, url.as_deref().map(|u| (u, "/")));
    let first = crate::look::first_html(&[artifact]).pop().unwrap_or_default();
    let page_html = crate::preload::with_links(&with_first(&html, &first), &crate::preload::links_one(artifact_name, serde_json::from_str(artifact).ok().as_ref()));
    total += w("index.html", page_html.as_bytes())?;
    total += w(artifact_name, artifact.as_bytes())?;
    total += w("tailwind.css", crate::tailwind::css(here).as_bytes())?;
    total += write_assets(dir)?;
    Ok(total)
}

/// A file of public/ for an address (`/logo.png`, `/img/a.jpg`), never outside the folder.
fn public_file(public: &std::path::Path, path: &str) -> Option<Vec<u8>> {
    let rel = path.trim_start_matches('/');
    if rel.is_empty() || rel.split('/').any(|c| c.is_empty() || c == "." || c == ".." || c.starts_with('.')) || rel.contains('\\') || rel.contains('%') {
        return None;
    }
    let base = std::fs::canonicalize(public).ok()?;
    let file = std::fs::canonicalize(base.join(rel)).ok()?;
    if !file.starts_with(&base) || !file.is_file() {
        return None;
    }
    std::fs::read(file).ok()
}

fn content_type(path: &str) -> &'static str {
    match path.rsplit('.').next().unwrap_or("").to_ascii_lowercase().as_str() {
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "avif" => "image/avif",
        "svg" => "image/svg+xml",
        "ico" => "image/x-icon",
        "css" => "text/css; charset=utf-8",
        "js" | "mjs" => "text/javascript; charset=utf-8",
        "json" => "application/json",
        // a browser compiles wasm while it downloads only when it is sent as application/wasm
        "wasm" => "application/wasm",
        "xml" => "application/xml",
        "txt" => "text/plain; charset=utf-8",
        "html" => "text/html; charset=utf-8",
        "woff2" => "font/woff2",
        "woff" => "font/woff",
        "pdf" => "application/pdf",
        "mp4" => "video/mp4",
        "webm" => "video/webm",
        "mp3" => "audio/mpeg",
        _ => "application/octet-stream",
    }
}

/// Puts the files of public/ in the site folder. Not when one folder is in the other, or the site folder is the project: a
/// copy would empty the person's files or write over them. Returns the bytes copied.
fn add_public(project: &std::path::Path, dir: &std::path::Path) -> Result<usize, String> {
    std::fs::create_dir_all(dir).map_err(|e| format!("cannot create {}: {e}", dir.display()))?;
    let public = crate::pages::public_dir(project);
    let real = |p: &std::path::Path| std::fs::canonicalize(p).map_err(|e| format!("cannot read {}: {e}", p.display()));
    if !public.is_dir() {
        return Ok(0);
    }
    let (from, to, home) = (real(&public)?, real(dir)?, real(project)?);
    if from == to {
        return Ok(0); // they are there already
    }
    // the folders the project is written in: its pages, shared files, data and registry
    let registry = crate::pages::config(project).get("registry").and_then(|r| r.as_str()).and_then(|r| std::path::Path::new(r).parent().map(|d| project.join(d)));
    let sources = [Some(project.join("src")), Some(crate::pages::dir(project)), Some(crate::data::dir(project)), registry];
    let in_sources = sources.into_iter().flatten().filter_map(|d| std::fs::canonicalize(d).ok()).any(|d| d != home && to.starts_with(d));
    if from.starts_with(&to) || to.starts_with(&from) || home.starts_with(&to) || in_sources {
        eprintln!("note: the files of {} were not copied: the site's folder ({}) is not apart from the project's files. Give the site its own folder in agui.json, like \"out\": \"dist/ui.artifact.json\"", public.display(), dir.display());
        return Ok(0);
    }
    copy_public(&from, &from, &to, &mut vec![from.clone()])
}

/// Takes a link (or a second name of a file) out of the site folder before something is written there: writing through it would
/// change a file somewhere else.
fn unlink(dest: &std::path::Path) -> Result<(), String> {
    let Ok(m) = std::fs::symlink_metadata(dest) else { return Ok(()) };
    #[cfg(unix)]
    let shared = m.is_file() && std::os::unix::fs::MetadataExt::nlink(&m) > 1;
    #[cfg(not(unix))]
    let shared = false;
    if m.is_symlink() || shared {
        std::fs::remove_file(dest).map_err(|e| format!("cannot replace {}: {e}", dest.display()))?;
    }
    Ok(())
}

/// Copies a folder of public/ as it is, without hidden files and links that leave public/ (agui dev does not serve them either).
/// `open` is the real path of each folder being copied now: a link back to one of them would never end.
fn copy_public(base: &std::path::Path, from: &std::path::Path, to: &std::path::Path, open: &mut Vec<std::path::PathBuf>) -> Result<usize, String> {
    let mut total = 0;
    let Ok(rd) = std::fs::read_dir(from) else { return Ok(0) };
    for e in rd.flatten() {
        let p = e.path();
        let name = e.file_name();
        if name.to_string_lossy().starts_with('.') {
            continue;
        }
        let real = std::fs::canonicalize(&p).ok();
        let Some(real) = real.filter(|r| r.starts_with(base)) else {
            eprintln!("note: {} is a link to a place outside {}: not copied", p.display(), base.display());
            continue;
        };
        let dest = to.join(&name);
        unlink(&dest)?;
        if p.is_dir() {
            if open.contains(&real) {
                continue;
            }
            std::fs::create_dir_all(&dest).map_err(|e| format!("cannot create {}: {e}", dest.display()))?;
            open.push(real);
            total += copy_public(base, &p, &dest, open)?;
            open.pop();
        } else if p.is_file() {
            total += std::fs::copy(&p, &dest).map_err(|e| format!("cannot copy {}: {e}", p.display()))? as usize;
        }
    }
    Ok(total)
}

/// Takes the pages out of the site folder that the build before wrote and this one does not have: a page that was deleted, an item that
/// left its list. Only files that are a build's own pages.
fn remove_gone(dir: &std::path::Path, routes: &[String]) {
    let before: serde_json::Value = std::fs::read_to_string(dir.join("routes.json")).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
    for (route, art) in before["routes"].as_object().into_iter().flatten() {
        let segs: Vec<&str> = route.trim_start_matches('/').split('/').collect();
        // (the 404 page has no address of its own; an agui before this one gave it one)
        let gone = route == crate::pages::MISSING || !routes.contains(route);
        if !gone || segs.iter().any(|s| s.is_empty() || !s.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')) {
            continue;
        }
        let folder = dir.join(segs.join("/"));
        let page = folder.join("index.html");
        if std::fs::read_to_string(&page).is_ok_and(|t| t.contains(PAGE_SCRIPT)) && std::fs::remove_file(&page).is_ok() {
            let _ = std::fs::remove_dir(&folder); // (only when nothing else is in it)
        }
        if !routes.contains(route) && art.as_str() == Some(&format!("pages/{}.artifact.json", segs.join("/"))) {
            let _ = std::fs::remove_file(dir.join(format!("pages/{}.artifact.json", segs.join("/"))));
        }
    }
}

/// `agui build` in a project with pages: the same page at every route (`index.html`, `about/index.html`, ...) so any static
/// host serves /about without rewrite rules, the routes table, every page's artifact and the runtime. Returns bytes written.
pub fn write_site_pages(dir: &std::path::Path, routes: &[String], routes_json: &str, artifacts: &[(String, String)]) -> Result<usize, String> {
    let w = |rel: &str, bytes: &[u8]| -> Result<usize, String> {
        let p = dir.join(rel);
        if let Some(parent) = p.parent() {
            std::fs::create_dir_all(parent).map_err(|e| format!("cannot create {}: {e}", parent.display()))?;
        }
        unlink(&p)?;
        std::fs::write(&p, bytes).map_err(|e| format!("cannot write {}: {e}", p.display()))?;
        Ok(bytes.len())
    };
    let html = page(ROUTES, false);
    // public/ first, as it is, so the files AGUI writes win over one with the same name; the project's CSS at /styles.css
    // (empty when it has none, so the page's link is never a 404)
    let here = std::path::Path::new(".");
    remove_gone(dir, routes);
    let mut total = add_public(here, dir)?;
    // each route's page asks at once for what it needs (see preload.rs): its artifact, the runtime, the components it draws
    let table: serde_json::Value = serde_json::from_str(routes_json).unwrap_or_default();
    let url = crate::pages::site_url(here)?;
    let text_of = |r: &String| table["routes"][r.as_str()].as_str().and_then(|a| artifacts.iter().find(|(n, _)| n == a)).map(|(_, t)| t.as_str());
    let mut first = crate::look::first_html(&routes.iter().map(|r| text_of(r).unwrap_or("")).collect::<Vec<_>>()).into_iter();
    let (mut missing, mut found) = (None, vec![]);
    for r in routes {
        let first = first.next().unwrap_or_default();
        let head = crate::pages::Head::from_json(&table["meta"][r.as_str()]);
        let none = r == crate::pages::MISSING;
        let rel = if r == "/" { "index.html".to_string() } else { format!("{}/index.html", r.trim_start_matches('/')) };
        let art_rel = table["routes"][r.as_str()].as_str();
        let art = text_of(r).and_then(|t| serde_json::from_str::<serde_json::Value>(t).ok());
        let own = with_head(&html, &head, url.as_deref().filter(|_| !none).map(|u| (u, r.as_str())));
        let page_html = crate::preload::with_links(&with_first(&own, &first), &crate::preload::links(art_rel, art.as_ref()));
        if none {
            missing = Some(page_html);
            continue;
        }
        found.push(crate::search::entry(r, &head, &first.said));
        total += w(&rel, page_html.as_bytes())?;
    }
    if !routes.iter().any(|r| r == "/") {
        total += w("index.html", html.as_bytes())?;
    }
    total += w("routes.json", routes_json.as_bytes())?;
    let same = std::fs::canonicalize(crate::pages::public_dir(here)).ok().zip(std::fs::canonicalize(dir).ok()).is_some_and(|(a, b)| a == b);
    // what a static host shows for an address that is no page, and what search engines ask for; the project's own win
    let own = |f: &str| {
        let Ok(mine) = std::fs::read(crate::pages::public_dir(here).join(f)) else { return false };
        // copied into the site as it is; when the site's folder is public/ itself, any file but the one a build wrote before
        std::fs::read(dir.join(f)).is_ok_and(|there| there == mine) && !(same && written_before(&mine))
    };
    if !own("404.html") {
        total += w("404.html", stamped(&missing_page(missing.as_deref().unwrap_or(&html))).as_bytes())?;
    } else if missing.is_some() {
        eprintln!("note: the site has a 404.html in public/ and a 404.json among its pages: an address that is no page shows the first one");
    }
    if !own("search.json") {
        total += w("search.json", search_list(&found).as_bytes())?;
    }
    if let Some(url) = &url {
        if !own("sitemap.xml") {
            let urls: String = routes.iter().filter(|r| *r != crate::pages::MISSING).map(|r| format!("<url><loc>{}</loc></url>\n", esc(&format!("{url}{r}")))).collect();
            total += w("sitemap.xml", stamped(&format!("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!-- {WRITTEN} -->\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n{urls}</urlset>\n")).as_bytes())?;
        }
        if !own("robots.txt") {
            total += w("robots.txt", stamped(&format!("# {WRITTEN}\nUser-agent: *\nAllow: /\nSitemap: {url}/sitemap.xml\n")).as_bytes())?;
        }
    }
    total += w("styles.css", &std::fs::read(crate::pages::styles_file(here)).unwrap_or_default())?;
    total += w("tailwind.css", crate::tailwind::css(here).as_bytes())?;
    for (rel, text) in artifacts {
        total += w(rel, text.as_bytes())?;
    }
    total += write_assets(dir)?;
    Ok(total)
}

/// The address to print for a bind address: `localhost` for the loopback one.
pub fn shown_host(host: IpAddr) -> String {
    if host == IpAddr::V4(Ipv4Addr::LOCALHOST) { "localhost".into() } else { host.to_string() }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn brotli_is_chosen_first_and_a_refused_one_is_never_sent() {
        let h = |v: &str| format!("GET / HTTP/1.1\r\nAccept-Encoding: {v}\r\n\r\n");
        assert_eq!(encoding(&h("gzip, deflate, br")), Some("br"));
        assert_eq!(encoding(&h("gzip, deflate")), Some("gzip"));
        assert_eq!(encoding(&h("br;q=0, gzip")), Some("gzip"));
        assert_eq!(encoding(&h("identity")), None);
        assert_eq!(encoding("GET / HTTP/1.1\r\n\r\n"), None);
        assert!(compressible("application/wasm") && compressible("text/css; charset=utf-8") && !compressible("image/png"));
    }

    #[test]
    fn the_assets_have_a_versioned_address_and_the_old_one_still_works() {
        let v = asset_version();
        assert!(v.len() == 12 && v.starts_with("v-"), "{v}");
        assert_eq!(asset_path("agui/kit/agui-kit.css"), format!("agui/{v}/kit/agui-kit.css"));
        assert_eq!(asset_at(&format!("/agui/{v}/index.mjs")).map(|a| a.0), Some("agui/index.mjs"));
        assert_eq!(asset_at("/agui/index.mjs").map(|a| a.0), Some("agui/index.mjs"), "a site built before");
        assert!(asset_at("/agui/v-0000000000/index.mjs").is_none());
        assert_eq!(file_cache(&format!("/agui/{v}/index.mjs")), "public, max-age=31536000, immutable");
        assert_eq!(file_cache("/agui/index.mjs"), "no-cache");
        assert_eq!(file_cache("/pages/index.artifact.json"), "no-cache");
        assert!(page(ROUTES, false).contains(&format!("\"/agui/{v}/mount.mjs\"")));
    }
}
