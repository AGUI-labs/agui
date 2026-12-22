//! Nested state: a field of an object state or of a list's rows may itself be a list or an object
//! ({"type": "array", "items": ...} / {"type": "object", "fields": {...}}), up to 4 levels.
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn solidui() -> InMemory {
    let p = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../vendor/solidui/manifest.json");
    InMemory(Manifest::load(&p).unwrap())
}
fn cols_decl() -> Value {
    json!({"type": "array", "items": {"fields": {"title": "string",
        "links": {"type": "array", "items": {"fields": {"label": "string", "href": "string"}}}}},
        "initial": [{"title": "Product", "links": [{"label": "Pricing", "href": "/pricing"}]}]})
}
fn errs(state: Value, children: Value) -> Vec<String> {
    let doc = json!({"specVersion": "1", "state": state, "root": {"kind": "component", "name": "Column", "children": children}});
    compile(&doc.to_string(), &solidui()).diagnostics.iter().filter(|d| d.is_error()).map(|d| format!("{} {} {}", d.code, d.pointer, d.message)).collect()
}
fn codes(state: Value, children: Value) -> Vec<String> {
    errs(state, children).iter().map(|e| e[..6].to_string()).collect()
}
fn footer(cols: Value) -> Value {
    json!([{"kind": "component", "name": "Footer", "props": {"brand": "Acme", "columns": cols}}])
}

#[test]
fn footer_columns_come_from_a_list_of_rows_that_each_hold_a_list() {
    assert_eq!(errs(json!({"cols": cols_decl()}), footer(json!({"bind": "state.cols"}))), Vec::<String>::new());
}

#[test]
fn a_nested_shape_that_does_not_fit_the_prop_is_named() {
    let mut d = cols_decl();
    d["items"]["fields"]["links"]["items"]["fields"] = json!({"label": "string", "url": "string"});
    d["initial"] = json!([]);
    let e = errs(json!({"cols": d}), footer(json!({"bind": "state.cols"})));
    assert!(e.len() == 1 && e[0].starts_with("UI3021") && e[0].contains("links") && e[0].contains("href"), "{e:?}");
}

#[test]
fn initial_values_are_checked_all_the_way_down() {
    let mut d = cols_decl();
    d["initial"] = json!([{"title": "Product", "links": [{"label": "Pricing", "href": 5}]}]);
    let e = errs(json!({"cols": d}), footer(json!({"bind": "state.cols"})));
    assert!(e.len() == 1 && e[0].starts_with("UI3008 /state/cols/initial/0/links/0/href"), "{e:?}");
    let mut d = cols_decl();
    d["initial"] = json!([{"title": "Product", "links": "Pricing"}]);
    assert_eq!(codes(json!({"cols": d}), footer(json!({"bind": "state.cols"}))), ["UI3008"]);
}

#[test]
fn nested_object_fields_are_read_through_dots_and_typed() {
    let site = json!({"type": "object", "fields": {"name": "string", "owner": {"type": "object", "fields": {"name": "string", "age": "number"}},
        "tags": {"type": "array", "items": "string"}}, "initial": {"name": "Acme", "owner": {"name": "Asha", "age": 30}, "tags": ["a"]}});
    let text = |b: Value| json!([{"kind": "component", "name": "Text", "props": {"text": b}}]);
    assert_eq!(codes(json!({"site": site.clone()}), text(json!({"bind": "state.site.owner.name"}))), Vec::<String>::new());
    assert_eq!(codes(json!({"site": site.clone()}), text(json!({"fn": "length", "args": [{"bind": "state.site.tags"}]}))), Vec::<String>::new());
    let e = errs(json!({"site": site.clone()}), text(json!({"bind": "state.site.owner.nmae"})));
    assert!(e.len() == 1 && e[0].starts_with("UI3003") && e[0].contains("site.owner"), "{e:?}");
    assert_eq!(codes(json!({"site": site.clone()}), text(json!({"bind": "state.site.owner"}))), ["UI3016"], "an object is not text");
    assert_eq!(codes(json!({"site": site.clone()}), text(json!({"bind": "state.site.tags"}))), ["UI3016"], "a list is not text");
    assert_eq!(codes(json!({"site": site}), text(json!({"fn": "gt", "args": [{"bind": "state.site.owner.age"}, "x"]}))), ["UI3011"], "a number field stays a number");
}

#[test]
fn inside_each_a_rows_nested_list_goes_to_a_list_prop() {
    let each = json!([{"kind": "each", "of": {"bind": "state.cols"}, "as": "col", "children": [
        {"kind": "component", "name": "Text", "props": {"text": {"bind": "col.title"}}},
        {"kind": "component", "name": "Breadcrumb", "props": {"items": {"bind": "col.links"}}}]}]);
    assert_eq!(errs(json!({"cols": cols_decl()}), each), Vec::<String>::new());
    let bad = json!([{"kind": "each", "of": {"bind": "state.cols"}, "as": "col", "children": [
        {"kind": "component", "name": "Text", "props": {"text": {"bind": "col.links.label"}}}]}]);
    assert_eq!(codes(json!({"cols": cols_decl()}), bad), ["UI3018"]);
}

#[test]
fn appending_a_row_checks_its_nested_list() {
    let add = |links: Value| json!([{"kind": "component", "name": "Button", "props": {"label": "Add"}, "on": {"press": [
        {"action": "list.append", "target": "cols", "value": {"title": "New", "links": links}}]}}]);
    let mut children = footer(json!({"bind": "state.cols"}));
    children.as_array_mut().unwrap().extend(add(json!([{"label": "Docs", "href": "/docs"}])).as_array().unwrap().clone());
    assert_eq!(errs(json!({"cols": cols_decl()}), children), Vec::<String>::new());
    let mut children = footer(json!({"bind": "state.cols"}));
    children.as_array_mut().unwrap().extend(add(json!([{"label": "Docs"}])).as_array().unwrap().clone());
    assert_eq!(codes(json!({"cols": cols_decl()}), children), ["UI3006"], "a link without href");
}

#[test]
fn declarations_that_are_not_shapes_are_refused() {
    let bad = |links: Value| json!({"cols": {"type": "array", "items": {"fields": {"title": "string", "links": links}}, "initial": []}});
    let shown = json!([{"kind": "component", "name": "Text", "props": {"text": {"fn": "length", "args": [{"bind": "state.cols"}]}}}]);
    assert_eq!(codes(bad(json!("array")), shown.clone()), ["UI3008"], "a list needs items");
    assert_eq!(codes(bad(json!({"type": "array"})), shown.clone()), ["UI3008"]);
    let deep = json!({"type": "array", "items": {"fields": {"a": {"type": "array", "items": {"fields": {"b": {"type": "array", "items": {"fields": {"c": {"type": "array", "items": "string"}}}}}}}}}});
    assert_eq!(codes(bad(deep), shown), ["UI3008"], "too deep");
}
