//! before / after (dates as text) and matches (the whole text against a literal pattern).
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn codes(expr: Value) -> Vec<String> {
    let p = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json");
    let reg = InMemory(Manifest::load(&p).unwrap());
    let doc = json!({"specVersion": "1", "state": {"start": {"type": "string", "initial": ""}, "end": {"type": "string", "initial": ""}, "code": {"type": "string", "initial": ""}, "n": {"type": "number", "initial": 0}},
        "root": {"kind": "component", "name": "Stack", "children": [
            {"kind": "component", "name": "Text", "props": {"content": {"fn": "concat", "args": [{"bind": "state.start"}, {"bind": "state.end"}, {"bind": "state.code"}, {"bind": "state.n"}]}}},
            {"kind": "component", "name": "Text", "props": {"content": "Check"}, "visible": expr}]}});
    compile(&doc.to_string(), &reg).diagnostics.iter().filter(|d| d.is_error()).map(|d| d.code.clone()).collect()
}

#[test]
fn good_uses_compile() {
    for e in [
        json!({"fn": "before", "args": [{"bind": "state.start"}, {"bind": "state.end"}]}),
        json!({"fn": "after", "args": [{"bind": "state.start"}, "2026-12-31"]}),
        json!({"fn": "after", "args": [{"bind": "state.start"}, "2026-12-31T09:30"]}),
        json!({"fn": "matches", "args": [{"bind": "state.code"}, "[A-Z]{3}-\\d{4}"]}),
    ] {
        assert_eq!(codes(e.clone()), Vec::<String>::new(), "{e}");
    }
}

#[test]
fn wrong_uses_are_named() {
    assert_eq!(codes(json!({"fn": "before", "args": [{"bind": "state.start"}, "31/12/2026"]})), ["UI3011"], "not a date");
    assert_eq!(codes(json!({"fn": "before", "args": [{"bind": "state.start"}, "2026-02-30"]})), ["UI3011"], "no such day");
    assert_eq!(codes(json!({"fn": "matches", "args": [{"bind": "state.code"}, {"bind": "state.end"}]})), ["UI3011"], "pattern from state");
    assert_eq!(codes(json!({"fn": "matches", "args": [{"bind": "state.code"}, "[A-Z"]})), ["UI3011"], "broken pattern");
    assert_eq!(codes(json!({"fn": "matches", "args": [{"bind": "state.code"}, "a".repeat(201)]})), ["UI3011"], "too long");
    assert_eq!(codes(json!({"fn": "before", "args": [{"bind": "state.n"}, "2026-12-31"]})), ["UI3011"], "a number is not a date");
}
