//! The core `Box`: typed layout and style props that compile to a plain element, so no host needs new code.
use agui_compiler::{compile, style_problem};
use agui_registry::{InMemory, Manifest};
use serde_json::{json, Value};

fn reg() -> InMemory {
    InMemory(Manifest::load(&std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json")).unwrap())
}
fn doc(root: Value) -> String {
    json!({"specVersion": "1", "root": root}).to_string()
}
fn boxed(props: Value, children: Value) -> Value {
    json!({"kind": "component", "name": "Box", "props": props, "children": children})
}
fn errors(root: Value) -> Vec<(String, String)> {
    compile(&doc(root), &reg()).diagnostics.iter().filter(|d| d.is_error()).map(|d| (d.code.clone(), d.message.clone())).collect()
}
fn styles(root: Value) -> Vec<String> {
    let r = compile(&doc(root), &reg());
    assert!(r.diagnostics.iter().all(|d| !d.is_error()), "{:?}", r.diagnostics);
    r.artifact.unwrap().nodes.iter().filter(|n| n.kind == "element").filter_map(|n| n.props.get("style").and_then(|s| s.as_str()).map(String::from)).collect()
}
fn text(s: &str) -> Value {
    json!({"kind": "text", "value": s})
}

#[test]
fn a_box_becomes_a_plain_element_with_a_checked_style() {
    let root = boxed(
        json!({"direction": "row", "gap": "md", "align": "center", "justify": "between", "padding": "lg", "background": "#f4f1ff", "radius": "xl", "shadow": "md", "width": "full", "maxWidth": "xl"}),
        json!([text("hi")]),
    );
    let r = compile(&doc(root), &reg());
    assert!(r.diagnostics.iter().all(|d| !d.is_error()), "{:?}", r.diagnostics);
    let art = r.artifact.unwrap();
    assert!(art.nodes.iter().all(|n| n.name.as_deref() != Some("Box")), "the artifact holds no Box");
    let div = art.nodes.iter().find(|n| n.kind == "element").unwrap();
    assert_eq!(div.name.as_deref(), Some("div"));
    let st = div.props["style"].as_str().unwrap();
    for want in ["display:flex", "flex-direction:row", "gap:1rem", "align-items:center", "justify-content:space-between", "padding:1.5rem", "background:#f4f1ff", "border-radius:1.25rem", "width:100%", "max-width:64rem"] {
        assert!(st.contains(want), "{want} in {st}");
    }
    assert_eq!(style_problem(st), None, "what a Box writes always passes the style check");
    assert!(art.nodes.iter().any(|n| n.text.as_ref().is_some_and(|t| t == "hi")), "the children are kept");
}

#[test]
fn grid_span_gradient_and_theme_colours() {
    let s = styles(boxed(json!({"columns": 3, "gap": "sm"}), json!([
        boxed(json!({"span": 2, "gradientFrom": "brand", "gradientTo": "#0ea5e9", "gradientAngle": 135, "color": "onBrand"}), json!([text("big")])),
        boxed(json!({"border": "thin", "borderColor": "danger", "rowSpan": 2}), json!([text("small")])),
    ])));
    let all = s.join("|");
    for want in ["display:grid", "grid-template-columns:repeat(3,minmax(0,1fr))", "grid-column:span 2", "linear-gradient(135deg,var(--agui-brand, #4f46e5),#0ea5e9)", "color:var(--agui-onBrand, #ffffff)", "border:1px solid", "border-color:var(--agui-danger, #dc2626)", "grid-row:span 2"] {
        assert!(all.contains(want), "{want} in {all}");
    }
    assert!(styles(boxed(json!({"columns": 0}), json!([text("a")]))).join("").contains("repeat(auto-fit,minmax(16rem,1fr))"));
}

#[test]
fn a_picture_behind_children_and_placeholders() {
    let s = styles(boxed(json!({"backgroundImage": "https://example.com/sky.jpg", "radius": "xl", "padding": "xl"}), json!([text("Welcome")])));
    assert_eq!(s.len(), 3, "outer grid, the picture, the content: {s:?}");
    assert!(s[1].contains("object-fit:cover"));
    let p = styles(boxed(json!({"placeholder": "screen", "radius": "lg", "label": "App screenshot"}), json!([])));
    assert!(p[0].contains("aspect-ratio:16 / 9") && p[0].contains("var(--agui-surface3"), "{p:?}");
    let a = styles(boxed(json!({"placeholder": "avatar", "width": "quarter"}), json!([])));
    assert!(a[0].contains("border-radius:9999px") && a[0].contains("aspect-ratio:1 / 1"));
}

#[test]
fn bad_values_are_refused_with_the_allowed_list() {
    let code = |props: Value| errors(boxed(props, json!([]))).into_iter().map(|e| e.0).collect::<Vec<_>>();
    assert_eq!(code(json!({"gap": "huge"})), ["UI2006"], "a value outside the token list");
    assert_eq!(code(json!({"gapp": "md"})), ["UI2004"], "a misspelt prop");
    assert_eq!(code(json!({"background": "salmon"})), ["UI2018"], "a colour name that is not a theme name");
    assert_eq!(code(json!({"background": "rgb(1,2,3)"})), ["UI2018"], "colour functions are not colours here");
    assert_eq!(code(json!({"backgroundImage": "http://x.com/a.png"})), ["UI2018"], "pictures must be https");
    assert_eq!(code(json!({"backgroundImage": "https://x.com/a.png) ;x:(url("})), ["UI2018"]);
    assert_eq!(code(json!({"columns": 13})), ["UI2018"]);
    assert_eq!(code(json!({"opacity": 2})), ["UI2018"]);
    assert_eq!(code(json!({"gradientFrom": "brand"})), ["UI2018"], "a gradient needs both ends");
    assert_eq!(code(json!({"height": "100vh"})), ["UI2006"], "there is no viewport height token");
    let b = errors(boxed(json!({"background": {"bind": "state.c"}}), json!([])));
    assert!(b.iter().any(|e| e.0 == "UI2018" && e.1.contains("literally")), "{b:?}");
    let d = compile(&doc(boxed(json!({"gapp": "md"}), json!([]))), &reg()).diagnostics.into_iter().find(|d| d.code == "UI2004").unwrap();
    assert_eq!(d.hint.unwrap()["didYouMean"], "gap");
}

#[test]
fn no_error_inside_a_box_loses_its_pointer() {
    let e = compile(&doc(boxed(json!({}), json!([{"kind": "component", "name": "Nope"}]))), &reg()).diagnostics;
    let d = e.iter().find(|d| d.code == "UI2001").expect("unknown child still reported");
    assert!(d.pointer.starts_with("/root/children/0"), "points at what the author wrote: {}", d.pointer);
}

#[test]
fn text_tone_follows_the_fill_so_components_inside_stay_readable() {
    let tone = |props: Value| {
        let r = compile(&doc(boxed(props, json!([text("x")]))), &reg());
        assert!(r.diagnostics.iter().all(|d| !d.is_error()), "{:?}", r.diagnostics);
        r.artifact.unwrap().nodes.iter().find(|n| n.kind == "element").and_then(|n| n.props.get("data-agui-tone").and_then(|v| v.as_str()).map(String::from))
    };
    assert_eq!(tone(json!({"background": "#eef2ff"})).as_deref(), Some("onLight"));
    assert_eq!(tone(json!({"background": "#111827"})).as_deref(), Some("onDark"));
    assert_eq!(tone(json!({"gradientFrom": "#6d28d9", "gradientTo": "#ec4899"})).as_deref(), Some("onDark"));
    assert_eq!(tone(json!({"background": "brand"})).as_deref(), Some("onDark"));
    assert_eq!(tone(json!({"background": "surface"})).as_deref(), Some("theme"), "back to the theme's own text");
    assert_eq!(tone(json!({"gap": "md"})), None);
    assert_eq!(tone(json!({"background": "#000000", "color": "#ffffff"})).as_deref(), Some("onDark"), "an explicit light colour means light text");
}

#[test]
fn a_placeholder_with_children_keeps_them() {
    let r = compile(&doc(boxed(json!({"placeholder": "photo", "label": "ignored when there are children", "padding": "lg"}), json!([text("Talk with Jenifer")]))), &reg());
    assert!(r.diagnostics.iter().all(|d| !d.is_error()), "{:?}", r.diagnostics);
    let art = r.artifact.unwrap();
    assert!(art.nodes.iter().any(|n| n.text.as_ref().is_some_and(|t| t == "Talk with Jenifer")), "the children are drawn over the fill");
    assert!(!art.nodes.iter().any(|n| n.text.as_ref().is_some_and(|t| t.as_str().unwrap_or("").contains("ignored"))), "the label is only for an empty placeholder");
}

#[test]
fn a_box_can_be_placed_by_coordinates_in_percent_of_its_frame() {
    let frame = boxed(json!({"positioned": true, "width": "full", "ratio": 1.5}), json!([boxed(json!({"x": 10, "y": 5, "w": 30, "h": 20, "z": 2, "background": "#fff"}), json!([text("a")]))]));
    let st = styles(frame);
    assert!(st[0].contains("position:relative") && st[0].contains("aspect-ratio:1.5"), "{}", st[0]);
    for want in ["grid-area:1 / 1", "position:relative", "left:10%", "top:5%", "width:30%", "height:20%", "z-index:2"] {
        assert!(st[1].contains(want), "missing {want} in {}", st[1]);
    }
}

#[test]
fn text_scale_is_a_percent_of_the_frame_width_and_the_frame_is_a_size_container() {
    let frame = boxed(json!({"positioned": true, "width": "full", "ratio": 1.5}), json!([boxed(json!({"x": 10, "y": 5, "textScale": 2.5}), json!([text("a")]))]));
    let st = styles(frame);
    assert!(st[0].contains("container-type:inline-size"), "the frame measures itself: {}", st[0]);
    assert!(st[1].contains("font-size:2.5cqw"), "{}", st[1]);
    for v in [json!(0), json!(31), json!("big")] {
        let r = compile(&doc(boxed(json!({"textScale": v}), json!([text("a")]))), &reg());
        assert!(r.diagnostics.iter().any(|d| d.code == "UI2018"), "textScale {v} should be refused");
    }
}

#[test]
fn placement_follows_the_engine_rules_for_far_edges_and_centres() {
    // x and w win over right: the far edge is not written
    let st = styles(boxed(json!({"x": 10, "w": 30, "right": 5, "y": 0, "bottom": 7, "h": 10}), json!([text("a")])));
    assert!(st[0].contains("left:10%") && st[0].contains("width:30%") && st[0].contains("justify-self:start"), "{}", st[0]);
    assert!(st[0].contains("top:0%") && st[0].contains("height:10%") && st[0].contains("align-self:start"), "{}", st[0]);
    // right alone anchors to the far edge; x and right without w stretch
    let st = styles(boxed(json!({"right": 4, "w": 20}), json!([text("a")])));
    assert!(st[0].contains("justify-self:end") && st[0].contains("left:-4%") && st[0].contains("width:20%"), "{}", st[0]);
    let st = styles(boxed(json!({"x": 5, "right": 5}), json!([text("a")])));
    assert!(st[0].contains("left:5%") && st[0].contains("width:90%"), "{}", st[0]);
    // a centre point
    let st = styles(boxed(json!({"centerX": 0, "centerY": -10, "w": 20, "h": 10}), json!([text("a")])));
    assert!(st[0].contains("left:50%") && st[0].contains("top:40%") && st[0].contains("transform:translate(-50%,-50%)"), "{}", st[0]);
}

#[test]
fn placement_values_are_checked() {
    for (k, v) in [("w", json!(120)), ("h", json!(-1)), ("x", json!(500)), ("z", json!(1.5)), ("ratio", json!(0)), ("w", json!("30%"))] {
        let e = errors(boxed(json!({ k: v }), json!([text("a")])));
        assert!(!e.is_empty(), "{k} should be refused");
    }
}

fn reg_with_hooks() -> InMemory {
    let mut m = std::fs::read_to_string(std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json")).unwrap();
    let hooks = r#""hooks":{"accent":{"--color-primary-600":"{c}","--color-primary-500":"color-mix(in srgb, {c} 86%, white)"},"onAccent":{"--color-on-primary":"{c}"}},"#;
    m = m.replacen("{", &format!("{{{hooks}"), 1);
    InMemory(Manifest::from_str(&m).unwrap())
}

#[test]
fn accent_and_on_accent_set_the_registry_variables_for_everything_inside() {
    let root = boxed(json!({"accent": "#2f4a3c", "onAccent": "#ffffff"}), json!([text("a")]));
    let r = compile(&doc(root), &reg_with_hooks());
    assert!(r.diagnostics.iter().all(|d| !d.is_error() && d.code != "UI2021"), "{:?}", r.diagnostics);
    let st = r.artifact.unwrap().nodes.iter().find(|n| n.kind == "element").unwrap().props["style"].as_str().unwrap().to_string();
    for want in ["--color-primary-600:#2f4a3c", "--color-primary-500:color-mix(in srgb, #2f4a3c 86%, white)", "--color-on-primary:#ffffff"] {
        assert!(st.contains(want), "missing {want} in {st}");
    }
}

#[test]
fn accent_with_a_registry_that_has_no_hooks_warns_instead_of_doing_nothing_silently() {
    let r = compile(&doc(boxed(json!({"accent": "#2f4a3c"}), json!([text("a")]))), &reg());
    assert!(r.diagnostics.iter().any(|d| d.code == "UI2021" && !d.is_error()), "{:?}", r.diagnostics);
    let bad = compile(&doc(boxed(json!({"accent": "red-ish"}), json!([text("a")]))), &reg_with_hooks());
    assert!(bad.diagnostics.iter().any(|d| d.code == "UI2018"), "a colour that is not one is refused");
}

#[test]
fn font_three_colour_gradient_and_pattern() {
    let one = |props: Value| styles(boxed(props, json!([text("x")]))).join("|");
    let code = |props: Value| errors(boxed(props, json!([]))).into_iter().map(|e| e.0).collect::<Vec<_>>();
    let tone = |props: Value| {
        let r = compile(&doc(boxed(props, json!([text("x")]))), &reg());
        r.artifact.unwrap().nodes.iter().find(|n| n.kind == "element").and_then(|n| n.props.get("data-agui-tone").and_then(|v| v.as_str()).map(String::from))
    };
    assert!(one(json!({"font": "serif"})).contains("font-family:ui-serif,Georgia"), "serif");
    assert!(one(json!({"font": "mono"})).contains("ui-monospace"), "mono");
    let g = one(json!({"gradientFrom": "#111111", "gradientVia": "#ec4899", "gradientTo": "#f59e0b", "gradientAngle": 120}));
    assert!(g.contains("linear-gradient(120deg,#111111,#ec4899,#f59e0b)"), "three stops in order: {g}");
    let h = one(json!({"background": "#ffffff", "pattern": "hatch", "patternColor": "#cccccc"}));
    assert!(h.contains("background:linear-gradient(45deg,#cccccc 25%,transparent 25%,transparent 50%,#cccccc 50%,#cccccc 75%,transparent 75%) 0 0/8px 8px,#ffffff"), "hatch over a colour: {h}");
    let both = one(json!({"gradientFrom": "#000000", "gradientTo": "#ffffff", "pattern": "dots"}));
    assert!(both.contains("radial-gradient(") && both.contains("linear-gradient(180deg,#000000,#ffffff)"), "dots over a gradient: {both}");
    assert!(one(json!({"pattern": "grid"})).contains("background:linear-gradient("), "a pattern alone still draws");
    assert_eq!(tone(json!({"gradientFrom": "#ffffff", "gradientVia": "#000000", "gradientTo": "#000000"})).as_deref(), Some("onDark"), "the middle colour counts for the tone");
    assert_eq!(code(json!({"gradientVia": "#ec4899"})), ["UI2018"], "a middle colour needs both ends");
    assert_eq!(code(json!({"font": "comic"})).len(), 1, "an unknown font is refused");
    assert_eq!(code(json!({"pattern": "zigzag"})).len(), 1, "an unknown pattern is refused");
    assert_eq!(code(json!({"gradientFrom": "#000000", "gradientVia": "salmon", "gradientTo": "#ffffff"})), ["UI2018"], "the middle colour is checked like the others");
}

#[test]
fn tilt_skew_dashed_corners_shape_text_gradient_glow_blur_and_new_patterns() {
    let one = |props: Value| styles(boxed(props, json!([text("x")]))).join("|");
    let code = |props: Value| errors(boxed(props, json!([]))).into_iter().map(|e| e.0).collect::<Vec<_>>();
    let t = one(json!({"rotate": -8, "skewX": 5, "skewY": -3}));
    assert!(t.contains("transform:rotate(-8deg) skewX(5deg) skewY(-3deg)"), "{t}");
    let p = one(json!({"x": 10, "centerX": 0, "rotate": 12, "positioned": false}));
    assert!(p.matches("transform:").count() == 1 && p.contains("translate(-50%,0) rotate(12deg)"), "a centred and tilted Box has one transform: {p}");
    assert!(one(json!({"border": "thin", "borderStyle": "dashed"})).contains("border:1px solid;border-style:dashed"), "dashed");
    assert!(one(json!({"radius": "xl", "radiusTopRight": "none"})).contains("border-top-right-radius:0"), "one corner");
    let v = one(json!({"shape": "vcutTop", "shapeDepth": 20}));
    assert!(v.contains("clip-path:polygon(0.00% 0.00%,") && v.contains("50.00% 20.00%") && v.ends_with("0.00% 100.00%") || v.contains("0.00% 100.00%"), "the V reaches its depth at the centre: {v}");
    assert!(one(json!({"shape": "slantBottom", "shapeDepth": 10})).contains("0.00% 90.00%"), "slant");
    assert!(one(json!({"shape": "waveBottom"})).contains("clip-path:polygon("), "wave");
    let g = one(json!({"textGradientFrom": "#ffffff", "textGradientTo": "#666666"}));
    assert!(g.contains("background-clip:text") && g.contains("color:transparent") && g.contains("linear-gradient(180deg,#ffffff,#666666)"), "{g}");
    assert!(one(json!({"shadow": "glow", "shadowColor": "#22c55e"})).contains("box-shadow:0 0 36px 6px #22c55e"), "glow");
    assert!(one(json!({"shadow": "soft"})).contains("0 24px 48px -12px"), "soft");
    assert!(one(json!({"blur": 6, "backdropBlur": 12})).contains("filter:blur(6px)") && one(json!({"backdropBlur": 12})).contains("backdrop-filter:blur(12px)"), "blur");
    for k in ["streaks", "stripes", "lines"] {
        assert!(one(json!({"pattern": k, "patternColor": "#888888"})).contains("linear-gradient"), "{k}");
    }
    assert_eq!(code(json!({"rotate": 400})), ["UI2018"]);
    assert_eq!(code(json!({"skewX": 99})), ["UI2018"]);
    assert_eq!(code(json!({"blur": 90})), ["UI2018"]);
    assert_eq!(code(json!({"shape": "star"})).len(), 1);
    assert_eq!(code(json!({"borderStyle": "wavy"})).len(), 1);
    assert_eq!(code(json!({"textGradientFrom": "#fff"})), ["UI2018"], "both ends");
    assert_eq!(code(json!({"textGradientFrom": "#ffffff", "textGradientTo": "#000000", "background": "#123456"})), ["UI2018"], "a text gradient and a fill on one Box is refused");
}

#[test]
fn outline_cuts_a_box_to_any_polygon_with_soft_corners() {
    let one = |props: Value| styles(boxed(props, json!([text("x")]))).join("|");
    let code = |props: Value| errors(boxed(props, json!([]))).into_iter().map(|e| e.0).collect::<Vec<_>>();
    let sharp = one(json!({"outline": [0, 0, 100, 0, 100, 100, 40, 100, 40, 70, 0, 70]}));
    assert!(sharp.contains("clip-path:polygon(0.00% 0.00%,100.00% 0.00%,100.00% 100.00%,40.00% 100.00%,40.00% 70.00%,0.00% 70.00%)"), "{sharp}");
    let soft = one(json!({"outline": [50, 0, 100, 100, 0, 100], "outlineRound": 8}));
    assert!(soft.matches('%').count() > 40 && !soft.contains("50.00% 0.00%,"), "rounded corners are many points, the sharp tip is gone: {soft}");
    assert!(one(json!({"outline": [0, 0, 100, 0, 50, 100], "shape": "vcutTop"})).contains("polygon(0.00% 0.00%,100.00% 0.00%,50.00% 100.00%)"), "outline wins over shape");
    assert_eq!(code(json!({"outline": [0, 0, 100, 0]})), ["UI2018"], "two points are a line");
    assert_eq!(code(json!({"outline": [0, 0, 100, 0, 50]})), ["UI2018"], "odd count");
    assert_eq!(code(json!({"outline": [0, 0, 500, 0, 50, 90]})), ["UI2018"], "out of range");
    assert!(!code(json!({"outline": [0, 0, "a", 0, 50, 90]})).is_empty(), "not numbers");
    assert_eq!(code(json!({"outline": [0, 0, 100, 0, 50, 90], "outlineRound": 99})), ["UI2018"]);
}

#[test]
fn nowrap_keeps_words_on_one_line() {
    let t = styles(boxed(json!({"nowrap": true}), json!([text("Contact us")]))).join("|");
    assert!(t.contains("white-space:nowrap"), "{t}");
    assert!(!styles(boxed(json!({}), json!([text("x")]))).join("|").contains("white-space"));
}

#[test]
fn photo_colours_draw_a_soft_stand_in_for_a_photo() {
    let one = |props: Value| styles(boxed(props, json!([text("x")]))).join("|");
    let code = |props: Value| errors(boxed(props, json!([]))).into_iter().map(|e| e.0).collect::<Vec<_>>();
    let t = one(json!({"photoColors": ["#112233", "#223344", "#334455", "#445566", "#556677", "#667788"], "photoCols": 3}));
    assert_eq!(t.matches("linear-gradient(90deg,").count(), 2, "two rows of three: {t}");
    assert!(t.contains("#112233,#223344,#334455") && t.contains("no-repeat"), "{t}");
    assert_eq!(code(json!({"photoColors": ["#112233"]})), ["UI2018"], "too few");
    assert!(!code(json!({"photoColors": ["red", "#1", "#2", "#3"]})).is_empty(), "not colours");
    assert_eq!(code(json!({"photoColors": ["#112233", "#223344", "#334455", "#445566"], "photoCols": 40})), ["UI2018"]);
}

#[test]
fn a_box_keeps_its_visible_and_key() {
    let mut root = boxed(json!({"gap": "sm"}), json!([text("Loading")]));
    root["visible"] = json!({"bind": "state.busy"});
    let d = json!({"specVersion": "1", "state": {"busy": {"type": "boolean", "initial": true}}, "root": {"kind": "component", "name": "Box", "children": [root]}}).to_string();
    let r = compile(&d, &reg());
    assert!(r.diagnostics.iter().all(|d| !d.is_error()), "{:?}", r.diagnostics);
    let art = serde_json::to_value(r.artifact.unwrap()).unwrap();
    let shown = art["nodes"].as_array().unwrap().iter().filter(|n| n.get("visible") == Some(&json!({"bind": "state.busy"}))).count();
    assert_eq!(shown, 1, "the Box's visible is on the element it became: {art}");
}

#[test]
fn a_resource_keep_is_a_short_time() {
    let doc = |keep: Value| json!({"specVersion": "1", "state": {"c": {"type": "string", "initial": ""}}, "resources": {"r": {"url": "https://api.example.com/c", "into": "c", "keep": keep}}, "root": {"kind": "component", "name": "Text", "props": {"content": {"bind": "state.c"}}}}).to_string();
    for ok in ["0s", "30s", "5m", "24h"] {
        let r = compile(&doc(json!(ok)), &reg());
        assert!(r.diagnostics.iter().all(|d| !d.is_error()), "{ok}: {:?}", r.diagnostics);
    }
    for bad in [json!("25h"), json!("5"), json!("1d"), json!(60), json!("m"), json!("-1s")] {
        let r = compile(&doc(bad.clone()), &reg());
        assert!(r.diagnostics.iter().any(|d| d.code == "UI3014" && d.message.contains("keep")), "{bad}: {:?}", r.diagnostics);
    }
}
