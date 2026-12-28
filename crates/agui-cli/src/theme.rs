//! The look of the whole site, from agui.json `"theme"`: a theme of the design system (solidUI's, by name), the mode a page
//! opens in, and on top of it a brand colour and greys from Tailwind's palette, and how round the corners are.
//!
//!   "theme": "ocean"
//!   "theme": { "preset": "ink", "mode": "light", "brand": "sky", "gray": "slate", "corners": "round" }
//!
//! Every component reads the same CSS variables, so all of them follow. The page gets the preset as `data-preset` on <html>
//! and the rest as a small <style>; with no "theme" the page is as it always was (ink, dark).
use encre_css::config::BUILTIN_COLORS;
use serde_json::{json, Value};
use std::path::Path;
use std::sync::OnceLock;

/// solidUI's themes. `solidui` is its own default look (no preset rule in the kit's CSS).
pub const PRESETS: &[&str] = &["ink", "solidui", "slate", "ocean", "sage", "violet", "rose", "warm"];
const BRANDS: &[&str] = &["red", "orange", "amber", "yellow", "lime", "green", "emerald", "teal", "cyan", "sky", "blue", "indigo", "violet", "purple", "fuchsia", "pink", "rose"];
const GRAYS: &[&str] = &["slate", "gray", "zinc", "neutral", "stone"];
const CORNERS: &[&str] = &["square", "round"];

#[derive(Debug, Clone, PartialEq)]
pub struct Theme {
    pub preset: String,
    pub light: bool,
    brand: Option<String>,
    gray: Option<String>,
    corners: Option<String>,
}

fn is_hex(s: &str) -> bool {
    s.len() == 7 && s.starts_with('#') && s[1..].bytes().all(|b| b.is_ascii_hexdigit())
}

/// Reads a "theme" value: the theme, or what is wrong with it.
pub fn parse(v: &Value) -> Result<Theme, String> {
    let mut t = Theme { preset: "ink".into(), light: false, brand: None, gray: None, corners: None };
    let pick = |k: &str, v: &Value, of: &[&str]| match v.as_str() {
        Some(s) if of.contains(&s) => Ok(s.to_string()),
        _ => Err(format!("\"theme\" {k}: {v} is not one of {}", of.join(", "))),
    };
    match v {
        Value::Null => {}
        Value::String(_) => t.preset = pick("name", v, PRESETS)?,
        Value::Object(m) => {
            for (k, v) in m {
                match k.as_str() {
                    "preset" => t.preset = pick(k, v, PRESETS)?,
                    "mode" => t.light = pick(k, v, &["dark", "light"])? == "light",
                    "brand" => {
                        t.brand = Some(match v.as_str() {
                            Some(s) if is_hex(s) => s.to_ascii_lowercase(),
                            _ => pick(k, v, BRANDS).map_err(|e| format!("{e}, or a colour like #0ea5e9"))?,
                        })
                    }
                    "gray" => t.gray = Some(pick(k, v, GRAYS)?),
                    "corners" => t.corners = Some(pick(k, v, CORNERS)?),
                    _ => return Err(format!("\"theme\" has no \"{k}\": it takes preset, mode, brand, gray, corners")),
                }
            }
        }
        _ => return Err("\"theme\" is a name (\"ocean\") or an object".into()),
    }
    Ok(t)
}

/// An error when agui.json has a "theme" that does not exist: `agui check`, `test` and `build` stop on it.
pub fn check(project: &Path) -> Result<(), String> {
    match crate::pages::config(project).get("theme") {
        Some(v) => parse(v).map(|_| ()).map_err(|e| format!("agui.json: {e}")),
        None => Ok(()),
    }
}

/// The project's theme. One that cannot be read is said in the terminal, and the page keeps the usual look.
pub fn of(project: &Path) -> Theme {
    let v = crate::pages::config(project).get("theme").cloned().unwrap_or(Value::Null);
    parse(&v).unwrap_or_else(|e| {
        eprintln!("agui: agui.json: {e}");
        parse(&Value::Null).expect("the default theme")
    })
}

