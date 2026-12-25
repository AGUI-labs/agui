//! `class` and `style` on a component: where they are taken, where they are refused, and what reaches the host.
use agui_compiler::{compile, CompileResult};
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn man(p: &str) -> Manifest {
    Manifest::load(&std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..").join(p)).unwrap()
}
fn solid() -> InMemory {
    InMemory(man("vendor/solidui/manifest.json"))
}
fn run_in(reg: &InMemory, doc: Value) -> CompileResult {
    compile(&doc.to_string(), reg)
}
fn run(root: Value) -> CompileResult {
    run_in(&solid(), json!({"specVersion": "1", "root": root}))
}
fn errs(r: &CompileResult) -> Vec<(String, String)> {
    r.diagnostics.iter().filter(|d| d.is_error()).map(|d| (d.code.clone(), d.pointer.clone())).collect()
}
fn art(r: &CompileResult) -> String {
    assert!(errs(r).is_empty(), "{:?}", r.diagnostics);
    serde_json::to_string(r.artifact.as_ref().unwrap()).unwrap()
}
fn button(k: &str, v: Value) -> Value {
    json!({"kind": "component", "name": "Button", "props": {"label": "A", k: v}})
}

#[test]
fn they_reach_the_host_with_a_dollar() {
    let a = art(&run(json!({"kind": "component", "name": "Button", "props": {"label": "A", "class": "flex", "style": "color: red"}})));
    assert!(a.contains("\"$class\":\"flex\"") && a.contains("\"$style\":\"color: red\""), "{a}");
    assert!(!a.contains("\"class\":") && !a.contains("\"style\":"), "{a}");
}

#[test]
fn a_binding_an_expression_and_other_types_are_refused_at_the_prop() {
    for v in [json!({"bind": "state.x"}), json!({"fn": "cond", "args": [true, "flex", "hidden"]}), json!(1), json!(true), Value::Null, json!(["flex"]), json!({})] {
        assert_eq!(errs(&run(button("class", v.clone()))), [("UI2016".to_string(), "/root/props/class".to_string())], "{v}");
        assert_eq!(errs(&run(button("style", v.clone()))), [("UI2015".to_string(), "/root/props/style".to_string())], "{v}");
    }
}

#[test]
fn a_registry_with_no_list_of_classes_still_wants_a_literal() {
    let mut m = man("registry/minimal-ui/manifest.json");
    m.styles.classes.clear();
    let r = InMemory(m);
    let doc = |v: Value| json!({"specVersion": "1", "root": button("class", v)});
    assert!(errs(&run_in(&r, doc(json!("anything at-all")))).is_empty());
    assert_eq!(errs(&run_in(&r, doc(json!({"bind": "state.x"}))))[0].0, "UI2016");
}

#[test]
fn a_class_not_in_the_registry_has_the_closest_name() {
    let r = run(button("class", json!("flex hiden")));
    assert_eq!(errs(&r), [("UI2016".to_string(), "/root/props/class".to_string())]);
    assert!(format!("{:?}", r.diagnostics).contains("hidden"), "{:?}", r.diagnostics);
}

#[test]
fn empty_ones_are_no_error() {
    for (k, v) in [("class", ""), ("class", "  \n "), ("style", ""), ("style", " ; ;"), ("style", "/* only a comment */")] {
        assert!(errs(&run(button(k, json!(v)))).is_empty(), "{k} {v:?}");
    }
}

#[test]
fn a_dangerous_style_is_refused_as_on_an_element() {
    for s in ["background: url(//x)", "position: fixed", "color: var(--x)", "color", "color: red; @import 'x'", "width: expression(1)", "/* open", "behavior: x", "posi/**/tion: fixed", "background: image-set('a' 1x)"] {
        let el = run(json!({"kind": "element", "tag": "div", "props": {"style": s}}));
        assert_eq!(errs(&el)[0].0, "UI2015", "{s}");
        assert_eq!(errs(&run(button("style", json!(s))))[0].0, "UI2015", "{s}");
    }
}

#[test]
fn in_lists_and_in_templates() {
    let r = run_in(&solid(), json!({"specVersion": "1",
        "state": {"xs": {"type": "array", "initial": [{"id": 1, "n": "a"}], "items": {"fields": {"id": "number", "n": "string"}}}},
        "root": {"kind": "component", "name": "Column", "children": [{"kind": "each", "of": {"bind": "state.xs"}, "as": "x", "children": [
            {"kind": "component", "name": "Button", "key": "k", "props": {"label": {"bind": "x.n"}, "class": "flex", "style": "color: red"}}]}]}}));
    let a = art(&r);
    assert!(a.contains("\"$class\":\"flex\""), "{a}");
    let own = |class: Value, props: Value| run_in(&solid(), json!({"specVersion": "1",
        "components": {"MyHero": {"props": {"look": {"type": "string", "default": "flex"}}, "template": {"kind": "component", "name": "Button", "props": {"label": "A", "class": class}}}},
        "root": {"kind": "component", "name": "MyHero", "props": props}}));
    assert!(art(&own(json!("hidden"), json!({}))).contains("\"$class\":\"hidden\""));
    assert!(art(&own(json!({"bind": "props.look"}), json!({}))).contains("\"$class\":\"flex\""), "a prop of the template is a literal at each use");
    assert!(art(&own(json!({"bind": "props.look"}), json!({"look": "hidden"}))).contains("\"$class\":\"hidden\""));
    assert_eq!(errs(&own(json!({"bind": "props.look"}), json!({"look": "nope-x"})))[0].0, "UI2016");
}

#[test]
fn a_box_and_a_project_s_own_component_do_not_take_them() {
    for k in ["class", "style"] {
        let r = run(json!({"kind": "component", "name": "Box", "props": {k: "flex"}}));
        println!("BOX {k}: {}", serde_json::to_string(&r.diagnostics).unwrap());
        assert_eq!(errs(&r), [("UI2004".to_string(), format!("/root/props/{k}"))]);
        let r = run_in(&solid(), json!({"specVersion": "1", "components": {"MyHero": {"props": {"title": {"type": "string", "default": ""}}, "template": {"kind": "element", "tag": "div"}}}, "root": {"kind": "component", "name": "MyHero", "props": {k: "flex"}}}));
        println!("OWN {k}: {}", serde_json::to_string(&r.diagnostics).unwrap());
        assert_eq!(errs(&r), [("UI2004".to_string(), format!("/root/props/{k}"))]);
    }
}

#[test]
fn a_registry_s_own_prop_of_that_name_stays_its_own() {
    let file = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json");
    let mut m: Value = serde_json::from_str(&std::fs::read_to_string(file).unwrap()).unwrap();
    m["components"]["Button"]["props"]["class"] = json!({"type": "string", "enum": ["big", "small"], "description": "x"});
    m["components"]["Button"]["props"]["style"] = json!({"type": "string", "description": "x"});
    let reg = InMemory(serde_json::from_value(m).unwrap());
    let doc = |p: Value| json!({"specVersion": "1", "state": {"s": {"type": "string", "initial": "x"}}, "root": {"kind": "component", "name": "Button", "props": p}});
    let a = art(&run_in(&reg, doc(json!({"label": "A", "class": "big", "style": {"bind": "state.s"}}))));
    assert!(a.contains("\"class\":\"big\"") && !a.contains("$class") && !a.contains("$style"), "{a}");
    assert!(!errs(&run_in(&reg, doc(json!({"label": "A", "class": "flex"})))).is_empty(), "its enum holds");
    // and the other component of that registry takes the document's
    assert!(art(&run_in(&reg, json!({"specVersion": "1", "root": {"kind": "component", "name": "Card", "props": {"title": "A", "style": "color: red"}}}))).contains("$style"));
}

#[test]
fn the_host_s_names_cannot_be_written_by_hand() {
    for k in ["$class", "$style", "Class", "className"] {
        assert_eq!(errs(&run(button(k, json!("flex"))))[0].0, "UI2004", "{k}");
    }
}
