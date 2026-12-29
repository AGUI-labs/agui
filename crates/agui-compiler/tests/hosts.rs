//! Host policy (UI4006): the host decides which servers a document may talk to; the document is the untrusted part.
use agui_compiler::{compile, compile_with, CompileOptions};
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};
use std::path::PathBuf;

fn reg() -> InMemory {
    InMemory(Manifest::load(&PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json")).unwrap())
}
fn opts(hosts: &[&str]) -> CompileOptions {
    CompileOptions { allowed_hosts: hosts.iter().map(|s| s.to_string()).collect(), ..Default::default() }
}
fn codes(doc: &Value, o: &CompileOptions) -> Vec<String> {
    compile_with(&doc.to_string(), &reg(), o).diagnostics.iter().filter(|d| d.is_error()).map(|d| d.code.clone()).collect()
}
fn nav(to: &str) -> Value {
    json!({"specVersion": "1", "root": {"kind": "component", "name": "Button", "props": {"label": "go"}, "on": {"press": [{"action": "nav.go", "to": to}]}}})
}
fn resource(url: &str) -> Value {
    json!({"specVersion": "1", "state": {"res": {"type": "string", "initial": ""}},
      "resources": {"r": {"url": url, "into": "res"}},
      "root": {"kind": "component", "name": "Text", "props": {"content": {"bind": "state.res"}}}})
}

#[test]
fn no_policy_means_any_host_as_before() {
    assert!(codes(&nav("https://anything.example.net/x"), &CompileOptions::default()).is_empty());
    assert!(codes(&resource("https://anything.example.net/x"), &CompileOptions::default()).is_empty());
}

#[test]
fn nav_and_resources_must_match_the_policy() {
    let o = opts(&["api.example.com"]);
    assert!(codes(&nav("https://api.example.com/x"), &o).is_empty());
    assert_eq!(codes(&nav("https://login.example.net/collect"), &o), ["UI4006"]);
    assert!(codes(&resource("https://api.example.com/v1?q=1"), &o).is_empty());
    assert_eq!(codes(&resource("https://login.example.net/collect"), &o), ["UI4006"]);
}

#[test]
fn relative_anchor_and_mailto_are_not_hosts() {
    let o = opts(&["api.example.com"]);
    for to in ["/local", "#top", "mailto:a@b.co", "tel:+441130000000"] {
        assert!(codes(&nav(to), &o).is_empty(), "{to}");
    }
}

#[test]
fn wildcard_means_subdomains_only() {
    let o = opts(&["*.example.com"]);
    assert!(codes(&nav("https://a.example.com/"), &o).is_empty());
    assert!(codes(&nav("https://a.b.example.com/"), &o).is_empty());
    assert_eq!(codes(&nav("https://example.com/"), &o), ["UI4006"]);
    assert_eq!(codes(&nav("https://evilexample.com/"), &o), ["UI4006"]);
    assert_eq!(codes(&nav("https://example.com.evil.net/"), &o), ["UI4006"]);
}

#[test]
fn tricks_in_the_authority_do_not_pass() {
    let o = opts(&["api.example.com"]);
    assert_eq!(codes(&nav("https://api.example.com@evil.net/"), &o), ["UI4006"]); // the host is evil.net
    assert!(codes(&nav("https://user:pw@api.example.com:8443/x"), &o).is_empty()); // userinfo and a port are not the host
    assert!(codes(&nav("https://API.Example.COM/x"), &o).is_empty()); // host names are case-insensitive
    assert_eq!(codes(&nav("https://evil.net/?next=https://api.example.com/"), &o), ["UI4006"]);
    assert_eq!(codes(&nav("https://evil.net/#api.example.com"), &o), ["UI4006"]);
}

#[test]
fn the_hint_lists_the_allowed_hosts() {
    let r = compile_with(&nav("https://evil.net/").to_string(), &reg(), &opts(&["api.example.com"]));
    let d = r.diagnostics.iter().find(|d| d.code == "UI4006").unwrap();
    assert_eq!(d.hint.as_ref().unwrap()["allowedHosts"], json!(["api.example.com"]));
}

#[test]
fn compile_is_compile_with_defaults() {
    let doc = nav("https://x.example.net/").to_string();
    assert_eq!(compile(&doc, &reg()).diagnostics.len(), compile_with(&doc, &reg(), &CompileOptions::default()).diagnostics.len());
}

#[test]
fn deny_external_allows_only_relative_anchor_and_mailto() {
    let o = CompileOptions { deny_external: true, ..Default::default() };
    assert_eq!(codes(&nav("https://api.example.com/x"), &o), ["UI4006"]);
    assert_eq!(codes(&resource("https://api.example.com/x"), &o), ["UI4006"]);
    for to in ["/local", "#top", "mailto:a@b.co", "tel:+441130000000"] {
        assert!(codes(&nav(to), &o).is_empty(), "{to}");
    }
    // it wins over an allow list
    let both = CompileOptions { deny_external: true, allowed_hosts: vec!["api.example.com".into()] };
    assert_eq!(codes(&nav("https://api.example.com/x"), &both), ["UI4006"]);
}

fn solidui() -> InMemory {
    InMemory(Manifest::load(&PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../vendor/solidui/manifest.json")).unwrap())
}
/// The places (JSON pointers) the host policy refuses.
fn refused(doc: &Value, o: &CompileOptions) -> Vec<String> {
    let mut at: Vec<String> = compile_with(&doc.to_string(), &solidui(), o).diagnostics.iter().filter(|d| d.code == "UI4006").map(|d| d.pointer.clone()).collect();
    at.sort();
    at
}
fn page(name: &str, props: Value) -> Value {
    json!({"specVersion": "1", "root": {"kind": "component", "name": name, "props": props}})
}
fn deny() -> CompileOptions {
    CompileOptions { deny_external: true, ..Default::default() }
}

#[test]
fn another_server_without_https_is_refused_always() {
    for to in ["//evil.example/x", "/\\evil.example/x", "/\t/evil.example", "https://good.example\n.evil.example", "javascript:alert(1)"] {
        assert_eq!(codes(&nav(to), &CompileOptions::default()), ["UI4004"], "{to:?}");
    }
    for to in ["/", "/a//b", "/a?next=//b", "#"] {
        assert!(codes(&nav(to), &deny()).is_empty(), "{to}");
    }
}

#[test]
fn the_host_is_the_one_a_browser_would_open() {
    let o = opts(&["api.example.com", "*.example.org"]);
    for to in ["https://evil.example\\@api.example.com/", "https:///evil.example/", "https://{@evil.example/", "https://evil.example\\.example.org/", "https://evil.example%2f.example.org/"] {
        assert_eq!(codes(&nav(to), &o), ["UI4006"], "{to}");
    }
    assert!(codes(&nav("https://a.example.org:8443/x"), &o).is_empty());
}

#[test]
fn every_address_prop_of_a_component_is_checked() {
    let hero = |v: &str| page("Hero", json!({"title": "Hi", "primaryLabel": "Go", "primaryHref": v, "secondaryHref": v, "image": v}));
    let at = ["/root/props/image", "/root/props/primaryHref", "/root/props/secondaryHref"];
    for v in ["https://evil.example/x", "//evil.example/x", "/\\evil.example/x", "http://evil.example", " HTTPS:evil.example"] {
        assert_eq!(refused(&hero(v), &deny()), at, "{v}");
        assert_eq!(refused(&hero(v), &opts(&["good.example"])), at, "{v}");
    }
    assert!(refused(&hero("https://good.example/x"), &opts(&["good.example"])).is_empty());
    assert!(refused(&hero("/shop.jpg"), &deny()).is_empty());
    assert!(refused(&hero("https://evil.example/x"), &CompileOptions::default()).is_empty());
}

#[test]
fn addresses_inside_lists_are_checked() {
    let nav = page("Navbar", json!({"brand": "A", "links": [{"label": "Home", "href": "/"}, {"label": "Out", "href": "https://evil.example"}]}));
    assert_eq!(refused(&nav, &deny()), ["/root/props/links/1/href"]);
    let foot = page("Footer", json!({"columns": [{"title": "T", "links": [{"label": "Out", "href": "//evil.example"}]}]}));
    assert_eq!(refused(&foot, &deny()), ["/root/props/columns/0/links/0/href"]);
}

#[test]
fn a_text_that_shows_an_address_is_not_a_link() {
    let doc = page("Hero", json!({"title": "https://evil.example", "description": "See https://evil.example", "imageAlt": "https://evil.example"}));
    assert!(refused(&doc, &deny()).is_empty());
}

#[test]
fn an_address_that_comes_from_state_is_checked_where_it_is_written() {
    let doc = |value: Value| json!({"specVersion": "1", "state": {"next": {"type": "string", "initial": "https://evil.example/a"}},
        "root": {"kind": "component", "name": "Hero", "props": {"title": "Hi", "primaryLabel": "Go", "primaryHref": value}, "on": {"secondary": [{"action": "state.set", "target": "next", "value": "https://evil.example/b"}]}}});
    assert_eq!(refused(&doc(json!({"bind": "state.next"})), &deny()), ["/root/on/secondary/0/value", "/state/next/initial"]);
    // no link reads the state: it is only text
    assert!(refused(&doc(json!("/")), &deny()).is_empty());
    // a list of rows, by the name of the field
    let rows = json!({"specVersion": "1", "state": {"links": {"type": "array", "items": {"fields": {"label": "string", "href": "string"}}, "initial": [{"label": "Out", "href": "https://evil.example"}]}},
        "root": {"kind": "component", "name": "Navbar", "props": {"brand": "A", "links": {"bind": "state.links"}}}});
    assert_eq!(refused(&rows, &deny()), ["/state/links/initial/0/href"]);
}

const OUT: &str = "https://evil.example/x";

#[test]
fn a_list_in_state_that_becomes_links_is_checked() {
    let doc = |action: Value| json!({"specVersion": "1", "state": {"crumbs": {"type": "array", "items": {"fields": {"label": "string", "href": "string"}}, "initial": [{"label": "a", "href": "/"}]}, "m": {"type": "string", "initial": OUT}},
        "root": {"kind": "element", "tag": "div", "children": [
            {"kind": "component", "name": "Breadcrumb", "props": {"items": {"bind": "state.crumbs"}}},
            {"kind": "component", "name": "Button", "props": {"label": "b"}, "on": {"press": [action]}}]}});
    assert_eq!(refused(&doc(json!({"action": "list.set", "target": "crumbs", "index": 0, "field": "href", "value": OUT})), &deny()), ["/root/children/1/on/press/0/value", "/state/m/initial"]);
    assert_eq!(refused(&doc(json!({"action": "list.append", "target": "crumbs", "value": {"label": "x", "href": {"bind": "state.m"}}})), &deny()), ["/state/m/initial"]);
}

#[test]
fn an_address_given_to_a_component_that_sets_state_is_checked() {
    let doc = |props: Value, default: &str| json!({"specVersion": "1", "state": {"n": {"type": "string", "initial": "/"}},
        "components": {"Set": {"props": {"v": {"type": "string", "default": default}}, "template": {"kind": "component", "name": "Button", "props": {"label": "b"}, "on": {"press": [{"action": "state.set", "target": "n", "value": {"bind": "props.v"}}]}}}},
        "root": {"kind": "element", "tag": "div", "children": [
            {"kind": "component", "name": "Hero", "props": {"title": "t", "primaryLabel": "x", "primaryHref": {"bind": "state.n"}}},
            {"kind": "component", "name": "Set", "props": props}]}});
    assert_eq!(refused(&doc(json!({"v": OUT}), "/"), &deny()).len(), 1);
    assert_eq!(refused(&doc(json!({}), OUT), &deny()).len(), 1);
    assert!(refused(&doc(json!({"v": "/a"}), "/"), &deny()).is_empty());
}

#[test]
fn a_sentence_in_state_is_not_an_address() {
    for text in ["HTTP: the basics", "// TODO: fix", "https: secure", "https://evil.example is our old site"] {
        let doc = json!({"specVersion": "1", "state": {"n": {"type": "string", "initial": "/"}, "t": {"type": "string", "initial": text}},
            "root": {"kind": "component", "name": "Hero", "props": {"title": {"bind": "state.t"}, "primaryLabel": "x", "primaryHref": {"bind": "state.n"}}}});
        assert!(refused(&doc, &deny()).is_empty(), "{text}");
    }
}

#[test]
fn a_script_is_no_address_in_any_prop() {
    let bad = |doc: Value| compile(&doc.to_string(), &solidui()).diagnostics.iter().filter(|d| d.code == "UI4004").map(|d| d.pointer.clone()).collect::<Vec<_>>();
    for s in ["javascript:alert(1)", " JavaScript:alert(1)", "java\nscript:alert(1)", "\u{1}javascript:alert(1)"] {
        assert_eq!(bad(page("AISources", json!({"sources": [{"title": "t", "url": s}]}))), ["/root/props/sources/0/url"], "{s:?}");
        assert_eq!(bad(page("Hero", json!({"title": "t", "primaryLabel": "x", "primaryHref": s}))), ["/root/props/primaryHref"], "{s:?}");
        assert_eq!(bad(page("Footer", json!({"columns": [{"title": "T", "links": [{"label": "x", "href": s}]}]}))), ["/root/props/columns/0/links/0/href"], "{s:?}");
    }
}

#[test]
fn the_list_takes_an_address_as_people_write_it() {
    for entry in ["https://good.example/", "good.example:8080", "Good.Example", "good.example."] {
        assert!(codes(&nav("https://good.example/x"), &opts(&[entry])).is_empty(), "{entry}");
        assert!(codes(&nav("https://good.example./x"), &opts(&[entry])).is_empty(), "{entry}");
        assert_eq!(codes(&nav("https://evil.example/x"), &opts(&[entry])), ["UI4006"], "{entry}");
    }
    assert_eq!(codes(&nav("https://evil.example/x"), &opts(&["https://"])), ["UI4006"]); // an unreadable entry does not open everything
    assert_eq!(codes(&nav("https://evil.example/x"), &opts(&[""])), ["UI4006"]);
    let six = opts(&["[2001:db8::1]:8443"]);
    assert!(codes(&nav("https://[2001:db8::1]/x"), &six).is_empty());
    assert_eq!(codes(&nav("https://[2001:beef::9]/x"), &six), ["UI4006"]);
}

#[test]
fn the_picture_of_a_shared_link_is_checked() {
    let doc = json!({"specVersion": "1", "meta": {"image": OUT}, "root": {"kind": "component", "name": "Hero", "props": {"title": "t"}}});
    assert_eq!(refused(&doc, &deny()), ["/meta/image"]);
}
