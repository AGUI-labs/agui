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
use serde_json::Value;

mod solve;
pub use solve::{solve, Measure, NoMeasure};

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
                    if x.as_str() != Some("coordinate") {
                        return Err("'mode' must be \"coordinate\" (other modes are not part of the engine yet)".into());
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
        let r = solve(&root, Size { width, height }, &MapMeasure(map));
        let rect = |r: Rect| serde_json::json!({"x": r.x, "y": r.y, "width": r.width, "height": r.height});
        Ok(serde_json::json!({
            "nodes": r.nodes.iter().map(|n| serde_json::json!({"id": n.id, "local": rect(n.local), "global": rect(n.global), "z": n.z_index})).collect::<Vec<_>>(),
            "diagnostics": r.diagnostics.iter().map(|d| serde_json::json!({
                "code": d.code, "severity": if d.severity == Severity::Error { "error" } else { "warning" }, "node": d.node, "message": d.message})).collect::<Vec<_>>(),
        }))
    };
    match go() {
        Ok(v) => v.to_string(),
        Err(e) => serde_json::json!({"error": e}).to_string(),
    }
}
