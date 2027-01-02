//! Many pages in one project, routed by their place in the pages folder (like Next.js). A project made by `agui init` keeps
//! its source in `src/`: `src/pages/` (the pages), `src/styles.css` (its own CSS), and `public/` (files served as they are).
//! A project from before has `pages/` at the top; agui.json can name other folders ("pages", "styles", "public").
//!
//!   pages/layout.json          the shared frame: its `components` (a `Layout` with `{"kind":"slot"}` where the page goes)
//!                              and its `state` are added to every page. It is a normal document; its root is a preview.
//!   pages/index.json           /
//!   pages/about.json           /about
//!   pages/tours/index.json     /tours
//!   pages/tours/everest.json   /tours/everest
//!
//! Every page is a normal AGUI document that wraps its content in `Layout` (or not). Links between pages are plain
//! `href: "/about"` props and `nav.go {to: "/about"}` actions; `check_links` makes sure each one names a page (UI4010).
use agui_types::Diagnostic;
use serde_json::{json, Value};
use std::path::{Path, PathBuf};

pub const LAYOUT: &str = "layout.json";

pub fn config(project: &Path) -> Value {
    std::fs::read_to_string(project.join("agui.json")).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or(Value::Null)
}

/// A file of the project as it is named everywhere, on Windows too: src/pages/index.json
pub fn label(project: &Path, f: &Path) -> String {
    let f = f.strip_prefix(project).unwrap_or(f).display().to_string();
    let f = if cfg!(windows) { f.replace('\\', "/") } else { f };
    f.trim_start_matches("./").to_string()
}

/// The pages folder, from the project folder: agui.json "pages", else `src/pages`, else `pages`.
pub fn dir_name(project: &Path) -> String {
    if let Some(d) = config(project).get("pages").and_then(Value::as_str) {
        return d.trim_end_matches('/').to_string();
    }
    if project.join("src/pages").is_dir() { "src/pages".into() } else { "pages".into() }
}

pub fn dir(project: &Path) -> PathBuf {
    project.join(dir_name(project))
}

/// Files served as they are, at the root of the site (`public/logo.png` is `/logo.png`): agui.json "public", else `public`.
pub fn public_dir(project: &Path) -> PathBuf {
    project.join(config(project).get("public").and_then(Value::as_str).unwrap_or("public"))
}

/// The project's own CSS, loaded on every page after the components' CSS: agui.json "styles", else `src/styles.css`.
pub fn styles_file(project: &Path) -> PathBuf {
    project.join(config(project).get("styles").and_then(Value::as_str).unwrap_or("src/styles.css"))
}

/// Every class the project's CSS defines (`.card`, Tailwind's `.hover\:bg-sky-500`), so `class` on an element may use them
/// next to the registry's classes (UI2016 otherwise).
pub fn style_classes(project: &Path) -> Vec<String> {
    let Ok(css) = std::fs::read_to_string(styles_file(project)) else { return vec![] };
    css_classes(&css)
}

pub fn css_classes(css: &str) -> Vec<String> {
    // drop comments and strings, so a "." in them is not read as a class
    let mut text = String::with_capacity(css.len());
    let b: Vec<char> = css.chars().collect();
    let mut i = 0;
    while i < b.len() {
        if b[i] == '/' && b.get(i + 1) == Some(&'*') {
            i += 2;
            while i < b.len() && !(b[i] == '*' && b.get(i + 1) == Some(&'/')) {
                i += 1;
            }
            i += 2;
        } else if b[i] == '"' || b[i] == '\'' {
            let q = b[i];
            i += 1;
            while i < b.len() && b[i] != q {
                i += if b[i] == '\\' { 2 } else { 1 };
            }
            i += 1;
        } else {
            text.push(b[i]);
            i += 1;
        }
    }
    // a selector is the text before a '{' (after the last '{', '}' or ';'); declarations end in ';' or '}' and are skipped
    let mut out: Vec<String> = vec![];
    let mut seg = String::new();
    for ch in text.chars() {
        match ch {
            '{' => {
                if !seg.trim_start().starts_with('@') {
                    selector_classes(&seg, &mut out);
                }
                seg.clear();
            }
            '}' | ';' => seg.clear(),
            _ => seg.push(ch),
        }
    }
    out
}

fn selector_classes(sel: &str, out: &mut Vec<String>) {
    let c: Vec<char> = sel.chars().collect();
    let mut i = 0;
    while i < c.len() {
        if c[i] == '.' && !(i > 0 && c[i - 1].is_ascii_digit()) {
            let mut name = String::new();
            let mut j = i + 1;
            while j < c.len() {
                if c[j] == '\\' && j + 1 < c.len() {
                    name.push(c[j + 1]);
                    j += 2;
                } else if c[j].is_ascii_alphanumeric() || c[j] == '-' || c[j] == '_' {
                    name.push(c[j]);
                    j += 1;
                } else {
                    break;
                }
            }
            if name.chars().next().is_some_and(|f| f.is_ascii_alphabetic() || f == '-' || f == '_') && !out.contains(&name) {
                out.push(name);
            }
            i = j;
        } else {
            i += 1;
        }
    }
}

/// One page: its route (`/`, `/about`, `/tours/everest`), its file, and where its artifact goes (`pages/about.artifact.json`).
#[derive(Clone, Debug)]
pub struct Page {
    pub route: String,
    pub file: PathBuf,
    pub artifact: String,
    /// a page made from one item of a list (`blog/[slug].json`)
    pub made: Option<std::sync::Arc<Made>>,
}

/// The document with the item in it, and the state that has the item.
#[derive(Debug)]
pub struct Made {
    doc: Value,
    into: String,
}

impl Page {
    /// Takes out what is no mistake here: the state with the item never changes (UI3010).
    pub fn explain(&self, diags: &mut Vec<Diagnostic>) {
        if let Some(m) = &self.made {
            item_never_changes(diags, &m.into);
        }
    }

