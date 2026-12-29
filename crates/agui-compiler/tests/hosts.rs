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
