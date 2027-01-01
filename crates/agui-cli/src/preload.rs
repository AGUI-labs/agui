//! What a built page asks for at once, in its `<head>`, so the browser fetches it all side by side instead of one file after
//! the other (the page script, then the runtime, then the routes, then the page, then the components' CSS, then their code):
//! the runtime's modules and its wasm, the routes and the page's artifact, and for solidUI the kit's CSS and code with the
//! chunks of the components this page draws. These are hints: a file left out still loads, only later.
use serde_json::Value;
use std::collections::BTreeSet;

use crate::web::{asset_path, assets};

fn asset_text(rel: &str) -> Option<&'static str> {
    assets().find(|(p, _, _)| *p == rel).and_then(|(_, _, b)| std::str::from_utf8(b).ok())
}

/// The files a JavaScript asset imports by itself (`import … from "./x.js"`, `import "./x.js"`, `export … from "./x.js"`),
/// and theirs, as paths of the asset table (`agui/kit/chunks/cn-xxxx.js`).
fn static_imports(rel: &str, out: &mut BTreeSet<String>) {
    if !out.insert(rel.to_string()) {
        return;
    }
    let Some(text) = asset_text(rel) else { return };
    let dir = rel.rsplit_once('/').map(|(d, _)| d).unwrap_or("");
    let mut rest = text;
    while let Some(i) = rest.find("\"./") {
        let before = rest[..i].trim_end();
        let after = &rest[i + 1..];
        let Some(end) = after.find('"') else { break };
        let spec = &after[..end];
        // a static import or re-export: the word before the string is `from` or `import` (not `import(`)
        if before.ends_with("from") || before.ends_with("import") {
            static_imports(&join(dir, spec), out);
        }
        rest = &after[end..];
    }
}

/// `agui/kit` + `./chunks/a.js` is `agui/kit/chunks/a.js`; `agui/kit/chunks` + `./b.js` is `agui/kit/chunks/b.js`.
fn join(dir: &str, spec: &str) -> String {
    let spec = spec.trim_start_matches("./");
    if dir.is_empty() { spec.to_string() } else { format!("{dir}/{spec}") }
}

/// The text between `start` and the next `end` after it, for each place `start` is found.
fn each_between<'a>(text: &'a str, start: &str, end: &str) -> Vec<&'a str> {
    let mut out = Vec::new();
    let mut rest = text;
    while let Some(i) = rest.find(start) {
        rest = &rest[i + start.len()..];
        match rest.find(end) {
            Some(j) => {
                out.push(&rest[..j]);
                rest = &rest[j + end.len()..];
            }
            None => break,
        }
    }
    out
}

/// The chunks (asset paths) the solidUI kit loads to draw these components, read from the kit's own table: a component from
/// the library (`plans`: its module's chunk), or a hand-written one (`hand`: its file's chunk and the modules it uses).
fn kit_chunks(components: &BTreeSet<String>) -> BTreeSet<String> {
    let mut out = BTreeSet::new();
    let Some(kit) = asset_text("agui/kit/agui-kit.js") else { return out };
    // "../components/_common/button/index.tsx": () => import("./chunks/button-xxxx.js")
    let module_chunk = |module: &str| -> Option<String> {
        for ext in ["tsx", "ts"] {
            let key = format!("\"../{module}/index.{ext}\": () => import(\"./chunks/");
            if let Some(i) = kit.find(&key) {
                let rest = &kit[i + key.len()..];
                return rest.find('"').map(|j| format!("agui/kit/chunks/{}", &rest[..j]));
            }
        }
        None
    };
    for name in components {
        // a hand-written one first, as the kit does (Skeleton is in both tables). `Input: {` then `file: "core",` and `mods: ["label"]`
        let hand = format!("\t{name}: {{");
        let entry = kit.match_indices(&hand).find_map(|(i, _)| {
            let r = &kit[i + hand.len()..];
            Some((r, r.trim_start().strip_prefix("file: \"")?.split('"').next()?))
        });
        if let Some((rest, file)) = entry {
            let key = format!("{file}: () => import(\"./chunks/");
            if let Some(j) = kit.find(&key) {
                let r = &kit[j + key.len()..];
                if let Some(k) = r.find('"') {
                    out.insert(format!("agui/kit/chunks/{}", &r[..k]));
                }
            }
            if let Some(mods) = rest.find("mods: [").map(|k| &rest[k + 7..]).and_then(|r| r.split(']').next()) {
                for m in each_between(mods, "\"", "\"") {
                    out.extend(module_chunk(&format!("components/_common/{m}")));
                }
            }
            continue;
        }
        // plans: `name: "Button",` then `module: "components/_common/button",`
        let plan = format!("name: \"{name}\",");
        if let Some(i) = kit.find(&plan) {
            let rest = &kit[i + plan.len()..];
            if let Some(m) = rest.trim_start().strip_prefix("module: \"").and_then(|r| r.split('"').next()) {
                out.extend(module_chunk(m));
            }
        }
    }
    out
}

