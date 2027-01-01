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

/// Whether an arbitrary value in the class (`bg-[url(...)]`) could load something from another server, which `allowHosts` would
/// never see: the same rule as for a `style`, except that a file of this site (`bg-[url(/hero.png)]`) is fine.
fn loads(name: &str) -> bool {
    let low = name.to_ascii_lowercase();
    if !low.contains('[') {
        return false;
    }
    // a backslash can hide a function's name
    if low.contains('\\') || ["image(", "image-set(", "src(", "cross-fade(", "element(", "@import", "expression(", "javascript:"].iter().any(|f| low.contains(f)) {
        return true;
    }
    low.match_indices("url(").any(|(i, _)| {
        let to = low[i + 4..].trim_start_matches(['"', '\'', '_', ' ']);
        !to.starts_with('/') || to.starts_with("//")
    })
}

/// Whether an arbitrary value stays inside its own rule: brackets and quotes closed, nothing that ends the declaration or
/// starts a comment. `h-[calc(1px]` would swallow the rules after it, `[color:red;}body{...]` would style the whole page.
fn whole(name: &str) -> bool {
    if name.contains(['{', '}', ';']) || name.contains("/*") || name.contains("*/") {
        return false;
    }
    let (mut open, mut quote) = (vec![], None);
    for c in name.chars() {
        match (quote, c) {
            (Some(q), _) => {
                if c == q {
                    quote = None;
                }
            }
            (None, '"' | '\'') => quote = Some(c),
            (None, '(') => open.push(')'),
            (None, '[') => open.push(']'),
            (None, ')' | ']') if open.pop() != Some(c) => return false,
            _ => {}
        }
    }
    open.is_empty() && quote.is_none()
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
    let b = !name.is_empty() && !loads(name) && whole(name) && !encre_css::generate([name], &c).trim().is_empty();
    seen.lock().unwrap().insert(name.to_string(), b);
    b
}