fn color(family: &str, shade: &str) -> &'static str {
    BUILTIN_COLORS.get(&*format!("{family}-{shade}")).copied().unwrap_or("#71717a")
}

/// How bright a colour is, 0 to 1 (WCAG's relative luminance), of `#rrggbb` or `oklch(58.8% .158 241.966)`.
fn luminance(c: &str) -> f64 {
    if is_hex(c) {
        let ch = |i: usize| {
            let v = u8::from_str_radix(&c[i..i + 2], 16).unwrap_or(0) as f64 / 255.0;
            if v <= 0.04045 { v / 12.92 } else { ((v + 0.055) / 1.055).powf(2.4) }
        };
        return 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5);
    }
    let n: Vec<f64> = c.trim_start_matches("oklch(").trim_end_matches(')').split_whitespace().map(|x| x.trim_end_matches('%').parse().unwrap_or(0.0)).collect();
    let (l, ch, h) = (n.first().unwrap_or(&0.0) / 100.0, *n.get(1).unwrap_or(&0.0), n.get(2).unwrap_or(&0.0).to_radians());
    let (a, b) = (ch * h.cos(), ch * h.sin());
    let l_ = (l + 0.3963377774 * a + 0.2158037573 * b).powi(3);
    let m_ = (l - 0.1055613458 * a - 0.0638541728 * b).powi(3);
    let s_ = (l - 0.0894841775 * a - 1.291485548 * b).powi(3);
    let r = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
    let g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
    let b = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;
    0.2126 * r.clamp(0.0, 1.0) + 0.7152 * g.clamp(0.0, 1.0) + 0.0722 * b.clamp(0.0, 1.0)
}

/// White or near black: the one that reads on this colour (white when it is good enough, as on most buttons).
fn on(c: &str) -> &'static str {
    if 1.05 / (luminance(c) + 0.05) >= 3.5 { "#ffffff" } else { "#0c0c0c" }
}

impl Theme {
    /// The CSS on top of the preset ("" when it is only a preset). Its selectors are one step stronger than the preset's, and
    /// hold for the parts of a page with a tone of their own too (a dark Box on a light page).
    pub fn css(&self) -> String {
        let (mut dark, mut light, mut all) = (String::new(), String::new(), String::new());
        if let Some(b) = &self.brand {
            let shade = |n: &str| -> String {
                if !b.starts_with('#') {
                    return color(b, n).to_string();
                }
                match n {
                    "300" => format!("color-mix(in srgb, {b} 55%, white)"),
                    "400" => format!("color-mix(in srgb, {b} 72%, white)"),
                    "500" => format!("color-mix(in srgb, {b} 86%, white)"),
                    "700" => format!("color-mix(in srgb, {b} 80%, black)"),
                    _ => b.clone(),
                }
            };
            let main = shade("600");
            let mut same = String::new();
            for n in ["300", "400", "500", "600", "700"] {
                same += &format!("--color-primary-{n}:{};", shade(n));
            }
            same += &format!(
                "--color-primary:{main};--color-primary-hover:{h};--color-primary-active:{h};--color-on-primary:{o};--agui-onBrand:{o};--color-primary-subtle-bg:color-mix(in srgb, {main} 14%, transparent);--color-primary-subtle-border:color-mix(in srgb, {main} 36%, transparent);",
                h = shade("700"),
                o = on(&main)
            );
            dark += &format!("{same}--color-text-link:{};", shade("300"));
            light += &format!("{same}--color-text-link:{};", shade("700"));
        }
        if let Some(g) = &self.gray {
            // [variable, its shade in dark, in light]
            for (k, d, l) in [
                ("bg-base", "950", "50"), ("bg-surface", "900", ""), ("bg-surface-2", "800", "100"), ("bg-surface-3", "700", "200"),
                ("border-subtle", "800", "200"), ("border", "700", "300"), ("border-strong", "600", "400"),
                ("text-primary", "50", "900"), ("text-secondary", "400", "600"), ("text-tertiary", "500", "500"), ("text-disabled", "600", "400"),
                ("text-inverse", "950", ""), ("sidebar-bg", "900", "100"), ("code-bg", "900", "50"), ("code-text", "200", "900"),
            ] {
                let c = |s: &str| if s.is_empty() { "#ffffff".to_string() } else { color(g, s).to_string() };
                dark += &format!("--color-{k}:{};", c(d));
                light += &format!("--color-{k}:{};", c(l));
            }
        }
        match self.corners.as_deref() {
            Some("square") => all += "--radius-xs:0;--radius-sm:0;--radius-md:0;--radius-lg:0;--radius-xl:0;--radius-2xl:0;--radius-3xl:0;",
            Some("round") => all += "--radius-xs:4px;--radius-sm:8px;--radius-md:12px;--radius-lg:16px;--radius-xl:22px;--radius-2xl:28px;--radius-3xl:36px;",
            _ => {}
        }
        let mut css = String::new();
        if !dark.is_empty() {
            css += &format!(":root:root:root[data-theme=dark],:root:root:root [data-agui-tone=onDark]{{{dark}}}\n:root:root:root[data-theme=light],:root:root:root [data-agui-tone=onLight]{{{light}}}\n");
        }
        if !all.is_empty() {
            css += &format!(":root{{{all}}}\n");
        }
        if self.preset != "ink" || self.gray.is_some() {
            // the page behind everything follows the theme (the shell has a dark of its own until the kit's CSS is there)
            css += "html[data-theme=dark],html[data-theme=dark] body{background:var(--color-bg-base,#0e0a0c)}\n";
        }
        css
    }

