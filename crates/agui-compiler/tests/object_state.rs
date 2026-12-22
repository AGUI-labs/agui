//! Object state: one value with named fields, read as state.user.name, changed with target "user.name".
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn reg() -> InMemory {
    InMemory(Manifest::load(&std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json")).unwrap())
}
fn codes(state: Value, root: Value) -> Vec<String> {
    let doc = json!({"specVersion": "1", "state": state, "root": root}).to_string();
    compile(&doc, &reg()).diagnostics.iter().filter(|d| d.is_error()).map(|d| d.code.clone()).collect()
}
fn user() -> Value {
    json!({"user": {"type": "object", "fields": {"name": "string", "age": "number", "admin": "boolean"}, "initial": {"name": "Asha"}}})
}
fn show(bind: &str) -> Value {
    json!({"kind": "component", "name": "Text", "props": {"content": {"bind": bind}}})
}
fn act(action: Value) -> Value {
    json!({"kind": "component", "name": "Stack", "children": [show("state.user.name"),
        {"kind": "component", "name": "Button", "props": {"label": "go"}, "on": {"press": [action]}}]})
}

#[test]
fn a_good_object_state_compiles() {
    assert!(codes(user(), act(json!({"action": "state.set", "target": "user.name", "value": "Ravi"}))).is_empty());
    assert!(codes(user(), act(json!({"action": "state.update", "target": "user.age", "op": "inc"}))).is_empty());
    assert!(codes(user(), act(json!({"action": "state.update", "target": "user.admin", "op": "toggle"}))).is_empty());
    let typed = json!({"kind": "component", "name": "Input", "props": {"label": "Name", "value": {"bind": "state.user.name"}},
        "on": {"change": [{"action": "state.set", "target": "user.name", "value": {"bind": "event.value"}}]}});
    assert!(codes(user(), typed).is_empty());
}

#[test]
fn declaration_mistakes_are_named() {
    assert!(codes(json!({"u": {"type": "object"}}), show("state.u.x")).contains(&"UI3008".to_string()), "fields are required");
    assert_eq!(codes(json!({"u": {"type": "object", "fields": {"a": "array"}}}), show("state.u.a")), ["UI3008"]);
    assert_eq!(codes(json!({"u": {"type": "object", "fields": {"a": "string"}, "initial": {"b": "x"}}}), show("state.u.a")), ["UI3008"], "a field that is not declared");
    assert_eq!(codes(json!({"u": {"type": "object", "fields": {"a": "string"}, "initial": {"a": 5}}}), show("state.u.a")), ["UI3008"], "wrong type");
    assert_eq!(codes(json!({"u": {"type": "object", "fields": {"a": "string"}, "initial": "x"}}), show("state.u.a")), ["UI3008"], "initial is an object");
}

#[test]
fn reading_a_wrong_field_suggests_the_right_one() {
    let doc = json!({"specVersion": "1", "state": user(), "root": show("state.user.nmae")}).to_string();
    let r = compile(&doc, &reg());
    let d = r.diagnostics.iter().find(|d| d.is_error()).expect("an error");
    assert_eq!(d.code, "UI3003");
    assert!(format!("{:?}", d.hint).contains("state.user.name"), "{:?}", d.hint);
    assert_eq!(codes(user(), show("state.user.name.first")), ["UI3003"], "one level only");
}

#[test]
fn a_field_on_something_that_is_not_an_object_is_refused() {
    assert_eq!(codes(json!({"n": {"type": "number", "initial": 1}}), show("state.n.x")), ["UI3003"]);
}

#[test]
fn changing_fields_is_type_checked() {
    assert_eq!(codes(user(), act(json!({"action": "state.set", "target": "user.nmae", "value": "x"}))), ["UI3006"], "unknown field");
    assert_eq!(codes(user(), act(json!({"action": "state.set", "target": "user.name", "value": 5}))), ["UI3006"], "a number into text");
    assert_eq!(codes(user(), act(json!({"action": "state.update", "target": "user.name", "op": "inc"}))), ["UI3006"], "inc needs a number field");
    assert_eq!(codes(user(), act(json!({"action": "state.set", "target": "user", "value": "x"}))), ["UI3006"], "the whole object cannot be set to a scalar");
}