/// The files whose classes count: the pages (and the layout), the shared components, and the document of a one-page project.
fn files(project: &Path) -> Vec<PathBuf> {
    let mut v = vec![];
    if crate::pages::active(project) {
        v.extend(crate::pages::json_files(&crate::pages::dir(project)));
        v.extend(crate::pages::json_files(&crate::pages::shared_dir(project, "components")));
    } else {
        v.push(project.join(crate::pages::config(project).get("document").and_then(Value::as_str).unwrap_or("ui.json")));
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

fn docs(project: &Path) -> Vec<Value> {
    files(project).iter().filter_map(|f| serde_json::from_str(&std::fs::read_to_string(f).ok()?).ok()).collect()
}

fn binds(v: &Value, out: &mut BTreeSet<String>) {
    match v {
        Value::Object(m) => {
            if let Some(p) = m.get("bind").and_then(Value::as_str).and_then(|b| b.strip_prefix("props.")) {
                out.insert(p.split('.').next().unwrap_or(p).to_string());
            }
            m.values().for_each(|x| binds(x, out));
        }
        Value::Array(a) => a.iter().for_each(|x| binds(x, out)),
        _ => {}
    }
}
/// the props the wanted keys are made from, and their words
fn walk(v: &Value, want: &BTreeSet<String>, props: &mut BTreeSet<String>, out: &mut BTreeSet<String>) {
    match v {
        Value::Object(m) => {
            for (k, x) in m {
                if let (true, Some(p)) = (k == "props", x.as_object()) {
                    for (_, y) in p.iter().filter(|(n, _)| want.contains(*n)) {
                        binds(y, props);
                        class_words(&serde_json::json!({ "class": y }), out);
                    }
                }
                walk(x, want, props, out);
            }
        }
        Value::Array(a) => a.iter().for_each(|x| walk(x, want, props, out)),
        _ => {}
    }
}

/// The words in the classes of a project's files, read once: a build asks for the classes of each of its pages, and reading every
/// file again for every page is what made a big site slow.
pub struct Used {
    docs: Vec<Value>,
    words: BTreeSet<String>,
    /// the props a component uses as a class (`"class": {"bind": "props.look"}`), also through a prop passed on from another component
    want: BTreeSet<String>,
}

impl Used {
    /// None when agui.json turns Tailwind off.
    pub fn of(project: &Path) -> Option<Used> {
        enabled(project).then(|| Used::of_docs(docs(project)))
    }

    fn of_docs(docs: Vec<Value>) -> Used {
        let mut words = BTreeSet::new();
        docs.iter().for_each(|v| class_words(v, &mut words));
        let want = passed_words(&docs.iter().collect::<Vec<_>>(), &mut words);
        Used { docs, words, want }
    }

    /// The Tailwind classes the project uses.
    pub fn classes(&self) -> Vec<String> {
        known(self.words.clone())
    }

    /// The Tailwind classes of one document, which may not be saved yet (`agui check -`, MCP's agui_check), next to the project's.
    pub fn in_doc(&self, doc: &str) -> Vec<String> {
        let Ok(v) = serde_json::from_str::<Value>(doc) else { return vec![] };
        let mut words = BTreeSet::new();
        class_words(&v, &mut words);
        // what every prop used as a class says here; when this document uses one more prop so, the project's files are asked again
        let (mut props, mut said) = (self.want.clone(), BTreeSet::new());
        walk(&v, &self.want, &mut props, &mut said);
        if props != self.want {
            passed_words(&self.docs.iter().chain([&v]).collect::<Vec<_>>(), &mut words);
        } else if self.want.len() > 1 {
            words.extend(said);
        }
        known(words)
    }
}

/// The words of the props a component uses as a class (`"class": {"bind": "props.look"}`): what every `look` says, and its
/// default. Too many is fine: only the words that are classes count. Returns those props, with `class` itself.
fn passed_words(docs: &[&Value], out: &mut BTreeSet<String>) -> BTreeSet<String> {
    // from "class" on, then through a prop passed on from another component, until nothing new comes
    let mut want = BTreeSet::from(["class".to_string()]);
    loop {
        let (mut props, mut words) = (want.clone(), BTreeSet::new());
        docs.iter().for_each(|d| walk(d, &want, &mut props, &mut words));
        if props == want {
            if want.len() > 1 {
                out.extend(words);
            }
            return want;
        }
        want = props;
    }
}

fn known(words: BTreeSet<String>) -> Vec<String> {
    words.into_iter().filter(|w| is_class(w)).collect()
}

/// The classes written on components (`"kind": "component"`, props.class).
fn on_components(v: &Value, out: &mut BTreeSet<String>) {
    match v {
        Value::Object(m) => {
            if m.get("kind").and_then(Value::as_str) == Some("component") {
                if let Some(c) = m.get("props").and_then(|p| p.get("class")).and_then(Value::as_str) {
                    out.extend(c.split_whitespace().map(String::from));
                }
            }
            m.values().for_each(|x| on_components(x, out));
        }
        Value::Array(a) => a.iter().for_each(|x| on_components(x, out)),
        _ => {}
    }
}

/// The CSS of classes for a component only (the host marks it `agui-own`): stronger than the component's own classes, so a
/// `rounded-full` wins over the Button's `rounded-md`, and no other element is touched.
fn own_css(classes: &[String]) -> String {
    let mut c = config().clone();
    c.preflight = Preflight::new_none();
    let css = encre_css::generate(classes.iter().map(String::as_str), &c);
    // a class in a selector: a dot at the start of a line or after a space, outside a declaration (`.` in a value stands
    // before a digit, `\.` inside a name is not after a space)
    let mut out = String::with_capacity(css.len() + classes.len() * 10);
    for line in css.split_inclusive('\n') {
        if !line.trim_end().ends_with('{') || line.trim_start().starts_with('@') {
            out.push_str(line);
            continue;
        }
        let mut before = ' ';
        let mut chars = line.chars().peekable();
        while let Some(ch) = chars.next() {
            if ch == '.' && matches!(before, ' ' | ',' | '\t') && chars.peek().is_some_and(|n| n.is_alphabetic() || matches!(n, '-' | '_' | '\\')) {
                // not `group` and `peer` (on an element around it), nor a class in an arbitrary selector: only the class itself.
                // `\3` starts a digit written as a code (2xl:), which is always a class of ours
                let raw: String = chars.clone().take_while(|c| !matches!(c, ' ' | ',')).collect();
                if raw.contains("\\3") || classes.contains(&class_name(&raw)) {
                    out.push_str(".agui-own");
                }
            }
            out.push(ch);
            before = ch;
        }
    }
    out
}

/// The class a selector starts with (after its dot), up to a character that is not part of a name (an escaped one is).
fn class_name(sel: &str) -> String {
    let (mut name, mut chars) = (String::new(), sel.chars());
    while let Some(c) = chars.next() {
        match c {
            '\\' => name.extend(chars.next()),
            c if c.is_alphanumeric() || matches!(c, '-' | '_') => name.push(c),
            _ => break,
        }
    }
    name
}

/// A selector's parts between commas (not those inside `:is(a, b)`).
fn parts(sel: &str) -> Vec<&str> {
    let (mut v, mut from, mut depth, mut esc) = (vec![], 0, 0i32, false);
    for (i, c) in sel.char_indices() {
        match c {
            _ if esc => esc = false,
            '\\' => esc = true,
            '(' | '[' => depth += 1,
            ')' | ']' => depth -= 1,
            ',' if depth == 0 => {
                v.push(sel[from..i].trim());
                from = i + 1;
            }
            _ => {}
        }
    }
    v.push(sel[from..].trim());
    v
}

/// The classes the solidUI kit's CSS has already.
fn kit_classes() -> &'static BTreeSet<String> {
    static K: OnceLock<BTreeSet<String>> = OnceLock::new();
    K.get_or_init(|| {
        let css = crate::web::assets().find(|(p, _, _)| *p == "agui/kit/agui-kit.css").map(|(_, _, b)| String::from_utf8_lossy(b).to_string()).unwrap_or_default();
        crate::pages::css_classes(&css).into_iter().collect()
    })
}

/// The kit's own rules for a class, for components only: for the kit's names Tailwind does not know (`bg-bg-surface`), and for
/// all of them when Tailwind is off. Without it the order of the kit's CSS decides, and a component's own class can win.
fn kit_own_css(classes: &[String]) -> String {
    /// each rule with a class first in its selector: the at-rules around it (no layers), the selector, the declarations
    fn walk(css: &str, around: &str, out: &mut Vec<(String, String, String)>) {
        let (mut from, mut depth, mut open, b) = (0, 0usize, 0, css.as_bytes());
        for (i, c) in b.iter().enumerate() {
            match c {
                b';' if depth == 0 => from = i + 1,
                b'{' => {
                    if depth == 0 {
                        open = i;
                    }
                    depth += 1;
                }
                b'}' if depth > 0 => {
                    depth -= 1;
                    if depth == 0 {
                        let (head, body) = (css[from..open].trim(), &css[open + 1..i]);
                        if head.starts_with("@layer") {
                            walk(body, around, out);
                        } else if head.starts_with("@media") || head.starts_with("@supports") {
                            walk(body, &format!("{around}{head}{{"), out);
                        } else if head.starts_with('.') {
                            out.push((around.to_string(), head.to_string(), body.to_string()));
                        }
                        from = i + 1;
                    }
                }
                _ => {}
            }
        }
    }
    static R: OnceLock<Vec<(String, String, String)>> = OnceLock::new();
    let rules = R.get_or_init(|| {
        let mut v = vec![];
        if let Some((_, _, b)) = crate::web::assets().find(|(p, _, _)| *p == "agui/kit/agui-kit.css") {
            walk(&String::from_utf8_lossy(b), "", &mut v);
        }
        v
    });
    let mut out = String::new();
    for (around, sel, body) in rules {
        for sel in parts(sel) {
            if sel.strip_prefix('.').is_some_and(|s| classes.contains(&class_name(s))) {
                out.push_str(&format!("{around}.agui-own{sel}{{{body}}}{}\n", "}".repeat(around.matches('{').count())));
            }
        }
    }
    out
}

/// /tailwind.css: the CSS of the Tailwind classes the project uses that the kit does not have (empty when there are none).
pub fn css(project: &Path) -> String {
    let classes: Vec<String> = Used::of(project).map(|u| u.classes()).unwrap_or_default().into_iter().filter(|c| !kit_classes().contains(c)).collect();
    let mut own = BTreeSet::new();
    let docs = docs(project);
    docs.iter().for_each(|v| on_components(v, &mut own));
    passed_words(&docs.iter().collect::<Vec<_>>(), &mut own);
    let on = enabled(project);
    let (own, kit): (Vec<String>, Vec<String>) = own.into_iter().partition(|c| on && is_class(c));
    let kit = kit_own_css(&kit);
    if classes.is_empty() && own.is_empty() && kit.is_empty() {
        return String::new();
    }
    let css = encre_css::generate(classes.iter().map(String::as_str), config());
    let own = if own.is_empty() { kit } else { kit + &own_css(&own) };
    format!("/* The Tailwind classes of this project's pages, written by agui (no Node needed). Your own CSS: src/styles.css. */\n@layer properties, theme, base, components, utilities;\n@layer utilities {{\n{css}\n{own}\n}}\n")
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
    fn a_component_s_classes_are_stronger_than_its_own() {
        let names: Vec<String> = ["rounded-full", "w-1/2", "hover:bg-sky-600", "dark:p-2.5", "md:p-8"].map(String::from).to_vec();
        let css = own_css(&names);
        for s in [".agui-own.rounded-full", ".agui-own.w-1\\/2", ".agui-own.hover\\:bg-sky-600:hover", "html.dark .agui-own.dark\\:p-2\\.5", ".agui-own.md\\:p-8"] {
            assert!(css.contains(s), "{s} in {css}");
        }
        assert_eq!(css.matches("agui-own").count(), 5, "{css}");
        let mut out = BTreeSet::new();
        on_components(&serde_json::json!({"kind": "element", "props": {"class": "flex"}, "children": [{"kind": "component", "props": {"class": "p-4 m-2"}}]}), &mut out);
        assert_eq!(out.into_iter().collect::<Vec<_>>(), ["m-2", "p-4"]);
    }

    #[test]
    fn dark_follows_the_page_theme_and_the_css_is_layered() {
        let css = encre_css::generate(["dark:bg-zinc-900"], config());
        assert!(css.contains("html.dark .dark\\:bg-zinc-900"), "{css}");
    }

    fn own(c: &str) -> String {
        own_css(&[c.to_string()])
    }

    #[test]
    fn every_way_to_write_a_class_is_marked_once_and_only_on_the_component() {
        for (c, sel) in [
            ("w-[calc(100%-1.5rem)]", ".agui-own.w-\\[calc\\(100\\%-1\\.5rem\\)\\] {"),
            ("[&>svg]:p-2", ".agui-own.\\[\\&\\>svg\\]\\:p-2>svg {"),
            ("space-x-4", ".agui-own.space-x-4 > :not("),
            ("before:p-2", ".agui-own.before\\:p-2::before {"),
            ("-mt-4", ".agui-own.-mt-4 {"),
            ("!p-4", ".agui-own.\\!p-4 {"),
            ("p-2.5", ".agui-own.p-2\\.5 {"),
            ("2xl:p-1", ".agui-own.\\32xl\\:p-1 {"),
            ("dark:md:p-3", "html.dark .agui-own.dark\\:md\\:p-3 {"),
            ("text-[.5rem]", ".agui-own.text-\\[\\.5rem\\] {"),
        ] {
            let css = own(c);
            assert!(css.contains(sel), "{sel} in {css}");
            assert_eq!(css.matches("agui-own").count(), 1, "{css}");
        }
        assert!(own("text-[.5rem]").contains("font-size: .5rem;") && own("!p-4").contains("!important"));
        assert_eq!(own("animate-spin").matches("agui-own").count(), 1, "keyframes are left alone");
        assert_eq!(own("file:p-2").matches(".agui-own.file").count(), 2, "each selector of a list");
        assert_eq!(own_css(&[]).trim(), "");
    }

    #[test]
    fn a_group_around_a_component_is_not_marked() {
        // `group` is written on an element (or a sibling, `peer`), which the host never marks agui-own
        for (c, bad) in [("group-hover:bg-sky-600", ".agui-own.group:hover"), ("group-hover/item:p-2", ".agui-own.group\\/item"), ("peer-checked:p-2", ".agui-own.peer:"), ("group-has-[.x]:p-1", ".agui-own.group:has"), ("[&_.x]:p-2", ".agui-own.x")] {
            assert!(!own(c).contains(bad), "{c}: {}", own(c));
        }
    }

    #[test]
    fn on_components_reads_lists_templates_and_no_elements() {
        let mut out = BTreeSet::new();
        on_components(&serde_json::json!({"components": {"Hero": {"template": {"kind": "component", "name": "Card", "props": {"class": "p-1"}}}},
            "root": {"kind": "list", "template": {"kind": "component", "props": {"class": "  p-2\n p-2 ", "x": {"kind": "component", "props": {"class": "p-3"}}}}},
            "e": {"kind": "element", "props": {"class": "p-9"}}, "b": {"kind": "component", "props": {"class": {"bind": "props.x"}}}, "n": {"kind": "component"}, "m": {"kind": "component", "props": []}}), &mut out);
        assert_eq!(out.into_iter().collect::<Vec<_>>(), ["p-1", "p-2", "p-3"]);
    }

    #[test]
    fn a_class_cannot_load_from_another_server() {
        for c in ["bg-[url(https://evil.example/x.png)]", "[background:url(//evil.example/x)]", "bg-[url('https://evil.example/x.png')]", "bg-[URL(data:image/png,x)]", "bg-[image-set(url(/a.png)_1x)]", "bg-[u\\72l(https://x.y)]", "hover:bg-[url(_https://x.y/a)]"] {
            assert!(!is_class(c), "{c}");
        }
        assert!(is_class("bg-[url(/hero.png)]") && is_class("w-[calc(100%-1rem)]"));
    }

    #[test]
    fn the_kit_s_own_names_win_on_a_component_too() {
        let css = kit_own_css(&["bg-bg-surface".into(), "rounded-full".into()]);
        assert!(css.contains(".agui-own.bg-bg-surface{background-color:") && css.contains(".agui-own.rounded-full{"), "{css}");
        assert_eq!(css.matches('{').count(), css.matches('}').count(), "{css}");
    }

    #[test]
    fn a_document_not_saved_yet_may_use_any_tailwind_class() {
        let d = std::env::temp_dir().join("agui-tw-none");
        assert_eq!(Used::of(&d).unwrap().in_doc(r#"{"root": {"props": {"class": "rotate-12 nope"}}}"#), ["rotate-12"]);
        assert!(Used::of(&d).unwrap().in_doc("not json").is_empty());
    }

    #[test]
    fn a_document_is_asked_as_if_its_project_were_read_with_it() {
        // `look` is used as a class by a component of the project, `mood` only by one in the document itself
        let card = serde_json::json!({"components": {"Card": {"template": {"kind": "element", "tag": "div", "props": {"class": {"bind": "props.look"}}}}}});
        let page = serde_json::json!({"root": {"kind": "component", "name": "Face", "props": {"mood": "rotate-45"}}});
        let u = Used::of_docs(vec![card.clone(), page.clone()]);
        assert!(u.classes().is_empty(), "nothing says look yet: {:?}", u.classes());
        assert_eq!(u.in_doc(r#"{"root": {"kind": "component", "name": "Card", "props": {"look": "rotate-12 nope"}}}"#), ["rotate-12"]);
        // one more prop used as a class: the project's own pages say it too
        let face = r#"{"components": {"Face": {"template": {"kind": "component", "name": "Card", "props": {"look": {"bind": "props.mood"}}}}}}"#;
        assert_eq!(u.in_doc(face), ["rotate-45"]);
        assert_eq!(Used::of_docs(vec![card, page, serde_json::from_str(face).unwrap()]).classes(), ["rotate-45"]);
    }

    #[test]
    fn css_of_a_project() {
        let d = std::env::temp_dir().join(format!("agui-tw-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(d.join("src/pages")).unwrap();
        let put = |c: &str, el: &str| std::fs::write(d.join("src/pages/index.json"), serde_json::json!({"root": {"kind": "element", "tag": "div", "props": {"class": el}, "children": [{"kind": "component", "name": "Button", "props": {"class": c}}]}}).to_string()).unwrap();
        put("", "");
        assert_eq!(css(&d), "");
        put("hidden not-a-class", "flex");
        let c = css(&d);
        assert!(c.contains(".agui-own.hidden") && !c.contains("not-a-class") && !c.contains(".agui-own.flex"), "a class the kit has is written again, for components only: {c}");
        put("", "w-[321px]");
        assert!(css(&d).contains("w-\\[321px\\]") && !css(&d).contains("agui-own"));
        std::fs::write(d.join("agui.json"), r#"{"tailwind": false}"#).unwrap();
        put("w-[321px]", "w-[321px]");
        assert_eq!(css(&d), "");
        let _ = std::fs::remove_dir_all(&d);
    }

    #[test]
    fn a_one_page_project_has_its_classes() {
        let d = std::env::temp_dir().join(format!("agui-tw-one-{}", std::process::id()));
        std::fs::create_dir_all(&d).unwrap();
        std::fs::write(d.join("agui.json"), r#"{"document": "screen.json"}"#).unwrap();
        std::fs::write(d.join("screen.json"), r#"{"root": {"kind": "element", "tag": "div", "props": {"class": "rotate-12"}}}"#).unwrap();
        assert_eq!(Used::of(&d).map(|u| u.classes()).unwrap_or_default(), ["rotate-12"]);
        let _ = std::fs::remove_dir_all(&d);
    }

    #[test]
    fn a_class_stays_inside_its_own_rule() {
        for c in ["h-[calc(1px]", "h-[1px/*]", "[color:red;}body{outline:9px_solid_red]", "w-[1px;]", "bg-[url('/a.png)]"] {
            assert!(!is_class(c), "{c}");
        }
        for c in ["h-[calc(100%-(2px*3))]", "[&_.p-10]:m-2", "bg-[url(/a.png)]", "[mask-type:luminance]"] {
            assert!(is_class(c), "{c}");
        }
        let css = own_css(&["p-1".into(), "[&_.p-10]:m-2".into()]);
        assert!(!css.contains(".agui-own.p-10"), "{css}");
    }

    #[test]
    fn classes_passed_through_a_prop_are_found() {
        let doc = serde_json::json!({
            "components": {
                "Inner": {"props": {"look": {"type": "string", "default": "p-9"}}, "template": {"kind": "component", "name": "Button", "props": {"label": "x", "class": {"bind": "props.look"}}}},
                "Outer": {"props": {"skin": {"type": "string"}}, "template": {"kind": "component", "name": "Inner", "props": {"look": {"bind": "props.skin"}}}}
            },
            "root": {"kind": "component", "name": "Outer", "props": {"skin": "rotate-12", "title": "p-10"}}
        });
        let mut w = BTreeSet::new();
        passed_words(&[&doc], &mut w);
        assert!(w.contains("rotate-12") && w.contains("p-9") && !w.contains("p-10"), "{w:?}");
    }

    #[test]
    fn kit_classes_that_share_a_rule_win_too() {
        let css = kit_own_css(&["shadow-md".into()]);
        assert!(css.contains(".agui-own.shadow-md"), "{css}");
    }
}
