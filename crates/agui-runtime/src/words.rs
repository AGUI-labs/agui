//! The words of a solidUI component as plain HTML: headings, paragraphs, links, pictures, lists and tables.
//!
//! solidUI's real components run in the browser only. For a reader with no script (a search engine, an AI crawler, a person with
//! JavaScript off) what counts is what the page says and where it links to, so this writes that, by what a prop is for (`title`,
//! `text`, `ctaLabel` with `ctaHref`, a list of `links`), not how the component looks. What is not on the first screen (a closed
//! dialog, a menu's items) is left out. The browser draws the real components in its place.
use super::{esc, ok_src, p, ps, str_list, to_str, truthy, Props};
use serde_json::{Map, Value};

/// An address a link may have: the compiler's rule again.
fn ok_href(s: &str) -> bool {
    let s = s.trim();
    !s.is_empty() && !s.starts_with("//") && !s.contains(|c: char| c.is_control() || c == '\\') && agui_types::attrs::url_allowed("href", s)
}
/// Rows and items of one list that are written: a page of a million words helps no reader.
const MOST: usize = 1000;
fn link(href: &str, text: &str) -> String {
    match (ok_href(href), text.trim().is_empty()) {
        (_, true) => String::new(),
        (true, _) => format!("<a href=\"{}\">{}</a>", esc(href), esc(text)),
        _ => esc(text),
    }
}
fn tag(name: &str, inner: &str) -> String {
    if inner.is_empty() { String::new() } else { format!("<{name}>{inner}</{name}>") }
}
fn image(src: &str, alt: &str) -> String {
    if ok_src(src) { format!("<img src=\"{}\" alt=\"{}\">", esc(src), esc(alt)) } else { String::new() }
}

/// The keys of an item of a list (`{title, text, href}`) that are words, in the order they are read.
const ITEM: [&str; 19] =
    ["title", "label", "name", "author", "target", "text", "content", "message", "quote", "description", "snippet", "price", "assignee", "time", "timestamp", "badge", "provider", "contextWindow", "domain"];

fn item(v: &Value) -> String {
    let Some(o) = v.as_object() else { return esc(&to_str(v)) };
    let get = |k: &str| o.get(k).filter(|v| v.is_string() || v.is_number()).map(to_str).unwrap_or_default();
    let href = [get("href"), get("url")].into_iter().find(|h| !h.is_empty()).unwrap_or_default();
    let mut out: Vec<String> = vec![];
    if let Some(src) = ["image", "src", "avatar"].iter().map(|k| get(k)).find(|s| !s.is_empty()) {
        out.push(image(&src, &get("alt")));
    }
    let mut linked = href.is_empty();
    for k in ITEM {
        let t = get(k);
        if !t.is_empty() {
            out.push(if linked { esc(&t) } else { link(&href, &t) });
            linked = true;
        }
    }
    let mut s = out.into_iter().filter(|s| !s.is_empty()).collect::<Vec<_>>().join(" ");
    for v in o.values().filter(|v| v.is_array()) {
        s.push_str(&list(v));
    }
    s
}
fn list(v: &Value) -> String {
    let lis: String = v.as_array().into_iter().flatten().take(MOST).map(|i| tag("li", &item(i))).collect();
    tag("ul", &lis)
}

fn table(props: &Props) -> String {
    let empty = vec![];
    let arr = |k: &str| p(props, k).and_then(|v| v.as_array()).unwrap_or(&empty);
    let get = |o: Option<&Map<String, Value>>, k: &str| o.and_then(|o| o.get(k)).map(to_str).unwrap_or_default();
    let cols: Vec<(String, String)> = arr("columns").iter().map(|c| (get(c.as_object(), "key"), get(c.as_object(), "label"))).collect();
    let head: String = cols.iter().map(|(_, l)| format!("<th>{}</th>", esc(l))).collect();
    let body: String = arr("rows").iter().take(MOST).map(|r| format!("<tr>{}</tr>", cols.iter().map(|(k, _)| format!("<td>{}</td>", esc(&get(r.as_object(), k)))).collect::<String>())).collect();
    let none = if body.is_empty() { tag("p", &esc(&ps(props, "emptyMessage"))) } else { String::new() };
    format!("<table>{}<thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>{none}", tag("caption", &esc(&ps(props, "caption"))))
}

