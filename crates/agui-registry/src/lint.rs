//! `agui registry check`: is this manifest something agents can rely on? Structural mistakes are errors; things that make a registry
//! hard for an agent to use (no descriptions) are warnings.
use crate::{Allow, Component, Manifest};
use std::collections::BTreeMap;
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
        "array" | "set" => v.is_array(),
        _ => false,
    }
}

fn camel(s: &str) -> bool {
    let mut c = s.chars();
    matches!(c.next(), Some(f) if f.is_ascii_lowercase()) && s.chars().all(|c| c.is_ascii_alphanumeric())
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
    for (i, c) in m.styles.classes.iter().enumerate() {
        let ok = !c.is_empty() && c.chars().all(|ch| ch.is_ascii_alphanumeric() || matches!(ch, '-' | '_' | ':' | '/' | '.'));
        if !ok {
            err(format!("styles.classes[{i}]"), format!("class '{c}' has a character that is not a letter, digit or - _ : / . (arbitrary values such as w-[13px] cannot be listed)"));
        }
    }
    for (role, vars) in &m.hooks {
        if !["accent", "onAccent"].contains(&role.as_str()) {
            err(format!("hooks.{role}"), format!("unknown hook role '{role}': use accent or onAccent"));
        }
        for (var, tpl) in vars {
            let at = format!("hooks.{role}.{var}");
            if !(var.starts_with("--") && var.len() > 2 && var.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')) {
                err(at.clone(), format!("'{var}' is not a CSS variable name (--name, lowercase letters, digits and dashes)"));
            }
            // the template becomes part of a style: colour words, percentages, {c} and color-mix only
            let plain = tpl.replace("{c}", "");
            let fine = tpl.contains("{c}") && plain.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || " ,%().-".contains(c)) && (!plain.contains('(') || plain.trim_start().starts_with("color-mix("));
            if !fine {
                err(at, format!("template '{tpl}' must contain {{c}} and may only add color-mix(in srgb, {{c}} 80%, white) style text"));
            }
        }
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
        for (i, w) in c.synonyms.iter().enumerate() {
            let at_w = format!("{at}.synonyms[{i}]");
            if w.trim().is_empty() {
                err(at_w, "a synonym cannot be empty".into());
            } else if let Some(real) = m.components.keys().find(|k| k.eq_ignore_ascii_case(w.trim())) {
                err(at_w, format!("'{w}' is the name of the component {real}: a synonym must be a word that is not already a component, or it would hide the real one"));
            } else if c.synonyms.iter().take(i).any(|o| o.eq_ignore_ascii_case(w)) {
                warn(at_w, format!("'{w}' is listed twice"));
            }
        }
        for (p, s) in &c.props {
            let pat = format!("{at}.props.{p}");
            if !camel(p) {
                warn(pat.clone(), format!("prop name '{p}' is not camelCase (for example 'inputType', not 'input-type')"));
            }
            let ty = s.ty.as_deref();
            match ty {
                Some("string" | "number" | "boolean" | "array") => {}
                Some("set") => {
                    // which ones are chosen: a set state binds to it
                    if !matches!(s.items.as_ref().and_then(|i| i.as_str()), Some("string" | "number")) {
                        err(format!("{pat}.items"), "a set prop needs items \"string\" or \"number\"".into());
                    }
                }
                Some(other) => err(pat.clone(), format!("unknown type '{other}': use string, number, boolean, array or set")),
                None => err(pat.clone(), "no type".into()),
            }
            if s.description.trim().is_empty() {
                warn(pat.clone(), "no description".into());
            }
            if let Some(group) = &s.tokens {
                let known: Vec<&str> = m.tokens.keys().filter_map(|k| k.strip_prefix(&format!("{group}."))).collect();
                if known.is_empty() {
                    err(format!("{pat}.tokens"), format!("the manifest has no tokens named '{group}.<name>'"));
                }
                match &s.choices {
                    None => err(pat.clone(), format!("tokens '{group}' needs an enum listing the token names the prop accepts")),
                    Some(ch) => {
                        for v in ch {
                            if !v.as_str().map_or(false, |n| known.contains(&n)) {
                                err(pat.clone(), format!("enum value {v} is not a '{group}' token of this manifest (known: {})", known.join(", ")));
                            }
                        }
                    }
                }
                if ty.map_or(false, |t| t != "string") {
                    err(pat.clone(), "a token prop is a string".into());
                }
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
            if !camel(e) {
                warn(eat.clone(), format!("event name '{e}' is not camelCase (for example 'valueChange')"));
            } else if e.len() > 2 && e.starts_with("on") && e.chars().nth(2).map_or(false, |c| c.is_ascii_uppercase()) {
                warn(eat.clone(), format!("event '{e}' looks like a framework callback: name the user's action (press, change, close), not '{e}'"));
            }
            if v.get("description").and_then(|d| d.as_str()).map_or(true, |d| d.trim().is_empty()) {
                warn(eat.clone(), "no description".into());
            }
            if let Some(p) = v.get("payload") {
                match p.as_object() {
                    Some(o) => {
                        for (f, t) in o {
                            let scalar = |t: &Value| matches!(t.as_str(), Some("string" | "number" | "boolean"));
                            let ok = matches!(t.as_str(), Some("string" | "number" | "boolean" | "string[]" | "number[]"))
                                || t.get("fields").and_then(|x| x.as_object()).is_some_and(|fs| !fs.is_empty() && fs.values().all(scalar) && t.as_object().is_some_and(|m| m.len() == 1));
                            if !ok {
                                err(format!("{eat}.payload.{f}"), "payload fields are 'string', 'number', 'boolean', 'string[]', 'number[]' or an object {\"fields\": {name: 'string' | 'number' | 'boolean'}}".into());
                            }
                        }
                    }
                    None => err(format!("{eat}.payload"), "payload must be an object of field -> type".into()),
                }
            }
        }
    }
    mapping(m, &mut err, &mut warn);
    composites(m, &mut err);
    out.extend(warns);
    out
}

