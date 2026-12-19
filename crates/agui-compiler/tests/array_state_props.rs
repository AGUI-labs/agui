//! An array prop may take a whole array state, `{"bind": "state.users"}` (spec 1.6). The state's items must fit the prop's `items`.
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn reg() -> InMemory {
    InMemory(Manifest::load(&std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../vendor/solidui/manifest.json")).unwrap())
}
fn run(state: Value, component: &str, props: Value) -> (Vec<(String, String)>, bool) {
    let doc = json!({"specVersion": "1", "meta": {"registry": "solidui"}, "state": state, "root": {"kind": "component", "name": component, "props": props}});
    let r = compile(&doc.to_string(), &reg());
    (r.diagnostics.iter().filter(|d| d.is_error()).map(|d| (d.code.clone(), d.pointer.clone())).collect(), r.artifact.is_some())
}
fn codes(state: Value, component: &str, props: Value) -> Vec<String> {
    run(state, component, props).0.into_iter().map(|c| c.0).collect()
}
fn users(fields: Value) -> Value {
    json!({"users": {"type": "array", "items": {"fields": fields}, "initial": []}})
}

#[test]
fn a_state_whose_items_fit_is_accepted_and_stays_a_binding_in_the_artifact() {
    let doc = json!({"specVersion": "1", "meta": {"registry": "solidui"},
        "state": {"people": {"type": "array", "items": {"fields": {"name": "string", "team": "string"}}, "initial": [{"name": "Asha", "team": "Design"}]}},
        "root": {"kind": "component", "name": "Table", "props": {"columns": [{"key": "name", "label": "Name"}, {"key": "team", "label": "Team"}], "rows": {"bind": "state.people"}}}});
    let r = compile(&doc.to_string(), &reg());
    assert!(r.diagnostics.iter().all(|d| !d.is_error()), "{:?}", r.diagnostics);
    let art = serde_json::to_value(r.artifact.unwrap()).unwrap();
    assert!(art.to_string().contains(r#""rows":{"bind":"state.people"}"#), "the binding is kept for the runtime: {art}");
}

#[test]
fn extra_fields_in_the_state_are_fine_for_an_open_map() {
    // Table.rows is an open map of scalars: any scalar fields
    assert!(codes(users(json!({"id": "number", "name": "string", "active": "boolean"})), "Table", json!({"columns": [{"key": "name", "label": "N"}], "rows": {"bind": "state.users"}})).is_empty());
}

#[test]
fn scalar_items_fit_a_prop_of_strings() {
    let st = json!({"opts": {"type": "array", "items": "string", "initial": ["a", "b"]}});
    assert!(codes(st.clone(), "Select", json!({"options": {"bind": "state.opts"}})).is_empty());
    let nums = json!({"opts": {"type": "array", "items": "number", "initial": [1]}});
    assert_eq!(codes(nums, "Select", json!({"options": {"bind": "state.opts"}})), ["UI3021"], "numbers where strings are needed");
}

#[test]
fn objects_where_scalars_are_needed_and_the_other_way_round() {
    let objs = users(json!({"name": "string"}));
    assert_eq!(codes(objs, "Select", json!({"options": {"bind": "state.users"}})), ["UI3021"]);
    let strs = json!({"users": {"type": "array", "items": "string", "initial": []}});
    assert_eq!(codes(strs, "Table", json!({"columns": [{"key": "a", "label": "A"}], "rows": {"bind": "state.users"}})), ["UI3021"]);
}

#[test]
fn a_required_field_the_state_lacks_or_a_field_of_the_wrong_type_is_reported_with_its_name() {
    // Carousel slides are {title,text,image,alt}, none required: a state with only `title` fits; a number `title` does not
    let ok = json!({"s": {"type": "array", "items": {"fields": {"title": "string"}}, "initial": []}});
    assert!(codes(ok, "Carousel", json!({"slides": {"bind": "state.s"}})).is_empty());
    let bad = json!({"s": {"type": "array", "items": {"fields": {"title": "number"}}, "initial": []}});
    let (errs, _) = run(bad, "Carousel", json!({"slides": {"bind": "state.s"}}));
    assert_eq!(errs.iter().map(|e| e.0.as_str()).collect::<Vec<_>>(), ["UI3021"]);
    assert!(errs[0].1.ends_with("/props/slides"), "pointer: {}", errs[0].1);
    // Kanban cards need id, title, column
    let lack = json!({"c": {"type": "array", "items": {"fields": {"id": "string", "title": "string"}}, "initial": []}});
    assert_eq!(codes(lack, "Kanban", json!({"columns": [{"id": "a", "title": "A"}], "cards": {"bind": "state.c"}})), ["UI3021"], "no 'column'");
}

#[test]
fn only_an_array_state_can_be_bound_to_an_array_prop() {
    let st = json!({"n": {"type": "number", "initial": 1}});
    assert_eq!(codes(st, "Select", json!({"options": {"bind": "state.n"}})), ["UI2006"]);
    assert_eq!(codes(json!({}), "Select", json!({"options": {"bind": "state.nope"}})), ["UI3003"], "undeclared state");
    // a field of an item, or an expression, is still not allowed where an array is needed
    let st = json!({"p": {"type": "string", "initial": ""}});
    assert!(!codes(st, "Select", json!({"options": {"bind": "state.p.x"}})).is_empty());
}

#[test]
fn an_array_state_is_still_not_a_plain_value() {
    // the new rule is only for array props: a text prop still cannot show an array
    let st = json!({"opts": {"type": "array", "items": "string", "initial": []}});
    assert_eq!(codes(st, "Text", json!({"text": {"bind": "state.opts"}})), ["UI3016"]);
}

#[test]
fn a_bad_binding_gets_one_diagnostic_per_prop() {
    let st = json!({"users": {"type": "array", "items": "string", "initial": []}});
    for bad in [json!({"bind": "state.users.y"}), json!({"bind": "state.users", "x": 1}), json!({"fn": "if", "args": [true, {"bind": "state.users"}, {"bind": "state.users"}]})] {
        let c = codes(st.clone(), "Select", json!({"options": bad.clone()}));
        // an `if` with an array in each branch has two mistakes (UI3016 each); the prop itself is not reported a third time
        assert!(!c.is_empty() && !c.contains(&"UI2006".to_string()) && c.len() <= 2, "{bad}: {c:?}");
    }
}

// ---- list.set / list.remove with `where` ----

fn action_codes(state: Value, action: Value) -> Vec<String> {
    let doc = json!({"specVersion": "1", "meta": {"registry": "solidui"}, "state": state,
        "root": {"kind": "component", "name": "Button", "props": {"label": "x"}, "on": {"press": [action]}}});
    compile(&doc.to_string(), &reg()).diagnostics.iter().filter(|d| d.is_error()).map(|d| d.code.clone()).collect()
}
fn cards() -> Value {
    json!({"cards": {"type": "array", "items": {"fields": {"id": "string", "column": "string", "n": "number"}}, "initial": []}, "pick": {"type": "string", "initial": ""}})
}

#[test]
fn where_finds_an_item_by_field_values() {
    let set = json!({"action": "list.set", "target": "cards", "where": {"id": {"bind": "state.pick"}}, "field": "column", "value": "done"});
    assert!(action_codes(cards(), set).is_empty());
    let rm = json!({"action": "list.remove", "target": "cards", "where": {"id": "c1", "column": "todo"}});
    assert!(action_codes(cards(), rm).is_empty(), "several fields are allowed");
}

#[test]
fn index_or_where_exactly_one() {
    let none = json!({"action": "list.remove", "target": "cards"});
    assert_eq!(action_codes(cards(), none), ["UI3005"]);
    let both = json!({"action": "list.remove", "target": "cards", "index": 0, "where": {"id": "a"}});
    assert_eq!(action_codes(cards(), both), ["UI3005"]);
    let set_none = json!({"action": "list.set", "target": "cards", "field": "n", "value": 1});
    assert_eq!(action_codes(cards(), set_none), ["UI3005"]);
}

#[test]
fn where_is_checked_against_the_items() {
    let unknown = json!({"action": "list.remove", "target": "cards", "where": {"idd": "a"}});
    assert_eq!(action_codes(cards(), unknown), ["UI3018"], "unknown field, with a hint");
    let wrong_type = json!({"action": "list.remove", "target": "cards", "where": {"n": "seven"}});
    assert_eq!(action_codes(cards(), wrong_type), ["UI3006"]);
    let empty = json!({"action": "list.remove", "target": "cards", "where": {}});
    assert_eq!(action_codes(cards(), empty), ["UI3005"]);
    let not_object = json!({"action": "list.remove", "target": "cards", "where": "id"});
    assert_eq!(action_codes(cards(), not_object), ["UI3005"]);
    let plain = json!({"tags": {"type": "array", "items": "string", "initial": []}});
    assert_eq!(action_codes(plain, json!({"action": "list.remove", "target": "tags", "where": {"x": "a"}})), ["UI3005"], "plain items use index");
}

#[test]
fn event_fields_in_where_must_exist_on_the_event() {
    // Kanban `move` carries id, column, from: `cardId` is not one of them
    let doc = |field: &str| json!({"specVersion": "1", "meta": {"registry": "solidui"}, "state": cards(),
        "root": {"kind": "component", "name": "Kanban", "props": {"columns": [{"id": "todo", "title": "To do"}], "cards": [{"id": "a", "title": "A", "column": "todo"}]},
        "on": {"move": [{"action": "list.set", "target": "cards", "where": {"id": {"bind": format!("event.{field}")}}, "field": "column", "value": {"bind": "event.column"}}]}}});
    let ok = compile(&doc("id").to_string(), &reg());
    assert!(ok.diagnostics.iter().all(|d| !d.is_error()), "{:?}", ok.diagnostics);
    let bad = compile(&doc("cardId").to_string(), &reg());
    assert!(bad.diagnostics.iter().any(|d| d.code == "UI3007"), "{:?}", bad.diagnostics);
}
