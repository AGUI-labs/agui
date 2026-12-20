//! Shared types: diagnostics (compiler + runtime emit the same format) and the compiled artifact.
pub mod attrs;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::BTreeMap;

pub const SPEC_VERSION: &str = "1";
pub const ARTIFACT_VERSION: &str = "1";

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Severity {
    Error,
    Warning,
}

/// Machine-readable error. `hint` is what an AI agent uses to fix its output.
/// Code ranges: UI1xxx parse, UI2xxx registry/props, UI3xxx semantic, UI4xxx limits/security, UI5xxx runtime patch.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Diagnostic {
    pub code: String,
    pub severity: Severity,
    pub message: String,
    pub pointer: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hint: Option<Value>,
}

impl Diagnostic {
    pub fn error(code: &str, message: impl Into<String>, pointer: impl Into<String>) -> Self {
        Diagnostic { code: code.into(), severity: Severity::Error, message: message.into(), pointer: pointer.into(), hint: None }
    }
    pub fn warning(code: &str, message: impl Into<String>, pointer: impl Into<String>) -> Self {
        Diagnostic { code: code.into(), severity: Severity::Warning, message: message.into(), pointer: pointer.into(), hint: None }
    }
    pub fn with_hint(mut self, hint: Value) -> Self {
        self.hint = Some(hint);
        self
    }
    pub fn is_error(&self) -> bool {
        self.severity == Severity::Error
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Pins {
    pub spec: String,
    pub compiler: String,
    /// registry id -> "version#sha256:<hash of manifest bytes>"
    pub registry: BTreeMap<String, String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArtNode {
    /// user key, or a generated "@<pointer>" key; empty in a stripped artifact
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub key: String,
    /// "element" | "component" | "text"
    pub kind: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    pub parent: Option<usize>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub props: BTreeMap<String, Value>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub on: BTreeMap<String, Value>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub text: Option<Value>,
    /// Condition under which the node exists: a boolean literal, binding or expression. Absent = always.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub visible: Option<Value>,
    /// JSON pointer into the source document (source map); empty in a stripped artifact.
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub source: String,
}

impl Artifact {
    /// The runtime form: no source map and no generated keys. `content_hash` still identifies the full artifact.
    pub fn strip(&mut self) {
        for n in &mut self.nodes {
            n.source.clear();
            if n.key.starts_with('@') {
                n.key.clear();
            }
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Artifact {
    pub artifact_version: String,
    pub pins: Pins,
    /// state declarations copied from the source: name -> {type, initial}
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub state: BTreeMap<String, Value>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub resources: BTreeMap<String, Value>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub mutations: BTreeMap<String, Value>,
    pub nodes: Vec<ArtNode>,
    pub content_hash: String,
}
