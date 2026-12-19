//! `synonyms` on a manifest component: a word the registry does not know is answered with every component that lists it.
use agui_compiler::compile;
use agui_registry::{lint::lint, InMemory, Manifest};
use serde_json::{json, Value};

fn manifest(extra: impl Fn(&mut Value)) -> Value {
    let base: Value = serde_json::from_str(&std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../../registry/minimal-ui/manifest.json")).unwrap()).unwrap();
    let mut m = json!({"id": "kit", "version": "1.0.0", "components": {}});
    for n in ["Card", "Text", "Row", "Stack"] {
        m["components"][n] = base["components"][n].clone();
    }
    m["components"]["Card"]["synonyms"] = json!(["box", "panel", "section"]);
    m["components"]["Stack"]["synonyms"] = json!(["container", "section"]);
    m["components"]["Row"]["synonyms"] = json!(["Container"]);
    extra(&mut m);
    m
}
fn reg(m: &Value) -> InMemory {
    InMemory(Manifest::from_str(&m.to_string()).unwrap())
}
fn doc(name: &str) -> String {
    json!({"specVersion": "1", "meta": {"registry": "kit"}, "root": {"kind": "component", "name": name}}).to_string()
}

#[test]
fn an_unknown_word_offers_every_component_that_lists_it() {
    let r = compile(&doc("container"), &reg(&manifest(|_| {})));
    let d = r.diagnostics.iter().find(|d| d.code == "UI2001").expect("UI2001");
    let mut got: Vec<String> = d.hint.as_ref().unwrap()["synonymFor"].as_array().unwrap().iter().map(|v| v.as_str().unwrap().to_string()).collect();
    got.sort();
    assert_eq!(got, ["Row", "Stack"], "case does not matter, and no single component is picked");
    assert!(d.message.contains("another word for"), "{}", d.message);
}

#[test]
fn one_word_for_two_components_lists_both() {
    let r = compile(&doc("Section"), &reg(&manifest(|_| {})));
    let d = r.diagnostics.iter().find(|d| d.code == "UI2001").unwrap();
    assert_eq!(d.hint.as_ref().unwrap()["synonymFor"].as_array().unwrap().len(), 2);
}

#[test]
fn a_word_nobody_lists_gets_no_synonym_hint() {
    let r = compile(&doc("Zzzzzz"), &reg(&manifest(|_| {})));
    let d = r.diagnostics.iter().find(|d| d.code == "UI2001").unwrap();
    assert!(d.hint.as_ref().unwrap().get("synonymFor").is_none());
}

#[test]
fn a_deprecated_component_is_not_offered() {
    let m = manifest(|m| m["components"]["Stack"]["deprecated"] = json!("use Column"));
    let r = compile(&doc("container"), &reg(&m));
    let d = r.diagnostics.iter().find(|d| d.code == "UI2001").unwrap();
    assert_eq!(d.hint.as_ref().unwrap()["synonymFor"], json!(["Row"]));
}

#[test]
fn lint_rejects_a_synonym_that_is_a_real_component_and_empty_ones() {
    let ok = lint(&Manifest::from_str(&manifest(|_| {}).to_string()).unwrap());
    assert!(ok.iter().all(|f| !f.error), "{ok:?}");
    let bad = manifest(|m| {
        m["components"]["Card"]["synonyms"] = json!(["text", " ", "panel", "Panel"]);
    });
    let f = lint(&Manifest::from_str(&bad.to_string()).unwrap());
    let errs: Vec<_> = f.iter().filter(|x| x.error).collect();
    assert_eq!(errs.len(), 2, "{f:?}");
    assert!(errs.iter().any(|e| e.message.contains("name of the component Text")));
    assert!(f.iter().any(|x| !x.error && x.message.contains("listed twice")));
}
