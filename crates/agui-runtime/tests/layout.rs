use agui_runtime::layout::*;
use serde_json::json;

const VP: Size = Size { width: 900.0, height: 600.0 };

fn tree(v: serde_json::Value) -> LayoutNode {
    LayoutNode::from_json(&v).unwrap()
}
fn codes(r: &LayoutResult) -> Vec<&'static str> {
    r.diagnostics.iter().map(|d| d.code).collect()
}
fn close(a: f64, b: f64) -> bool {
    (a - b).abs() < 1e-9
}

#[test]
fn the_note_example_resolves_in_parent_local_space() {
    let root = tree(json!({"id": "root", "layout": {"left": 0, "top": 0, "width": 1.0, "height": 1.0}, "children": [
        {"id": "profile-card", "layout": {"mode": "coordinate", "position": {"x": 0.05, "y": 0.10},
            "size": {"width": {"unit": "fraction", "value": 0.42}, "height": {"unit": "logical", "value": 220}},
            "anchors": ["top", "left"], "constraints": {"minWidth": 260, "maxWidth": 640, "minHeight": 180}, "zIndex": 2}}]}));
    let r = solve(&root, VP, &NoMeasure);
    assert!(r.diagnostics.is_empty(), "{:?}", r.diagnostics);
    let c = r.node("profile-card").unwrap();
    assert!(close(c.local.x, 45.0) && close(c.local.y, 60.0) && close(c.local.width, 378.0) && close(c.local.height, 220.0), "{:?}", c.local);
    assert_eq!(c.z_index, 2);
}

#[test]
fn a_right_anchor_keeps_its_offset_and_size_when_the_parent_grows() {
    let root = tree(json!({"id": "p", "layout": {"left": 0, "top": 0, "width": 1.0, "height": 1.0}, "children": [
        {"id": "b", "layout": {"right": {"unit": "logical", "value": 24}, "top": {"unit": "logical", "value": 10}, "width": {"unit": "logical", "value": 280}, "height": {"unit": "logical", "value": 40}}}]}));
    for (pw, want_x) in [(900.0, 596.0), (1100.0, 796.0)] {
        let r = solve(&root, Size { width: pw, height: 600.0 }, &NoMeasure);
        let b = r.node("b").unwrap();
        assert!(close(b.local.x, want_x) && close(b.local.width, 280.0), "{pw}: {:?}", b.local);
    }
}

#[test]
fn left_and_right_without_a_width_stretch() {
    let root = tree(json!({"id": "p", "layout": {"width": 1.0, "height": 1.0}, "children": [
        {"id": "s", "layout": {"left": {"unit": "logical", "value": 20}, "right": {"unit": "logical", "value": 30}, "top": 0, "height": {"unit": "logical", "value": 50}}}]}));
    let r = solve(&root, VP, &NoMeasure);
    let s = r.node("s").unwrap();
    assert!(close(s.local.x, 20.0) && close(s.local.width, 850.0), "{:?}", s.local);
}

#[test]
fn left_width_and_right_together_report_and_keep_left_and_width() {
    let root = tree(json!({"id": "p", "layout": {"width": 1.0, "height": 1.0}, "children": [
        {"id": "s", "layout": {"left": 10, "right": 10, "width": {"unit": "logical", "value": 100}, "height": 10}}]}));
    let r = solve(&root, VP, &NoMeasure);
    assert!(codes(&r).contains(&"LAY0101"), "{:?}", r.diagnostics);
    let s = r.node("s").unwrap();
    assert!(close(s.local.width, 100.0));
}

#[test]
fn centre_places_in_the_middle_with_an_offset() {
    let root = tree(json!({"id": "p", "layout": {"width": 1.0, "height": 1.0}, "children": [
        {"id": "c", "layout": {"centerX": 0, "centerY": {"unit": "logical", "value": 10}, "width": {"unit": "logical", "value": 200}, "height": {"unit": "logical", "value": 100}}}]}));
    let c = solve(&root, VP, &NoMeasure).node("c").unwrap().local;
    assert!(close(c.x, 350.0) && close(c.y, 260.0), "{c:?}");
}

#[test]
fn min_and_max_clamp_and_an_impossible_pair_is_an_error() {
    let root = tree(json!({"id": "p", "layout": {"width": 1.0, "height": 1.0}, "children": [
        {"id": "a", "layout": {"width": 0.1, "height": 50, "minWidth": 200}},
        {"id": "b", "layout": {"width": 0.9, "height": 50, "maxWidth": 300}}]}));
    let r = solve(&root, VP, &NoMeasure);
    assert!(close(r.node("a").unwrap().local.width, 200.0) && close(r.node("b").unwrap().local.width, 300.0));
    let bad = tree(json!({"id": "x", "layout": {"width": 100, "height": 10, "minWidth": 500, "maxWidth": 100}}));
    let r = solve(&bad, VP, &NoMeasure);
    assert!(codes(&r).contains(&"LAY0201") && r.has_errors());
}

#[test]
fn aspect_ratio_fills_the_missing_side_and_a_conflict_is_reported() {
    let root = tree(json!({"id": "p", "layout": {"width": 1.0, "height": 1.0}, "children": [
        {"id": "img", "layout": {"width": {"unit": "logical", "value": 320}, "aspectRatio": 1.6}},
        {"id": "both", "layout": {"width": {"unit": "logical", "value": 320}, "height": {"unit": "logical", "value": 100}, "aspectRatio": 1.6}}]}));
    let r = solve(&root, VP, &NoMeasure);
    assert!(close(r.node("img").unwrap().local.height, 200.0));
    let both = r.node("both").unwrap();
    assert!(close(both.local.width, 320.0) && close(both.local.height, 100.0), "kept as written");
    assert!(codes(&r).contains(&"LAY0203"));
}

