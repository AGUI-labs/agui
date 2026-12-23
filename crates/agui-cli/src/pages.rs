//! Many pages in one project, routed by their place in the `pages/` folder (like Next.js):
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

pub const DIR: &str = "pages";
pub const LAYOUT: &str = "layout.json";

/// One page: its route (`/`, `/about`, `/tours/everest`), its file, and where its artifact goes (`pages/about.artifact.json`).
#[derive(Clone, Debug)]
pub struct Page {
    pub route: String,
    pub file: PathBuf,
    pub artifact: String,
}

/// Is this a project with a pages/ folder? (Then dev, build, test and check work page by page.)
pub fn active(project: &Path) -> bool {
    project.join(DIR).is_dir()
}

/// Every page under `pages/` (sorted by route), without layout.json. A file or folder name is a route segment:
/// lower-case letters, digits and dashes. `index.json` is the folder's own route.
pub fn discover(project: &Path) -> Result<Vec<Page>, String> {
    let root = project.join(DIR);
    let mut out = vec![];
    walk(&root, &root, &mut out)?;
    if out.is_empty() {
        return Err(format!("{DIR}/ has no pages: add {DIR}/index.json (the page at /)"));
    }
    out.sort_by(|a, b| a.route.cmp(&b.route));
    Ok(out)
}

fn walk(root: &Path, dir: &Path, out: &mut Vec<Page>) -> Result<(), String> {
    let mut entries: Vec<PathBuf> = std::fs::read_dir(dir).map_err(|e| format!("cannot read {}: {e}", dir.display()))?.filter_map(|e| e.ok().map(|e| e.path())).collect();
    entries.sort();
    for p in entries {
        let name = p.file_name().unwrap_or_default().to_string_lossy().to_string();
        if name.starts_with('.') {
            continue;
        }
        if p.is_dir() {
            check_segment(&name, &p)?;
            walk(root, &p, out)?;
            continue;
        }
        let Some(stem) = name.strip_suffix(".json") else { continue };
        if stem.ends_with(".artifact") || (dir == root && name == LAYOUT) {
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
        let artifact = format!("{DIR}/{}.artifact.json", if segs.is_empty() { "index".to_string() } else { segs.join("/") });
        out.push(Page { route, file: p, artifact });
    }
    Ok(())
}

fn check_segment(s: &str, p: &Path) -> Result<(), String> {
    if s.starts_with('[') {
        return Err(format!("{}: pages with a [parameter] in the name are not supported yet; make one page per route", p.display()));
    }
    if s.is_empty() || !s.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-') {
        return Err(format!("{}: a page or folder name is a part of the address, so use lower-case letters, digits and '-' only (like about-us)", p.display()));
    }
    Ok(())
}

/// The nearest folder (this one or a parent) with an agui.json and a pages/ folder.
pub fn project_of(start: &Path) -> Option<PathBuf> {
    let mut dir = std::fs::canonicalize(start).ok()?;
    if dir.is_file() {
        dir.pop();
    }
    loop {
        if dir.join("agui.json").is_file() {
            return active(&dir).then_some(dir);
        }
        if !dir.pop() {
            return None;
        }
    }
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

/// The page's source with the layout's `components` and `state` added. What the page defines itself wins.
/// layout.json itself, and any document when there is no layout, comes back unchanged.
pub fn with_layout(project: &Path, src: &str) -> String {
    let Ok(layout) = std::fs::read_to_string(project.join(DIR).join(LAYOUT)) else { return src.to_string() };
    let (Ok(mut doc), Ok(layout)) = (serde_json::from_str::<Value>(src), serde_json::from_str::<Value>(&layout)) else { return src.to_string() };
    if !doc.is_object() {
        return src.to_string();
    }
    let mut changed = false;
    for key in ["components", "state"] {
        let Some(from) = layout.get(key).and_then(Value::as_object) else { continue };
        let into = doc.as_object_mut().unwrap().entry(key).or_insert_with(|| json!({}));
        let Some(into) = into.as_object_mut() else { continue };
        for (k, v) in from {
            if !into.contains_key(k) {
                into.insert(k.clone(), v.clone());
                changed = true;
            }
        }
    }
    if changed { serde_json::to_string_pretty(&doc).unwrap_or_else(|_| src.to_string()) } else { src.to_string() }
}

/// Every link in the document that points at a page of this site (`/something`, no file extension, not `//host`):
/// `href` and `...Href` props (also inside arrays, like a Navbar's links; Hero's `primaryHref`) and `nav.go` targets. Each must name a page (UI4010).
pub fn check_links(src: &str, routes: &[String]) -> Vec<Diagnostic> {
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
        out.push(Diagnostic::error("UI4010", format!("Link to '{to}', but there is no page for it in {DIR}/ (add {DIR}{}.json, or link to a page that exists)", if path == "/" { "/index".into() } else { path.to_string() }), ptr).with_hint(hint));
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

/// The routes table the page script reads: `{"/": "pages/index.artifact.json", ...}`.
pub fn routes_json(pages: &[Page]) -> String {
    let m: serde_json::Map<String, Value> = pages.iter().map(|p| (p.route.clone(), json!(p.artifact))).collect();
    Value::Object(m).to_string()
}
