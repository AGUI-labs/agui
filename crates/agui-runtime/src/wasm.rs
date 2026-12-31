//! wasm-bindgen surface. Everything crosses as u32 ops plus a few JSON strings.
use crate::{Effect, Runtime};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub struct AguiRuntime {
    rt: Runtime,
}

#[wasm_bindgen]
impl AguiRuntime {
    #[wasm_bindgen(constructor)]
    pub fn new(artifact_json: &str) -> Result<AguiRuntime, JsError> {
        Ok(AguiRuntime { rt: Runtime::from_json(artifact_json).map_err(|e| JsError::new(&e))? })
    }
    /// The same from the UTF-8 bytes of the text (a host gives a long text faster this way).
    pub fn open(artifact_json: &[u8]) -> Result<AguiRuntime, JsError> {
        AguiRuntime::new(std::str::from_utf8(artifact_json).map_err(|e| JsError::new(&format!("invalid artifact: {e}")))?)
    }
    /// Ops that build the initial UI.
    pub fn mount(&mut self) -> Vec<u32> {
        self.rt.mount_all();
        self.rt.take_ops()
    }
    /// Run the handler of `event` on `node` and return the ops for what changed.
    pub fn dispatch(&mut self, node: u32, event: &str, payload_json: &str) -> Vec<u32> {
        self.rt.dispatch(node as usize, event, payload_json);
        self.rt.take_ops()
    }
    /// Strings interned since the last call, as a JSON array. Call after every mount/dispatch, before applying the ops.
    pub fn take_strings(&mut self) -> String {
        serde_json::to_string(&self.rt.take_strings()).unwrap_or_else(|_| "[]".into())
    }
    /// `[[id, text], ...]`: array texts whose slot was reused. Apply as `strings[id] = text` after take_strings, before the ops.
    pub fn take_reused(&mut self) -> String {
        serde_json::to_string(&self.rt.take_reused()).unwrap_or_else(|_| "[]".into())
    }
    /// The host's answer to a fetch effect. Returns the ops for what changed.
    pub fn resource_result(&mut self, resource: &str, id: u32, ok: bool, body: &str) -> Vec<u32> {
        self.rt.resource_result(resource, id, ok, body);
        self.rt.take_ops()
    }
    /// The host's answer to a mutate effect. `ok` false: the request failed or the status was not 2xx; `text` is the error text or the body.
    pub fn mutation_result(&mut self, mutation: &str, id: u32, ok: bool, text: &str) -> Vec<u32> {
        self.rt.mutation_result(mutation, id, ok, text);
        self.rt.take_ops()
    }
    /// Who reads which state, as JSON text (developer tools' reactivity graph).
    pub fn debug_reads(&self) -> String {
        self.rt.debug_reads().to_string()
    }
    /// The artifact node live node `id` was made from, or -1 (developer tools: the screen editor).
    pub fn debug_src(&self, id: u32) -> i32 {
        self.rt.debug_src(id as usize).map(|s| s as i32).unwrap_or(-1)
    }
    /// Sets state `name` from JSON text of its type (developer tools). Returns the ops to apply; an error says what is wrong.
    pub fn set_state_json(&mut self, name: &str, json: &str) -> Result<Vec<u32>, JsError> {
        self.rt.set_state_json(name, json).map_err(|e| JsError::new(&e))?;
        Ok(self.rt.take_ops())
    }
    /// The current value of state `name` as JSON text, or `null` when the document has no such state.
    pub fn state_json(&self, name: &str) -> String {
        self.rt.state_json(name).map(|v| v.to_string()).unwrap_or_else(|| "null".into())
    }
    /// Things the host must do, as JSON: [["nav", "/x"], ["theme"], ["fetch", "name", "https://...", "3", "1" when fresh (resource.refetch) else "0"], ["mutate", "name", "POST", "https://...", "{json body}", "4"]].
    pub fn take_effects(&mut self) -> String {
        let v: Vec<Vec<String>> = self
            .rt
            .take_effects()
            .into_iter()
            .map(|e| match e {
                Effect::Navigate(t) => vec!["nav".to_string(), t],
                Effect::ToggleTheme => vec!["theme".to_string()],
                Effect::Fetch { resource, url, id, fresh } => vec!["fetch".to_string(), resource, url, id.to_string(), if fresh { "1" } else { "0" }.to_string()],
                Effect::Mutate { mutation, method, url, body, id } => vec!["mutate".to_string(), mutation, method, url, body, id.to_string()],
            })
            .collect();
        serde_json::to_string(&v).unwrap_or_else(|_| "[]".into())
    }
}