    /// What the page needs to show it: the editor puts it on the page without a reload.
    pub fn json(&self) -> Value {
        json!({"preset": self.preset, "mode": if self.light { "light" } else { "dark" }, "css": self.css()})
    }
}

/// How strong a selector is, when it is for the page itself (`:root`, `html`, with `[data-theme]`, `[data-preset]`, a class):
/// (classes and attributes, tags). None: it is for something inside the page.
fn root_strength(sel: &str) -> Option<(u32, u32)> {
    let (mut rest, mut n) = (sel.trim(), (0, 0));
    if rest.is_empty() {
        return None;
    }
    while !rest.is_empty() {
        rest = if let Some(r) = rest.strip_prefix(":root") {
            n.0 += 1;
            r
        } else if let Some(r) = rest.strip_prefix("html").filter(|_| n == (0, 0)) {
            n.1 += 1;
            r
        } else if rest.starts_with("[data-theme") || rest.starts_with("[data-preset") {
            n.0 += 1;
            &rest[rest.find(']')? + 1..]
        } else if let Some(r) = rest.strip_prefix(".dark").or_else(|| rest.strip_prefix(".light")) {
            n.0 += 1;
            r
        } else {
            return None;
        };
        if rest.starts_with(|c: char| c.is_alphanumeric() || c == '-' || c == '_') {
            return None;
        }
    }
    Some(n)
}

/// The end of the CSS part that starts at `i`: the index of the first of `stop` outside strings, comments, brackets and blocks
/// (the end of the text when there is none). None: something is not closed, or closed twice. Then nothing is cut from the file:
/// a browser goes on after such a mistake in its own way, and what this takes for one value may be the rest of the file.
fn css_end(b: &[u8], mut i: usize, stop: &[u8]) -> Option<usize> {
    let mut open: Vec<u8> = vec![];
    while i < b.len() {
        match b[i] {
            c if open.is_empty() && stop.contains(&c) => return Some(i),
            b'/' if b.get(i + 1) == Some(&b'*') => i += 3 + b[i + 2..].windows(2).position(|w| w == b"*/")?,
            q @ (b'"' | b'\'') => {
                i += 1;
                while *b.get(i)? != q {
                    match b[i] {
                        b'\n' => return None,
                        b'\\' => i += 2,
                        _ => i += 1,
                    }
                }
            }
            b'\\' => i += 1,
            // an address with no quotes: any character up to the bracket
            b'(' if i >= 3 && b[i - 3..i].eq_ignore_ascii_case(b"url") && !b[i + 1..].trim_ascii_start().starts_with(b"\"") && !b[i + 1..].trim_ascii_start().starts_with(b"'") => i += b[i..].iter().position(|c| *c == b')')?,
            b'(' => open.push(b')'),
            b'[' => open.push(b']'),
            b'{' => open.push(b'}'),
            c @ (b')' | b']' | b'}') => {
                if open.pop() != Some(c) {
                    return None;
                }
            }
            _ => {}
        }
        i += 1;
    }
    open.is_empty().then_some(b.len())
}

