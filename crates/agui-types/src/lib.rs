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

/// A date as text, "YYYY-MM-DD" with an optional "THH:MM" or "THH:MM:SS" (a space works too). Returns a sortable key.
pub fn date_key(s: &str) -> Option<(u32, u32, u32, u32, u32, u32)> {
    let s = s.trim();
    let (d, t) = match s.find(['T', ' ']) {
        Some(i) => (&s[..i], Some(&s[i + 1..])),
        None => (s, None),
    };
    let p: Vec<&str> = d.split('-').collect();
    if p.len() != 3 || p[0].len() != 4 || p[1].len() != 2 || p[2].len() != 2 {
        return None;
    }
    let (y, m, day) = (p[0].parse::<u32>().ok()?, p[1].parse::<u32>().ok()?, p[2].parse::<u32>().ok()?);
    let leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    let days = [31, if leap { 29 } else { 28 }, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if !(1..=12).contains(&m) || day == 0 || day > days[(m - 1) as usize] {
        return None;
    }
    let (mut hh, mut mm, mut ss) = (0, 0, 0);
    if let Some(t) = t {
        let q: Vec<&str> = t.trim_end_matches('Z').split(':').collect();
        if !(2..=3).contains(&q.len()) || q.iter().any(|x| x.len() != 2) {
            return None;
        }
        hh = q[0].parse().ok()?;
        mm = q[1].parse().ok()?;
        ss = q.get(2).map_or(Some(0), |x| x.parse().ok())?;
        if hh > 23 || mm > 59 || ss > 59 {
            return None;
        }
    }
    Some((y, m, day, hh, mm, ss))
}
