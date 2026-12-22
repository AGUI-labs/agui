//! `mergeBy` on a resource: the answer is merged by a key with what the user did while it loaded.
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn reg() -> InMemory {
    let p = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json");
    InMemory(Manifest::load(&p).unwrap())
}
fn codes(res: Value) -> Vec<String> {
    let doc = json!({"specVersion": "1",
        "state": {"rows": {"type": "array", "items": {"fields": {"id": "string", "t": "string"}}, "initial": []}, "tags": {"type": "array", "items": "string", "initial": []}, "n": {"type": "string", "initial": ""}},
        "resources": {"r": res},
        "root": {"kind": "component", "name": "Text", "props": {"content": {"fn": "concat", "args": [{"fn": "length", "args": [{"bind": "state.rows"}]}, {"fn": "length", "args": [{"bind": "state.tags"}]}, {"bind": "state.n"}]}}}});
    compile(&doc.to_string(), &reg()).diagnostics.iter().filter(|d| d.is_error()).map(|d| format!("{} {}", d.code, d.pointer)).collect()
}

#[test]
fn merge_by_names_a_field_of_the_rows() {
    assert_eq!(codes(json!({"url": "https://api.example.com/t", "into": "rows", "mergeBy": "id"})), Vec::<String>::new());
    assert_eq!(codes(json!({"url": "https://api.example.com/t", "into": "rows", "path": "data.items", "mergeBy": "id"})), Vec::<String>::new());
}

#[test]
fn wrong_merge_by_is_named() {
    assert_eq!(codes(json!({"url": "https://api.example.com/t", "into": "rows", "mergeBy": "key"})), ["UI3014 /resources/r/mergeBy"], "not a field");
    assert_eq!(codes(json!({"url": "https://api.example.com/t", "into": "tags", "mergeBy": "id"})), ["UI3014 /resources/r/mergeBy"], "plain values");
    assert_eq!(codes(json!({"url": "https://api.example.com/t", "into": "n", "mergeBy": "id"})), ["UI3014 /resources/r/mergeBy"], "not a list");
    assert_eq!(codes(json!({"url": "https://api.example.com/t", "fields": {"rows": "items"}, "mergeBy": "id"})), ["UI3014 /resources/r/mergeBy"], "goes with into");
    assert_eq!(codes(json!({"url": "https://api.example.com/t", "into": "rows", "mergeBy": true})), ["UI3014 /resources/r/mergeBy"]);
}
