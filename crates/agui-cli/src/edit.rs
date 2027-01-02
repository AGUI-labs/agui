//! The screen editor's server side: a change asked for on the page (a prop, a text, a node added, removed or moved) is made
//! in the project's own JSON file, checked by the compiler first, and undone on request. `agui dev` offers it to the page it
//! serves; `agui start --edit` to a person who gave the edit password (then the site is built again after each change).
//!
//! The page names a node by its source pointer, the JSON Pointer the compiler gave it in the page as compiled: the page's own
//! file, with the layout's and the shared components added (see pages::with_shared). A segment `~Name` in it means "inside the
//! expansion of the component Name": a component the project defines (in the page, the layout or src/components/) is edited
//! in its template, in the file that defines it; one the project does not define (the built-in Box, a registry's own
//! composite) is edited where it is used.
//!
//!   {"op": "set",       "route": "/users", "at": <source pointer>, "path": "props/label", "value": "Save"}   value null removes it
//!   {"op": "replace",   ..., "at", "node": {...}}             the whole node (the JSON editor, the AI)
//!   {"op": "insert",    ..., "at", "where": "before" | "after" | "inside", "node": {...}}
//!   {"op": "delete",    ..., "at"}
//!   {"op": "move",      ..., "at", "dir": "up" | "down"}
//!   {"op": "places",    ..., "at", "design": false}           read only: where the part may be dragged to: {"at": <the part that is
//!                                                             dragged: the component on the page, for a part of its template>, "name", "version": <of its file>,
//!                                                             "to": [{"at", "name", "component", "kids", "list": before and after it, "side": left and right
//!                                                             of it, "into": inside it}]}
//!   {"op": "place",     ..., "at", "to": <pointer>, "where": "before" | "after" | "inside" | "left" | "right", "small": true}
//!                                                             left and right put both in a row (see ROW); "version" of
//!                                                             "places": refused when the file changed since
//!   {"op": "duplicate", ..., "at"}
//!   {"op": "undo"}                                            a change may carry "sel" (any JSON: what was selected before it);
//!                                                             the answer of its undo gives it back
//!   {"op": "ai", ..., "at", "prompt": "..."}                  see ai.rs; other changes go on while the model thinks
//!   {"op": "theme", "theme": {"preset": "ocean", "brand": "sky"}}   the look of the whole site, in agui.json (null: the usual one);
//!                                                             the answer (and undo's) has "page": what the page puts on itself
//!                                                             and "own": the project's own colours that cover the theme's
//!   {"op": "themeColors"}                                     takes those out of the project's own CSS
//!   {"op": "node",      ..., "at"}                            read only: the node's JSON, its file, what it is part of, and
//!                                                             the list it repeats in ("repeat": {"at", "of", "as"}), if any
//!   {"op": "item", "route", "list": "products", "index": 3, "id": 7, "field": "name", "value": "Shoes"}
//!                       ("was": the item as the page shows it, to find one that has no id; "twin": [1, 2] is the second of two just like it)
//!                       one item of a list of state changes (the one product, not every card): in the file when the list is
//!                       written there ("initial"), in data/ when an AGUI data API fills it; a list from another server is
//!                       refused with where it comes from ("from": "server", "url")
//! The answer: {"ok": true, "at": <the node's source pointer now>, "file": "src/pages/users.json"} or {"ok": false, "error": "..."}.
use crate::jsonedit::{pointer, segments, Doc};
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::sync::Mutex;

/// A change made, for undo.
struct Change {
    file: PathBuf,
    /// the file's text before and after
    old: String,
    new: String,
    /// what was selected on the page before a change that moves parts ("sel" of the request): undo's answer gives it back
    sel: Option<Value>,
    step: Step,
}
static UNDO: Mutex<Vec<Change>> = Mutex::new(Vec::new());

fn remember(file: PathBuf, old: String, new: String, step: Step) {
    for w in WATCHED.lock().unwrap().iter_mut().filter(|w| w.file == file) {
        w.wrote(&old, &new);
        w.steps.push((step.clone(), true));
    }
    UNDO.lock().unwrap().push(Change { file, old, new, sel: None, step });
}

/// What a change did to the places of the parts in its file (pointers in the file).
#[derive(Debug, Clone, PartialEq)]
pub enum Step {
    /// every part is where it was
    Stay,
    /// a part came into this list at this position
    Added(String, usize),
    /// the part at this position of this list went away
    Removed(String, usize),
    /// a part of this list went from the first position to the second
    Moved(String, usize, usize),
    /// the part went from here to there (its pointer after the change), maybe into another list
    Placed(String, String),
    /// the part here was put in a row of its own (it is the first part of the row now), and the way back
    Wrapped(String),
    Unwrapped(String),
    /// one after the other
    Many(Vec<Step>),
    /// the part here was written again: the parts inside it can be anywhere
    Rewritten(String),
}

/// Where a part went.
#[derive(Debug, Clone, PartialEq)]
pub enum Went {
    To(String),
    /// it was removed
    Gone,
    /// not known: the file was changed by something else too, or a part around it was written again
    Unsure,
}

impl Step {
    fn back(&self) -> Step {
        match self.clone() {
            Step::Added(l, i) => Step::Removed(l, i),
            Step::Removed(l, i) => Step::Added(l, i),
            Step::Moved(l, i, j) => Step::Moved(l, j, i),
            Step::Placed(a, b) => Step::Placed(b, a),
            Step::Wrapped(p) => Step::Unwrapped(p),
            Step::Unwrapped(p) => Step::Wrapped(p),
            Step::Many(v) => Step::Many(v.iter().rev().map(Step::back).collect()),
            same => same,
        }
    }

    /// Where the part at `ptr` is after this step.
    fn apply(&self, ptr: &str) -> Went {
        let (list, to): (&str, Box<dyn Fn(usize) -> Option<usize>>) = match self {
            Step::Stay => return Went::To(ptr.into()),
            Step::Rewritten(at) => return if ptr.starts_with(&format!("{at}/")) { Went::Unsure } else { Went::To(ptr.into()) },
            Step::Placed(from, to) => {
                if let Some(rest) = inside(ptr, from) {
                    return Went::To(format!("{to}{rest}"));
                }
                let (Some((fl, fi)), Some((tl, ti))) = (in_list(from), in_list(to)) else { return Went::Unsure };
                return Step::Many(vec![Step::Removed(fl, fi), Step::Added(tl, ti)]).apply(ptr);
            }
            Step::Wrapped(p) => return Went::To(inside(ptr, p).map_or(ptr.into(), |rest| format!("{p}/children/0{rest}"))),
            Step::Unwrapped(p) => {
                return match (inside(ptr, &format!("{p}/children/0")), inside(ptr, p)) {
                    (Some(rest), _) => Went::To(format!("{p}{rest}")),
                    (_, Some(_)) => Went::Gone, // the row itself
                    _ => Went::To(ptr.into()),
                }
            }
            Step::Many(v) => {
                return v.iter().fold(Went::To(ptr.into()), |at, s| match at {
                    Went::To(p) => s.apply(&p),
                    other => other,
                })
            }
            Step::Added(l, i) => (l, Box::new(move |n| Some(if n >= *i { n + 1 } else { n }))),
            Step::Removed(l, i) => (l, Box::new(move |n| if n == *i { None } else { Some(if n > *i { n - 1 } else { n }) })),
            Step::Moved(l, i, j) => (
                l,
                Box::new(move |n| {
                    Some(match n {
                        n if n == *i => *j,
                        n if *i < n && n <= *j => n - 1,
                        n if *j <= n && n < *i => n + 1,
                        n => n,
                    })
                }),
            ),
        };
        let Some(rest) = ptr.strip_prefix(list).and_then(|r| r.strip_prefix('/')) else { return Went::To(ptr.into()) };
        let (n, inside) = rest.split_once('/').map_or((rest, String::new()), |(n, r)| (n, format!("/{r}")));
        let Ok(n) = n.parse() else { return Went::To(ptr.into()) };
        to(n).map_or(Went::Gone, |n| Went::To(format!("{list}/{n}{inside}")))
    }
}

/// A part that is followed through the changes made meanwhile (the AI is thinking about it).
struct Watched {
    id: u64,
    file: PathBuf,
    ptr: String,
    /// the file as the last change left it: other text means that something else wrote it (a text editor, git)
    text: String,
    alone: bool,
    /// the steps since, and whether undo takes the step away (else it is itself the undo of a change made before)
    steps: Vec<(Step, bool)>,
}
static WATCHED: Mutex<Vec<Watched>> = Mutex::new(Vec::new());

impl Watched {
    fn wrote(&mut self, old: &str, new: &str) {
        self.alone &= self.text == old;
        self.text = new.into();
    }

    fn undone(&mut self, step: &Step) {
        match self.steps.last() {
            Some((_, true)) => drop(self.steps.pop()),
            _ => self.steps.push((step.back(), false)),
        }
    }

    fn now(&self, text: &str) -> Went {
        if !self.alone || self.text != text {
            return Went::Unsure;
        }
        self.steps.iter().fold(Went::To(self.ptr.clone()), |at, (step, _)| match at {
            Went::To(p) => step.apply(&p),
            other => other,
        })
    }
}

/// Follows a part until it is dropped.
pub struct Watch(u64);

impl Watch {
    pub fn new(file: &Path, ptr: &str, text: &str) -> Watch {
        static NEXT: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
        let id = NEXT.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        WATCHED.lock().unwrap().push(Watched { id, file: file.into(), ptr: ptr.into(), text: text.into(), alone: true, steps: vec![] });
        Watch(id)
    }