pub(super) fn component(name: &str, props: &Props, kids: &dyn Fn() -> String) -> String {
    let t = |k: &str| esc(&ps(props, k));
    let open = || p(props, "open").is_some_and(truthy);
    match name {
        "Heading" => {
            let level = p(props, "level").and_then(Value::as_f64).map(|l| l as i64).filter(|l| (1..=6).contains(l)).unwrap_or(2);
            tag(&format!("h{level}"), &t("text"))
        }
        "Divider" => "<hr>".into(),
        "Button" => tag("button", &t("label")),
        "Table" | "VirtualizedTable" => table(props),
        // not on the screen until somebody opens it
        "Modal" | "Drawer" | "BottomSheet" | "Toast" | "BottomActionBar" if !open() => String::new(),
        "Popover" | "Dropdown" => tag("p", &t("label")),
        "ContextMenu" | "Tooltip" => kids(),
        // its choices are in a menu; `message` is for a wrong entry, `error` is on the screen now
        "Input" | "DatePicker" | "Select" | "MultiSelect" => tag("p", &t("label")) + &tag("p", &t("error")),
        "AIThinking" => tag("p", &t("title")) + &tag("p", &t("durationLabel")),
        "AIToolCall" => tag("p", &t("toolName")),
        "VideoPlayer" => tag("p", &t("title")) + &image(&ps(props, "poster"), &ps(props, "title")),
        "UnicodeSpinner" => tag("p", &t("label")),
        "Tabs" | "Stepper" => tag("ul", &str_list(p(props, "tabs").or(p(props, "steps"))).iter().map(|o| tag("li", &esc(o))).collect::<String>()),
        "Copyable" => tag("code", &if ps(props, "display").is_empty() { t("value") } else { t("display") }),
        "CodeBlock" => tag("p", &t("title")) + &tag("p", &if ps(props, "language") == "text" { String::new() } else { t("language") }) + &tag("pre", &t("code")),
        "AIArtifact" => tag("h3", &t("title")) + &tag("p", &t("subtitle")) + &tag("pre", &t("code")),
        "DiffViewer" => tag("h3", &t("title")) + &tag("p", &t("headRef")) + &tag("p", &t("baseRef")) + &tag("pre", &t("diff")),
        "Accordion" => format!("<details{}><summary>{}</summary>{}</details>", if open() { " open=\"\"" } else { "" }, t("title"), kids()),
        "Avatar" => {
            let pic = image(&ps(props, "src"), &ps(props, "name"));
            if pic.is_empty() { tag("p", &t("name")) } else { pic }
        }
        "InlineCitation" => format!("{} {}", t("text"), link(&ps(props, "url"), &ps(props, "title"))),
        _ => by_props(name, props, kids),
    }
}

