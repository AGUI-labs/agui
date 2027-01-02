//! The CLI as agents and scripts use it: document on stdin, one JSON object out, exit code 1 on errors.
use std::io::Write;
use std::path::Path;
use std::process::{Command, Stdio};

fn run(doc: &str, extra: &[&str]) -> (i32, serde_json::Value) {
    let manifest = concat!(env!("CARGO_MANIFEST_DIR"), "/../../registry/minimal-ui/manifest.json");
    let mut child = Command::new(env!("CARGO_BIN_EXE_agui"))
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
    let dir = std::env::temp_dir().join(format!("agui-reg-{}-{}", std::process::id(), manifest.len() + examples.map_or(0, |e| e.len())));
    std::fs::create_dir_all(&dir).unwrap();
    std::fs::write(dir.join("m.json"), manifest).unwrap();
    let mut cmd = Command::new(env!("CARGO_BIN_EXE_agui"));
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
        let mut c = std::process::Command::new(env!("CARGO_BIN_EXE_agui"));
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

/// A port nobody uses now. Never the same one twice: the tests run side by side, and one could reach the server of another.
fn free_port() -> u16 {
    static GIVEN: std::sync::Mutex<Vec<u16>> = std::sync::Mutex::new(Vec::new());
    let mut given = GIVEN.lock().unwrap();
    loop {
        let port = std::net::TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port();
        if !given.contains(&port) {
            given.push(port);
            return port;
        }
    }
}
fn tmp(name: &str) -> std::path::PathBuf {
    let d = std::env::temp_dir().join(format!("agui-cli-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&d);
    std::fs::create_dir_all(&d).unwrap();
    d
}
const GOOD: &str = r#"{"specVersion":"1","root":{"kind":"component","name":"Text","props":{"content":"hi"}}}"#;
const BAD: &str = r#"{"specVersion":"1","root":{"kind":"component","name":"Texxt"}}"#;
fn agui(args: &[&str]) -> (i32, String, String) {
    let manifest = concat!(env!("CARGO_MANIFEST_DIR"), "/../../registry/minimal-ui/manifest.json");
    let o = Command::new(env!("CARGO_BIN_EXE_agui")).args(args).args(["--registry", manifest]).output().unwrap();
    (o.status.code().unwrap(), String::from_utf8_lossy(&o.stdout).into(), String::from_utf8_lossy(&o.stderr).into())
}

#[test]
fn build_dir_writes_an_artifact_per_document() {
    let d = tmp("build-ok");
    std::fs::write(d.join("a.json"), GOOD).unwrap();
    std::fs::write(d.join("b.json"), GOOD).unwrap();
    let out = d.join("out");
    let (code, stdout, _) = agui(&["build", "--dir", d.to_str().unwrap(), "--out", out.to_str().unwrap(), "--strip"]);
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
    let (code, stdout, stderr) = agui(&["build", "--dir", d.to_str().unwrap(), "--out", out.to_str().unwrap()]);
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
    let (code, _, _) = agui(&["check", "--dir", d.to_str().unwrap()]);
    assert_eq!(code, 0);
    assert_eq!(std::fs::read_dir(&d).unwrap().count(), 1);
}

#[test]
fn build_dir_without_out_and_empty_folders_are_usage_errors() {
    let d = tmp("usage");
    let (code, _, err) = agui(&["build", "--dir", d.to_str().unwrap()]);
    assert_eq!(code, 2);
    assert!(err.contains("--out"), "{err}");
    let (code, _, err) = agui(&["check", "--dir", d.to_str().unwrap()]);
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

// ---- a project made by `agui init`: agui test, agui build, agui dev ----

/// A fresh project in a temp folder.
fn project(name: &str) -> std::path::PathBuf {
    let d = tmp(name);
    let o = Command::new(env!("CARGO_BIN_EXE_agui")).args(["init", "app"]).current_dir(&d).output().unwrap();
    assert!(o.status.success(), "{}", String::from_utf8_lossy(&o.stderr));
    d.join("app")
}
fn agui_in(dir: &std::path::Path, args: &[&str]) -> (i32, String, String) {
    let o = Command::new(env!("CARGO_BIN_EXE_agui")).args(args).current_dir(dir).output().unwrap();
    (o.status.code().unwrap(), String::from_utf8_lossy(&o.stdout).into(), String::from_utf8_lossy(&o.stderr).into())
}

#[test]
fn test_passes_a_new_project_and_runs_its_first_screen() {
    let d = project("test-ok");
    let (code, out, err) = agui_in(&d, &["test"]);
    assert_eq!(code, 0, "{out}{err}");
    assert!(out.contains("ok   src/pages/layout.json compiles against solidui@") && out.contains("ok   src/pages/index.json (/) runs: the runtime built the first screen") && out.contains("ok   src/pages/about.json (/about) runs"), "{out}");
    assert!(err.contains("9 passed, 0 failed"), "{err}");
}

#[test]
fn test_fails_on_an_error_and_on_a_warning() {
    let d = project("test-bad");
    let ui = std::fs::read_to_string(d.join("src/pages/index.json")).unwrap();
    std::fs::write(d.join("src/pages/index.json"), ui.replace(r#""name": "Button""#, r#""name": "Buton""#)).unwrap();
    let (code, out, _) = agui_in(&d, &["test"]);
    assert_eq!(code, 1);
    assert!(out.contains("UI2001") && out.contains("FAIL src/pages/index.json (/)") && out.contains("skip src/pages/index.json (/) runs") && out.contains("ok   src/pages/about.json (/about) runs"), "{out}");
    // a warning only (state shown but never changed): still a failure for agui test, while agui check passes
    let warn = ui.replace(",\n            \"on\": { \"press\": [{ \"action\": \"state.update\", \"target\": \"count\", \"op\": \"inc\" }] }", "");
    assert_ne!(warn, ui, "the template changed: update this test");
    std::fs::write(d.join("src/pages/index.json"), &warn).unwrap();
    assert_eq!(agui_in(&d, &["check", "src/pages/index.json"]).0, 0);
    let (code, out, _) = agui_in(&d, &["test"]);
    assert_eq!(code, 1, "{out}");
    assert!(out.contains("0 error(s), 1 warning(s)") && out.contains("ok   src/pages/index.json (/) runs"), "{out}");
}

#[test]
fn pages_route_by_file_take_the_layout_and_check_their_links() {
    let d = project("pages");
    // a page in a folder: its address is its path; it uses Layout from pages/layout.json without defining it
    std::fs::create_dir_all(d.join("src/pages/docs")).unwrap();
    let page = r#"{ "specVersion": "1", "root": { "kind": "component", "name": "Layout", "children": [
        { "kind": "component", "name": "Navbar", "props": { "brand": "Docs", "links": [{ "label": "Pricing", "href": "/pricing" }], "actionLabel": "Home", "actionHref": "/" } },
        { "kind": "component", "name": "Button", "props": { "label": "About" }, "on": { "press": [{ "action": "nav.go", "to": "/abuot" }] } } ] } }"#;
    std::fs::write(d.join("src/pages/docs/start.json"), page).unwrap();
    let (code, out, _) = agui_in(&d, &["check", "src/pages/docs/start.json", "--json"]);
    assert_eq!(code, 1, "{out}");
    let rep: serde_json::Value = serde_json::from_str(&out).unwrap();
    let diags = rep["diagnostics"].as_array().unwrap();
    assert!(diags.iter().all(|x| x["code"] == "UI4010"), "only the two links are wrong, Layout is known: {out}");
    assert_eq!(diags.len(), 2, "{out}");
    assert_eq!(diags[1]["pointer"], "/root/children/1/on/press/0/to");
    assert_eq!(diags[1]["hint"]["didYouMean"], "/about");
    assert_eq!(diags[0]["pointer"], "/root/children/0/props/links/0/href");
    assert_eq!(diags[0]["hint"]["allowed"], serde_json::json!(["/", "/about", "/docs/start", "/todos", "/users"]));
    // links to the page's own anchors, other sites and files are not page links
    let fixed = page.replace("/pricing", "/about#team").replace("/abuot", "https://example.com/x");
    std::fs::write(d.join("src/pages/docs/start.json"), fixed).unwrap();
    // another site must be in agui.json's allowHosts, in check as in build
    assert_eq!(agui_in(&d, &["check", "src/pages/docs/start.json"]).0, 1);
    assert_eq!(agui_in(&d, &["check", "src/pages/docs/start.json", "--allow-host", "example.com"]).0, 0);
    // the flags count for the whole project too: the starter's footer links to GitHub
    assert_eq!(agui_in(&d, &["build", "--allow-host", "example.com"]).0, 0);
    for cmd in ["build", "test"] {
        let (code, out, err) = agui_in(&d, &[cmd, "--deny-external"]);
        assert!(code != 0 && format!("{out}{err}").contains("UI4006"), "{cmd}: {out}{err}");
    }
    assert_eq!(agui_in(&d, &["build", "--allow-host=example.com"]).0, 0);
    // a text in place of the list is an error, not "any server"
    let conf = std::fs::read_to_string(d.join("agui.json")).unwrap();
    let mut wrong: serde_json::Value = serde_json::from_str(&conf).unwrap();
    wrong["allowHosts"] = "github.com".into();
    std::fs::write(d.join("agui.json"), wrong.to_string()).unwrap();
    for args in [&["build"][..], &["test"], &["check", "src/pages/index.json"]] {
        let (code, out, err) = agui_in(&d, args);
        assert!(code != 0 && format!("{out}{err}").contains("must be a list of servers"), "{args:?}: {out}{err}");
    }
    std::fs::write(d.join("agui.json"), conf).unwrap();
    // a name that cannot be an address is refused with the reason
    std::fs::write(d.join("src/pages/About Us.json"), page).unwrap();
    let (code, _, err) = agui_in(&d, &["test"]);
    assert_eq!(code, 2);
    assert!(err.contains("lower-case letters, digits and '-'"), "{err}");
    std::fs::remove_file(d.join("src/pages/About Us.json")).unwrap();
    // a class from src/styles.css may be used on an element; a misspelt one is UI2016 with the class it meant
    let styled = r#"{ "specVersion": "1", "root": { "kind": "component", "name": "Layout", "children": [
        { "kind": "element", "tag": "div", "props": { "class": "panel flex gap-2" } },
        { "kind": "element", "tag": "div", "props": { "class": "panle" } } ] } }"#;
    std::fs::write(d.join("src/pages/styled.json"), styled).unwrap();
    let (code, out, _) = agui_in(&d, &["check", "src/pages/styled.json", "--json"]);
    let rep: serde_json::Value = serde_json::from_str(&out).unwrap();
    assert_eq!(code, 1, "{out}");
    assert_eq!(rep["diagnostics"].as_array().unwrap().len(), 1, "{out}");
    assert_eq!(rep["diagnostics"][0]["code"], "UI2016");
    assert_eq!(rep["diagnostics"][0]["hint"]["didYouMean"], "panel");
    // a project from before src/ (pages/ at the top) still works
    let old = tmp("pages-old");
    std::fs::rename(d.join("src/pages"), old.join("pages")).unwrap();
    std::fs::rename(d.join("registry"), old.join("registry")).unwrap();
    std::fs::rename(d.join("src"), old.join("src")).unwrap();
    std::fs::write(old.join("agui.json"), r#"{ "registry": "registry/manifest.json", "out": "dist" }"#).unwrap();
    std::fs::remove_file(old.join("pages/styled.json")).unwrap();
    std::fs::remove_file(old.join("pages/docs/start.json")).unwrap();
    let (code, out, err) = agui_in(&old, &["test"]);
    assert_eq!(code, 0, "{out}{err}");
    assert!(out.contains("ok   pages/about.json (/about) runs"), "{out}");
}

#[test]
fn shared_components_state_and_api_reach_the_pages_that_use_them() {
    let d = project("shared");
    // a page uses PageHeader (src/components), the global todos (src/state) and the users API (src/api) without declaring them
    let page = r#"{ "specVersion": "1", "root": { "kind": "component", "name": "Layout", "children": [
        { "kind": "component", "name": "PageHeader", "props": { "title": "Mixed" } },
        { "kind": "component", "name": "Text", "props": { "text": { "fn": "concat", "args": [{ "fn": "length", "args": [{ "bind": "state.todos" }] }, " todos"] } } },
        { "kind": "component", "name": "Button", "props": { "label": "Reload users" }, "on": { "press": [{ "action": "resource.refetch", "resource": "users" }] } },
        { "kind": "component", "name": "Table", "props": { "columns": [{ "key": "name", "label": "Name" }], "rows": { "bind": "state.users" } } } ] } }"#;
    std::fs::write(d.join("src/pages/mixed.json"), page).unwrap();
    let (code, out, err) = agui_in(&d, &["check", "src/pages/mixed.json"]);
    assert_eq!(code, 0, "{out}{err}");
    // the about page uses none of them: it gets no API (no request) and no global state
    let (code, out, _) = agui_in(&d, &["build"]);
    assert_eq!(code, 0, "{out}");
    let about: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(d.join("dist/pages/about.artifact.json")).unwrap()).unwrap();
    assert!(about["state"].get("todos").is_none() && about["state"].get("users").is_none(), "{}", about["state"]);
    let mixed: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(d.join("dist/pages/mixed.artifact.json")).unwrap()).unwrap();
    assert!(mixed["state"].get("todos").is_some() && mixed["state"].get("users").is_some(), "{}", mixed["state"]);
    // a mistake in a shared file names the file
    let api = std::fs::read_to_string(d.join("src/api/users.json")).unwrap();
    std::fs::write(d.join("src/api/users.json"), api.replace(r#""into": "users""#, r#""inot": "users""#)).unwrap();
    let (code, out, _) = agui_in(&d, &["check", "src/pages/mixed.json"]);
    assert_eq!(code, 1);
    assert!(out.contains("UI1014") && out.contains("(in src/api/users.json)") && out.contains("/resources/users/inot"), "{out}");
    std::fs::write(d.join("src/api/users.json"), &api).unwrap();
    // a link in a shared component to a page that does not exist fails agui test, named by its file
    let comp = std::fs::read_to_string(d.join("src/components/page-header.json")).unwrap();
    std::fs::write(d.join("src/components/page-header.json"), comp.replace(r#"{ "bind": "props.subtitle" } } }"#, r#"{ "bind": "props.subtitle" } } }, { "kind": "component", "name": "Breadcrumb", "props": { "items": [{ "label": "Home", "href": "/hom" }] } }"#)).unwrap();
    let (code, out, _) = agui_in(&d, &["test"]);
    assert_eq!(code, 1, "{out}");
    assert!(out.contains("FAIL src/components/page-header.json") && out.contains("UI4010"), "{out}");
}

#[test]
fn build_in_a_project_writes_a_site_and_needs_no_arguments() {
    let d = project("site");
    let (code, _, err) = agui_in(&d, &["build"]);
    assert_eq!(code, 0, "{err}");
    // the runtime and the kit are in a folder named by their version (dist/agui/v-xxxxxxxxxx), so a browser keeps them for good
    let v = asset_version(&d.join("dist"));
    for f in ["index.html", "about/index.html", "todos/index.html", "users/index.html", "routes.json", "logo.png", "styles.css", "pages/index.artifact.json", "pages/about.artifact.json", "agui/icon.png"] {
        assert!(d.join("dist").join(f).is_file(), "dist/{f} is missing");
    }
    for f in ["index.mjs", "mount.mjs", "src/host.js", "pkg-esm/agui_runtime.js", "pkg-esm/agui_runtime_bg.wasm", "native.css", "kit/agui-kit.js", "kit/agui-kit.css"] {
        assert!(d.join("dist/agui").join(&v).join(f).is_file(), "dist/agui/{v}/{f} is missing");
    }
    // no font files: the page uses the computer's fonts until the project adds its own
    assert!(!d.join("dist/fonts").exists(), "dist/fonts should not be written");
    let page = std::fs::read_to_string(d.join("dist/index.html")).unwrap();
    assert!(page.contains(&format!("\"/agui/{v}/mount.mjs\"")) && page.contains("/routes.json") && !page.contains("__agui/"), "the built page has no dev part");
    // every route has the same page, but for what it asks for at once: its own artifact and the components it draws
    let about = std::fs::read_to_string(d.join("dist/about/index.html")).unwrap();
    let no_preload = |p: &str| p.lines().filter(|l| !l.starts_with("<link rel=\"preload\"") && !l.starts_with("<link rel=\"modulepreload\"") && !l.starts_with("<div id=\"app\"") && !l.starts_with("<noscript>")).collect::<Vec<_>>().join("\n");
    let body = |p: &str| p.split_once("<link rel=\"icon\"").map(|(_, b)| no_preload(b)).unwrap();
    assert_eq!(body(&about), body(&page), "every route has the same page");
    // but for its own title, description and words
    assert!(page.contains("<title>App</title>") && about.contains("<title>About | App</title>") && about.contains("<meta name=\"description\" content=\"How this site is made"), "{about}");
    assert!(!page.contains("<link rel=\"canonical\"") && !page.contains("<meta property=\"og:url\""), "no address without agui.json's url");
    assert!(page.contains("<link rel=\"preload\" href=\"/pages/index.artifact.json\" as=\"fetch\" crossorigin>") && about.contains("href=\"/pages/about.artifact.json\""), "{about}");
    assert!(page.contains(&format!("<link rel=\"modulepreload\" href=\"/agui/{v}/mount.mjs\">")) && page.contains(&format!("<link rel=\"stylesheet\" href=\"/agui/{v}/kit/agui-kit.css\">")));
    let routes: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(d.join("dist/routes.json")).unwrap()).unwrap();
    assert_eq!(routes, serde_json::json!({"routes": {"/": "pages/index.artifact.json", "/about": "pages/about.artifact.json", "/todos": "pages/todos.artifact.json", "/users": "pages/users.artifact.json"}, "sharedState": ["todos"], "meta": routes["meta"]}));
    assert_eq!(routes["meta"]["/todos"]["title"], "Todos | App");
    assert!(std::fs::read_to_string(d.join("dist/styles.css")).unwrap().contains(".panel"), "the project's CSS is in the site");
    assert_eq!(std::fs::read(d.join("dist/logo.png")).unwrap(), std::fs::read(d.join("public/logo.png")).unwrap(), "public/ is copied as it is");
    let art: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(d.join("dist/pages/index.artifact.json")).unwrap()).unwrap();
    assert!(art.pointer("/pins/registry/solidui").is_some(), "a new project uses solidUI's design system");
    // the wasm in the site is the one in packages/web
    let wasm = std::fs::read(concat!(env!("CARGO_MANIFEST_DIR"), "/../../packages/web/pkg-esm/agui_runtime_bg.wasm")).unwrap();
    assert_eq!(std::fs::read(d.join("dist/agui").join(&v).join("pkg-esm/agui_runtime_bg.wasm")).unwrap(), wasm);
    // a folder of an older version goes at the next build
    std::fs::create_dir_all(d.join("dist/agui/v-0123456789")).unwrap();
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    assert!(!d.join("dist/agui/v-0123456789").exists() && d.join("dist/agui").join(&v).is_dir());
    // a broken document writes nothing and says so
    std::fs::remove_dir_all(d.join("dist")).unwrap();
    std::fs::write(d.join("src/pages/index.json"), BAD).unwrap();
    let (code, _, err) = agui_in(&d, &["build"]);
    assert_eq!(code, 1);
    assert!(err.contains("Nothing written") && !d.join("dist/index.html").exists(), "{err}");
    // outside a project, build still needs a document
    let (code, _, err) = agui_in(&tmp("no-project"), &["build"]);
    assert_eq!(code, 2);
    assert!(err.contains("missing document path"), "{err}");
}

#[test]
fn a_page_has_its_own_title_description_and_picture() {
    let d = project("head");
    let about = std::fs::read_to_string(d.join("src/pages/about.json")).unwrap();
    let with_meta = |m: &str| {
        let mut v: serde_json::Value = serde_json::from_str(&about).unwrap();
        v["meta"] = serde_json::from_str(m).unwrap();
        std::fs::write(d.join("src/pages/about.json"), v.to_string()).unwrap();
    };
    let layout = d.join("src/pages/layout.json");
    let mut l: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(&layout).unwrap()).unwrap();
    l["meta"] = serde_json::json!({"title": "My site", "description": "From the layout", "image": "/logo.png"});
    std::fs::write(&layout, l.to_string()).unwrap();
    // the page's own title wins and is escaped; what it leaves out comes from the layout
    with_meta(r#"{"title": "Tea & <b>\"cake\"</b></title><script>alert(1)</script>"}"#);
    let (code, out, err) = agui_in(&d, &["build"]);
    assert_eq!(code, 0, "{out}{err}");
    assert!(err.contains("agui.json says where the site is"), "{err}");
    let html = std::fs::read_to_string(d.join("dist/about/index.html")).unwrap();
    assert!(html.contains("<title>Tea &amp; &lt;b&gt;&quot;cake&quot;&lt;/b&gt;&lt;/title&gt;&lt;script&gt;") && !html.contains("<script>alert(1)"), "{html}");
    assert!(html.contains(r#"<meta name="description" content="From the layout">"#) && html.contains(r#"<meta property="og:image" content="/logo.png">"#), "{html}");
    // with the site's address, a shared link gets whole addresses
    let cfg = std::fs::read_to_string(d.join("agui.json")).unwrap();
    std::fs::write(d.join("agui.json"), cfg.replacen('{', r#"{ "url": "https://shop.example.com/","#, 1)).unwrap();
    let (code, _, err) = agui_in(&d, &["build"]);
    assert!(code == 0 && !err.contains("note:"), "{err}");
    let html = std::fs::read_to_string(d.join("dist/about/index.html")).unwrap();
    assert!(html.contains(r#"content="https://shop.example.com/logo.png""#) && html.contains(r#"<link rel="canonical" href="https://shop.example.com/about">"#), "{html}");
    // an address that is not one is refused
    std::fs::write(d.join("agui.json"), cfg.replacen('{', r#"{ "url": "shop.example.com","#, 1)).unwrap();
    let (code, _, err) = agui_in(&d, &["build"]);
    assert!(code == 2 && err.contains("\"url\" must be the site's address"), "{code} {err}");
    std::fs::write(d.join("agui.json"), &cfg).unwrap();
    // mistakes: a typing mistake, a binding, a picture that is not there
    std::fs::write(d.join("public/two words.png"), "x").unwrap();
    std::fs::write(d.join("public/.hidden.png"), "x").unwrap();
    for (m, ptr) in [("[]", "/meta"), (r#""About""#, "/meta"), (r#"{"image": "/Logo.png"}"#, "/meta/image"), (r#"{"image": "/../public/logo.png"}"#, "/meta/image"), (r#"{"image": "/.hidden.png"}"#, "/meta/image"), (r#"{"image": "/two words.png"}"#, "/meta/image"), (r#"{"image": "https://"}"#, "/meta/image"), (r#"{"image": "https://a b/c.png"}"#, "/meta/image"), (r#"{"title": {"bind": "state.x"}}"#, "/meta/title"), (r#"{"title": " "}"#, "/meta/title"), (r#"{"image": "/none.png"}"#, "/meta/image"), (r#"{"image": "logo.png"}"#, "/meta/image")] {
        with_meta(m);
        let (code, out, _) = agui_in(&d, &["check", "src/pages/about.json", "--json"]);
        let rep: serde_json::Value = serde_json::from_str(&out).unwrap();
        assert!(code == 1 && rep["diagnostics"][0]["code"] == "UI4011" && rep["diagnostics"][0]["pointer"] == ptr, "{m}: {out}");
        assert_eq!(agui_in(&d, &["build"]).0, 1, "{m}");
    }
    // a key that looks misspelled is a warning: the site still builds
    for k in ["titel", "Title", "imege", "desciption", "tittle", "titl", "imge"] {
        with_meta(&format!(r#"{{"{k}": "x"}}"#));
        let (code, out, _) = agui_in(&d, &["check", "src/pages/about.json", "--json"]);
        let rep: serde_json::Value = serde_json::from_str(&out).unwrap();
        assert!(code == 0 && rep["diagnostics"][0]["code"] == "UI4011" && rep["diagnostics"][0]["severity"] == "warning", "{k}: {out}");
        assert_eq!(agui_in(&d, &["build"]).0, 0, "{k}");
    }
    // other keys of meta stay free
    with_meta(r#"{"title": "About", "image": "/logo.png?v=2", "author": "Me", "registry": "registry/manifest.json", "time": 1, "site": 1, "file": 1, "table": 1, "page": 1, "age": 1, "tile": 1, "titles": [], "images": []}"#);
    let (code, out, _) = agui_in(&d, &["test"]);
    assert_eq!(code, 0, "{out}");
}

#[test]
fn the_site_address_is_a_real_one_and_check_says_so() {
    let d = project("site-url");
    let cfg = std::fs::read_to_string(d.join("agui.json")).unwrap();
    for (url, ok) in [("https://shop.example.com", true), ("http://localhost:4400", true), ("https://example.com/shop/", true), ("https://", false), ("https:///x", false), ("https://me:pw@example.com", false), (r"https://a\\b", false), ("https://.x", false), ("https://a.com?x=1", false), ("http://[::1]:8080", true), ("https://[/a", false), ("https://a..b", false), ("https://a,b", false), ("https://a:b", false), ("https://a.com:99999", false), ("https://a.com/..", false)] {
        std::fs::write(d.join("agui.json"), cfg.replacen('{', &format!(r#"{{ "url": "{url}","#), 1)).unwrap();
        let (code, out, err) = agui_in(&d, &["check", "src/pages/index.json"]);
        assert_eq!(code, if ok { 0 } else { 2 }, "{url}: {out}{err}");
        assert!(ok || err.contains("\"url\" must be the site's address"), "{url}: {err}");
    }
}

#[test]
fn a_project_with_one_document_has_a_head_and_a_public_folder() {
    let d = tmp("one-document");
    std::fs::create_dir_all(d.join("public")).unwrap();
    std::fs::write(d.join("public/share.png"), "png").unwrap();
    std::fs::write(d.join("public/index.html"), "not this one").unwrap();
    let reg = concat!(env!("CARGO_MANIFEST_DIR"), "/../../vendor/solidui/manifest.json");
    std::fs::write(d.join("agui.json"), serde_json::json!({"document": "app.json", "registry": reg, "out": "dist/app.artifact.json"}).to_string()).unwrap();
    let doc = |image: &str| std::fs::write(d.join("app.json"), serde_json::json!({"specVersion": "1", "meta": {"title": "One", "image": image}, "root": {"kind": "component", "name": "Text", "props": {"text": "hi"}}}).to_string()).unwrap();
    doc("/none.png");
    let (code, out, err) = agui_in(&d, &["check", "app.json", "--registry", reg]);
    assert!(code == 1 && out.contains("UI4011"), "{out}{err}");
    doc("/share.png");
    let (code, out, err) = agui_in(&d, &["build"]);
    assert_eq!(code, 0, "{out}{err}");
    assert!(err.contains("agui.json says where the site is"), "{err}");
    assert!(std::fs::read_to_string(d.join("dist/index.html")).unwrap().contains("<title>One</title>"));
    assert_eq!(std::fs::read_to_string(d.join("dist/share.png")).unwrap(), "png");
}

#[test]
fn build_never_harms_the_project_s_own_files() {
    let d = tmp("public-safe");
    let outside = tmp("public-safe-outside");
    std::fs::create_dir_all(d.join("public")).unwrap();
    std::fs::write(outside.join("secret.txt"), "secret").unwrap();
    std::fs::write(d.join("public/photo.png"), "photo").unwrap();
    std::fs::write(d.join("public/README.md"), "public").unwrap();
    std::fs::write(d.join("README.md"), "mine").unwrap();
    std::fs::write(d.join("ui.json"), GOOD.replace("content", "text")).unwrap();
    let reg = concat!(env!("CARGO_MANIFEST_DIR"), "/../../vendor/solidui/manifest.json");
    let build = |out: &str, public: &str| {
        std::fs::write(d.join("agui.json"), serde_json::json!({"document": "ui.json", "registry": reg, "out": out, "public": public}).to_string()).unwrap();
        let (code, o, err) = agui_in(&d, &["build"]);
        assert_eq!(code, 0, "{out} {public}: {o}{err}");
        assert_eq!(std::fs::read_to_string(d.join("public/photo.png")).unwrap(), "photo", "{out} {public}");
        assert_eq!(std::fs::read_to_string(d.join("README.md")).unwrap(), "mine", "{out} {public}");
        err
    };
    build("public/ui.artifact.json", "public");
    for (out, public) in [("./ui.artifact.json", "public"), ("public/site/ui.artifact.json", "public"), ("dist/ui.artifact.json", ".")] {
        assert!(build(out, public).contains("were not copied"), "{out} {public}");
    }
    assert!(!d.join("dist/dist").exists());
    #[cfg(unix)]
    {
        std::os::unix::fs::symlink(outside.join("secret.txt"), d.join("public/link.txt")).unwrap();
        std::os::unix::fs::symlink(outside.join("secret.txt"), d.join("dist/photo.png")).unwrap();
        assert!(build("dist/ui.artifact.json", "public").contains("link.txt"));
        assert!(!d.join("dist/link.txt").exists() && std::fs::read_to_string(d.join("dist/photo.png")).unwrap() == "photo");
        assert_eq!(std::fs::read_to_string(outside.join("secret.txt")).unwrap(), "secret");
        // AGUI's own files are not written through a link either, and a second name of a public file does not empty it
        std::fs::remove_file(d.join("dist/index.html")).unwrap();
        std::os::unix::fs::symlink(outside.join("secret.txt"), d.join("dist/index.html")).unwrap();
        std::fs::remove_file(d.join("dist/photo.png")).unwrap();
        std::fs::hard_link(d.join("public/photo.png"), d.join("dist/photo.png")).unwrap();
        // folders that link to each other end
        for (a, b) in [("a", "b"), ("b", "a")] {
            std::fs::create_dir_all(d.join("public").join(a)).unwrap();
            for n in ["x", "y"] {
                std::os::unix::fs::symlink(d.join("public").join(b), d.join("public").join(a).join(n)).unwrap();
            }
        }
        build("dist/ui.artifact.json", "public");
        assert_eq!(std::fs::read_to_string(outside.join("secret.txt")).unwrap(), "secret");
        assert!(std::fs::read_to_string(d.join("dist/index.html")).unwrap().contains("<title>"));
    }
    // the project's own folders are not a place for public/
    std::fs::create_dir_all(d.join("src")).unwrap();
    std::fs::write(d.join("src/README.md"), "source").unwrap();
    assert!(build("src/ui.artifact.json", "public").contains("were not copied"));
    assert_eq!(std::fs::read_to_string(d.join("src/README.md")).unwrap(), "source");
    // the result never takes the place of what the project is made of
    std::fs::write(d.join("reg.json"), std::fs::read(reg).unwrap()).unwrap();
    for (out, what) in [("./ui.json", "the document"), ("./agui.json", "agui.json"), ("./reg.json", "the registry")] {
        std::fs::write(d.join("agui.json"), serde_json::json!({"document": "ui.json", "registry": "reg.json", "out": out}).to_string()).unwrap();
        let before = std::fs::read(d.join(out)).unwrap();
        for cmd in [&["build"][..], &["dev", "--once"]] {
            let (code, _, err) = agui_in(&d, cmd);
            assert!(code != 0 && err.contains(&format!("\"out\" is {what} itself")), "{out}: {code} {err}");
            assert_eq!(std::fs::read(d.join(out)).unwrap(), before, "{out}");
        }
    }
}

#[cfg(not(windows))] // Windows allows no quote in a name
#[test]
fn a_quote_in_the_folder_s_name_does_not_break_the_new_project() {
    let d = tmp("quote-name");
    std::fs::create_dir_all(&d).unwrap();
    let (code, _, err) = agui_in(&d, &["init", "my-\"best\"-app", "--yes"]);
    assert_eq!(code, 0, "{err}");
    let (code, out, err) = agui_in(&d.join("my-\"best\"-app"), &["test"]);
    assert_eq!(code, 0, "{out}{err}");
}

#[test]
fn a_built_page_says_its_words_and_the_site_has_a_map() {
    let d = project("words");
    let (code, _, err) = agui_in(&d, &["build"]);
    assert_eq!(code, 0, "{err}");
    let page = |f: &str| std::fs::read_to_string(d.join("dist").join(f)).unwrap();
    let about = page("about/index.html");
    // the page as its components draw it, on the screen before any script has run
    assert!(about.contains("<div id=\"app\" class=\"site\" data-first>") && about.contains(">About</h1>") && about.contains("href=\"/todos\"") && about.contains("AguiEarly(") && !about.contains("dataset.wait=\"\""), "{about}");
    // no address, no map; an address that is no page has its own file, left out of search results
    assert!(!d.join("dist/sitemap.xml").exists() && !d.join("dist/robots.txt").exists());
    let none = page("404.html");
    assert!(none.contains("<meta name=\"robots\" content=\"noindex\">") && none.contains("<div id=\"app\"></div>") && !about.contains("<meta name=\"robots\""), "{none}");
    // the project's own files win
    let cfg = std::fs::read_to_string(d.join("agui.json")).unwrap();
    std::fs::write(d.join("agui.json"), cfg.replacen('{', r#"{ "url": "https://a.example/shop","#, 1)).unwrap();
    std::fs::write(d.join("public/robots.txt"), "mine").unwrap();
    std::fs::write(d.join("public/404.html"), "my 404").unwrap();
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    assert!(page("sitemap.xml").contains("<loc>https://a.example/shop/about</loc>") && page("robots.txt") == "mine" && page("404.html") == "my 404");
    // with the site in public/ itself, the files a build wrote before are not taken for the project's own
    std::fs::remove_file(d.join("public/robots.txt")).unwrap();
    std::fs::write(d.join("agui.json"), cfg.replacen('{', r#"{ "out": "public", "url": "https://one.example","#, 1).replacen(r#""out": "dist""#, r#""x": 1"#, 1)).unwrap();
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    let now = std::fs::read_to_string(d.join("agui.json")).unwrap();
    std::fs::write(d.join("agui.json"), now.replace("one.example", "two.example")).unwrap();
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    let of = |f: &str| std::fs::read_to_string(d.join("public").join(f)).unwrap();
    assert!(of("robots.txt").contains("two.example") && of("sitemap.xml").contains("two.example/about") && of("404.html") == "my 404");
    // a copy of AGUI's file that the person changed is theirs, also with letters that are not UTF-8
    std::fs::write(d.join("public/robots.txt"), of("robots.txt").replace("Allow: /", "Disallow: /cart")).unwrap();
    std::fs::write(d.join("public/404.html"), b"caf\xe9").unwrap();
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    assert!(of("robots.txt").contains("Disallow: /cart") && std::fs::read(d.join("public/404.html")).unwrap() == b"caf\xe9");
}

#[test]
fn a_site_has_its_own_icon_scripts_404_page_and_search_list() {
    let d = project("extras");
    let cfg: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(d.join("agui.json")).unwrap()).unwrap();
    let set = |more: serde_json::Value| {
        let mut c = cfg.clone();
        c.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        std::fs::write(d.join("agui.json"), c.to_string()).unwrap();
    };
    let page = |f: &str| std::fs::read_to_string(d.join("dist").join(f)).unwrap();
    // nothing of its own: as before
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    let about = page("about/index.html");
    assert!(about.contains("/icon.png\">") && about.contains("<link rel=\"icon\" href=\"/agui/v-") && !about.contains("<script defer"), "{about}");
    // the icon: an svg before a png
    std::fs::write(d.join("public/favicon.ico"), "ico").unwrap();
    std::fs::write(d.join("public/icon.svg"), "<svg/>").unwrap();
    std::fs::write(d.join("public/chat.js"), "1").unwrap();
    std::fs::write(d.join("public/more.mjs"), "1").unwrap();
    std::fs::write(d.join("src/pages/404.json"), r#"{"specVersion":"1","meta":{"title":"Lost"},"root":{"kind":"component","name":"Layout","children":[{"kind":"component","name":"Text","props":{"text":"Nothing lives here"}}]}}"#).unwrap();
    let mut hosts = cfg["allowHosts"].as_array().unwrap().clone();
    hosts.push("b.example".into());
    set(serde_json::json!({"url": "https://a.example", "allowHosts": hosts, "scripts": ["/chat.js", "https://b.example/x.js?a=1&b=2", "/more.mjs", "/chat.js"]}));
    // (a build of an older agui gave the 404 page an address of its own)
    std::fs::create_dir_all(d.join("dist/404")).unwrap();
    std::fs::copy(d.join("dist/index.html"), d.join("dist/404/index.html")).unwrap();
    let mut before: serde_json::Value = serde_json::from_str(&page("routes.json")).unwrap();
    before["routes"]["/404"] = "pages/404.artifact.json".into();
    std::fs::write(d.join("dist/routes.json"), before.to_string()).unwrap();
    let (code, out, err) = agui_in(&d, &["build"]);
    assert_eq!(code, 0, "{out}{err}");
    let about = page("about/index.html");
    assert!(about.contains("<link rel=\"icon\" href=\"/icon.svg\">"), "{about}");
    assert!(about.ends_with("</script>\n<script defer src=\"/chat.js\"></script>\n<script defer src=\"https://b.example/x.js?a=1&amp;b=2\"></script>\n<script type=\"module\" src=\"/more.mjs\"></script>\n</body>\n</html>\n"), "{about}");
    // the 404 page, with the layout, and nowhere else
    let none = page("404.html");
    assert!(none.contains("<title>Lost</title>") && none.contains("noindex") && none.contains("Nothing lives here") && none.contains("data-first") && none.contains("href=\"/todos\"") && !none.contains("<link rel=\"canonical\""), "{none}");
    assert!(!d.join("dist/404").exists() && !page("sitemap.xml").contains("404"));
    // the search list: the words of each page, without the menu and the footer
    let list: serde_json::Value = serde_json::from_str(&page("search.json")).unwrap();
    let pages = list["pages"].as_array().unwrap();
    assert_eq!(pages.iter().map(|p| p["url"].as_str().unwrap()).collect::<Vec<_>>(), ["/", "/about", "/todos", "/users"]);
    let text = pages[1]["text"].as_str().unwrap();
    assert!(text.starts_with("About This page is") && !text.contains("Made with AGUI") && !text.contains("Todos") && pages[1]["headings"][0] == "About" && pages[1]["title"] == "About | App", "{}", pages[1]);
    // its own list wins
    std::fs::write(d.join("public/search.json"), "[]").unwrap();
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    assert_eq!(page("search.json"), "[]");
    std::fs::remove_file(d.join("public/search.json")).unwrap();
    // what a script may not be: nothing is written, in every command
    let before = page("index.html");
    for (v, why) in [(serde_json::json!("/chat.js"), "must be a list"), (serde_json::json!([1]), "each one is a text"), (serde_json::json!(["/no.js"]), "no such file"), (serde_json::json!(["/Chat.js"]), "capital and small letters"), (serde_json::json!(["http://b.example/x.js"]), "https://"), (serde_json::json!(["//b.example/x.js"]), "https://"), (serde_json::json!(["/../agui.json"]), "no '..'")] {
        set(serde_json::json!({ "scripts": v }));
        for cmd in [&["build"][..], &["test"], &["check", "src/pages/about.json"]] {
            let (code, out, err) = agui_in(&d, cmd);
            assert!(code != 0 && format!("{out}{err}").contains(why), "{v} {cmd:?}: {out}{err}");
        }
    }
    assert_eq!(page("index.html"), before);
    // with a list of servers, a script's server is in it
    for (hosts, ok) in [(serde_json::json!(["a.example"]), false), (serde_json::json!(["*.example"]), true), (serde_json::json!(["https://B.example/"]), true)] {
        set(serde_json::json!({ "scripts": ["https://b.example/x.js"], "allowHosts": hosts }));
        let (_, out, err) = agui_in(&d, &["check", "src/pages/404.json"]);
        assert_eq!(!format!("{out}{err}").contains("is on a server that is not allowed here"), ok, "{hosts}: {out}{err}");
    }
    // agui dev and agui start
    set(serde_json::json!({ "scripts": ["/chat.js"] }));
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    for cmd in ["dev", "start"] {
        let port = free_port();
        let mut child = Command::new(env!("CARGO_BIN_EXE_agui")).args([cmd, "--port", &port.to_string()]).current_dir(&d).stdout(Stdio::null()).stderr(Stdio::null()).spawn().unwrap();
        let start = std::time::Instant::now();
        while std::net::TcpStream::connect(("127.0.0.1", port)).is_err() && start.elapsed().as_secs() < 20 {
            std::thread::sleep(std::time::Duration::from_millis(50));
        }
        let result = std::panic::catch_unwind(|| {
            for at in ["/nowhere", "/404", "/deep/er"] {
                let (status, html) = get(port, at);
                assert!(status.contains("404") && html.contains("<title>Lost</title>") && html.contains("src=\"/chat.js\""), "{cmd} {at}: {status} {html}");
            }
            assert!(get(port, "/about").0.contains("200") && get(port, "/icon.svg").0.contains("200") && get(port, "/chat.js").0.contains("200"));
            let list: serde_json::Value = serde_json::from_str(&get(port, "/search.json").1).unwrap();
            assert!(list["pages"].as_array().unwrap().len() == 4 && list["pages"][1]["url"] == "/about", "{cmd}: {list}");
        });
        let _ = child.kill();
        let _ = child.wait();
        if let Err(e) = result {
            std::panic::resume_unwind(e);
        }
    }
}

#[test]
fn a_site_is_made_from_markdown_files() {
    let d = project("markdown");
    let w = |f: &str, v: &str| {
        std::fs::create_dir_all(d.join(f).parent().unwrap()).unwrap();
        std::fs::write(d.join(f), v).unwrap();
    };
    w("content/blog/first-post.md", "---\ntitle: First post\ndate: 2027-01-01\n---\n## Part one\n\nWords with <script>alert(1)</script> and [home](/).\n\n| A | B |\n|---|---|\n| 1 | 2 |\n");
    w("content/blog/second.md", "---\ntitle: \"Second: more\"\ndate: 2027-01-02\n---\nJust text.\n");
    w("src/pages/blog/[slug].json", &serde_json::json!({
        "specVersion": "1", "meta": {"title": "{title} | Blog", "pages": {"from": "/api/blog", "into": "post"}},
        "state": {"post": {"type": "object", "fields": {"title": "string"}, "initial": {}}},
        "root": {"kind": "component", "name": "Layout", "children": [{"kind": "component", "name": "Heading", "props": {"text": {"bind": "state.post.title"}, "level": 1}}, {"kind": "slot"}]}}).to_string());
    w("src/pages/blog/index.json", &serde_json::json!({
        "specVersion": "1", "meta": {"title": "Blog"},
        "state": {"posts": {"type": "array", "items": {"fields": {"slug": "string", "title": "string"}}, "initial": []}},
        "resources": {"posts": {"url": "/api/blog?sort=-date", "into": "posts", "build": true}},
        "root": {"kind": "component", "name": "Layout", "children": [{"kind": "component", "name": "Heading", "props": {"text": "Blog", "level": 1}}, {"kind": "each", "of": {"bind": "state.posts"}, "as": "p", "children": [{"kind": "element", "tag": "a", "props": {"href": {"fn": "concat", "args": ["/blog/", {"bind": "p.slug"}]}}, "children": [{"kind": "text", "value": {"bind": "p.title"}}]}]}]}}).to_string());
    let page = |f: &str| std::fs::read_to_string(d.join("dist").join(f)).unwrap();
    for cmd in [&["check", "src/pages/blog/[slug].json"][..], &["test"], &["build"]] {
        let (code, out, err) = agui_in(&d, cmd);
        assert_eq!(code, 0, "{cmd:?}: {out}{err}");
    }
    // the Markdown is in the page as HTML; HTML in it is text
    let first = page("blog/first-post/index.html");
    assert!(first.contains("<title>First post | Blog</title>") && first.contains(r#"<h2 id="part-one">Part one</h2>"#) && first.contains("&lt;script&gt;alert(1)&lt;/script&gt;") && !first.contains("<script>alert") && first.contains("<td>2</td>"), "{first}");
    assert!(page("blog/second/index.html").contains("<title>Second: more | Blog</title>"));
    let blog = page("blog/index.html");
    assert!(blog.find(">Second: more<").unwrap() < blog.find(">First post<").unwrap(), "{blog}");
    assert!(page("search.json").contains("Just text."));
    // what is wrong is said
    let fails = |why: &str| {
        let (code, out, err) = agui_in(&d, &["build"]);
        assert!(code != 0 && format!("{out}{err}").contains(why), "{why}: {out}{err}");
    };
    w("content/blog/second.md", "---\ntitle: x\nnope\n---\n");
    fails("content/blog/second.md line 3: write key: value");
    w("content/blog/second.md", "---\ntitle: Second\ndate: 2027-01-02\n---\nSee [the page](/nope).\n");
    fails("Link to '/nope'");
    w("content/blog/second.md", "---\ntitle: Second\ndate: 2027-01-02\n---\nok\n");
    w("data/blog.json", "[]");
    fails("rename one");
    std::fs::remove_file(d.join("data/blog.json")).unwrap();
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    // a Markdown file in the pages folder is a page of its own, in the layout
    w("src/pages/notes.md", "---\ntitle: Notes | Site\nlayout: Layout\n---\n# Notes\n\nSee [the blog](/blog/second).\n");
    w("src/pages/docs/start.md", "---\nlayout: none\n---\nPlain <b>words</b>.\n");
    for cmd in [&["check", "src/pages/notes.md"][..], &["build"]] {
        let (code, out, err) = agui_in(&d, cmd);
        assert_eq!(code, 0, "{cmd:?}: {out}{err}");
    }
    let notes = page("notes/index.html");
    assert!(notes.contains("<title>Notes | Site</title>") && notes.contains(r#"<h1 id="notes">Notes</h1>"#) && notes.contains(r#"href="/blog/second""#), "{notes}");
    assert!(page("docs/start/index.html").contains("Plain &lt;b&gt;words&lt;/b&gt;.") && page("routes.json").contains("/docs/start"));
    w("src/pages/notes.json", r#"{"specVersion": "1", "root": {"kind": "text", "value": "x"}}"#);
    fails("both make the page /notes");
    std::fs::remove_file(d.join("src/pages/notes.json")).unwrap();
    // layout: a component of the registry may hold the words too; a name that is no component is the front matter's error
    w("src/pages/notes.md", "---\nlayout: Section\n---\nIn a section.\n");
    assert_eq!(agui_in(&d, &["check", "src/pages/notes.md"]).0, 0);
    w("src/pages/notes.md", "---\nlayout: Nope\n---\nx\n");
    fails("src/pages/notes.md: layout: Nope is no component. Your components: Layout");
    let (code, out, _) = agui_in(&d, &["check", "src/pages/notes.md", "--json"]);
    let j: serde_json::Value = serde_json::from_str(&out).unwrap();
    assert!(code == 1 && j["diagnostics"].as_array().unwrap().len() == 1, "the front matter's error is the one error: {out}");
    w("src/pages/notes.md", "---\ntitle: [a\n---\n");
    fails("src/pages/notes.md line 2");
    let (code, out, err) = agui_in(&d, &["check", "src/pages/notes.md", "--json"]);
    assert!(code == 1 && out.contains("\"UI1001\"") && out.contains("line 2"), "{out}{err}");
    std::fs::remove_file(d.join("src/pages/notes.md")).unwrap();
    // the page for a wrong address may be Markdown too
    let _ = std::fs::remove_file(d.join("src/pages/404.json"));
    w("src/pages/404.md", "# Not here\n");
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    assert!(page("404.html").contains("Not here"));
}

#[test]
fn a_site_is_built_from_its_data() {
    let d = project("static");
    let w = |f: &str, v: serde_json::Value| {
        std::fs::create_dir_all(d.join(f).parent().unwrap()).unwrap();
        std::fs::write(d.join(f), v.to_string()).unwrap();
    };
    let text = |v: serde_json::Value| serde_json::json!({"kind": "component", "name": "Text", "props": {"text": v}});
    let posts = |more: &[(&str, &str)]| {
        let mut all = vec![serde_json::json!({"id": 1, "slug": "first", "title": "First post", "summary": "How it began", "body": "Long ago", "draft_note": "SECRET"}), serde_json::json!({"id": 2, "slug": "second", "title": "Second & last", "body": "Then", "tags": ["a"]})];
        all.extend(more.iter().enumerate().map(|(i, (s, t))| serde_json::json!({"id": i + 3, "slug": s, "title": t})));
        w("data/posts.json", serde_json::Value::from(all));
    };
    let post = |meta: serde_json::Value| w("src/pages/blog/[slug].json", serde_json::json!({
        "specVersion": "1", "meta": meta,
        "state": {"post": {"type": "object", "fields": {"title": "string", "body": "string"}, "initial": {}}},
        "root": {"kind": "component", "name": "Layout", "children": [
            {"kind": "component", "name": "Heading", "props": {"text": {"bind": "state.post.title"}, "level": 1}}, text(serde_json::json!({"bind": "state.post.body"}))]}}));
    let meta = serde_json::json!({"title": "{title} | Blog", "description": "{summary}", "pages": {"from": "/api/posts", "into": "post"}});
    posts(&[]);
    post(meta.clone());
    w("src/pages/blog/index.json", serde_json::json!({
        "specVersion": "1", "meta": {"title": "Blog"},
        "state": {"posts": {"type": "array", "items": {"fields": {"title": "string", "slug": "string"}}, "initial": []}, "busy": {"type": "boolean", "initial": true}},
        "resources": {"posts": {"url": "/api/posts?sort=-id", "into": "posts", "loading": "busy", "build": true}},
        "root": {"kind": "component", "name": "Layout", "children": [
            {"kind": "component", "name": "Text", "props": {"text": "Loading"}, "visible": {"bind": "state.busy"}},
            {"kind": "each", "of": {"bind": "state.posts"}, "as": "p", "children": [{"kind": "element", "tag": "a", "props": {"href": {"fn": "concat", "args": ["/blog/", {"bind": "p.slug"}]}}, "children": [{"kind": "text", "value": {"bind": "p.title"}}]}]},
            {"kind": "component", "name": "Button", "props": {"label": "First"}, "on": {"press": [{"action": "nav.go", "to": "/blog/first"}]}}]}}));
    let cfg = std::fs::read_to_string(d.join("agui.json")).unwrap();
    std::fs::write(d.join("agui.json"), cfg.replacen('{', r#"{ "url": "https://a.example","#, 1)).unwrap();
    let page = |f: &str| std::fs::read_to_string(d.join("dist").join(f)).unwrap();
    for cmd in [&["test"][..], &["check", "src/pages/blog/[slug].json"], &["build"]] {
        let (code, out, err) = agui_in(&d, cmd);
        assert_eq!(code, 0, "{cmd:?}: {out}{err}");
    }
    // one page for each item, with its words, title and description in the HTML; a field the page does not name is nowhere
    let first = page("blog/first/index.html");
    assert!(first.contains("<title>First post | Blog</title>") && first.contains("content=\"How it began\"") && first.contains("Long ago") && first.contains("href=\"https://a.example/blog/first\""), "{first}");
    assert!(page("blog/second/index.html").contains("<title>Second &amp; last | Blog</title>") && !page("blog/second/index.html").contains("<meta name=\"description\""));
    assert!(page("sitemap.xml").contains("/blog/second<") && page("search.json").contains("Long ago"));
    assert!(!["blog/first/index.html", "pages/blog/first.artifact.json", "routes.json", "search.json"].iter().any(|f| page(f).contains("SECRET")));
    // the list is in the page, in the order asked for, and the page that is open asks for nothing
    let blog = page("blog/index.html");
    let (a, b) = (blog.find(">Second &amp; last<").expect("second"), blog.find(">First post<").expect("first"));
    assert!(a < b && !blog.contains(">Loading<") && blog.contains("href=\"/blog/first\""), "{blog}");
    let art: serde_json::Value = serde_json::from_str(&page("pages/blog.artifact.json")).unwrap();
    assert!(art["resources"]["posts"]["auto"] == false && art["resources"]["posts"]["build"] == true && art["state"]["busy"]["initial"] == false && art["state"]["posts"]["initial"][0] == serde_json::json!({"title": "Second & last", "slug": "second"}), "{art}");
    // an item that left the list, and a page that was deleted, are not left on the site
    posts(&[("third", "Third")]);
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    assert!(d.join("dist/blog/third/index.html").exists());
    std::fs::write(d.join("dist/blog/third/mine.txt"), "mine").unwrap();
    posts(&[]);
    std::fs::remove_file(d.join("src/pages/blog/index.json")).unwrap();
    assert_eq!(agui_in(&d, &["build"]).0, 0);
    assert!(!d.join("dist/blog/third/index.html").exists() && !d.join("dist/pages/blog/third.artifact.json").exists() && d.join("dist/blog/third/mine.txt").exists());
    assert!(!d.join("dist/blog/index.html").exists() && d.join("dist/blog/first/index.html").exists());
    // what is wrong is said, and nothing is written
    let fails = |why: &str| {
        let before = page("routes.json");
        let (code, out, err) = agui_in(&d, &["build"]);
        assert!(code != 0 && format!("{out}{err}").contains(why), "{why}: {out}{err}");
        assert_eq!(before, page("routes.json"));
    };
    posts(&[("first", "Again")]);
    fails("two items of the list have the address /blog/first");
    posts(&[("../up", "Bad")]);
    fails("'../up'");
    w("data/posts.json", serde_json::json!([{"id": 1, "title": "x"}]));
    fails("has no 'slug'");
    posts(&[(&"a".repeat(201), "Long")]);
    fails("use at most 200");
    // an item cannot take the place of the home page or of the page for a wrong address
    let blog = d.join("src/pages/blog/[slug].json");
    std::fs::copy(&blog, d.join("src/pages/[slug].json")).unwrap();
    posts(&[("index", "Home?")]);
    fails("cannot have the address /index");
    posts(&[("404", "Lost?")]);
    fails("the page for a wrong address");
    std::fs::remove_file(d.join("src/pages/[slug].json")).unwrap();
    w("data/posts.json", serde_json::json!([{"id": 1, "slug": "a", "title": 5, "summary": "s"}, {"id": 2, "slug": "b", "title": 6}]));
    fails("1 error(s). Nothing written");
    posts(&[]);
    w("src/pages/blog/first.json", serde_json::json!({"specVersion": "1", "root": text("x".into())}));
    fails("both make the page /blog/first");
    std::fs::remove_file(d.join("src/pages/blog/first.json")).unwrap();
    post(serde_json::json!({"title": "x"}));
    fails("once for each item");
    assert!(agui_in(&d, &["check", "src/pages/blog/[slug].json"]).1.contains("once for each item"));
    post(serde_json::json!({"pages": {"from": "https://not-listed.example/p", "into": "post"}}));
    fails("not allowed here");
    post(serde_json::json!({"pages": {"from": "/api/none", "into": "post"}}));
    fails("nothing answers this address");
    // a list that cannot be read makes no link of another page wrong: it is said, without the commands' help
    w("src/pages/linked.json", serde_json::json!({"specVersion": "1", "root": {"kind": "component", "name": "Layout", "children": [{"kind": "component", "name": "Button", "props": {"label": "Home"}, "on": {"press": [{"action": "nav.go", "to": "/"}]}}]}}));
    let (code, out, err) = agui_in(&d, &["check", "src/pages/linked.json"]);
    assert!(code == 0 && format!("{out}{err}").contains("nothing answers this address") && !format!("{out}{err}").contains("there is no page for it"), "{out}{err}");
    assert!(!agui_in(&d, &["build"]).2.contains("USAGE:"));
    // agui dev goes on with the other pages
    let (code, out, err) = agui_in(&d, &["dev", "--once"]);
    let linked = std::fs::read_to_string(d.join("dist/pages/linked.artifact.json")).unwrap_or_default();
    assert!(code == 1 && linked.contains("Home") && format!("{out}{err}").contains("Its pages are left out"), "{out}{err}");
    std::fs::remove_file(d.join("src/pages/linked.json")).unwrap();
    post(meta);
    let list = |res: serde_json::Value| w("src/pages/list.json", serde_json::json!({"specVersion": "1", "state": {"n": {"type": "number", "initial": 0}}, "resources": {"r": res}, "root": text(serde_json::json!({"fn": "concat", "args": ["n ", {"bind": "state.n"}]}))}));
    list(serde_json::json!({"url": "/api/none", "into": "n", "build": true}));
    fails("resource 'r'");
    list(serde_json::json!({"url": "/api/posts", "into": "n", "path": "0.title", "build": true}));
    fails("expected a number");
    list(serde_json::json!({"url": "/api/posts", "into": "n", "path": "0.id", "build": true, "auto": false}));
    fails("UI3014");
    // a server that sends the build on to one that is not in allowHosts
    let sends_on = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let first_port = sends_on.local_addr().unwrap().port();
    std::thread::spawn(move || {
        use std::io::Read;
        for mut c in sends_on.incoming().flatten() {
            let mut b = [0u8; 4096];
            let n = c.read(&mut b).unwrap_or(0);
            let (code, more) = if String::from_utf8_lossy(&b[..n]).contains("/there") { ("200 OK", String::new()) } else { ("302 Found", format!("Location: http://localhost:{first_port}/there\r\n")) };
            let _ = write!(c, "HTTP/1.1 {code}\r\n{more}Connection: close\r\nContent-Length: 2\r\n\r\n[]");
        }
    });
    let mut c: serde_json::Value = serde_json::from_str(&cfg).unwrap();
    c["proxy"] = serde_json::json!({"/on": format!("http://127.0.0.1:{first_port}")});
    w("agui.json", c);
    list(serde_json::json!({"url": "/on/x", "into": "n", "build": true}));
    fails("a server that is not in \"allowHosts\"");
    // from a server of its own, asked once for all pages
    let server = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let port = server.local_addr().unwrap().port();
    let asked = std::sync::Arc::new(std::sync::atomic::AtomicUsize::new(0));
    let count = asked.clone();
    std::thread::spawn(move || {
        use std::io::Read;
        for mut c in server.incoming().flatten() {
            let _ = c.read(&mut [0u8; 4096]);
            count.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
            let body = r#"{"items":[{"slug":"far","title":"Far away","body":"b"}],"n":7}"#;
            let _ = write!(c, "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nConnection: close\r\nContent-Length: {}\r\n\r\n{body}", body.len());
        }
    });
    let mut c: serde_json::Value = serde_json::from_str(&cfg).unwrap();
    c["proxy"] = serde_json::json!({"/cms": format!("http://127.0.0.1:{port}")});
    w("agui.json", c);
    post(serde_json::json!({"title": "{title}", "pages": {"from": "/cms/posts", "path": "items", "into": "post"}}));
    list(serde_json::json!({"url": "/cms/posts", "into": "n", "path": "n", "build": true}));
    let (code, out, err) = agui_in(&d, &["build"]);
    assert_eq!(code, 0, "{out}{err}");
    assert!(page("blog/far/index.html").contains("Far away") && page("list/index.html").contains(">n 7<"));
    assert_eq!(asked.load(std::sync::atomic::Ordering::SeqCst), 1);
}

/// GET on the dev server: (status line, body).
/// The version folder of a built site: dist/agui/v-xxxxxxxxxx.
fn asset_version(dist: &Path) -> String {
    std::fs::read_dir(dist.join("agui")).unwrap().flatten().map(|e| e.file_name().to_string_lossy().to_string()).find(|n| n.starts_with("v-")).expect("a version folder")
}

/// A GET with these extra header lines: the status and header lines, and the body's bytes.
fn get_with(port: u16, path: &str, headers: &str) -> (String, Vec<u8>) {
    use std::io::Read;
    let mut s = std::net::TcpStream::connect(("127.0.0.1", port)).unwrap();
    write!(s, "GET {path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n{headers}\r\n").unwrap();
    let mut buf = Vec::new();
    s.read_to_end(&mut buf).unwrap();
    let end = buf.windows(4).position(|w| w == b"\r\n\r\n").map(|i| i + 4).unwrap_or(buf.len());
    (String::from_utf8_lossy(&buf[..end]).to_string(), buf[end..].to_vec())
}

fn get(port: u16, path: &str) -> (String, String) {
    use std::io::Read;
    let mut s = std::net::TcpStream::connect(("127.0.0.1", port)).unwrap();
    write!(s, "GET {path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n").unwrap();
    let mut buf = Vec::new();
    s.read_to_end(&mut buf).unwrap();
    let text = String::from_utf8_lossy(&buf).to_string();
    let (head, body) = text.split_once("\r\n\r\n").unwrap_or((&text, ""));
    (head.lines().next().unwrap_or("").to_string(), body.to_string())
}

#[test]
fn dev_serves_the_page_and_rebuilds_on_save() {
    let d = project("dev");
    let port = free_port();
    let mut child = Command::new(env!("CARGO_BIN_EXE_agui"))
        .args(["dev", "--port", &port.to_string()])
        .current_dir(&d)
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .spawn()
        .unwrap();
    let mut err = child.stderr.take().unwrap();
    // read stderr until the Local: line
    let mut log = String::new();
    let start = std::time::Instant::now();
    while !log.contains("watching") && start.elapsed().as_secs() < 10 {
        let mut b = [0u8; 512];
        let n = std::io::Read::read(&mut err, &mut b).unwrap();
        if n == 0 { break; }
        log.push_str(&String::from_utf8_lossy(&b[..n]));
    }
    std::thread::spawn(move || { let _ = std::io::copy(&mut err, &mut std::io::sink()); });
    let result = std::panic::catch_unwind(|| {
        assert!(log.contains(&format!("Local:    http://localhost:{port}/")), "{log}");
        let (status, page) = get(port, "/");
        assert!(status.contains("200") && page.contains("/agui/v-") && page.contains("/mount.mjs\"") && page.contains("/__agui/events"), "{status}");
        assert!(get(port, "/pages/index.artifact.json").1.contains("\"solidui\""));
        assert!(get(port, "/routes.json").1.contains("\"/about\":\"pages/about.artifact.json\""));
        // a route (and any address without a file extension) gets the page, which shows the page for the address
        assert!(get(port, "/about").1.contains("/__agui/events") && get(port, "/about/").0.contains("200"));
        assert!(get(port, "/pages/../agui.json").0.contains("404") && get(port, "/pages/nope.artifact.json").0.contains("404"));
        // public/ is served as it is, the project's CSS at /styles.css, and nothing outside public/
        assert!(get(port, "/logo.png").0.contains("200") && get(port, "/styles.css").1.contains(".panel"));
        assert!(get(port, "/../agui.json").0.contains("404") && get(port, "/.hidden").0.contains("404") && get(port, "/%2e%2e/agui.json").0.contains("404"));
        // the components, and no font files: the page uses the computer's fonts until the project adds its own
        assert!(get(port, "/agui/kit/agui-kit.js").0.contains("200") && get(port, "/fonts/allo-variable-friendly.woff2").0.contains("404"));
        assert!(get(port, "/agui/pkg-esm/agui_runtime_bg.wasm").0.contains("200"));
        assert!(get(port, "/agui.json").0.contains("404") && get(port, "/../ui.json").0.contains("404"));
        let v0: serde_json::Value = serde_json::from_str(&get(port, "/__agui/status").1).unwrap();
        assert_eq!(v0["ok"], true);
        // a broken save: a new version that is not ok, with the compiler's message; the last good artifact is still served
        std::thread::sleep(std::time::Duration::from_millis(1100));
        std::fs::write(d.join("src/pages/index.json"), BAD).unwrap();
        let mut v1 = v0.clone();
        for _ in 0..40 {
            std::thread::sleep(std::time::Duration::from_millis(150));
            v1 = serde_json::from_str(&get(port, "/__agui/status").1).unwrap();
            if v1["version"] != v0["version"] { break; }
        }
        assert_eq!(v1["ok"], false, "{v1}");
        assert!(v1["report"].as_str().unwrap().contains("UI2001"), "{v1}");
        assert!(get(port, "/pages/index.artifact.json").0.contains("200"));
    });
    child.kill().unwrap();
    let _ = child.wait();
    if let Err(e) = result { std::panic::resume_unwind(e); }
}

#[test]
fn dev_refuses_a_port_in_use_and_a_bad_port() {
    let d = project("dev-port");
    let busy = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let port = busy.local_addr().unwrap().port().to_string();
    let (code, _, err) = agui_in(&d, &["dev", "--port", &port]);
    assert_eq!(code, 2);
    assert!(err.contains(&format!("cannot open port {port}")) && err.contains("--port <number>"), "{err}");
    let (code, _, err) = agui_in(&d, &["dev", "--port", "0"]);
    assert_eq!(code, 2);
    assert!(err.contains("--port needs a number"), "{err}");
}

#[test]
fn init_keeps_the_files_that_are_there() {
    let d = std::env::temp_dir().join(format!("agui-init-keeps-{}", std::process::id()));
    std::fs::create_dir_all(d.join("mine/.codex")).unwrap();
    for f in ["AGENTS.md", ".codex/config.toml"] {
        std::fs::write(d.join("mine").join(f), "my own").unwrap();
    }
    let (code, _, err) = agui_in(&d, &["init", "mine", "--yes"]);
    assert_eq!(code, 0, "{err}");
    assert!(err.contains("AGENTS.md, .codex/config.toml: these files were there already") && err.contains("read .agents/skills/agui/SKILL.md"), "{err}");
    for f in ["AGENTS.md", ".codex/config.toml"] {
        assert_eq!(std::fs::read_to_string(d.join("mine").join(f)).unwrap(), "my own", "{f}");
    }
    assert!(d.join("mine/.agents/skills/agui/SKILL.md").is_file() && d.join("mine/src/pages/index.json").is_file());
    let (_, _, err) = agui_in(&d, &["init", "new", "--yes"]);
    assert!(!err.contains("there already"), "{err}");
    std::fs::remove_dir_all(&d).unwrap();
}

#[test]
fn mcp_in_a_project_lists_the_tools_and_checks_with_the_project_registry() {
    let d = project("mcp");
    for f in [".mcp.json", ".cursor/mcp.json", ".gemini/settings.json"] {
        let v: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(d.join(f)).unwrap()).unwrap();
        assert_eq!(v["mcpServers"]["agui"]["args"][0], "mcp", "{f}");
    }
    let bad = std::fs::read_to_string(d.join("src/pages/index.json")).unwrap().replace(r#""name": "Button""#, r#""name": "Buton""#);
    let msgs = [
        serde_json::json!({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18"}}),
        serde_json::json!({"jsonrpc": "2.0", "method": "notifications/initialized"}),
        serde_json::json!({"jsonrpc": "2.0", "id": 2, "method": "tools/list"}),
        serde_json::json!({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "agui_check", "arguments": {"file": "src/pages/index.json"}}}),
        serde_json::json!({"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "agui_check", "arguments": {"document": bad}}}),
        serde_json::json!({"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {"name": "agui_component", "arguments": {"name": "Buton"}}}),
        serde_json::json!({"jsonrpc": "2.0", "id": 6, "method": "tools/call", "params": {"name": "agui_components", "arguments": {"index": true}}}),
        serde_json::json!({"jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": {"name": "agui_check", "arguments": {"file": "src/pages/about.json"}}}),
        serde_json::json!({"jsonrpc": "2.0", "id": 8, "method": "tools/call", "params": {"name": "agui_check", "arguments": {"document": bad.replace("\"Buton\"", "\"Button\"").replace("\"op\": \"inc\" }]", "\"op\": \"inc\" }, { \"action\": \"nav.go\", \"to\": \"/abot\" }]")}}}),
    ];
    let input: String = msgs.iter().map(|m| format!("{m}\n")).collect();
    let mut child = Command::new(env!("CARGO_BIN_EXE_agui")).arg("mcp").current_dir(&d)
        .stdin(std::process::Stdio::piped()).stdout(std::process::Stdio::piped()).spawn().unwrap();
    std::io::Write::write_all(&mut child.stdin.take().unwrap(), input.as_bytes()).unwrap();
    let out = String::from_utf8(child.wait_with_output().unwrap().stdout).unwrap();
    let r: Vec<serde_json::Value> = out.lines().map(|l| serde_json::from_str(l).unwrap()).collect();
    assert_eq!(r.len(), 8, "the notification gets no reply: {out}");
    let text = |i: usize| r[i]["result"]["content"][0]["text"].as_str().unwrap().to_string();
    let tools: Vec<&str> = r[1]["result"]["tools"].as_array().unwrap().iter().map(|t| t["name"].as_str().unwrap()).collect();
    assert_eq!(tools, ["agui_language", "agui_components", "agui_component", "agui_read", "agui_edit", "agui_dsl", "agui_check"]);
    let ok: serde_json::Value = serde_json::from_str(&text(2)).unwrap();
    assert_eq!(ok["ok"], true, "the starter checks clean: {ok}");
    assert_eq!(ok["registry"]["id"], "solidui", "it uses the project's registry");
    let bad: serde_json::Value = serde_json::from_str(&text(3)).unwrap();
    assert_eq!(bad["ok"], false);
    assert_eq!(bad["diagnostics"][0]["code"], "UI2001");
    assert_eq!(bad["diagnostics"][0]["pointer"], "/root/children/0/children/3/name");
    assert!(r[4]["result"]["isError"] == true && text(4).contains("Did you mean Button?"), "{}", text(4));
    assert!(text(5).starts_with("REGISTRY solidui@") && text(5).contains("\nButton: "), "{}", text(5));
    // a page is checked with the layout added (Layout is known) and its links against the pages
    let about: serde_json::Value = serde_json::from_str(&text(6)).unwrap();
    assert_eq!(about["ok"], true, "{about}");
    let link: serde_json::Value = serde_json::from_str(&text(7)).unwrap();
    assert_eq!(link["diagnostics"][0]["code"], "UI4010", "{link}");
    assert_eq!(link["diagnostics"][0]["hint"]["didYouMean"], "/about", "{link}");
}


#[test]
fn mcp_reads_a_page_as_text_and_changes_only_what_differs_in_its_json() {
    let d = tmp("mcp-text");
    assert_eq!(agui_in(&d, &["init", "app", "--yes"]).0, 0);
    let app = d.join("app");
    std::fs::write(d.join("out.json"), "{}").unwrap();
    // a session of its own for each call, so every read starts with how the text is written
    let call = |name: &str, args: serde_json::Value| {
        let mut child = Command::new(env!("CARGO_BIN_EXE_agui")).arg("mcp").current_dir(&app).stdin(std::process::Stdio::piped()).stdout(std::process::Stdio::piped()).spawn().unwrap();
        let msg = serde_json::json!({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": args}});
        std::io::Write::write_all(&mut child.stdin.take().unwrap(), format!("{msg}\n").as_bytes()).unwrap();
        let v: serde_json::Value = serde_json::from_slice(&child.wait_with_output().unwrap().stdout).unwrap();
        (v["result"]["isError"] == true, v["result"]["content"][0]["text"].as_str().unwrap().to_string())
    };
    let file = app.join("src/pages/index.json");
    let was = std::fs::read_to_string(&file).unwrap();
    let (bad, text) = call("agui_read", serde_json::json!({"file": "src/pages/index.json"}));
    assert!(!bad && text.starts_with("HOW TEXTDSL IS WRITTEN") && text.contains("\n  "), "{text}");
    let page = text.split("(the file is JSON; change it with agui_edit)\n\n").nth(1).unwrap();
    assert!(page.len() * 2 < was.len(), "{} against {}", page.len(), was.len());
    let button = page.lines().find(|l| l.trim_start().starts_with("Button ")).unwrap();

    // one button more: the file gets that button, every other line stays
    let new = format!("{button}\n{}Button label=\"Brand new\" disabled=true", &button[..button.len() - button.trim_start().len()]);
    let at_end = page.contains(&format!("{button}\n{}  on ", &button[..button.len() - button.trim_start().len()]));
    let new = if at_end { format!("{}Button label=\"Brand new\" disabled=true\n{button}", &button[..button.len() - button.trim_start().len()]) } else { new };
    let (bad, said) = call("agui_edit", serde_json::json!({"file": "src/pages/index.json", "changes": [{"old": button, "new": new}]}));
    assert!(!bad && said.contains("is saved"), "{said}");
    let now = std::fs::read_to_string(&file).unwrap();
    assert!(now.contains("Brand new"));
    let kept = was.lines().filter(|l| now.lines().any(|n| n.trim_end_matches(',') == l.trim_end_matches(','))).count();
    assert_eq!(kept, was.lines().count(), "every line of before is still there:\n{now}");
    assert!(now.lines().count() <= was.lines().count() + 8, "{now}");

    // refused, and the file stays: a component that does not exist (with its line), text that is not there, a syntax mistake
    let edit = |old: &str, new: &str| call("agui_edit", serde_json::json!({"file": "src/pages/index.json", "changes": [{"old": old, "new": new}]}));
    let (bad, said) = edit("label=\"Brand new\"", "label=\"Brand new\"\n      Buton label=x");
    assert!(bad && said.contains("UI2001") && said.contains("(Buton label=x)"), "{said}");
    let (bad, said) = edit("no such line", "x");
    assert!(bad && said.contains("Nothing was changed"), "{said}");
    let (bad, said) = edit("label=\"Brand new\"", "label=\"Brand new");
    assert!(bad && said.starts_with("line "), "{said}");
    let (bad, said) = edit("a", "b");
    assert!(bad && said.contains("times"), "{said}");
    assert_eq!(std::fs::read_to_string(&file).unwrap(), now);

    // what the reader understands is never half of what was written: a handler under an 'if' is refused, not dropped
    let (bad, said) = edit("label=\"Brand new\"", "label=\"Brand new\"\n      if true\n        on press: nav.go to=\"/about\"");
    assert!(bad && said.contains("cannot depend on a condition"), "{said}");
    assert_eq!(std::fs::read_to_string(&file).unwrap(), now);

    // an empty list of children is no obstacle, Windows line ends stay, a page with a mistake does not end the server
    let small = app.join("src/pages/small.json");
    std::fs::write(&small, "{\r\n  \"specVersion\": \"1\",\r\n  \"root\": { \"kind\": \"component\", \"name\": \"Column\", \"children\": [\r\n    { \"kind\": \"component\", \"name\": \"Row\", \"children\": [] },\r\n    { \"kind\": \"component\", \"name\": \"Text\", \"props\": { \"text\": \"one\" } }\r\n  ] }\r\n}\r\n").unwrap();
    let on_small = |old: &str, new: &str| call("agui_edit", serde_json::json!({"file": "src/pages/small.json", "changes": [{"old": old, "new": new}]}));
    let (bad, said) = on_small("  Text text=one", "  Text text=one\n  Card title=Two\n    Text text=\"in it\"");
    assert!(!bad, "{said}");
    let s = std::fs::read_to_string(&small).unwrap();
    assert!(s.contains("in it") && s.matches('\n').count() == s.matches("\r\n").count(), "{s:?}");
    // eight changes at the same moment, each from a server of its own: all are kept
    std::thread::scope(|sc| {
        for i in 0..8 {
            let on_small = &on_small;
            sc.spawn(move || {
                let (bad, said) = on_small("Column\n", &format!("Column\n  Text text=\"new {i}\"\n"));
                assert!(!bad, "{said}");
            });
        }
    });
    let s = std::fs::read_to_string(&small).unwrap();
    assert!((0..8).all(|i| s.contains(&format!("new {i}"))), "{s}");
    for broken in [r#"{"root":{"kind":"text"}}"#, r#"{"root":{"kind":"each"}}"#, r#"{"state":{"a":[1]},"resources":{"a":1},"root":{"kind":"component","name":"Column","on":{"press":[{"target":"a"}]}}}"#, r#"{"specVersion":"1","root":{"kind":"component","name":"Text","props":{"text":"a","text":"b"}}}"#] {
        std::fs::write(&small, broken).unwrap();
        call("agui_read", serde_json::json!({"file": "src/pages/small.json"}));
        assert!(call("agui_edit", serde_json::json!({"file": "src/pages/small.json", "text": "spec 1\nText text=changed"})).1.len() > 5);
    }
    assert!(std::fs::read_to_string(&small).unwrap().contains("\"a\""), "a key written twice: refused, the file stays");

    // only the pages of the project
    for f in ["../out.json", "agui.json", "src/../../out.json", "/etc/hosts", "src/styles.css", "src/pages/nope.json"] {
        assert!(call("agui_edit", serde_json::json!({"file": f, "text": "Column"})).0, "{f}");
        assert!(call("agui_read", serde_json::json!({"file": f})).0, "{f}");
    }
    #[cfg(unix)]
    {
        std::os::unix::fs::symlink(d.join("out.json"), app.join("src/pages/link.json")).unwrap();
        assert!(call("agui_edit", serde_json::json!({"file": "src/pages/link.json", "text": "Column"})).0, "a link that leads out of src");
        assert_eq!(std::fs::read_to_string(d.join("out.json")).unwrap(), "{}");
    }
}

#[test]
fn a_page_written_in_textdsl_becomes_its_json_file() {
    let d = tmp("dsl");
    assert_eq!(agui_in(&d, &["init", "app", "--yes"]).0, 0);
    let app = d.join("app");
    let run = |args: &[&str], input: &str| {
        let mut child = Command::new(env!("CARGO_BIN_EXE_agui")).args(args).current_dir(&app)
            .stdin(std::process::Stdio::piped()).stdout(std::process::Stdio::piped()).stderr(std::process::Stdio::piped()).spawn().unwrap();
        let _ = std::io::Write::write_all(&mut child.stdin.take().unwrap(), input.as_bytes());
        let o = child.wait_with_output().unwrap();
        (o.status.code().unwrap(), String::from_utf8(o.stdout).unwrap(), String::from_utf8(o.stderr).unwrap())
    };
    let call = |name: &str, args: serde_json::Value| {
        let msg = serde_json::json!({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": args}});
        let v: serde_json::Value = serde_json::from_str(&run(&["mcp"], &format!("{msg}\n")).1).unwrap();
        (v["result"]["isError"] == true, v["result"]["content"][0]["text"].as_str().unwrap().to_string())
    };
    let read = |f: &str| std::fs::read_to_string(app.join(f)).unwrap();
    // the example the skill gives agents
    let skill = std::fs::read_to_string(app.join(".agents/skills/agui/DSL.md")).unwrap();
    let page = skill.split("```text\n").nth(1).unwrap().split("```").next().unwrap();
    assert!(page.contains("\nLayout\n"));

    // a page that is not there: agui_read says how to make it, agui_dsl makes it (and its folder)
    let (bad, said) = call("agui_read", serde_json::json!({"file": "src/pages/shop/tasks.json"}));
    assert!(bad && said.contains("does not exist yet: make it with agui_dsl"), "{said}");
    let (bad, said) = call("agui_dsl", serde_json::json!({"text": page, "file": "src/pages/shop/tasks.json"}));
    assert!(!bad && said.contains("is made, no errors and no warnings"), "{said}");
    let made = read("src/pages/shop/tasks.json");
    assert!(made.starts_with("{\n  \"specVersion\": \"1\",\n  \"meta\"") && made.ends_with("}\n"), "{made}");
    assert_eq!(agui_in(&app, &["test"]).0, 0);
    // a second time it is refused: what is there is changed with agui_edit
    let (bad, said) = call("agui_dsl", serde_json::json!({"text": "spec 1\nText text=x", "file": "src/pages/shop/tasks.json"}));
    assert!(bad && said.contains("agui_edit") && read("src/pages/shop/tasks.json") == made, "{said}");
    // with a mistake nothing is written and the line is named, for a word of the language and for the compiler
    for (text, line) in [(page.replace("variant=ghost", "variant=ghst"), "line 17 (Button label=Remove variant=ghst)"), (page.replace("value=$draft", "value=$draft + 1"), "line 9 (Input")] {
        let (bad, said) = call("agui_dsl", serde_json::json!({"text": text, "file": "src/pages/bad.json"}));
        assert!(bad && said.contains(line) && said.contains("Nothing was written") && !app.join("src/pages/bad.json").exists(), "{said}");
    }
    // only a .json file inside src, and neither or both of text and document is an error
    let mut out = vec!["../x.json".to_string(), "src/../x.json".into(), "agui2.json".into(), "src/pages/x.txt".into(), d.join("x.json").to_string_lossy().into_owned()];
    #[cfg(unix)]
    {
        std::os::unix::fs::symlink(&d, app.join("src/link")).unwrap();
        out.push("src/link/x.json".into());
    }
    for f in &out {
        let (bad, said) = call("agui_dsl", serde_json::json!({"text": page, "file": f}));
        assert!(bad && said.contains("is not a .json file in the project's src folder"), "{f}: {said}");
    }
    #[cfg(unix)]
    std::fs::remove_file(app.join("src/link")).unwrap();
    assert!(!d.join("x.json").exists() && !app.join("x.json").exists() && !app.join("agui2.json").exists());
    // a name the site could not be built with, a place where no page is, a page's own address, a file from Windows
    for f in ["src/pages/Pricing.json", "src/pages/a b.json", "src/pages/_x.json", "src/pages/[id].json", "src/pages/__agui/x.json", "src/state/s.json", "src/components/foo.json", "src/pages/layout.json"] {
        let (bad, said) = call("agui_dsl", serde_json::json!({"text": page, "file": f}));
        assert!(bad && said.contains("Nothing was written"), "{f}: {said}");
        assert!(f.ends_with("layout.json") || !d.join("app").join(f).exists(), "{f} was made");
    }
    assert!(!d.join("app/src/pages/__agui").exists());
    assert!(call("agui_dsl", serde_json::json!({"text": page, "file": 5})).0);
    let (bad, said) = call("agui_dsl", serde_json::json!({"text": "\u{feff}spec 1\nLayout\n  a href=\"/me\"\n    text me", "file": "src/pages/me.json"}));
    assert!(!bad, "{said}");
    let (bad, said) = call("agui_dsl", serde_json::json!({"text": "spec 1\nLayout\n  a href=\"/nowhere\"\n    text no", "file": "src/pages/me2.json"}));
    assert!(bad && said.contains("UI4010"), "{said}");
    // the example every agent reads first
    let guide = include_str!("../../../skills/agui/DSL.md").split("under their parent:\n").nth(1).unwrap().split("\n- ").next().unwrap();
    let (bad, said) = call("agui_dsl", serde_json::json!({"text": guide}));
    assert!(!bad, "{said}");
    assert!(call("agui_dsl", serde_json::json!({})).0 && call("agui_dsl", serde_json::json!({"text": page, "document": made})).0);

    // without a file: text to JSON, JSON to text, and back to the same document
    let (bad, json) = call("agui_dsl", serde_json::json!({"text": page}));
    assert!(!bad && json == made, "{json}");
    let (bad, text) = call("agui_dsl", serde_json::json!({"document": made}));
    assert!(!bad && text.contains("each task in $tasks"), "{text}");
    assert_eq!(call("agui_dsl", serde_json::json!({"text": text})).1, made);

    // the same in the shell
    assert_eq!(run(&["dsl", "-"], page), (0, made.clone(), String::new()));
    assert_eq!(run(&["dsl", "src/pages/shop/tasks.json"], "").1, text);
    assert_eq!(run(&["dsl", "-", "-o", "src/pages/two.json"], page).0, 0);
    assert_eq!(read("src/pages/two.json"), made);
    // -o on a page that is there changes only what differs
    let (code, said, _) = run(&["dsl", "-", "-o", "src/pages/two.json"], &page.replace("label=Add ", "label=\"Add it\" "));
    assert!(code == 0 && said.contains("src/pages/two.json is saved"), "{said}");
    assert_eq!(read("src/pages/two.json"), made.replace("\"Add\"", "\"Add it\""));
    let (code, out, err) = run(&["dsl", "-", "-o", "src/pages/bad.json"], "spec 1\nButon label=x");
    assert!(code == 1 && out.is_empty() && err.contains("line 2") && err.contains("Button") && !app.join("src/pages/bad.json").exists(), "{err}");
    assert_ne!(run(&["dsl", "-", "-o", "src/pages/bad.json"], &made).0, 0);
    assert_ne!(run(&["dsl"], "").0, 0);
}

#[test]
fn every_template_inits_tests_and_builds() {
    for t in ["basic", "base", "tailwind", "landing", "server"] {
        let d = tmp(&format!("tpl-{t}"));
        let (code, _, err) = agui_in(&d, &["init", "my-shop", "--template", t, "--yes"]);
        assert_eq!(code, 0, "{t}: {err}");
        assert!(err.contains(&format!("({t} template)")), "{err}");
        let app = d.join("my-shop");
        let (code, out, err) = agui_in(&app, &["test"]);
        assert_eq!(code, 0, "{t}: {out}{err}");
        assert!(err.contains(" 0 failed"), "{err}");
        assert_eq!(agui_in(&app, &["build"]).0, 0, "{t}");
        // the folder name is the app's name, in the top bar and the README
        let layout = std::fs::read_to_string(app.join("src/pages/layout.json")).unwrap();
        assert!(layout.contains("\"My Shop\"") && !layout.contains("My AGUI app"), "{t}");
        assert!(std::fs::read_to_string(app.join("README.md")).unwrap().starts_with("# My Shop\n"), "{t}");
        assert!(app.join(".gitignore").is_file() && app.join("src/components").is_dir() && app.join("src/api").is_dir());
        assert!(!app.join("package.json").is_file(), "{t}: no template needs Node");
        // the skill for AI agents, whole, and the notes that point to its parts
        let notes = std::fs::read_to_string(app.join("AGENTS.md")).unwrap();
        for f in ["SKILL.md", "DSL.md", "LAYOUT.md", "IMAGES.md", "SEO.md"] {
            assert!(app.join(".agents/skills/agui").join(f).is_file() && notes.contains(f), "{t}: {f}");
        }
        assert!(notes.contains("`.agents/skills/agui/SKILL.md`"), "{t}");
        // Claude Code's own folder has no second copy: the same name and description, and the way to the guide
        let (own, guide) = [".claude", ".agents"].map(|d| std::fs::read_to_string(app.join(d).join("skills/agui/SKILL.md")).unwrap()).into();
        let head = |s: &str| s.split("\n---\n").next().unwrap().to_string();
        assert!(head(&own).starts_with("---\nname: agui\ndescription: ") && head(&own) == head(&guide), "{t}: {own}");
        assert!(own.contains("`.agents/skills/agui/SKILL.md`") && own.len() < 1500, "{t}: {own}");
        assert_eq!(std::fs::read_dir(app.join(".claude/skills/agui")).unwrap().count(), 1, "{t}");
        assert_eq!(std::fs::read_to_string(app.join(".codex/config.toml")).unwrap(), "[mcp_servers.agui]\ncommand = \"agui\"\nargs = [\"mcp\"]\n", "{t}");
        assert_eq!(app.join("data/users.json").is_file(), t == "server", "{t}");
        // Tailwind is built in: the classes the pages use that the kit does not have are in dist/tailwind.css
        let tw = std::fs::read_to_string(app.join("dist/tailwind.css")).unwrap();
        if t == "tailwind" {
            assert!(tw.contains("@layer utilities") && tw.contains("bg-"), "{tw}");
        }
    }
    // an unknown template says which exist; without a terminal and a folder, init says how to call it
    let d = tmp("tpl-bad");
    let (code, _, err) = agui_in(&d, &["init", "x", "--template", "tailwnd"]);
    assert!(code != 0 && err.contains("basic, base, tailwind, landing, server"), "{err}");
    let (code, _, err) = agui_in(&d, &["init"]);
    assert!(code != 0 && err.contains("usage: agui init"), "{err}");
}

#[test]
fn a_page_calls_its_own_server_and_dev_passes_it_on() {
    use std::io::{Read, Write};
    let d = tmp("proxy");
    assert_eq!(agui_in(&d, &["init", "app", "--template", "server", "--yes"]).0, 0);
    let app = d.join("app");
    // "/api/users" (this site) compiles with no allowHosts; "//evil.example/x" and "http://..." do not
    let api = std::fs::read_to_string(app.join("src/api/users.json")).unwrap();
    assert!(api.contains("\"url\": \"/api/users\""));
    let (code, out, _) = agui_in(&app, &["check", "src/pages/users.json"]);
    assert_eq!(code, 0, "{out}");
    for bad in ["//evil.example/users", "http://localhost:8787/api/users"] {
        std::fs::write(app.join("src/api/users.json"), api.replacen("\"/api/users\"", &format!("\"{bad}\""), 1)).unwrap();
        let (code, out, _) = agui_in(&app, &["check", "src/pages/users.json"]);
        assert!(code == 1 && out.contains("UI4004"), "{bad}: {out}");
    }
    std::fs::write(app.join("src/api/users.json"), &api).unwrap();
    // a stand-in for the project's server: answers with what it got
    let backend = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let bport = backend.local_addr().unwrap().port();
    std::thread::spawn(move || {
        for mut c in backend.incoming().flatten() {
            let mut buf = vec![0u8; 8192];
            let mut got = Vec::new();
            loop {
                let n = c.read(&mut buf).unwrap_or(0);
                got.extend_from_slice(&buf[..n]);
                let text = String::from_utf8_lossy(&got).to_string();
                let done = text.split_once("\r\n\r\n").is_some_and(|(h, b)| {
                    let len = h.lines().find_map(|l| l.to_ascii_lowercase().strip_prefix("content-length:").map(|v| v.trim().parse::<usize>().unwrap_or(0))).unwrap_or(0);
                    b.len() >= len
                });
                if n == 0 || done {
                    break;
                }
            }
            let text = String::from_utf8_lossy(&got).to_string();
            let line = text.lines().next().unwrap_or("").to_string();
            let body = text.split_once("\r\n\r\n").map(|x| x.1.to_string()).unwrap_or_default();
            let answer = serde_json::json!({ "line": line, "body": body }).to_string();
            let _ = write!(c, "HTTP/1.1 201 Created\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{answer}", answer.len());
        }
    });
    // a backend of your own (any language) under /ext; /api/users is the data API (data/users.json)
    let mut cfg: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(app.join("agui.json")).unwrap()).unwrap();
    cfg["proxy"] = serde_json::json!({ "/ext": format!("http://127.0.0.1:{bport}") });
    std::fs::write(app.join("agui.json"), cfg.to_string()).unwrap();
    let port = free_port();
    let mut child = Command::new(env!("CARGO_BIN_EXE_agui")).args(["dev", "--port", &port.to_string()]).current_dir(&app).stdout(Stdio::null()).stderr(Stdio::null()).spawn().unwrap();
    let start = std::time::Instant::now();
    while std::net::TcpStream::connect(("127.0.0.1", port)).is_err() && start.elapsed().as_secs() < 10 {
        std::thread::sleep(std::time::Duration::from_millis(100));
    }
    let result = std::panic::catch_unwind(|| {
        let mut s = std::net::TcpStream::connect(("127.0.0.1", port)).unwrap();
        let body = r#"{"name":"Ada"}"#;
        write!(s, "POST /ext/users?x=1 HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{body}", body.len()).unwrap();
        let mut out = String::new();
        s.read_to_string(&mut out).unwrap();
        assert!(out.starts_with("HTTP/1.1 201"), "{out}");
        assert!(out.contains("POST /ext/users?x=1 HTTP/1.1") && out.contains(r#"{\"name\":\"Ada\"}"#), "{out}");
        // /extx is not under /ext: a page address, not the server
        assert!(get(port, "/extx").0.contains("404") && !get(port, "/extx").1.contains("\"line\""));
        // the data API answers /api/users itself
        assert!(get(port, "/api/users").1.contains("Grace Hopper"));
        // live reload: one open stream that sends the build state at once
        let mut ev = std::net::TcpStream::connect(("127.0.0.1", port)).unwrap();
        write!(ev, "GET /__agui/events HTTP/1.1\r\nHost: localhost\r\n\r\n").unwrap();
        ev.set_read_timeout(Some(std::time::Duration::from_secs(5))).unwrap();
        let mut got = String::new();
        let mut b = [0u8; 1024];
        // read until one whole event (data: ... and a blank line): a slow machine may send it in pieces
        while !got.split("data: ").nth(1).is_some_and(|e| e.contains("\n\n")) {
            let n = ev.read(&mut b).unwrap();
            assert!(n > 0, "the stream closed: {got}");
            got.push_str(&String::from_utf8_lossy(&b[..n]));
        }
        assert!(got.contains("text/event-stream") && got.contains("\"ok\":true"), "{got}");
    });
    if result.is_err() {
        eprintln!("agui dev on port {port}: {}", child.try_wait().ok().flatten().map_or("still running".into(), |c| format!("it had stopped, {c}")));
    }
    let _ = child.kill();
    let _ = child.wait();
    if let Err(e) = result {
        std::panic::resume_unwind(e);
    }
}

/// Sends one request and returns (status line, body).
fn call(port: u16, method: &str, path: &str, body: &str) -> (String, String) {
    use std::io::Read;
    let mut s = std::net::TcpStream::connect(("127.0.0.1", port)).unwrap();
    write!(s, "{method} {path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{body}", body.len()).unwrap();
    let mut buf = Vec::new();
    s.read_to_end(&mut buf).unwrap();
    let text = String::from_utf8_lossy(&buf).to_string();
    let (head, body) = text.split_once("\r\n\r\n").unwrap_or((&text, ""));
    (head.lines().next().unwrap_or("").to_string(), body.to_string())
}

#[test]
fn the_data_api_saves_to_its_file_in_dev_and_start_serves_the_site_with_it() {
    let d = tmp("data-api");
    assert_eq!(agui_in(&d, &["init", "app", "--template", "server", "--yes"]).0, 0);
    let app = d.join("app");
    assert!(!app.join("package.json").exists() && !app.join("server").exists(), "the server template needs no Node");
    let wait = |port: u16| {
        let start = std::time::Instant::now();
        while std::net::TcpStream::connect(("127.0.0.1", port)).is_err() && start.elapsed().as_secs() < 10 {
            std::thread::sleep(std::time::Duration::from_millis(100));
        }
    };
    // agui dev
    let port = free_port();
    let mut child = Command::new(env!("CARGO_BIN_EXE_agui")).args(["dev", "--port", &port.to_string()]).current_dir(&app).stdout(Stdio::null()).stderr(Stdio::null()).spawn().unwrap();
    wait(port);
    let result = std::panic::catch_unwind(|| {
        let (code, body) = call(port, "POST", "/api/users", r#"{"name":"Linus","email":"linus@example.com"}"#);
        assert!(code.contains("201") && body.contains("\"id\":4"), "{code} {body}");
        assert!(call(port, "PATCH", "/api/users/4", r#"{"name":"Linus T"}"#).1.contains("Linus T"));
        assert!(call(port, "GET", "/api/users/9", "").0.contains("404"));
        assert!(call(port, "POST", "/api/users", "nope").0.contains("400"));
        let saved = std::fs::read_to_string(app.join("data/users.json")).unwrap();
        assert!(saved.contains("Linus T"), "{saved}");
        assert!(call(port, "DELETE", "/api/users/4", "").0.contains("200"));
        assert!(!std::fs::read_to_string(app.join("data/users.json")).unwrap().contains("Linus"));
        // the developer tools come with agui dev
        let (code, js) = get(port, "/__agui/devtools.js");
        assert!(code.contains("200") && js.contains("export function attach"), "{code}");
        assert!(get(port, "/").1.contains("/__agui/devtools.js"));
    });
    let _ = child.kill();
    let _ = child.wait();
    if let Err(e) = result {
        std::panic::resume_unwind(e);
    }
    // agui start: needs a build, then serves the pages, the files and the data API
    let (code, _, err) = agui_in(&app, &["start"]);
    assert!(code != 0 && err.contains("agui build"), "{err}");
    assert_eq!(agui_in(&app, &["build"]).0, 0);
    let port = free_port();
    let mut child = Command::new(env!("CARGO_BIN_EXE_agui")).args(["start"]).env("PORT", port.to_string()).current_dir(&app).stdout(Stdio::null()).stderr(Stdio::null()).spawn().unwrap();
    wait(port);
    let result = std::panic::catch_unwind(|| {
        assert!(get(port, "/").1.contains("<div id=\"app\""));
        // an address that is no page has not the home page's title
        let none = get(port, "/no-such-page").1;
        assert!(none.contains("<title>AGUI app</title>") && !none.contains("<meta name=\"description\"") && none.contains("<div id=\"app\"") && none.contains("rel=\"icon\""), "{none}");
        assert!(!get(port, "/users").1.contains("<title>AGUI app</title>"));
        let v = asset_version(&app.join("dist"));
        assert!(get(port, "/users").0.contains("200") && get(port, &format!("/agui/{v}/kit/agui-kit.js")).0.contains("200"));
        // the runtime: brotli (else gzip) when the browser takes it, as application/wasm, kept by the browser for good
        let wasm = format!("/agui/{v}/pkg-esm/agui_runtime_bg.wasm");
        let raw = std::fs::read(app.join("dist").join(wasm.trim_start_matches('/'))).unwrap();
        let (head, body) = get_with(port, &wasm, "Accept-Encoding: gzip, deflate, br\r\n");
        let lower = head.to_ascii_lowercase();
        assert!(lower.contains("content-encoding: br") && lower.contains("content-type: application/wasm") && lower.contains("immutable") && body.len() * 2 < raw.len(), "{head} {} of {}", body.len(), raw.len());
        let (head, body) = get_with(port, &wasm, "Accept-Encoding: gzip\r\n");
        assert!(head.to_ascii_lowercase().contains("content-encoding: gzip") && body.len() * 2 < raw.len(), "{head}");
        let mut plain = Vec::new();
        std::io::Read::read_to_end(&mut flate2::read::GzDecoder::new(&body[..]), &mut plain).unwrap();
        assert_eq!(plain, raw, "gzip gives the same bytes back");
        assert_eq!(get_with(port, &wasm, "").1, raw, "a browser that takes no compression gets the file as it is");
        // a page's artifact: asked again each time, 304 with no body when it did not change
        let (head, _) = get_with(port, "/pages/index.artifact.json", "");
        let tag = head.lines().find_map(|l| l.strip_prefix("ETag: ").or_else(|| l.strip_prefix("etag: "))).expect("an ETag").trim().to_string();
        assert!(head.contains("Cache-Control: no-cache"), "{head}");
        let (head, body) = get_with(port, "/pages/index.artifact.json", &format!("If-None-Match: {tag}\r\n"));
        assert!(head.starts_with("HTTP/1.1 304") && body.is_empty(), "{head}");
        assert!(get_with(port, "/pages/index.artifact.json", "If-None-Match: \"other\"\r\n").0.starts_with("HTTP/1.1 200"));
        // keep-alive: two GETs on one connection, each answer as long as its Content-Length says
        {
            use std::io::{BufRead, Read};
            let s = std::net::TcpStream::connect(("127.0.0.1", port)).unwrap();
            s.set_read_timeout(Some(std::time::Duration::from_secs(5))).unwrap();
            let mut r = std::io::BufReader::new(s.try_clone().unwrap());
            let mut w = s;
            for path in ["/routes.json", "/pages/index.artifact.json"] {
                write!(w, "GET {path} HTTP/1.1\r\nHost: localhost\r\n\r\n").unwrap();
                let (mut status, mut len, mut conn) = (String::new(), 0usize, String::new());
                r.read_line(&mut status).unwrap();
                loop {
                    let mut l = String::new();
                    r.read_line(&mut l).unwrap();
                    if l == "\r\n" {
                        break;
                    }
                    if let Some(v) = l.strip_prefix("Content-Length: ") {
                        len = v.trim().parse().unwrap();
                    }
                    if let Some(v) = l.strip_prefix("Connection: ") {
                        conn = v.trim().to_string();
                    }
                }
                let mut body = vec![0; len];
                r.read_exact(&mut body).unwrap();
                assert!(status.starts_with("HTTP/1.1 200") && conn == "keep-alive" && body.starts_with(b"{"), "{path}: {status} {conn}");
            }
        }
        // a POST still closes its connection
        assert!(call(port, "POST", "/api/users", r#"{"name":"Ada"}"#).0.contains("201"));
        assert!(get(port, "/api/users").1.contains("Ada Lovelace"));
        assert!(call(port, "POST", "/api/users", r#"{"name":"Grace"}"#).0.contains("201"));
        for bad in ["/../agui.json", "/%2e%2e/agui.json", "/data/users.json", "/.gitignore", "/nope.png"] {
            assert!(get(port, bad).0.contains("404"), "{bad}");
        }
        assert!(call(port, "POST", "/users", "{}").0.contains("405"));
        // a built site has no developer tools
        assert!(get(port, "/__agui/devtools.js").0.contains("404") && !get(port, "/").1.contains("devtools"));
    });
    let _ = child.kill();
    let _ = child.wait();
    if let Err(e) = result {
        std::panic::resume_unwind(e);
    }
}

/// Sends one request with headers; returns (status line, response head, body).
fn req(port: u16, method: &str, path: &str, headers: &[(&str, &str)], body: &str) -> (String, String, String) {
    use std::io::Read;
    let mut s = std::net::TcpStream::connect(("127.0.0.1", port)).unwrap();
    let extra: String = headers.iter().map(|(k, v)| format!("{k}: {v}\r\n")).collect();
    let host = if headers.iter().any(|(k, _)| k.eq_ignore_ascii_case("host")) { String::new() } else { "Host: localhost\r\n".into() };
    write!(s, "{method} {path} HTTP/1.1\r\n{host}{extra}Connection: close\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{body}", body.len()).unwrap();
    let mut buf = Vec::new();
    s.read_to_end(&mut buf).unwrap();
    let text = String::from_utf8_lossy(&buf).to_string();
    let (head, body) = text.split_once("\r\n\r\n").unwrap_or((&text, ""));
    (head.lines().next().unwrap_or("").to_string(), head.to_string(), body.to_string())
}

#[test]
fn the_screen_editor_changes_the_files_only_from_its_page_and_only_when_the_compiler_agrees() {
    let d = tmp("editor");
    assert_eq!(agui_in(&d, &["init", "app", "--template", "basic", "--yes"]).0, 0);
    let app = d.join("app");
    let about = app.join("src/pages/about.json");
    let original = std::fs::read_to_string(&about).unwrap();
    // lists of cards: written in the page, from the data API, from another server
    let list_page = |state: &str, extra: &str| format!(r#"{{"specVersion":"1","components":{{"Tile":{{"props":{{"name":{{"type":"string"}}}},"template":{{"kind":"element","tag":"div","children":[{{"kind":"text","value":{{"bind":"props.name"}}}}]}}}}}},"state":{state}{extra},"root":{{"kind":"element","tag":"div","children":[{{"kind":"each","of":{{"bind":"state.items"}},"as":"p","children":[{{"kind":"component","name":"Tile","props":{{"name":{{"bind":"p.name"}}}}}}]}}]}}}}"#);
    let items = r#"{"items":{"type":"array","items":{"fields":{"id":"number","name":"string"}},"initial":ITEMS}}"#;
    std::fs::write(app.join("src/pages/shop.json"), list_page(&items.replace("ITEMS", r#"[{"id":1,"name":"Alpha"},{"id":2,"name":"Beta"}]"#), "")).unwrap();
    std::fs::write(app.join("src/pages/stock.json"), list_page(&items.replace("ITEMS", "[]"), r#","resources":{"items":{"url":"/api/items","into":"items"}}"#)).unwrap();
    std::fs::write(app.join("src/pages/far.json"), list_page(&items.replace("ITEMS", "[]"), r#","resources":{"items":{"url":"/api/elsewhere?x=1","fields":{"items":"items"}}}"#)).unwrap();
    std::fs::create_dir_all(app.join("data")).unwrap();
    std::fs::write(app.join("data/items.json"), r#"[{"id":1,"name":"Pen"},{"id":2,"name":"Ink"}]"#).unwrap();
    let wait = |port: u16| {
        let start = std::time::Instant::now();
        while std::net::TcpStream::connect(("127.0.0.1", port)).is_err() && start.elapsed().as_secs() < 10 {
            std::thread::sleep(std::time::Duration::from_millis(100));
        }
    };
    let port = free_port();
    let mut child = Command::new(env!("CARGO_BIN_EXE_agui")).args(["dev", "--port", &port.to_string()]).current_dir(&app).env_remove("GEMINI_API_KEY").env_remove("GOOGLE_API_KEY").stdout(Stdio::null()).stderr(Stdio::null()).spawn().unwrap();
    wait(port);
    let result = std::panic::catch_unwind(|| {
        let page = get(port, "/about").1;
        let token = page.split("name=\"agui-edit\" content=\"").nth(1).and_then(|r| r.split('"').next()).expect("the dev page carries the editor's token").to_string();
        let edit = |body: &str| -> serde_json::Value { serde_json::from_str(&req(port, "POST", "/__agui/edit", &[("x-agui-edit", &token)], body).2).unwrap() };
        // only the page agui dev serves may edit: the token, and a Host that is this machine
        assert!(req(port, "POST", "/__agui/edit", &[], r#"{"op":"undo"}"#).0.contains("403"));
        assert!(req(port, "POST", "/__agui/edit", &[("x-agui-edit", "nope")], r#"{"op":"undo"}"#).0.contains("403"));
        assert!(req(port, "POST", "/__agui/edit", &[("x-agui-edit", &token), ("Host", "evil.example")], r#"{"op":"undo"}"#).0.contains("403"));
        // Page source: the file of the page at an address, as it is and in TextDSL
        let source = |path: &str| -> serde_json::Value { serde_json::from_str(&req(port, "POST", "/__agui/source", &[("x-agui-edit", &token)], &serde_json::json!({ "path": path }).to_string()).2).unwrap() };
        assert!(req(port, "POST", "/__agui/source", &[], r#"{"path":"/about"}"#).0.contains("403"));
        assert!(req(port, "POST", "/__agui/source", &[("x-agui-edit", &token), ("Host", "evil.example")], r#"{"path":"/about"}"#).0.contains("403"));
        assert!(!req(port, "GET", "/__agui/source", &[("x-agui-edit", &token)], "").0.contains("200"), "POST only");
        let seen = source("/about");
        assert_eq!((seen["ok"].as_bool(), seen["file"].as_str(), seen["json"].as_str()), (Some(true), Some("src/pages/about.json"), Some(original.as_str())), "{seen}");
        assert!(seen["dsl"].as_str().is_some_and(|t| t.len() * 2 < original.len() && !t.contains("\"kind\"")), "{seen}");
        assert_eq!(source("/about/"), seen, "a slash at the end is the same page");
        assert_eq!(source("/")["file"], "src/pages/index.json");
        for no in ["/nowhere", "/../agui", "/pages/about", "/about.json"] {
            let a = source(no);
            assert!(a["ok"] == false && a["json"].is_null() && a["error"].as_str().unwrap().contains("no page at"), "{no}: {a}");
        }
        assert_eq!(source("/index.html")["file"], "src/pages/index.json");
        for body in ["", "hello", "null", "{}", r#"{"path":5}"#] {
            let a: serde_json::Value = serde_json::from_str(&req(port, "POST", "/__agui/source", &[("x-agui-edit", &token)], body).2).unwrap();
            assert!(a["ok"] == false && a["json"].is_null() && a["error"].as_str().unwrap().contains("give path"), "{body}: {a}");
        }
        #[cfg(unix)]
        {
            // links among the pages do not show the project's other files
            std::fs::write(app.join(".env"), "KEY=hidden-value").unwrap();
            for (link, to, at) in [("envlink.json", "../../.env", "/envlink"), ("conf.json", "../../agui.json", "/conf"), ("linked", "../..", "/linked/agui")] {
                let here = app.join("src/pages").join(link);
                std::os::unix::fs::symlink(to, &here).unwrap();
                let a = source(at);
                std::fs::remove_file(&here).unwrap();
                assert!(a["ok"] == false && a["json"].is_null() && !a.to_string().contains("hidden-value"), "{link}: {a}");
            }
        }
        std::fs::write(&about, "{ not json").unwrap();
        let broken = source("/about");
        assert!(broken["ok"] == true && broken["json"] == "{ not json" && broken["dsl"].is_null() && broken["why"].as_str().unwrap().contains("not valid JSON"), "{broken}");
        std::fs::write(&about, &original).unwrap();
        // what can be added, and whether the AI is there (no key here)
        let info: serde_json::Value = serde_json::from_str(&req(port, "POST", "/__agui/editor", &[("x-agui-edit", &token)], "{}").2).unwrap();
        assert!(info["registry"]["components"]["Button"].is_object() && info["registry"]["components"]["Box"].is_object(), "{info}");
        assert_eq!(info["ai"], false);
        // a node: its JSON, its file; a part of a shared component points to the component's file and the instance
        let n = edit(r#"{"op":"node","route":"/about","at":"/root/children/0/children/2"}"#);
        assert_eq!((n["ok"].as_bool(), n["node"]["name"].as_str(), n["file"].as_str()), (Some(true), Some("Button"), Some("src/pages/about.json")), "{n}");
        let h = edit(r#"{"op":"node","route":"/about","at":"/root/children/0/children/0/~PageHeader/children/0"}"#);
        assert_eq!((h["file"].as_str(), h["templateOf"].as_str(), h["instance"].as_str()), (Some("src/components/page-header.json"), Some("PageHeader"), Some("/root/children/0/children/0")), "{h}");
        // a prop, a node added after, moved up, then removed: each a small change in the file
        assert_eq!(edit(r#"{"op":"set","route":"/about","at":"/root/children/0/children/2","path":"props/label","value":"Go home"}"#)["ok"], true);
        let text = std::fs::read_to_string(&about).unwrap();
        assert_eq!(text, original.replace("\"label\": \"Back home\"", "\"label\": \"Go home\""), "only the label changed");
        let a = edit(r#"{"op":"insert","route":"/about","at":"/root/children/0/children/2","where":"after","node":{"kind":"component","name":"Badge","props":{"label":"New"}}}"#);
        assert_eq!(a["at"], "/root/children/0/children/3", "{a}");
        let m = edit(r#"{"op":"move","route":"/about","at":"/root/children/0/children/3","dir":"up"}"#);
        assert_eq!(m["at"], "/root/children/0/children/2", "{m}");
        let v: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(&about).unwrap()).unwrap();
        assert_eq!(v["root"]["children"][0]["children"][2]["name"], "Badge");
        // the compiler says no: nothing is written, the report says why
        let bad = edit(r#"{"op":"insert","route":"/about","at":"/root/children/0/children/2","where":"after","node":{"kind":"component","name":"Buton","props":{"label":"x"}}}"#);
        assert_eq!(bad["ok"], false);
        assert!(bad["report"].as_str().unwrap().contains("UI2001") && !std::fs::read_to_string(&about).unwrap().contains("Buton"), "{bad}");
        assert_eq!(edit(r#"{"op":"delete","route":"/about","at":"/root/children/0/children/2"}"#)["ok"], true);
        // a card of a list: the node says which list it repeats in; a change goes to that one item
        let tile = edit(r#"{"op":"node","route":"/shop","at":"/root/children/0/children/0/~Tile/children/0"}"#);
        assert_eq!(tile["repeat"], serde_json::json!({"at": "/root/children/0", "of": "state.items", "as": "p"}), "{tile}");
        assert_eq!(edit(r#"{"op":"item","route":"/shop","list":"items","check":true}"#)["where"], "file");
        assert_eq!(edit(r#"{"op":"item","route":"/shop","list":"items","index":1,"id":2,"field":"name","value":"Beta 2"}"#)["ok"], true);
        let shop: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(app.join("src/pages/shop.json")).unwrap()).unwrap();
        assert_eq!(shop["state"]["items"]["initial"], serde_json::json!([{"id": 1, "name": "Alpha"}, {"id": 2, "name": "Beta 2"}]));
        assert_eq!(edit(r#"{"op":"item","route":"/stock","list":"items","check":true}"#)["where"], "data");
        assert_eq!(edit(r#"{"op":"item","route":"/stock","list":"items","index":1,"id":2,"field":"name","value":"Ink 2"}"#)["ok"], true);
        assert!(std::fs::read_to_string(app.join("data/items.json")).unwrap().contains("Ink 2"));
        let far = edit(r#"{"op":"item","route":"/far","list":"items","index":0,"id":1,"field":"name","value":"x"}"#);
        assert!(far["from"] == "server" && far["error"].as_str().unwrap().contains("/api/elsewhere"), "{far}");
        assert_eq!(edit(r#"{"op":"undo"}"#)["ok"], true);
        assert_eq!(edit(r#"{"op":"undo"}"#)["ok"], true);
        assert!(std::fs::read_to_string(app.join("data/items.json")).unwrap().contains("\"Ink\"") && std::fs::read_to_string(app.join("src/pages/shop.json")).unwrap().contains("\"Beta\""), "undo takes the item changes back");
        // the AI needs a key
        let ai = edit(r#"{"op":"ai","route":"/about","at":"/root/children/0","prompt":"add a button"}"#);
        assert!(ai["error"].as_str().unwrap().contains("GEMINI_API_KEY"), "{ai}");
        // undo, change by change, back to the file as it was
        for _ in 0..4 {
            assert_eq!(edit(r#"{"op":"undo"}"#)["ok"], true);
        }
        assert_eq!(std::fs::read_to_string(&about).unwrap(), original);
        assert_eq!(edit(r#"{"op":"undo"}"#)["ok"], false, "nothing left to undo");
    });
    let _ = child.kill();
    let _ = child.wait();
    if let Err(e) = result {
        std::panic::resume_unwind(e);
    }
    // agui start --edit: a password, a login, then the same changes, and the site is built again for every visitor
    let (code, _, err) = {
        let o = Command::new(env!("CARGO_BIN_EXE_agui")).args(["start", "--edit"]).env_remove("AGUI_EDIT_PASSWORD").current_dir(&app).output().unwrap();
        (o.status.code().unwrap(), String::new(), String::from_utf8_lossy(&o.stderr).to_string())
    };
    assert!(code != 0 && err.contains("AGUI_EDIT_PASSWORD"), "{err}");
    let cfg = std::fs::read_to_string(app.join("agui.json")).unwrap();
    std::fs::write(app.join("agui.json"), cfg.replacen('{', r#"{ "url": "https://shop.example.com","#, 1)).unwrap();
    let port = free_port();
    let mut child = Command::new(env!("CARGO_BIN_EXE_agui")).args(["start", "--edit", "--port", &port.to_string()]).env("AGUI_EDIT_PASSWORD", "a-test-password").current_dir(&app).stdout(Stdio::null()).stderr(Stdio::null()).spawn().unwrap();
    wait(port);
    let result = std::panic::catch_unwind(|| {
        assert!(get(port, "/about").1.contains("agui_editing=1"), "the page loads the editor for an editor only");
        assert!(get(port, "/about").1.contains(r#"<link rel="canonical" href="https://shop.example.com/about">"#), "the same head as the built page");
        assert!(!get(port, "/no-such-page").1.contains("<link rel=\"canonical\""));
        assert!(get(port, "/__agui/login").1.contains("password"));
        let change = r#"{"op":"set","route":"/about","at":"/root/children/0/children/2","path":"props/label","value":"Shop"}"#;
        assert!(req(port, "POST", "/__agui/edit", &[("x-agui-edit", "1")], change).0.contains("403"), "no login, no change");
        assert!(req(port, "POST", "/__agui/login", &[("x-agui-edit", "1")], r#"{"password":"wrong-one"}"#).0.contains("403"));
        assert!(req(port, "POST", "/__agui/login", &[], r#"{"password":"a-test-password"}"#).0.contains("403"), "a login comes from the login page");
        let (code, head, _) = req(port, "POST", "/__agui/login", &[("x-agui-edit", "1")], r#"{"password":"a-test-password"}"#);
        assert!(code.contains("200") && head.contains("HttpOnly") && head.contains("SameSite=Strict"), "{head}");
        let session = head.lines().find_map(|l| l.strip_prefix("Set-Cookie: agui_edit=")).and_then(|c| c.split(';').next()).unwrap().to_string();
        let cookie = format!("agui_edit={session}");
        assert!(req(port, "POST", "/__agui/edit", &[("cookie", &cookie)], change).0.contains("403"), "a change carries the header too");
        let a: serde_json::Value = serde_json::from_str(&req(port, "POST", "/__agui/edit", &[("cookie", &cookie), ("x-agui-edit", "1")], change).2).unwrap();
        assert_eq!(a["ok"], true, "{a}");
        assert!(std::fs::read_to_string(&about).unwrap().contains("\"label\": \"Shop\""));
        // built again: every visitor gets the new page, without its source map; an editor gets the source map
        let built = std::fs::read_to_string(app.join("dist/pages/about.artifact.json")).unwrap();
        assert!(built.contains("Shop") && !built.contains("\"source\""));
        assert!(get(port, "/pages/about.artifact.json").1.contains("Shop"));
        assert!(req(port, "GET", "/pages/about.artifact.json", &[("cookie", &cookie)], "").2.contains("\"source\""));
        // log out: the session is gone
        req(port, "POST", "/__agui/logout", &[("cookie", &cookie)], "");
        assert!(req(port, "POST", "/__agui/edit", &[("cookie", &cookie), ("x-agui-edit", "1")], change).0.contains("403"));
    });
    let _ = child.kill();
    let _ = child.wait();
    if let Err(e) = result {
        std::panic::resume_unwind(e);
    }
}
