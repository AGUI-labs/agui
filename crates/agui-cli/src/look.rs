//! What a page looks like before its script has run: the first screen as the page's own components draw it, for the HTML `agui build`
//! writes. solidUI's components are JavaScript, so their code (vendor/solidui/kit-ssr.js, made by tools/sync-site.ts) runs here, in
//! QuickJS, a small engine inside the program: no Node, no browser, no network. It gets a component's name and props and answers text.
use agui_runtime::ssr::{render_html, render_look, render_words};
use rquickjs::{CatchResultExt, Context, Function, Module, Persistent, Runtime};
use std::cell::{OnceCell, RefCell};
use std::collections::HashMap;
use std::time::{Duration, Instant};

/// One component may take this long to draw.
const LONGEST: Duration = Duration::from_secs(5);

const KIT: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/kit-ssr.js.gz"));
/// lucide's icons, one on a line: the name, a tab, the shapes as JSON.
const ICONS: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/kit-icons.txt.gz"));

fn unpack(bytes: &[u8]) -> Result<String, String> {
    let mut text = String::new();
    std::io::Read::read_to_string(&mut flate2::read::GzDecoder::new(bytes), &mut text).map_err(|e| e.to_string())?;
    Ok(text)
}

/// The shapes of an icon. The list is unpacked the first time a page draws one.
fn icon(name: String) -> Option<String> {
    static LIST: std::sync::OnceLock<String> = std::sync::OnceLock::new();
    LIST.get_or_init(|| unpack(ICONS).unwrap_or_default()).lines().find_map(|l| l.strip_prefix(name.as_str())?.strip_prefix('\t').map(String::from))
}

struct Kit {
    draw: Persistent<Function<'static>>,
    context: Context,
    until: std::sync::Arc<std::sync::Mutex<Instant>>,
    // a component with the same props is drawn once; not when its HTML holds the id it was given (its number on the page)
    seen: RefCell<HashMap<(String, String, usize), String>>,
    count: std::cell::Cell<usize>,
}

impl Kit {
    fn start() -> Result<Kit, String> {
        let code = unpack(KIT)?;
        let runtime = Runtime::new().map_err(|e| e.to_string())?;
        // the main thread has 8 MB (1 MB on Windows, where the kit runs in a thread of its own size, see first_html)
        runtime.set_max_stack_size(4 << 20);
        // a component told to draw a million parts ends as an error, and the page is written with its words
        runtime.set_memory_limit(1 << 30);
        let until = std::sync::Arc::new(std::sync::Mutex::new(Instant::now() + LONGEST));
        let clock = until.clone();
        runtime.set_interrupt_handler(Some(Box::new(move || Instant::now() > *clock.lock().unwrap())));
        let context = Context::full(&runtime).map_err(|e| e.to_string())?;
        let draw = context.with(|c| {
            let run = || {
                c.globals().set("aguiIcon", Function::new(c.clone(), icon)?)?;
                let (kit, done) = Module::declare(c.clone(), "kit", code)?.eval()?;
                done.finish::<()>()?;
                Ok(Persistent::save(&c, kit.get::<_, Function>("draw")?))
            };
            run().catch(&c).map_err(|e| e.to_string())
        })?;
        Ok(Kit { draw, context, until, seen: RefCell::default(), count: Default::default() })
    }

    fn draw(&self, name: &str, props: &str, kids: usize) -> Result<String, String> {
        let id = format!("agui-{}-", self.count.replace(self.count.get() + 1));
        let key = (name.to_string(), props.to_string(), kids);
        if let Some(html) = self.seen.borrow().get(&key) {
            return Ok(html.clone());
        }
        *self.until.lock().unwrap() = Instant::now() + LONGEST;
        let html = self.context.with(|c| {
            let draw = self.draw.clone().restore(&c).map_err(|e| e.to_string())?;
            draw.call::<_, String>((name, props, kids, id.as_str())).catch(&c).map_err(|e| e.to_string())
        })?;
        if !html.contains(&id) {
            self.seen.borrow_mut().insert(key, html.clone());
        }
        Ok(html)
    }
}

thread_local!(static KIT_HERE: OnceCell<Result<Kit, String>> = const { OnceCell::new() });

/// The first screen of a compiled page as its components draw it. An error (a component this kit does not have, one that needs a
/// browser) means the page is written with its words only, as `agui ssr` gives them.
fn look(artifact: &str) -> Result<String, String> {
    if artifact.contains("\"minimal-ui\"") {
        if let Ok(s) = render_html(artifact) {
            return Ok(s.html);
        }
    }
    // another registry may have a component with the name of one of solidUI's
    if !serde_json::from_str::<serde_json::Value>(artifact).is_ok_and(|a| a.pointer("/pins/registry/solidui").is_some()) {
        return Err("the page's registry is not solidui".into());
    }
    KIT_HERE.with(|k| match k.get_or_init(Kit::start) {
        Ok(kit) => { kit.count.set(0); render_look(artifact, &|name, props, kids| kit.draw(name, props, kids)).map(|s| s.html) }
        Err(e) => Err(e.clone()),
    })
}

/// What stands in a page before its script has run.
#[derive(Clone, Default)]
pub struct First {
    /// the page as it looks; empty when it could not be drawn
    pub look: String,
    /// what it says, for a reader with no script; empty when the look says all of it
    pub words: String,
    /// all it says, with the tags of its headings, lists and links (see search.rs)
    pub said: String,
}

