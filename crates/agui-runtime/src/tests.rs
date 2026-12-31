use super::*;
use agui_compiler::compile;
use agui_registry::{InMemory, Manifest};
use std::path::PathBuf;

fn root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..")
}
fn registry(name: &str) -> InMemory {
    // minimal-ui lives in registry/, solidui is a pinned copy of solidUI's own registry in vendor/
    let dir = if name == "solidui" { "vendor" } else { "registry" };
    InMemory(Manifest::load(&root().join(format!("{dir}/{name}/manifest.json"))).unwrap())
}
fn runtime(doc: &str, reg: &str) -> Runtime {
    let r = compile(doc, &registry(reg));
    let art = r.artifact.unwrap_or_else(|| panic!("did not compile: {:?}", r.diagnostics));
    Runtime::new(art).unwrap()
}
fn example(name: &str, reg: &str) -> Runtime {
    runtime(&std::fs::read_to_string(root().join(format!("spec/examples/{name}.json"))).unwrap(), reg)
}

/// Decodes ops into one readable line each, resolving strings. `strings` must hold every string so far.
fn decode(ops: &[u32], strings: &[String]) -> Vec<String> {
    let s = |i: u32| strings[i as usize].clone();
    let val = |t: u32, a: u32, b: u32| match t {
        0 => "null".to_string(),
        1 => format!("{}", a == 1),
        2 => format!("{}", fmt_num(f64::from_bits(a as u64 | (b as u64) << 32))),
        3 => format!("{:?}", s(a)),
        _ => s(a),
    };
    let id = |x: u32| if x == op::NONE { "ROOT".to_string() } else { x.to_string() };
    let mut out = vec![];
    let mut i = 0;
    while i < ops.len() {
        match ops[i] {
            op::CREATE => { out.push(format!("CREATE {} {} {}", ops[i + 1], ["component", "element", "text"][ops[i + 2] as usize], s(ops[i + 3]))); i += 4 }
            op::SET_PROP => { out.push(format!("SET_PROP {} {} = {}", ops[i + 1], s(ops[i + 2]), val(ops[i + 3], ops[i + 4], ops[i + 5]))); i += 6 }
            op::SET_TEXT => { out.push(format!("SET_TEXT {} {}", ops[i + 1], val(ops[i + 2], ops[i + 3], ops[i + 4]))); i += 5 }
            op::INSERT => { out.push(format!("INSERT {} into {} before {}", ops[i + 2], id(ops[i + 1]), id(ops[i + 3]))); i += 4 }
            op::REMOVE => { out.push(format!("REMOVE {}", ops[i + 1])); i += 2 }
            op::LISTEN => { out.push(format!("LISTEN {} {}", ops[i + 1], s(ops[i + 2]))); i += 3 }
            other => panic!("bad op {other}"),
        }
    }
    out
}

struct H {
    rt: Runtime,
    strings: Vec<String>,
}
impl H {
    fn new(rt: Runtime) -> H {
        H { rt, strings: vec![] }
    }
    fn ops(&mut self) -> Vec<String> {
        let o = self.rt.take_ops();
        self.strings.extend(self.rt.take_strings());
        for (i, s) in self.rt.take_reused() {
            self.strings[i as usize] = s;
        }
        decode(&o, &self.strings)
    }
    fn mount(&mut self) -> Vec<String> {
        self.rt.mount_all();
        self.ops()
    }
    fn press(&mut self, node: usize) -> Vec<String> {
        self.rt.dispatch(node, "press", "{}");
        self.ops()
    }
}
fn find(h: &H, name: &str, nth: usize) -> usize {
    h.rt.stat.iter().enumerate().filter(|(_, n)| n.name.as_deref() == Some(name)).nth(nth).unwrap().0
}

#[test]
fn counter_update_emits_exactly_one_op() {
    let mut h = H::new(example("counter", "minimal-ui"));
    let first = h.mount();
    assert!(first.iter().any(|l| l.starts_with("CREATE") && l.ends_with("Card")));
    assert!(first.iter().any(|l| l == "LISTEN 3 press"), "{first:?}");
    let button = find(&h, "Button", 0);
    let after = h.press(button);
    assert_eq!(after.len(), 1, "{after:?}");
    assert!(after[0].starts_with("SET_PROP") && after[0].ends_with("= 1"), "{after:?}");
    assert_eq!(h.press(button), vec!["SET_PROP 2 content = 2".to_string()]);
}

#[test]
fn writing_the_same_value_emits_nothing() {
    let rt = runtime(r#"{"specVersion":"1","state":{"on":{"type":"boolean","initial":true}},"root":{"kind":"fragment","children":[
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.on"}}},
        {"kind":"component","name":"Button","props":{"label":"x"},"on":{"press":[{"action":"state.set","target":"on","value":true}]}}]}}"#, "minimal-ui");
    let mut h = H::new(rt);
    h.mount();
    let b = find(&h, "Button", 0);
    assert!(h.press(b).is_empty());
}

#[test]
fn visible_mounts_inserts_in_order_and_unmounts() {
    let rt = runtime(r#"{"specVersion":"1","state":{"open":{"type":"boolean","initial":false}},"root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":"first"}},
        {"kind":"component","name":"Text","props":{"content":"panel"},"visible":{"bind":"state.open"}},
        {"kind":"component","name":"Button","props":{"label":"toggle"},"on":{"press":[{"action":"state.update","target":"open","op":"toggle"}]}}]}}"#, "minimal-ui");
    let mut h = H::new(rt);
    let m = h.mount();
    assert!(!m.iter().any(|l| l.contains("CREATE 2")), "hidden node must not be created: {m:?}");
    let b = find(&h, "Button", 0);
    let on = h.press(b);
    assert_eq!(on.first().map(String::as_str), Some("CREATE 2 component Text"));
    assert_eq!(on.last().map(String::as_str), Some("INSERT 2 into 0 before 3"), "{on:?}"); // before the button
    assert_eq!(h.press(b), vec!["REMOVE 2".to_string()]);
}

#[test]
fn hidden_parent_hides_children_and_their_updates_cost_nothing() {
    let rt = runtime(r#"{"specVersion":"1","state":{"show":{"type":"boolean","initial":false},"n":{"type":"number","initial":0}},"root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Card","visible":{"bind":"state.show"},"children":[{"kind":"component","name":"Text","props":{"content":{"bind":"state.n"}}}]},
        {"kind":"component","name":"Button","props":{"label":"inc"},"on":{"press":[{"action":"state.update","target":"n","op":"inc"}]}},
        {"kind":"component","name":"Button","props":{"label":"show"},"on":{"press":[{"action":"state.set","target":"show","value":true}]}}]}}"#, "minimal-ui");
    let mut h = H::new(rt);
    h.mount();
    let (inc, show) = (find(&h, "Button", 0), find(&h, "Button", 1));
    assert!(h.press(inc).is_empty(), "text under a hidden card is not live");
    let shown = h.press(show);
    assert!(shown.iter().any(|l| l.contains("content = 1")), "the card appears with the current value: {shown:?}");
}

#[test]
fn disabled_expression_emits_only_when_the_boolean_flips() {
    let mut h = H::new(example("signup", "minimal-ui"));
    h.mount();
    let more = find(&h, "Button", 0);
    let first = h.press(more); // qty 1 -> 2: Less becomes enabled, and the quantity text changes
    assert!(first.iter().any(|l| l.contains("disabled = false")), "{first:?}");
    let second = h.press(more); // qty 2 -> 3: only the text changes
    assert!(!second.iter().any(|l| l.contains("disabled")), "{second:?}");
    assert_eq!(second.len(), 1);
}

