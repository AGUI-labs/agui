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

/// Where a flow parent (`stack`, `grid`) puts a child: the child's own sizes still win, the rest comes from here.
#[derive(Clone, Copy, Default)]
pub(crate) struct Slot {
    /// Position on an axis when the parent fixed it; otherwise the cross-axis rule below applies.
    x: Option<f64>,
    y: Option<f64>,
    /// Size to use when the child set none.
    w: Option<f64>,
    h: Option<f64>,
    /// Cross axis of a stack: (the axis is x, start, extent, alignment).
    cross: Option<(bool, f64, f64, Align)>,
}

pub(crate) struct Cx<'a> {
    pub(crate) out: Vec<ResolvedNode>,
    pub(crate) diags: Vec<Diagnostic>,
    pub(crate) measure: &'a dyn Measure,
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
    node(&mut cx, root, Rect { x: 0.0, y: 0.0, width: viewport.width, height: viewport.height }, 0.0, 0.0, 0, None, None);
    paint_order(root, &mut cx.out);
    LayoutResult { viewport, nodes: cx.out, diagnostics: cx.diags }
}

fn count(n: &LayoutNode) -> usize {
    1 + n.children.iter().map(count).sum::<usize>()
}

/// Give every node its place in the paint order: a parent before its children, siblings by `zIndex` then tree order.
/// `nodes` is in tree order. (If the tree was cut short by the depth limit, the order stays the tree order.)
pub(crate) fn paint_order(root: &LayoutNode, nodes: &mut [ResolvedNode]) {
    fn walk(n: &LayoutNode, at: usize, nodes: &mut [ResolvedNode], next: &mut usize) {
        nodes[at].paint = *next;
        *next += 1;
        let mut kids = Vec::with_capacity(n.children.len());
        let mut i = at + 1;
        for c in &n.children {
            kids.push((i, c));
            i += count(c);
        }
        kids.sort_by_key(|(_, c)| c.layout.z_index);
        for (i, c) in kids {
            walk(c, i, nodes, next);
        }
    }
    if nodes.len() == count(root) {
        walk(root, 0, nodes, &mut 0);
    } else {
        for (i, n) in nodes.iter_mut().enumerate() {
            n.paint = i;
        }
    }
}

pub(crate) fn overlap(a: Rect, b: Rect) -> Option<Rect> {
    let (x0, y0) = (a.x.max(b.x), a.y.max(b.y));
    let (x1, y1) = ((a.x + a.width).min(b.x + b.width), (a.y + a.height).min(b.y + b.height));
    (x1 > x0 && y1 > y0).then_some(Rect { x: x0, y: y0, width: x1 - x0, height: y1 - y0 })
}

/// The front-most visible node under a point (global space): inside its rectangle and inside what its ancestors clip it to.
pub fn hit_test(r: &LayoutResult, x: f64, y: f64) -> Option<&str> {
    let inside = |q: Rect| x >= q.x && x < q.x + q.width && y >= q.y && y < q.y + q.height;
    r.nodes.iter().filter(|n| n.visible && inside(n.global) && n.clip.map_or(true, inside)).max_by_key(|n| n.paint).map(|n| n.id.as_str())
}