    /// The page's document, as it is compiled.
    pub fn source(&self) -> Result<String, String> {
        match &self.made {
            Some(m) => Ok(m.doc.to_string()),
            None => std::fs::read_to_string(&self.file).map_err(|e| format!("cannot read {}: {e}", self.file.display())),
        }
    }
}

/// The field in the name of a file like `[slug].json`.
fn field_name(stem: &str) -> Option<&str> {
    stem.strip_prefix('[')?.strip_suffix(']').filter(|f| !f.is_empty() && f.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-'))
}

fn item_never_changes(diags: &mut Vec<Diagnostic>, state: &str) {
    diags.retain(|d| !(d.code == "UI3010" && d.pointer == format!("/state/{state}")));
}

/// Is `name` (a path or an address) a page made for each item of a list, like `blog/[slug].json`?
pub fn is_made(name: &str) -> bool {
    name.rsplit(['/', '\\']).next().and_then(|n| field_name(n.trim_end_matches(".json"))).is_some()
}

/// Such a page as it is checked on its own: `{"kind": "slot"}`, where an item's Markdown goes, is empty.
pub fn without_body(src: &str) -> String {
    match serde_json::from_str::<Value>(src) {
        Ok(mut doc) if src.contains("\"slot\"") => {
            crate::markdown::put_body(&mut doc["root"], None, &agui_compiler::CompileOptions::default());
            serde_json::to_string_pretty(&doc).unwrap_or_else(|_| src.to_string())
        }
        _ => src.to_string(),
    }
}

/// Checks the `meta.pages` of a file like `blog/[slug].json` (UI4011); `name` is its path or its address.
pub fn check_made(name: &str, src: &str, diags: &mut Vec<Diagnostic>) {
    if !is_made(name) {
        return;
    }
    let Ok(doc) = serde_json::from_str::<Value>(src) else { return };
    match crate::baked::Many::of(&doc) {
        Ok(m) => item_never_changes(diags, &m.into),
        Err(e) => diags.push(Diagnostic::error("UI4011", e, "/meta/pages")),
    }
}

/// Does the project have a page that is made for each item of a list?
pub fn any_made(project: &Path) -> bool {
    json_files(&dir(project)).iter().any(|f| f.file_stem().and_then(|s| s.to_str()).and_then(field_name).is_some())
}

/// The pages of one file `[slug].json`: one for each item of its list, at the address the item's field gives.
fn made_pages(project: &Path, file: &Path, field: &str, folder: &[String], out: &mut Vec<Page>) -> Result<(), String> {
    let name = label(project, file);
    let fail = |e: String| format!("{name}: {e}");
    let doc: Value = serde_json::from_str(&std::fs::read_to_string(file).map_err(|e| fail(e.to_string()))?).map_err(|e| fail(format!("not valid JSON: {e}")))?;
    let many = crate::baked::Many::of(&doc).map_err(fail)?;
    let all = many.items(project).map_err(fail)?;
    let opts = host_options(project);
    for (i, item) in all.iter().enumerate() {
        let seg = match item.get(field) {
            Some(Value::String(s)) => s.clone(),
            Some(Value::Number(n)) => n.to_string(),
            _ => return Err(fail(format!("item {} of the list has no '{field}', which is the page's address", i + 1))),
        };
        if check_segment(&seg, file).is_err() {
            return Err(fail(format!("item {} of the list has the {field} '{seg}', which is the page's address: use lower-case letters, digits and '-' only (like my-first-post)", i + 1)));
        }
        // a file's name has at most 255 letters, and ours has .artifact.json after it
        if seg.len() > 200 {
            return Err(fail(format!("item {} of the list has a {field} of {} letters, which is the page's address: use at most 200", i + 1, seg.len())));
        }
        let at = folder.iter().cloned().chain([seg]).collect::<Vec<_>>().join("/");
        let mut filled = many.fill(&doc, item, &all).map_err(|e| fail(format!("{e} (the page /{at})")))?;
        // {"kind": "slot"} in the page: the item's body, written in Markdown
        crate::markdown::put_body(&mut filled["root"], item.get("body").and_then(Value::as_str), &opts);
        out.push(Page { route: format!("/{at}"), file: file.to_path_buf(), artifact: format!("pages/{at}.artifact.json"), made: Some(Made { doc: filled, into: many.into.clone() }.into()) });
    }
    Ok(())
}

pub fn active(project: &Path) -> bool {
    dir(project).is_dir()
}

/// Every page under `pages/` (sorted by route), without layout.json. A file or folder name is a route segment:
/// lower-case letters, digits and dashes. `index.json` is the folder's own route.
pub fn discover(project: &Path) -> Result<Vec<Page>, String> {
    let (pages, mut unread) = discover_some(project)?;
    if unread.is_empty() { Ok(pages) } else { Err(unread.remove(0).1) }
}

/// The pages there are, and each `[slug].json` whose list cannot be read now, with the reason: `agui dev` and the editor go on
/// without its pages.
pub fn discover_some(project: &Path) -> Result<(Vec<Page>, Vec<(PathBuf, String)>), String> {
    let root = dir(project);
    let name = dir_name(project);
    let (mut out, mut unread) = (vec![], vec![]);
    walk(project, &root, &root, &mut out, &mut unread)?;
    if out.is_empty() && unread.is_empty() {
        return Err(format!("{name}/ has no pages: add {name}/index.json (the page at /)"));
    }
    out.sort_by(|a, b| a.route.cmp(&b.route));
    if let Some(w) = out.windows(2).find(|w| w[0].route == w[1].route) {
        let (a, b) = (label(project, &w[0].file), label(project, &w[1].file));
        return Err(if a == b { format!("{a}: two items of the list have the address {}: each needs its own", w[0].route) } else { format!("{a} and {b} both make the page {}", w[0].route) });
    }
    // its files would be those of the home page
    if let Some(p) = out.iter().find(|p| p.route == "/index") {
        return Err(format!("{}: a page cannot have the address /index, because index is the home page's own name", label(project, &p.file)));
    }
    if let Some(p) = out.iter().find(|p| p.made.as_ref().is_some_and(|m| !m.into.is_empty()) && p.route == MISSING) {
        return Err(format!("{}: an item of the list has the address {MISSING}, which is the page for a wrong address: give it another one", label(project, &p.file)));
    }
    Ok((out, unread))
}

/// The route and the artifact of a page's file (`about.json` and `about.md` are `/about`, `pages/about.artifact.json`).
fn route_of(root: &Path, p: &Path) -> (String, String) {
    let rel = p.strip_prefix(root).unwrap_or(p).with_extension("");
    let parts: Vec<String> = rel.components().map(|c| c.as_os_str().to_string_lossy().to_string()).collect();
    let mut segs: Vec<&str> = parts.iter().map(String::as_str).collect();
    if segs.last() == Some(&"index") {
        segs.pop();
    }
    (format!("/{}", segs.join("/")), format!("pages/{}.artifact.json", if segs.is_empty() { "index".to_string() } else { segs.join("/") }))
}

/// A JSON file, or `None` when it is not there or not JSON.
pub fn read_json_file(f: &Path) -> Option<Value> {
    serde_json::from_str(&std::fs::read_to_string(f).ok()?).ok()
}

fn walk(project: &Path, root: &Path, dir: &Path, out: &mut Vec<Page>, unread: &mut Vec<(PathBuf, String)>) -> Result<(), String> {
    let mut entries: Vec<PathBuf> = std::fs::read_dir(dir).map_err(|e| format!("cannot read {}: {e}", dir.display()))?.filter_map(|e| e.ok().map(|e| e.path())).collect();
    entries.sort();
    for p in entries {
        let name = p.file_name().unwrap_or_default().to_string_lossy().to_string();
        if name.starts_with('.') {
            continue;
        }
        if p.is_dir() {
            check_segment(&name, &p)?;
            walk(project, root, &p, out, unread)?;
            continue;
        }
        // a Markdown file is a page too: about.md is /about
        if let Some(stem) = name.strip_suffix(".md") {
            if stem != "index" {
                check_segment(stem, &p)?;
            }
            let (route, artifact) = route_of(root, &p);
            match crate::markdown::page(project, &p) {
                Ok(doc) => out.push(Page { route, file: p, artifact, made: Some(Made { doc, into: String::new() }.into()) }),
                Err(e) => unread.push((p, e)),
            }
            continue;
        }
        let Some(stem) = name.strip_suffix(".json") else { continue };
        if stem.ends_with(".artifact") || (dir == root && name == LAYOUT) {
            continue;
        }
        if let Some(field) = field_name(stem) {
            let folder: Vec<String> = dir.strip_prefix(root).unwrap_or(Path::new("")).components().map(|c| c.as_os_str().to_string_lossy().to_string()).collect();
            let had = out.len();
            if let Err(e) = made_pages(project, &p, field, &folder, out) {
                out.truncate(had);
                unread.push((p, e));
            }
            continue;
        }
        if stem != "index" {
            check_segment(stem, &p)?;
        }
        let rel = p.strip_prefix(root).unwrap().with_extension("");
        let parts: Vec<String> = rel.components().map(|c| c.as_os_str().to_string_lossy().to_string()).collect();
        let mut segs: Vec<&str> = parts.iter().map(String::as_str).collect();
        if segs.last() == Some(&"index") {
            segs.pop();
        }
        let route = format!("/{}", segs.join("/"));
        let artifact = format!("pages/{}.artifact.json", if segs.is_empty() { "index".to_string() } else { segs.join("/") });
        out.push(Page { route, file: p, artifact, made: None });
    }
    Ok(())
}

/// The address a new page's file will have, or why the site could not be built with it. (`file` starts with the project's folder)
pub fn route_of_new(project: &Path, file: &Path) -> Result<String, String> {
    let (root, name) = (dir(project), dir_name(project));
    let shown = file.strip_prefix(project).unwrap_or(file);
    let rel = file.strip_prefix(&root).map_err(|_| format!("{} is not in {name}/, where the pages are", shown.display()))?.with_extension("");
    let mut segs: Vec<String> = rel.components().map(|c| c.as_os_str().to_string_lossy().to_string()).collect();
    if segs.len() == 1 && format!("{}.json", segs[0]) == LAYOUT {
        return Err(format!("{} is not a page but the frame around every page: write its JSON", shown.display()));
    }
    // one address, one file
    if file.with_extension("md").is_file() {
        return Err(format!("{} is a page in Markdown already: change that file, or take it away first", file.with_extension("md").strip_prefix(project).unwrap_or(file).display()));
    }
    if segs.last().is_some_and(|s| s == "index") {
        segs.pop();
    }
    for (i, s) in segs.iter().enumerate() {
        if i + 1 < segs.len() || field_name(s).is_none() {
            check_segment(s, shown)?;
        }
    }
    Ok(format!("/{}", segs.join("/")))
}

fn check_segment(s: &str, p: &Path) -> Result<(), String> {
    if s.starts_with('[') {
        return Err(format!("{}: only a file may have a [field] in its name, like blog/[slug].json, and the field is letters, digits, '_' and '-'", p.display()));
    }
    if s.is_empty() || !s.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-') {
        return Err(format!("{}: a page or folder name is a part of the address, so use lower-case letters, digits and '-' only (like about-us)", p.display()));
    }
    Ok(())
}