    /// Where the part is now, in the file whose text is `text`.
    pub fn now(&self, text: &str) -> Went {
        WATCHED.lock().unwrap().iter().find(|w| w.id == self.0).map_or(Went::Unsure, |w| w.now(text))
    }
}

impl Drop for Watch {
    fn drop(&mut self) {
        WATCHED.lock().unwrap().retain(|w| w.id != self.0);
    }
}

/// The last change was to the part at `at`: the AI's part may have moved since it was asked, so the request's "sel" is old.
pub fn selected_at(req: &Value, at: &str) {
    if let (Some(Value::Object(sel)), Some(last)) = (req.get("sel"), UNDO.lock().unwrap().last_mut()) {
        let mut sel = sel.clone();
        sel.insert("at".into(), at.into());
        last.sel = Some(Value::Object(sel));
    }
}

/// Runs one change with the build lock held (no build reads a file half way through it), and keeps with it what was selected.
pub fn locked<T>(req: &Value, f: impl FnOnce() -> T) -> T {
    let _build = crate::scaffold::BUILD_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let before = UNDO.lock().unwrap().len();
    let r = f();
    let mut undo = UNDO.lock().unwrap();
    if undo.len() > before {
        let last = undo.last_mut().expect("longer than before");
        if last.sel.is_none() {
            last.sel = req.get("sel").cloned();
        }
    }
    r
}

/// Where a node is: the file, and how a pointer in it maps to the page's source pointers.
#[derive(Debug, Clone)]
pub struct Place {
    pub file: PathBuf,
    /// the node's pointer in the file
    pub ptr: String,
    /// source pointers start with `src_base`, the file's pointers with `file_base`; the rest is the same
    src_base: String,
    file_base: String,
    /// inside the template of this component (edited for every use of it)
    pub template_of: Option<String>,
    /// the source pointer of the component on the page that this template part belongs to
    pub instance: Option<String>,
}

impl Place {
    /// The source pointer of a pointer in this file.
    fn source_of(&self, file_ptr: &str) -> String {
        format!("{}{}", self.src_base, file_ptr.strip_prefix(&self.file_base).unwrap_or(""))
    }
}

fn read_json(f: &Path) -> Option<Value> {
    std::fs::read_to_string(f).ok().and_then(|t| serde_json::from_str(&t).ok())
}

/// The file of the page at `route`.
pub fn page_file(project: &Path, route: &str) -> Result<PathBuf, String> {
    if !crate::pages::active(project) {
        let p = crate::scaffold::config()?;
        return Ok(project.join(p.doc));
    }
    let want = match route.trim_end_matches('/') {
        "" => "/",
        r => r,
    };
    let pages = crate::pages::discover_some(project)?.0;
    pages.into_iter().find(|p| p.route == want).map(|p| p.file).ok_or_else(|| format!("no page at {want}"))
}

/// The file that defines the component `name`, as the compiler sees it: the page's own, else the layout's, else src/components/.
fn component_file(project: &Path, page: &Path, name: &str) -> Option<PathBuf> {
    let has = |f: &Path| read_json(f).is_some_and(|v| v.get("components").and_then(|c| c.get(name)).is_some_and(|c| c.get("template").is_some()));
    if has(page) {
        return Some(page.to_path_buf());
    }
    if crate::pages::active(project) {
        let layout = crate::pages::dir(project).join(crate::pages::LAYOUT);
        if has(&layout) {
            return Some(layout);
        }
        return crate::pages::json_files(&crate::pages::shared_dir(project, "components")).into_iter().find(|f| has(f));
    }
    None
}

/// Where the node with source pointer `at` on the page at `route` is written.
pub fn resolve(project: &Path, route: &str, at: &str) -> Result<Place, String> {
    let page = page_file(project, route)?;
    // the compiler writes `~Name` as it is (not escaped as ~0), so a source pointer is split and joined as text
    let segs: Vec<String> = if at.is_empty() { vec![] } else { at.trim_start_matches('/').split('/').map(String::from).collect() };
    let raw = |s: &[String]| -> String { s.iter().map(|x| format!("/{x}")).collect() };
    let mut place = Place { file: page.clone(), ptr: String::new(), src_base: String::new(), file_base: String::new(), template_of: None, instance: None };
    let mut cut = segs.len();
    for (i, s) in segs.iter().enumerate() {
        let Some(name) = s.strip_prefix('~') else { continue };
        match component_file(project, &page, name) {
            Some(f) => {
                place.instance = Some(raw(&segs[..i]));
                place.src_base = raw(&segs[..=i]);
                place.file_base = pointer(&["components".into(), name.to_string(), "template".into()]);
                place.file = f;
                place.template_of = Some(name.to_string());
            }
            None => {
                // the built-in Box or a registry's composite: what was written is the component itself
                cut = i;
                break;
            }
        }
    }
    let src = raw(&segs[..cut]);
    let rest = src.strip_prefix(&place.src_base).ok_or("a pointer outside its template")?;
    place.ptr = format!("{}{rest}", place.file_base);
    Ok(place)
}

/// The nearest list (`each`) the node at `at` is repeated in: its source pointer, the state it goes over (`state.products`) and
/// the name of one item (`p`). A component's template part inside a list is repeated with its component.
fn repeat_of(project: &Path, route: &str, at: &str) -> Option<Value> {
    let segs: Vec<&str> = at.trim_start_matches('/').split('/').collect();
    for i in (1..segs.len()).rev() {
        let prefix: String = segs[..i].iter().map(|x| format!("/{x}")).collect();
        let Ok(place) = resolve(project, route, &prefix) else { continue };
        let Some(n) = read_json(&place.file).and_then(|v| v.pointer(&place.ptr).cloned()) else { continue };
        if n.get("kind").and_then(Value::as_str) == Some("each") {
            let of = n.get("of").and_then(|o| o.get("bind")).and_then(Value::as_str).unwrap_or("").to_string();
            return Some(json!({"at": prefix, "of": of, "as": n.get("as").cloned().unwrap_or(Value::Null)}));
        }
    }
    None
}

/// The files that may declare state and resources for the page: the page, the layout, src/state/ and src/api/.
fn state_files(project: &Path, page: &Path) -> Vec<PathBuf> {
    let mut v = vec![page.to_path_buf()];
    if crate::pages::active(project) {
        v.push(crate::pages::dir(project).join(crate::pages::LAYOUT));
        v.extend(crate::pages::json_files(&crate::pages::shared_dir(project, "state")));
        v.extend(crate::pages::json_files(&crate::pages::shared_dir(project, "api")));
    }
    v
}

/// Which item of a list in a file the person changed. One with an id is found by it. One without: the place on the page is not
/// its place in the file once the page added or removed items, so it must be the item the person saw (`was`), or the only one
/// with the same texts (a box may be ticked, a number raised, while the page runs).
fn find_item(init: &[Value], id: Option<&Value>, index: Option<usize>, was: Option<&Value>, twin: Option<&Value>) -> Option<usize> {
    if id.is_some() {
        return init.iter().position(|it| it.get("id") == id);
    }
    let Some(was) = was.filter(|w| w.is_object()) else { return index.filter(|i| *i < init.len()) };
    let all = |same: &dyn Fn(&Value) -> bool| -> Vec<usize> { (0..init.len()).filter(|&i| same(&init[i])).collect() };
    let only = |v: Vec<usize>| if v.len() == 1 { Some(v[0]) } else { None };
    let same = all(&|it| it == was);
    if !same.is_empty() {
        // several are the same: `twin` says which of them, [0-based, how many]; no guess when the page has more or fewer
        let at = |i: usize| twin.and_then(|t| t.get(i)).and_then(Value::as_u64).map(|n| n as usize);
        return match (at(0), at(1)) {
            (Some(nth), Some(n)) if n == same.len() => same.get(nth).copied(),
            (Some(_), Some(_)) => None,
            _ => only(same),
        };
    }
    let texts = |it: &Value| -> Vec<(String, String)> { it.as_object().map(|m| m.iter().filter_map(|(k, v)| Some((k.clone(), v.as_str().filter(|s| !s.is_empty())?.to_string()))).collect()).unwrap_or_default() };
    let mine = texts(was);
    if mine.is_empty() { None } else { only(all(&|it| texts(it) == mine)) }
}

