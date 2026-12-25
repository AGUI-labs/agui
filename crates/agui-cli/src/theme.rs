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