/// The nearest folder (this one or a parent) with an agui.json and a pages/ folder.
pub fn project_of(start: &Path) -> Option<PathBuf> {
    root_of(start).filter(|d| active(d))
}

/// The nearest folder (this one or a parent) with an agui.json: a site, or a project with one screen.
pub fn root_of(start: &Path) -> Option<PathBuf> {
    let mut dir = std::fs::canonicalize(start).ok()?;
    if dir.is_file() {
        dir.pop();
    }
    loop {
        if dir.join("agui.json").is_file() {
            return Some(dir);
        }
        if !dir.pop() {
            return None;
        }
    }
}

/// The registry with the project's own CSS classes and the Tailwind classes it uses added to the classes it lists (when it lists any: a registry without a
/// list does not check classes at all).
pub fn add_style_classes(project: &Path, manifest: &mut agui_registry::Manifest, doc: &str) {
    if let Some(used) = add_project_classes(project, manifest) {
        add_classes(manifest, used.in_doc(doc));
    }
}

/// The same without a document at hand. Returns what each document is asked against (None: classes are not checked, or Tailwind is off).
pub fn add_project_classes(project: &Path, manifest: &mut agui_registry::Manifest) -> Option<crate::tailwind::Used> {
    if manifest.styles.classes.is_empty() {
        return None;
    }
    // and every Tailwind class the pages use, and the document at hand (it may not be saved yet): agui writes its CSS (see tailwind.rs)
    // (a project with one screen has no src/styles.css: only pages load it)
    let own = if active(project) { style_classes(project) } else { vec![] };
    let used = crate::tailwind::Used::of(project);
    add_classes(manifest, own.into_iter().chain(used.iter().flat_map(|u| u.classes())).collect());
    used
}

