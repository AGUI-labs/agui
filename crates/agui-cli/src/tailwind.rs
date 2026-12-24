//! Tailwind in AGUI, with no Node and no npm: every Tailwind class the project's pages use (`bg-sky-500`, `hover:bg-sky-600`,
//! `md:grid-cols-3`, `w-[320px]`) is a class the compiler accepts, and its CSS is /tailwind.css, written by `agui dev`,
//! `agui build` and `agui start --edit` (encre-css, a Tailwind-compatible generator in Rust).
//!
//! The solidUI kit already has CSS for about 430 classes (in its layer `utilities`); those are left to it, so its components
//! look the same and a page's `hidden` never hides the Navbar's `md:flex` links. The others are written in the same layer,
//! in a file loaded after the kit's, so `p-10 md:p-16` works when the kit has `p-10`. The project's own CSS (src/styles.css,
//! in no layer) still wins over both. agui.json `"tailwind": false` turns it off.
use encre_css::{config::DarkMode, Config, Preflight};
use serde_json::Value;
use std::collections::{BTreeSet, HashMap};
use std::path::{Path, PathBuf};
use std::sync::{Mutex, OnceLock};

/// On unless agui.json says `"tailwind": false`.
pub fn enabled(project: &Path) -> bool {
    crate::pages::config(project).get("tailwind").and_then(Value::as_bool) != Some(false)
}

fn config() -> &'static Config {
    static C: OnceLock<Config> = OnceLock::new();
    C.get_or_init(|| {
        let mut c = Config::default();
        // no reset of the page (the components have their own base): only the values Tailwind's classes read
        c.preflight = Preflight::new_custom(DEFAULTS);
        // dark: follows the page's theme (theme.toggle puts the class dark on <html>), not only the computer's setting
        c.theme.dark_mode = DarkMode::new_class("html.dark");
        c
    })
}

/// Whether Tailwind has CSS for this class (remembered: the same classes are asked about on every save).
pub fn is_class(name: &str) -> bool {
    static SEEN: OnceLock<Mutex<HashMap<String, bool>>> = OnceLock::new();
    let seen = SEEN.get_or_init(|| Mutex::new(HashMap::new()));
    if let Some(&b) = seen.lock().unwrap().get(name) {
        return b;
    }
    let mut c = config().clone();
    c.preflight = Preflight::new_none();
    let b = !name.is_empty() && !encre_css::generate([name], &c).trim().is_empty();
    seen.lock().unwrap().insert(name.to_string(), b);
    b
}

/// The files whose classes count: the pages (and the layout), the shared components, and the document of a one-page project.
fn files(project: &Path) -> Vec<PathBuf> {
    let mut v = vec![];
    if crate::pages::active(project) {
        v.extend(crate::pages::json_files(&crate::pages::dir(project)));
        v.extend(crate::pages::json_files(&crate::pages::shared_dir(project, "components")));
    } else if let Some(doc) = crate::pages::config(project).get("doc").and_then(Value::as_str) {
        v.push(project.join(doc));
    }
    v
}

/// Every word written in a `class` (in a string, or anywhere in an expression that makes one: `cond`, `concat`).
pub fn class_words(v: &Value, out: &mut BTreeSet<String>) {
    fn words(v: &Value, out: &mut BTreeSet<String>) {
        match v {
            Value::String(s) => out.extend(s.split_whitespace().map(String::from)),
            Value::Array(a) => a.iter().for_each(|x| words(x, out)),
            Value::Object(m) => m.values().for_each(|x| words(x, out)),
            _ => {}
        }
    }
    match v {
        Value::Object(m) => {
            for (k, x) in m {
                if k == "class" {
                    words(x, out);
                } else {
                    class_words(x, out);
                }
            }
        }
        Value::Array(a) => a.iter().for_each(|x| class_words(x, out)),
        _ => {}
    }
}

/// The Tailwind classes the project uses.
pub fn used(project: &Path) -> Vec<String> {
    if !enabled(project) {
        return vec![];
    }
    let mut words = BTreeSet::new();
    for f in files(project) {
        if let Some(v) = std::fs::read_to_string(&f).ok().and_then(|t| serde_json::from_str::<Value>(&t).ok()) {
            class_words(&v, &mut words);
        }
    }
    words.into_iter().filter(|w| is_class(w)).collect()
}