/// Changes one field of one item of a list of state: see `item` at the top of this file.
fn change_item(project: &Path, req: &Value) -> Result<Value, Value> {
    let fail = |e: String| json!({"ok": false, "error": e});
    let route = req.get("route").and_then(Value::as_str).unwrap_or("/");
    let list = req.get("list").and_then(Value::as_str).ok_or_else(|| fail("\"list\" is missing".into()))?;
    // "check": only where a change would go, nothing written
    let check = req.get("check").and_then(Value::as_bool) == Some(true);
    let field = req.get("field").and_then(Value::as_str).filter(|f| !f.is_empty() && !f.contains('/'));
    let field = match field {
        Some(f) => f,
        None if check => "",
        None => return Err(fail("\"field\" is missing".into())),
    };
    let index = req.get("index").and_then(Value::as_u64).map(|i| i as usize);
    let value = req.get("value").cloned().unwrap_or(Value::Null);
    let page = page_file(project, route).map_err(fail)?;
    let files = state_files(project, &page);
    // a list written in a file: its item there
    for f in &files {
        let Some(v) = read_json(f) else { continue };
        let Some(init) = v.pointer(&pointer(&["state".into(), list.into(), "initial".into()])).and_then(Value::as_array) else { continue };
        if init.is_empty() {
            break;
        }
        // the item with this id, else the one at this place
        let id = req.get("id").filter(|i| !i.is_null());
        if check {
            return Ok(json!({"ok": true, "where": "file", "file": rel(project, f)}));
        }
        let i = find_item(init, id, index, req.get("was"), req.get("twin"))
            .ok_or_else(|| fail(format!("this item of state.{list} is not in {} as the page shows it (it was added or changed while the page ran): reload the page, then change it", rel(project, f))))?;
        let old = std::fs::read_to_string(f).map_err(|e| fail(e.to_string()))?;
        let mut doc = Doc::new(&old).map_err(|e| fail(e))?;
        doc.set(&pointer(&["state".into(), list.into(), "initial".into(), i.to_string(), field.into()]), &value).map_err(fail)?;
        write_checked(project, f, &old, &doc.text, Step::Stay)?;
        return Ok(json!({"ok": true, "file": rel(project, f), "item": i}));
    }
    // a list a resource fills: from the data API (data/<name>.json), that item there; from another server, not here
    for f in &files {
        let Some(v) = read_json(f) else { continue };
        let Some(res) = v.get("resources").and_then(Value::as_object) else { continue };
        // "into": "products", or "fields": {"products": "items", ...}
        let Some(r) = res.values().find(|r| r.get("into").and_then(Value::as_str) == Some(list) || r.get("fields").and_then(Value::as_object).is_some_and(|f| f.contains_key(list))) else { continue };
        let url = r.get("url").and_then(Value::as_str).unwrap_or("").to_string();
        let path = url.split(['?', '#']).next().unwrap_or("").to_string();
        let id = req.get("id").filter(|i| !i.is_null()).map(|i| i.as_str().map(String::from).unwrap_or_else(|| i.to_string()));
        if crate::data::serves(project, &path) && (check || id.is_some()) {
            let name = path.trim_start_matches(crate::data::PREFIX).trim_matches('/').to_string();
            let file = crate::data::dir(project).join(format!("{name}.json"));
            if check {
                return Ok(json!({"ok": true, "where": "data", "file": rel(project, &file)}));
            }
            if field == "id" {
                return Err(fail("the id of an item of the data API cannot change: its address is made from it".into()));
            }
            let id = id.unwrap_or_default();
            let old = std::fs::read_to_string(&file).unwrap_or_default();
            let body = json!({ field: value }).to_string();
            let (code, bytes) = crate::data::handle(project, "PATCH", &format!("{path}/{id}"), body.as_bytes()).ok_or_else(|| fail("the data API did not answer".into()))?;
            if !code.starts_with("200") {
                return Err(fail(format!("the data API answered {code}: {}", String::from_utf8_lossy(&bytes))));
            }
            if let Ok(new) = std::fs::read_to_string(&file) {
                if old != new {
                    remember(file.clone(), old, new, Step::Stay);
                }
            }
            return Ok(json!({"ok": true, "file": rel(project, &file)}));
        }
        if crate::data::serves(project, &path) {
            return Err(fail(format!("this item of state.{list} has no id, so the data API cannot find it")));
        }
        let server = crate::web::proxy_target(project, &path).map(|t| format!("your server {}", t.split("/api").next().unwrap_or(&t).trim_end_matches('/'))).unwrap_or_else(|| "its server".into());
        return Err(json!({"ok": false, "from": "server", "url": url, "error": format!("This item comes from {server} (GET {url}, into state.{list}), so it is changed there, not in these files. Changing the card here would change every item of the list.")}));
    }
    Err(fail(format!("state.{list} is not written in a file and no resource fills it")))
}

fn rel(project: &Path, f: &Path) -> String {
    crate::pages::label(project, f)
}

/// A node as the editor may add it: an object with a kind.
fn node_ok(v: &Value) -> Result<(), String> {
    match v.get("kind").and_then(Value::as_str) {
        Some(_) if v.is_object() => Ok(()),
        _ => Err("a node is an object with a \"kind\" (component, element, text, fragment or each)".into()),
    }
}

/// The node's array and index, when it is an item of a children list.
fn in_list(ptr: &str) -> Option<(String, usize)> {
    let segs = segments(ptr);
    let (last, parent) = segs.split_last()?;
    let i = last.parse::<usize>().ok()?;
    (parent.last().map(String::as_str) == Some("children")).then(|| (pointer(parent), i))
}

/// What follows `at` in `ptr`, when `ptr` is the part at `at` or something in it.
fn inside<'a>(ptr: &'a str, at: &str) -> Option<&'a str> {
    ptr.strip_prefix(at).filter(|r| r.is_empty() || r.starts_with('/'))
}

/// The row that a part dropped on the left or right of another makes. The first is for small parts (buttons), which keep their size;
/// the second for wide ones: as many columns as fit, all the same width. Under each other where there is no room (a phone).
const ROW: [&str; 2] = [
    "display: flex; flex-wrap: wrap; gap: 1rem; align-items: center",
    "display: grid; width: 100%; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: 1rem; align-items: start",
];

/// Is it a row that `ROW` made, with nothing else said about it?
fn is_row(n: &Value) -> bool {
    n.get("tag").and_then(Value::as_str) == Some("div")
        && n.as_object().is_some_and(|m| m.keys().all(|k| ["kind", "tag", "props", "children"].contains(&k.as_str())))
        && n.get("props").and_then(Value::as_object).is_some_and(|p| p.len() == 1 && p.get("style").and_then(Value::as_str).is_some_and(|s| ROW.contains(&s)))
}

/// The one part left in such a row: then the row is not needed.
fn alone_in_row(n: &Value) -> Option<Value> {
    match n.get("children")?.as_array()?.as_slice() {
        [one] if is_row(n) => Some(one.clone()),
        _ => None,
    }
}

/// Puts the part at `from` next to the part at `to`, or inside it. Returns its pointer after it, and what moved.
fn place_part(doc: &mut Doc, from: &str, to: &str, place: &str, small: bool) -> Result<(String, Step), String> {
    if inside(to, from).is_some() {
        return Err("a part cannot be moved next to itself or into itself".into());
    }
    let node = doc.get(from).ok_or("the node is not in the file")?;
    let target = doc.get(to).ok_or("the part to move it to is not in the file")?;
    let no_list = "this node is not in a list of children";
    let (mut from, mut to, mut place) = (from.to_string(), to.to_string(), place);
    in_list(&from).ok_or(no_list)?;
    let mut steps = vec![];
    // beside a row itself: the first or the last one of it
    if let ("left" | "right", true, Some(n)) = (place, is_row(&target), target.get("children").and_then(Value::as_array).map(Vec::len).filter(|n| *n > 0)) {
        to = format!("{to}/children/{}", if place == "left" { 0 } else { n - 1 });
        if to == from {
            return Ok((from, Step::Stay));
        }
    }
    // beside a part that is in such a row: the next one of that row
    if let ("left" | "right", Some((l, _))) = (place, in_list(&to)) {
        if doc.get(l.trim_end_matches("/children")).is_some_and(|n| is_row(&n)) {
            place = if place == "left" { "before" } else { "after" };
        }
    }
    if let "left" | "right" = place {
        in_list(&to).ok_or(no_list)?;
        doc.set(&to, &json!({"kind": "element", "tag": "div", "props": {"style": ROW[usize::from(!small)]}, "children": [target]}))?;
        let step = Step::Wrapped(to.clone());
        if let Went::To(p) = step.apply(&from) {
            from = p;
        }
        steps.push(step);
        to.push_str("/children/0");
        place = if place == "left" { "before" } else { "after" };
    }
    let (into, mut j) = match place {
        "before" | "after" => in_list(&to).map(|(l, j)| (l, j + usize::from(place == "after"))).ok_or(no_list)?,
        "inside" => {
            let l = format!("{to}/children");
            let n = doc.get(&l).and_then(|c| c.as_array().map(Vec::len)).unwrap_or(0);
            (l, n)
        }
        w => return Err(format!("\"where\" is before, after, inside, left or right, not {w}")),
    };
    let (list, i) = in_list(&from).ok_or(no_list)?;
    if into == list && (j == i || j == i + 1) {
        return Ok((from, Step::Stay)); // it is there already
    }
    doc.remove(&from)?;
    let into = if into == list {
        j -= usize::from(j > i);
        into
    } else {
        match Step::Removed(list.clone(), i).apply(&into) {
            Went::To(l) => l,
            _ => return Err("a part cannot be moved into itself".into()),
        }
    };
    doc.insert(&into, j, &node)?;
    let mut now = format!("{into}/{j}");
    let step = Step::Placed(from, now.clone());
    // the row it came from, with one part left
    if let Went::To(row) = step.apply(list.trim_end_matches("/children")) {
        if let Some(one) = doc.get(&row).as_ref().and_then(alone_in_row) {
            doc.set(&row, &one)?;
            steps.push(step);
            let step = Step::Unwrapped(row);
            if let Went::To(p) = step.apply(&now) {
                now = p;
            }
            steps.push(step);
            return Ok((now, Step::Many(steps)));
        }
    }
    steps.push(step);
    Ok((now, Step::Many(steps)))
}

/// A mark of what a file holds now, to see that it is still the same later.
fn version(file: &Path) -> String {
    use sha2::{Digest, Sha256};
    format!("{:x}", Sha256::digest(std::fs::read(file).unwrap_or_default()))[..16].to_string()
}