/// Adds the classes the registry does not list yet, in their order.
pub fn add_classes(manifest: &mut agui_registry::Manifest, classes: Vec<String>) {
    let mut listed: std::collections::HashSet<String> = manifest.styles.classes.iter().cloned().collect();
    manifest.styles.classes.extend(classes.into_iter().filter(|c| listed.insert(c.clone())));
}

/// The registry agui.json names, as a path from here (or a link), for a page that names none itself.
pub fn registry_of(project: &Path) -> Option<String> {
    let cfg: Value = serde_json::from_str(&std::fs::read_to_string(project.join("agui.json")).ok()?).ok()?;
    let reg = cfg.get("registry").and_then(Value::as_str).unwrap_or("registry/manifest.json");
    if reg.starts_with("https://") || reg.starts_with("http://") {
        return Some(reg.to_string());
    }
    Some(project.join(reg).display().to_string())
}

/// A shared folder of the project: agui.json key `key`, else `src/<default>`.
pub fn shared_dir(project: &Path, key: &str) -> PathBuf {
    project.join(config(project).get(key).and_then(Value::as_str).map(String::from).unwrap_or_else(|| format!("src/{key}")))
}

/// Every .json file of a folder (and its subfolders), sorted.
pub fn json_files(dir: &Path) -> Vec<PathBuf> {
    fn walk(d: &Path, out: &mut Vec<PathBuf>) {
        let Ok(rd) = std::fs::read_dir(d) else { return };
        for e in rd.flatten() {
            let p = e.path();
            if e.file_name().to_string_lossy().starts_with('.') {
                continue;
            }
            if p.is_dir() {
                walk(&p, out);
            } else if p.extension().is_some_and(|x| x == "json") && !p.to_string_lossy().ends_with(".artifact.json") {
                out.push(p);
            }
        }
    }
    let mut v = vec![];
    walk(dir, &mut v);
    v.sort();
    v
}

/// One shared file, read: its label (`src/api/users.json`) and its JSON.
struct SharedFile {
    label: String,
    json: Value,
}

fn read_shared(project: &Path, key: &str) -> Vec<SharedFile> {
    json_files(&shared_dir(project, key))
        .into_iter()
        .filter_map(|p| {
            let json = serde_json::from_str(&std::fs::read_to_string(&p).ok()?).ok()?;
            Some(SharedFile { label: label(project, &p), json })
        })
        .collect()
}

/// The project's own components, for the screen editor's list: those of `src/components/` and the layout's (not the `Layout`
/// itself, which is the page's frame), in the shape of a registry's: their props, whether they hold parts, and their file.
pub fn own_components(project: &Path) -> Vec<(String, Value)> {
    fn has_slot(v: &Value) -> bool {
        match v {
            Value::Object(m) => m.get("kind").and_then(Value::as_str) == Some("slot") || m.values().any(has_slot),
            Value::Array(a) => a.iter().any(has_slot),
            _ => false,
        }
    }
    if !active(project) {
        return vec![];
    }
    let layout = dir(project).join(LAYOUT);
    let mut files = vec![];
    if let Some(json) = std::fs::read_to_string(&layout).ok().and_then(|t| serde_json::from_str(&t).ok()) {
        files.push(SharedFile { label: label(project, &layout), json });
    }
    files.extend(read_shared(project, "components"));
    let mut out: Vec<(String, Value)> = vec![];
    for f in &files {
        for (k, c) in f.json.get("components").and_then(Value::as_object).into_iter().flatten() {
            let Some(template) = c.get("template") else { continue };
            if k == "Layout" || out.iter().any(|(n, _)| n == k) {
                continue;
            }
            let mut props = c.get("props").cloned().unwrap_or_else(|| serde_json::json!({}));
            // a prop with no default is one to fill in
            for p in props.as_object_mut().into_iter().flat_map(|m| m.values_mut()).filter_map(Value::as_object_mut) {
                if !p.contains_key("default") {
                    p.entry("required").or_insert(true.into());
                }
            }
            let allow = if has_slot(template) { "any" } else { "none" };
            out.push((k.clone(), serde_json::json!({"group": "Your components", "file": f.label, "semantics": c.get("semantics").and_then(Value::as_str).map(String::from).unwrap_or_else(|| format!("Your own component, written in {}.", f.label)), "props": props, "events": c.get("events").cloned().unwrap_or_else(|| serde_json::json!({})), "children": {"allow": allow}})));
        }
    }
    out
}