/// Past the spaces and comments at `i`. None: a comment that does not end.
fn css_skip(css: &str, i: usize) -> Option<usize> {
    let mut i = i.min(css.len());
    loop {
        i += css[i..].len() - css[i..].trim_start().len();
        if !css[i..].starts_with("/*") {
            return Some(i);
        }
        i += 4 + css[i + 2..].find("*/")?;
    }
}

/// Is this one value, and not one that lost its `;` and has the next line in it?
fn one_value(v: &str) -> bool {
    !v.contains(['{', '}', ':'])
}

/// Where the project's CSS sets a colour of the theme for the whole page, stronger than the theme does (so picking a theme
/// changes nothing): what to cut, and the names. `is_ours`: a variable a theme sets. None: this CSS has a mistake in it.
fn covers(css: &str, from: usize, to: usize, deep: u8, is_ours: &dyn Fn(&str) -> bool, out: &mut Vec<(usize, usize)>, names: &mut Vec<String>) -> Option<()> {
    let b = &css.as_bytes()[..to];
    let mut i = from;
    loop {
        i = css_skip(&css[..to], i)?;
        if i >= to {
            return Some(());
        }
        let open = css_end(b, i, b"{;")?;
        if open >= to {
            return None; // words with no rule
        }
        if b[open] == b';' {
            if !css[i..].strip_prefix('@').is_some_and(|r| r.starts_with(|c: char| c.is_ascii_alphabetic() || c == '-')) {
                return None; // (a browser takes these words and the next rule as one)
            }
            i = open + 1; // @import ...;
            continue;
        }
        let (head, close) = (css[i..open].trim(), css_end(b, open + 1, b"}")?);
        if close >= to {
            return None;
        }
        if head.starts_with("@media") || head.starts_with("@supports") {
            // (a rule for paper covers nothing on the screen)
            if deep < 8 && !head.contains("print") {
                covers(css, open + 1, close, deep + 1, is_ours, out, names)?;
            }
        } else if !head.starts_with('@') {
            // a preset is :root[data-preset][data-theme], and its CSS comes after the project's: only a stronger one covers it
            let strong: Option<Vec<_>> = head.split(',').map(root_strength).collect();
            if let Some(strong) = strong {
                let strong = strong.iter().any(|s| *s > (3, 0));
                let (mut at, mut cuts, mut left) = (open + 1, vec![], false);
                loop {
                    at = css_skip(&css[..close], at)?;
                    if at >= close {
                        break;
                    }
                    let end = css_end(&b[..close], at, b";")?;
                    let (name, value) = css[at..end].split_once(':').unwrap_or((&css[at..end], ""));
                    let (name, last) = (name.trim(), value.split_whitespace().collect::<String>().to_lowercase());
                    if is_ours(name) && (strong || last.ends_with("!important")) && one_value(value) {
                        cuts.push((at, (end + 1).min(close)));
                        if !names.iter().any(|n| n == name) {
                            names.push(name.to_string());
                        }
                    } else {
                        left = true;
                    }
                    at = end + 1;
                }
                // nothing else in the rule: the whole rule goes
                if !cuts.is_empty() && !left && !css[open..close].contains("/*") {
                    cuts = vec![(i, close + 1)];
                }
                out.extend(cuts);
            }
        }
        i = close + 1;
    }
}