/// The components an artifact draws (its nodes of kind `component`).
fn components_of(artifact: &Value) -> BTreeSet<String> {
    artifact["nodes"].as_array().into_iter().flatten().filter(|n| n["kind"] == "component").filter_map(|n| n["name"].as_str().map(String::from)).collect()
}

/// True when an expression of the artifact calls the function `matches`.
fn uses_matches(v: &Value) -> bool {
    match v {
        Value::Object(o) => o.get("fn").is_some_and(|f| f == "matches") || o.values().any(uses_matches),
        Value::Array(a) => a.iter().any(uses_matches),
        _ => false,
    }
}

/// The `<link>` lines of a project with one screen: its files lie next to the page, wherever that is, and it has no routes and no
/// CSS file of its own.
pub fn links_one(artifact_url: &str, artifact: Option<&Value>) -> String {
    links(Some(artifact_url), artifact).lines().filter(|l| !l.contains("\"/routes.json\"") && !l.contains("\"/styles.css\"")).map(|l| l.replace("href=\"/", "href=\"./") + "\n").collect::<String>().replace("\"./tailwind.css\"", "\"tailwind.css\"").trim_end().to_string()
}

/// The `<link>` lines for a page of a built site, for the page whose artifact is at `/artifact_url` (its text: `artifact`).
pub fn links(artifact_url: Option<&str>, artifact: Option<&Value>) -> String {
    let mut modules = BTreeSet::new();
    static_imports("agui/mount.mjs", &mut modules);
    let mut lines = Vec::new();
    let solid = artifact.is_some_and(|a| a.pointer("/pins/registry/solidui").is_some());
    // the stylesheets, in the order the page script puts them (it finds them here and adds none): the project's CSS first,
    // the components' CSS, then the Tailwind classes (see tailwind.rs)
    lines.push(r#"<link rel="stylesheet" href="/styles.css" data-user-css>"#.to_string());
    if solid {
        lines.push(format!(r#"<link rel="stylesheet" href="/{}">"#, asset_path("agui/kit/agui-kit.css")));
    } else if artifact.is_some_and(|a| a.pointer("/pins/registry/minimal-ui").is_some()) {
        lines.push(format!(r#"<link rel="stylesheet" href="/{}">"#, asset_path("agui/native.css")));
    }
    lines.push(r#"<link rel="stylesheet" href="/tailwind.css" data-tw-css>"#.to_string());
    if artifact.is_some() && !solid {
        // the plain DOM kit (minimal-ui)
        static_imports("agui/index.mjs", &mut modules);
    }
    if solid {
        static_imports("agui/kit/agui-kit.js", &mut modules);
        for c in kit_chunks(&artifact.map(components_of).unwrap_or_default()) {
            static_imports(&c, &mut modules);
        }
    }
    // a page that uses `matches` runs on the full runtime (packages/web/mount.mjs picks it the same way)
    let full = artifact.is_some_and(uses_matches);
    if full {
        modules.insert("agui/pkg-esm/full/agui_runtime.js".to_string());
    }
    let wasm = if full { "agui/pkg-esm/full/agui_runtime_bg.wasm" } else { "agui/pkg-esm/agui_runtime_bg.wasm" };
    lines.push(format!(r#"<link rel="preload" href="/{}" as="fetch" type="application/wasm" crossorigin>"#, asset_path(wasm)));
    lines.push(r#"<link rel="preload" href="/routes.json" as="fetch" crossorigin>"#.to_string());
    if let Some(u) = artifact_url {
        lines.push(format!(r#"<link rel="preload" href="/{u}" as="fetch" crossorigin>"#));
    }
    for m in &modules {
        if assets().any(|(p, _, _)| p == m) {
            lines.push(format!(r#"<link rel="modulepreload" href="/{}">"#, asset_path(m)));
        }
    }
    lines.join("\n")
}

/// The page with the links in its `<head>`.
pub fn with_links(html: &str, links: &str) -> String {
    match html.find("</head>") {
        Some(i) => format!("{}{links}\n{}", &html[..i], &html[i..]),
        None => html.to_string(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_kit_s_table_gives_the_chunks_of_a_component_and_their_imports() {
        let mut m = BTreeSet::new();
        static_imports("agui/index.mjs", &mut m);
        for f in ["agui/index.mjs", "agui/mount.mjs", "agui/src/host.js", "agui/pkg-esm/agui_runtime.js"] {
            assert!(m.contains(f), "{f} in {m:?}");
        }
        // a library component (plans) and a hand-written one (hand): if solidUI's bundle changes shape, this says so
        let button = kit_chunks(&BTreeSet::from(["Button".to_string()]));
        assert!(button.iter().any(|c| c.contains("/button-")), "{button:?}");
        let date = kit_chunks(&BTreeSet::from(["DatePicker".to_string()]));
        assert!(date.iter().any(|c| c.contains("/components-forms-")) && date.iter().any(|c| c.contains("/datePicker-")), "{date:?}");
        let both = kit_chunks(&BTreeSet::from(["Skeleton".to_string()]));
        assert!(both.iter().any(|c| c.contains("/components-core-")), "{both:?}");
        assert!(kit_chunks(&BTreeSet::from(["NoSuchThing".to_string()])).is_empty());
    }

    #[test]
    fn a_solidui_page_preloads_its_runtime_kit_artifact_and_chunks() {
        let art = serde_json::json!({"pins": {"registry": {"solidui": "x"}}, "nodes": [{"kind": "component", "name": "Button"}]});
        let l = links(Some("pages/index.artifact.json"), Some(&art));
        let v = crate::web::asset_version();
        for want in [format!("<link rel=\"stylesheet\" href=\"/agui/{v}/kit/agui-kit.css\">"), format!("/agui/{v}/pkg-esm/agui_runtime_bg.wasm\""), "/pages/index.artifact.json\" as=\"fetch\" crossorigin".into(), format!("modulepreload\" href=\"/agui/{v}/mount.mjs\"")] {
            assert!(l.contains(&want), "{want} in\n{l}");
        }
        assert!(l.contains("/kit/chunks/button-"), "{l}");
        // not with the page: the animation package (it loads on the person's first move), the plain DOM kit, the full runtime
        assert!(!l.contains("/motion-real-") && !l.contains("impl-minimal") && !l.contains("pkg-esm/full/"), "{l}");
        // a page with `matches` gets the full runtime instead of the small one
        let mut with = art.clone();
        with["nodes"][0]["props"] = serde_json::json!({"disabled": {"fn": "matches", "args": [{"bind": "state.a"}, "[0-9]+"]}});
        let l = links(None, Some(&with));
        assert!(l.contains("/pkg-esm/full/agui_runtime_bg.wasm") && !l.contains("/pkg-esm/agui_runtime_bg.wasm"), "{l}");
        let native = links(None, Some(&serde_json::json!({"pins": {"registry": {"minimal-ui": "x"}}})));
        assert!(!native.contains("agui-kit"), "{native}");
        assert_eq!(with_links("<head><title>t</title></head><body>", "<link>"), "<head><title>t</title><link>\n</head><body>");
    }
}
