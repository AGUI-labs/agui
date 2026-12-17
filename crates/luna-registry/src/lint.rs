//! `luna registry check`: is this manifest something agents can rely on? Structural mistakes are errors; things that make a registry
//! hard for an agent to use (no descriptions) are warnings.
use crate::{Allow, Manifest};
use serde_json::Value;

#[derive(Debug, Clone, PartialEq)]
pub struct Finding {
    pub error: bool,
    /// where, like `components.Button.props.variant`
    pub at: String,
    pub message: String,
}

fn semver(v: &str) -> bool {
    let p: Vec<&str> = v.split('.').collect();
    p.len() == 3 && p.iter().all(|x| !x.is_empty() && x.chars().all(|c| c.is_ascii_digit()))
}

fn pascal(n: &str) -> bool {
    let mut c = n.chars();
    c.next().map_or(false, |f| f.is_ascii_uppercase()) && n.chars().all(|c| c.is_ascii_alphanumeric())
}

fn matches_type(v: &Value, ty: &str) -> bool {
    match ty {
        "string" => v.is_string(),
        "number" => v.is_number(),
        "boolean" => v.is_boolean(),
        "array" => v.is_array(),
        _ => false,
    }
}

pub fn lint(m: &Manifest) -> Vec<Finding> {
    let mut out = vec![];
    let mut err = |at: String, message: String| out.push(Finding { error: true, at, message });
    let mut warns: Vec<Finding> = vec![];
    let mut warn = |at: String, message: String| warns.push(Finding { error: false, at, message });

    if m.id.trim().is_empty() {
        err("id".into(), "a registry needs an id".into());
    }
    if !semver(&m.version) {
        err("version".into(), format!("version '{}' is not major.minor.patch", m.version));
    }
    if m.components.is_empty() {
        err("components".into(), "a registry needs at least one component".into());
    }
    for (name, c) in &m.components {
        let at = format!("components.{name}");
        if !pascal(name) {
            err(at.clone(), format!("'{name}' is not a component name: start with a capital letter, letters and digits only"));
        }
        if c.semantics.trim().is_empty() {
            warn(at.clone(), "no semantics: an agent chooses components by reading this sentence".into());
        }
        for (p, s) in &c.props {
            let pat = format!("{at}.props.{p}");
            let ty = s.ty.as_deref();
            match ty {
                Some("string" | "number" | "boolean" | "array") => {}
                Some(other) => err(pat.clone(), format!("unknown type '{other}': use string, number, boolean or array")),
                None => err(pat.clone(), "no type".into()),
            }
            if s.description.trim().is_empty() {
                warn(pat.clone(), "no description".into());
            }
            if let Some(ch) = &s.choices {
                if ch.is_empty() {
                    err(pat.clone(), "enum is empty: nothing could be chosen".into());
                }
                if let Some(t) = ty {
                    if ch.iter().any(|v| !matches_type(v, t)) {
                        err(pat.clone(), format!("an enum value is not a {t}"));
                    }
                }
                if let Some(d) = &s.default {
                    if !ch.contains(d) {
                        err(format!("{pat}.default"), format!("default {d} is not one of the enum values"));
                    }
                }
            } else if let (Some(d), Some(t)) = (&s.default, ty) {
                if !matches_type(d, t) {
                    err(format!("{pat}.default"), format!("default {d} is not a {t}"));
                }
            }
            if s.required && s.default.is_some() {
                warn(pat.clone(), "required and has a default: the default can never apply".into());
            }
            if ty == Some("array") && s.items.is_none() {
                warn(pat.clone(), "array without 'items': the compiler cannot check what is inside".into());
            }
        }
        match &c.children.allow {
            Allow::Kind(k) if k != "any" && k != "none" => err(format!("{at}.children.allow"), format!("'{k}' is not valid: use \"any\", \"none\" or a list of component names")),
            Allow::Names(ns) => {
                for n in ns {
                    if !m.components.contains_key(n) {
                        err(format!("{at}.children.allow"), format!("allows '{n}', which is not a component of this registry"));
                    }
                }
            }
            _ => {}
        }
        for (e, v) in &c.events {
            let eat = format!("{at}.events.{e}");
            if v.get("description").and_then(|d| d.as_str()).map_or(true, |d| d.trim().is_empty()) {
                warn(eat.clone(), "no description".into());
            }
            if let Some(p) = v.get("payload") {
                match p.as_object() {
                    Some(o) => {
                        for (f, t) in o {
                            if !matches!(t.as_str(), Some("string" | "number" | "boolean")) {
                                err(format!("{eat}.payload.{f}"), "payload fields are 'string', 'number' or 'boolean'".into());
                            }
                        }
                    }
                    None => err(format!("{eat}.payload"), "payload must be an object of field -> type".into()),
                }
            }
        }
    }
    out.extend(warns);
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    fn m(json: &str) -> Manifest {
        Manifest::from_str(json).unwrap()
    }
    fn errors(f: &[Finding]) -> Vec<&str> {
        f.iter().filter(|x| x.error).map(|x| x.message.as_str()).collect()
    }

    #[test]
    fn shipped_registries_are_clean() {
        for r in ["minimal-ui", "solidui"] {
            let path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join(format!("../../registry/{r}/manifest.json"));
            let f = lint(&Manifest::load(&path).unwrap());
            assert!(errors(&f).is_empty(), "{r}: {f:?}");
        }
    }

    #[test]
    fn finds_structural_mistakes() {
        let f = lint(&m(r#"{"id":"x","version":"1.0","components":{
            "button":{"semantics":"s","props":{"v":{"type":"colour","description":"d"}}},
            "Card":{"semantics":"s","props":{"size":{"type":"string","enum":["sm","lg"],"default":"md","description":"d"},"n":{"type":"number","default":"3","description":"d"}},"children":{"allow":["Nope"]}},
            "Row":{"semantics":"s","children":{"allow":"sometimes"},"events":{"go":{"description":"d","payload":{"x":"date"}}}}}}"#));
        let e = errors(&f).join(" | ");
        for want in ["not major.minor.patch", "not a component name", "unknown type 'colour'", "not one of the enum values", "default \"3\" is not a number", "which is not a component", "'sometimes' is not valid", "payload fields are"] {
            assert!(e.contains(want), "missing '{want}' in {e}");
        }
    }

    #[test]
    fn missing_descriptions_are_warnings_not_errors() {
        let f = lint(&m(r#"{"id":"x","version":"1.0.0","components":{"Text":{"props":{"text":{"type":"string"}}}}}"#));
        assert!(errors(&f).is_empty());
        assert!(f.iter().any(|x| !x.error && x.message.contains("semantics")));
        assert!(f.iter().any(|x| !x.error && x.at.ends_with("props.text")));
    }

    #[test]
    fn empty_registry_is_an_error() {
        assert!(errors(&lint(&m(r#"{"id":"x","version":"1.0.0","components":{}}"#))).iter().any(|e| e.contains("at least one component")));
    }
}