/// The variables a theme sets: those of the presets (in the kit's CSS), and of a brand and greys.
fn set_by_themes() -> &'static std::collections::HashSet<String> {
    static S: OnceLock<std::collections::HashSet<String>> = OnceLock::new();
    S.get_or_init(|| {
        let kit = crate::web::assets().find(|(p, _, _)| *p == "agui/kit/agui-kit.css").map(|(_, _, b)| String::from_utf8_lossy(b).to_string()).unwrap_or_default();
        let ours = Theme { preset: "ink".into(), light: false, brand: Some("sky".into()), gray: Some("slate".into()), corners: None }.css();
        let presets = kit.split('}').filter(|r| r.split('{').next().is_some_and(|h| h.contains("[data-preset="))).filter_map(|r| r.split_once('{')).map(|(_, b)| b);
        let brand = ours.split('}').filter_map(|r| r.split_once('{')).map(|(_, b)| b);
        presets.chain(brand).flat_map(|b| b.split(';')).filter_map(|d| d.split_once(':')).map(|(k, _)| k.trim().to_string()).filter(|k| k.starts_with("--color-") || k.starts_with("--agui-")).collect()
    })
}

/// The project's CSS without the colours that cover the theme's, and their names (none: the CSS as it is, also when it has a
/// mistake in it that makes it unsure where a rule ends).
pub fn without_own_colors(css: &str) -> (String, Vec<String>) {
    let (mut cuts, mut names) = (vec![], vec![]);
    let from = if css.starts_with('\u{feff}') { 3 } else { 0 };
    if covers(css, from, css.len(), 0, &|n| set_by_themes().contains(n), &mut cuts, &mut names).is_none() {
        return (css.to_string(), vec![]);
    }
    let (mut out, mut at) = (String::new(), 0);
    for (a, z) in cuts {
        out += &css[at..a];
        at = z;
        // a line with nothing left on it goes too, else only the space after the cut
        let after = css[at..].len() - css[at..].trim_start_matches([' ', '\t']).len();
        let end = ["\n", "\r\n"].iter().find(|e| css[at + after..].starts_with(**e)).map(|e| e.len());
        let line = out.rfind('\n').map_or(0, |n| n + 1);
        if let Some(end) = end.filter(|_| out[line..].trim().is_empty() && !out[line..].contains('\u{feff}')) {
            out.truncate(line);
            at += after + end;
        } else {
            at += after;
        }
    }
    out += &css[at..];
    (out, names)
}

/// The colours of the project's own CSS that cover the theme's, for the editor: the file and their names. Null: there are none.
pub fn own_colors(project: &Path) -> Value {
    let file = crate::pages::styles_file(project);
    let names = std::fs::read_to_string(&file).map(|c| without_own_colors(&c).1).unwrap_or_default();
    if names.is_empty() { Value::Null } else { json!({"file": crate::pages::label(project, &file), "colors": names}) }
}

