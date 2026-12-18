//! An array prop whose items have a field that is itself a list (Footer columns[].links[]): the inner items follow their own shape.
use luna_compiler::compile;
use luna_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn reg() -> InMemory {
    InMemory(Manifest::load(&std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/solidui/manifest.json")).unwrap())
}
fn codes(columns: Value) -> Vec<(String, String)> {
    let doc = json!({"specVersion": "1", "meta": {"registry": "solidui"}, "root": {"kind": "component", "name": "Footer", "props": {"columns": columns}}});
    compile(&doc.to_string(), &reg()).diagnostics.iter().filter(|d| d.is_error()).map(|d| (d.code.clone(), d.pointer.clone())).collect()
}

#[test]
fn a_valid_nested_list_is_accepted() {
    assert!(codes(json!([{"title": "Product", "links": [{"label": "Pricing", "href": "#p"}]}])).is_empty());
}

#[test]
fn inner_items_are_checked_like_outer_ones() {
    let missing = codes(json!([{"title": "P", "links": [{"label": "Pricing"}]}]));
    assert_eq!(missing.iter().map(|c| c.0.as_str()).collect::<Vec<_>>(), ["UI2011"], "a link without href: {missing:?}");
    assert!(missing[0].1.ends_with("/columns/0/links/0"), "the pointer names the link: {}", missing[0].1);
    assert_eq!(codes(json!([{"title": "P", "links": [{"label": "x", "href": 5}]}]))[0].0, "UI2009", "href as a number");
    assert_eq!(codes(json!([{"title": "P", "links": [{"label": "x", "href": "#", "icon": "i"}]}]))[0].0, "UI2010", "an unknown field in a link");
    assert_eq!(codes(json!([{"title": "P", "links": ["just text"]}]))[0].0, "UI2009", "a link that is a bare string");
}