#[cfg(feature = "layout")]
#[allow(unused_imports)]
pub use layout_api::*;
#[cfg(feature = "layout")]
mod layout_api {
use wasm_bindgen::prelude::*;

/// The layout engine for hosts: tree JSON, viewport, measurements JSON in; resolved rectangles and diagnostics JSON out.
#[wasm_bindgen]
pub fn layout_solve(tree: &str, width: f64, height: f64, measures: &str) -> String {
    crate::layout::solve_json(tree, width, height, measures)
}

/// The front-most visible node at a point of the viewport, as `{"hit": id | null}` (or `{"error": ...}`).
#[wasm_bindgen]
pub fn layout_hit(tree: &str, width: f64, height: f64, measures: &str, x: f64, y: f64) -> String {
    crate::layout::hit_json(tree, width, height, measures, x, y)
}

/// A layout kept between changes (see `layout::LayoutSession`): change things, `flush` once, read only what moved.
#[wasm_bindgen(js_name = LayoutSession)]
pub struct WasmLayoutSession {
    s: crate::layout::LayoutSession,
}

#[wasm_bindgen(js_class = LayoutSession)]
impl WasmLayoutSession {
    #[wasm_bindgen(constructor)]
    pub fn new(tree: &str, width: f64, height: f64, measures: &str) -> Result<WasmLayoutSession, JsError> {
        use crate::layout::*;
        let t: serde_json::Value = serde_json::from_str(tree).map_err(|e| JsError::new(&format!("tree is not valid JSON: {e}")))?;
        let root = LayoutNode::from_json(&t).map_err(|e| JsError::new(&e))?;
        let m = measures_from_json(measures).map_err(|e| JsError::new(&e))?;
        Ok(WasmLayoutSession { s: crate::layout::LayoutSession::new(root, Size { width, height }, m).map_err(|e| JsError::new(&e))? })
    }
    pub fn set_layout(&mut self, id: &str, layout_json: &str) -> Result<(), JsError> {
        let v: serde_json::Value = serde_json::from_str(layout_json).map_err(|e| JsError::new(&format!("layout is not valid JSON: {e}")))?;
        self.s.set_layout(id, &v).map_err(|e| JsError::new(&e))
    }
    pub fn set_measure(&mut self, id: &str, width: f64, height: f64) -> Result<(), JsError> {
        self.s.set_measure(id, crate::layout::Size { width, height }).map_err(|e| JsError::new(&e))
    }
    pub fn set_viewport(&mut self, width: f64, height: f64) {
        self.s.set_viewport(crate::layout::Size { width, height });
    }
    pub fn has_pending(&self) -> bool {
        self.s.has_pending()
    }
    pub fn revision(&self) -> f64 {
        self.s.revision() as f64
    }
    /// Solve what is dirty: `{"revision", "solved", "changed": [node...], "diagnostics": [...]}`.
    pub fn flush(&mut self) -> String {
        let f = self.s.flush();
        let all = crate::layout::result_json(self.s.result());
        let changed: Vec<serde_json::Value> = self.s.result().nodes.iter().filter(|n| f.changed.contains(&n.id)).map(crate::layout::node_json).collect();
        serde_json::json!({"revision": f.revision, "solved": f.solved, "changed": changed, "diagnostics": all["diagnostics"]}).to_string()
    }
    /// Every node, as `layout_solve` returns it.
    pub fn result(&self) -> String {
        crate::layout::result_json(self.s.result()).to_string()
    }
    /// The id of the front-most visible node at a point, or an empty string.
    pub fn hit(&self, x: f64, y: f64) -> String {
        crate::layout::hit_test(self.s.result(), x, y).unwrap_or("").to_string()
    }
}
}
