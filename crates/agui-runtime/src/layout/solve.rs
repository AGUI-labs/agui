use super::*;

/// What the host can tell about content-driven sizes (text, buttons): the size a node wants given the width it is offered.
pub trait Measure {
    fn measure(&self, id: &str, available_width: f64) -> Option<Size>;
}

/// No measurements: every `intrinsic` size is reported as unresolved.
pub struct NoMeasure;
impl Measure for NoMeasure {
    fn measure(&self, _id: &str, _w: f64) -> Option<Size> {
        None
    }
}

const LIMIT: f64 = 1.0e7;

struct Cx<'a> {
    out: Vec<ResolvedNode>,
    diags: Vec<Diagnostic>,
    measure: &'a dyn Measure,
}

impl Cx<'_> {
    fn diag(&mut self, code: &'static str, severity: Severity, node: &str, message: impl Into<String>) {
        self.diags.push(Diagnostic { code, severity, node: node.to_string(), message: message.into() });
    }
}

/// Resolve every node's rectangle for one viewport. The root is laid out like any node, with the viewport as its parent.
pub fn solve(root: &LayoutNode, viewport: Size, measure: &dyn Measure) -> LayoutResult {
    let mut cx = Cx { out: vec![], diags: vec![], measure };
    if !(viewport.width.is_finite() && viewport.height.is_finite()) || viewport.width < 0.0 || viewport.height < 0.0 || viewport.width > LIMIT || viewport.height > LIMIT {
        cx.diag("LAY0001", Severity::Error, &root.id, "the viewport must be finite, not negative and below 10 million");
        return LayoutResult { viewport, nodes: vec![], diagnostics: cx.diags };
    }
    node(&mut cx, root, Rect { x: 0.0, y: 0.0, width: viewport.width, height: viewport.height }, 0.0, 0.0, 0);
    LayoutResult { viewport, nodes: cx.out, diagnostics: cx.diags }
}

fn node(cx: &mut Cx, n: &LayoutNode, parent: Rect, gx: f64, gy: f64, depth: usize) {
    if depth > 256 {
        cx.diag("LAY0002", Severity::Error, &n.id, "the tree is deeper than 256 levels");
        return;
    }
    let s = &n.layout;
    for (name, v) in [("minWidth", s.min_width), ("maxWidth", s.max_width), ("minHeight", s.min_height), ("maxHeight", s.max_height), ("aspectRatio", s.aspect_ratio)] {
        if let Some(v) = v {
            if !v.is_finite() || v < 0.0 || (name == "aspectRatio" && v == 0.0) {
                cx.diag("LAY0103", Severity::Error, &n.id, format!("{name} must be a positive finite number, got {v}"));
            }
        }
    }
    if let (Some(a), Some(b)) = (s.min_width, s.max_width) {
        if a > b {
            cx.diag("LAY0201", Severity::Error, &n.id, format!("minWidth {a} is larger than maxWidth {b}"));
        }
    }
    if let (Some(a), Some(b)) = (s.min_height, s.max_height) {
        if a > b {
            cx.diag("LAY0202", Severity::Error, &n.id, format!("minHeight {a} is larger than maxHeight {b}"));
        }
    }
    // an axis at a time; a missing dimension may come from the aspect ratio or from a measurement
    let mut w = dim(cx, &n.id, "width", s.width, parent.width);
    let mut h = dim(cx, &n.id, "height", s.height, parent.height);
    let (l, r) = (edge(cx, &n.id, "left", s.left, parent.width), edge(cx, &n.id, "right", s.right, parent.width));
    let (t, b) = (edge(cx, &n.id, "top", s.top, parent.height), edge(cx, &n.id, "bottom", s.bottom, parent.height));
    let (cxo, cyo) = (edge(cx, &n.id, "centerX", s.center_x, parent.width), edge(cx, &n.id, "centerY", s.center_y, parent.height));
    // width and height that follow from both edges
    if w.is_none() && !w_intrinsic(s.width) {
        if let (Some(l), Some(r)) = (l, r) {
            w = Some(parent.width - l - r);
        }
    }
    if h.is_none() && !h_intrinsic(s.height) {
        if let (Some(t), Some(b)) = (t, b) {
            h = Some(parent.height - t - b);
        }
    }
    // intrinsic size, asked from the host with the width on offer
    if w_intrinsic(s.width) || h_intrinsic(s.height) {
        let offer = w.unwrap_or(parent.width);
        match cx.measure.measure(&n.id, offer) {
            Some(m) => {
                if w_intrinsic(s.width) {
                    w = Some(m.width);
                }
                if h_intrinsic(s.height) {
                    h = Some(m.height);
                }
            }
            None => cx.diag("LAY0301", Severity::Error, &n.id, "a size is 'intrinsic' but the host gave no measurement for this node"),
        }
    }
    // aspect ratio fills the missing side; two fixed sides that disagree are reported and kept as written
    if let Some(ar) = s.aspect_ratio.filter(|a| a.is_finite() && *a > 0.0) {
        match (w, h) {
            (Some(wv), None) => h = Some(wv / ar),
            (None, Some(hv)) => w = Some(hv * ar),
            (Some(wv), Some(hv)) if hv > 0.0 && ((wv / hv) - ar).abs() > 1e-6 * ar.max(1.0) && s.width.is_some() && s.height.is_some() => {
                cx.diag("LAY0203", Severity::Warning, &n.id, format!("width {wv} and height {hv} do not give aspectRatio {ar}; both sizes are kept as written"));
            }
            _ => {}
        }
    }
    let mut width = w.unwrap_or(0.0);
    let mut height = h.unwrap_or(0.0);
    if w.is_none() && !w_intrinsic(s.width) {
        cx.diag("LAY0302", Severity::Warning, &n.id, "no width could be resolved (give width, left and right, an aspectRatio with a height, or an intrinsic size); using 0");
    }
    if h.is_none() && !h_intrinsic(s.height) {
        cx.diag("LAY0303", Severity::Warning, &n.id, "no height could be resolved (give height, top and bottom, or an aspectRatio with a width); using 0");
    }
    // min and max clamp, when they are consistent with each other
    width = clamp(width, s.min_width, s.max_width);
    height = clamp(height, s.min_height, s.max_height);
    if width < 0.0 || height < 0.0 {
        cx.diag("LAY0104", Severity::Error, &n.id, format!("the size came out negative ({width} x {height}): left and right together are wider than the parent, or a size was negative"));
        width = width.max(0.0);
        height = height.max(0.0);
    }
    if !(width.is_finite() && height.is_finite()) || width > LIMIT || height > LIMIT {
        cx.diag("LAY0105", Severity::Error, &n.id, "the size is not finite or is above 10 million");
        width = 0.0;
        height = 0.0;
    }
    let x = place(cx, &n.id, "x", l, r, cxo, width, parent.width, s.width.is_some());
    let y = place(cx, &n.id, "y", t, b, cyo, height, parent.height, s.height.is_some());
    let local = Rect { x, y, width, height };
    let global = Rect { x: gx + x, y: gy + y, width, height };
    cx.out.push(ResolvedNode { id: n.id.clone(), local, global, z_index: s.z_index });
    for c in &n.children {
        node(cx, c, Rect { x: 0.0, y: 0.0, width, height }, global.x, global.y, depth + 1);
    }
}

