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

// ---------- M6: overflow, stacking order, hit testing ----------

fn r(x: f64, y: f64, w: f64, h: f64) -> Rect {
    Rect { x, y, width: w, height: h }
}
fn px(v: f64) -> serde_json::Value {
    json!({"unit": "logical", "value": v})
}
fn boxed(id: &str, x: f64, y: f64, w: f64, h: f64, rest: serde_json::Value) -> serde_json::Value {
    let mut layout = json!({"left": px(x), "top": px(y), "width": px(w), "height": px(h)});
    for (k, v) in rest.as_object().cloned().unwrap_or_default() {
        layout[k] = v;
    }
    json!({"id": id, "layout": layout, "children": []})
}
fn with(mut n: serde_json::Value, kids: Vec<serde_json::Value>) -> serde_json::Value {
    n["children"] = json!(kids);
    n
}

#[test]
fn hidden_overflow_clips_the_children_and_what_is_outside_is_not_hit() {
    let t = tree(with(boxed("root", 0.0, 0.0, 900.0, 600.0, json!({})), vec![with(
        boxed("panel", 100.0, 100.0, 200.0, 100.0, json!({"overflow": "hidden"})),
        vec![boxed("wide", 150.0, 10.0, 200.0, 50.0, json!({})), boxed("gone", 500.0, 0.0, 50.0, 50.0, json!({}))],
    )]));
    let res = solve(&t, VP, &NoMeasure);
    let wide = res.node("wide").unwrap();
    assert_eq!(wide.clip, Some(r(100.0, 100.0, 200.0, 100.0)), "children are clipped to the panel's rectangle");
    assert!(wide.visible);
    assert_eq!(res.node("panel").unwrap().clip, None, "a node is not clipped by its own overflow, only its children are");
    assert!(!res.node("gone").unwrap().visible && codes(&res).contains(&"LAY0401"), "a child entirely outside is reported and never shown");
    assert_eq!(hit_test(&res, 280.0, 130.0), Some("wide"), "inside the clip");
    assert_eq!(hit_test(&res, 320.0, 130.0), Some("root"), "the wide child's overflow is not hit, what is behind it is");
    assert_eq!(hit_test(&res, 650.0, 150.0), Some("root"), "the invisible child is never hit");
    assert_eq!(hit_test(&res, 2000.0, 2000.0), None);
}

#[test]
fn nested_clips_intersect() {
    let t = tree(with(boxed("root", 0.0, 0.0, 900.0, 600.0, json!({})), vec![with(
        boxed("a", 0.0, 0.0, 300.0, 300.0, json!({"overflow": "hidden"})),
        vec![with(boxed("b", 200.0, 200.0, 300.0, 300.0, json!({"overflow": "hidden"})), vec![boxed("c", 0.0, 0.0, 300.0, 300.0, json!({}))])],
    )]));
    let res = solve(&t, VP, &NoMeasure);
    assert_eq!(res.node("c").unwrap().clip, Some(r(200.0, 200.0, 100.0, 100.0)), "the part inside both a and b");
    assert_eq!(hit_test(&res, 250.0, 250.0), Some("c"));
    assert_eq!(hit_test(&res, 350.0, 350.0), Some("root"));
}

#[test]
fn siblings_stack_by_zindex_then_tree_order_and_the_top_one_is_hit() {
    let t = tree(with(boxed("root", 0.0, 0.0, 900.0, 600.0, json!({})), vec![
        boxed("back", 0.0, 0.0, 100.0, 100.0, json!({"zIndex": 0})),
        boxed("front", 50.0, 50.0, 100.0, 100.0, json!({"zIndex": 5})),
        boxed("later", 50.0, 0.0, 100.0, 100.0, json!({"zIndex": 0})),
    ]));
    let res = solve(&t, VP, &NoMeasure);
    let p = |id: &str| res.node(id).unwrap().paint;
    assert!(p("root") < p("back") && p("back") < p("later") && p("later") < p("front"), "parent first, then by zIndex, equal z in tree order");
    assert_eq!(hit_test(&res, 60.0, 60.0), Some("front"));
    assert_eq!(hit_test(&res, 60.0, 10.0), Some("later"), "equal z: the later sibling is on top");
    assert_eq!(hit_test(&res, 10.0, 10.0), Some("back"));
    let mut order: Vec<_> = res.nodes.iter().map(|n| (n.paint, n.id.as_str())).collect();
    order.sort();
    assert_eq!(order.iter().map(|o| o.0).collect::<Vec<_>>(), [0, 1, 2, 3], "every node has its own place");
}