/// The names of the global states: every state in the state folder (`src/state/*.json`). Their values are kept while the
/// person moves between pages.
pub fn shared_state_names(project: &Path) -> Vec<String> {
    let mut v: Vec<String> = vec![];
    for f in read_shared(project, "state") {
        if let Some(m) = f.json.get("state").and_then(Value::as_object) {
            v.extend(m.keys().cloned());
        }
    }
    v.sort();
    v.dedup();
    v
}

/// A page with everything shared added: what came from where, so a diagnostic can name the file.
pub struct Merged {
    pub text: String,
    /// (JSON Pointer prefix in the merged document, the file it came from), like ("/state/users", "src/api/users.json")
    pub from: Vec<(String, String)>,
}

impl Merged {
    /// Names the shared file in a diagnostic about something that came from it, and drops "declared but never shown" (UI3009)
    /// and "shown but never changed" (UI3010) for a shared state: a page need not show every state of an API file it uses, and
    /// another page may change a global state.
    pub fn explain(&self, diags: &mut Vec<Diagnostic>) {
        diags.retain(|d| !((d.code == "UI3009" || d.code == "UI3010") && self.from.iter().any(|(p, _)| p.starts_with("/state/") && (d.pointer == *p || d.pointer.starts_with(&format!("{p}/"))))));
        for d in diags.iter_mut() {
            if let Some((_, f)) = self.from.iter().find(|(p, _)| d.pointer == *p || d.pointer.starts_with(&format!("{p}/"))) {
                d.message = format!("{} (in {f})", d.message);
            }
        }
    }
}

/// The names a document uses: states (bindings `state.x`, action targets, what resources and mutations fill or send, `{x}` in
/// urls), resources (`resource.refetch`) and mutations (`mutation.run`).
fn used_names(doc: &Value) -> (Vec<String>, Vec<String>, Vec<String>) {
    let (mut st, mut res, mut mu) = (vec![], vec![], vec![]);
    fn add(v: &mut Vec<String>, s: &str) {
        if !s.is_empty() && !v.iter().any(|x| x == s) {
            v.push(s.to_string());
        }
    }
    fn walk(v: &Value, key: &str, st: &mut Vec<String>, res: &mut Vec<String>, mu: &mut Vec<String>) {
        match v {
            Value::String(s) => {
                if let Some(rest) = s.strip_prefix("state.") {
                    add(st, rest.split('.').next().unwrap_or(""));
                }
                match key {
                    "target" | "into" | "loading" | "error" => add(st, s),
                    "resource" => add(res, s),
                    "mutation" => add(mu, s),
                    "url" => {
                        for part in s.split('{').skip(1) {
                            add(st, part.split('}').next().unwrap_or(""));
                        }
                    }
                    _ => {}
                }
            }
            Value::Object(m) => {
                for (k, x) in m {
                    if k == "fields" || k == "body" {
                        // resource fields: {state: path}; mutation body: {jsonKey: state | {literal}}
                        if let Some(o) = x.as_object() {
                            for (fk, fv) in o {
                                if k == "fields" {
                                    add(st, fk);
                                } else if let Some(n) = fv.as_str() {
                                    add(st, n);
                                }
                            }
                        }
                        continue;
                    }
                    walk(x, k, st, res, mu);
                }
            }
            Value::Array(a) => {
                for x in a {
                    walk(x, key, st, res, mu);
                }
            }
            _ => {}
        }
    }
    walk(doc, "", &mut st, &mut res, &mut mu);
    (st, res, mu)
}

/// The page's source with what the project shares added, as the compiler should see it. What the page defines itself wins.
/// - `components` and `state` of the layout (pages/layout.json): always.
/// - `components` of every file in the components folder (`src/components/`): always.
/// - an API file (`src/api/*.json`: `state`, `resources`, `mutations`): whole, when the page uses one of its states,
///   resources or mutations.
/// - a global state (`src/state/*.json`): when the page (or an API it uses) uses it.
pub fn with_shared(project: &Path, src: &str) -> Merged {
    Shared::read(project).merge(src)
}

/// What the pages of a project share, read once for all of them.
pub struct Shared {
    layout: Option<SharedFile>,
    components: Vec<SharedFile>,
    apis: Vec<SharedFile>,
    states: Vec<SharedFile>,
}

impl Shared {
    pub fn read(project: &Path) -> Shared {
        let path = dir(project).join(LAYOUT);
        let json = std::fs::read_to_string(&path).ok().and_then(|t| serde_json::from_str::<Value>(&t).ok());
        Shared {
            layout: json.map(|json| SharedFile { label: label(project, &path), json }),
            components: read_shared(project, "components"),
            apis: read_shared(project, "api"),
            states: read_shared(project, "state"),
        }
    }