/// `implementations[target].components[Name]`: `{ import?, export?, slug?, props?: {aguiProp: "libProp" | "$children" | "$class" | "$none"}, events?: {aguiEvent: "onX"}, adapter?: "custom" }`.
/// Only a target that has a `components` map is checked: `{ "package": "..." }` alone stays a plain pointer.
fn mapping(m: &Manifest, err: &mut impl FnMut(String, String), warn: &mut impl FnMut(String, String)) {
    let Some(targets) = m.implementations.as_object() else { return };
    for (target, t) in targets {
        let Some(comps) = t.get("components").and_then(|c| c.as_object()) else { continue };
        for (name, c) in comps {
            let at = format!("implementations.{target}.components.{name}");
            let Some(lc) = m.components.get(name) else {
                err(at, format!("maps '{name}', which is not a component of this registry"));
                continue;
            };
            for f in ["import", "export", "slug"] {
                if let Some(v) = c.get(f) {
                    if !(v.is_string() || (f == "slug" && v.is_null())) {
                        err(format!("{at}.{f}"), format!("'{f}' must be a string"));
                    }
                }
            }
            if let Some(f) = c.get("fixed") {
                if !f.is_object() {
                    err(format!("{at}.fixed"), "'fixed' must be an object of libraryProp -> constant value".into());
                }
            }
            let custom = match c.get("adapter") {
                None => false,
                Some(a) if a.as_str() == Some("custom") => true,
                Some(_) => {
                    err(format!("{at}.adapter"), "'adapter' can only be \"custom\" (you write the adapter by hand)".into());
                    false
                }
            };
            if let Some(p) = c.get("props") {
                match p.as_object() {
                    Some(po) => {
                        for (lp, v) in po {
                            if !lc.props.contains_key(lp) {
                                err(format!("{at}.props.{lp}"), format!("'{lp}' is not a prop of {name} in this registry"));
                            }
                            if !v.is_string() {
                                err(format!("{at}.props.{lp}"), "a mapped prop must be a string: the library prop name, \"$children\", \"$class\" or \"$none\"".into());
                            }
                        }
                        if !custom {
                            for lp in lc.props.keys() {
                                if !po.contains_key(lp) {
                                    warn(format!("{at}.props.{lp}"), format!("prop '{lp}' is not mapped: name the library prop, or \"$none\" if the library composes it"));
                                }
                            }
                        }
                    }
                    None => err(format!("{at}.props"), "'props' must be an object of aguiProp -> libraryProp".into()),
                }
            } else if !custom && !lc.props.is_empty() {
                warn(at.clone(), format!("{name} has props but no 'props' mapping (or \"adapter\": \"custom\")"));
            }
            if let Some(e) = c.get("events") {
                match e.as_object() {
                    Some(eo) => {
                        for (le, v) in eo {
                            if !lc.events.contains_key(le) {
                                err(format!("{at}.events.{le}"), format!("'{le}' is not an event of {name} in this registry"));
                            }
                            if !v.is_string() {
                                err(format!("{at}.events.{le}"), "a mapped event must be a string: the library callback, such as \"onClick\"".into());
                            }
                        }
                        if !custom {
                            for le in lc.events.keys() {
                                if !eo.contains_key(le) {
                                    warn(format!("{at}.events.{le}"), format!("event '{le}' is not mapped to a library callback"));
                                }
                            }
                        }
                    }
                    None => err(format!("{at}.events"), "'events' must be an object of aguiEvent -> libraryCallback".into()),
                }
            }
        }
        for (name, c) in &m.components {
            if c.template.is_none() && !comps.contains_key(name) {
                warn(format!("implementations.{target}.components"), format!("no mapping for {name} on {target}"));
            }
        }
    }
}