fn w_intrinsic(l: Option<Length>) -> bool {
    matches!(l, Some(Length::Intrinsic))
}
fn h_intrinsic(l: Option<Length>) -> bool {
    matches!(l, Some(Length::Intrinsic))
}

fn clamp(v: f64, min: Option<f64>, max: Option<f64>) -> f64 {
    let (lo, hi) = (min.filter(|m| m.is_finite()), max.filter(|m| m.is_finite()));
    match (lo, hi) {
        (Some(a), Some(b)) if a > b => v, // inconsistent: reported, not applied
        _ => {
            let mut v = v;
            if let Some(a) = lo {
                v = v.max(a);
            }
            if let Some(b) = hi {
                v = v.min(b);
            }
            v
        }
    }
}

fn value(l: Length, parent: f64) -> Option<f64> {
    match l {
        Length::Fraction(f) => Some(f * parent),
        Length::Percent(p) => Some(p / 100.0 * parent),
        Length::Logical(v) => Some(v),
        Length::Intrinsic => None,
    }
}

fn dim(cx: &mut Cx, id: &str, name: &str, l: Option<Length>, parent: f64) -> Option<f64> {
    let l = l?;
    let v = value(l, parent)?;
    if !v.is_finite() {
        cx.diag("LAY0100", Severity::Error, id, format!("{name} is not a finite number"));
        return None;
    }
    if v < 0.0 {
        cx.diag("LAY0104", Severity::Error, id, format!("{name} is negative ({v})"));
        return Some(0.0);
    }
    Some(v)
}

fn edge(cx: &mut Cx, id: &str, name: &str, l: Option<Length>, parent: f64) -> Option<f64> {
    let l = l?;
    let v = value(l, parent)?;
    if !v.is_finite() || v.abs() > LIMIT {
        cx.diag("LAY0100", Severity::Error, id, format!("{name} is not a finite number or is above 10 million"));
        return None;
    }
    Some(v)
}

/// Position on one axis, by the precedence in the crate docs.
#[allow(clippy::too_many_arguments)]
fn place(cx: &mut Cx, id: &str, axis: &str, near: Option<f64>, far: Option<f64>, centre: Option<f64>, size: f64, parent: f64, has_size: bool) -> f64 {
    let (n, f) = if axis == "x" { ("left", "right") } else { ("top", "bottom") };
    if let (Some(a), Some(_), true) = (near, far, has_size) {
        cx.diag("LAY0101", Severity::Warning, id, format!("{n}, {f} and a size are all set on the {axis} axis: {n} and the size win, {f} is ignored"));
        return a;
    }
    if let Some(c) = centre {
        if near.is_some() || far.is_some() {
            cx.diag("LAY0102", Severity::Warning, id, format!("a centre offset and an edge are both set on the {axis} axis: the centre wins"));
        }
        return (parent - size) / 2.0 + c;
    }
    match (near, far) {
        (Some(a), _) => a,
        (None, Some(b)) => parent - b - size,
        (None, None) => 0.0,
    }
}