/// The nearest list (`each`) of the file that the part at `ptr` is repeated by.
fn each_around(v: &Value, ptr: &str) -> Option<String> {
    let segs = segments(ptr);
    (0..segs.len()).rev().map(|i| pointer(&segs[..i])).find(|p| v.pointer(p).and_then(|n| n.get("kind")).and_then(Value::as_str) == Some("each"))
}

/// Where the part at `from` may go, in the same file: next to or into each other part. Not into what a list repeats, and not into a
/// button, a link or a text (only the parts that are in there already change places).
fn places_for(v: &Value, base: &str, from: &str) -> Vec<(String, bool, bool, bool)> {
    const CLOSED: &[&str] = &["button", "a", "p", "h1", "h2", "h3", "h4", "h5", "h6", "label", "summary", "select", "option", "table", "svg", "img", "input", "textarea", "br", "hr", "video", "audio", "iframe", "canvas"];
    const CELLS: &[&str] = &["li", "tr", "td", "th", "thead", "tbody", "tfoot", "option", "dt", "dd"];
    let mine = in_list(from).map(|(l, _)| l).unwrap_or_default();
    let each = each_around(v, from);
    let mut out = vec![];
    fn walk(n: &Value, at: &str, open: bool, from: &str, mine: &str, each: Option<&str>, out: &mut Vec<(String, bool, bool, bool)>) {
        if at == from {
            return;
        }
        let text = |k: &str| n.get(k).and_then(Value::as_str).unwrap_or("");
        let (kind, tag) = (text("kind"), text("tag"));
        let kids = format!("{at}/children");
        let part = kind == "element" || kind == "component";
        let list = in_list(at);
        let near = list.as_ref().is_some_and(|(l, _)| open || l == mine);
        let into = part && open && !CLOSED.contains(&tag) || kids == mine && part;
        if part && (near || into) {
            out.push((at.to_string(), near, near && open && !CELLS.contains(&tag), into));
        }
        // inside another list: a part put there would be repeated
        if kind == "each" && each != Some(at) && !inside(from, at).is_some_and(|r| !r.is_empty()) {
            return;
        }
        let open = if kind == "each" { each == Some(at) } else { open && !CLOSED.contains(&tag) };
        for (i, k) in n.get("children").and_then(Value::as_array).into_iter().flatten().enumerate() {
            walk(k, &format!("{kids}/{i}"), open, from, mine, each, out);
        }
    }
    if let Some(n) = v.pointer(base) {
        // a part of a list's design stays in that list: outside it there is no item to show
        walk(n, base, each.is_none(), from, &mine, each.as_deref(), &mut out);
    }
    out
}

/// A copy without its `key`s, so it does not repeat one (UI3001).
fn without_keys(v: &Value) -> Value {
    match v {
        Value::Object(m) => Value::Object(m.iter().filter(|(k, _)| *k != "key").map(|(k, x)| (k.clone(), without_keys(x))).collect()),
        Value::Array(a) => Value::Array(a.iter().map(without_keys).collect()),
        _ => v.clone(),
    }
}

/// What `change` did to the places of the parts: the node was at `at`, `after` is what it answered.
fn step_of(req: &Value, at: &str, after: Option<&str>) -> Step {
    let text = |k: &str| req.get(k).and_then(Value::as_str).unwrap_or("");
    let here = in_list(at);
    match (text("op"), here, after.and_then(in_list)) {
        ("insert" | "duplicate", _, Some((list, i))) => Step::Added(list, i),
        ("delete", Some((list, i)), _) => Step::Removed(list, i),
        ("move", Some((list, i)), Some((_, j))) => Step::Moved(list, i, j),
        // a value of the part itself; a path that reaches into a list of parts (or from the whole file) can move them
        ("set", ..) if !at.is_empty() && !text("path").split('/').any(|s| s == "children") => Step::Stay,
        _ => Step::Rewritten(at.into()),
    }
}

/// Makes the change in the file's text. Returns the text and the node's pointer in the file after it.
fn change(doc: &mut Doc, place: &Place, req: &Value) -> Result<Option<String>, String> {
    let at = place.ptr.clone();
    let op = req.get("op").and_then(Value::as_str).unwrap_or("");
    let node = || -> Result<Value, String> {
        let n = req.get("node").cloned().ok_or("\"node\" is missing")?;
        node_ok(&n)?;
        Ok(n)
    };
    let whole_template = place.template_of.is_some() && at == place.file_base;
    let list = || in_list(&at).ok_or(if whole_template { "this is the whole component: select it on the page (the button \"the component\") to add or move next to it" } else { "this node is not in a list of children" });
    match op {
        "set" => {
            let path = req.get("path").and_then(Value::as_str).ok_or("\"path\" is missing")?;
            if path.is_empty() || path.split('/').any(|s| s.is_empty()) || ["kind", "children"].contains(&path) {
                return Err(format!("\"{path}\" cannot be set here"));
            }
            let target = format!("{at}/{path}");
            match req.get("value") {
                None | Some(Value::Null) => {
                    if doc.get(&target).is_some() {
                        doc.remove(&target)?;
                        // an object left empty goes too ("props": {})
                        let parent = target.rsplit_once('/').map(|(p, _)| p.to_string()).unwrap_or_default();
                        if parent != at && doc.get(&parent).is_some_and(|v| v.as_object().is_some_and(|m| m.is_empty())) {
                            doc.remove(&parent)?;
                        }
                    }
                }
                Some(v) => doc.set(&target, v)?,
            }
            Ok(Some(at))
        }
        "replace" => {
            doc.update(&at, &node()?)?;
            Ok(Some(at))
        }
        "insert" => {
            let n = node()?;
            match req.get("where").and_then(Value::as_str).unwrap_or("after") {
                "inside" => {
                    let kids = doc.get(&format!("{at}/children")).and_then(|c| c.as_array().map(|a| a.len())).unwrap_or(0);
                    doc.insert(&format!("{at}/children"), kids, &n)?;
                    Ok(Some(format!("{at}/children/{kids}")))
                }
                w @ ("before" | "after") => {
                    let (arr, i) = list()?;
                    let j = if w == "before" { i } else { i + 1 };
                    doc.insert(&arr, j, &n)?;
                    Ok(Some(format!("{arr}/{j}")))
                }
                w => Err(format!("\"where\" is before, after or inside, not {w}")),
            }
        }
        "delete" => {
            let (arr, _) = list()?;
            doc.remove(&at)?;
            // the parent node is selected after
            Ok(Some(arr.trim_end_matches("/children").to_string()))
        }
        "duplicate" => {
            let (arr, i) = list()?;
            let n = doc.get(&at).ok_or("the node is not in the file")?;
            doc.insert(&arr, i + 1, &without_keys(&n))?;
            Ok(Some(format!("{arr}/{}", i + 1)))
        }
        "move" => {
            let (arr, i) = list()?;
            let len = doc.get(&arr).and_then(|a| a.as_array().map(|a| a.len())).unwrap_or(0);
            let j = match req.get("dir").and_then(Value::as_str) {
                Some("up") if i > 0 => i - 1,
                Some("down") if i + 1 < len => i + 1,
                Some("up" | "down") => return Err("it is already at that end of its list".into()),
                _ => return Err("\"dir\" is up or down".into()),
            };
            let n = doc.get(&at).ok_or("the node is not in the file")?;
            doc.remove(&at)?;
            doc.insert(&arr, j, &n)?;
            Ok(Some(format!("{arr}/{j}")))
        }
        _ => Err(format!("unknown op {op:?}")),
    }
}

/// The compiler's errors for the whole project now, one line each, and the report text.
pub fn errors_now() -> Result<(Vec<String>, String), String> {
    crate::scaffold::check_all()
}

/// Writes `text` to `file` if the project then compiles with no error it did not have before; else puts the old text back.
pub fn write_checked(project: &Path, file: &Path, old: &str, text: &str, step: Step) -> Result<(), Value> {
    let fail = |e: String| json!({"ok": false, "error": e});
    if old == text {
        // nothing changed: nothing to undo. Two parts just alike may have changed places: the one that is followed is the other now
        if step != Step::Stay {
            WATCHED.lock().unwrap().iter_mut().filter(|w| w.file == file).for_each(|w| w.steps.push((step.clone(), false)));
        }
        return Ok(());
    }
    let (before, _) = errors_now().map_err(fail)?;
    std::fs::write(file, text).map_err(|e| fail(format!("cannot write {}: {e}", rel(project, file))))?;
    // (a save made elsewhere while this was checked stays: only what was written here is taken back)
    let put_back = || {
        if std::fs::read_to_string(file).is_ok_and(|now| now == text) {
            let _ = std::fs::write(file, old);
        }
    };
    let (after, report) = match errors_now() {
        Ok(r) => r,
        Err(e) => {
            put_back();
            return Err(fail(e));
        }
    };
    let new: Vec<&String> = after.iter().filter(|e| !before.contains(e)).collect();
    if !new.is_empty() {
        put_back();
        let lines: Vec<String> = report.lines().filter(|l| !l.trim().is_empty()).map(String::from).collect();
        return Err(json!({"ok": false, "error": format!("the compiler refused the change, so {} was not changed", rel(project, file)), "report": lines.join("\n")}));
    }
    remember(file.to_path_buf(), old.to_string(), text.to_string(), step);
    Ok(())
}