/// Lay out one node (and below it). `parent` is the parent's rectangle in its own space (so x and y start at 0), `gx`, `gy` the parent's
/// global origin, `slot` the flow parent's say (None for a coordinate parent), `clip` what the ancestors clip to. Returns the node's local rectangle.
#[allow(clippy::too_many_arguments)]
pub(crate) fn node(cx: &mut Cx, n: &LayoutNode, parent: Rect, gx: f64, gy: f64, depth: usize, slot: Option<Slot>, clip: Option<Rect>) -> Rect {
    if depth > 256 {
        cx.diag("LAY0002", Severity::Error, &n.id, "the tree is deeper than 256 levels");
        return Rect::default();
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
    if slot.is_some() {
        if [s.left, s.right, s.top, s.bottom, s.center_x, s.center_y].iter().any(|e| e.is_some()) {
            cx.diag("LAY0501", Severity::Warning, &n.id, "left, right, top, bottom and centre offsets do nothing inside a stack or grid: the parent places its children (set width and height to size it)");
        }
        if w.is_none() && !w_intrinsic(s.width) {
            w = slot.and_then(|sl| sl.w);
        }
        if h.is_none() && !h_intrinsic(s.height) {
            h = slot.and_then(|sl| sl.h);
        }
    }
    let flow = slot.is_some();
    let (l, r) = if flow { (None, None) } else { (edge(cx, &n.id, "left", s.left, parent.width), edge(cx, &n.id, "right", s.right, parent.width)) };
    let (t, b) = if flow { (None, None) } else { (edge(cx, &n.id, "top", s.top, parent.height), edge(cx, &n.id, "bottom", s.bottom, parent.height)) };
    let (cxo, cyo) = if flow { (None, None) } else { (edge(cx, &n.id, "centerX", s.center_x, parent.width), edge(cx, &n.id, "centerY", s.center_y, parent.height)) };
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
    let (mut x, mut y) = (place(cx, &n.id, "x", l, r, cxo, width, parent.width, s.width.is_some()), place(cx, &n.id, "y", t, b, cyo, height, parent.height, s.height.is_some()));
    if let Some(sl) = slot {
        if let Some(v) = sl.x {
            x = v;
        }
        if let Some(v) = sl.y {
            y = v;
        }
        if let Some((on_x, start, extent, align)) = sl.cross {
            let size = if on_x { width } else { height };
            let at = start + match align {
                Align::Start | Align::Stretch => 0.0,
                Align::Center => (extent - size) / 2.0,
                Align::End => extent - size,
            };
            if on_x {
                x = at;
            } else {
                y = at;
            }
        }
    }
    let local = Rect { x, y, width, height };
    let global = Rect { x: gx + x, y: gy + y, width, height };
    let visible = clip.map_or(true, |c| overlap(global, c).is_some() || (width == 0.0 && height == 0.0));
    if !visible {
        cx.diag("LAY0401", Severity::Warning, &n.id, "this node lies entirely outside the area its parent clips to (overflow hidden), so it is never shown or hit");
    }
    cx.out.push(ResolvedNode { id: n.id.clone(), local, global, z_index: s.z_index, clip, visible, paint: 0 });
    // what the children are clipped to: this node's own rectangle too, when it hides its overflow
    let inner = if s.clip_children { Some(clip.map_or(Some(global), |c| overlap(c, global)).unwrap_or(Rect { x: global.x, y: global.y, width: 0.0, height: 0.0 })) } else { clip };
    let me = Rect { x: 0.0, y: 0.0, width, height };
    match s.mode {
        Mode::Coordinate => {
            for c in &n.children {
                node(cx, c, me, global.x, global.y, depth + 1, None, inner);
            }
        }
        Mode::Stack => stack(cx, n, me, global, depth, inner),
        Mode::Grid => grid(cx, n, me, global, depth, inner),
    }
    local
}

/// Children one after another along one axis.
fn stack(cx: &mut Cx, n: &LayoutNode, me: Rect, global: Rect, depth: usize, clip: Option<Rect>) {
    let s = &n.layout;
    let (pad, gap) = (s.padding, s.gap);
    let (cross_start, cross_extent) = if s.row { (pad, (me.height - 2.0 * pad).max(0.0)) } else { (pad, (me.width - 2.0 * pad).max(0.0)) };
    let mut cursor = pad;
    for c in &n.children {
        let stretch = s.align == Align::Stretch;
        let mut slot = Slot { cross: Some((!s.row, cross_start, cross_extent, s.align)), ..Slot::default() };
        if s.row {
            slot.x = Some(cursor);
            if stretch {
                slot.h = Some(cross_extent);
            }
        } else {
            slot.y = Some(cursor);
            if stretch {
                slot.w = Some(cross_extent);
            }
        }
        let r = node(cx, c, me, global.x, global.y, depth + 1, Some(slot), clip);
        cursor += (if s.row { r.width } else { r.height }) + gap;
    }
}

/// Children in order, row by row, in equal columns. A row is as tall as its tallest child.
fn grid(cx: &mut Cx, n: &LayoutNode, me: Rect, global: Rect, depth: usize, clip: Option<Rect>) {
    let s = &n.layout;
    let cols = s.columns.max(1) as usize;
    let cell = ((me.width - 2.0 * s.padding - s.gap * (cols as f64 - 1.0)) / cols as f64).max(0.0);
    let mut top = s.padding;
    for row in n.children.chunks(cols) {
        let mut tallest: f64 = 0.0;
        for (i, c) in row.iter().enumerate() {
            let slot = Slot { x: Some(s.padding + i as f64 * (cell + s.gap)), y: Some(top), w: Some(cell), ..Slot::default() };
            let r = node(cx, c, me, global.x, global.y, depth + 1, Some(slot), clip);
            tallest = tallest.max(r.height);
        }
        top += tallest + s.gap;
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