/// Every theme there is, for the editor: solidUI's with their colours (from the kit's CSS), Tailwind's brands and greys.
pub fn choices() -> &'static Value {
    static C: OnceLock<Value> = OnceLock::new();
    C.get_or_init(|| {
        let css = crate::web::assets().find(|(p, _, _)| *p == "agui/kit/agui-kit.css").map(|(_, _, b)| String::from_utf8_lossy(b).to_string()).unwrap_or_default();
        let value = |block: &str, k: &str| -> Option<String> {
            let i = block.find(&format!("{k}:"))? + k.len() + 1;
            Some(block[i..].split([';', '}']).next()?.to_string())
        };
        let presets: Vec<Value> = PRESETS
            .iter()
            .map(|p| {
                let of = |mode: &str| {
                    let block = css.split_once(&format!(":root[data-preset={p}][data-theme={mode}]")).and_then(|(_, r)| r.split_once('{')).and_then(|(_, r)| r.split_once('}')).map(|(b, _)| b).unwrap_or(&css);
                    let v = |k: &str, d: &str| value(block, k).filter(|v| v.starts_with('#')).unwrap_or_else(|| d.to_string());
                    if mode == "light" && *p == "solidui" { json!([v("--color-primary-600", "#c26518"), "#ffffff"]) } else { json!([v(if *p == "solidui" { "--color-primary-600" } else { "--theme-swatch-primary" }, "#c26518"), v("--theme-swatch-surface", "#1b1519")]) }
                };
                json!({"name": p, "dark": of("dark"), "light": of("light")})
            })
            .collect();
        let family = |names: &[&str], shade: &str| names.iter().map(|n| json!({"name": n, "color": color(n, shade)})).collect::<Vec<_>>();
        json!({"presets": presets, "brands": family(BRANDS, "600"), "grays": family(GRAYS, "500"), "corners": CORNERS})
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn own_colours_that_cover_the_theme_are_found_and_taken_out() {
        let css = "/* My app */\n:root:root[data-preset][data-theme] {\n  --color-primary: #ea6a1f; --color-primary-500: rgb(1, 2, 3);\n  --color-bg-base: #141016;\n  --accent: #ffa566; --color-border: red; --soft: rgba(1,2,3,.1);\n}\n/* light */\nhtml:root[data-theme=\"light\"][data-preset] { --color-bg-base: #fff }\n.card { --color-primary: blue; color: red; }\n";
        let (out, names) = without_own_colors(css);
        assert_eq!(out, "/* My app */\n:root:root[data-preset][data-theme] {\n  --accent: #ffa566; --soft: rgba(1,2,3,.1);\n}\n/* light */\n.card { --color-primary: blue; color: red; }\n");
        assert_eq!(names, ["--color-primary", "--color-primary-500", "--color-bg-base", "--color-border"]);
        assert_eq!(without_own_colors(&out), (out.clone(), vec![]), "once is enough");
        // what does not cover the theme stays: weaker rules, parts of the page, other variables, text in strings and comments
        for same in ["", ":root { --color-primary: red }", "[data-theme=dark] { --color-bg-base: #000 }", ":root[data-preset][data-theme] { --color-primary: red }",
            ":root:root:root:root .x { --color-primary: red }", ":root:root:root:root { --mine: red; --color-mine: red }", ":root:root:root:rootx { --color-primary: red }",
            "/* :root:root:root:root { --color-primary: red } */", "a::after { content: \"} :root:root:root:root { --color-primary: red }\" }", "@import \"x.css\";", "@layer x { :root:root:root:root { --color-primary: red } }", ":root:root:root:root {", "} }", "\u{1f600} é { x: \"é"] {
            assert_eq!(without_own_colors(same), (same.to_string(), vec![]), "{same}");
        }
        assert_eq!(without_own_colors(":root { --color-primary: red !important; }\na { b: c }").0, "a { b: c }");
        // a mistake in the CSS (or in how it is read): nothing is cut, never the rest of the file
        let good = "\n.card { color: red }\n.b { color: blue }\n";
        for bad in ["#fff);", "'red;", "rgb(1,2,3;", "[1;", "\"a\nb\";", "/* x;", "red\n  --mine: 1;", "red } }"] {
            let css = format!(":root:root[data-preset][data-theme] {{ --color-primary: {bad} }}{good}");
            assert_eq!(without_own_colors(&css), (css.clone(), vec![]), "{bad}");
        }
        assert_eq!(without_own_colors(&format!(":root:root:root:root {{ --color-primary: url(/i/*.png); --mine: 1 }}{good}")).0, format!(":root:root:root:root {{ --mine: 1 }}{good}"));
        // colours no theme sets, and rules for paper, stay
        for same in [":root:root:root:root { --color-danger: red; --color-amber-500: red; --color-white: red }", "@media print { :root:root:root:root { --color-bg-base: #fff } }"] {
            assert_eq!(without_own_colors(same), (same.to_string(), vec![]), "{same}");
        }
        let joined = "import url(x.css);\n:root:root:root:root { --color-primary: red !important; }\n.card { color: red }";
        assert_eq!(without_own_colors(joined).0, joined);
        for v in ["red --mine: 1", "red\n /* note */ --mine: 1", "red\n --größe: 1", "red\r --mine: 1"] {
            let css = format!(":root:root:root:root {{ --color-primary: {v} }}");
            assert_eq!(without_own_colors(&css).0, css);
        }
        let nested = "@media x{".repeat(5000) + &"}".repeat(5000);
        assert_eq!(without_own_colors(&nested).0, nested);
        assert_eq!(without_own_colors(":root:root:root:root {\r\n  --color-primary: red; --mine: 1;\r\n  --color-bg-base: red;\r\n}\r\n").0, ":root:root:root:root {\r\n  --mine: 1;\r\n}\r\n");
        assert_eq!(without_own_colors("\u{feff}:root:root:root:root { --color-primary: red; --mine: 1 }").0, "\u{feff}:root:root:root:root { --mine: 1 }");
        assert_eq!(without_own_colors("@media (min-width: 1px) {\n  html:root:root:root { --color-primary: red; }\n}").0, "@media (min-width: 1px) {\n}");
        assert_eq!(without_own_colors(":root:root:root:root{--color-primary:red;/* why */}").0, ":root:root:root:root{/* why */}");
    }

    #[test]
    fn a_theme_is_a_name_or_an_object_and_a_wrong_one_says_what_it_takes() {
        assert_eq!(parse(&json!("ocean")).unwrap().preset, "ocean");
        let t = parse(&json!({"preset": "sage", "mode": "light", "brand": "sky", "gray": "slate", "corners": "round"})).unwrap();
        assert!(t.light && t.css().contains(color("sky", "600")) && t.css().contains(color("slate", "900")) && t.css().contains("--radius-lg:16px"));
        assert!(parse(&json!("sea")).unwrap_err().contains("ocean"));
        assert!(parse(&json!({"brand": "red;}body{"})).unwrap_err().contains("#0ea5e9"));
        assert!(parse(&json!({"colour": "red"})).unwrap_err().contains("brand"));
        assert_eq!(parse(&Value::Null).unwrap().css(), "", "no theme: the page is as it was");
    }

    #[test]
    fn every_colour_of_the_lists_exists_and_its_label_reads_on_it() {
        for (names, shades) in [(BRANDS, &["300", "400", "500", "600", "700"][..]), (GRAYS, &["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"][..])] {
            for n in names {
                for s in shades {
                    assert!(BUILTIN_COLORS.contains_key(&*format!("{n}-{s}")), "{n}-{s}");
                }
            }
        }
        for b in BRANDS {
            let c = color(b, "600");
            let (l, t) = (luminance(c), luminance(on(c)));
            let ratio = (l.max(t) + 0.05) / (l.min(t) + 0.05);
            assert!(ratio >= 3.5, "{b}: {ratio}");
        }
        assert!((luminance(color("sky", "600")) - luminance("#0084d1")).abs() < 0.01);
    }

    #[test]
    fn the_editor_s_presets_have_the_kit_s_colours() {
        for p in choices()["presets"].as_array().unwrap() {
            for m in ["dark", "light"] {
                assert!(p[m][0].as_str().unwrap().starts_with('#') && p[m][1].as_str().unwrap().starts_with('#'), "{p}");
            }
        }
        assert_eq!(choices()["presets"][3]["dark"][0], "#35b2b8", "ocean's own colour");
    }

    #[test]
    fn wrong_values_say_what_is_wrong() {
        for v in [json!(1), json!(true), json!([]), json!("Ocean"), json!(""), json!({"mode": "auto"}), json!({"brand": null}), json!({"brand": "#fff"}), json!({"brand": "#12345g"}), json!({"brand": "#1234567"}), json!({"brand": "#é1234"}), json!({"brand": "slate"}), json!({"gray": "red"}), json!({"corners": 3}), json!({"preset": {"a": 1}})] {
            assert!(parse(&v).unwrap_err().starts_with("\"theme\""), "{v}");
        }
        assert_eq!(parse(&json!({})).unwrap(), parse(&Value::Null).unwrap());
        assert!(parse(&json!({"brand": "#ABCDEF"})).unwrap().css().contains("#abcdef"));
    }

    #[test]
    fn luminance_and_label() {
        assert!((luminance("#ffffff") - 1.0).abs() < 1e-6 && luminance("#000000") == 0.0);
        assert!((luminance("oklch(100% 0 0)") - 1.0).abs() < 1e-3 && luminance("oklch(0% 0 0)").abs() < 1e-6);
        assert!((luminance("#808080") - 0.2159).abs() < 1e-3);
        assert!((luminance("#ff0000") - 0.2126).abs() < 1e-4);
        assert_eq!((on("#ffffff"), on("#000000"), on("#facc15"), on("#1d4ed8")), ("#0c0c0c", "#ffffff", "#0c0c0c", "#ffffff"));
        for r in (0..=255u32).step_by(15) { for g in (0..=255u32).step_by(15) { for b in (0..=255u32).step_by(15) {
            let c = format!("#{r:02x}{g:02x}{b:02x}");
            let (l, t) = (luminance(&c), luminance(on(&c)));
            assert!((l.max(t) + 0.05) / (l.min(t) + 0.05) >= 3.5, "{c}");
            // hover: 80% of it, the same label
            let h = format!("#{:02x}{:02x}{:02x}", r * 8 / 10, g * 8 / 10, b * 8 / 10);
            let l = luminance(&h);
            assert!((l.max(t) + 0.05) / (l.min(t) + 0.05) >= 3.0, "hover of {c}");
        } } }
    }

    #[test]
    fn the_label_reads_on_every_brand_s_hover_too() {
        for b in BRANDS {
            let (l, t) = (luminance(color(b, "700")), luminance(on(color(b, "600"))));
            let ratio = (l.max(t) + 0.05) / (l.min(t) + 0.05);
            assert!(ratio >= 3.0, "{b}: {ratio}");
        }
    }

    #[test]
    fn css_has_only_what_was_asked() {
        let css = |v: Value| parse(&v).unwrap().css();
        assert_eq!(css(json!({"mode": "light"})), "");
        assert!(css(json!("ocean")).contains("background") && !css(json!("ocean")).contains("--color-primary"));
        let c = css(json!({"corners": "square"}));
        assert!(c.contains("--radius-md:0") && !c.contains("data-theme"), "{c}");
        let c = css(json!({"brand": "#123456"}));
        assert!(c.contains("--color-on-primary:#ffffff") && c.contains("[data-agui-tone=onDark]") && !c.contains("--color-bg"), "{c}");
        let all = css(json!({"preset": "rose", "mode": "light", "brand": "lime", "gray": "zinc", "corners": "round"}));
        assert_eq!(all.matches('{').count(), all.matches('}').count());
        assert!(!all.contains("</") && !all.contains(";;") && !all.contains(":;"), "{all}");
        assert_eq!(parse(&json!({"preset": "sage", "mode": "light"})).unwrap().json()["mode"], "light");
    }

    #[test]
    fn choices_are_all_accepted_by_parse() {
        for (list, k) in [("presets", "preset"), ("brands", "brand"), ("grays", "gray")] {
            let a = choices()[list].as_array().unwrap();
            assert!(!a.is_empty());
            for c in a { assert!(parse(&json!({k: c["name"]})).is_ok(), "{c}"); }
        }
        for c in choices()["corners"].as_array().unwrap() { assert!(parse(&json!({"corners": c})).is_ok()); }
    }

    #[test]
    fn of_a_project_with_a_bad_or_missing_theme_is_the_usual_one() {
        let d = std::env::temp_dir().join(format!("agui-theme-{}", std::process::id()));
        std::fs::create_dir_all(&d).unwrap();
        let usual = parse(&Value::Null).unwrap();
        for t in ["", "{", "[]", "{}", r#"{"theme": "sea"}"#, r#"{"theme": 3}"#] {
            std::fs::write(d.join("agui.json"), t).unwrap();
            assert_eq!(of(&d), usual, "{t}");
        }
        std::fs::remove_dir_all(&d).unwrap();
        assert_eq!(of(&d), usual);
    }
}