/// Answers one request of the screen editor (see the top of this file).
pub fn handle(project: &Path, req: &Value) -> Value {
    // the AI takes a while: it holds the lock only to read and to write (see ai::edit)
    let answer = if req.get("op").and_then(Value::as_str) == Some("ai") { crate::ai::edit(project, req) } else { locked(req, || run(project, req)) };
    match answer {
        Ok(v) | Err(v) => v,
    }
}

fn run(project: &Path, req: &Value) -> Result<Value, Value> {
    let fail = |e: String| json!({"ok": false, "error": e});
    let op = req.get("op").and_then(Value::as_str).unwrap_or("");
    if op == "undo" {
        let mut undo = UNDO.lock().unwrap();
        let Some(Change { file, old, new, sel, step }) = undo.pop() else { return Err(fail("nothing to undo".into())) };
        if std::fs::read_to_string(&file).ok().as_deref() != Some(new.as_str()) {
            undo.clear();
            return Err(fail(format!("{} changed since: undo stops here", rel(project, &file))));
        }
        drop(undo);
        std::fs::write(&file, &old).map_err(|e| fail(e.to_string()))?;
        for w in WATCHED.lock().unwrap().iter_mut().filter(|w| w.file == file) {
            w.wrote(&new, &old);
            w.undone(&step);
        }
        let mut answer = json!({"ok": true, "file": rel(project, &file)});
        if let Some(sel) = sel {
            answer["sel"] = sel;
        }
        if file == project.join("agui.json") {
            answer["theme"] = crate::pages::config(project).get("theme").cloned().unwrap_or(Value::Null);
            answer["page"] = crate::theme::of(project).json();
        } else if file == crate::pages::styles_file(project) {
            answer["own"] = crate::theme::own_colors(project);
        }
        return Ok(answer);
    }
    if op == "theme" {
        let theme = req.get("theme").cloned().unwrap_or(Value::Null);
        let page = crate::theme::parse(&theme).map_err(fail)?.json();
        let file = project.join("agui.json");
        let old = std::fs::read_to_string(&file).map_err(|e| fail(format!("cannot read agui.json: {e}")))?;
        let mut doc = Doc::new(&old).map_err(|e| fail(format!("agui.json: {e}")))?;
        if !theme.is_null() {
            doc.set("/theme", &theme).map_err(fail)?;
        } else if doc.get("/theme").is_some() {
            doc.remove("/theme").map_err(fail)?;
        }
        if doc.text != old {
            std::fs::write(&file, &doc.text).map_err(|e| fail(format!("cannot write agui.json: {e}")))?;
            remember(file, old, doc.text, Step::Stay);
        }
        return Ok(json!({"ok": true, "file": "agui.json", "theme": theme, "page": page, "own": crate::theme::own_colors(project)}));
    }
    if op == "themeColors" {
        let file = crate::pages::styles_file(project);
        let old = std::fs::read_to_string(&file).map_err(|e| fail(format!("cannot read {}: {e}", rel(project, &file))))?;
        let (new, names) = crate::theme::without_own_colors(&old);
        if !names.is_empty() {
            std::fs::write(&file, &new).map_err(|e| fail(format!("cannot write {}: {e}", rel(project, &file))))?;
            remember(file.clone(), old, new, Step::Stay);
        }
        return Ok(json!({"ok": true, "file": rel(project, &file), "colors": names, "own": null}));
    }
    if op == "item" {
        return change_item(project, req);
    }
    let route = req.get("route").and_then(Value::as_str).unwrap_or("/");
    let at = req.get("at").and_then(Value::as_str).unwrap_or("/root");
    let place = resolve(project, route, at).map_err(fail)?;
    let old = std::fs::read_to_string(&place.file).map_err(|e| fail(format!("cannot read {}: {e}", rel(project, &place.file))))?;
    if place.file.extension().is_some_and(|x| x == "md") {
        return Err(fail(format!("this page is written in Markdown: change {}", rel(project, &place.file))));
    }
    let mut doc = Doc::new(&old).map_err(|e| fail(format!("{}: {e}", rel(project, &place.file))))?;
    // a page made for each Markdown file: what is in its {"kind": "slot"} is written in that file
    let segs: Vec<&str> = place.ptr.split('/').collect();
    if (2..=segs.len()).any(|i| doc.get(&segs[..i].join("/")).is_some_and(|n| n.get("kind").and_then(Value::as_str) == Some("slot"))) {
        return Err(fail(format!("this part is the page's Markdown: change it in its .md file in {}/", rel(project, &crate::markdown::dir(project)))));
    }
    if op == "node" {
        let node = doc.get(&place.ptr).ok_or_else(|| fail("the node is not in the file".into()))?;
        return Ok(json!({"ok": true, "at": place.source_of(&place.ptr), "node": node, "file": rel(project, &place.file), "templateOf": place.template_of, "instance": place.instance, "inList": in_list(&place.ptr).is_some(), "repeat": repeat_of(project, route, at)}));
    }
    if op == "places" {
        // a part of a component's template: the component is dragged, unless its design is being changed
        let (mut place, design) = (place, req.get("design").and_then(Value::as_bool) == Some(true));
        while let (false, Some(at)) = (design, place.instance.clone()) {
            place = resolve(project, route, &at).map_err(fail)?;
        }
        let v = read_json(&place.file).ok_or_else(|| fail(format!("cannot read {}", rel(project, &place.file))))?;
        if in_list(&place.ptr).is_none() {
            return Err(fail(if place.template_of.is_some() { "this is the whole component: it is moved on the page, not in its design" } else { "this part is the page itself, or a part of the layout that every page shows: it cannot be moved here" }.into()));
        }
        if let (false, Some(each)) = (design, each_around(&v, &place.ptr)) {
            // the part around the list, which can be moved
            let around = in_list(&each).map(|(l, _)| l.trim_end_matches("/children").to_string()).filter(|p| in_list(p).is_some() && v.pointer(p).and_then(|n| n.get("kind")).is_some_and(|k| k == "element" || k == "component")).map(|p| place.source_of(&p));
            return Err(json!({"ok": false, "error": "this is one item of a list: its place comes from the data", "around": around}));
        }
        let base = if place.template_of.is_some() { place.file_base.clone() } else { "/root".into() };
        let to: Vec<Value> = places_for(&v, &base, &place.ptr).into_iter().map(|(p, list, side, into)| {
            let n = v.pointer(&p).cloned().unwrap_or_default();
            json!({"at": place.source_of(&p), "name": n.get("name").or(n.get("tag")).cloned(), "component": n.get("name").is_some(), "kids": n.get("children").and_then(Value::as_array).is_some_and(|k| !k.is_empty()), "list": list, "side": side, "into": into})
        }).collect();
        let n = v.pointer(&place.ptr).cloned().ok_or_else(|| fail("the node is not in the file".into()))?;
        return Ok(json!({"ok": true, "at": place.source(), "version": version(&place.file), "name": n.get("name").or(n.get("tag")).cloned(), "to": to}));
    }
    if op == "place" {
        let text = |k: &str| req.get(k).and_then(Value::as_str).unwrap_or("");
        if let Some(k) = ["at", "to", "where"].iter().find(|k| text(k).is_empty()) {
            return Err(fail(format!("\"{k}\" is missing")));
        }
        // the places were asked for when the drag began: another change since (the AI, a text editor) may have moved the parts
        if req.get("version").is_some_and(|v| !v.is_null() && v != "" && *v != json!(version(&place.file))) {
            return Err(fail("the page changed while you were dragging: drag it again".into()));
        }
        let to = resolve(project, route, text("to")).map_err(fail)?;
        if (&to.file, &to.file_base) != (&place.file, &place.file_base) {
            return Err(fail("a part can be moved inside its own page or component only".into()));
        }
        let (at, step) = place_part(&mut doc, &place.ptr, &to.ptr, text("where"), req.get("small").and_then(Value::as_bool) == Some(true)).map_err(fail)?;
        write_checked(project, &place.file, &old, &doc.text, step)?;
        return Ok(json!({"ok": true, "at": place.source_of(&at), "file": rel(project, &place.file)}));
    }
    let after = change(&mut doc, &place, req).map_err(fail)?;
    let step = step_of(req, &place.ptr, after.as_deref());
    write_checked(project, &place.file, &old, &doc.text, step)?;
    Ok(json!({"ok": true, "at": after.map(|p| place.source_of(&p)), "file": rel(project, &place.file)}))
}

impl Place {
    /// The source pointer of the node itself.
    pub fn source(&self) -> String {
        self.source_of(&self.ptr)
    }
}

/// 32 hex characters no one can guess (the system's random bytes, with the time and the process mixed in).
fn random_hex() -> String {
    use sha2::{Digest, Sha256};
    let mut h = Sha256::new();
    h.update(format!("{:?}{}", std::time::SystemTime::now(), std::process::id()).as_bytes());
    if let Ok(mut f) = std::fs::File::open("/dev/urandom") {
        use std::io::Read;
        let mut b = [0u8; 32];
        if f.read_exact(&mut b).is_ok() {
            h.update(b);
        }
    }
    format!("{:x}", h.finalize())[..32].to_string()
}

/// A secret of this run of the server, in the page it serves: a request that changes files must carry it (a page of another
/// site cannot read it, so it cannot make the browser change the project).
pub fn token() -> &'static str {
    static T: std::sync::OnceLock<String> = std::sync::OnceLock::new();
    T.get_or_init(random_hex)
}

// ---- agui start --edit: people who know the edit password change the running site ----

