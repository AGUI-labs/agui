//! The Luna compiler for JavaScript hosts (browsers, Node): the same `compile` the CLI runs, with the registry manifest passed in as text.
//! `check` returns the report `luna check --json` prints, plus the artifact when there are no errors.
use luna_registry::{InMemory, Manifest};

/// `manifest` is the registry manifest JSON text. Returns a JSON string: {ok, errors, warnings, specVersion, registry, diagnostics, artifact?}.
/// A manifest that cannot be read gives {ok:false, error:"..."}: it is the host's mistake, not the document's.
pub fn check_json(doc: &str, manifest: &str, strip: bool) -> String {
    match Manifest::from_str(manifest) {
        Err(e) => serde_json::json!({ "ok": false, "error": e }).to_string(),
        Ok(m) => {
            let info = serde_json::json!({ "id": m.id, "version": m.version, "hash": m.hash });
            luna_compiler::compile(doc, &InMemory(m)).report(info, true, strip).to_string()
        }
    }
}

#[cfg(feature = "wasm")]
mod bindings {
    use wasm_bindgen::prelude::*;
    #[wasm_bindgen]
    pub fn check(doc: &str, manifest: &str, strip: bool) -> String {
        super::check_json(doc, manifest, strip)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    const MANIFEST: &str = include_str!("../../../registry/minimal-ui/manifest.json");

    #[test]
    fn valid_document_has_artifact() {
        let r: serde_json::Value = serde_json::from_str(&check_json(r#"{"specVersion":"1","root":{"kind":"component","name":"Text","props":{"content":"hi"}}}"#, MANIFEST, true)).unwrap();
        assert_eq!(r["ok"], true);
        assert_eq!(r["registry"]["id"], "minimal-ui");
        assert!(r["artifact"]["nodes"].as_array().unwrap().len() >= 1);
    }

    #[test]
    fn errors_have_hints_and_no_artifact() {
        let r: serde_json::Value = serde_json::from_str(&check_json(r#"{"specVersion":"1","root":{"kind":"component","name":"Texxt"}}"#, MANIFEST, true)).unwrap();
        assert_eq!(r["ok"], false);
        assert_eq!(r["diagnostics"][0]["hint"]["didYouMean"], "Text");
        assert!(r.get("artifact").is_none());
    }

    #[test]
    fn same_artifact_as_the_cli_path() {
        // determinism across entry points: the artifact hash must not depend on who called the compiler
        let doc = r#"{"specVersion":"1","root":{"kind":"component","name":"Text","props":{"content":"hi"}}}"#;
        let a: serde_json::Value = serde_json::from_str(&check_json(doc, MANIFEST, false)).unwrap();
        let m = Manifest::from_str(MANIFEST).unwrap();
        let direct = luna_compiler::compile(doc, &InMemory(m)).artifact.unwrap();
        assert_eq!(a["artifact"]["contentHash"], direct.content_hash);
    }

    #[test]
    fn bad_manifest_is_reported() {
        let r: serde_json::Value = serde_json::from_str(&check_json("{}", "not json", false)).unwrap();
        assert_eq!(r["ok"], false);
        assert!(r["error"].as_str().unwrap().contains("manifest"));
    }
}
