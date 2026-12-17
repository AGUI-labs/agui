//! The CLI as agents and scripts use it: document on stdin, one JSON object out, exit code 1 on errors.
use std::io::Write;
use std::process::{Command, Stdio};

fn run(doc: &str, extra: &[&str]) -> (i32, serde_json::Value) {
    let manifest = concat!(env!("CARGO_MANIFEST_DIR"), "/../../registry/minimal-ui/manifest.json");
    let mut child = Command::new(env!("CARGO_BIN_EXE_luna"))
        .args(["check", "-", "--registry", manifest, "--json"])
        .args(extra)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .unwrap();
    child.stdin.take().unwrap().write_all(doc.as_bytes()).unwrap();
    let out = child.wait_with_output().unwrap();
    (out.status.code().unwrap(), serde_json::from_slice(&out.stdout).expect("stdout is one JSON object"))
}

#[test]
fn valid_document_from_stdin() {
    let (code, j) = run(r#"{"specVersion":"1","root":{"kind":"component","name":"Text","props":{"content":"hi"}}}"#, &[]);
    assert_eq!(code, 0);
    assert_eq!(j["ok"], true);
    assert_eq!(j["errors"], 0);
    assert_eq!(j["registry"]["id"], "minimal-ui");
    assert!(j["registry"]["hash"].as_str().unwrap().len() == 64);
    assert_eq!(j["specVersion"], "1");
}

#[test]
fn errors_give_exit_1_and_hints() {
    let (code, j) = run(r#"{"specVersion":"1","root":{"kind":"component","name":"Texxt"}}"#, &[]);
    assert_eq!(code, 1);
    assert_eq!(j["ok"], false);
    assert_eq!(j["errors"], 1);
    assert_eq!(j["diagnostics"][0]["code"], "UI2001");
    assert_eq!(j["diagnostics"][0]["hint"]["didYouMean"], "Text");
}

#[test]
fn broken_json_is_a_diagnostic_not_a_crash() {
    let (code, j) = run(r#"{"specVersion":"1","root":"#, &[]);
    assert_eq!(code, 1);
    assert_eq!(j["diagnostics"][0]["code"], "UI1001");
}

fn registry_check(manifest: &str, examples: Option<&str>) -> (i32, serde_json::Value) {
    let dir = std::env::temp_dir().join(format!("luna-reg-{}-{}", std::process::id(), manifest.len() + examples.map_or(0, |e| e.len())));
    std::fs::create_dir_all(&dir).unwrap();
    std::fs::write(dir.join("m.json"), manifest).unwrap();
    let mut cmd = Command::new(env!("CARGO_BIN_EXE_luna"));
    cmd.args(["registry", "check"]).arg(dir.join("m.json")).arg("--json");
    if let Some(e) = examples {
        std::fs::write(dir.join("e.json"), e).unwrap();
        cmd.arg("--examples").arg(dir.join("e.json"));
    }
    let out = cmd.stderr(Stdio::null()).output().unwrap();
    (out.status.code().unwrap(), serde_json::from_slice(&out.stdout).unwrap())
}

const SMALL: &str = r#"{"id":"r","version":"1.0.0","components":{
  "Text":{"semantics":"Text.","props":{"content":{"type":"string","description":"The text."}},"children":{"allow":"none"}},
  "Stack":{"semantics":"Vertical layout.","children":{"allow":"any"}}}}"#;

#[test]
fn registry_check_passes_a_good_registry_with_examples() {
    let ex = r#"[{"name":"all","doc":{"specVersion":"1","root":{"kind":"component","name":"Stack","children":[{"kind":"component","name":"Text","props":{"content":"hi"}}]}}}]"#;
    let (code, j) = registry_check(SMALL, Some(ex));
    assert_eq!(code, 0, "{j}");
    assert_eq!(j["examplesChecked"], 1);
    assert_eq!(j["registry"]["components"], 2);
}

#[test]
fn registry_check_fails_when_a_component_has_no_example_or_an_example_breaks() {
    let only_text = r#"[{"name":"t","doc":{"specVersion":"1","root":{"kind":"component","name":"Text","props":{"content":"hi"}}}}]"#;
    let (code, j) = registry_check(SMALL, Some(only_text));
    assert_eq!(code, 1);
    assert!(j["findings"].to_string().contains("no example uses this component"));
    let broken = r#"[{"name":"b","code":"{\"specVersion\":\"1\",\"root\":{\"kind\":\"component\",\"name\":\"Texxt\"}}"}]"#;
    let (code, j) = registry_check(SMALL, Some(broken));
    assert_eq!(code, 1);
    assert!(j["findings"].to_string().contains("UI2001"));
}

#[test]
fn registry_check_fails_a_bad_manifest() {
    let (code, j) = registry_check(r#"{"id":"r","version":"1","components":{"Text":{"semantics":"s","props":{"a":{"type":"colour","description":"d"}}}}}"#, None);
    assert_eq!(code, 1);
    assert!(j["findings"].to_string().contains("unknown type 'colour'"));
    assert!(j["findings"].to_string().contains("not major.minor.patch"));
}

#[test]
fn allow_host_blocks_other_servers() {
    let doc = r#"{"specVersion":"1","root":{"kind":"component","name":"Button","props":{"label":"x"},"on":{"press":[{"action":"nav.go","to":"https://evil.example.net/"}]}}}"#;
    let reg = concat!(env!("CARGO_MANIFEST_DIR"), "/../../registry/minimal-ui/manifest.json");
    let run = |extra: &[&str]| {
        let mut c = std::process::Command::new(env!("CARGO_BIN_EXE_luna"));
        c.args(["check", "-", "--registry", reg, "--json"]).args(extra).stdin(std::process::Stdio::piped()).stdout(std::process::Stdio::piped());
        let mut child = c.spawn().unwrap();
        std::io::Write::write_all(child.stdin.as_mut().unwrap(), doc.as_bytes()).unwrap();
        child.wait_with_output().unwrap()
    };
    assert!(run(&[]).status.success());
    assert!(run(&["--allow-host", "evil.example.net"]).status.success());
    let blocked = run(&["--allow-host", "api.example.com", "--allow-host", "*.example.org"]);
    assert_eq!(blocked.status.code(), Some(1));
    assert!(String::from_utf8_lossy(&blocked.stdout).contains("UI4006"));
}

fn tmp(name: &str) -> std::path::PathBuf {
    let d = std::env::temp_dir().join(format!("luna-cli-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&d);
    std::fs::create_dir_all(&d).unwrap();
    d
}
const GOOD: &str = r#"{"specVersion":"1","root":{"kind":"component","name":"Text","props":{"content":"hi"}}}"#;
const BAD: &str = r#"{"specVersion":"1","root":{"kind":"component","name":"Texxt"}}"#;
fn luna(args: &[&str]) -> (i32, String, String) {
    let manifest = concat!(env!("CARGO_MANIFEST_DIR"), "/../../registry/minimal-ui/manifest.json");
    let o = Command::new(env!("CARGO_BIN_EXE_luna")).args(args).args(["--registry", manifest]).output().unwrap();
    (o.status.code().unwrap(), String::from_utf8_lossy(&o.stdout).into(), String::from_utf8_lossy(&o.stderr).into())
}

#[test]
fn build_dir_writes_an_artifact_per_document() {
    let d = tmp("build-ok");
    std::fs::write(d.join("a.json"), GOOD).unwrap();
    std::fs::write(d.join("b.json"), GOOD).unwrap();
    let out = d.join("out");
    let (code, stdout, _) = luna(&["build", "--dir", d.to_str().unwrap(), "--out", out.to_str().unwrap(), "--strip"]);
    assert_eq!(code, 0, "{stdout}");
    assert!(stdout.contains("ok  a") && stdout.contains("ok  b"), "{stdout}");
    let art: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(out.join("a.artifact.json")).unwrap()).unwrap();
    assert!(art["contentHash"].is_string());
    assert!(out.join("b.artifact.json").exists());
}

#[test]
fn dir_mode_reports_every_failure_and_still_checks_the_rest() {
    let d = tmp("mixed");
    std::fs::write(d.join("a_bad.json"), BAD).unwrap();
    std::fs::write(d.join("b_good.json"), GOOD).unwrap();
    let out = d.join("out");
    let (code, stdout, stderr) = luna(&["build", "--dir", d.to_str().unwrap(), "--out", out.to_str().unwrap()]);
    assert_eq!(code, 1, "{stdout}");
    assert!(stdout.contains("FAIL a_bad") && stdout.contains("ok  b_good"), "{stdout}");
    assert!(stdout.contains("UI2001"), "the error is shown: {stdout}");
    assert!(stderr.contains("2 document(s), 1 failed"), "{stderr}");
    assert!(!out.join("a_bad.artifact.json").exists(), "nothing written for a failed document");
    assert!(out.join("b_good.artifact.json").exists());
}

#[test]
fn check_dir_writes_nothing() {
    let d = tmp("check");
    std::fs::write(d.join("a.json"), GOOD).unwrap();
    let (code, _, _) = luna(&["check", "--dir", d.to_str().unwrap()]);
    assert_eq!(code, 0);
    assert_eq!(std::fs::read_dir(&d).unwrap().count(), 1);
}

#[test]
fn build_dir_without_out_and_empty_folders_are_usage_errors() {
    let d = tmp("usage");
    let (code, _, err) = luna(&["build", "--dir", d.to_str().unwrap()]);
    assert_eq!(code, 2);
    assert!(err.contains("--out"), "{err}");
    let (code, _, err) = luna(&["check", "--dir", d.to_str().unwrap()]);
    assert_eq!(code, 2);
    assert!(err.contains("no .json documents"), "{err}");
}

#[test]
fn registry_check_compiles_each_composite_once_and_finds_a_template_that_does_not_fit() {
    // Text has `content`, not `text`: the template is wrong, and only using the composite shows it
    let wrong = r#"{"id":"r","version":"1.0.0","components":{
      "Text":{"semantics":"Text.","props":{"content":{"type":"string","required":true,"description":"The text."}},"children":{"allow":"none"}},
      "Note":{"semantics":"A note.","props":{"body":{"type":"string","required":true,"description":"Words."}},"children":{"allow":"none"},
        "template":{"kind":"component","name":"Text","props":{"text":{"bind":"props.body"}}}}}}"#;
    let (code, j) = registry_check(wrong, None);
    assert_eq!(code, 1, "{j}");
    let msg = j["findings"].as_array().unwrap().iter().map(|f| f["message"].as_str().unwrap().to_string()).collect::<Vec<_>>().join(" | ");
    assert!(msg.contains("used once it does not compile") && msg.contains("UI2004"), "{msg}");
    let right = wrong.replace(r#""props":{"text":{"bind":"props.body"}}"#, r#""props":{"content":{"bind":"props.body"}}"#);
    let (code, j) = registry_check(&right, None);
    assert_eq!(code, 0, "{j}");
}

#[test]
fn luna_ui_registry_composites_build_and_render_to_native_html() {
    let root = concat!(env!("CARGO_MANIFEST_DIR"), "/../..");
    let d = tmp("composites");
    let art = d.join("plans.artifact.json");
    let o = Command::new(env!("CARGO_BIN_EXE_luna"))
        .args(["build", &format!("{root}/registry/luna-ui/examples/plans.json"), "--registry", &format!("{root}/registry/luna-ui/manifest.json"), "-o"])
        .arg(&art)
        .output()
        .unwrap();
    assert_eq!(o.status.code(), Some(0), "{}", String::from_utf8_lossy(&o.stderr));
    let artifact: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(&art).unwrap()).unwrap();
    let names: Vec<&str> = artifact["nodes"].as_array().unwrap().iter().filter_map(|n| n["name"].as_str()).collect();
    for composite in ["PricingCard", "MetricCard", "FormField", "SearchField", "ProfileCard"] {
        assert!(!names.contains(&composite), "{composite} must be expanded away");
    }
    let o = Command::new(env!("CARGO_BIN_EXE_luna")).args(["ssr"]).arg(&art).output().unwrap();
    let html = String::from_utf8_lossy(&o.stdout);
    assert_eq!(o.status.code(), Some(0));
    assert!(html.contains("Unlimited projects") && html.contains("Go Pro") && html.contains("Ada Lovelace") && html.contains("class=\"card\""), "{html}");
}
