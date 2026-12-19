//! A component marked `deprecated` still compiles, but the compiler warns (UI2017) and says what to use instead.
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn registry() -> InMemory {
    let base: Value = serde_json::from_str(&std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../../registry/minimal-ui/manifest.json")).unwrap()).unwrap();
    let mut m = json!({"id": "kit", "version": "1.0.0", "components": {}});
    m["components"]["Text"] = base["components"]["Text"].clone();
    m["components"]["Column"] = base["components"]["Stack"].clone();
    m["components"]["Stack"] = base["components"]["Stack"].clone();
    m["components"]["Stack"]["deprecated"] = json!("use Column");
    InMemory(Manifest::from_str(&m.to_string()).unwrap())
}

fn doc(name: &str) -> String {
    json!({"specVersion": "1", "meta": {"registry": "kit"}, "root": {"kind": "component", "name": name, "children": [
        {"kind": "component", "name": "Text", "props": {"content": "hi"}}
    ]}})
    .to_string()
}

#[test]
fn a_deprecated_component_warns_and_still_compiles() {
    let r = compile(&doc("Stack"), &registry());
    assert!(r.artifact.is_some(), "an old document must keep compiling: {:?}", r.diagnostics);
    let w: Vec<_> = r.diagnostics.iter().filter(|d| d.code == "UI2017").collect();
    assert_eq!(w.len(), 1);
    assert!(!w[0].is_error());
    assert!(w[0].message.contains("Stack") && w[0].message.contains("use Column"));
    assert_eq!(w[0].pointer, "/root/name");
}

#[test]
fn the_replacement_compiles_clean() {
    let r = compile(&doc("Column"), &registry());
    assert!(r.artifact.is_some());
    assert!(r.diagnostics.is_empty(), "{:?}", r.diagnostics);
}