#[test]
fn a_child_stays_inside_its_parents_stack() {
    // zIndex orders siblings; a child never jumps in front of its parent's later siblings
    let t = tree(with(boxed("root", 0.0, 0.0, 900.0, 600.0, json!({})), vec![
        with(boxed("one", 0.0, 0.0, 100.0, 100.0, json!({"zIndex": 0})), vec![boxed("deep", 0.0, 0.0, 100.0, 100.0, json!({"zIndex": 99}))]),
        boxed("two", 0.0, 0.0, 100.0, 100.0, json!({"zIndex": 1})),
    ]));
    let res = solve(&t, VP, &NoMeasure);
    assert_eq!(hit_test(&res, 10.0, 10.0), Some("two"));
}

// ---------- M10: stack and grid ----------

#[test]
fn a_stack_places_children_one_after_another_with_gap_and_padding() {
    let t = tree(with(boxed("root", 0.0, 0.0, 400.0, 300.0, json!({"mode": "stack", "gap": 5, "padding": 4})), vec![
        json!({"id": "a", "layout": {"width": px(100.0), "height": px(10.0)}}),
        json!({"id": "b", "layout": {"width": px(120.0), "height": px(20.0)}}),
        json!({"id": "c", "layout": {"width": px(80.0), "height": px(30.0)}}),
    ]));
    let res = solve(&t, VP, &NoMeasure);
    let l = |id: &str| res.node(id).unwrap().local;
    assert_eq!((l("a").x, l("a").y), (4.0, 4.0));
    assert_eq!((l("b").x, l("b").y), (4.0, 19.0));
    assert_eq!((l("c").x, l("c").y), (4.0, 44.0), "each child starts after the one before plus the gap");
    assert!(res.diagnostics.is_empty(), "{:?}", res.diagnostics);
}

#[test]
fn a_row_stack_aligns_on_the_cross_axis() {
    for (align, want_y) in [("start", 0.0), ("center", 35.0), ("end", 70.0)] {
        let t = tree(with(boxed("root", 0.0, 0.0, 400.0, 100.0, json!({"mode": "stack", "direction": "row", "align": align})), vec![json!({"id": "a", "layout": {"width": px(50.0), "height": px(30.0)}})]));
        assert_eq!(solve(&t, VP, &NoMeasure).node("a").unwrap().local.y, want_y, "{align}");
    }
    let t = tree(with(boxed("root", 0.0, 0.0, 400.0, 100.0, json!({"mode": "stack", "direction": "row", "align": "stretch", "padding": 10})), vec![json!({"id": "a", "layout": {"width": px(50.0)}})]));
    let a = solve(&t, VP, &NoMeasure).node("a").unwrap().local;
    assert_eq!((a.y, a.height), (10.0, 80.0), "stretch fills the cross axis inside the padding");
}

#[test]
fn a_stack_child_can_be_sized_by_the_host() {
    let t = tree(with(boxed("root", 0.0, 0.0, 400.0, 300.0, json!({"mode": "stack"})), vec![
        json!({"id": "text", "layout": {"width": "intrinsic", "height": "intrinsic"}}),
        json!({"id": "after", "layout": {"width": px(10.0), "height": px(10.0)}}),
    ]));
    let m = MapMeasure([("text".to_string(), Size { width: 90.0, height: 24.0 })].into_iter().collect());
    let res = solve(&t, VP, &m);
    assert_eq!(res.node("after").unwrap().local.y, 24.0, "the next child follows the measured height");
}