/// The first HTML of each artifact, in their order.
pub fn first_html(artifacts: &[&str]) -> Vec<First> {
    let one = |a: &&str| {
        let words = render_words(a).map(|s| s.html).unwrap_or_default();
        match look(a) {
            Ok(look) if !look.is_empty() => First { words: if says_all(&look, &words) { String::new() } else { words.clone() }, look, said: words },
            Ok(_) => First { look: String::new(), words: words.clone(), said: words },
            Err(e) => {
                if std::env::var_os("AGUI_DEBUG").is_some() {
                    eprintln!("note: a page is written with its words only: {e}");
                }
                First { look: String::new(), words: words.clone(), said: words }
            }
        }
    };
    // a thread with the stack the engine may use, the same on every system
    std::thread::scope(|s| {
        std::thread::Builder::new().stack_size(16 << 20).spawn_scoped(s, || artifacts.iter().map(one).collect()).map(|t| t.join().unwrap_or_default()).unwrap_or_default()
    })
}

/// The words of a text of HTML that a reader sees: not its tags, but the names of its pictures.
fn words_of(html: &str) -> std::collections::HashSet<String> {
    let mut text = String::new();
    let mut rest = html;
    while let Some(i) = rest.find('<') {
        text.push_str(&rest[..i]);
        let mut quoted = false;
        let end = rest[i..].find(|c| { quoted ^= c == '"'; c == '>' && !quoted }).map(|e| i + e).unwrap_or(rest.len() - 1);
        for name in [" alt=\"", " href=\"", " placeholder=\"", " aria-label=\"", " value=\""] {
            if let Some(v) = rest[i..end].split_once(name).and_then(|(_, v)| v.split('"').next()) {
                text.push(' ');
                text.push_str(v);
            }
        }
        text.push(' ');
        rest = &rest[end + 1..];
    }
    text.push_str(rest);
    for (from, to) in [("&amp;", "&"), ("&lt;", "<"), ("&gt;", ">"), ("&quot;", "\""), ("&#39;", "'")] {
        text = text.replace(from, to);
    }
    text.split(|c: char| !c.is_alphanumeric()).filter(|w| !w.is_empty()).map(str::to_lowercase).collect()
}
fn says_all(look: &str, words: &str) -> bool {
    let have = words_of(look);
    words_of(words).iter().all(|w| have.contains(w))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn page(root: serde_json::Value) -> String {
        let reg = agui_registry::InMemory(agui_registry::Manifest::load(&std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../vendor/solidui/manifest.json")).unwrap());
        let doc = serde_json::json!({"specVersion": "1", "meta": {"registry": "solidui"}, "root": root}).to_string();
        serde_json::to_string(&agui_compiler::compile(&doc, &reg).artifact.expect("compiles")).unwrap()
    }

    #[test]
    fn a_page_is_drawn_by_the_kit_s_own_components() {
        let card = page(serde_json::json!({"kind": "component", "name": "Card", "props": {"title": "A <b> & c"}, "children": [{"kind": "component", "name": "Button", "props": {"label": "Go"}}]}));
        let closed = page(serde_json::json!({"kind": "component", "name": "Modal", "props": {"title": "Hidden words", "open": false}, "children": [{"kind": "text", "value": "Body"}]}));
        let out = first_html(&[&card, "not json", &closed]);
        assert!(out[0].look.contains("A &lt;b> &amp; c") || out[0].look.contains("A &lt;b&gt; &amp; c"), "{}", out[0].look);
        assert!(out[0].look.contains("data-variant=\"primary\"") && !out[0].look.contains("<!--") && !out[0].look.contains('\u{1}'), "{}", out[0].look);
        assert_eq!(out[0].words, "", "the look says all of it");
        assert!(out[1].look.is_empty() && out[1].words.is_empty());
        assert_eq!(out.len(), 3);
    }

    #[test]
    fn a_text_of_the_document_never_becomes_html() {
        let evil = "\\u0001</script><img src=x onerror=alert(1)>\u{1}0\u{2}\" onload=\"x";
        let one = |name: &str, props: serde_json::Value| serde_json::json!({"kind": "component", "name": name, "props": props});
        for c in [
            one("Text", serde_json::json!({"text": evil})),
            one("Heading", serde_json::json!({"text": evil})),
            one("Input", serde_json::json!({"label": evil, "value": evil, "placeholder": evil})),
            one("Highlighter", serde_json::json!({"text": evil})),
            one("CodeBlock", serde_json::json!({"code": evil, "language": "html"})),
            one("AIMessage", serde_json::json!({"role": "assistant", "content": evil})),
        ] {
            let look = first_html(&[&page(c.clone())]).remove(0).look;
            assert!(!look.is_empty() && !look.contains("<img") && !look.contains("</script"), "{c}: {look}");
            let input = look.split_once("<input").map(|(_, i)| i).unwrap_or("");
            assert!(!input.contains("\" onload="), "{c}: {look}");
        }
    }

    #[test]
    fn half_an_emoji_and_a_million_parts_do_not_stop_the_build() {
        let c = |name: &str, props: serde_json::Value| page(serde_json::json!({"kind": "component", "name": name, "props": props}));
        // the initials of this name cut its first letter in half
        let out = first_html(&[&c("Avatar", serde_json::json!({"name": "\u{1F469}x"})), &c("OTPInput", serde_json::json!({"length": 100000000})), &c("Button", serde_json::json!({"label": "Go"}))]);
        assert!(!out[0].look.is_empty());
        assert!(out[1].look.is_empty());
        assert!(out[2].look.contains("Go"), "the kit goes on after it");
    }

    #[test]
    fn a_reader_with_no_script_gets_what_the_look_leaves_out() {
        assert!(says_all("<p title=\"a>b\">One <b>two</b></p>", "<p>two one</p>"));
        assert!(!says_all("<p>one</p>", "<p>one three</p>"));
        assert!(says_all("<img alt=\"A cat\">", "<p>cat</p>"));
    }
}