/// A component by what its props are for.
fn by_props(name: &str, props: &Props, kids: &dyn Fn() -> String) -> String {
    let t = |k: &str| esc(&ps(props, k));
    let mut s = String::new();
    s += &tag("p", &t("badge"));
    // a picture; its words are in alt
    for (src, alt) in [("src", "alt"), ("image", "imageAlt"), ("avatar", "name")] {
        s += &image(&ps(props, src), &ps(props, alt));
    }
    // a page's bar and footer name the site, they are not a heading of the page
    let heading = match name {
        "Hero" => "h1",
        "Section" | "CallToAction" | "Modal" | "Drawer" | "BottomSheet" => "h2",
        "Card" | "Feature" | "PricingPlan" | "AIConfirmation" => "h3",
        _ => "p",
    };
    s += &tag("p", &t("brand"));
    let quote = ps(props, "quote");
    s += &tag("blockquote", &esc(&quote));
    // a plan's name is its title; a person's name is under what they said
    s += &tag(heading, &if p(props, "title").is_some() { t("title") } else { t("name") });
    for k in ["subtitle", "tagline", "role", "price", "period", "description", "text", "content", "label", "statusLabel", "caption", "message", "command", "toolName", "modelName", "durationLabel", "maxSizeLabel", "agreementText", "submitLabel", "cancelLabel", "replyLabel", "dismissLabel"] {
        s += &tag("p", &t(k));
    }
    // a word with an address: actionLabel and actionHref, ctaLabel and ctaHref...
    for k in ["action", "primary", "button", "cta", "secondary"] {
        s += &tag("p", &link(&ps(props, &format!("{k}Href")), &ps(props, &format!("{k}Label"))));
    }
    for k in ["links", "items", "slides", "features", "labels", "columns", "cards", "steps", "sources", "notes", "nodes", "edges", "files", "models"] {
        if let Some(v) = p(props, k).filter(|v| v.is_array()) {
            s += &list(v);
        }
    }
    s += &kids();
    s += &tag("p", &t("copyright"));
    match name {
        "Navbar" | "Sidebar" | "BottomNavbar" | "Breadcrumb" => tag("nav", &s),
        "Footer" => tag("footer", &s),
        "Section" | "Hero" | "CallToAction" => tag("section", &s),
        // a box with only its content
        _ => tag("div", &s),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn c(name: &str, v: Value) -> String {
        component(name, &v.as_object().unwrap().iter().map(|(k, v)| (k.clone(), v.clone())).collect(), &|| "KIDS".into())
    }

    #[test]
    fn a_component_says_its_words_and_links() {
        assert_eq!(c("Heading", serde_json::json!({"text": "Tea & <b>", "level": 1})), "<h1>Tea &amp; &lt;b&gt;</h1>");
        let nav = c("Navbar", serde_json::json!({"brand": "Shop", "links": [{"label": "About", "href": "/about"}], "actionLabel": "Buy", "actionHref": "/buy"}));
        assert!(nav.starts_with("<nav>") && nav.contains("<li><a href=\"/about\">About</a></li>") && nav.contains("<a href=\"/buy\">Buy</a>"), "{nav}");
        let foot = c("Footer", serde_json::json!({"columns": [{"title": "Site", "links": [{"label": "Blog", "href": "/blog"}]}]}));
        assert!(foot.contains("Site<ul><li><a href=\"/blog\">Blog</a>"), "{foot}");
        let t = c("CodeBlock", serde_json::json!({"title": "a.html", "language": "html", "code": "<b>1</b>\n  2"}));
        assert_eq!(t, "<p>a.html</p><p>html</p><pre>&lt;b&gt;1&lt;/b&gt;\n  2</pre>");
        let t = c("Table", serde_json::json!({"columns": [{"key": "n", "label": "Name"}], "rows": [{"n": "Pen", "other": "hidden"}]}));
        assert!(t.contains("<th>Name</th>") && t.contains("<td>Pen</td>") && !t.contains("hidden"), "{t}");
    }

    #[test]
    fn an_address_that_runs_script_is_no_link() {
        for bad in ["javascript:alert(1)", " JavaScript:alert(1)", "java\nscript:alert(1)", "data:text/html,x", "//evil.example", "vbscript:x", "\\\\evil"] {
            assert_eq!(link(bad, "Go"), "Go", "{bad}");
        }
        for good in ["/a?b=1#c", "#team", "https://a.com/x", "mailto:a@b.c", "tel:+91", "tours/everest"] {
            assert!(link(good, "Go").starts_with("<a href"), "{good}");
        }
        assert!(!c("Image", serde_json::json!({"src": "javascript:x", "alt": "a"})).contains("<img"));
    }

    #[test]
    fn what_is_closed_is_not_on_the_page() {
        assert_eq!(c("Modal", serde_json::json!({"title": "Sure?"})), "");
        assert!(c("Modal", serde_json::json!({"title": "Sure?", "open": true})).contains("KIDS"));
        assert!(c("Accordion", serde_json::json!({"title": "More"})).contains("<summary>More</summary>KIDS"));
    }
}
