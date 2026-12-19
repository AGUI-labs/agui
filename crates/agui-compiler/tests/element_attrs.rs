//! Attributes of raw `element` nodes: presentation and accessibility are open, anything that runs code or fetches a resource is not.
use agui_compiler::{compile, is_data_or_aria, style_problem};
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn reg() -> InMemory {
    InMemory(Manifest::load(&std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json")).unwrap())
}
fn codes(props: Value) -> Vec<String> {
    let doc = json!({"specVersion": "1", "root": {"kind": "element", "tag": "button", "props": props, "children": [{"kind": "text", "value": "Sign up"}]}});
    compile(&doc.to_string(), &reg()).diagnostics.iter().filter(|d| d.is_error()).map(|d| d.code.clone()).collect()
}

#[test]
fn presentation_and_accessibility_attributes_are_accepted() {
    assert!(codes(json!({"class": "cta", "id": "signup", "style": "background: var(--color-danger, #dc2626); padding: 8px 16px; border-radius: 6px", "title": "Sign up", "role": "button",
        "tabindex": 0, "data-id": "signup", "data-analytics-key": "x", "aria-label": "Sign up now", "aria-pressed": false, "lang": "en"}))
    .is_empty());
}

#[test]
fn code_and_unknown_attributes_are_refused() {
    assert_eq!(codes(json!({"onclick": "alert(1)"})), ["UI4003"]);
    assert_eq!(codes(json!({"srcdoc": "<script>"})), ["UI2014"]);
    assert_eq!(codes(json!({"formaction": "https://evil"})), ["UI2014"]);
    assert_eq!(codes(json!({"clas": "x"})), ["UI2014"], "a typo is an error with a suggestion");
    assert_eq!(codes(json!({"data-": "x"})), ["UI2014"]);
    assert_eq!(codes(json!({"aria_label": "x"})), ["UI2014"]);
    let doc = json!({"specVersion": "1", "root": {"kind": "element", "tag": "div", "props": {"clas": "x"}}});
    let d = compile(&doc.to_string(), &reg()).diagnostics.into_iter().find(|d| d.code == "UI2014").unwrap();
    assert_eq!(d.hint.unwrap()["didYouMean"], "class");
}

#[test]
fn urls_in_href_and_src_are_still_checked() {
    assert_eq!(codes(json!({"href": "javascript:alert(1)"})), ["UI4004"]);
    assert!(codes(json!({"href": "https://example.com", "target": "_blank", "rel": "noopener"})).is_empty());
}

#[test]
fn style_is_checked_as_text() {
    for ok in ["color: red", "color:var(--c, red)", "width: calc(100% - 8px); margin: 0 auto", "background: linear-gradient(red, blue)", "position: relative", "COLOR: Red;", "/* note */ color: red", "transition: all .2s cubic-bezier(0,0,.2,1)", "width: 50vw", "min-height: 100%", "font-family: Inter, sans-serif; height: 12rem", "content: 'vhs'"] {
        assert_eq!(style_problem(ok), None, "{ok}");
    }
    for (bad, why) in [
        ("background: url(https://evil/x.png)", "url()"),
        ("background:URL( x )", "url()"),
        ("background: image-set(\"a.png\" 1x)", "image-set()"),
        ("@import 'x.css'", "@"),
        ("width: expression(alert(1))", "expression"),
        ("behavior: url(x.htc)", "behavior"),
        ("-moz-binding: url(x)", "-moz-binding"),
        ("position: fixed; inset: 0", "position"),
        ("position: absolute", "position"),
        ("height: 100vh", "window"),
        ("min-height: 100dvh", "window"),
        ("height: calc(100vh - 80px)", "window"),
        ("height: 50.5svh", "window"),
        ("width: 80vmin", "window"),
        ("position: sticky", "position"),
        ("color: red; background: u\\72l(x)", "backslash"),
        ("color", "not a declaration"),
        ("co lor: red", "not a CSS property"),
        ("color: red /* open", "comment"),
        ("background: url/**/(x)", "url()"),
    ] {
        let p = style_problem(bad).unwrap_or_else(|| panic!("should refuse: {bad}"));
        assert!(p.contains(why), "{bad}: {p}");
    }
}

#[test]
fn style_must_be_a_literal_string() {
    assert!(codes(json!({"style": {"bind": "state.x"}})).contains(&"UI2015".to_string()));
    assert_eq!(codes(json!({"style": 5})), ["UI2015"]);
    assert_eq!(codes(json!({"style": "position: fixed"})), ["UI2015"]);
}

#[test]
fn data_and_aria_names() {
    assert!(is_data_or_aria("data-x") && is_data_or_aria("aria-label") && is_data_or_aria("data-a-b-1"));
    assert!(!is_data_or_aria("data-") && !is_data_or_aria("dataset") && !is_data_or_aria("aria-lab el") && !is_data_or_aria("data-x_y"));
}

/// The same cases run in packages/web/test-attrs.mjs against the JavaScript copy of the rule the browser host applies.
#[test]
fn shared_cases_with_the_browser_host() {
    let cases: Value = serde_json::from_str(&std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../../tests/attrs-cases.json")).unwrap()).unwrap();
    for c in cases["attrs"].as_array().unwrap() {
        let (n, want) = (c[0].as_str().unwrap(), c[1].as_bool().unwrap());
        let lower = n.to_ascii_lowercase();
        let got = (agui_compiler::ELEMENT_ATTRS.contains(&n) || is_data_or_aria(&lower)) && !lower.starts_with("on");
        assert_eq!(got, want, "attribute {n}");
    }
    for c in cases["styles"].as_array().unwrap() {
        let (s, want) = (c[0].as_str().unwrap(), c[1].as_bool().unwrap());
        assert_eq!(style_problem(s).is_none(), want, "style {s}");
    }
}

#[test]
fn var_without_a_fallback_is_refused_with_the_fix() {
    // a model wrote var(--color-danger); the kit has no such variable, so the button had white text on nothing
    let msg = style_problem("background: var(--color-danger); color: white").expect("refused");
    assert!(msg.contains("fallback") && msg.contains("var(--color-danger, #dc2626)"), "{msg}");
    assert_eq!(style_problem("background: var(--color-danger, #dc2626); color: white"), None);
    assert!(style_problem("margin: calc(var(--gap) * 2)").is_some(), "a var() inside calc() needs one too");
    assert_eq!(style_problem("color: var(--a, var(--b, red))"), None);
}

fn styled_reg() -> InMemory {
    let src = std::fs::read_to_string(std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json")).unwrap();
    let mut v: Value = serde_json::from_str(&src).unwrap();
    v["styles"] = json!({"classes": ["bg-danger", "text-white", "px-4", "rounded-lg"]});
    InMemory(Manifest::from_str(&v.to_string()).unwrap())
}
fn class_diags(props: Value) -> Vec<agui_types::Diagnostic> {
    let doc = json!({"specVersion": "1", "root": {"kind": "element", "tag": "button", "props": props}});
    compile(&doc.to_string(), &styled_reg()).diagnostics.into_iter().filter(|d| d.is_error()).collect()
}

#[test]
fn class_names_are_checked_against_the_registry_list() {
    assert!(class_diags(json!({"class": "bg-danger text-white  px-4"})).is_empty());
    let d = class_diags(json!({"class": "bg-danger bg-dangr rounded-xl"}));
    assert_eq!(d.iter().map(|d| d.code.as_str()).collect::<Vec<_>>(), ["UI2016", "UI2016"]);
    assert!(d[0].message.contains("bg-dangr"));
    assert_eq!(d[0].hint.as_ref().unwrap()["didYouMean"], "bg-danger");
    assert!(d[1].hint.as_ref().unwrap().get("didYouMean").is_none() || d[1].message.contains("rounded-xl"));
    assert!(class_diags(json!({"class": {"bind": "state.c"}})).iter().any(|d| d.code == "UI2016"), "a bound class cannot be checked");
    // a registry that lists no classes does not check them
    assert!(codes(json!({"class": "anything-goes"})).is_empty());
}
