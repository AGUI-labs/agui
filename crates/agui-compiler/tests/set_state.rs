//! Set state (spec 1.7): a list of unique scalars changed with set.add / set.remove / set.toggle / set.clear and read with has() and length().
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn reg() -> InMemory {
    InMemory(Manifest::load(&std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../vendor/solidui/manifest.json")).unwrap())
}
fn codes(state: Value, root: Value) -> Vec<String> {
    let doc = json!({"specVersion": "1", "meta": {"registry": "solidui"}, "state": state, "root": root});
    compile(&doc.to_string(), &reg()).diagnostics.iter().filter(|d| d.is_error()).map(|d| d.code.clone()).collect()
}
fn picked() -> Value {
    json!({"picked": {"type": "set", "items": "string", "initial": ["a"]}, "n": {"type": "number", "initial": 0}, "tags": {"type": "array", "items": "string", "initial": []}})
}
fn button(action: Value) -> Value {
    json!({"kind": "component", "name": "Button", "props": {"label": "x"}, "on": {"press": [action]}})
}
fn text(v: Value) -> Value {
    json!({"kind": "component", "name": "Text", "props": {"text": v}})
}

#[test]
fn a_set_and_its_actions_compile() {
    for a in [
        json!({"action": "set.add", "target": "picked", "value": "b"}),
        json!({"action": "set.remove", "target": "picked", "value": "b"}),
        json!({"action": "set.toggle", "target": "picked", "value": "b"}),
        json!({"action": "set.clear", "target": "picked"}),
    ] {
        assert!(codes(picked(), button(a.clone())).is_empty(), "{a}");
    }
    let shown = text(json!({"fn": "if", "args": [{"fn": "has", "args": [{"bind": "state.picked"}, "a"]}, "yes", "no"]}));
    assert!(codes(picked(), shown).is_empty());
    assert!(codes(picked(), text(json!({"fn": "length", "args": [{"bind": "state.picked"}]}))).is_empty(), "length counts a set");
}

#[test]
fn a_set_is_declared_with_scalar_items_and_unique_initial_values() {
    let bad = |s: Value| codes(json!({"p": s}), text(json!("x")));
    assert_eq!(bad(json!({"type": "set", "initial": []})), ["UI3008"], "needs items");
    assert_eq!(bad(json!({"type": "set", "items": "boolean"})), ["UI3008"], "boolean sets make no sense");
    assert_eq!(bad(json!({"type": "set", "items": {"fields": {"a": "string"}}})), ["UI3008"], "no object sets");
    assert_eq!(bad(json!({"type": "set", "items": "string", "initial": ["a", "a"]})), ["UI3008"], "duplicates");
    assert_eq!(bad(json!({"type": "set", "items": "number", "initial": ["a"]})), ["UI3008"], "wrong item type");
    assert!(bad(json!({"type": "set", "items": "number", "initial": [1, 2]})).is_empty());
}

#[test]
fn the_wrong_action_for_the_state_is_refused() {
    assert_eq!(codes(picked(), button(json!({"action": "list.append", "target": "picked", "value": "b"}))), ["UI3006"], "list.* on a set");
    assert_eq!(codes(picked(), button(json!({"action": "set.add", "target": "tags", "value": "b"}))), ["UI3006"], "set.* on an array");
    assert_eq!(codes(picked(), button(json!({"action": "set.add", "target": "n", "value": "b"}))), ["UI3006"], "set.* on a number");
    assert_eq!(codes(picked(), button(json!({"action": "set.add", "target": "nope", "value": "b"}))), ["UI3006"], "undeclared");
    assert_eq!(codes(picked(), button(json!({"action": "state.set", "target": "picked", "value": "b"}))), ["UI3006"], "state.set on a set");
}

#[test]
fn values_are_checked_against_the_item_type() {
    assert_eq!(codes(picked(), button(json!({"action": "set.add", "target": "picked", "value": 5}))), ["UI3006"]);
    assert_eq!(codes(picked(), button(json!({"action": "set.add", "target": "picked"}))), ["UI3005"], "value missing");
    assert_eq!(codes(picked(), button(json!({"action": "set.add", "target": "picked", "value": {"a": 1}}))), ["UI3006"], "object value");
    assert_eq!(codes(picked(), button(json!({"action": "set.clear", "target": "picked", "value": "a"}))), ["UI3005"], "set.clear takes no value");
    assert_eq!(codes(picked(), text(json!({"fn": "has", "args": [{"bind": "state.picked"}, 5]}))), ["UI3011"], "has with a number on a string set");
}

#[test]
fn has_needs_a_set_and_a_set_is_not_a_plain_value() {
    assert_eq!(codes(picked(), text(json!({"fn": "has", "args": [{"bind": "state.tags"}, "a"]}))), ["UI3011"], "has on an array");
    assert_eq!(codes(picked(), text(json!({"fn": "has", "args": [{"bind": "state.n"}, 1]}))), ["UI3011"], "has on a number");
    assert!(codes(picked(), text(json!({"bind": "state.picked"}))).contains(&"UI3016".to_string()), "a set cannot be shown");
}

#[test]
fn each_over_a_set_and_a_resource_into_a_set_are_refused_for_now() {
    let each = json!({"kind": "each", "of": {"bind": "state.picked"}, "as": "t", "children": [text(json!({"bind": "t"}))]});
    assert!(codes(picked(), each).contains(&"UI3017".to_string()));
    let doc = json!({"specVersion": "1", "meta": {"registry": "solidui"}, "state": picked(),
        "resources": {"r": {"url": "https://api.example.com/x", "into": "picked"}}, "root": text(json!("x"))});
    let r = compile(&doc.to_string(), &reg());
    assert!(r.diagnostics.iter().any(|d| d.code == "UI3015"), "{:?}", r.diagnostics);
}

#[test]
fn a_set_can_fill_an_array_prop_of_matching_items() {
    // a set of strings is a list of strings to the host: Select options accept it
    let sel = json!({"kind": "component", "name": "Select", "props": {"options": {"bind": "state.picked"}}});
    assert!(codes(picked(), sel).is_empty());
}

#[test]
fn numbers_that_are_equal_are_one_member() {
    let bad = |init: Value| codes(json!({"p": {"type": "set", "items": "number", "initial": init}}), text(json!("x")));
    for dup in [json!([1, 1.0]), json!([0, -0.0]), json!([1, 1e0]), json!([0.5, 0.50])] {
        assert_eq!(bad(dup.clone()), ["UI3008"], "{dup}");
    }
    assert!(bad(json!([1, 2, 0.5])).is_empty());
}

#[test]
fn set_replace_takes_the_whole_selection_as_text() {
    let table = |action: Value| json!({"kind": "component", "name": "Column", "children": [
        text(json!({"fn": "length", "args": [{"bind": "state.picked"}]})),
        {"kind": "component", "name": "VirtualizedTable", "props": {"columns": [{"key": "id", "label": "Id"}], "rows": [{"id": "a"}], "selectable": true}, "on": {"select": [action]}}]});
    assert!(codes(picked(), table(json!({"action": "set.replace", "target": "picked", "value": {"bind": "event.keys"}}))).is_empty());
    assert!(codes(picked(), button(json!({"action": "set.replace", "target": "picked", "value": "a; b", "separator": ";"}))).is_empty());
    assert_eq!(codes(picked(), table(json!({"action": "set.replace", "target": "picked", "value": {"bind": "event.kyes"}}))), ["UI3007"], "the event field is checked");
    assert_eq!(codes(picked(), button(json!({"action": "set.replace", "target": "picked"}))), ["UI3005"]);
    assert_eq!(codes(picked(), button(json!({"action": "set.replace", "target": "picked", "value": ["a"]}))), ["UI3006"]);
    assert_eq!(codes(picked(), button(json!({"action": "set.replace", "target": "picked", "value": "a", "separator": ""}))), ["UI3006"]);
    assert_eq!(codes(picked(), button(json!({"action": "set.add", "target": "picked", "value": "a", "separator": ","}))), ["UI3005"], "separator belongs to set.replace only");
    assert_eq!(codes(picked(), button(json!({"action": "set.replace", "target": "tags", "value": "a"}))), ["UI3006"], "needs a set");
}
