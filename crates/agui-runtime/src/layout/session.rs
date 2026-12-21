//! A layout kept between changes: only what changed is solved again.
//!
//! A change (`set_layout`, `set_measure`, `set_viewport`) marks a node dirty and does nothing else; `flush` then solves the dirty
//! subtrees once, however many changes were made (the batch), and says which nodes moved. `revision` goes up by one for a flush that
//! changed anything, so a host can tell whether to redraw. The result is the same as solving the whole tree again: that is tested.
use super::solve::{node, overlap, paint_order, Cx};
use super::*;
use std::collections::{HashMap, HashSet};

/// What one `flush` did.
#[derive(Debug, Clone, PartialEq)]
pub struct Flush {
    /// The revision after the flush (unchanged when nothing changed).
    pub revision: u64,
    /// Ids of nodes whose rectangle, clip, visibility or paint order changed, in tree order.
    pub changed: Vec<String>,
    /// How many nodes were solved again (the size of the dirty subtrees).
    pub solved: usize,
}

#[derive(Debug)]
pub struct LayoutSession {
    tree: LayoutNode,
    viewport: Size,
    measures: HashMap<String, Size>,
    result: LayoutResult,
    revision: u64,
    dirty: HashSet<String>,
    /// For each node in tree order: its parent's index, and how many nodes are in its subtree (itself included).
    parent: Vec<Option<usize>>,
    span: Vec<usize>,
    index: HashMap<String, usize>,
}

fn find<'a>(n: &'a LayoutNode, id: &str) -> Option<&'a LayoutNode> {
    if n.id == id {
        return Some(n);
    }
    n.children.iter().find_map(|c| find(c, id))
}
fn find_mut<'a>(n: &'a mut LayoutNode, id: &str) -> Option<&'a mut LayoutNode> {
    if n.id == id {
        return Some(n);
    }
    n.children.iter_mut().find_map(|c| find_mut(c, id))
}
fn walk(n: &LayoutNode, parent: Option<usize>, ids: &mut Vec<String>, par: &mut Vec<Option<usize>>, span: &mut Vec<usize>) {
    let me = ids.len();
    ids.push(n.id.clone());
    par.push(parent);
    span.push(0);
    for c in &n.children {
        walk(c, Some(me), ids, par, span);
    }
    span[me] = ids.len() - me;
}