    /// One page (or the layout) with what it uses of them: see `with_shared`.
    pub fn merge(&self, src: &str) -> Merged {
    let unchanged = || Merged { text: src.to_string(), from: vec![] };
    let Ok(mut doc) = serde_json::from_str::<Value>(src) else { return unchanged() };
    if !doc.is_object() {
        return unchanged();
    }
    let mut from: Vec<(String, String)> = vec![];
    let mut changed = false;
    // adds the entries of `part` (an object) under doc[key], keeping the page's own
    let put = |doc: &mut Value, key: &str, name: &str, v: &Value, label: &str, from: &mut Vec<(String, String)>| -> bool {
        let into = doc.as_object_mut().unwrap().entry(key).or_insert_with(|| json!({}));
        let Some(into) = into.as_object_mut() else { return false };
        if into.contains_key(name) {
            return false;
        }
        into.insert(name.to_string(), v.clone());
        from.push((format!("/{key}/{}", name.replace('~', "~0").replace('/', "~1")), label.to_string()));
        true
    };
    if let Some(f) = &self.layout {
        for key in ["components", "state"] {
            for (k, v) in f.json.get(key).and_then(Value::as_object).into_iter().flatten() {
                changed |= put(&mut doc, key, k, v, &f.label, &mut from);
            }
        }
    }
    for f in &self.components {
        for (k, v) in f.json.get("components").and_then(Value::as_object).into_iter().flatten() {
            changed |= put(&mut doc, "components", k, v, &f.label, &mut from);
        }
    }
    let (apis, states) = (&self.apis, &self.states);
    let mut taken = vec![false; apis.len()];
    loop {
        let (st, res, mu) = used_names(&doc);
        let mut more = false;
        for (i, f) in apis.iter().enumerate() {
            if taken[i] {
                continue;
            }
            let has = |key: &str, names: &[String]| f.json.get(key).and_then(Value::as_object).is_some_and(|m| m.keys().any(|k| names.contains(k)));
            if has("state", &st) || has("resources", &res) || has("mutations", &mu) {
                taken[i] = true;
                more = true;
                for key in ["state", "resources", "mutations"] {
                    for (k, v) in f.json.get(key).and_then(Value::as_object).into_iter().flatten() {
                        changed |= put(&mut doc, key, k, v, &f.label, &mut from);
                    }
                }
            }
        }
        for f in states {
            for (k, v) in f.json.get("state").and_then(Value::as_object).into_iter().flatten() {
                if st.contains(k) && put(&mut doc, "state", k, v, &f.label, &mut from) {
                    changed = true;
                    more = true;
                }
            }
        }
        if !more {
            break;
        }
    }
    if !changed {
        return unchanged();
    }
    Merged { text: serde_json::to_string_pretty(&doc).unwrap_or_else(|_| src.to_string()), from }
    }
}

/// Every link in the document that points at a page of this site (`/something`, no file extension, not `//host`):
/// `href` and `...Href` props (also inside arrays, like a Navbar's links; Hero's `primaryHref`) and `nav.go` targets. Each must name a page (UI4010).
pub fn check_links(src: &str, routes: &[String], pages_dir: &str) -> Vec<Diagnostic> {
    let Ok(doc) = serde_json::from_str::<Value>(src) else { return vec![] };
    let mut found = vec![];
    collect(&doc, String::new(), &mut found);
    let mut out = vec![];
    for (ptr, to) in found {
        let path = to.split(['#', '?']).next().unwrap_or("");
        let path = if path.len() > 1 { path.trim_end_matches('/') } else { path };
        if routes.iter().any(|r| r == path) {
            continue;
        }
        let near: Vec<&String> = {
            let mut v: Vec<(usize, &String)> = routes.iter().map(|r| (distance(r, path), r)).collect();
            v.sort();
            v.into_iter().filter(|(d, _)| *d <= 3).map(|(_, r)| r).take(1).collect()
        };
        let mut hint = json!({ "allowed": routes });
        if let Some(n) = near.first() {
            hint["didYouMean"] = json!(n);
        }
        out.push(Diagnostic::error("UI4010", format!("Link to '{to}', but there is no page for it in {pages_dir}/ (add {pages_dir}{}.json, or link to a page that exists)", if path == "/" { "/index".into() } else { path.to_string() }), ptr).with_hint(hint));
    }
    out
}

fn is_page_link(s: &str) -> bool {
    if !s.starts_with('/') || s.starts_with("//") {
        return false;
    }
    let path = s.split(['#', '?']).next().unwrap_or("");
    let last = path.rsplit('/').next().unwrap_or("");
    !last.contains('.') && !path.starts_with("/agui/") && !path.starts_with("/fonts/")
}

fn collect(v: &Value, ptr: String, out: &mut Vec<(String, String)>) {
    match v {
        Value::Object(m) => {
            let is_nav = m.get("action").and_then(Value::as_str) == Some("nav.go");
            for (k, x) in m {
                let p = format!("{ptr}/{}", k.replace('~', "~0").replace('/', "~1"));
                match x {
                    Value::String(s) if (k == "href" || k.ends_with("Href") || (is_nav && k == "to")) && is_page_link(s) => out.push((p, s.clone())),
                    _ => collect(x, p, out),
                }
            }
        }
        Value::Array(a) => {
            for (i, x) in a.iter().enumerate() {
                collect(x, format!("{ptr}/{i}"), out);
            }
        }
        _ => {}
    }
}

fn distance(a: &str, b: &str) -> usize {
    let b: Vec<char> = b.chars().collect();
    let mut row: Vec<usize> = (0..=b.len()).collect();
    for (i, ca) in a.chars().enumerate() {
        let mut prev = row[0];
        row[0] = i + 1;
        for j in 0..b.len() {
            let cur = row[j + 1];
            row[j + 1] = (prev + usize::from(ca != b[j])).min(row[j] + 1).min(cur + 1);
            prev = cur;
        }
    }
    row[b.len()]
}

/// The title of a page that names none, and whose layout names none.
pub const NO_TITLE: &str = "AGUI app";

/// What a page says about itself, for the browser's tab, search engines and a shared link: `meta.title`, `meta.description` and
/// `meta.image` of its file, else the layout's.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Head {
    pub title: String,
    pub description: String,
    pub image: String,
}

impl Head {
    fn of(docs: &[&Value]) -> Head {
        let get = |k: &str| docs.iter().filter_map(|d| d.pointer(&format!("/meta/{k}")).and_then(Value::as_str)).map(str::trim).find(|s| !s.is_empty()).unwrap_or("").to_string();
        let mut h = Head { title: get("title"), description: get("description"), image: get("image") };
        if h.title.is_empty() {
            h.title = NO_TITLE.into();
        }
        h
    }

    /// From one route's entry in routes.json.
    pub fn from_json(v: &Value) -> Head {
        Head::of(&[&json!({ "meta": v })])
    }

    fn json(&self) -> Value {
        let mut m = serde_json::Map::new();
        for (k, v) in [("title", &self.title), ("description", &self.description), ("image", &self.image)] {
            if !v.is_empty() {
                m.insert(k.into(), json!(v));
            }
        }
        Value::Object(m)
    }
}