/// The edit password: AGUI_EDIT_PASSWORD, at least 8 characters. Without it `agui start --edit` does not start.
pub fn password() -> Result<String, String> {
    match std::env::var("AGUI_EDIT_PASSWORD") {
        Ok(p) if p.chars().count() >= 8 => Ok(p),
        Ok(_) => Err("AGUI_EDIT_PASSWORD must be at least 8 characters".into()),
        Err(_) => Err("agui start --edit needs a password in AGUI_EDIT_PASSWORD (at least 8 characters): the people who know it can change the site".into()),
    }
}

/// Logged-in editors: their session and when it ends (12 hours after login).
static SESSIONS: Mutex<Vec<(String, std::time::Instant)>> = Mutex::new(Vec::new());
/// Wrong passwords lately, to slow down guessing.
static FAILS: Mutex<Vec<std::time::Instant>> = Mutex::new(Vec::new());
const SESSION_HOURS: u64 = 12;

/// Checks a password; a new session when it is right. A wrong one waits a second, and after 10 wrong ones in 10 minutes
/// every try is refused until those 10 minutes pass.
pub fn login(given: &str) -> Result<String, String> {
    use sha2::{Digest, Sha256};
    let want = password()?;
    {
        let mut f = FAILS.lock().unwrap();
        f.retain(|t| t.elapsed().as_secs() < 600);
        if f.len() >= 10 {
            return Err("too many wrong passwords: try again in 10 minutes".into());
        }
    }
    // the same time whatever the password: compare their hashes
    if Sha256::digest(given.as_bytes()) != Sha256::digest(want.as_bytes()) {
        FAILS.lock().unwrap().push(std::time::Instant::now());
        std::thread::sleep(std::time::Duration::from_secs(1));
        return Err("wrong password".into());
    }
    let s = random_hex();
    let mut all = SESSIONS.lock().unwrap();
    all.retain(|(_, t)| t.elapsed().as_secs() < SESSION_HOURS * 3600);
    all.push((s.clone(), std::time::Instant::now()));
    Ok(s)
}

fn cookie(head: &str, header: &impl Fn(&str, &str) -> Option<String>, name: &str) -> Option<String> {
    header(head, "cookie")?.split(';').find_map(|c| c.trim().strip_prefix(&format!("{name}=")).map(String::from))
}

/// The request comes from a logged-in editor: its session cookie is a live session. A change must also carry the
/// x-agui-edit header (`change`), which a page of another site cannot send here without this server agreeing (it never does).
pub fn session_ok(head: &str, header: impl Fn(&str, &str) -> Option<String>, change: bool) -> bool {
    let Some(s) = cookie(head, &header, "agui_edit") else { return false };
    let live = SESSIONS.lock().unwrap().iter().any(|(t, at)| *t == s && at.elapsed().as_secs() < SESSION_HOURS * 3600);
    live && (!change || header(head, "x-agui-edit").is_some())
}

pub fn logout(head: &str, header: impl Fn(&str, &str) -> Option<String>) {
    if let Some(s) = cookie(head, &header, "agui_edit") {
        SESSIONS.lock().unwrap().retain(|(t, _)| *t != s);
    }
}

