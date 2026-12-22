//! Event payloads that carry a list (string[], number[]) or an object ({"fields": {...}}): typed reads, set.replace, list.replace,
//! state.set of a whole object, event.<obj>.<field>.
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

pub fn reg() -> InMemory {
    let path = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json");
    let mut m: Value = serde_json::from_str(&std::fs::read_to_string(path).unwrap()).unwrap();
    m["components"]["Picker"] = json!({"semantics": "test picker", "props": {}, "children": {"allow": "none"},
        "events": {"pick": {"description": "d", "payload": {"selected": "string[]", "ids": "number[]", "keys": "string", "count": "number",
            "file": {"fields": {"name": "string", "size": "number"}}}}}});
    InMemory(Manifest::from_str(&m.to_string()).unwrap())
}
fn state() -> Value {
    json!({"chosen": {"type": "array", "items": "string", "initial": []}, "nums": {"type": "array", "items": "number", "initial": []},
        "picked": {"type": "set", "items": "string", "initial": []}, "f": {"type": "object", "fields": {"name": "string", "size": "number"}},
        "g": {"type": "object", "fields": {"name": "string", "owner": "string"}}, "rows": {"type": "array", "items": {"fields": {"a": "string"}}, "initial": []},
        "label": {"type": "string", "initial": ""}, "n": {"type": "number", "initial": 0}})
}
fn codes(actions: Value) -> Vec<String> {
    let root = json!({"kind": "component", "name": "Stack", "children": [
        {"kind": "component", "name": "Text", "props": {"content": {"fn": "concat", "args": [{"fn": "length", "args": [{"bind": "state.chosen"}]}, {"fn": "length", "args": [{"bind": "state.nums"}]},
            {"fn": "length", "args": [{"bind": "state.picked"}]}, {"bind": "state.f.name"}, {"bind": "state.g.name"}, {"fn": "length", "args": [{"bind": "state.rows"}]}, {"bind": "state.label"}, {"bind": "state.n"}]}}},
        {"kind": "component", "name": "Picker", "on": {"pick": actions}}]});
    let doc = json!({"specVersion": "1", "state": state(), "root": root}).to_string();
    compile(&doc, &reg()).diagnostics.iter().filter(|d| d.is_error()).map(|d| d.code.clone()).collect()
}

#[test]
fn lists_and_objects_from_an_event_go_into_state() {
    assert_eq!(codes(json!([
        {"action": "list.replace", "target": "chosen", "value": {"bind": "event.selected"}},
        {"action": "list.replace", "target": "nums", "value": {"bind": "event.ids"}},
        {"action": "set.replace", "target": "picked", "value": {"bind": "event.selected"}},
        {"action": "set.replace", "target": "picked", "value": {"bind": "event.keys"}},
        {"action": "state.set", "target": "f", "value": {"bind": "event.file"}},
        {"action": "state.set", "target": "label", "value": {"bind": "event.file.name"}},
        {"action": "state.set", "target": "n", "value": {"fn": "length", "args": [{"bind": "event.selected"}]}},
        {"action": "list.replace", "target": "chosen", "value": ["a", "b"]}
    ])), Vec::<String>::new());
}

#[test]
fn wrong_uses_are_named() {
    assert_eq!(codes(json!([{"action": "state.set", "target": "label", "value": {"bind": "event.selected"}}])), ["UI3016"], "a list is not text");
    assert_eq!(codes(json!([{"action": "state.set", "target": "label", "value": {"bind": "event.file"}}])), ["UI3006"], "an object is not text");
    assert_eq!(codes(json!([{"action": "state.set", "target": "n", "value": {"bind": "event.file.name"}}])), ["UI3006"], "a text field into a number");
    assert!(codes(json!([{"action": "state.set", "target": "label", "value": {"bind": "event.file.nmae"}}])) == ["UI3007"], "an object field that is not there");
    assert_eq!(codes(json!([{"action": "state.set", "target": "g", "value": {"bind": "event.file"}}])), ["UI3006"], "the event object lacks 'owner'");
    assert_eq!(codes(json!([{"action": "list.replace", "target": "chosen", "value": {"bind": "event.keys"}}])), ["UI3006"], "text is not a list");
    assert_eq!(codes(json!([{"action": "list.replace", "target": "rows", "value": {"bind": "event.selected"}}])), ["UI3006"], "a list of objects");
    assert_eq!(codes(json!([{"action": "list.replace", "target": "picked", "value": {"bind": "event.selected"}}])), ["UI3006"], "a set takes set.replace");
    assert_eq!(codes(json!([{"action": "list.replace", "target": "chosen", "value": "a,b"}])), ["UI3006"]);
}