fn read_json(f: &Path) -> Value {
    std::fs::read_to_string(f).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or(Value::Null)
}

/// The head of a project's only document (a project with no pages folder).
pub fn head_of_document(file: &Path) -> Head {
    Head::of(&[&read_json(file)])
}

/// Is this a whole web address: `https://` (or `http://` when allowed), a host that can be one, no spaces, no user or password?
fn web_address(u: &str, http: bool) -> bool {
    let Some(rest) = u.strip_prefix("https://").or_else(|| u.strip_prefix("http://").filter(|_| http)) else { return false };
    let host = rest.split(['/', '?', '#']).next().unwrap_or("");
    // "[::1]:8080", "example.com:8080": the port is after the last ':' that is not in the brackets
    let (name, port) = match host.rfind(':').filter(|i| !host[*i..].contains(']')) {
        Some(i) => (&host[..i], Some(&host[i + 1..])),
        None => (host, None),
    };
    let named = match name.strip_prefix('[') {
        Some(v6) => v6.strip_suffix(']').is_some_and(|a| a.parse::<std::net::Ipv6Addr>().is_ok()),
        None => name.trim_end_matches('.').split('.').all(|l| !l.is_empty() && !l.starts_with('-') && l.chars().all(|c| c.is_alphanumeric() || c == '-' || c == '_')),
    };
    named && port.is_none_or(|p| p.parse::<u16>().is_ok_and(|n| n > 0)) && !u.contains(|c: char| c.is_whitespace() || c.is_control() || matches!(c, '"' | '<' | '>' | '\\'))
}

/// `allowHosts` must be a list of host names: anything else would be read as an empty list, and that allows every server.
pub fn check_allow_hosts(project: &Path) -> Result<(), String> {
    match config(project).get("allowHosts") {
        None => Ok(()),
        Some(Value::Array(a)) if a.iter().all(|h| h.as_str().is_some_and(|h| !h.trim().is_empty())) => Ok(()),
        Some(v) => Err(format!("agui.json: \"allowHosts\" must be a list of servers, like [\"api.example.com\"] (got {v})")),
    }
}

/// Where the site will be (agui.json "url": "https://shop.example.com"), with no slash at the end: a shared link needs the whole
/// address of its picture.
pub fn site_url(project: &Path) -> Result<Option<String>, String> {
    let cfg = config(project);
    let Some(v) = cfg.get("url") else { return Ok(None) };
    let u = v.as_str().unwrap_or("").trim().trim_end_matches('/');
    if !web_address(u, true) || u.contains(['?', '#']) || u.split('/').any(|p| p == ".." || p == ".") {
        return Err(format!("agui.json: \"url\" must be the site's address, like \"https://shop.example.com\" (got {v})"));
    }
    Ok(Some(u.to_string()))
}

/// Why `meta.image` cannot be shown, when it cannot.
fn picture_problem(project: &Path, s: &str) -> Option<String> {
    file_problem(project, "meta.image", "/share.png", s)
}

/// Why `what` (a setting whose value is a file of public/ or an https:// address) cannot be used, when it cannot. The file's name is compared letter by letter: a Mac finds `Share.PNG`
/// for `share.png`, the server the site goes to does not.
fn file_problem(project: &Path, what: &str, like: &str, s: &str) -> Option<String> {
    if web_address(s, false) {
        return None;
    }
    if !s.starts_with('/') || s.starts_with("//") {
        return Some(format!("{what} is '{s}': use a file of public/, like \"{like}\", or an https:// address"));
    }
    if s.contains(|c: char| c.is_whitespace() || c.is_control() || c == '#') {
        return Some(format!("{what} is '{s}': an address has no spaces and no '#'"));
    }
    let public = public_dir(project);
    let missing = || Some(format!("{what} is '{s}', but there is no such file in {}/", label(project, &public)));
    let mut at = public.clone();
    for part in s[1..].split('?').next().unwrap_or("").split('/') {
        if part.is_empty() || part.starts_with('.') || part.contains(|c: char| c.is_whitespace() || matches!(c, '\\' | '%' | '#')) {
            return Some(format!("{what} is '{s}': the path of a file in public/ has no '..', no hidden files and no spaces, '%', '#' or '\\'"));
        }
        let Some(names) = std::fs::read_dir(&at).ok().map(|d| d.flatten().map(|e| e.file_name().to_string_lossy().to_string()).collect::<Vec<_>>()) else { return missing() };
        if !names.iter().any(|n| n == part) {
            let near = names.iter().find(|n| n.to_lowercase() == part.to_lowercase());
            return near.map(|n| format!("{what} is '{s}', but the name in {}/ is '{n}': capital and small letters must be the same", label(project, &public))).or_else(missing);
        }
        at.push(part);
    }
    // a link to a place outside public/ is not served
    let inside = std::fs::canonicalize(&at).ok().zip(std::fs::canonicalize(&public).ok()).is_some_and(|(f, p)| f.starts_with(p));
    if at.is_file() && inside { None } else { missing() }
}

/// The servers this project may use: `allowHosts` of agui.json, and those of the command line and the environment.
pub fn host_options(project: &Path) -> agui_compiler::CompileOptions {
    let args: Vec<String> = std::env::args().collect();
    let mut hosts: Vec<String> = config(project).get("allowHosts").and_then(Value::as_array).into_iter().flatten().filter_map(Value::as_str).map(String::from).collect();
    hosts.extend(crate::allowed_hosts(&args));
    agui_compiler::CompileOptions { allowed_hosts: hosts, deny_external: crate::deny_external(&args) }
}

