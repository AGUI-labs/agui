//! The layout engine (a module of the runtime, so the wasm build carries it): from a tree of layout declarations and a viewport to resolved rectangles.
//!
//! Pure data in, pure data out: no DOM, no clock, no network. The same input gives the same rectangles. Every node has a rectangle in
//! its parent's local space (the default) and one in global space. Anything that cannot be resolved is reported as a diagnostic, never
//! silently invented.
//!
//! Authoring form of one node's `layout` (all fields optional):
//! `left right top bottom` (offset from that edge of the parent), `centerX centerY` (offset from the centre), `width height`,
//! `minWidth maxWidth minHeight maxHeight` (logical), `aspectRatio` (width / height), `zIndex`.
//! A length is a number (a FRACTION of the parent, 0.5 = half; a plain 100 is 100 times the parent, use `logical` for pixels) or `{"unit": "fraction" | "percent" | "logical" | "intrinsic", "value": n}`.
//! The sugar of the architecture note is also read: `position {x, y}` plus `anchors [...]` (top left right bottom centerX centerY).
//!
//! Precedence, per axis (x shown; y is the same with top, bottom, height):
//!  1. `left` and `width`: both authoritative; a `right` as well is ignored and reported (LAY0101).
//!  2. `left` and `right`, no width: width = parent − left − right.
//!  3. `right` and `width`: x = parent − right − width.
//!  4. `centerX` and `width`: x = (parent − width) / 2 + centerX.
//!  5. only `left` (or only `right`, or nothing): the size is its own (width, or intrinsic, or the aspect ratio), the position stays put.
//!
//! Then min and max clamp the size, and the position follows from the same rule with the clamped size.
//!
//! Also on a node's `layout`:
//!  - `overflow: "hidden"` clips its children to its rectangle. Every node then has `clip` (the global rectangle its ancestors clip it to), `visible`
//!    (false when nothing of it is left; reported as LAY0401) and `paint` (its place in the paint order: a parent before its children, siblings by
//!    `zIndex` then tree order). `hit_test` gives the front-most visible node at a point.
//!  - `mode: "stack"` (`direction: "row" | "column"`, `gap`, `padding` in logical pixels, `align: start | center | end | stretch`) puts the children
//!    one after another; `mode: "grid"` (`columns`, `gap`, `padding`) fills equal columns row by row. A child's own width and height still win
//!    (also `intrinsic`); its offsets (`left`, `top`...) do nothing there and are reported (LAY0501). Coordinate mode stays the default.
//!  - `LayoutSession` keeps a solved tree: `set_layout`, `set_measure`, `set_viewport` mark nodes dirty, one `flush` solves the dirty subtrees
//!    (a node inside a stack or grid solves the whole flow) and returns what changed and a new `revision`. The result equals a full solve.
use serde_json::Value;

mod session;
mod solve;
pub use session::{Flush, LayoutSession};
pub use solve::{hit_test, solve, Measure, NoMeasure};