/// Is this request allowed to change the project? It carries the token, and its Host is this machine's name or an address
/// (not a name of some other site that points here: DNS rebinding).
pub fn allowed(head: &str, header: impl Fn(&str, &str) -> Option<String>) -> bool {
    let host = header(head, "host").unwrap_or_default();
    let name = host.rsplit_once(':').map(|(h, _)| h.to_string()).unwrap_or(host.clone());
    let name = name.trim_start_matches('[').trim_end_matches(']');
    let local = name == "localhost" || name.parse::<std::net::IpAddr>().is_ok();
    local && header(head, "x-agui-edit").as_deref() == Some(token())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn project() -> PathBuf {
        let d = std::env::temp_dir().join(format!("agui-edit-{}-{:?}", std::process::id(), std::thread::current().id()));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(d.join("src/pages")).unwrap();
        std::fs::create_dir_all(d.join("src/components")).unwrap();
        std::fs::write(d.join("src/pages/index.json"), r#"{"root": {"kind": "component", "name": "Layout", "children": [{"kind": "component", "name": "Card2", "props": {"title": "A"}}, {"kind": "component", "name": "Box", "children": [{"kind": "text", "value": "hi"}]}]}}"#).unwrap();
        std::fs::write(d.join("src/pages/layout.json"), r#"{"components": {"Layout": {"template": {"kind": "element", "tag": "main", "children": [{"kind": "slot"}]}}}}"#).unwrap();
        std::fs::write(d.join("src/components/card.json"), r#"{"components": {"Card2": {"props": {"title": {"type": "string"}}, "template": {"kind": "element", "tag": "div", "children": [{"kind": "text", "value": "x"}]}}}}"#).unwrap();
        d
    }

    #[test]
    fn a_source_pointer_finds_its_file() {
        let d = project();
        // a node of the page: the page's file, the same pointer
        let p = resolve(&d, "/", "/root/children/1/children/0").unwrap();
        assert!(p.file.ends_with("src/pages/index.json") && p.ptr == "/root/children/1/children/0" && p.template_of.is_none());
        // what the built-in Box became: the Box as written
        let p = resolve(&d, "/", "/root/children/1/~Box").unwrap();
        assert_eq!(p.ptr, "/root/children/1");
        // a part of a shared component: its template, in its file; the instance is on the page
        let p = resolve(&d, "/", "/root/~Layout/children/0/~Card2/children/0").unwrap();
        assert!(p.file.ends_with("src/components/card.json"), "{p:?}");
        assert_eq!((p.ptr.as_str(), p.template_of.as_deref(), p.instance.as_deref()), ("/components/Card2/template/children/0", Some("Card2"), Some("/root/~Layout/children/0")));
        assert_eq!(p.source(), "/root/~Layout/children/0/~Card2/children/0");
        // the layout's own element
        let p = resolve(&d, "/", "/root/~Layout").unwrap();
        assert!(p.file.ends_with("src/pages/layout.json") && p.ptr == "/components/Layout/template");
        assert!(resolve(&d, "/nope", "/root").is_err());
    }

    #[test]
    fn changes_land_at_the_right_place() {
        let d = project();
        let p = resolve(&d, "/", "/root/children/1/children/0").unwrap();
        let text = std::fs::read_to_string(&p.file).unwrap();
        let mut doc = Doc::new(&text).unwrap();
        let at = change(&mut doc, &p, &json!({"op": "insert", "where": "before", "node": {"kind": "text", "value": "first"}})).unwrap();
        assert_eq!(at.as_deref(), Some("/root/children/1/children/0"));
        let at = change(&mut doc, &p, &json!({"op": "move", "dir": "down"}));
        assert!(at.is_ok());
        let v: Value = serde_json::from_str(&doc.text).unwrap();
        assert_eq!(v["root"]["children"][1]["children"], json!([{"kind": "text", "value": "hi"}, {"kind": "text", "value": "first"}]));
        let q = resolve(&d, "/", "/root/children/0").unwrap();
        change(&mut doc, &q, &json!({"op": "set", "path": "props/title", "value": "B"})).unwrap();
        change(&mut doc, &q, &json!({"op": "duplicate"})).unwrap();
        let v: Value = serde_json::from_str(&doc.text).unwrap();
        assert_eq!(v["root"]["children"][1]["props"]["title"], json!("B"));
        change(&mut doc, &q, &json!({"op": "set", "path": "props/title", "value": null})).unwrap();
        let v: Value = serde_json::from_str(&doc.text).unwrap();
        assert!(v["root"]["children"][0].get("props").is_none(), "an empty props goes too");
        // the whole template of a component has no list to move in
        let t = resolve(&d, "/", "/root/~Layout").unwrap();
        assert!(change(&mut doc, &t, &json!({"op": "delete"})).is_err());
        assert!(change(&mut doc, &q, &json!({"op": "insert", "node": {"name": "x"}})).is_err(), "a node needs a kind");
    }

    #[test]
    fn the_theme_is_written_undone_and_refused() {
        let d = project();
        let conf = d.join("agui.json");
        let read = || std::fs::read_to_string(&conf).unwrap();
        let go = |v: Value| run(&d, &v);
        assert!(go(json!({"op": "theme", "theme": "ocean"})).is_err(), "no agui.json");
        let first = "{\n  \"name\": \"x\",\n  \"server\": { \"port\": 3 }\n}\n";
        std::fs::write(&conf, first).unwrap();
        let bad = go(json!({"op": "theme", "theme": "sea"})).unwrap_err();
        assert!(bad["error"].as_str().unwrap().contains("ocean") && read() == first);
        let a = go(json!({"op": "theme", "theme": "ocean"})).unwrap();
        assert_eq!((&a["theme"], &a["page"]["preset"], &a["page"]["mode"]), (&json!("ocean"), &json!("ocean"), &json!("dark")));
        assert!(read().contains("\"server\": { \"port\": 3 }"), "the rest is as it was: {}", read());
        let second = read();
        go(json!({"op": "theme", "theme": {"preset": "rose", "brand": "sky", "mode": "light"}})).unwrap();
        let u = go(json!({"op": "undo"})).unwrap();
        assert_eq!((read(), &u["theme"], &u["page"]["preset"], &u["page"]["mode"]), (second, &json!("ocean"), &json!("ocean"), &json!("dark")));
        let r = go(json!({"op": "theme"})).unwrap();
        assert!(r["theme"].is_null() && r["page"]["preset"] == "ink");
        assert_eq!(serde_json::from_str::<Value>(&read()).unwrap(), serde_json::from_str::<Value>(first).unwrap());
        assert_eq!(go(json!({"op": "undo"})).unwrap()["theme"], "ocean");
        assert!(go(json!({"op": "undo"})).unwrap()["theme"].is_null() && read() == first, "{}", read());
        // what was selected before a change comes back with its undo; a change that said nothing gives nothing
        let sel = json!({"at": "/root/children/1", "route": "/"});
        locked(&json!({"sel": sel}), || go(json!({"op": "theme", "theme": "ocean"}))).unwrap();
        go(json!({"op": "theme", "theme": "rose"})).unwrap();
        assert!(go(json!({"op": "undo"})).unwrap().get("sel").is_none());
        locked(&json!({"sel": sel}), || go(json!({"op": "theme", "theme": "rose"})).map(|_| selected_at(&json!({"sel": sel}), "/root/children/0"))).unwrap();
        assert_eq!(go(json!({"op": "undo"})).unwrap()["sel"], json!({"at": "/root/children/0", "route": "/"}), "the part moved meanwhile");
        assert_eq!(go(json!({"op": "undo"})).unwrap()["sel"], sel);
        // changed by hand since: undo stops
        go(json!({"op": "theme", "theme": "sage"})).unwrap();
        std::fs::write(&conf, "{}").unwrap();
        assert!(go(json!({"op": "undo"})).is_err() && read() == "{}");
        go(json!({"op": "theme", "theme": "sage"})).unwrap();
        assert_eq!(serde_json::from_str::<Value>(&read()).unwrap(), json!({"theme": "sage"}), "into an empty object");
        // the app's own colours cover the theme: taken out of its CSS, and back with undo
        let css = d.join("src/styles.css");
        std::fs::create_dir_all(d.join("src")).unwrap();
        let had = ":root:root[data-preset][data-theme] { --color-primary: red; --mine: blue; }\n";
        std::fs::write(&css, had).unwrap();
        assert_eq!(go(json!({"op": "theme", "theme": "rose"})).unwrap()["own"], json!({"file": "src/styles.css", "colors": ["--color-primary"]}));
        let a = go(json!({"op": "themeColors"})).unwrap();
        assert!(a["own"].is_null() && a["file"] == "src/styles.css" && std::fs::read_to_string(&css).unwrap() == ":root:root[data-preset][data-theme] { --mine: blue; }\n");
        go(json!({"op": "themeColors"})).unwrap(); // nothing left to take out: nothing to undo either
        assert_eq!(go(json!({"op": "undo"})).unwrap()["own"]["file"], "src/styles.css");
        assert_eq!(std::fs::read_to_string(&css).unwrap(), had);
        std::fs::write(&conf, "{ nope").unwrap();
        assert!(go(json!({"op": "theme", "theme": "sage"})).is_err() && read() == "{ nope");
        let _ = std::fs::remove_dir_all(&d);
    }

    /// Hundreds of random changes and undos to a page full of identical parts: the followed one, which has a number only the test
    /// looks at, is where the steps say.
    #[test]
    fn a_part_is_followed_through_changes_and_undos() {
        let d = project();
        let d2 = d.with_extension("watch");
        let _ = std::fs::remove_dir_all(&d2);
        std::fs::rename(&d, &d2).unwrap();
        let mut place = resolve(&d2, "/", "/root/children/0").unwrap();
        fn all(v: &Value, at: &str, out: &mut Vec<(String, i64)>) {
            if let Some(n) = v["props"]["n"].as_i64() {
                out.push((at.into(), n));
            }
            for (i, k) in v["children"].as_array().into_iter().flatten().enumerate() {
                all(k, &format!("{at}/children/{i}"), out);
            }
        }
        let parts = |text: &str| {
            let mut out = vec![];
            all(&serde_json::from_str::<Value>(text).unwrap()["root"], "/root", &mut out);
            out
        };
        let (mut seed, mut next, mut followed, mut gone) = (7u64, 100i64, 0, 0);
        let mut rnd = |n: usize| {
            seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
            (seed >> 33) as usize % n
        };
        for _ in 0..300 {
            let leaf = |n: i64| json!({"kind": "component", "name": "Box", "props": {"n": n}});
            let mut boxed = leaf(3);
            boxed["children"] = json!([leaf(4), leaf(5), leaf(6)]);
            let mut text = json!({"root": {"kind": "component", "name": "Box", "children": [leaf(1), leaf(2), boxed, leaf(7)]}}).to_string();
            let mut done: Vec<(String, Step)> = vec![];
            let mut w: Option<(Watched, i64)> = None;
            for round in 0..14 {
                let now = parts(&text);
                if round == 4 && !now.is_empty() {
                    let (ptr, n) = now[rnd(now.len())].clone();
                    w = Some((Watched { id: 0, file: place.file.clone(), ptr, text: text.clone(), alone: true, steps: vec![] }, n));
                }
                if rnd(3) == 0 {
                    // also undoes changes made before the part was followed
                    let Some((old, step)) = done.pop() else { continue };
                    if let Some((w, _)) = &mut w {
                        w.wrote(&text, &old);
                        w.undone(&step);
                    }
                    text = old;
                } else if !now.is_empty() {
                    place.ptr = now[rnd(now.len())].0.clone();
                    next += 1;
                    if rnd(3) == 0 {
                        let to = now[rnd(now.len())].0.clone();
                        let mut doc = Doc::new(&text).unwrap();
                        let Ok((_, step)) = place_part(&mut doc, &place.ptr, &to, ["before", "after", "inside", "left", "right"][rnd(5)], rnd(2) == 0) else { continue };
                        let mut same: Vec<i64> = parts(&doc.text).into_iter().map(|p| p.1).collect();
                        let mut was: Vec<i64> = now.iter().map(|p| p.1).collect();
                        (same.sort(), was.sort());
                        assert_eq!(same, was, "no part is lost or doubled");
                        if let Some((w, _)) = &mut w {
                            w.wrote(&text, &doc.text);
                            w.steps.push((step.clone(), true));
                        }
                        done.push((std::mem::replace(&mut text, doc.text), step));
                        continue;
                    }
                    let req = match rnd(6) {
                        0 => json!({"op": "insert", "where": "before", "node": leaf(next)}),
                        1 => json!({"op": "insert", "where": "inside", "node": leaf(next)}),
                        2 => json!({"op": "duplicate"}),
                        3 => json!({"op": "delete"}),
                        k => json!({"op": "move", "dir": if k == 4 { "up" } else { "down" }}),
                    };
                    let mut doc = Doc::new(&text).unwrap();
                    let Ok(after) = change(&mut doc, &place, &req) else { continue };
                    let step = step_of(&req, &place.ptr, after.as_deref());
                    if req["op"] == "duplicate" {
                        // the copy's numbers are new ones
                        let copy = after.unwrap();
                        for (at, _) in parts(&doc.text).into_iter().filter(|(at, _)| *at == copy || at.starts_with(&format!("{copy}/"))) {
                            next += 1;
                            doc.set(&format!("{at}/props/n"), &json!(next)).unwrap();
                        }
                    }
                    if let Some((w, _)) = &mut w {
                        w.wrote(&text, &doc.text);
                        w.steps.push((step.clone(), true));
                    }
                    done.push((std::mem::replace(&mut text, doc.text), step));
                }
                if let Some((w, n)) = &w {
                    match (parts(&text).into_iter().find(|(_, m)| m == n), w.now(&text)) {
                        (Some((at, _)), Went::To(p)) => {
                            assert_eq!(p, at, "{:?}\n{text}", w.steps);
                            followed += 1;
                        }
                        (None, Went::Gone) => gone += 1,
                        (at, went) => panic!("the part is at {at:?}, the steps say {went:?}: {:?}\n{text}", w.steps),
                    }
                }
            }
        }
        assert!(followed > 1000 && gone > 50, "{followed} {gone}");
        // written by something else too, or the part around it written again: not known
        let w = |steps: Vec<Step>| Watched { id: 0, file: place.file.clone(), ptr: "/root/children/1".into(), text: "a".into(), alone: true, steps: steps.into_iter().map(|s| (s, true)).collect() };
        assert_eq!(w(vec![]).now("b"), Went::Unsure);
        let mut other = w(vec![]);
        other.wrote("by hand", "c");
        assert_eq!(other.now("c"), Went::Unsure);
        assert_eq!(w(vec![Step::Rewritten("/root".into())]).now("a"), Went::Unsure);
        // two parts just alike change places: the file is the same, the one followed is the other now; also when an older change is undone after it
        let page = d2.join("src/pages/index.json");
        let watch = Watch::new(&page, "/root/children/0", "same");
        write_checked(&d2, &page, "same", "same", Step::Moved("/root/children".into(), 0, 1)).unwrap();
        assert_eq!(watch.now("same"), Went::To("/root/children/1".into()));
        WATCHED.lock().unwrap().iter_mut().filter(|w| w.file == page).for_each(|w| w.undone(&Step::Added("/root/children".into(), 0)));
        assert_eq!(watch.now("same"), Went::To("/root/children/0".into()));
        drop(watch);
        assert_eq!(w(vec![Step::Rewritten("/root/children/0".into())]).now("a"), Went::To("/root/children/1".into()));
        // a value stays in its part; one that reaches into a list of parts can move them
        let set = |at: &str, path: &str| step_of(&json!({"op": "set", "path": path}), at, Some(at));
        assert_eq!(set("/root/children/0", "props/label"), Step::Stay);
        assert_eq!(set("/root", "children/0"), Step::Rewritten("/root".into()));
        assert_eq!(set("", "root/children/0"), Step::Rewritten("".into()));
        assert_eq!(set("", "root"), Step::Rewritten("".into()));
        let _ = std::fs::remove_dir_all(&d2);
    }

    #[test]
    fn a_part_is_dragged_to_another_place() {
        let t = |s: &str| json!({"kind": "element", "tag": "i", "props": {"id": s}});
        let start = json!({"root": {"kind": "element", "tag": "main", "children": [t("a"), {"kind": "element", "tag": "section", "children": [t("b"), t("c")]}, t("d")]}});
        fn show(n: &Value) -> String {
            let kids: Vec<String> = n["children"].as_array().into_iter().flatten().map(show).collect();
            let name = n["props"]["id"].as_str().unwrap_or(if n["props"]["style"].is_string() { "row" } else { "" });
            if kids.is_empty() { name.into() } else { format!("{name}({})", kids.join(" ")) }
        }
        let go = |doc: &Value, from: &str, to: &str, w: &str| {
            let mut d = Doc::new(&doc.to_string()).unwrap();
            place_part(&mut d, from, to, w, false).map(|(at, _)| { let v: Value = serde_json::from_str(&d.text).unwrap(); (show(&v["root"]), at, v) })
        };
        let see = |from: &str, to: &str, w: &str| go(&start, from, to, w).map(|(s, at, _)| format!("{s} {at}"));
        let (a, sec, b, d) = ("/root/children/0", "/root/children/1", "/root/children/1/children/0", "/root/children/2");
        assert_eq!(see(a, d, "after").unwrap(), "((b c) d a) /root/children/2");
        assert_eq!(see(d, a, "before").unwrap(), "(d a (b c)) /root/children/0");
        assert_eq!(see(a, b, "after").unwrap(), "((b a c) d) /root/children/0/children/1");
        assert_eq!(see(b, a, "before").unwrap(), "(b a (c) d) /root/children/0");
        assert_eq!(see(a, sec, "inside").unwrap(), "((b c a) d) /root/children/0/children/2");
        assert_eq!(see(a, sec, "before").unwrap(), "(a (b c) d) /root/children/0", "it is there already");
        assert_eq!(see(d, a, "left").unwrap(), "(row(d a) (b c)) /root/children/0/children/0");
        assert_eq!(see(a, d, "right").unwrap(), "((b c) row(d a)) /root/children/1/children/1");
        assert_eq!(see(b, sec, "right").unwrap(), "(a row((c) b) d) /root/children/1/children/1", "a part put beside what it was in");
        assert!(see(sec, b, "after").is_err() && see(a, a, "left").is_err() && see("/root", a, "after").is_err() && see(a, "/root", "left").is_err() && see(a, d, "x").is_err());
        // taken out of its row again: the row goes
        let row = go(&start, d, a, "left").unwrap().2;
        assert_eq!(go(&row, "/root/children/0/children/0", "/root/children/1", "after").unwrap().0, "(a (b c) d)");
        let three = go(&row, "/root/children/1", "/root/children/0/children/1", "after").unwrap();
        assert_eq!(three.0, "(row(d a (b c)))");
        assert_eq!(go(&row, "/root/children/1", "/root/children/0/children/0", "left").unwrap().0, "(row((b c) d a))", "beside a part of a row: into that row, not a row in a row");
        assert_eq!(go(&row, "/root/children/1", "/root/children/0", "right").unwrap().0, "(row(d a (b c)))", "beside the row itself: the same");
        assert_eq!(go(&row, "/root/children/0/children/1", "/root/children/0", "right").unwrap().0, "(row(d a) (b c))", "it is there already");
        assert_eq!(go(&three.2, "/root/children/0/children/0", "/root/children/0", "after").unwrap().0, "(row(a (b c)) d)", "two are left: the row stays");
        // where it may go
        let page = json!({"root": {"kind": "component", "name": "Layout", "children": [t("a"), {"kind": "element", "tag": "button", "children": [t("x"), t("y")]}, {"kind": "element", "tag": "ul", "children": [{"kind": "each", "children": [{"kind": "element", "tag": "li", "children": [t("z")]}]}]}]}});
        let to = |from: &str| places_for(&page, "/root", from).into_iter().map(|(p, l, s, i)| format!("{}{}{}{}", p.replace("/children/", "."), if l { " list" } else { "" }, if s { " side" } else { "" }, if i { " into" } else { "" })).collect::<Vec<_>>();
        assert_eq!(to(a), ["/root into", "/root.1 list side", "/root.2 list side into"], "not into the button, not into the list");
        assert_eq!(to("/root/children/1/children/0"), ["/root into", "/root.0 list side into", "/root.1 list side into", "/root.1.1 list", "/root.2 list side into"]);
        assert_eq!(to("/root/children/2/children/0/children/0/children/0"), ["/root.2.0.0 list into"], "the design of a list's item stays in it");
    }

    #[test]
    fn a_theme_that_is_already_there_leaves_nothing_to_undo() {
        let d = project();
        let d2 = d.with_extension("same"); let _ = std::fs::rename(&d, &d2);
        std::fs::write(d2.join("agui.json"), "{}").unwrap();
        let n = |d: &Path| UNDO.lock().unwrap().iter().filter(|c| c.file.starts_with(d)).count();
        run(&d2, &json!({"op": "theme", "theme": null})).unwrap();
        assert_eq!(n(&d2), 0);
    }

    #[test]
    fn an_item_without_an_id_is_the_one_the_person_saw() {
        let row = |n: &str, d: bool| json!({"name": n, "done": d});
        let init = [row("A", false), row("B", false), row("C", false), row("C", false)];
        let go = |index: usize, was: Value| find_item(&init, None, Some(index), Some(&was), None);
        assert_eq!(go(0, row("B", false)), Some(1), "A was removed on the page: B is first there, second in the file");
        assert_eq!(go(0, row("B", true)), Some(1), "ticked on the page only: found by its name");
        let twin = |t: Value| find_item(&init, None, Some(2), Some(&row("C", false)), Some(&t));
        assert_eq!((twin(json!([1, 2])), twin(json!([0, 2])), twin(json!([0, 1]))), (Some(3), Some(2), None), "two are the same: which of them, else no guess");
        assert_eq!(find_item(&init, None, Some(1), Some(&row("B", false)), Some(&json!([1, 2]))), None, "a copy of B added on the page is not the B of the file");
        assert_eq!(go(1, row("C", false)), None, "no guess when the place says nothing");
        assert_eq!(go(0, row("New", false)), None, "added on the page: not in the file");
        let ticked = [row("Read", true), row("Add", false)];
        assert_eq!(find_item(&ticked, None, Some(0), Some(&row("Read", false)), None), Some(0), "unticked on the page: not the other row that is not done");
        assert_eq!(find_item(&[json!({"n": 1}), json!({"n": 2})], None, Some(0), Some(&json!({"n": 3})), None), None, "no text to know it by");
        let ids = [json!({"id": 1, "name": "A"}), json!({"id": 2, "name": "B"})];
        assert_eq!(find_item(&ids, Some(&json!(2)), Some(0), None, None), Some(1));
        assert_eq!(find_item(&ids, Some(&json!(9)), Some(0), None, None), None, "an id that is not in the file: never the one at its place");
        assert_eq!(find_item(&ids, None, Some(7), None, None), None);
    }

    #[test]
    fn own_components_of_a_project() {
        let d = project().join("oc");
        std::fs::create_dir_all(d.join("src/pages")).unwrap();
        std::fs::create_dir_all(d.join("src/components/deep")).unwrap();
        std::fs::write(d.join("src/pages/index.json"), r#"{"root": {"kind": "text", "value": "x"}, "components": {"PageOnly": {"template": {"kind": "slot"}}}}"#).unwrap();
        std::fs::write(d.join("src/pages/layout.json"), r#"{"components": {"Layout": {"template": {"kind": "slot"}}, "Nav": {"template": {"kind": "element", "tag": "nav", "children": [{"kind": "slot"}]}}, "NoTemplate": {}}}"#).unwrap();
        std::fs::write(d.join("src/components/a.json"), r#"{"components": {"Hero": {"semantics": "Top.", "props": {"a": {"type": "string"}, "b": {"type": "string", "default": ""}, "c": {"type": "string", "required": false}}, "events": {"go": {}}, "template": {"kind": "element", "tag": "div"}}, "Nav": {"template": {"kind": "text", "value": "second"}}}}"#).unwrap();
        std::fs::write(d.join("src/components/bad.json"), "{ nope").unwrap();
        std::fs::write(d.join("src/components/list.json"), "[]").unwrap();
        let all = crate::pages::own_components(&d);
        let names: Vec<&str> = all.iter().map(|(k, _)| k.as_str()).collect();
        assert_eq!(names, ["Nav", "Hero"], "the layout's first, no Layout, none twice");
        assert_eq!(all[0].1["children"]["allow"], "any");
        assert_eq!(all[0].1["file"], "src/pages/layout.json");
        let h = &all[1].1;
        assert_eq!((&h["children"]["allow"], &h["semantics"], &h["events"]), (&json!("none"), &json!("Top."), &json!({"go": {}})));
        assert_eq!((&h["props"]["a"]["required"], h["props"]["b"].get("required"), &h["props"]["c"]["required"]), (&json!(true), None, &json!(false)));
        assert!(crate::pages::own_components(Path::new("/nonexistent-agui")).is_empty());
    }
}