#[test]
fn a_grid_fills_rows_of_equal_columns() {
    let t = tree(with(boxed("root", 0.0, 0.0, 330.0, 400.0, json!({"mode": "grid", "columns": 3, "gap": 15})), vec![
        json!({"id": "a", "layout": {"height": px(40.0)}}),
        json!({"id": "b", "layout": {"height": px(60.0)}}),
        json!({"id": "c", "layout": {"height": px(20.0)}}),
        json!({"id": "d", "layout": {"height": px(10.0), "width": px(50.0)}}),
    ]));
    let res = solve(&t, VP, &NoMeasure);
    let l = |id: &str| res.node(id).unwrap().local;
    assert_eq!(l("a").width, 100.0, "(330 - 2 x 15) / 3");
    assert_eq!((l("b").x, l("c").x), (115.0, 230.0));
    assert_eq!((l("d").x, l("d").y, l("d").width), (0.0, 75.0, 50.0), "the second row starts under the tallest of the first, plus the gap; its own width wins");
}

#[test]
fn offsets_inside_a_flow_are_reported_and_ignored() {
    let t = tree(with(boxed("root", 0.0, 0.0, 400.0, 300.0, json!({"mode": "stack"})), vec![boxed("a", 50.0, 50.0, 100.0, 10.0, json!({}))]));
    let res = solve(&t, VP, &NoMeasure);
    assert!(codes(&res).contains(&"LAY0501"));
    assert_eq!((res.node("a").unwrap().local.x, res.node("a").unwrap().local.y), (0.0, 0.0));
    assert!(LayoutSpec::from_json(&json!({"mode": "grid"})).is_err(), "a grid needs columns");
    assert!(LayoutSpec::from_json(&json!({"mode": "wobble"})).is_err());
}

// ---------- M7: a session solves only what changed ----------

fn big(n: usize) -> serde_json::Value {
    // root with n panels in a coordinate layout, each with three children, one panel a stack
    let panels: Vec<_> = (0..n)
        .map(|i| {
            let mode = if i % 5 == 0 { json!({"mode": "stack", "gap": 2}) } else { json!({"overflow": "hidden"}) };
            with(boxed(&format!("p{i}"), (i % 10) as f64 * 80.0, (i / 10) as f64 * 40.0, 70.0, 35.0, mode), vec![
                json!({"id": format!("p{i}a"), "layout": {"left": px(2.0), "top": px(2.0), "width": px(30.0), "height": px(10.0)}}),
                json!({"id": format!("p{i}b"), "layout": {"left": px(40.0), "top": px(2.0), "width": px(60.0), "height": px(10.0)}}),
                json!({"id": format!("p{i}c"), "layout": {"left": px(2.0), "top": px(20.0), "width": px(30.0), "height": px(10.0)}}),
            ])
        })
        .collect();
    with(boxed("root", 0.0, 0.0, 900.0, 600.0, json!({})), panels)
}
fn same_as_fresh(s: &LayoutSession, t: &LayoutNode, vp: Size, what: &str) {
    let fresh = solve(t, vp, &NoMeasure);
    assert_eq!(s.result().nodes, fresh.nodes, "{what}: the nodes equal a fresh solve");
    let key = |d: &Diagnostic| format!("{}{}{}", d.code, d.node, d.message);
    let (mut a, mut b): (Vec<_>, Vec<_>) = (s.result().diagnostics.iter().map(key).collect(), fresh.diagnostics.iter().map(key).collect());
    a.sort();
    b.sort();
    let only_session: Vec<_> = a.iter().filter(|x| !b.contains(x)).map(|x| &x[..12]).collect();
    let only_fresh: Vec<_> = b.iter().filter(|x| !a.contains(x)).map(|x| &x[..12]).collect();
    assert!(a == b, "{what}: the diagnostics equal a fresh solve; only in session {only_session:?}, only in fresh {only_fresh:?}");
}