#[test]
fn intrinsic_sizes_come_from_the_host_or_are_reported() {
    struct M;
    impl Measure for M {
        fn measure(&self, id: &str, avail: f64) -> Option<Size> {
            (id == "t").then_some(Size { width: avail.min(120.0), height: 18.0 })
        }
    }
    let root = tree(json!({"id": "p", "layout": {"width": 1.0, "height": 1.0}, "children": [
        {"id": "t", "layout": {"left": 5, "top": 5, "width": "intrinsic", "height": "intrinsic"}}]}));
    let r = solve(&root, VP, &M);
    let t = r.node("t").unwrap().local;
    assert!(close(t.width, 120.0) && close(t.height, 18.0) && r.diagnostics.is_empty(), "{t:?} {:?}", r.diagnostics);
    let r = solve(&root, VP, &NoMeasure);
    assert!(codes(&r).contains(&"LAY0301") && r.has_errors());
}

#[test]
fn global_rectangles_follow_the_parents_and_local_ones_stay_put() {
    let mk = |x: f64| tree(json!({"id": "a", "layout": {"left": {"unit": "logical", "value": x}, "top": {"unit": "logical", "value": 10}, "width": 0.5, "height": 0.5}, "children": [
        {"id": "b", "layout": {"left": {"unit": "logical", "value": 7}, "top": {"unit": "logical", "value": 3}, "width": 0.5, "height": 0.5}}]}));
    let one = solve(&mk(100.0), VP, &NoMeasure);
    let two = solve(&mk(300.0), VP, &NoMeasure);
    let (b1, b2) = (one.node("b").unwrap(), two.node("b").unwrap());
    assert_eq!(b1.local, b2.local, "moving the parent does not touch the child's local rectangle");
    assert!(close(b1.global.x, 107.0) && close(b2.global.x, 307.0) && close(b1.global.y, 13.0));
    assert!(close(b1.local.width, 225.0), "a child's fraction is of its parent: {:?}", b1.local);
}

#[test]
fn the_same_input_gives_the_same_result() {
    let root = tree(json!({"id": "p", "layout": {"width": 1.0, "height": 1.0}, "children": [
        {"id": "a", "layout": {"left": 0.1, "top": 0.1, "width": 0.3, "aspectRatio": 2}},
        {"id": "b", "layout": {"right": 0.1, "bottom": 0.1, "width": 0.3, "height": 0.2}}]}));
    assert_eq!(solve(&root, VP, &NoMeasure), solve(&root, VP, &NoMeasure));
}

#[test]
fn bad_numbers_and_bad_json_are_refused_not_guessed() {
    let r = solve(&tree(json!({"id": "x", "layout": {"width": 1e9, "height": 10}})), VP, &NoMeasure);
    assert!(codes(&r).contains(&"LAY0105"));
    let r = solve(&tree(json!({"id": "x", "layout": {"width": -5, "height": 10}})), VP, &NoMeasure);
    assert!(codes(&r).contains(&"LAY0104"));
    let r = solve(&tree(json!({"id": "x", "layout": {"width": 10, "height": 10}})), Size { width: f64::NAN, height: 1.0 }, &NoMeasure);
    assert!(codes(&r).contains(&"LAY0001") && r.nodes.is_empty());
    for bad in [json!({"id": "x", "layout": {"widht": 10}}), json!({"id": "x", "layout": {"width": {"unit": "em", "value": 1}}}),
        json!({"id": "x", "layout": {"anchors": ["middle"]}}), json!({"id": "x", "layout": {"mode": "flow"}}), json!({"layout": {}})] {
        assert!(LayoutNode::from_json(&bad).is_err(), "{bad}");
    }
}

#[test]
fn a_missing_size_is_reported_and_not_invented() {
    let r = solve(&tree(json!({"id": "x", "layout": {"left": 0, "top": 0}})), VP, &NoMeasure);
    assert!(codes(&r).contains(&"LAY0302") && codes(&r).contains(&"LAY0303"), "{:?}", r.diagnostics);
}

#[test]
fn the_json_call_returns_rectangles_and_diagnostics_or_an_error() {
    let tree = json!({"id": "p", "layout": {"width": 1.0, "height": 1.0}, "children": [
        {"id": "t", "layout": {"left": 5, "top": 5, "width": "intrinsic", "height": "intrinsic"}}]}).to_string();
    let out: serde_json::Value = serde_json::from_str(&agui_runtime::layout::solve_json(&tree, 900.0, 600.0, r#"{"t": {"width": 120, "height": 18}}"#)).unwrap();
    let t = out["nodes"].as_array().unwrap().iter().find(|n| n["id"] == "t").unwrap();
    assert_eq!(t["local"]["width"], 120.0);
    assert!(out["diagnostics"].as_array().unwrap().is_empty());
    let out: serde_json::Value = serde_json::from_str(&agui_runtime::layout::solve_json(&tree, 900.0, 600.0, "")).unwrap();
    assert_eq!(out["diagnostics"][0]["code"], "LAY0301");
    let out: serde_json::Value = serde_json::from_str(&agui_runtime::layout::solve_json("{", 1.0, 1.0, "")).unwrap();
    assert!(out["error"].as_str().unwrap().contains("not valid JSON"));
}