/// Composite components (`template`): what a template may contain, so that every use of it expands to something the compiler accepts.
/// A template can only read its own props (`props.x`, required or with a default), take the instance's children (`slot`) and pass events
/// up (`emit`). It cannot read document state, repeat (`each`) or run other actions, because it cannot know the document it lands in.
fn composites(m: &Manifest, err: &mut impl FnMut(String, String)) {
    let mut deps: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for (name, c) in &m.components {
        let Some(t) = &c.template else { continue };
        let at = format!("components.{name}.template");
        if !matches!(t.get("kind").and_then(|k| k.as_str()), Some("component" | "element")) {
            err(at.clone(), "a template's root must be a component or an element".into());
        }
        let mut used = vec![];
        template_node(m, name, c, t, &at, true, &mut used, err);
        deps.insert(name.clone(), used.into_iter().filter(|u| m.components.get(u).map_or(false, |x| x.template.is_some())).collect());
    }
    // a composite that reaches itself through other composites would expand forever
    fn reaches(deps: &BTreeMap<String, Vec<String>>, from: &str, target: &str, seen: &mut Vec<String>) -> bool {
        for d in deps.get(from).into_iter().flatten() {
            if d == target { return true; }
            if !seen.contains(d) {
                seen.push(d.clone());
                if reaches(deps, d, target, seen) { return true; }
            }
        }
        false
    }
    for name in deps.keys() {
        if reaches(&deps, name, name, &mut vec![]) {
            err(format!("components.{name}.template"), format!("{name} uses itself, directly or through other composites: it would expand forever"));
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn template_node(m: &Manifest, owner: &str, oc: &Component, v: &Value, at: &str, root: bool, used: &mut Vec<String>, err: &mut impl FnMut(String, String)) {
    match v {
        Value::Array(a) => {
            for (i, x) in a.iter().enumerate() {
                template_node(m, owner, oc, x, &format!("{at}/{i}"), false, used, err);
            }
        }
        Value::Object(o) => {
            if o.len() == 1 {
                if let Some(Value::String(b)) = o.get("bind") {
                    match b.strip_prefix("props.") {
                        Some(p) => match oc.props.get(p) {
                            None => err(at.to_string(), format!("binds props.{p}, which {owner} does not declare")),
                            Some(s) if !s.required && s.default.is_none() => {
                                err(at.to_string(), format!("binds props.{p}, which is optional and has no default: it could be missing when the template expands"))
                            }
                            _ => {}
                        },
                        None => err(at.to_string(), format!("'{b}': a template can only bind its own props (props.x); document state is not visible to it, so take it as a prop")),
                    }
                    return;
                }
            }
            let kind = o.get("kind").and_then(|k| k.as_str());
            let node_comp = match kind {
                Some("component") => {
                    let n = o.get("name").and_then(|n| n.as_str()).unwrap_or("");
                    if !m.components.contains_key(n) {
                        err(format!("{at}/name"), format!("'{n}' is not a component of this registry"));
                    } else {
                        used.push(n.to_string());
                    }
                    m.components.get(n)
                }
                Some("each") => {
                    err(at.to_string(), "'each' is not allowed in a template: it cannot know which list to repeat".into());
                    None
                }
                Some("slot") => {
                    if root {
                        err(at.to_string(), "the root of a template cannot be a slot".into());
                    }
                    if matches!(&oc.children.allow, Allow::Kind(k) if k == "none") {
                        err(at.to_string(), format!("{owner} takes no children (children.allow is \"none\"), so its template has no slot to fill"));
                    }
                    return;
                }
                _ => None,
            };
            for (k, x) in o {
                if k == "on" {
                    template_events(m, owner, oc, node_comp, kind == Some("element"), x, &format!("{at}/on"), err);
                } else {
                    template_node(m, owner, oc, x, &format!("{at}/{k}"), false, used, err);
                }
            }
        }
        _ => {}
    }
}

#[allow(clippy::too_many_arguments)]
fn template_events(_m: &Manifest, owner: &str, oc: &Component, inner: Option<&Component>, is_element: bool, on: &Value, at: &str, err: &mut impl FnMut(String, String)) {
    let Some(on) = on.as_object() else { return };
    for (ev, actions) in on {
        let Some(list) = actions.as_array() else { continue };
        for (i, a) in list.iter().enumerate() {
            let aat = format!("{at}/{ev}/{i}");
            if a.get("action").and_then(|x| x.as_str()) != Some("emit") {
                err(aat, "a template can only pass events up with {\"action\": \"emit\", \"event\": ...}: the actions that change state belong to the document that uses it".into());
                continue;
            }
            let Some(name) = a.get("event").and_then(|x| x.as_str()) else {
                err(aat, "emit needs the name of one of this component's events".into());
                continue;
            };
            let Some(decl) = oc.events.get(name) else {
                err(aat, format!("emit '{name}': {owner} declares no such event"));
                continue;
            };
            let want: Vec<&str> = decl.get("payload").and_then(|p| p.as_object()).map(|p| p.keys().map(|k| k.as_str()).collect()).unwrap_or_default();
            // the handlers the instance gave run under this inner event, so the inner event must carry what they may read
            let have: Vec<&str> = match inner {
                Some(ic) if !is_element => ic.events.get(ev).and_then(|e| e.get("payload")).and_then(|p| p.as_object()).map(|p| p.keys().map(|k| k.as_str()).collect()).unwrap_or_default(),
                _ => vec![],
            };
            for f in want {
                if !have.contains(&f) {
                    err(aat.clone(), format!("{owner}'s event '{name}' carries '{f}', but the inner event '{ev}' it is emitted from does not"));
                }
            }
        }
    }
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
            let path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join(format!("../../{}/{r}/manifest.json", if r == "solidui" { "vendor" } else { "registry" }));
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
    fn mapping_mistakes_are_found() {
        let f = lint(&m(r#"{"id":"x","version":"1.0.0","components":{"Button":{"semantics":"s","props":{"label":{"type":"string","description":"d"},"kind":{"type":"string","description":"d"}},"events":{"press":{"description":"d"}}},"Card":{"semantics":"s","props":{}}},
            "implementations":{"web/react":{"package":"@me/ui"},"web/solid":{"components":{
              "Button":{"slug":"button","props":{"label":"$children","colour":"x","kind":3},"events":{"tap":"onClick"},"adapter":"auto"},
              "Ghost":{"props":{}}}}}}"#));
        let e = errors(&f).join(" | ");
        for want in ["'colour' is not a prop of Button", "a mapped prop must be a string", "'tap' is not an event of Button", "'adapter' can only be", "'Ghost', which is not a component"] {
            assert!(e.contains(want), "missing '{want}' in {e}");
        }
        assert!(f.iter().any(|x| !x.error && x.message.contains("no mapping for Card on web/solid")));
        assert!(!f.iter().any(|x| x.at.contains("web/react")), "a plain package pointer is not checked");
        let g = lint(&m(r#"{"id":"x","version":"1.0.0","components":{"Button":{"semantics":"s","props":{}}},"implementations":{"web/solid":{"components":{"Button":{"import":"a","fixed":[1]}}}}}"#));
        assert!(errors(&g).iter().any(|e| e.contains("'fixed' must be an object")), "{g:?}");
    }

    #[test]
    fn a_complete_mapping_and_custom_adapters_are_clean() {
        let f = lint(&m(r#"{"id":"x","version":"1.0.0","components":{"Button":{"semantics":"s","props":{"label":{"type":"string","description":"d"}},"events":{"press":{"description":"d"}}},"Select":{"semantics":"s","props":{"options":{"type":"array","items":"string","description":"d"}}}},
            "implementations":{"web/solid":{"components":{
              "Button":{"import":"ui/button","export":"Button","props":{"label":"$children"},"events":{"press":"onClick"}},
              "Select":{"adapter":"custom"}}}}}"#));
        assert!(f.is_empty(), "{f:?}");
    }

    #[test]
    fn naming_conventions_are_warnings() {
        let f = lint(&m(r#"{"id":"x","version":"1.0.0","components":{"Button":{"semantics":"s","props":{"input-type":{"type":"string","description":"d"},"label":{"type":"string","description":"d"}},"events":{"onClick":{"description":"d"},"value-change":{"description":"d"},"press":{"description":"d"}}}}}"#));
        assert!(errors(&f).is_empty(), "naming is advice, not an error: {f:?}");
        let w: Vec<&str> = f.iter().filter(|x| !x.error).map(|x| x.message.as_str()).collect();
        assert!(w.iter().any(|x| x.contains("'input-type' is not camelCase")), "{w:?}");
        assert!(w.iter().any(|x| x.contains("'onClick' looks like a framework callback")), "{w:?}");
        assert!(w.iter().any(|x| x.contains("'value-change' is not camelCase")), "{w:?}");
        assert_eq!(w.len(), 3, "label and press are fine: {w:?}");
    }

    #[test]
    fn token_props_must_name_tokens_of_the_manifest() {
        let good = r##"{"id":"x","version":"1.0.0","tokens":{"color.danger":"#e11","color.primary":"#00f","radius.md":"8px"},"components":{"Button":{"semantics":"s","props":{"color":{"type":"string","tokens":"color","enum":["danger","primary"],"default":"primary","description":"d"}}}}}"##;
        assert!(errors(&lint(&m(good))).is_empty(), "{:?}", lint(&m(good)));
        let bad_value = good.replace(r#""enum":["danger","primary"]"#, r#""enum":["danger","hotpink"]"#);
        assert!(errors(&lint(&m(&bad_value))).iter().any(|e| e.contains("not a 'color' token") && e.contains("hotpink")));
        let no_group = good.replace(r#""tokens":"color""#, r#""tokens":"shadow""#);
        assert!(errors(&lint(&m(&no_group))).iter().any(|e| e.contains("no tokens named 'shadow.<name>'")));
        let no_enum = good.replace(r#""enum":["danger","primary"],"default":"primary","#, "");
        assert!(errors(&lint(&m(&no_enum))).iter().any(|e| e.contains("needs an enum")));
        let number = good.replace(r#""type":"string","tokens""#, r#""type":"number","tokens""#);
        assert!(errors(&lint(&m(&number))).iter().any(|e| e.contains("a token prop is a string")));
    }

    #[test]
    fn empty_registry_is_an_error() {
        assert!(errors(&lint(&m(r#"{"id":"x","version":"1.0.0","components":{}}"#))).iter().any(|e| e.contains("at least one component")));
    }
}