#[test]
fn a_change_solves_only_its_subtree_and_equals_a_full_solve() {
    let mut s = LayoutSession::new(tree(big(40)), VP, Default::default()).unwrap();
    assert_eq!(s.revision(), 1);
    s.set_layout("p7", &json!({"left": px(500.0), "top": px(300.0), "width": px(90.0), "height": px(35.0), "overflow": "hidden"})).unwrap();
    assert!(s.has_pending(), "nothing is solved until flush");
    let f = s.flush();
    assert_eq!(f.solved, 4, "p7 and its three children, not the other 160 nodes");
    assert_eq!(f.revision, 2);
    assert!(f.changed.contains(&"p7".to_string()) && f.changed.contains(&"p7a".to_string()) && !f.changed.contains(&"p8".to_string()), "{:?}", f.changed);
    let mut t = tree(big(40));
    find_set(&mut t, "p7", json!({"left": px(500.0), "top": px(300.0), "width": px(90.0), "height": px(35.0), "overflow": "hidden"}));
    same_as_fresh(&s, &t, VP, "after one change");
}

fn find_set(n: &mut LayoutNode, id: &str, layout: serde_json::Value) {
    if n.id == id {
        n.layout = LayoutSpec::from_json(&layout).unwrap();
        return;
    }
    for c in &mut n.children {
        find_set(c, id, layout.clone());
    }
}

#[test]
fn many_changes_are_one_flush_one_revision() {
    let mut s = LayoutSession::new(tree(big(20)), VP, Default::default()).unwrap();
    for i in [3, 4, 11, 12] {
        s.set_layout(&format!("p{i}"), &json!({"left": px(1.0), "top": px(1.0), "width": px(20.0), "height": px(20.0)})).unwrap();
    }
    let f = s.flush();
    assert_eq!(f.revision, 2, "four changes, one revision");
    assert_eq!(f.solved, 16, "four dirty subtrees of four nodes (p5 stays: it is not dirty)");
    let again = s.flush();
    assert_eq!((again.revision, again.solved, again.changed.len()), (2, 0, 0), "nothing dirty: nothing solved, same revision");
    s.set_layout("p3", &json!({"left": px(1.0), "top": px(1.0), "width": px(20.0), "height": px(20.0)})).unwrap();
    assert!(!s.has_pending(), "the same layout again is not a change");
}

#[test]
fn a_dirty_child_and_its_dirty_parent_are_solved_once() {
    let mut s = LayoutSession::new(tree(big(20)), VP, Default::default()).unwrap();
    s.set_layout("p3a", &json!({"left": px(9.0), "top": px(9.0), "width": px(9.0), "height": px(9.0)})).unwrap();
    s.set_layout("p3", &json!({"left": px(5.0), "top": px(5.0), "width": px(70.0), "height": px(35.0)})).unwrap();
    assert_eq!(s.flush().solved, 4);
}

#[test]
fn a_change_inside_a_stack_solves_the_whole_stack() {
    let mut s = LayoutSession::new(tree(big(20)), VP, Default::default()).unwrap();
    // p5 is a stack (every fifth panel); its second child gets taller, so the third must move
    s.set_layout("p5b", &json!({"width": px(60.0), "height": px(25.0)})).unwrap();
    let before = s.result().node("p5c").unwrap().local.y;
    let f = s.flush();
    assert_eq!(f.solved, 4, "the stack and its three children");
    assert_eq!(s.result().node("p5c").unwrap().local.y, before + 15.0, "the sibling after it moved");
    let mut t = tree(big(20));
    find_set(&mut t, "p5b", json!({"width": px(60.0), "height": px(25.0)}));
    same_as_fresh(&s, &t, VP, "stack change");
}

