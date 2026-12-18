//! Runs every fixture in tests/conformance/*.json. Fixture: { name, expect: [codes], input | raw }.
//! These fixtures are the contract other implementations (runtime validators, SDKs) must also pass.
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use std::path::PathBuf;

fn root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..")
}

fn registry() -> InMemory {
    InMemory(Manifest::load(&root().join("registry/minimal-ui/manifest.json")).unwrap())
}

#[test]
fn conformance_fixtures() {
    let reg = registry();
    let mut files: Vec<_> = std::fs::read_dir(root().join("tests/conformance")).unwrap().map(|e| e.unwrap().path()).collect();
    files.sort();
    assert!(files.len() >= 10, "fixtures missing");
    let mut failures = vec![];
    for f in &files {
        let fx: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(f).unwrap()).unwrap();
        let src = match fx.get("raw") {
            Some(r) => r.as_str().unwrap().to_string(),
            None => fx["input"].to_string(),
        };
        let mut expect: Vec<String> = fx["expect"].as_array().unwrap().iter().map(|c| c.as_str().unwrap().to_string()).collect();
        expect.sort();
        let res = compile(&src, &reg);
        let mut got: Vec<String> = res.diagnostics.iter().filter(|d| d.is_error()).map(|d| d.code.clone()).collect();
        got.sort();
        // warnings are only compared when the fixture lists them under "warnings"
        if let Some(w) = fx.get("warnings") {
            let mut want: Vec<String> = w.as_array().unwrap().iter().map(|c| c.as_str().unwrap().to_string()).collect();
            want.sort();
            let mut have: Vec<String> = res.diagnostics.iter().filter(|d| !d.is_error()).map(|d| d.code.clone()).collect();
            have.sort();
            if have != want {
                failures.push(format!("{}: expected warnings {want:?}, got {have:?}", f.file_name().unwrap().to_string_lossy()));
            }
        }
        if got != expect {
            failures.push(format!("{}: expected {expect:?}, got {got:?}", f.file_name().unwrap().to_string_lossy()));
        }
        assert_eq!(res.artifact.is_some(), expect.is_empty(), "artifact presence mismatch in {f:?}");
    }
    assert!(failures.is_empty(), "\n{}", failures.join("\n"));
}

#[test]
fn same_input_same_artifact() {
    let reg = registry();
    let src = std::fs::read_to_string(root().join("spec/examples/counter.json")).unwrap();
    let a = compile(&src, &reg).artifact.unwrap();
    let b = compile(&src, &reg).artifact.unwrap();
    assert_eq!(a.content_hash, b.content_hash);
    assert_eq!(serde_json::to_string(&a).unwrap(), serde_json::to_string(&b).unwrap());
}

#[test]
fn defaults_are_inlined_and_pinned() {
    let reg = registry();
    let src = std::fs::read_to_string(root().join("spec/examples/counter.json")).unwrap();
    let a = compile(&src, &reg).artifact.unwrap();
    let stack = a.nodes.iter().find(|n| n.name.as_deref() == Some("Stack")).unwrap();
    assert_eq!(stack.props["gap"], "md"); // default from the manifest
    assert!(a.pins.registry["minimal-ui"].starts_with("0.1.0#sha256:"));
}