#[derive(Debug, Clone, Copy, PartialEq, Default)]
pub struct Rect {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Size {
    pub width: f64,
    pub height: f64,
}

/// One length as written.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Length {
    /// 0.0 to 1.0 of the parent's size on that axis (more or less is allowed for overshoot, within limits).
    Fraction(f64),
    Percent(f64),
    /// Platform-independent logical pixels.
    Logical(f64),
    /// Measured from the content by the host (text, buttons).
    Intrinsic,
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct LayoutSpec {
    pub left: Option<Length>,
    pub right: Option<Length>,
    pub top: Option<Length>,
    pub bottom: Option<Length>,
    pub center_x: Option<Length>,
    pub center_y: Option<Length>,
    pub width: Option<Length>,
    pub height: Option<Length>,
    pub min_width: Option<f64>,
    pub max_width: Option<f64>,
    pub min_height: Option<f64>,
    pub max_height: Option<f64>,
    pub aspect_ratio: Option<f64>,
    pub z_index: i32,
    /// `hidden` clips the children (and what they hold) to this node's rectangle; `visible` (default) lets them spill out.
    pub clip_children: bool,
    /// How this node arranges its children: by coordinates (default), or in a flow (`stack`, `grid`). See `Mode`.
    pub mode: Mode,
    /// For `stack`: lay the children out in a row (default is a column).
    pub row: bool,
    /// For `grid`: the number of equal columns.
    pub columns: u32,
    /// For `stack` and `grid`: space between children, and inside the edges, in logical pixels.
    pub gap: f64,
    pub padding: f64,
    /// For `stack`: where children sit on the cross axis.
    pub align: Align,
}

/// How a node places its children.
#[derive(Debug, Clone, Copy, PartialEq, Default)]
pub enum Mode {
    /// Each child says where it is (left, top, width...). The default and the core of the engine.
    #[default]
    Coordinate,
    /// Children one after another along one axis, with a gap; the cross axis follows `align`.
    Stack,
    /// Children in order, row by row, in `columns` equal columns.
    Grid,
}

#[derive(Debug, Clone, Copy, PartialEq, Default)]
pub enum Align {
    #[default]
    Start,
    Center,
    End,
    /// The child takes the whole cross axis (unless it has a size of its own).
    Stretch,
}

#[derive(Debug, Clone, PartialEq)]
pub struct LayoutNode {
    pub id: String,
    pub layout: LayoutSpec,
    pub children: Vec<LayoutNode>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct ResolvedNode {
    pub id: String,
    pub local: Rect,
    pub global: Rect,
    pub z_index: i32,
    /// The global rectangle its ancestors clip it to (`overflow: hidden`), if any. The part of the node outside it is not drawn and not hit.
    pub clip: Option<Rect>,
    /// False when the clip leaves nothing of the node.
    pub visible: bool,
    /// Where it is painted in the stack, 0 first (at the back). Parents before children; among siblings by `zIndex`, then tree order.
    pub paint: usize,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Diagnostic {
    pub code: &'static str,
    pub severity: Severity,
    pub node: String,
    pub message: String,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Severity {
    Error,
    Warning,
}

#[derive(Debug, Clone, PartialEq)]
pub struct LayoutResult {
    pub viewport: Size,
    /// In tree order, parents before children.
    pub nodes: Vec<ResolvedNode>,
    pub diagnostics: Vec<Diagnostic>,
}

impl LayoutResult {
    pub fn node(&self, id: &str) -> Option<&ResolvedNode> {
        self.nodes.iter().find(|n| n.id == id)
    }
    pub fn has_errors(&self) -> bool {
        self.diagnostics.iter().any(|d| d.severity == Severity::Error)
    }
}

// ---------- reading the authoring JSON ----------

fn length(v: &Value) -> Result<Length, String> {
    match v {
        Value::Number(n) => n.as_f64().map(Length::Fraction).ok_or_else(|| "not a number".into()),
        Value::Object(m) => {
            let unit = m.get("unit").and_then(|u| u.as_str()).ok_or("a length object needs a 'unit'")?;
            if unit == "intrinsic" {
                return Ok(Length::Intrinsic);
            }
            let value = m.get("value").and_then(|x| x.as_f64()).ok_or("a length object needs a numeric 'value'")?;
            match unit {
                "fraction" => Ok(Length::Fraction(value)),
                "percent" => Ok(Length::Percent(value)),
                "logical" | "px" | "dp" => Ok(Length::Logical(value)),
                other => Err(format!("unknown unit '{other}' (allowed: fraction, percent, logical, intrinsic)")),
            }
        }
        Value::String(s) if s == "intrinsic" || s == "auto" => Ok(Length::Intrinsic),
        _ => Err("a length is a number or {\"unit\", \"value\"}".into()),
    }
}

impl LayoutSpec {
    /// Read the `layout` object of a node. Unknown fields are an error, so a typo cannot silently do nothing.
    pub fn from_json(v: &Value) -> Result<LayoutSpec, String> {
        let m = v.as_object().ok_or("'layout' must be an object")?;
        let mut s = LayoutSpec::default();
        let mut anchors: Vec<String> = vec![];
        let mut position: Option<(Option<Length>, Option<Length>)> = None;
        for (k, x) in m {
            let l = || length(x).map_err(|e| format!("'{k}': {e}"));
            let n = || x.as_f64().filter(|f| f.is_finite()).ok_or_else(|| format!("'{k}' must be a number"));
            match k.as_str() {
                "mode" => {
                    s.mode = match x.as_str() {
                        Some("coordinate") => Mode::Coordinate,
                        Some("stack") => Mode::Stack,
                        Some("grid") => Mode::Grid,
                        _ => return Err("'mode' must be \"coordinate\", \"stack\" or \"grid\"".into()),
                    }
                }
                "left" => s.left = Some(l()?),
                "right" => s.right = Some(l()?),
                "top" => s.top = Some(l()?),
                "bottom" => s.bottom = Some(l()?),
                "centerX" => s.center_x = Some(l()?),
                "centerY" => s.center_y = Some(l()?),
                "width" => s.width = Some(l()?),
                "height" => s.height = Some(l()?),
                "size" => {
                    let o = x.as_object().ok_or("'size' must be an object with width and height")?;
                    if let Some(w) = o.get("width") {
                        s.width = Some(length(w).map_err(|e| format!("'size.width': {e}"))?);
                    }
                    if let Some(h) = o.get("height") {
                        s.height = Some(length(h).map_err(|e| format!("'size.height': {e}"))?);
                    }
                }
                "position" => {
                    let o = x.as_object().ok_or("'position' must be an object with x and y")?;
                    let px = o.get("x").map(length).transpose().map_err(|e| format!("'position.x': {e}"))?;
                    let py = o.get("y").map(length).transpose().map_err(|e| format!("'position.y': {e}"))?;
                    position = Some((px, py));
                }
                "anchors" => {
                    let a = x.as_array().ok_or("'anchors' must be a list")?;
                    for i in a {
                        let name = i.as_str().ok_or("'anchors' holds names")?;
                        if !["top", "left", "right", "bottom", "centerX", "centerY"].contains(&name) {
                            return Err(format!("unknown anchor '{name}' (allowed: top, left, right, bottom, centerX, centerY)"));
                        }
                        anchors.push(name.to_string());
                    }
                }
                "constraints" => {
                    let o = x.as_object().ok_or("'constraints' must be an object")?;
                    for (ck, cv) in o {
                        let f = cv.as_f64().filter(|f| f.is_finite()).ok_or_else(|| format!("'constraints.{ck}' must be a number"))?;
                        match ck.as_str() {
                            "minWidth" => s.min_width = Some(f),
                            "maxWidth" => s.max_width = Some(f),
                            "minHeight" => s.min_height = Some(f),
                            "maxHeight" => s.max_height = Some(f),
                            "aspectRatio" => s.aspect_ratio = Some(f),
                            other => return Err(format!("unknown constraint '{other}'")),
                        }
                    }
                }
                "minWidth" => s.min_width = Some(n()?),
                "maxWidth" => s.max_width = Some(n()?),
                "minHeight" => s.min_height = Some(n()?),
                "maxHeight" => s.max_height = Some(n()?),
                "aspectRatio" => s.aspect_ratio = Some(n()?),
                "zIndex" => s.z_index = x.as_i64().ok_or("'zIndex' must be an integer")? as i32,
                "overflow" => {
                    s.clip_children = match x.as_str() {
                        Some("visible") => false,
                        Some("hidden") | Some("clip") => true,
                        _ => return Err("'overflow' must be \"visible\" or \"hidden\"".into()),
                    }
                }
                "direction" => {
                    s.row = match x.as_str() {
                        Some("row") => true,
                        Some("column") => false,
                        _ => return Err("'direction' must be \"row\" or \"column\"".into()),
                    }
                }
                "columns" => {
                    let c = x.as_u64().filter(|c| (1..=64).contains(c)).ok_or("'columns' must be a whole number from 1 to 64")?;
                    s.columns = c as u32;
                }
                "gap" => s.gap = n().and_then(|v| if v >= 0.0 { Ok(v) } else { Err("'gap' must not be negative".to_string()) })?,
                "padding" => s.padding = n().and_then(|v| if v >= 0.0 { Ok(v) } else { Err("'padding' must not be negative".to_string()) })?,
                "align" => {
                    s.align = match x.as_str() {
                        Some("start") => Align::Start,
                        Some("center") => Align::Center,
                        Some("end") => Align::End,
                        Some("stretch") => Align::Stretch,
                        _ => return Err("'align' must be start, center, end or stretch".into()),
                    }
                }
                other => return Err(format!("unknown layout field '{other}'")),
            }
        }
        if let Some((px, py)) = position {
            let has = |a: &str| anchors.iter().any(|x| x == a);
            if let Some(px) = px {
                if has("centerX") {
                    s.center_x.get_or_insert(px);
                } else if has("right") && !has("left") {
                    s.right.get_or_insert(px);
                } else {
                    s.left.get_or_insert(px);
                }
            }
            if let Some(py) = py {
                if has("centerY") {
                    s.center_y.get_or_insert(py);
                } else if has("bottom") && !has("top") {
                    s.bottom.get_or_insert(py);
                } else {
                    s.top.get_or_insert(py);
                }
            }
        }
        if s.mode == Mode::Grid && s.columns == 0 {
            return Err("a grid needs 'columns' (1 to 64)".into());
        }
        Ok(s)
    }
}

impl LayoutNode {
    /// `{"id": "...", "layout": {...}, "children": [...]}`
    pub fn from_json(v: &Value) -> Result<LayoutNode, String> {
        let m = v.as_object().ok_or("a node must be an object")?;
        let id = m.get("id").and_then(|i| i.as_str()).ok_or("a node needs a string 'id'")?.to_string();
        let layout = match m.get("layout") {
            Some(l) => LayoutSpec::from_json(l).map_err(|e| format!("node '{id}': {e}"))?,
            None => LayoutSpec::default(),
        };
        let mut children = vec![];
        if let Some(c) = m.get("children") {
            for x in c.as_array().ok_or_else(|| format!("node '{id}': 'children' must be a list"))? {
                children.push(LayoutNode::from_json(x)?);
            }
        }
        Ok(LayoutNode { id, layout, children })
    }
}

/// Measurements the host made, by node id: `{"title": {"width": 120, "height": 18}}`. A node absent from the map has none.
pub struct MapMeasure(pub std::collections::HashMap<String, Size>);

impl Measure for MapMeasure {
    fn measure(&self, id: &str, _available_width: f64) -> Option<Size> {
        self.0.get(id).copied()
    }
}

/// The whole engine as one JSON call, for hosts: a tree (`{"id", "layout", "children"}`), the viewport and the host's measurements in,
/// `{"nodes": [{id, local, global, z}], "diagnostics": [{code, severity, node, message}]}` out. Bad input comes back as
/// `{"error": "..."}`.
pub fn solve_json(tree: &str, width: f64, height: f64, measures: &str) -> String {
    let go = || -> Result<Value, String> {
        let t: Value = serde_json::from_str(tree).map_err(|e| format!("tree is not valid JSON: {e}"))?;
        let root = LayoutNode::from_json(&t)?;
        let map = measures_from_json(measures)?;
        Ok(result_json(&solve(&root, Size { width, height }, &MapMeasure(map))))
    };
    match go() {
        Ok(v) => v.to_string(),
        Err(e) => serde_json::json!({"error": e}).to_string(),
    }
}

/// `{"title": {"width": 120, "height": 18}}` to the map the engine reads.
pub fn measures_from_json(measures: &str) -> Result<std::collections::HashMap<String, Size>, String> {
    let mut map = std::collections::HashMap::new();
    if !measures.trim().is_empty() {
        let m: Value = serde_json::from_str(measures).map_err(|e| format!("measurements are not valid JSON: {e}"))?;
        for (k, v) in m.as_object().ok_or("measurements must be an object")? {
            let (w, h) = (v.get("width").and_then(|x| x.as_f64()), v.get("height").and_then(|x| x.as_f64()));
            if let (Some(width), Some(height)) = (w, h) {
                map.insert(k.clone(), Size { width, height });
            }
        }
    }
    Ok(map)
}

pub fn rect_json(r: Rect) -> Value {
    serde_json::json!({"x": r.x, "y": r.y, "width": r.width, "height": r.height})
}

/// One node as the hosts read it.
pub fn node_json(n: &ResolvedNode) -> Value {
    serde_json::json!({"id": n.id, "local": rect_json(n.local), "global": rect_json(n.global), "z": n.z_index,
        "clip": n.clip.map(rect_json), "visible": n.visible, "paint": n.paint})
}

pub fn result_json(r: &LayoutResult) -> Value {
    serde_json::json!({
        "nodes": r.nodes.iter().map(node_json).collect::<Vec<_>>(),
        "diagnostics": r.diagnostics.iter().map(|d| serde_json::json!({
            "code": d.code, "severity": if d.severity == Severity::Error { "error" } else { "warning" }, "node": d.node, "message": d.message})).collect::<Vec<_>>(),
    })
}

/// The id of the node at a point of the viewport (global space), or `null`: the front-most visible node there, by paint order.
pub fn hit_json(tree: &str, width: f64, height: f64, measures: &str, x: f64, y: f64) -> String {
    let go = || -> Result<Value, String> {
        let t: Value = serde_json::from_str(tree).map_err(|e| format!("tree is not valid JSON: {e}"))?;
        let root = LayoutNode::from_json(&t)?;
        let r = solve(&root, Size { width, height }, &MapMeasure(measures_from_json(measures)?));
        Ok(serde_json::json!({"hit": hit_test(&r, x, y)}))
    };
    match go() {
        Ok(v) => v.to_string(),
        Err(e) => serde_json::json!({"error": e}).to_string(),
    }
}
