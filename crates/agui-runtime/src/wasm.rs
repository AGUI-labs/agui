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
    /// Things the host must do, as JSON: [["nav", "/x"], ["fetch", "name", "https://...", "3"], ["mutate", "name", "POST", "https://...", "{json body}", "4"]].
    pub fn take_effects(&mut self) -> String {
        let v: Vec<Vec<String>> = self
            .rt
            .take_effects()
            .into_iter()
            .map(|e| match e {
                Effect::Navigate(t) => vec!["nav".to_string(), t],
                Effect::Fetch { resource, url, id } => vec!["fetch".to_string(), resource, url, id.to_string()],
                Effect::Mutate { mutation, method, url, body, id } => vec!["mutate".to_string(), mutation, method, url, body, id.to_string()],
            })
            .collect();
        serde_json::to_string(&v).unwrap_or_else(|_| "[]".into())
    }
}

/// The layout engine for hosts: tree JSON, viewport, measurements JSON in; resolved rectangles and diagnostics JSON out.
#[wasm_bindgen]
pub fn layout_solve(tree: &str, width: f64, height: f64, measures: &str) -> String {
    crate::layout::solve_json(tree, width, height, measures)
}
