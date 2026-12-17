//! Composite components: a manifest entry with a `template` is expanded by the compiler, so the artifact holds only primitives.
use luna_compiler::compile;
use luna_registry::{lint::lint, InMemory, Manifest};
use serde_json::{json, Value};

/// minimal-ui's Card, Heading, Text, Button and Input, plus composites built from them.
fn registry() -> InMemory {
    let base: Value = serde_json::from_str(&std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../../registry/minimal-ui/manifest.json")).unwrap()).unwrap();
    let mut m = json!({"id": "kit", "version": "1.0.0", "components": {}});
    for n in ["Card", "Heading", "Text", "Button", "Input", "Stack"] {
        m["components"][n] = base["components"][n].clone();
    }
    m["components"]["PricingCard"] = json!({
        "semantics": "A plan with a price and a Choose button.",
        "props": {
            "plan": {"type": "string", "required": true, "description": "Plan name."},
            "price": {"type": "string", "description": "Price text.", "default": "Free"},
            "cta": {"type": "string", "description": "Button label.", "default": "Choose"}
        },
        "events": {"choose": {"description": "Fired when the button is pressed."}},
        "children": {"allow": "any"},
        "template": {"kind": "component", "name": "Card", "props": {"title": {"bind": "props.plan"}}, "children": [
            {"kind": "component", "name": "Text", "props": {"content": {"bind": "props.price"}}},
            {"kind": "slot"},
            {"kind": "component", "name": "Button", "props": {"label": {"bind": "props.cta"}}, "on": {"press": [{"action": "emit", "event": "choose"}]}}
        ]}
    });
    m["components"]["SearchField"] = json!({
        "semantics": "A labelled search box.",
        "props": {"label": {"type": "string", "required": true, "description": "Label."}},
        "events": {"change": {"description": "Fired as the text changes.", "payload": {"value": "string"}}},
        "children": {"allow": "none"},
        "template": {"kind": "component", "name": "Input", "props": {"label": {"bind": "props.label"}, "kind": "search"}, "on": {"change": [{"action": "emit", "event": "change"}]}}
    });
    m["components"]["Plans"] = json!({
        "semantics": "Two pricing cards side by side.",
        "props": {},
        "children": {"allow": "none"},
        "template": {"kind": "component", "name": "Stack", "children": [
            {"kind": "component", "name": "PricingCard", "props": {"plan": "Free"}},
            {"kind": "component", "name": "PricingCard", "props": {"plan": "Pro", "price": "$9"}}
        ]}
    });
    InMemory(Manifest::from_str(&m.to_string()).unwrap())
}

fn doc(root: Value) -> String {
    json!({"specVersion": "1", "state": {"picked": {"type": "string", "initial": "-"}, "q": {"type": "string", "initial": ""}, "show": {"type": "boolean", "initial": true}}, "root": root}).to_string()
}
fn names(src: &str) -> Vec<String> {
    let r = compile(src, &registry());
    assert!(r.diagnostics.iter().all(|d| !d.is_error()), "{:?}", r.diagnostics);
    r.artifact.unwrap().nodes.iter().map(|n| n.name.clone().unwrap_or_else(|| n.kind.clone())).collect()
}
fn codes(src: &str) -> Vec<String> {
    compile(src, &registry()).diagnostics.iter().filter(|d| d.is_error()).map(|d| d.code.clone()).collect()
}

#[test]
fn the_shipped_test_registry_is_clean() {
    let f = lint(&registry().0);
    assert!(f.iter().all(|x| !x.error), "{f:?}");
}

#[test]
fn an_instance_expands_into_its_primitives() {
    let src = doc(json!({"kind": "component", "name": "PricingCard", "props": {"plan": "Pro", "price": "$9"}}));
    assert_eq!(names(&src), ["Card", "Text", "Button"], "the artifact has the expansion, never the composite");
    let art = compile(&src, &registry()).artifact.unwrap();
    assert_eq!(art.nodes[0].props["title"], json!("Pro"));
    assert_eq!(art.nodes[1].props["content"], json!("$9"));
    assert_eq!(art.nodes[2].props["label"], json!("Choose"), "an unset prop takes the manifest's default");
    assert_eq!(art.nodes[1].parent, Some(0));
}

#[test]
fn a_prop_can_be_a_binding_and_stays_live() {
    let src = doc(json!({"kind": "component", "name": "PricingCard", "props": {"plan": {"bind": "state.picked"}}}));
    let art = compile(&src, &registry()).artifact.unwrap();
    assert_eq!(art.nodes[0].props["title"], json!({"bind": "state.picked"}));
}

#[test]
fn the_instance_children_fill_the_slot_in_place() {
    let src = doc(json!({"kind": "component", "name": "PricingCard", "props": {"plan": "Pro"}, "children": [{"kind": "component", "name": "Text", "props": {"content": "10 seats"}}, {"kind": "text", "value": "extra"}]}));
    assert_eq!(names(&src), ["Card", "Text", "Text", "text", "Button"], "price text, then the slot's children, then the button");
    let art = compile(&src, &registry()).artifact.unwrap();
    assert_eq!(art.nodes[2].props["content"], json!("10 seats"));
    assert_eq!(art.nodes[2].parent, Some(0));
}

#[test]
fn the_instance_handlers_run_under_the_inner_event() {
    let src = doc(json!({"kind": "component", "name": "PricingCard", "props": {"plan": "Pro"}, "on": {"choose": [{"action": "state.set", "target": "picked", "value": "pro"}]}}));
    let art = compile(&src, &registry()).artifact.unwrap();
    let button = art.nodes.iter().find(|n| n.name.as_deref() == Some("Button")).unwrap();
    assert_eq!(button.on["press"], json!([{"action": "state.set", "target": "picked", "value": "pro"}]));
}

#[test]
fn an_event_nobody_handles_leaves_no_empty_handler() {
    let src = doc(json!({"kind": "component", "name": "PricingCard", "props": {"plan": "Pro"}}));
    let art = compile(&src, &registry()).artifact.unwrap();
    assert!(art.nodes.iter().find(|n| n.name.as_deref() == Some("Button")).unwrap().on.is_empty());
}

#[test]
fn an_event_payload_passes_through_to_the_instance_handlers() {
    let src = doc(json!({"kind": "component", "name": "SearchField", "props": {"label": "Find"}, "on": {"change": [{"action": "state.set", "target": "q", "value": {"bind": "event.value"}}]}}));
    let art = compile(&src, &registry()).artifact.unwrap();
    assert_eq!(art.nodes[0].name.as_deref(), Some("Input"));
    assert_eq!(art.nodes[0].props["kind"], json!("search"));
    assert_eq!(art.nodes[0].on["change"][0]["value"], json!({"bind": "event.value"}));
}

#[test]
fn key_and_visible_of_the_instance_go_to_the_root() {
    let src = doc(json!({"kind": "component", "name": "PricingCard", "key": "pro", "visible": {"bind": "state.show"}, "props": {"plan": "Pro"}}));
    let art = compile(&src, &registry()).artifact.unwrap();
    assert_eq!(art.nodes[0].key, "pro");
    assert_eq!(art.nodes[0].visible, Some(json!({"bind": "state.show"})));
}

#[test]
fn composites_nest() {
    assert_eq!(names(&doc(json!({"kind": "component", "name": "Plans"}))), ["Stack", "Card", "Text", "Button", "Card", "Text", "Button"]);
    let art = compile(&doc(json!({"kind": "component", "name": "Plans"})), &registry()).artifact.unwrap();
    assert_eq!(art.nodes[4].props["title"], json!("Pro"));
    assert_eq!(art.nodes[5].props["content"], json!("$9"));
    let keys: std::collections::HashSet<_> = art.nodes.iter().map(|n| &n.key).collect();
    assert_eq!(keys.len(), art.nodes.len(), "two uses of the same composite never share a key");
}

#[test]
fn mistakes_are_reported_on_the_instance_and_nothing_is_expanded() {
    let wrong_prop = compile(&doc(json!({"kind": "component", "name": "PricingCard", "props": {"plan": 5}})), &registry());
    assert!(wrong_prop.artifact.is_none());
    let d = wrong_prop.diagnostics.iter().find(|d| d.is_error()).unwrap();
    assert!(d.pointer.starts_with("/root/props/plan"), "points at what the author wrote: {}", d.pointer);
    assert_eq!(codes(&doc(json!({"kind": "component", "name": "PricingCard"}))), ["UI2005"], "a missing required prop");
    assert_eq!(codes(&doc(json!({"kind": "component", "name": "SearchField", "props": {"label": "x"}, "children": [{"kind": "text", "value": "a"}]}))), ["UI2007"], "children where the composite takes none");
    assert_eq!(codes(&doc(json!({"kind": "component", "name": "PricingCard", "props": {"plan": "p"}, "children": [{"kind": "component", "name": "Nope"}]}))), ["UI2001"], "an error inside slot children keeps its own place");
    let r = compile(&doc(json!({"kind": "component", "name": "PricingCard", "props": {"plan": "p"}, "children": [{"kind": "component", "name": "Nope"}]})), &registry());
    assert_eq!(r.diagnostics.iter().find(|d| d.is_error()).unwrap().pointer, "/root/children/0/name");
}

#[test]
fn a_slot_outside_a_template_is_an_error() {
    assert_eq!(codes(&doc(json!({"kind": "slot"}))), ["UI2012"]);
}

#[test]
fn registry_check_rejects_bad_templates() {
    let mut m = json!({"id": "k", "version": "1.0.0", "components": {
        "Text": {"semantics": "s", "props": {"text": {"type": "string", "description": "d"}}, "children": {"allow": "none"}},
        "Button": {"semantics": "s", "props": {}, "children": {"allow": "none"}, "events": {"press": {"description": "d"}}},
        "Bad": {"semantics": "s", "props": {"a": {"type": "string", "description": "d"}, "req": {"type": "string", "required": true, "description": "d"}}, "children": {"allow": "none"},
                "events": {"go": {"description": "d", "payload": {"value": "string"}}},
                "template": {"kind": "component", "name": "Text", "props": {"text": {"bind": "props.a"}}, "children": [
                    {"kind": "slot"}, {"kind": "each"}, {"kind": "component", "name": "Ghost"},
                    {"kind": "component", "name": "Text", "props": {"text": {"bind": "state.x"}}},
                    {"kind": "component", "name": "Text", "props": {"text": {"bind": "props.missing"}}},
                    {"kind": "component", "name": "Button", "on": {"press": [{"action": "state.set", "target": "x", "value": 1}, {"action": "emit", "event": "nope"}, {"action": "emit", "event": "go"}]}}]}},
        "Loop1": {"semantics": "s", "props": {}, "children": {"allow": "none"}, "template": {"kind": "component", "name": "Loop2"}},
        "Loop2": {"semantics": "s", "props": {}, "children": {"allow": "none"}, "template": {"kind": "component", "name": "Loop1"}},
        "Frag": {"semantics": "s", "props": {}, "children": {"allow": "none"}, "template": {"kind": "fragment"}}
    }});
    m["components"]["Bad"]["template"]["children"].as_array_mut().unwrap();
    let f = lint(&Manifest::from_str(&m.to_string()).unwrap());
    let e = f.iter().filter(|x| x.error).map(|x| x.message.clone()).collect::<Vec<_>>().join(" | ");
    for want in ["takes no children", "'each' is not allowed", "'Ghost' is not a component", "can only bind its own props", "does not declare", "can only pass events up", "declares no such event", "carries 'value'", "would expand forever", "root must be a component or an element"] {
        assert!(e.contains(want), "missing '{want}' in {e}");
    }
    // an optional prop with no default cannot be bound
    let g = lint(&Manifest::from_str(&json!({"id": "k", "version": "1.0.0", "components": {
        "Text": {"semantics": "s", "props": {"text": {"type": "string", "description": "d"}}, "children": {"allow": "none"}},
        "C": {"semantics": "s", "props": {"a": {"type": "string", "description": "d"}}, "children": {"allow": "none"}, "template": {"kind": "component", "name": "Text", "props": {"text": {"bind": "props.a"}}}}
    }}).to_string()).unwrap());
    assert!(g.iter().any(|x| x.error && x.message.contains("optional and has no default")), "{g:?}");
}

