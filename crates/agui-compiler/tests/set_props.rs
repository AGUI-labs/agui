//! A manifest prop of type "set" (which ones are chosen): it takes a set state with matching items, or a literal list of unique values.
use agui_compiler::compile;
use agui_registry::{lint::lint, InMemory, Manifest};
use serde_json::{json, Value};

fn manifest(items: Value) -> Value {
    let path = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json");
    let mut m: Value = serde_json::from_str(&std::fs::read_to_string(path).unwrap()).unwrap();
    m["components"]["Chips"] = json!({"semantics": "test chips", "children": {"allow": "none"},
        "props": {"labels": {"type": "array", "items": "string", "description": "d"}, "selected": {"type": "set", "items": items, "description": "the chips that are on"}}});
    m
}
fn codes(selected: Value) -> Vec<String> {
    let reg = InMemory(Manifest::from_str(&manifest(json!("string")).to_string()).unwrap());
    let doc = json!({"specVersion": "1",
        "state": {"on": {"type": "set", "items": "string", "initial": ["a"]}, "ids": {"type": "set", "items": "number", "initial": []},
                  "list": {"type": "array", "items": "string", "initial": []}, "name": {"type": "string", "initial": ""}},
        "root": {"kind": "component", "name": "Stack", "children": [
            {"kind": "component", "name": "Text", "props": {"content": {"fn": "concat", "args": [{"fn": "length", "args": [{"bind": "state.ids"}]}, {"fn": "length", "args": [{"bind": "state.list"}]}, {"bind": "state.name"}]}}},
            {"kind": "component", "name": "Chips", "props": {"labels": ["a", "b"], "selected": selected}}]}});
    compile(&doc.to_string(), &reg).diagnostics.iter().filter(|d| d.is_error()).map(|d| d.code.clone()).collect()
}

#[test]
fn a_set_prop_takes_a_set_state_or_a_list_of_unique_values() {
    assert_eq!(codes(json!({"bind": "state.on"})), Vec::<String>::new());
    assert_eq!(codes(json!(["a", "b"])), Vec::<String>::new());
    assert_eq!(codes(json!([])), Vec::<String>::new());
}

#[test]
fn wrong_values_for_a_set_prop_are_named() {
    assert_eq!(codes(json!({"bind": "state.list"})), ["UI2006"], "an array state: declare it as a set");
    assert_eq!(codes(json!({"bind": "state.name"})), ["UI2006"]);
    assert_eq!(codes(json!({"bind": "state.ids"})), ["UI3021"], "number set for a string set prop");
    assert_eq!(codes(json!({"bind": "state.nope"})), ["UI3003"]);
    assert_eq!(codes(json!(["a", "a"])), ["UI2009"], "twice");
    assert_eq!(codes(json!(["a", 1])), ["UI2009"]);
    assert_eq!(codes(json!("a")), ["UI2006"]);
}

#[test]
fn the_registry_check_wants_plain_items_for_a_set_prop() {
    let bad = Manifest::from_str(&manifest(json!({"fields": {"a": "string"}})).to_string()).unwrap();
    assert!(lint(&bad).iter().any(|f| f.at.contains("Chips.props.selected")), "object items are refused");
    let good = Manifest::from_str(&manifest(json!("number")).to_string()).unwrap();
    assert!(!lint(&good).iter().any(|f| f.at.contains("Chips.props.selected")));
}
