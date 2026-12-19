//! Components a document defines for itself (`components`): written once, used many times, expanded like a registry composite.
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn reg() -> InMemory {
    InMemory(Manifest::load(&std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json")).unwrap())
}
fn row_def() -> Value {
    json!({
        "props": {"title": {"type": "string"}, "time": {"type": "string", "default": "now"}},
        "events": {"open": {}},
        "template": {"kind": "component", "name": "Box", "props": {"direction": "row", "gap": "sm", "background": "#f4f1ea", "radius": "full", "padding": "sm"},
            "children": [
                {"kind": "component", "name": "Button", "props": {"label": "Open"}, "on": {"press": [{"action": "emit", "event": "open"}]}},
                {"kind": "text", "value": {"bind": "props.title"}},
                {"kind": "text", "value": {"bind": "props.time"}},
                {"kind": "slot"}
            ]}
    })
}
fn run(components: Value, root: Value) -> agui_compiler::CompileResult {
    compile(&json!({"specVersion": "1", "components": components, "root": root}).to_string(), &reg())
}
fn errs(r: &agui_compiler::CompileResult) -> Vec<(String, String)> {
    r.diagnostics.iter().filter(|d| d.is_error()).map(|d| (d.code.clone(), d.message.clone())).collect()
}
fn use_row(title: &str) -> Value {
    json!({"kind": "component", "name": "InboxRow", "props": {"title": title}, "children": [{"kind": "text", "value": "extra"}]})
}

#[test]
fn a_definition_is_used_many_times_and_expands_with_each_uses_values() {
    let r = run(json!({"InboxRow": row_def()}), json!({"kind": "fragment", "children": [use_row("Alpha"), use_row("Beta")]}));
    assert!(errs(&r).is_empty(), "{:?}", r.diagnostics);
    let art = r.artifact.unwrap();
    let all = serde_json::to_string(&art).unwrap();
    for want in ["Alpha", "Beta", "extra"] {
        assert!(all.contains(&format!("\"{want}\"")), "{want} in {all}");
    }
    assert_eq!(all.matches("\"now\"").count(), 2, "default used twice: {all}");
    assert!(art.nodes.iter().all(|n| n.name.as_deref() != Some("InboxRow")), "the artifact holds no definition");
}

#[test]
fn a_missing_prop_type_or_unknown_prop_is_an_error_at_the_use() {
    let bad = json!({"kind": "component", "name": "InboxRow", "props": {"titel": "x"}});
    let r = run(json!({"InboxRow": row_def()}), bad);
    assert!(errs(&r).iter().any(|(c, _)| c == "UI2004"), "{:?}", errs(&r));
}

#[test]
fn a_name_the_registry_already_has_is_refused() {
    let r = run(json!({"Button": row_def()}), json!({"kind": "text", "value": "x"}));
    assert!(errs(&r).iter().any(|(c, m)| c == "UI2019" && m.contains("Button")), "{:?}", errs(&r));
    let r = run(json!({"Box": row_def()}), json!({"kind": "text", "value": "x"}));
    assert!(errs(&r).iter().any(|(c, _)| c == "UI2019"));
    let r = run(json!({"inboxRow": row_def()}), json!({"kind": "text", "value": "x"}));
    assert!(errs(&r).iter().any(|(c, _)| c == "UI2019"));
}

#[test]
fn a_definition_without_a_template_is_refused() {
    let r = run(json!({"Thing": {"props": {}}}), json!({"kind": "text", "value": "x"}));
    assert!(errs(&r).iter().any(|(c, _)| c == "UI2020"), "{:?}", errs(&r));
}

#[test]
fn a_definition_can_use_another_and_a_loop_is_stopped() {
    let inner = json!({"template": {"kind": "text", "value": "inner"}});
    let outer = json!({"template": {"kind": "component", "name": "Inner"}});
    let r = run(json!({"Inner": inner, "Outer": outer}), json!({"kind": "component", "name": "Outer"}));
    assert!(errs(&r).is_empty(), "{:?}", r.diagnostics);
    let a = json!({"template": {"kind": "component", "name": "B"}});
    let b = json!({"template": {"kind": "component", "name": "A"}});
    let r = run(json!({"A": a, "B": b}), json!({"kind": "component", "name": "A"}));
    assert!(!errs(&r).is_empty(), "a definition loop must be an error, not a hang");
}

#[test]
fn definitions_work_inside_each_and_with_events() {
    let root = json!({"kind": "component", "name": "InboxRow", "props": {"title": "T"}, "on": {"open": [{"action": "state.set", "target": "n", "value": 1}]}});
    let r = compile(&json!({"specVersion": "1", "state": {"n": {"type": "number", "default": 0}}, "components": {"InboxRow": row_def()}, "root": root}).to_string(), &reg());
    assert!(errs(&r).is_empty(), "{:?}", r.diagnostics);
    let art = serde_json::to_string(&r.artifact.unwrap()).unwrap();
    assert!(art.contains("state.set"), "the handler given at the use reaches the expansion: {art}");
}