/// The project's own scripts, on every page (agui.json "scripts": ["/chat.js", "https://plausible.io/js/script.js"]): files of public/
/// and https:// addresses. With `allowHosts` a script's server must be in that list too: a script can do anything on the page.
pub fn scripts(project: &Path) -> Result<Vec<String>, String> {
    let cfg = config(project);
    let list = match cfg.get("scripts") {
        None => return Ok(vec![]),
        Some(Value::Array(a)) => a,
        Some(v) => return Err(format!("agui.json: \"scripts\" must be a list, like [\"/chat.js\"] (got {v})")),
    };
    let options = host_options(project);
    let mut out: Vec<String> = vec![];
    for v in list {
        let Some(s) = v.as_str() else { return Err(format!("agui.json: \"scripts\" has {v}: each one is a text, like \"/chat.js\"")) };
        if let Some(problem) = file_problem(project, "a script", "/chat.js", s) {
            return Err(format!("agui.json: {problem}"));
        }
        if !agui_compiler::address_allowed(s, &options) {
            return Err(format!("agui.json: the script '{s}' is on a server that is not allowed here. If the site's owner wants it, add its server to \"allowHosts\""));
        }
        if !out.iter().any(|x| x == s) {
            out.push(s.to_string());
        }
    }
    Ok(out)
}

/// The project's own icon for the browser's tab, when public/ has one: its address.
pub fn icon(project: &Path) -> Option<&'static str> {
    let public = public_dir(project);
    let names: Vec<String> = std::fs::read_dir(&public).ok()?.flatten().filter(|e| e.path().is_file()).map(|e| e.file_name().to_string_lossy().to_string()).collect();
    ["/icon.svg", "/icon.png", "/favicon.svg", "/favicon.png", "/favicon.ico"].into_iter().find(|n| names.iter().any(|x| *x == n[1..]) && file_problem(project, "the icon", "/icon.png", n).is_none())
}

/// The page for an address that is no page: src/pages/404.json. It has no address of its own on the built site.
pub const MISSING: &str = "/404";

/// The key of `meta` that `k` was probably meant to be: other letter case, one letter wrong, missing or too many, or two
/// letters swapped. Not more, and not a longer word made from it, because every other key is the author's own (`time`, `site`,
/// `tile`, `images`, `titles`).
fn meant(k: &str) -> Option<&'static str> {
    let low = k.to_lowercase();
    ["title", "description", "image"].into_iter().find(|n| {
        let (a, b): (Vec<char>, Vec<char>) = (n.chars().collect(), low.chars().collect());
        let wrong: Vec<usize> = if a.len() == b.len() { (0..a.len()).filter(|&i| a[i] != b[i]).collect() } else { vec![] };
        let swapped = matches!(wrong[..], [i, j] if j == i + 1 && a[i] == b[j] && a[j] == b[i]);
        low == *n || swapped || (distance(n, &low) == 1 && !low.starts_with(n) && low != "tile")
    })
}

/// Checks `meta.title`, `meta.description` and `meta.image` of a page, the layout or a project's only document (UI4011).
/// Other keys of `meta` are free; one that looks like a typing mistake of these three is a warning.
pub fn check_head(project: &Path, src: &str) -> Vec<Diagnostic> {
    const KEYS: [&str; 3] = ["title", "description", "image"];
    let Ok(doc) = serde_json::from_str::<Value>(src) else { return vec![] };
    let Some(meta) = doc.get("meta") else { return vec![] };
    let Some(meta) = meta.as_object() else {
        return vec![Diagnostic::error("UI4011", "meta must be an object, like {\"title\": \"Pricing\"}", "/meta")];
    };
    let mut out = vec![];
    for (k, v) in meta {
        let ptr = format!("/meta/{}", k.replace('~', "~0").replace('/', "~1"));
        if !KEYS.contains(&k.as_str()) {
            if let Some(near) = meant(k).filter(|n| !meta.contains_key(*n)) {
                out.push(Diagnostic::warning("UI4011", format!("meta.{k} is not used: did you mean '{near}'?"), ptr).with_hint(json!({ "allowed": KEYS, "didYouMean": near })));
            }
            continue;
        }
        let Some(s) = v.as_str().map(str::trim).filter(|s| !s.is_empty()) else {
            out.push(Diagnostic::error("UI4011", format!("meta.{k} must be a text that is not empty: it is written in the page's HTML, so it cannot be a binding"), ptr));
            continue;
        };
        // (a page for each item of a list: its picture is a field of the item, checked on the pages made from it)
        if meta.contains_key("pages") && s.contains('{') {
            continue;
        }
        if let Some(problem) = (k == "image").then(|| picture_problem(project, s)).flatten() {
            out.push(Diagnostic::error("UI4011", problem, ptr));
        }
    }
    out
}

/// `agui build` says it when a file names a picture of its own site for a shared link and agui.json has no "url".
pub fn note_picture(project: &Path, files: &[PathBuf]) -> Result<(), String> {
    let own = files.iter().any(|f| read_json(f).pointer("/meta/image").and_then(Value::as_str).is_some_and(|i| i.trim().starts_with('/')));
    if own && site_url(project)?.is_none() {
        eprintln!("note: a page has a meta.image, but a shared link shows it only when agui.json says where the site is: \"url\": \"https://shop.example.com\"");
    }
    Ok(())
}

/// What the page script reads: the routes (`{"/": "pages/index.artifact.json", ...}`), the global states, whose values it
/// keeps while the person moves between pages, and each page's title and description.
pub fn routes_json(project: &Path, pages: &[Page], shared: &[String]) -> String {
    let layout = read_json(&dir(project).join(LAYOUT));
    let meta: serde_json::Map<String, Value> = pages.iter().map(|p| (p.route.clone(), Head::of(&[&p.made.as_ref().map(|m| m.doc.clone()).unwrap_or_else(|| read_json(&p.file)), &layout]).json())).collect();
    let m: serde_json::Map<String, Value> = pages.iter().map(|p| (p.route.clone(), json!(p.artifact))).collect();
    let mut table = json!({ "routes": m, "sharedState": shared, "meta": meta });
    if let Ok(Some(url)) = site_url(project) {
        table["url"] = json!(url);
    }
    table.to_string()
}