/// The classes the solidUI kit's CSS has already.
fn kit_classes() -> &'static BTreeSet<String> {
    static K: OnceLock<BTreeSet<String>> = OnceLock::new();
    K.get_or_init(|| {
        let css = crate::web::assets().find(|(p, _, _)| *p == "agui/kit/agui-kit.css").map(|(_, _, b)| String::from_utf8_lossy(b).to_string()).unwrap_or_default();
        crate::pages::css_classes(&css).into_iter().collect()
    })
}

/// /tailwind.css: the CSS of the Tailwind classes the project uses that the kit does not have (empty when there are none).
pub fn css(project: &Path) -> String {
    let classes: Vec<String> = used(project).into_iter().filter(|c| !kit_classes().contains(c)).collect();
    if classes.is_empty() {
        return String::new();
    }
    let css = encre_css::generate(classes.iter().map(String::as_str), config());
    format!("/* The Tailwind classes of this project's pages, written by agui (no Node needed). Your own CSS: src/styles.css. */\n@layer properties, theme, base, components, utilities;\n@layer utilities {{\n{css}\n}}\n")
}

/// The values Tailwind's classes read (`translate-x-1/2` sets only its own; the others start here).
const DEFAULTS: &str = "*, ::before, ::after, ::backdrop {
  --en-border-spacing-x: 0; --en-border-spacing-y: 0;
  --en-translate-x: 0; --en-translate-y: 0; --en-translate-z: 0;
  --en-rotate-x: 0; --en-rotate-y: 0; --en-rotate-z: 0; --en-skew-x: 0; --en-skew-y: 0;
  --en-scale-x: 1; --en-scale-y: 1; --en-scale-z: 1;
  --en-pan-x: ; --en-pan-y: ; --en-pinch-zoom: ; --en-scroll-snap-strictness: proximity;
  --en-ordinal: ; --en-slashed-zero: ; --en-numeric-figure: ; --en-numeric-spacing: ; --en-numeric-fraction: ;
  --en-ring-inset: ; --en-ring-offset-width: 0px; --en-ring-offset-color: #fff; --en-ring-color: currentColor;
  --en-ring-offset-shadow: 0 0 #0000; --en-ring-shadow: 0 0 #0000; --en-shadow: 0 0 #0000; --en-shadow-colored: 0 0 #0000;
  --en-blur: ; --en-brightness: ; --en-contrast: ; --en-grayscale: ; --en-hue-rotate: ; --en-invert: ; --en-saturate: ;
  --en-sepia: ; --en-drop-shadow: ;
  --en-backdrop-blur: ; --en-backdrop-brightness: ; --en-backdrop-contrast: ; --en-backdrop-grayscale: ;
  --en-backdrop-hue-rotate: ; --en-backdrop-invert: ; --en-backdrop-opacity: ; --en-backdrop-saturate: ; --en-backdrop-sepia: ;
}";

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tailwind_classes_are_known_and_others_are_not() {
        for c in ["flex", "bg-sky-500", "hover:bg-sky-600", "md:grid-cols-3", "w-[320px]", "text-white/80", "dark:bg-zinc-900"] {
            assert!(is_class(c), "{c}");
        }
        for c in ["card", "bg-sky-5000", "Button", "flexx"] {
            assert!(!is_class(c), "{c}");
        }
    }

    #[test]
    fn the_words_of_class_are_read_from_strings_and_expressions_only() {
        let v = serde_json::json!({"root": {"props": {"class": "flex gap-4", "label": "bg-red-500"}, "children": [
            {"props": {"class": {"fn": "cond", "args": [{"bind": "state.on"}, "bg-sky-500", "bg-zinc-100"]}}}]}});
        let mut w = BTreeSet::new();
        class_words(&v, &mut w);
        assert!(w.contains("flex") && w.contains("gap-4") && w.contains("bg-sky-500") && w.contains("bg-zinc-100"));
        assert!(!w.contains("bg-red-500"), "a label is not a class");
    }

    #[test]
    fn the_kit_s_own_classes_are_left_to_it() {
        assert!(kit_classes().contains("hidden") && kit_classes().contains("flex"), "{}", kit_classes().len());
    }

    #[test]
    fn dark_follows_the_page_theme_and_the_css_is_layered() {
        let css = encre_css::generate(["dark:bg-zinc-900"], config());
        assert!(css.contains("html.dark .dark\\:bg-zinc-900"), "{css}");
    }
}