#[test]
fn actions_in_one_handler_see_earlier_writes_and_payload_feeds_state() {
    let rt = runtime(r#"{"specVersion":"1","state":{"n":{"type":"number","initial":1},"m":{"type":"number","initial":0},"s":{"type":"string","initial":""}},"root":{"kind":"fragment","children":[
        {"kind":"component","name":"Button","props":{"label":"go"},"on":{"press":[{"action":"state.update","target":"n","op":"inc"},{"action":"state.set","target":"m","value":{"fn":"mul","args":[{"bind":"state.n"},10]}}]}},
        {"kind":"component","name":"Input","props":{"label":"i"},"on":{"change":[{"action":"state.set","target":"s","value":{"bind":"event.value"}}]}},
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.m"}}},
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.s"}}}]}}"#, "minimal-ui");
    let mut h = H::new(rt);
    h.mount();
    h.press(find(&h, "Button", 0));
    assert_eq!(h.rt.state_value("m"), Some(Val::Num(20.0)));
    h.rt.dispatch(find(&h, "Input", 0), "change", r#"{"value":"hi"}"#);
    assert_eq!(h.rt.state_value("s"), Some(Val::Str("hi".into())));
}

#[test]
fn every_valid_conformance_fixture_mounts_and_every_handler_runs() {
    let dir = root().join("tests/conformance");
    let reg = registry("minimal-ui");
    let mut mounted = 0;
    for e in std::fs::read_dir(dir).unwrap() {
        let p = e.unwrap().path();
        let f: Value = serde_json::from_str(&std::fs::read_to_string(&p).unwrap()).unwrap();
        let r = compile(&f["input"].to_string(), &reg);
        let Some(art) = r.artifact else { continue };
        let mut rt = Runtime::new(art).unwrap_or_else(|e| panic!("{}: {e}", p.display()));
        rt.mount_all();
        let _ = rt.take_ops();
        let handlers: Vec<(usize, String)> = rt.stat.iter().enumerate().flat_map(|(i, n)| n.on.iter().map(move |(k, _)| (i, k.to_string()))).collect();
        for (i, ev) in handlers {
            rt.dispatch(i, &ev, r#"{"value":"x"}"#);
            let _ = rt.take_ops();
        }
        mounted += 1;
    }
    assert!(mounted >= 10, "only {mounted} fixtures mounted");
}

// ---- resources ----
fn weather(extra: &str) -> H {
    H::new(runtime(&format!(r#"{{"specVersion":"1","state":{{"city":{{"type":"string","initial":"-"}},"busy":{{"type":"boolean","initial":false}},"err":{{"type":"string","initial":""}},"temp":{{"type":"number","initial":0}}}},
      "resources":{{"w":{{"url":"https://api.example.com/w","into":"city","path":"data.city","loading":"busy","error":"err"{extra}}}}},
      "root":{{"kind":"component","name":"Stack","children":[
        {{"kind":"component","name":"Text","props":{{"content":{{"bind":"state.city"}}}}}},
        {{"kind":"component","name":"Text","props":{{"content":{{"fn":"if","args":[{{"bind":"state.busy"}},"loading","idle"]}}}}}},
        {{"kind":"component","name":"Text","props":{{"content":{{"bind":"state.err"}}}}}},
        {{"kind":"component","name":"Text","props":{{"content":{{"bind":"state.temp"}}}}}},
        {{"kind":"component","name":"Button","props":{{"label":"Reload"}},"on":{{"press":[{{"action":"resource.refetch","resource":"w"}}]}}}}]}}}}"#), "minimal-ui"))
}
fn fetches(h: &mut H) -> Vec<(String, u32)> {
    h.rt.take_effects().into_iter().filter_map(|e| match e { Effect::Fetch { url, id, .. } => Some((url, id)), _ => None }).collect()
}

#[test]
fn an_auto_resource_fetches_once_and_the_first_frame_already_shows_loading() {
    let mut h = weather("");
    let m = h.mount();
    assert!(m.iter().any(|l| l.contains("content = \"loading\"")), "{m:?}");
    assert_eq!(fetches(&mut h), vec![("https://api.example.com/w".to_string(), 1)]);
}

#[test]
fn an_answer_writes_the_path_value_and_clears_loading_with_minimal_ops() {
    let mut h = weather("");
    h.mount();
    fetches(&mut h);
    h.rt.resource_result("w", 1, true, r#"{"data":{"city":"Pune"}}"#);
    let ops = h.ops();
    assert_eq!(ops.len(), 2, "city text and loading text only: {ops:?}");
    assert!(ops.iter().any(|l| l.ends_with("= \"Pune\"")) && ops.iter().any(|l| l.ends_with("= \"idle\"")), "{ops:?}");
    assert_eq!(h.rt.state_value("busy"), Some(Val::Bool(false)));
}

#[test]
fn a_stale_answer_is_dropped_and_the_latest_one_wins() {
    let mut h = weather("");
    h.mount();
    fetches(&mut h);
    let b = find(&h, "Button", 0);
    h.press(b);
    h.press(b);
    let ids: Vec<u32> = fetches(&mut h).into_iter().map(|f| f.1).collect();
    assert_eq!(ids, vec![2, 3]);
    h.rt.resource_result("w", 3, true, r#"{"data":{"city":"New"}}"#);
    h.rt.resource_result("w", 2, true, r#"{"data":{"city":"Old"}}"#); // arrives late
    assert_eq!(h.rt.state_value("city"), Some(Val::Str("New".into())));
}

#[test]
fn a_failure_sets_error_keeps_the_old_value_and_a_retry_clears_the_error() {
    let mut h = weather("");
    h.mount();
    fetches(&mut h);
    h.rt.resource_result("w", 1, true, r#"{"data":{"city":"Pune"}}"#);
    let b = find(&h, "Button", 0);
    h.press(b);
    h.rt.resource_result("w", 2, false, "network down");
    assert_eq!(h.rt.state_value("err"), Some(Val::Str("network down".into())));
    assert_eq!(h.rt.state_value("city"), Some(Val::Str("Pune".into())));
    assert_eq!(h.rt.state_value("busy"), Some(Val::Bool(false)));
    h.press(b);
    assert_eq!(h.rt.state_value("err"), Some(Val::Str(String::new())));
    assert_eq!(h.rt.state_value("busy"), Some(Val::Bool(true)));
}

#[test]
fn bad_answers_become_errors_not_panics() {
    for (body, want) in [
        ("not json", "not JSON"),
        (r#"{"data":{}}"#, "'data.city' not found"),
        (r#"{"data":{"city":{"a":1}}}"#, "got an object"),
        (r#"{"data":{"city":null}}"#, "got null"),
    ] {
        let mut h = weather("");
        h.mount();
        fetches(&mut h);
        h.rt.resource_result("w", 1, true, body);
        match h.rt.state_value("err") {
            Some(Val::Str(e)) => assert!(e.contains(want), "{body}: {e}"),
            other => panic!("{other:?}"),
        }
        assert_eq!(h.rt.state_value("city"), Some(Val::Str("-".into())));
    }
}

#[test]
fn numbers_become_text_for_string_states_and_strictly_numbers_for_number_states() {
    let mut h = weather("");
    h.mount();
    fetches(&mut h);
    h.rt.resource_result("w", 1, true, r#"{"data":{"city":12.5}}"#);
    assert_eq!(h.rt.state_value("city"), Some(Val::Str("12.5".into())));
    let mut h = H::new(runtime(r#"{"specVersion":"1","state":{"t":{"type":"number","initial":0}},"resources":{"w":{"url":"https://x.test/t","into":"t","path":"list.1"}},
        "root":{"kind":"component","name":"Text","props":{"content":{"bind":"state.t"}}}}"#, "minimal-ui"));
    h.mount();
    h.rt.resource_result("w", 1, true, r#"{"list":[1,22,3]}"#);
    assert_eq!(h.rt.state_value("t"), Some(Val::Num(22.0)));
}

#[test]
fn auto_false_waits_for_refetch() {
    let mut h = weather(r#","auto":false"#);
    h.mount();
    assert!(fetches(&mut h).is_empty());
    assert_eq!(h.rt.state_value("busy"), Some(Val::Bool(false)));
    let b = find(&h, "Button", 0);
    h.press(b);
    assert_eq!(fetches(&mut h).len(), 1);
}

#[test]
fn nav_go_reaches_the_host_and_changes_no_state() {
    let rt = runtime(r##"{"specVersion":"1","root":{"kind":"component","name":"Button","props":{"label":"Go"},"on":{"press":[{"action":"nav.go","to":"/pricing"}]}}}"##, "minimal-ui");
    let mut h = H::new(rt);
    h.mount();
    assert!(h.press(0).is_empty());
    assert_eq!(h.rt.take_effects(), vec![Effect::Navigate("/pricing".to_string())]);
}

#[test]
fn theme_toggle_asks_the_host_and_changes_no_state() {
    let rt = runtime(r##"{"specVersion":"1","root":{"kind":"component","name":"Button","props":{"label":"Theme"},"on":{"press":[{"action":"theme.toggle"}]}}}"##, "minimal-ui");
    let mut h = H::new(rt);
    h.mount();
    assert!(h.press(0).is_empty());
    assert_eq!(h.rt.take_effects(), vec![Effect::ToggleTheme]);
}

// ---- each and array state ----
const TODOS: &str = r#"{"specVersion":"1","state":{
    "todos":{"type":"array","items":{"fields":{"title":"string","done":"boolean"}},"initial":[{"title":"a","done":false},{"title":"b","done":true}]},
    "draft":{"type":"string","initial":""},"busy":{"type":"boolean","initial":false}},
  "root":{"kind":"component","name":"Stack","children":[
    {"kind":"component","name":"Text","props":{"content":"top"}},
    {"kind":"each","of":{"bind":"state.todos"},"as":"todo","children":[
      {"kind":"component","name":"Text","props":{"content":{"bind":"todo.title"}}},
      {"kind":"component","name":"Badge","props":{"label":"done"},"visible":{"bind":"todo.done"}},
      {"kind":"component","name":"Button","props":{"label":"flip","disabled":{"bind":"state.busy"}},"on":{"press":[{"action":"list.set","target":"todos","index":{"bind":"index"},"field":"done","value":{"fn":"not","args":[{"bind":"todo.done"}]}}]}},
      {"kind":"component","name":"Button","props":{"label":"del"},"on":{"press":[{"action":"list.remove","target":"todos","index":{"bind":"index"}}]}}]},
    {"kind":"component","name":"Input","props":{"label":"new","value":{"bind":"state.draft"}},"on":{"change":[{"action":"state.set","target":"draft","value":{"bind":"event.value"}}]}},
    {"kind":"component","name":"Button","props":{"label":"add"},"on":{"press":[{"action":"list.append","target":"todos","value":{"title":{"bind":"state.draft"},"done":false}},{"action":"state.set","target":"draft","value":""}]}},
    {"kind":"component","name":"Button","props":{"label":"clear"},"on":{"press":[{"action":"list.clear","target":"todos"}]}},
    {"kind":"component","name":"Text","props":{"content":{"fn":"concat","args":[{"bind":"state.todos"}]}},"visible":false},
    {"kind":"component","name":"Text","props":{"content":{"fn":"length","args":[{"bind":"state.todos"}]}}}]}}"#;

fn todos() -> H {
    let mut h = H::new(runtime(&TODOS.replace(r#"{"fn":"concat","args":[{"bind":"state.todos"}]}"#, r#""-""#), "minimal-ui"));
    h.mount();
    h
}
fn btn(h: &H, label: &str, nth: usize) -> usize {
    // the live node ids of Buttons with this label, in document order
    let mut ids: Vec<usize> = h.rt.dom_children(None).iter().flat_map(|&r| h.walk(r)).filter(|&n| h.rt.stat[h.rt.nodes[n].src].name.as_deref() == Some("Button") && h.label(n) == label).collect();
    ids.sort_by_key(|&n| h.order(n));
    ids[nth]
}
impl H {
    fn walk(&self, n: usize) -> Vec<usize> {
        let mut out = vec![];
        if self.rt.nodes[n].mounted {
            out.push(n);
            for &c in &self.rt.nodes[n].kids {
                if self.rt.is_each(c) {
                    for i in &self.rt.nodes[c].insts {
                        for &r in &i.roots {
                            out.extend(self.walk(r));
                        }
                    }
                } else {
                    out.extend(self.walk(c));
                }
            }
        }
        out
    }
    fn label(&self, n: usize) -> String {
        match self.rt.site_value(self.rt.nodes[n].sites.iter().copied().find(|&s| matches!(self.rt.sites[s].kind, SiteKind::Prop(_)) && self.rt.stat[self.rt.sites[s].src].prop_names.get(match self.rt.sites[s].kind { SiteKind::Prop(k) => k, _ => 0 }).map(|x| &**x == "label").unwrap_or(false)).unwrap()) {
            Val::Str(s) => s,
            _ => String::new(),
        }
    }
    fn order(&self, n: usize) -> usize {
        self.rt.dom_children(None).iter().flat_map(|&r| self.walk(r)).position(|x| x == n).unwrap()
    }
    /// Every live, mounted text in document order, with its current content.
    fn shown(&self) -> Vec<String> {
        self.rt.dom_children(None).iter().flat_map(|&r| self.walk(r)).filter(|&n| self.rt.stat[self.rt.nodes[n].src].name.as_deref() == Some("Text") || self.rt.stat[self.rt.nodes[n].src].name.as_deref() == Some("Badge")).map(|n| {
            let s = self.rt.nodes[n].sites.iter().copied().find(|&s| matches!(self.rt.sites[s].kind, SiteKind::Prop(_))).unwrap();
            self.rt.site_value(s).text()
        }).collect()
    }
}

#[test]
fn each_mounts_one_copy_per_item_in_place_with_item_values() {
    let mut h = H::new(runtime(&TODOS.replace(r#"{"fn":"concat","args":[{"bind":"state.todos"}]}"#, r#""-""#), "minimal-ui"));
    let m = h.mount();
    assert_eq!(h.shown(), ["top", "a", "b", "done", "2"].map(String::from), "second item is done so its badge shows: {m:?}");
    // the first item's row goes in before the Input and after "top"
    assert!(m.iter().filter(|l| l.starts_with("CREATE")).count() > 10);
}

#[test]
fn append_adds_one_row_at_the_right_place_and_costs_few_ops() {
    let mut h = todos();
    h.rt.dispatch(find(&h, "Input", 0), "change", r#"{"value":"c"}"#);
    h.ops();
    let ops = h.press(btn(&h, "add", 0));
    let inserts = ops.iter().filter(|l| l.starts_with("INSERT")).count();
    assert!(ops.iter().any(|l| l.ends_with("= \"c\"")), "{ops:?}");
    assert!(!ops.iter().any(|l| l.contains("content = \"a\"") || l.contains("content = \"b\"")), "existing rows untouched: {ops:?}");
    assert!(inserts <= 5, "new row (text, badge hidden, two buttons) + root insert only: {ops:?}");
    assert_eq!(h.shown(), ["top", "a", "b", "done", "c", "3"].map(String::from));
    // inserted before the Input that follows the list
    let last_insert = ops.iter().rev().find(|l| l.starts_with("INSERT")).unwrap();
    assert!(last_insert.contains("before"), "{last_insert}");
}

#[test]
fn removing_the_first_row_shifts_values_up_and_drops_the_last_instance() {
    let mut h = todos();
    let ops = h.press(btn(&h, "del", 0));
    assert_eq!(h.shown(), ["top", "b", "done", "1"].map(String::from), "{ops:?}");
    assert_eq!(ops.iter().filter(|l| l.starts_with("REMOVE")).count(), 4, "one REMOVE per root of the dropped copy: {ops:?}");
}

#[test]
fn an_item_field_change_updates_only_what_reads_it() {
    let mut h = todos();
    let ops = h.press(btn(&h, "flip", 0)); // a: done false -> true
    assert_eq!(h.shown(), ["top", "a", "done", "b", "done", "2"].map(String::from), "{ops:?}");
    // title text did not change, so no SET for it; only the badge appears
    assert!(!ops.iter().any(|l| l.starts_with("SET_PROP") && l.contains("\"a\"")), "{ops:?}");
    let ops = h.press(btn(&h, "flip", 0));
    assert_eq!(ops.iter().filter(|l| l.starts_with("REMOVE")).count(), 1, "{ops:?}");
}

#[test]
fn outer_state_reaches_into_every_row() {
    let mut h = todos();
    let idx = h.rt.state_decl.keys().position(|k| k == "busy").unwrap();
    h.rt.write(idx, Val::Bool(true));
    h.rt.flush();
    let ops = h.ops();
    assert_eq!(ops.iter().filter(|l| l.contains("disabled = true")).count(), 2, "one flip button per row: {ops:?}");
}

#[test]
fn clear_removes_everything_and_the_slots_are_reused() {
    let mut h = todos();
    h.press(btn(&h, "clear", 0));
    assert_eq!(h.shown(), ["top", "0"].map(String::from));
    let ids_before = h.rt.nodes.len();
    for _ in 0..3 {
        h.rt.dispatch(find(&h, "Input", 0), "change", r#"{"value":"x"}"#);
        h.press(btn(&h, "add", 0));
        h.press(btn(&h, "clear", 0));
    }
    assert!(h.rt.nodes.len() <= ids_before + 8, "node ids are reused, not leaked: {} -> {}", ids_before, h.rt.nodes.len());
    assert_eq!(h.shown(), ["top", "0"].map(String::from));
}

#[test]
fn a_late_event_for_a_removed_row_is_ignored() {
    let mut h = todos();
    let del = btn(&h, "del", 1);
    h.press(btn(&h, "del", 0));
    h.press(btn(&h, "clear", 0));
    h.rt.dispatch(del, "press", "{}"); // the host still held the old id
    assert!(h.ops().is_empty());
}

#[test]
fn a_hidden_parent_hides_the_whole_list_and_it_comes_back_with_current_data() {
    let rt = runtime(r#"{"specVersion":"1","state":{"show":{"type":"boolean","initial":false},"xs":{"type":"array","items":"string","initial":["p","q"]}},"root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Card","visible":{"bind":"state.show"},"children":[{"kind":"each","of":{"bind":"state.xs"},"children":[{"kind":"component","name":"Text","props":{"content":{"bind":"item"}}}]}]},
        {"kind":"component","name":"Button","props":{"label":"show"},"on":{"press":[{"action":"state.update","target":"show","op":"toggle"}]}},
        {"kind":"component","name":"Button","props":{"label":"add"},"on":{"press":[{"action":"list.append","target":"xs","value":"r"}]}}]}}"#, "minimal-ui");
    let mut h = H::new(rt);
    let m = h.mount();
    assert!(!m.iter().any(|l| l.contains("\"p\"")), "hidden card builds nothing: {m:?}");
    h.press(find(&h, "Button", 1));
    assert!(h.ops().is_empty(), "list edits under a hidden card cost nothing");
    let shown = h.press(find(&h, "Button", 0));
    assert_eq!(shown.iter().filter(|l| l.contains("content = \"")).count(), 3, "{shown:?}");
    let hide = h.press(find(&h, "Button", 0));
    assert_eq!(hide, vec![format!("REMOVE {}", find(&h, "Card", 0))]);
}

#[test]
fn scalar_items_and_index_and_bad_indexes() {
    let rt = runtime(r#"{"specVersion":"1","state":{"xs":{"type":"array","items":"number","initial":[10,20,30]}},"root":{"kind":"component","name":"Stack","children":[
        {"kind":"each","of":{"bind":"state.xs"},"as":"x","children":[{"kind":"component","name":"Text","props":{"content":{"fn":"concat","args":[{"bind":"index"},":",{"bind":"x"}]}}}]},
        {"kind":"component","name":"Button","props":{"label":"bad"},"on":{"press":[{"action":"list.remove","target":"xs","index":9},{"action":"list.remove","target":"xs","index":-1},{"action":"list.remove","target":"xs","index":1.5},{"action":"list.set","target":"xs","index":7,"value":1}]}},
        {"kind":"component","name":"Button","props":{"label":"bump"},"on":{"press":[{"action":"list.set","target":"xs","index":1,"value":{"fn":"add","args":[5,6]}}]}}]}}"#, "minimal-ui");
    let mut h = H::new(rt);
    h.mount();
    assert_eq!(h.shown(), ["0:10", "1:20", "2:30"].map(String::from));
    assert!(h.press(find(&h, "Button", 0)).is_empty(), "out-of-range, negative and fractional indexes are ignored");
    h.press(find(&h, "Button", 1));
    assert_eq!(h.shown(), ["0:10", "1:11", "2:30"].map(String::from));
}

#[test]
fn append_coerces_loose_event_values_to_the_declared_item_types() {
    let rt = runtime(r#"{"specVersion":"1","state":{"xs":{"type":"array","items":{"fields":{"n":"number","s":"string","b":"boolean"}}}},"root":{"kind":"component","name":"Input","props":{"label":"i"},"on":{"change":[{"action":"list.append","target":"xs","value":{"n":{"bind":"event.value"},"s":{"bind":"event.value"},"b":{"bind":"event.value"}}}]}}}"#, "minimal-ui");
    let mut h = H::new(rt);
    h.mount();
    h.rt.dispatch(0, "change", r#"{"value":"12"}"#);
    h.rt.dispatch(0, "change", r#"{"value":"zz"}"#);
    match h.rt.state_value("xs") {
        Some(Val::List(l)) => assert_eq!(l, vec![serde_json::json!({"n":12,"s":"12","b":true}), serde_json::json!({"n":0,"s":"zz","b":true})]),
        other => panic!("{other:?}"),
    }
}

#[test]
fn a_resource_fills_a_list_and_bad_items_become_errors() {
    let doc = r##"{"specVersion":"1","state":{"ts":{"type":"array","items":{"fields":{"title":"string","n":"number"}}},"err":{"type":"string","initial":""}},
      "resources":{"r":{"url":"https://x.test/t","into":"ts","path":"data.items","error":"err"}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"each","of":{"bind":"state.ts"},"as":"t","children":[{"kind":"component","name":"Text","props":{"content":{"fn":"concat","args":[{"bind":"t.title"},"#",{"bind":"t.n"}]}}}]},
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.err"}}}]}}"##;
    let mut h = H::new(runtime(doc, "minimal-ui"));
    h.mount();
    h.rt.resource_result("r", 1, true, r#"{"data":{"items":[{"title":"x","n":1,"extra":true},{"title":"y","n":2}]}}"#);
    assert_eq!(h.shown(), ["x#1", "y#2", ""].map(String::from));
    let mut h = H::new(runtime(doc, "minimal-ui"));
    h.mount();
    h.rt.resource_result("r", 1, true, r#"{"data":{"items":[{"title":"x","n":"one"}]}}"#);
    assert!(h.shown().last().unwrap().contains("item 0: 'n': expected a number"), "{:?}", h.shown());
    assert_eq!(h.shown().len(), 1, "no rows on error");
}

#[test]
fn one_answer_fills_several_states_all_or_nothing() {
    let doc = r#"{"specVersion":"1","state":{"city":{"type":"string","initial":"-"},"temp":{"type":"number","initial":0},"err":{"type":"string","initial":""}},
      "resources":{"w":{"url":"https://x.test/w","fields":{"city":"city","temp":"main.tempC"},"error":"err"}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.city"}}},
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.temp"}}},
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.err"}}}]}}"#;
    let mut h = H::new(runtime(doc, "minimal-ui"));
    h.mount();
    assert_eq!(fetches(&mut h).len(), 1, "one request, not one per field");
    h.rt.resource_result("w", 1, true, r#"{"city":"Pune","main":{"tempC":21}}"#);
    assert_eq!(h.shown(), ["Pune", "21", ""].map(String::from));
    let mut h = H::new(runtime(doc, "minimal-ui"));
    h.mount();
    h.rt.resource_result("w", 1, true, r#"{"city":"Pune","main":{"tempC":"hot"}}"#);
    assert_eq!(h.rt.state_value("city"), Some(Val::Str("-".into())), "city is not written when temp fails");
    match h.rt.state_value("err") {
        Some(Val::Str(e)) => assert!(e.starts_with("temp: expected a number"), "{e}"),
        other => panic!("{other:?}"),
    }
}

#[test]
fn a_url_placeholder_is_the_state_at_request_time_and_percent_encoded() {
    let doc = r#"{"specVersion":"1","state":{"q":{"type":"string","initial":""},"page":{"type":"number","initial":1},"res":{"type":"string","initial":""}},
      "resources":{"r":{"url":"https://api.example.com/search?q={q}&page={page}","into":"res"}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.res"}}},
        {"kind":"component","name":"Button","props":{"label":"Go"},"on":{"press":[
          {"action":"state.set","target":"q","value":"a b&c/é"},{"action":"state.set","target":"page","value":2.5},{"action":"resource.refetch","resource":"r"}]}}]}}"#;
    let mut h = H::new(runtime(doc, "minimal-ui"));
    h.mount();
    assert_eq!(fetches(&mut h), vec![("https://api.example.com/search?q=&page=1".to_string(), 1)], "the first request uses the initial state");
    let b = find(&h, "Button", 0);
    h.press(b);
    assert_eq!(
        fetches(&mut h),
        vec![("https://api.example.com/search?q=a%20b%26c%2F%C3%A9&page=2.5".to_string(), 2)],
        "refetch sees what the same handler just wrote, and the value cannot add a '&' or '/' of its own"
    );
}

#[test]
fn a_placeholder_for_an_unknown_state_is_rejected_when_the_runtime_loads() {
    let doc = r#"{"specVersion":"1","state":{"res":{"type":"string","initial":""}},"resources":{"r":{"url":"https://x.test/{nope}","into":"res"}},
      "root":{"kind":"component","name":"Text","props":{"content":{"bind":"state.res"}}}}"#;
    let art = agui_compiler::compile(doc, &InMemory(Manifest::load(&std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../registry/minimal-ui/manifest.json")).unwrap()));
    assert!(art.diagnostics.iter().any(|d| d.code == "UI3015"), "the compiler stops it first");
}

// ---- an array state bound to an array prop (spec 1.6) ----

fn people_table() -> H {
    let doc = r#"{"specVersion":"1","meta":{"registry":"solidui"},
      "state":{"people":{"type":"array","items":{"fields":{"name":"string","team":"string"}},"initial":[{"name":"Asha","team":"Design"}]}},
      "root":{"kind":"component","name":"Column","children":[
        {"kind":"component","name":"Table","props":{"columns":[{"key":"name","label":"Name"},{"key":"team","label":"Team"}],"rows":{"bind":"state.people"}}},
        {"kind":"component","name":"Button","props":{"label":"Add"},"on":{"press":[{"action":"list.append","target":"people","value":{"name":"Dev","team":"Backend"}}]}},
        {"kind":"component","name":"Button","props":{"label":"Clear"},"on":{"press":[{"action":"list.clear","target":"people"}]}}]}}"#;
    H::new(runtime(doc, "solidui"))
}

#[test]
fn a_bound_array_prop_starts_with_the_state_and_follows_every_change() {
    let mut h = people_table();
    let first = h.mount();
    let rows = |ops: &[String]| ops.iter().filter(|l| l.starts_with("SET_PROP") && l.contains(" rows = ")).cloned().collect::<Vec<_>>();
    let r0 = rows(&first);
    assert_eq!(r0.len(), 1, "one rows prop on the first frame: {first:?}");
    assert!(r0[0].ends_with(r#"= [{"name":"Asha","team":"Design"}]"#), "{}", r0[0]);
    let add = find(&h, "Button", 0);
    let after_add = h.press(add);
    let r1 = rows(&after_add);
    assert_eq!(r1.len(), 1, "exactly one rows op, nothing else re-sent: {after_add:?}");
    assert!(r1[0].ends_with(r#"= [{"name":"Asha","team":"Design"},{"name":"Dev","team":"Backend"}]"#), "{}", r1[0]);
    assert_eq!(after_add.len(), 1, "no other op: {after_add:?}");
    let clear = find(&h, "Button", 1);
    let cleared = h.press(clear);
    assert!(rows(&cleared)[0].ends_with("= []"), "{cleared:?}");
}

#[test]
fn writing_the_same_array_again_emits_nothing() {
    let mut h = people_table();
    h.mount();
    let clear = find(&h, "Button", 1);
    h.press(clear);
    assert!(h.press(clear).is_empty(), "clearing an empty list changes nothing");
}

/// Bytes the runtime keeps in its string table.
fn kept(rt: &Runtime) -> usize {
    rt.strings.iter().map(|s| s.len()).sum()
}

#[test]
fn a_bound_array_does_not_pile_up_in_memory_over_many_changes() {
    let rows: Vec<String> = (0..2000).map(|i| format!(r#"{{"name":"user number {i}","team":"team {}"}}"#, i % 7)).collect();
    let doc = format!(r#"{{"specVersion":"1","meta":{{"registry":"solidui"}},
      "state":{{"people":{{"type":"array","items":{{"fields":{{"name":"string","team":"string"}}}},"initial":[{}]}}}},
      "root":{{"kind":"component","name":"Column","children":[
        {{"kind":"component","name":"Table","props":{{"columns":[{{"key":"name","label":"Name"}}],"rows":{{"bind":"state.people"}}}}}},
        {{"kind":"component","name":"Button","props":{{"label":"Add"}},"on":{{"press":[{{"action":"list.append","target":"people","value":{{"name":"x","team":"y"}}}}]}}}}]}}}}"#, rows.join(","));
    let mut h = H::new(runtime(&doc, "solidui"));
    h.mount();
    let add = find(&h, "Button", 0);
    h.press(add);
    let after_one = kept(&h.rt);
    for _ in 0..100 {
        h.press(add);
    }
    let growth = kept(&h.rt) - after_one;
    let one_copy = after_one / 2;
    assert!(growth < one_copy * 3, "100 changes kept {growth} more bytes ({} copies of the array)", growth / one_copy.max(1));
    // and the host still sees the newest rows
    let ops = h.press(add);
    assert!(ops.iter().any(|l| l.contains(" rows = ") && l.matches(r#""name":"x""#).count() == 102), "{}", ops.len());
}

// ---- list.set / list.remove by `where` ----

fn board() -> H {
    let doc = r#"{"specVersion":"1","meta":{"registry":"solidui"},
      "state":{"cards":{"type":"array","items":{"fields":{"id":"string","column":"string","n":"number"}},"initial":[
          {"id":"a","column":"todo","n":1},{"id":"b","column":"todo","n":2},{"id":"b","column":"todo","n":3}]},
        "pick":{"type":"string","initial":"b"}},
      "root":{"kind":"component","name":"Column","children":[
        {"kind":"component","name":"Table","props":{"columns":[{"key":"id","label":"Id"},{"key":"column","label":"Column"}],"rows":{"bind":"state.cards"}}},
        {"kind":"component","name":"Button","props":{"label":"Move"},"on":{"press":[{"action":"list.set","target":"cards","where":{"id":{"bind":"state.pick"}},"field":"column","value":"done"}]}},
        {"kind":"component","name":"Button","props":{"label":"Remove"},"on":{"press":[{"action":"list.remove","target":"cards","where":{"id":{"bind":"state.pick"},"n":3}}]}},
        {"kind":"component","name":"Button","props":{"label":"Nothing"},"on":{"press":[{"action":"list.remove","target":"cards","where":{"id":"zzz"}}]}}]}}"#;
    H::new(runtime(doc, "solidui"))
}
fn rows_op(ops: &[String]) -> String {
    ops.iter().find(|l| l.contains(" rows = ")).cloned().unwrap_or_default()
}

#[test]
fn where_changes_the_first_match_only() {
    let mut h = board();
    h.mount();
    let ops = h.press(find(&h, "Button", 0));
    let r = rows_op(&ops);
    assert!(r.contains(r#"{"column":"todo","id":"a","n":1},{"column":"done","id":"b","n":2},{"column":"todo","id":"b","n":3}"#) || r.contains(r#""id":"b","n":2"#), "{r}");
    // the first b moved, the second b did not
    assert_eq!(r.matches(r#""column":"done""#).count(), 1, "{r}");
    assert_eq!(r.matches(r#""column":"todo""#).count(), 2, "{r}");
}

#[test]
fn where_with_several_fields_removes_the_item_that_matches_all() {
    let mut h = board();
    h.mount();
    let r = rows_op(&h.press(find(&h, "Button", 1)));
    assert_eq!(r.matches(r#""id":"b""#).count(), 1, "only b with n=3 left: {r}");
    assert!(r.contains(r#""n":2"#) && !r.contains(r#""n":3"#), "{r}");
}

#[test]
fn where_that_matches_nothing_changes_nothing() {
    let mut h = board();
    h.mount();
    assert!(h.press(find(&h, "Button", 2)).is_empty());
}

// ---- set state ----

fn selection() -> H {
    let doc = r#"{"specVersion":"1","meta":{"registry":"solidui"},
      "state":{"picked":{"type":"set","items":"string","initial":["a"]},"id":{"type":"string","initial":"b"},"count":{"type":"number","initial":0}},
      "root":{"kind":"component","name":"Column","children":[
        {"kind":"component","name":"Text","props":{"text":{"fn":"if","args":[{"fn":"has","args":[{"bind":"state.picked"},"b"]},"b picked","b not picked"]}}},
        {"kind":"component","name":"Text","props":{"text":{"fn":"concat","args":[{"fn":"length","args":[{"bind":"state.picked"}]}," picked"]}}},
        {"kind":"component","name":"Button","props":{"label":"Toggle"},"on":{"press":[{"action":"set.toggle","target":"picked","value":{"bind":"state.id"}}]}},
        {"kind":"component","name":"Button","props":{"label":"Add"},"on":{"press":[{"action":"set.add","target":"picked","value":{"bind":"state.id"}}]}},
        {"kind":"component","name":"Button","props":{"label":"Remove"},"on":{"press":[{"action":"set.remove","target":"picked","value":{"bind":"state.id"}}]}},
        {"kind":"component","name":"Button","props":{"label":"Clear"},"on":{"press":[{"action":"set.clear","target":"picked"}]}}]}}"#;
    H::new(runtime(doc, "solidui"))
}
fn texts(ops: &[String]) -> Vec<String> {
    ops.iter().filter(|l| l.starts_with("SET_TEXT") || (l.starts_with("SET_PROP") && l.contains(" text = "))).cloned().collect()
}

#[test]
fn a_set_holds_each_value_once_and_has_and_length_follow_it() {
    let mut h = selection();
    let first = h.mount();
    let all = texts(&first).join("|");
    assert!(all.contains("b not picked") && all.contains("1 picked"), "{all}");
    let add = find(&h, "Button", 1);
    let ops = h.press(add);
    let t = texts(&ops).join("|");
    assert!(t.contains("b picked") && t.contains("2 picked"), "{t}");
    assert!(h.press(add).is_empty(), "adding what is already there changes nothing");
    let toggle = find(&h, "Button", 0);
    let t = texts(&h.press(toggle)).join("|");
    assert!(t.contains("b not picked") && t.contains("1 picked"), "toggle took it out: {t}");
    let t = texts(&h.press(toggle)).join("|");
    assert!(t.contains("b picked") && t.contains("2 picked"), "toggle put it back: {t}");
}

#[test]
fn remove_of_a_missing_value_and_clear_behave() {
    let mut h = selection();
    h.mount();
    let (remove, clear) = (find(&h, "Button", 2), find(&h, "Button", 3));
    assert!(h.press(remove).is_empty(), "b is not in the set: nothing changes");
    let t = texts(&h.press(clear)).join("|");
    assert!(t.contains("0 picked"), "{t}");
    assert!(h.press(clear).is_empty(), "clearing an empty set changes nothing");
}

#[test]
fn a_number_set_never_holds_null_or_nan() {
    let doc = r#"{"specVersion":"1","meta":{"registry":"solidui"},
      "state":{"nums":{"type":"set","items":"number","initial":[1]},"shown":{"type":"number","initial":0}},
      "root":{"kind":"component","name":"Column","children":[
        {"kind":"component","name":"Text","props":{"text":{"fn":"concat","args":[{"bind":"state.shown"},{"fn":"length","args":[{"bind":"state.nums"}]}]}}},
        {"kind":"component","name":"Input","props":{"label":"n"},"on":{"change":[{"action":"set.add","target":"nums","value":{"bind":"event.value"}},{"action":"state.set","target":"shown","value":{"fn":"length","args":[{"bind":"state.nums"}]}}]}}]}}"#;
    let mut h = H::new(runtime(doc, "solidui"));
    h.mount();
    let input = find(&h, "Input", 0);
    for v in ["1e400", "abc", "inf", "NaN", "0", "-0", "1.0"] {
        h.rt.dispatch(input, "change", &format!(r#"{{"value":"{v}"}}"#));
        h.ops();
    }
    // 1, then 0 once (infinity, junk, NaN, 0 and -0 are all 0); 1.0 is the 1 already there
    let Some(Val::List(items)) = h.rt.state_value("nums") else { panic!("not a list") };
    assert_eq!(items, vec![serde_json::json!(1), serde_json::json!(0)], "{items:?}");
}

// ---- mutations ----
fn login() -> H {
    let mut h = H::new(runtime(r#"{"specVersion":"1","state":{"email":{"type":"string","initial":"a@b.co"},"n":{"type":"number","initial":3},"on":{"type":"boolean","initial":true},
        "token":{"type":"string","initial":""},"busy":{"type":"boolean","initial":false},"err":{"type":"string","initial":""},"done":{"type":"number","initial":0}},
      "mutations":{"signIn":{"method":"POST","url":"https://api.example.com/login/{n}","body":{"email":"email","n":"n","on":"on","source":{"literal":"web"}},
        "into":"token","path":"data.token","loading":"busy","error":"err","then":[{"action":"state.update","target":"done","op":"inc"}]}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.token"}}},
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.err"}}},
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.busy"}}},
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.done"}}},
        {"kind":"component","name":"Button","props":{"label":"Go"},"on":{"press":[{"action":"mutation.run","mutation":"signIn"}]}}]}}"#, "minimal-ui"));
    h.mount();
    h
}
fn mutations(h: &mut H) -> Vec<(String, String, String, String, u32)> {
    h.rt.take_effects().into_iter().filter_map(|e| match e { Effect::Mutate { mutation, method, url, body, id } => Some((mutation, method, url, body, id)), _ => None }).collect()
}

#[test]
fn a_mutation_never_runs_on_its_own_and_a_press_sends_the_body() {
    let mut h = login();
    assert!(mutations(&mut h).is_empty(), "nothing is sent on load");
    h.press(find(&h, "Button", 0));
    let m = mutations(&mut h);
    assert_eq!(m.len(), 1);
    let (name, method, url, body, _) = &m[0];
    assert_eq!((name.as_str(), method.as_str(), url.as_str()), ("signIn", "POST", "https://api.example.com/login/3"));
    let b: Value = serde_json::from_str(body).unwrap();
    assert_eq!(b, serde_json::json!({"email": "a@b.co", "n": 3.0, "on": true, "source": "web"}), "state values keep their types, a literal is sent as written");
    assert_eq!(h.rt.state_value("busy"), Some(Val::Bool(true)));
}

#[test]
fn a_second_press_while_one_is_in_flight_sends_nothing() {
    let mut h = login();
    h.press(find(&h, "Button", 0));
    h.press(find(&h, "Button", 0));
    assert_eq!(mutations(&mut h).len(), 1, "double click = one request");
}

#[test]
fn success_stores_the_answer_clears_loading_and_runs_then() {
    let mut h = login();
    h.press(find(&h, "Button", 0));
    let id = mutations(&mut h)[0].4;
    h.rt.mutation_result("signIn", id, true, r#"{"data":{"token":"abc"}}"#);
    assert_eq!(h.rt.state_value("token"), Some(Val::Str("abc".into())));
    assert_eq!(h.rt.state_value("busy"), Some(Val::Bool(false)));
    assert_eq!(h.rt.state_value("err"), Some(Val::Str(String::new())));
    assert_eq!(h.rt.state_value("done"), Some(Val::Num(1.0)));
    h.press(find(&h, "Button", 0));
    assert_eq!(mutations(&mut h).len(), 1, "after it ended, a new press starts a new request");
}

#[test]
fn failure_shows_the_server_message_and_skips_then() {
    let mut h = login();
    for (text, shown) in [(r#"{"message":"Wrong password"}"#, "Wrong password"), (r#"{"error":"Locked"}"#, "Locked"), ("HTTP 500", "HTTP 500"), ("", "request failed")] {
        h.press(find(&h, "Button", 0));
        let id = mutations(&mut h)[0].4;
        h.rt.mutation_result("signIn", id, false, text);
        assert_eq!(h.rt.state_value("err"), Some(Val::Str(shown.into())), "{text}");
        assert_eq!(h.rt.state_value("busy"), Some(Val::Bool(false)));
        assert_eq!(h.rt.state_value("token"), Some(Val::Str(String::new())), "old value stays on failure");
        assert_eq!(h.rt.state_value("done"), Some(Val::Num(0.0)), "then does not run");
    }
}

#[test]
fn a_success_that_is_not_the_expected_json_is_an_error_and_then_does_not_run() {
    let mut h = login();
    h.press(find(&h, "Button", 0));
    let id = mutations(&mut h)[0].4;
    h.rt.mutation_result("signIn", id, true, "<html>");
    assert_eq!(h.rt.state_value("err"), Some(Val::Str("response is not JSON".into())));
    assert_eq!(h.rt.state_value("done"), Some(Val::Num(0.0)));
}

#[test]
fn an_answer_with_an_old_id_is_ignored() {
    let mut h = login();
    h.press(find(&h, "Button", 0));
    let id = mutations(&mut h)[0].4;
    h.rt.mutation_result("signIn", id + 7, true, r#"{"data":{"token":"x"}}"#);
    assert_eq!(h.rt.state_value("token"), Some(Val::Str(String::new())));
    assert_eq!(h.rt.state_value("busy"), Some(Val::Bool(true)), "still waiting for the real answer");
}

#[test]
fn an_object_state_reads_and_changes_one_field_at_a_time() {
    let rt = runtime(r#"{"specVersion":"1","state":{"user":{"type":"object","fields":{"name":"string","age":"number","admin":"boolean"},"initial":{"name":"Asha","age":30}}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.user.name"}}},
        {"kind":"component","name":"Text","props":{"content":{"bind":"state.user.age"}}},
        {"kind":"component","name":"Text","props":{"content":{"fn":"if","args":[{"bind":"state.user.admin"},"admin","member"]}}},
        {"kind":"component","name":"Button","props":{"label":"rename"},"on":{"press":[{"action":"state.set","target":"user.name","value":"Ravi"}]}},
        {"kind":"component","name":"Button","props":{"label":"older"},"on":{"press":[{"action":"state.update","target":"user.age","op":"inc","by":5}]}},
        {"kind":"component","name":"Button","props":{"label":"promote"},"on":{"press":[{"action":"state.update","target":"user.admin","op":"toggle"}]}}]}}"#, "minimal-ui");
    let mut h = H::new(rt);
    let first = h.mount();
    assert!(first.iter().any(|l| l.contains("\"Asha\"") || l.ends_with("Asha")), "{first:?}");
    assert!(first.iter().any(|l| l.ends_with("= 30")), "defaults and initial are applied: {first:?}");
    assert!(first.iter().any(|l| l.contains("member")), "a field left out starts empty: {first:?}");
    let rename = h.press(find(&h, "Button", 0));
    assert_eq!(rename.len(), 1, "{rename:?}");
    assert!(rename[0].contains("Ravi"), "{rename:?}");
    let older = h.press(find(&h, "Button", 1));
    assert_eq!(older.len(), 1, "only the age text changes: {older:?}");
    assert!(older[0].ends_with("= 35"), "{older:?}");
    let promote = h.press(find(&h, "Button", 2));
    assert!(promote.iter().any(|l| l.contains("admin")), "{promote:?}");
    let Some(Val::Json(j)) = h.rt.state_value("user") else { panic!("object state is JSON") };
    let v: Value = serde_json::from_str(&j).unwrap();
    assert_eq!(v, serde_json::json!({"name": "Ravi", "age": 35, "admin": true}));
}

#[test]
fn set_replace_splits_text_into_unique_members() {
    let rt = runtime(r#"{"specVersion":"1","state":{"picked":{"type":"set","items":"string","initial":["z"]},"ids":{"type":"set","items":"number","initial":[]}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":{"fn":"length","args":[{"bind":"state.picked"}]}}},
        {"kind":"component","name":"Text","props":{"content":{"fn":"length","args":[{"bind":"state.ids"}]}}},
        {"kind":"component","name":"Button","props":{"label":"a"},"on":{"press":[{"action":"set.replace","target":"picked","value":" a, b,,a ,c"}]}},
        {"kind":"component","name":"Button","props":{"label":"b"},"on":{"press":[{"action":"set.replace","target":"ids","value":"3|x|1|3","separator":"|"}]}},
        {"kind":"component","name":"Button","props":{"label":"c"},"on":{"press":[{"action":"set.replace","target":"picked","value":""}]}}]}}"#, "minimal-ui");
    let mut h = H::new(rt);
    h.mount();
    h.press(find(&h, "Button", 0));
    assert_eq!(h.rt.state_value("picked"), Some(Val::List(vec!["a".into(), "b".into(), "c".into()])), "trimmed, empty parts dropped, each once, old members gone");
    h.press(find(&h, "Button", 1));
    assert_eq!(h.rt.state_value("ids"), Some(Val::List(vec![serde_json::json!(3), serde_json::json!(1)])), "numbers parsed, text that is not a number dropped");
    h.press(find(&h, "Button", 2));
    assert_eq!(h.rt.state_value("picked"), Some(Val::List(vec![])), "empty text empties the set");
}

#[test]
fn lists_and_objects_from_an_event_payload() {
    let mut m: Value = serde_json::from_str(&std::fs::read_to_string(root().join("registry/minimal-ui/manifest.json")).unwrap()).unwrap();
    m["components"]["Picker"] = serde_json::json!({"semantics": "t", "props": {}, "children": {"allow": "none"},
        "events": {"pick": {"description": "d", "payload": {"selected": "string[]", "ids": "number[]", "file": {"fields": {"name": "string", "size": "number"}}}}}});
    let reg = InMemory(Manifest::from_str(&m.to_string()).unwrap());
    let doc = r#"{"specVersion":"1","state":{"chosen":{"type":"array","items":"string","initial":["old"]},"nums":{"type":"array","items":"number","initial":[]},
      "picked":{"type":"set","items":"string","initial":[]},"f":{"type":"object","fields":{"name":"string","size":"number"}},"label":{"type":"string","initial":""},"n":{"type":"number","initial":0}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":{"fn":"concat","args":[{"fn":"length","args":[{"bind":"state.chosen"}]},{"fn":"length","args":[{"bind":"state.nums"}]},{"fn":"length","args":[{"bind":"state.picked"}]},{"bind":"state.f.name"},{"bind":"state.label"},{"bind":"state.n"}]}}},
        {"kind":"component","name":"Picker","on":{"pick":[
          {"action":"list.replace","target":"chosen","value":{"bind":"event.selected"}},
          {"action":"list.replace","target":"nums","value":{"bind":"event.ids"}},
          {"action":"set.replace","target":"picked","value":{"bind":"event.selected"}},
          {"action":"state.set","target":"f","value":{"bind":"event.file"}},
          {"action":"state.set","target":"label","value":{"bind":"event.file.name"}},
          {"action":"state.set","target":"n","value":{"fn":"length","args":[{"bind":"event.selected"}]}}]}}]}}"#;
    let r = compile(doc, &reg);
    let mut rt = Runtime::new(r.artifact.unwrap_or_else(|| panic!("{:?}", r.diagnostics))).unwrap();
    rt.mount_all();
    let picker = rt.stat.iter().position(|n| n.name.as_deref() == Some("Picker")).unwrap();
    rt.dispatch(picker, "pick", r#"{"selected":["a","b","a"],"ids":[3,"7",1],"file":{"name":"cv.pdf","size":"120","extra":true}}"#);
    assert_eq!(rt.state_value("chosen"), Some(Val::List(vec!["a".into(), "b".into(), "a".into()])), "a list keeps order and repeats");
    assert_eq!(rt.state_value("nums"), Some(Val::List(vec![serde_json::json!(3), serde_json::json!(7), serde_json::json!(1)])), "converted to numbers");
    assert_eq!(rt.state_value("picked"), Some(Val::List(vec!["a".into(), "b".into()])), "a set keeps each once");
    let Some(Val::Json(f)) = rt.state_value("f") else { panic!() };
    assert_eq!(serde_json::from_str::<Value>(&f).unwrap(), serde_json::json!({"name": "cv.pdf", "size": 120}), "declared fields only, converted");
    assert_eq!(rt.state_value("label"), Some(Val::Str("cv.pdf".into())));
    assert_eq!(rt.state_value("n"), Some(Val::Num(3.0)));
}

// ---- mergeBy: what the user changes while the answer loads is kept ----
fn merge_todos(merge: bool) -> H {
    let m = if merge { r#","mergeBy":"id""# } else { "" };
    H::new(runtime(&format!(r#"{{"specVersion":"1","state":{{"rows":{{"type":"array","items":{{"fields":{{"id":"string","t":"string"}}}},"initial":[{{"id":"a","t":"A"}},{{"id":"b","t":"B"}},{{"id":"c","t":"C"}}]}}}},
      "resources":{{"r":{{"url":"https://api.example.com/t","into":"rows"{m}}}}},
      "root":{{"kind":"component","name":"Stack","children":[
        {{"kind":"component","name":"Text","props":{{"content":{{"fn":"length","args":[{{"bind":"state.rows"}}]}}}}}},
        {{"kind":"component","name":"Button","props":{{"label":"Add"}},"on":{{"press":[{{"action":"list.append","target":"rows","value":{{"id":"new","t":"mine"}}}}]}}}},
        {{"kind":"component","name":"Button","props":{{"label":"Edit"}},"on":{{"press":[{{"action":"list.set","target":"rows","where":{{"id":"b"}},"field":"t","value":"edited"}}]}}}},
        {{"kind":"component","name":"Button","props":{{"label":"Remove"}},"on":{{"press":[{{"action":"list.remove","target":"rows","where":{{"id":"c"}}}}]}}}},
        {{"kind":"component","name":"Button","props":{{"label":"Reload"}},"on":{{"press":[{{"action":"resource.refetch","resource":"r"}}]}}}}]}}}}"#), "minimal-ui"))
}
fn merge_rows_of(h: &H) -> Vec<String> {
    match h.rt.state_value("rows") {
        Some(Val::List(l)) => l.iter().map(|r| format!("{}={}", r["id"].as_str().unwrap(), r["t"].as_str().unwrap())).collect(),
        other => panic!("{other:?}"),
    }
}
const ANSWER: &str = r#"[{"id":"a","t":"A2"},{"id":"b","t":"B2"},{"id":"c","t":"C2"},{"id":"d","t":"D2"}]"#;

#[test]
fn without_merge_by_the_answer_replaces_what_the_user_did_while_loading() {
    let mut h = merge_todos(false);
    h.mount();
    fetches(&mut h);
    let add = find(&h, "Button", 0);
    h.press(add);
    h.rt.resource_result("r", 1, true, ANSWER);
    assert_eq!(merge_rows_of(&h), ["a=A2", "b=B2", "c=C2", "d=D2"], "last write wins");
}

#[test]
fn merge_by_keeps_rows_added_changed_and_removed_while_loading() {
    let mut h = merge_todos(true);
    h.mount();
    fetches(&mut h);
    for n in 0..3 {
        let b = find(&h, "Button", n);
        h.press(b);
    }
    h.rt.resource_result("r", 1, true, ANSWER);
    assert_eq!(merge_rows_of(&h), ["a=A2", "b=edited", "d=D2", "new=mine"], "added kept at the end, edit kept, removal kept, the rest from the answer");
    // a later answer: nothing was changed meanwhile, so the server wins everywhere, and a row it no longer has goes
    let reload = find(&h, "Button", 3);
    h.press(reload);
    fetches(&mut h);
    h.rt.resource_result("r", 2, true, r#"[{"id":"a","t":"A3"},{"id":"b","t":"B3"},{"id":"new","t":"saved"}]"#);
    assert_eq!(merge_rows_of(&h), ["a=A3", "b=B3", "new=saved"]);
}

#[test]
fn merge_by_survives_a_refetch_while_loading() {
    let mut h = merge_todos(true);
    h.mount();
    fetches(&mut h);
    let add = find(&h, "Button", 0);
    h.press(add);
    let reload = find(&h, "Button", 3);
    h.press(reload); // second request starts while the first loads: the added row is still the user's
    fetches(&mut h);
    h.rt.resource_result("r", 2, true, ANSWER);
    assert_eq!(merge_rows_of(&h), ["a=A2", "b=B2", "c=C2", "d=D2", "new=mine"]);
}

#[test]
fn nested_state_reads_appends_and_loads() {
    let doc = r#"{"specVersion":"1","state":{
      "cols":{"type":"array","items":{"fields":{"title":"string","links":{"type":"array","items":{"fields":{"label":"string","href":"string"}}}}},"initial":[{"title":"Product","links":[{"label":"Pricing","href":"/p"}]}]},
      "site":{"type":"object","fields":{"name":"string","owner":{"type":"object","fields":{"name":"string","age":"number"}}},"initial":{"name":"Acme"}}},
      "resources":{"r":{"url":"https://api.example.com/c","into":"cols","auto":false}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":{"fn":"concat","args":[{"bind":"state.site.owner.name"},"|",{"bind":"state.site.owner.age"},"|",{"fn":"length","args":[{"bind":"state.cols"}]}]}}},
        {"kind":"each","of":{"bind":"state.cols"},"as":"col","children":[{"kind":"component","name":"Text","props":{"content":{"fn":"concat","args":[{"bind":"col.title"},":",{"fn":"length","args":[{"bind":"col.links"}]}]}}}]},
        {"kind":"component","name":"Button","props":{"label":"Add"},"on":{"press":[{"action":"list.append","target":"cols","value":{"title":"Docs","links":[{"label":"API","href":"/api"},{"label":"Guide","href":"/g"}]}}]}},
        {"kind":"component","name":"Button","props":{"label":"Load"},"on":{"press":[{"action":"resource.refetch","resource":"r"}]}}]}}"#;
    let mut h = H::new(runtime(doc, "minimal-ui"));
    let m = h.mount().join("\n");
    assert!(m.contains("\"|0|1\""), "owner defaults to empty fields: {m}");
    assert!(m.contains("\"Product:1\""), "{m}");
    let add = find(&h, "Button", 0);
    let ops = h.press(add).join("\n");
    assert!(ops.contains("\"Docs:2\""), "the appended row's nested list: {ops}");
    let load = find(&h, "Button", 1);
    h.press(load);
    fetches(&mut h);
    // strict: a link without href fails the whole answer and keeps the old value
    h.rt.resource_result("r", 1, true, r#"[{"title":"X","links":[{"label":"a"}]}]"#);
    let Some(Val::List(l)) = h.rt.state_value("cols") else { panic!() };
    assert_eq!(l.len(), 2, "a bad answer changes nothing");
    h.press(load);
    fetches(&mut h);
    h.rt.resource_result("r", 2, true, r#"[{"title":"X","links":[{"label":"a","href":"/a","extra":1}]}]"#);
    let Some(Val::List(l)) = h.rt.state_value("cols") else { panic!() };
    assert_eq!(l, vec![serde_json::json!({"title":"X","links":[{"label":"a","href":"/a"}]})], "nested rows converted, extra fields dropped");
}

#[test]
fn a_field_inside_a_nested_object_is_set_and_updated() {
    let doc = r#"{"specVersion":"1","state":{"site":{"type":"object","fields":{"name":"string","owner":{"type":"object","fields":{"name":"string","age":"number"}}},"initial":{"name":"Acme","owner":{"name":"Asha","age":30}}}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":{"fn":"concat","args":[{"bind":"state.site.name"},"|",{"bind":"state.site.owner.name"},"|",{"bind":"state.site.owner.age"}]}}},
        {"kind":"component","name":"Input","props":{"label":"Owner"},"on":{"change":[{"action":"state.set","target":"site.owner.name","value":{"bind":"event.value"}}]}},
        {"kind":"component","name":"Button","props":{"label":"Older"},"on":{"press":[{"action":"state.update","target":"site.owner.age","op":"inc","by":2}]}}]}}"#;
    let mut h = H::new(runtime(doc, "minimal-ui"));
    h.mount();
    let input = find(&h, "Input", 0);
    h.rt.dispatch(input, "change", r#"{"value":"Ravi"}"#);
    let b = find(&h, "Button", 0);
    let ops = h.press(b).join("\n");
    assert!(ops.contains("\"Acme|Ravi|32\""), "{ops}");
}

#[test]
fn before_after_and_matches() {
    let doc = r#"{"specVersion":"1","state":{"start":{"type":"string","initial":"2026-12-22"},"end":{"type":"string","initial":""},"code":{"type":"string","initial":"ABC-1234"}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":{"fn":"concat","args":[
          {"fn":"before","args":[{"bind":"state.start"},{"bind":"state.end"}]},"|",
          {"fn":"after","args":[{"bind":"state.start"},"2026-12-21T23:59"]},"|",
          {"fn":"matches","args":[{"bind":"state.code"},"[A-Z]{3}-\\d{4}"]}]}}},
        {"kind":"component","name":"Input","props":{"label":"End"},"on":{"change":[{"action":"state.set","target":"end","value":{"bind":"event.value"}}]}},
        {"kind":"component","name":"Input","props":{"label":"Code"},"on":{"change":[{"action":"state.set","target":"code","value":{"bind":"event.value"}}]}}]}}"#;
    let mut h = H::new(runtime(doc, "minimal-ui"));
    let m = h.mount().join("\n");
    assert!(m.contains("\"false|true|true\""), "an empty end date is false: {m}");
    let end = find(&h, "Input", 0);
    h.rt.dispatch(end, "change", r#"{"value":"2027-01-05"}"#);
    let code = find(&h, "Input", 1);
    h.rt.dispatch(code, "change", r#"{"value":"xABC-1234"}"#);
    let ops = h.ops().join("\n");
    assert!(ops.contains("\"true|true|false\""), "the whole text must match: {ops}");
}

#[test]
fn a_part_shown_while_loading_goes_away_when_the_answer_comes() {
    let mut h = H::new(runtime(r#"{"specVersion":"1","state":{"busy":{"type":"boolean","initial":false},"rows":{"type":"array","items":{"fields":{"id":"number"}},"initial":[]}},
      "resources":{"r":{"url":"https://api.example.com/r","into":"rows","loading":"busy"}},
      "root":{"kind":"component","name":"Stack","children":[
        {"kind":"component","name":"Text","props":{"content":"Loading"},"visible":{"bind":"state.busy"}},
        {"kind":"component","name":"Button","props":{"label":"Reload","disabled":{"bind":"state.busy"}}}]}}"#, "minimal-ui"));
    let m = h.mount();
    assert!(m.iter().any(|l| l.contains("= \"Loading\"")), "{m:?}");
    fetches(&mut h);
    h.rt.resource_result("r", 1, true, "[]");
    let ops = h.ops();
    assert!(ops.iter().any(|l| l.starts_with("REMOVE")), "the Loading text is removed: {ops:?}");
}

#[test]
fn opening_the_page_may_use_a_cache_and_a_refetch_asks_for_fresh_data() {
    let mut h = weather("");
    h.mount();
    let fresh = |h: &mut H| h.rt.take_effects().into_iter().filter_map(|e| match e { Effect::Fetch { fresh, .. } => Some(fresh), _ => None }).collect::<Vec<_>>();
    assert_eq!(fresh(&mut h), vec![false], "the page opening");
    let b = find(&h, "Button", 0);
    h.press(b);
    assert_eq!(fresh(&mut h), vec![true], "resource.refetch");
    // a cached answer and then the network's answer for the same request: both are taken, the latest wins
    h.rt.resource_result("w", 2, true, r#"{"data":{"city":"Cached"}}"#);
    h.rt.resource_result("w", 2, true, r#"{"data":{"city":"Network"}}"#);
    assert_eq!(h.rt.state_value("city"), Some(Val::Str("Network".into())));
}

#[test]
fn a_state_set_from_outside_must_have_its_type_and_updates_the_screen() {
    let mut h = weather("");
    h.mount();
    h.rt.set_state_json("city", r#""Pune""#).unwrap();
    assert!(h.ops().iter().any(|l| l.ends_with("= \"Pune\"")));
    h.rt.set_state_json("busy", "true").unwrap();
    assert_eq!(h.rt.state_value("busy"), Some(Val::Bool(true)));
    assert!(h.rt.set_state_json("busy", r#""yes""#).unwrap_err().contains("boolean"));
    assert!(h.rt.set_state_json("nope", "1").unwrap_err().contains("no state"));
    assert!(h.rt.set_state_json("temp", "{").is_err());
}

#[test]
fn the_tools_see_who_reads_each_state() {
    let mut h = weather("");
    h.mount();
    let reads = h.rt.debug_reads();
    let of = |s: &str| reads.as_array().unwrap().iter().filter(|r| r["state"] == s).map(|r| r["what"].as_str().unwrap().to_string()).collect::<Vec<_>>();
    assert_eq!(of("city"), vec!["content"]);
    assert_eq!(of("busy"), vec!["content"]);
    assert!(reads.as_array().unwrap().iter().all(|r| r["shown"] == true));
}

#[test]
fn the_tools_see_which_artifact_node_a_live_node_came_from() {
    let mut h = weather("");
    h.mount();
    let reads = h.rt.debug_reads();
    let r = &reads.as_array().unwrap()[0];
    let (node, src) = (r["node"].as_u64().unwrap() as usize, r["src"].as_u64().unwrap() as usize);
    assert_eq!(h.rt.debug_src(node), Some(src));
    assert_eq!(h.rt.debug_src(100_000), None);
}