#[test]
fn viewport_and_measure_changes_equal_a_full_solve() {
    let t0 = tree(with(boxed("root", 0.0, 0.0, 900.0, 600.0, json!({})), vec![json!({"id": "text", "layout": {"left": px(10.0), "top": px(10.0), "width": "intrinsic", "height": "intrinsic"}}), json!({"id": "side", "layout": {"right": px(0.0), "top": px(0.0), "width": 0.25, "height": 1.0}})]));
    let mut m = std::collections::HashMap::new();
    m.insert("text".to_string(), Size { width: 50.0, height: 12.0 });
    let mut s = LayoutSession::new(t0.clone(), VP, m.clone()).unwrap();
    s.set_measure("text", Size { width: 80.0, height: 12.0 }).unwrap();
    assert_eq!(s.flush().solved, 1, "only the measured node");
    assert_eq!(s.result().node("text").unwrap().local.width, 80.0);
    s.set_viewport(Size { width: 400.0, height: 300.0 });
    let f = s.flush();
    assert_eq!(f.solved, 3, "a new viewport solves everything");
    m.insert("text".to_string(), Size { width: 80.0, height: 12.0 });
    let fresh = solve(&t0, Size { width: 400.0, height: 300.0 }, &MapMeasure(m));
    assert_eq!(s.result().nodes, fresh.nodes);
    assert!(s.set_measure("nope", Size { width: 1.0, height: 1.0 }).is_err() && s.set_layout("nope", &json!({})).is_err());
    assert!(s.set_layout("text", &json!({"wobble": 1})).is_err(), "a bad layout is refused and nothing is marked dirty");
    assert!(!s.has_pending());
}

#[test]
fn a_session_needs_unique_ids() {
    let t = tree(with(boxed("root", 0.0, 0.0, 10.0, 10.0, json!({})), vec![boxed("x", 0.0, 0.0, 1.0, 1.0, json!({})), boxed("x", 0.0, 0.0, 1.0, 1.0, json!({}))]));
    assert!(LayoutSession::new(t, VP, Default::default()).unwrap_err().contains("unique"));
}

#[test]
fn a_long_run_of_changes_never_drifts_from_a_full_solve() {
    let mut s = LayoutSession::new(tree(big(60)), VP, Default::default()).unwrap();
    let mut t = tree(big(60));
    let mut seed = 12345u64;
    let mut rnd = |m: u64| {
        seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (seed >> 33) % m
    };
    for round in 0..150 {
        for _ in 0..(1 + rnd(3)) {
            let i = rnd(60);
            let id = if rnd(2) == 0 { format!("p{i}") } else { format!("p{i}{}", ["a", "b", "c"][rnd(3) as usize]) };
            let layout = json!({"left": px(rnd(60) as f64), "top": px(rnd(30) as f64), "width": px(5.0 + rnd(70) as f64), "height": px(5.0 + rnd(40) as f64), "zIndex": rnd(3) as i64, "overflow": if rnd(2) == 0 { "hidden" } else { "visible" }});
            s.set_layout(&id, &layout).unwrap();
            find_set(&mut t, &id, layout);
        }
        s.flush();
        same_as_fresh(&s, &t, VP, &format!("round {round}"));
    }
}

#[test]
fn ten_thousand_nodes_solve_fast_and_one_change_is_cheap() {
    let mut s = LayoutSession::new(tree(big(2500)), VP, Default::default()).unwrap();
    assert_eq!(s.result().nodes.len(), 10001);
    let t0 = std::time::Instant::now();
    let full = solve(&tree(big(2500)), VP, &NoMeasure);
    let full_ms = t0.elapsed().as_secs_f64() * 1000.0;
    s.set_layout("p1234", &json!({"left": px(3.0), "top": px(3.0), "width": px(30.0), "height": px(30.0)})).unwrap();
    let t1 = std::time::Instant::now();
    let f = s.flush();
    let one_ms = t1.elapsed().as_secs_f64() * 1000.0;
    println!("10001 nodes: full solve {full_ms:.1} ms, one change {one_ms:.1} ms ({} nodes solved)", f.solved);
    assert_eq!(full.nodes.len(), 10001);
    assert_eq!(f.solved, 4);
    assert!(full_ms < 3000.0, "a full solve of 10,000 nodes must stay far below a few seconds even in a debug build: {full_ms} ms");
}