impl LayoutSession {
    /// Ids must be unique, so a change can name the node it means.
    pub fn new(tree: LayoutNode, viewport: Size, measures: HashMap<String, Size>) -> Result<LayoutSession, String> {
        let mut s = LayoutSession { tree, viewport, measures, result: LayoutResult { viewport, nodes: vec![], diagnostics: vec![] }, revision: 0, dirty: HashSet::new(), parent: vec![], span: vec![], index: HashMap::new() };
        s.reindex()?;
        s.result = solve(&s.tree, s.viewport, &MapMeasure(s.measures.clone()));
        s.revision = 1;
        Ok(s)
    }
    fn reindex(&mut self) -> Result<(), String> {
        let (mut ids, mut par, mut span) = (vec![], vec![], vec![]);
        walk(&self.tree, None, &mut ids, &mut par, &mut span);
        let mut index = HashMap::new();
        for (i, id) in ids.iter().enumerate() {
            if index.insert(id.clone(), i).is_some() {
                return Err(format!("two nodes have the id '{id}': a session needs unique ids"));
            }
        }
        (self.parent, self.span, self.index) = (par, span, index);
        Ok(())
    }
    pub fn revision(&self) -> u64 {
        self.revision
    }
    pub fn result(&self) -> &LayoutResult {
        &self.result
    }
    pub fn has_pending(&self) -> bool {
        !self.dirty.is_empty()
    }
    pub fn set_viewport(&mut self, viewport: Size) {
        if viewport != self.viewport {
            self.viewport = viewport;
            self.dirty.insert(self.tree.id.clone());
        }
    }
    /// Replace one node's `layout` (the authoring JSON). The change is applied at the next `flush`.
    pub fn set_layout(&mut self, id: &str, layout: &Value) -> Result<(), String> {
        let spec = LayoutSpec::from_json(layout).map_err(|e| format!("node '{id}': {e}"))?;
        let n = find_mut(&mut self.tree, id).ok_or_else(|| format!("no node '{id}'"))?;
        if n.layout != spec {
            n.layout = spec;
            self.dirty.insert(id.to_string());
        }
        Ok(())
    }
    /// The host measured this node again (its text changed, a font loaded).
    pub fn set_measure(&mut self, id: &str, size: Size) -> Result<(), String> {
        if !self.index.contains_key(id) {
            return Err(format!("no node '{id}'"));
        }
        if self.measures.insert(id.to_string(), size) != Some(size) {
            self.dirty.insert(id.to_string());
        }
        Ok(())
    }
    /// Solve everything that is dirty, once.
    pub fn flush(&mut self) -> Flush {
        if self.dirty.is_empty() {
            return Flush { revision: self.revision, changed: vec![], solved: 0 };
        }
        // a node in a stack or grid moves its siblings, so the whole flow is solved again; then keep only the topmost dirty nodes
        let mut roots: Vec<usize> = vec![];
        for id in &self.dirty {
            let Some(&i0) = self.index.get(id) else { continue };
            let mut i = i0;
            while let Some(p) = self.parent[i] {
                let pm = find(&self.tree, &self.result.nodes[p].id).map(|n| n.layout.mode).unwrap_or_default();
                if pm == Mode::Coordinate {
                    break;
                }
                i = p;
            }
            roots.push(i);
        }
        self.dirty.clear();
        roots.sort_unstable();
        roots.dedup();
        let mut top: Vec<usize> = vec![];
        for r in roots {
            if !top.iter().any(|&t| r < t + self.span[t]) {
                top.push(r);
            }
        }
        if self.result.nodes.len() != self.span[0] {
            // the tree was cut short by the depth limit, so ranges do not line up: solve it all
            top = vec![0];
        }
        let before = self.result.nodes.clone();
        let mut solved = 0;
        // later subtrees first, so earlier indices stay valid while splicing
        top.sort_unstable_by(|a, b| b.cmp(a));
        for &t in &top {
            let (parent_rect, gx, gy, clip) = match self.parent[t] {
                None => (Rect { x: 0.0, y: 0.0, width: self.viewport.width, height: self.viewport.height }, 0.0, 0.0, None),
                Some(p) => {
                    let pn = &self.result.nodes[p];
                    let hides = find(&self.tree, &pn.id).map(|n| n.layout.clip_children).unwrap_or(false);
                    let inner = if hides { Some(pn.clip.map_or(Some(pn.global), |c| overlap(c, pn.global)).unwrap_or(Rect { x: pn.global.x, y: pn.global.y, width: 0.0, height: 0.0 })) } else { pn.clip };
                    (Rect { x: 0.0, y: 0.0, width: pn.global.width, height: pn.global.height }, pn.global.x, pn.global.y, inner)
                }
            };
            let id = self.result.nodes[t].id.clone();
            let sub = find(&self.tree, &id).expect("indexed node").clone();
            let mut ids_old: HashSet<String> = HashSet::new();
            for old in &self.result.nodes[t..t + self.span[t]] {
                ids_old.insert(old.id.clone());
            }
            let measures = MapMeasure(self.measures.clone());
            let mut cx = Cx { out: vec![], diags: vec![], measure: &measures };
            if t == 0 && (!(self.viewport.width.is_finite() && self.viewport.height.is_finite()) || self.viewport.width < 0.0 || self.viewport.height < 0.0) {
                // a bad viewport is reported by the full solve
                let r = solve(&self.tree, self.viewport, &measures);
                self.result = r;
                solved += self.result.nodes.len();
                continue;
            }
            node(&mut cx, &sub, parent_rect, gx, gy, if t == 0 { 0 } else { 1 }, None, clip);
            solved += cx.out.len();
            let end = t + self.span[t];
            self.result.nodes.splice(t..end, cx.out);
            self.result.diagnostics.retain(|d| !ids_old.contains(&d.node));
            self.result.diagnostics.extend(cx.diags);
        }
        self.result.viewport = self.viewport;
        paint_order(&self.tree, &mut self.result.nodes);
        let _ = self.reindex();
        let changed: Vec<String> = if before.len() == self.result.nodes.len() {
            before.iter().zip(&self.result.nodes).filter(|(a, b)| a != b).map(|(_, b)| b.id.clone()).collect()
        } else {
            self.result.nodes.iter().map(|n| n.id.clone()).collect()
        };
        if !changed.is_empty() {
            self.revision += 1;
        }
        Flush { revision: self.revision, changed, solved }
    }
}
