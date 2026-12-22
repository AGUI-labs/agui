//! In a registry with Column (solidui), Stack means layers: it takes `align`, and the old `gap` gets a hint to use Column.
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use serde_json::json;

fn solidui() -> InMemory {
    let p = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../vendor/solidui/manifest.json");
    InMemory(Manifest::load(&p).unwrap())
}

#[test]
fn stack_is_layers_with_align() {
    let doc = json!({"specVersion": "1", "root": {"kind": "component", "name": "Stack", "props": {"align": "topRight"}, "children": [
        {"kind": "component", "name": "Box", "props": {"background": "brandSoft", "padding": "xl"}, "children": [{"kind": "component", "name": "Text", "props": {"text": "Panel"}}]},
        {"kind": "component", "name": "Badge", "props": {"label": "New"}}]}});
    let r = compile(&doc.to_string(), &solidui());
    assert!(r.diagnostics.iter().all(|d| !d.is_error() && d.code != "UI2017"), "no error and no deprecation: {:?}", r.diagnostics);
}

#[test]
fn the_old_vertical_stack_is_pointed_to_column() {
    let doc = json!({"specVersion": "1", "root": {"kind": "component", "name": "Stack", "props": {"gap": "md"}, "children": [{"kind": "component", "name": "Text", "props": {"text": "a"}}]}});
    let r = compile(&doc.to_string(), &solidui());
    let d = r.diagnostics.iter().find(|d| d.code == "UI2004").expect("gap is not a Stack prop");
    assert!(d.hint.as_ref().unwrap()["use"].as_str().unwrap().starts_with("Column"), "{:?}", d.hint);
    let bad = json!({"specVersion": "1", "root": {"kind": "component", "name": "Stack", "props": {"align": "middle"}, "children": []}});
    assert!(compile(&bad.to_string(), &solidui()).diagnostics.iter().any(|d| d.code == "UI2006"));
}
