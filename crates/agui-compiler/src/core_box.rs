//! The core `Box`: layout and look as typed props, built into the language so every registry gets it.
//!
//! `Box` is a macro, like a composite component: the compiler checks its props, then replaces it with a plain `element` tree (a `div` and
//! a literal `style`). The runtime and the hosts never see a `Box`, so no host needs new code. Every value comes from a token list or is a
//! checked colour, so what lands in `style` already passes `style_problem`.
//! A registry that has its own `Box` keeps it: the core one is used only when the manifest has none.
use agui_registry::Component;
use serde_json::{json, Map, Value};
use std::sync::OnceLock;

const SPACING: &[(&str, &str)] = &[("none", "0"), ("xs", "0.25rem"), ("sm", "0.5rem"), ("md", "1rem"), ("lg", "1.5rem"), ("xl", "2rem")];
const RADIUS: &[(&str, &str)] = &[("none", "0"), ("sm", "0.25rem"), ("md", "0.5rem"), ("lg", "0.75rem"), ("xl", "1.25rem"), ("full", "9999px")];
const SHAPES: &[&str] = &["vcutTop", "vcutBottom", "waveTop", "waveBottom", "slantTop", "slantBottom", "archTop"];
const SHADOW: &[(&str, &str)] = &[
    ("none", "none"),
    ("sm", "0 1px 2px rgba(0,0,0,.08)"),
    ("md", "0 4px 12px rgba(0,0,0,.10)"),
    ("lg", "0 12px 32px rgba(0,0,0,.14)"),
    ("xl", "0 24px 56px rgba(0,0,0,.18)"),
    // a wide, soft, lifted shadow (a floating card), and a coloured halo (see shadowColor)
    ("soft", "0 24px 48px -12px rgba(0,0,0,.28)"),
    ("glow", "glow"),
];
const TEXT_SIZE: &[(&str, &str)] =
    &[("xs", "0.75rem"), ("sm", "0.875rem"), ("md", "1rem"), ("lg", "1.125rem"), ("xl", "1.25rem"), ("2xl", "1.5rem"), ("3xl", "1.875rem"), ("4xl", "2.25rem"), ("5xl", "3rem"), ("6xl", "3.75rem"), ("7xl", "4.5rem")];
const WIDTH: &[(&str, &str)] =
    &[("auto", "auto"), ("full", "100%"), ("half", "50%"), ("third", "33.333%"), ("twoThirds", "66.667%"), ("quarter", "25%"), ("fit", "fit-content")];
const LIMIT: &[(&str, &str)] =
    &[("xs", "20rem"), ("sm", "24rem"), ("md", "32rem"), ("lg", "48rem"), ("xl", "64rem"), ("2xl", "80rem"), ("prose", "65ch"), ("full", "100%")];
const HEIGHT: &[(&str, &str)] = &[("auto", "auto"), ("full", "100%"), ("xs", "4rem"), ("sm", "8rem"), ("md", "16rem"), ("lg", "24rem"), ("xl", "32rem"), ("2xl", "40rem")];
const BORDER: &[(&str, &str)] = &[("none", "0"), ("thin", "1px solid"), ("medium", "2px solid")];
/// Theme colours. A host maps each to its own theme with `--agui-<name>`; the fallback is used where it does not.
const COLORS: &[(&str, &str)] = &[
    ("base", "#fafafa"),
    ("surface", "#ffffff"),
    ("surface2", "#f4f4f5"),
    ("surface3", "#e4e4e7"),
    ("text", "#18181b"),
    ("textMuted", "#52525b"),
    ("border", "#e4e4e7"),
    ("brand", "#4f46e5"),
    ("brandSoft", "#eef2ff"),
    ("onBrand", "#ffffff"),
    ("danger", "#dc2626"),
    ("success", "#16a34a"),
    ("warning", "#d97706"),
    ("info", "#2563eb"),
    ("dark", "#18181b"),
    ("onDark", "#fafafa"),
    ("transparent", "transparent"),
];
const PLACEHOLDERS: &[&str] = &["photo", "chart", "avatar", "screen", "logo"];

fn names(list: &[(&str, &str)]) -> Vec<Value> {
    list.iter().map(|(k, _)| json!(k)).collect()
}
fn pick(list: &[(&str, &str)], key: &str) -> Option<String> {
    list.iter().find(|(k, _)| *k == key).map(|(_, v)| (*v).to_string())
}

/// The component entry the compiler validates a core `Box` against, built from the token lists above so the two cannot drift.
pub fn box_component() -> &'static Component {
    static C: OnceLock<Component> = OnceLock::new();
    C.get_or_init(|| serde_json::from_value(box_definition()).expect("core Box definition"))
}

/// The `Box` entry as manifest JSON: what the compiler checks against, and what a prompt for an AI lists next to the registry's components.
pub fn box_definition() -> Value {
    {
        let en = |list: &[(&str, &str)], d: &str| json!({"type": "string", "enum": names(list), "description": d});
        let mut spacing = names(SPACING);
        spacing.push(json!("auto"));
        let colors = "A theme colour name, or #rgb / #rrggbb / #rrggbbaa. Theme names: base, surface, surface2, surface3, text, textMuted, border, brand, brandSoft, onBrand, danger, success, warning, info, dark, onDark, transparent.";
        let mut props = Map::new();
        props.insert("direction".into(), json!({"type": "string", "enum": ["column", "row"], "description": "column (default) stacks children top to bottom; row puts them side by side."}));
        props.insert("wrap".into(), json!({"type": "boolean", "description": "Let a row wrap to the next line. Off by default, so an avatar stays beside its text."}));
        props.insert("gap".into(), en(SPACING, "Space between children."));
        props.insert("align".into(), json!({"type": "string", "enum": ["start", "center", "end", "stretch", "baseline"], "description": "Cross axis: for a row, vertical alignment."}));
        props.insert("justify".into(), json!({"type": "string", "enum": ["start", "center", "end", "between", "around"], "description": "Main axis: for a row, horizontal placement; between pushes the first and last to the edges."}));
        props.insert("columns".into(), json!({"type": "number", "description": "Make this a grid with this many equal columns (1 to 12). 0 means as many as fit (cards of about 16rem)."}));
        props.insert("span".into(), json!({"type": "number", "description": "Inside a grid Box: how many columns this one takes (1 to 12)."}));
        props.insert("rowSpan".into(), json!({"type": "number", "description": "Inside a grid Box: how many rows this one takes (1 to 6)."}));
        props.insert("grow".into(), json!({"type": "number", "description": "Inside a row or column Box: 1 lets it take the spare space, 0 does not."}));
        props.insert("shrink".into(), json!({"type": "number", "description": "Inside a row or column Box: 0 keeps its size, 1 lets it shrink."}));
        props.insert("padding".into(), json!({"type": "string", "enum": names(SPACING), "description": "Space inside, all sides."}));
        props.insert("paddingX".into(), json!({"type": "string", "enum": names(SPACING), "description": "Space inside, left and right."}));
        props.insert("paddingY".into(), json!({"type": "string", "enum": names(SPACING), "description": "Space inside, top and bottom."}));
        props.insert("margin".into(), json!({"type": "string", "enum": spacing.clone(), "description": "Space outside, all sides."}));
        props.insert("marginX".into(), json!({"type": "string", "enum": spacing.clone(), "description": "Space outside, left and right; auto centres."}));
        props.insert("marginY".into(), json!({"type": "string", "enum": spacing, "description": "Space outside, top and bottom."}));
        props.insert("width".into(), en(WIDTH, "Share of the parent's width."));
        props.insert("minWidth".into(), en(LIMIT, "Smallest width."));
        props.insert("maxWidth".into(), en(LIMIT, "Largest width (xs 20rem, sm 24rem, md 32rem, lg 48rem, xl 64rem, 2xl 80rem, prose 65 characters)."));
        props.insert("height".into(), en(HEIGHT, "Fixed height in rem steps (xs 4rem to 2xl 40rem), or full or auto. Never vh."));
        props.insert("minHeight".into(), en(HEIGHT, "Smallest height, same steps as height."));
        props.insert("overflow".into(), json!({"type": "string", "enum": ["visible", "hidden", "scroll", "auto"]}));
        props.insert("background".into(), json!({"type": "string", "description": format!("Fill. {colors}")}));
        props.insert("gradientFrom".into(), json!({"type": "string", "description": format!("Start colour of a gradient fill (needs gradientTo). {colors}")}));
        props.insert("gradientTo".into(), json!({"type": "string", "description": "End colour of a gradient fill. Same values as gradientFrom."}));
        props.insert("gradientAngle".into(), json!({"type": "number", "description": "Gradient direction in degrees, 0 to 360 (180 is top to bottom, 90 is left to right). Default 180."}));
        props.insert("gradientVia".into(), json!({"type": "string", "description": "A middle colour between gradientFrom and gradientTo, for a picture whose gradient has three colours. Same values as gradientFrom. Needs both ends."}));
        props.insert("pattern".into(), json!({"type": "string", "enum": ["hatch", "dots", "grid", "streaks", "stripes", "lines"], "description": "A fine repeating pattern drawn over the fill: hatch (diagonal lines), dots, grid, streaks (soft vertical beams of light), stripes (fine vertical lines) or lines (fine horizontal lines). Use when the picture shows a striped, dotted, gridded or streaked background."}));
        props.insert("patternColor".into(), json!({"type": "string", "description": format!("Colour of the pattern lines or dots. Default a soft grey. {colors}")}));
        props.insert("backgroundImage".into(), json!({"type": "string", "description": "An https address of a picture drawn behind the children, covering the Box. Use only when the user gave an address."}));
        props.insert("accent".into(), json!({"type": "string", "description": format!("Recolour the registry components inside this Box (buttons, switches...) to this main-action colour, keeping their behaviour. Use it when a picture or the user shows a button in its own colour. {colors}")}));
        props.insert("onAccent".into(), json!({"type": "string", "description": format!("The text colour on the accent colour (for example the label of a primary button). {colors}")}));
        props.insert("color".into(), json!({"type": "string", "description": format!("Text colour. {colors}")}));
        props.insert("radius".into(), en(RADIUS, "Corner rounding."));
        props.insert("border".into(), en(BORDER, "Outline: none, thin (1px), medium (2px)."));
        props.insert("borderColor".into(), json!({"type": "string", "description": format!("Outline colour, default border. {colors}")}));
        props.insert("shadow".into(), en(SHADOW, "Drop shadow."));
        props.insert("opacity".into(), json!({"type": "number", "description": "0 to 1."}));
        props.insert("textSize".into(), en(TEXT_SIZE, "Text size for everything inside (children may set their own)."));
        props.insert("weight".into(), json!({"type": "string", "enum": ["light", "normal", "medium", "semibold", "bold", "extrabold"], "description": "Text weight for everything inside: light 300, normal 400, medium 500, semibold 600, bold 700, extrabold 800."}));
        props.insert("lineHeight".into(), json!({"type": "string", "enum": ["tight", "normal", "relaxed"], "description": "Line spacing for text inside: tight 1.1 (big headlines), normal 1.5, relaxed 1.75."}));
        props.insert("letterSpacing".into(), json!({"type": "string", "enum": ["tight", "normal", "wide"], "description": "Letter spacing for text inside: tight -0.03em (big headlines), wide 0.05em (small caps labels)."}));
        props.insert("font".into(), json!({"type": "string", "enum": ["sans", "serif", "mono"], "description": "Typeface for everything inside: sans (the theme's), serif (for editorial headlines), mono (code, numbers). Use serif when the picture's headings have serifs."}));
        props.insert("rotate".into(), json!({"type": "number", "description": "Tilt this Box by this many degrees, -180 to 180 (positive turns clockwise). For a sticker, a tilted card or a rotated label the picture shows. Children turn with it."}));
        props.insert("skewX".into(), json!({"type": "number", "description": "Slant this Box sideways, -60 to 60 degrees."}));
        props.insert("skewY".into(), json!({"type": "number", "description": "Slant this Box up or down, -60 to 60 degrees."}));
        props.insert("borderStyle".into(), json!({"type": "string", "enum": ["solid", "dashed", "dotted"], "description": "Line style of the outline (needs border thin or medium). dashed for a dashed panel."}));
        props.insert("radiusTopLeft".into(), en(RADIUS, "Rounding of the top left corner only (after radius). For a shape with unequal corners."));
        props.insert("radiusTopRight".into(), en(RADIUS, "Rounding of the top right corner only."));
        props.insert("radiusBottomRight".into(), en(RADIUS, "Rounding of the bottom right corner only."));
        props.insert("radiusBottomLeft".into(), en(RADIUS, "Rounding of the bottom left corner only."));
        props.insert("shape".into(), json!({"type": "string", "enum": SHAPES, "description": "Cut the edge of this Box into a shape: vcutTop / vcutBottom (a V notch with curved shoulders in the top or bottom edge), waveTop / waveBottom, slantTop / slantBottom (a diagonal edge), archTop (a curved top). The cut part is empty, so what is behind shows. Use shapeDepth for how deep."}));
        props.insert("photoColors".into(), json!({"type": "array", "items": "string", "description": "A stand-in for a photo you cannot link to: the average colours of the picture on a grid, left to right, top to bottom, as #rrggbb (4 to 144 colours), drawn as soft bands of colour. Use with photoCols. For a field, a sky, a face or a product shot the picture shows."}));
        props.insert("photoCols".into(), json!({"type": "number", "description": "How many colours of photoColors are in one row, 1 to 12."}));
        props.insert("nowrap".into(), json!({"type": "boolean", "description": "Keep the words in this Box on one line (a button label, a menu link, a chip). Without it long words wrap when the Box is narrow."}));
        props.insert("outline".into(), json!({"type": "array", "items": "number", "description": "Cut this Box to any outline: the corner points of the shape as a flat list of percents of the Box, [x1, y1, x2, y2, ...], 3 to 40 points, going round once (0 0 is the top left, 100 100 the bottom right). For a panel with a notch, a tilted edge, a triangle, an L shape or a blob; add outlineRound to soften the corners. Outside the outline the Box is empty, so what is behind shows. Wins over shape."}));
        props.insert("outlineRound".into(), json!({"type": "number", "description": "Rounds every corner of outline, 0 to 30 (percent of the Box's size). 0 keeps sharp corners."}));
        props.insert("shapeDepth".into(), json!({"type": "number", "description": "How deep the shape cut goes, in percent of the Box's height, 1 to 60. Default 12."}));
        props.insert("textGradientFrom".into(), json!({"type": "string", "description": format!("Fill the TEXT inside this Box with a gradient (needs textGradientTo): start colour. Put it on a Box that holds only the text and has no fill of its own. {colors}")}));
        props.insert("textGradientTo".into(), json!({"type": "string", "description": "End colour of the text gradient. Same values as textGradientFrom."}));
        props.insert("textGradientAngle".into(), json!({"type": "number", "description": "Direction of the text gradient in degrees, 0 to 360 (180 is top to bottom, the default)."}));
        props.insert("shadowColor".into(), json!({"type": "string", "description": format!("Colour of a glow: used with shadow glow, a soft halo around the Box in this colour. {colors}")}));
        props.insert("blur".into(), json!({"type": "number", "description": "Blur this Box and its children, 0 to 40 pixels (an out of focus panel or light)."}));
        props.insert("backdropBlur".into(), json!({"type": "number", "description": "Blur what is behind this Box, 0 to 40 pixels (frosted glass). Use with a semi transparent background such as #ffffff99."}));
        props.insert("textAlign".into(), json!({"type": "string", "enum": ["start", "center", "end"], "description": "Text alignment for everything inside."}));
        props.insert("aspect".into(), json!({"type": "string", "enum": ["1/1", "4/3", "3/2", "16/9", "21/9"], "description": "Fixed shape (width over height)."}));
        props.insert("placeholder".into(), json!({"type": "string", "enum": PLACEHOLDERS, "description": "Draw a quiet filled shape of this kind where a photo, chart, avatar, app screen or logo goes, so the layout keeps its space. Give it a size with width, height or aspect."}));
        props.insert("label".into(), json!({"type": "string", "description": "Text shown inside a placeholder."}));
        // ---- placement by coordinates (the picture flow): numbers are percent of the parent, like the layout engine's fractions ----
        props.insert("positioned".into(), json!({"type": "boolean", "description": "Make this Box the frame for children that use x, y, w, h: a single cell, every child is placed in it (children without coordinates sit at its top left). Give it a shape with width and ratio (or height). A placed Box that has placed children needs this too."}));
        props.insert("textScale".into(), json!({"type": "number", "description": "Text size that grows and shrinks with the nearest frame (a Box with positioned): the size in percent of that frame's width, from 0.2 to 30 (a 24px line in a 1200px wide picture is 2). Use it for text inside a picture frame so the text keeps its place when the frame is narrow. Without a frame around it, use textSize."}));
        props.insert("ratio".into(), json!({"type": "number", "description": "Fixed shape as width divided by height, from 0.1 to 10 (a 1200 by 800 picture is 1.5). Use on a frame whose height should follow its width."}));
        props.insert("x".into(), json!({"type": "number", "description": "Place this Box by coordinates: distance of its left edge from the left of its parent frame, in percent of the parent's width (0 to 100). Setting any of x, y, right, bottom, w, h, centerX, centerY or z takes it out of the flow."}));
        props.insert("y".into(), json!({"type": "number", "description": "Distance of its top edge from the top of the parent frame, in percent of the parent's height."}));
        props.insert("right".into(), json!({"type": "number", "description": "Distance of its right edge from the right of the parent frame, in percent of the parent's width. With x and w, x and w win."}));
        props.insert("bottom".into(), json!({"type": "number", "description": "Distance of its bottom edge from the bottom of the parent frame, in percent of the parent's height. With y and h, y and h win."}));
        props.insert("w".into(), json!({"type": "number", "description": "Width as percent of the parent frame's width (0 to 100). With x and right both set and no w, it stretches between them."}));
        props.insert("h".into(), json!({"type": "number", "description": "Height as percent of the parent frame's height (0 to 100). The parent frame needs a definite height (ratio, height)."}));
        props.insert("centerX".into(), json!({"type": "number", "description": "Centre this Box horizontally: 0 is exactly centred, a positive number moves it right by that percent of the parent's width, a negative one left (instead of x)."}));
        props.insert("centerY".into(), json!({"type": "number", "description": "Centre this Box vertically: 0 is exactly centred, a positive number moves it down by that percent of the parent's height, a negative one up (instead of y)."}));
        props.insert("z".into(), json!({"type": "number", "description": "Stacking order of placed Boxes: higher is in front (0 to 100)."}));
        let v = json!({
            "semantics": "Layout and look container. Stacks its children in a column (direction row for a row), or a grid with columns. Use it to arrange parts, set widths, backgrounds, rounded corners, shadows, borders and spacing. Wrap a component in a Box to style or place it. Every value is a token or a checked colour, written literally.",
            "props": Value::Object(props),
            "children": {"allow": "any"}
        });
        v
    }
}

/// One problem with the value of a prop, as (prop name, message), or None.
pub fn value_problem(name: &str, v: &Value) -> Option<String> {
    match name {
        "background" | "gradientFrom" | "gradientTo" | "gradientVia" | "patternColor" | "textGradientFrom" | "textGradientTo" | "shadowColor" | "color" | "borderColor" | "accent" | "onAccent" => match v.as_str() {
            Some(s) if color_css(s).is_some() => None,
            _ => Some(format!("'{}' is not a colour. Use a theme name ({}) or #rgb, #rrggbb, #rrggbbaa", show(v), COLORS.iter().map(|(k, _)| *k).collect::<Vec<_>>().join(", "))),
        },
        "backgroundImage" => match v.as_str() {
            Some(s) if s.starts_with("https://") && s.len() <= 2000 && !s.chars().any(|c| c.is_whitespace() || "\"'()<>\\".contains(c)) => None,
            _ => Some("backgroundImage must be an https address without spaces, quotes or brackets".into()),
        },
        "columns" => within(v, 0.0, 12.0, true, "columns must be a whole number from 0 to 12"),
        "span" => within(v, 1.0, 12.0, true, "span must be a whole number from 1 to 12"),
        "rowSpan" => within(v, 1.0, 6.0, true, "rowSpan must be a whole number from 1 to 6"),
        "x" | "y" | "right" | "bottom" | "centerX" | "centerY" => within(v, -100.0, 200.0, false, "this must be a number of percent from -100 to 200"),
        "w" | "h" => within(v, 0.0, 100.0, false, "w and h must be a number of percent from 0 to 100"),
        "z" => within(v, 0.0, 100.0, true, "z must be a whole number from 0 to 100"),
        "textScale" => within(v, 0.2, 30.0, false, "textScale must be a number from 0.2 to 30 (percent of the frame's width)"),
        "ratio" => within(v, 0.1, 10.0, false, "ratio must be a number from 0.1 to 10 (width divided by height)"),
        "grow" | "shrink" => within(v, 0.0, 1.0, true, "this must be 0 or 1"),
        "opacity" => within(v, 0.0, 1.0, false, "opacity must be a number from 0 to 1"),
        "rotate" => within(v, -180.0, 180.0, false, "rotate must be a number of degrees from -180 to 180"),
        "skewX" | "skewY" => within(v, -60.0, 60.0, false, "skew must be a number of degrees from -60 to 60"),
        "blur" | "backdropBlur" => within(v, 0.0, 40.0, false, "blur must be a number of pixels from 0 to 40"),
        "outline" => match v.as_array() {
            Some(a) if a.len() >= 6 && a.len() <= 80 && a.len() % 2 == 0 && a.iter().all(|n| n.as_f64().is_some_and(|x| (-20.0..=120.0).contains(&x))) => None,
            _ => Some("outline must be a list of 3 to 40 points as numbers [x1, y1, x2, y2, ...], each from -20 to 120 (percent of the Box)".into()),
        },
        "photoColors" => match v.as_array() {
            Some(a) if a.len() >= 4 && a.len() <= 144 && a.iter().all(|c| c.as_str().is_some_and(|c| c.starts_with('#') && color_css(c).is_some())) => None,
            _ => Some("photoColors must be a list of 4 to 144 colours as #rrggbb".into()),
        },
        "photoCols" => within(v, 1.0, 12.0, true, "photoCols must be a whole number from 1 to 12"),
        "outlineRound" => within(v, 0.0, 30.0, false, "outlineRound must be a number from 0 to 30"),
        "shapeDepth" => within(v, 1.0, 60.0, false, "shapeDepth must be a number from 1 to 60 (percent of the height)"),
        "textGradientAngle" => within(v, 0.0, 360.0, false, "textGradientAngle must be a number from 0 to 360"),
        "gradientAngle" => within(v, 0.0, 360.0, false, "gradientAngle must be a number from 0 to 360"),
        _ => None,
    }
}
fn show(v: &Value) -> String {
    v.as_str().map(String::from).unwrap_or_else(|| v.to_string())
}
fn within(v: &Value, lo: f64, hi: f64, whole: bool, msg: &str) -> Option<String> {
    match v.as_f64() {
        Some(n) if n >= lo && n <= hi && (!whole || n.fract() == 0.0) => None,
        _ => Some(msg.into()),
    }
}

/// `#rgb`, `#rrggbb`, `#rrggbbaa` or a theme name, as the CSS value to write.
pub fn color_css(s: &str) -> Option<String> {
    if let Some(hex) = s.strip_prefix('#') {
        return (matches!(hex.len(), 3 | 6 | 8) && hex.chars().all(|c| c.is_ascii_hexdigit())).then(|| s.to_ascii_lowercase());
    }
    let fb = pick(COLORS, s)?;
    Some(if fb == "transparent" { fb } else { format!("var(--agui-{s}, {fb})") })
}

/// Relative lightness 0 to 1 of a `#rgb`, `#rrggbb` or `#rrggbbaa` colour (alpha ignored), or None for anything else.
fn lightness(c: &str) -> Option<f64> {
    let hex = c.strip_prefix('#')?;
    let (r, g, b) = match hex.len() {
        3 => {
            let d = |i: usize| u8::from_str_radix(&hex[i..i + 1].repeat(2), 16).ok();
            (d(0)?, d(1)?, d(2)?)
        }
        6 | 8 => (u8::from_str_radix(&hex[0..2], 16).ok()?, u8::from_str_radix(&hex[2..4], 16).ok()?, u8::from_str_radix(&hex[4..6], 16).ok()?),
        _ => return None,
    };
    Some((0.299 * r as f64 + 0.587 * g as f64 + 0.114 * b as f64) / 255.0)
}
/// Which text a Box needs, when its colours make it clear: `onLight` (dark text) on a light fill, `onDark` (light text) on a dark one.
/// `theme` puts text back to the theme on a theme-coloured fill. A host maps these to its own text colours with `[data-agui-tone]`, so components inside stay readable. Theme-named fills follow the theme.
fn tone(p: &Map<String, Value>) -> Option<&'static str> {
    if let Some(c) = s(p, "color") {
        return lightness(c).map(|l| if l < 0.5 { "onLight" } else { "onDark" });
    }
    // a fill that is the theme's own surface (brandSoft too: light in a light theme, dark in a dark one): text goes back to the
    // theme's colours, whatever Box it sits in
    if s(p, "gradientFrom").is_none() && matches!(s(p, "background"), Some("base" | "surface" | "surface2" | "surface3" | "brandSoft")) {
        return Some("theme");
    }
    let ends: Vec<&str> = if s(p, "gradientFrom").is_some() { let mut v = vec![s(p, "gradientFrom")?]; if let Some(m) = s(p, "gradientVia") { v.push(m); } v.push(s(p, "gradientTo")?); v } else { vec![s(p, "background")?] };
    let mut total = 0.0;
    for c in &ends {
        total += match *c {
            "brand" | "danger" | "success" | "info" | "dark" => 0.0,
            "brandSoft" | "warning" => 1.0,
            other => lightness(other)?,
        };
    }
    Some(if total / (ends.len() as f64) < 0.5 { "onDark" } else { "onLight" })
}

/// A polygon from the corner points `xy` (percents), every corner rounded by `round` (percent, never more than half of either edge).
fn outline_points(xy: &[(f64, f64)], round: f64) -> String {
    let f = |q: (f64, f64)| format!("{:.2}% {:.2}%", q.0, q.1);
    if round <= 0.0 || xy.len() < 3 {
        return xy.iter().map(|q| f(*q)).collect::<Vec<_>>().join(",");
    }
    let n = xy.len();
    let mut out: Vec<String> = Vec::new();
    for i in 0..n {
        let (p0, p1, p2) = (xy[(i + n - 1) % n], xy[i], xy[(i + 1) % n]);
        let len = |a: (f64, f64), b: (f64, f64)| ((a.0 - b.0).powi(2) + (a.1 - b.1).powi(2)).sqrt();
        let (l1, l2) = (len(p0, p1).max(1e-6), len(p1, p2).max(1e-6));
        let (r1, r2) = (round.min(l1 / 2.0), round.min(l2 / 2.0));
        let a = (p1.0 + (p0.0 - p1.0) * r1 / l1, p1.1 + (p0.1 - p1.1) * r1 / l1);
        let b = (p1.0 + (p2.0 - p1.0) * r2 / l2, p1.1 + (p2.1 - p1.1) * r2 / l2);
        for k in 0..=6 {
            let t = k as f64 / 6.0;
            let (u, v, w) = ((1.0 - t) * (1.0 - t), 2.0 * t * (1.0 - t), t * t);
            out.push(f((u * a.0 + v * p1.0 + w * b.0, u * a.1 + v * p1.1 + w * b.1)));
        }
    }
    out.join(",")
}

/// The points of a clip-path polygon for a shape preset, in percent of the Box. `depth` is percent of the height.
fn shape_points(shape: &str, depth: f64) -> String {
    let d = depth.clamp(1.0, 60.0);
    let f = |v: f64| format!("{:.2}%", v);
    let pt = |x: f64, y: f64| format!("{} {}", f(x), f(y));
    let steps = 48;
    let curve = |edge: &dyn Fn(f64) -> f64| -> Vec<String> { (0..=steps).map(|i| { let x = i as f64 / steps as f64; pt(x * 100.0, edge(x)) }).collect() };
    let tri = |x: f64| (1.0 - 2.0 * x).abs();
    let mut pts: Vec<String>;
    match shape {
        "vcutTop" => { pts = curve(&|x| d * (1.0 - tri(x).powf(0.55))); pts.push(pt(100.0, 100.0)); pts.push(pt(0.0, 100.0)); }
        "waveTop" => { pts = curve(&|x| d * (0.5 + 0.5 * (std::f64::consts::TAU * 2.0 * x).sin())); pts.push(pt(100.0, 100.0)); pts.push(pt(0.0, 100.0)); }
        "archTop" => { pts = curve(&|x| d * (1.0 - (1.0 - tri(x) * tri(x)).max(0.0).sqrt())); pts.push(pt(100.0, 100.0)); pts.push(pt(0.0, 100.0)); }
        "slantTop" => { pts = vec![pt(0.0, d), pt(100.0, 0.0), pt(100.0, 100.0), pt(0.0, 100.0)]; }
        "slantBottom" => { pts = vec![pt(0.0, 0.0), pt(100.0, 0.0), pt(100.0, 100.0), pt(0.0, 100.0 - d)]; }
        "vcutBottom" | "waveBottom" => {
            let mut bottom: Vec<String> = (0..=steps).rev().map(|i| { let x = i as f64 / steps as f64; let y = if shape == "vcutBottom" { 100.0 - d * (1.0 - tri(x).powf(0.55)) } else { 100.0 - d * (0.5 + 0.5 * (std::f64::consts::TAU * 2.0 * x).sin()) }; pt(x * 100.0, y) }).collect();
            pts = vec![pt(0.0, 0.0), pt(100.0, 0.0)];
            pts.append(&mut bottom);
        }
        _ => pts = vec![pt(0.0, 0.0), pt(100.0, 0.0), pt(100.0, 100.0), pt(0.0, 100.0)],
    }
    pts.join(",")
}

fn s<'a>(p: &'a Map<String, Value>, k: &str) -> Option<&'a str> {
    p.get(k).and_then(|v| v.as_str())
}
fn n(p: &Map<String, Value>, k: &str) -> Option<f64> {
    p.get(k).and_then(|v| v.as_f64())
}
fn num(x: f64) -> String {
    if x.fract() == 0.0 { format!("{}", x as i64) } else { format!("{x}") }
}

/// The element tree a `Box` stands for. `slot` is where the Box's own children go. Props were already checked.
pub fn expand_box(inst: &Map<String, Value>, hooks: &std::collections::BTreeMap<String, std::collections::BTreeMap<String, String>>) -> Value {
    let empty = Map::new();
    let p = inst.get("props").and_then(|v| v.as_object()).unwrap_or(&empty);
    let mut layout: Vec<String> = vec!["box-sizing:border-box".into(), "min-width:0".into()];
    let mut look: Vec<String> = Vec::new();
    let placeholder = s(p, "placeholder");
    // a placeholder that was given children keeps them: they are drawn over the quiet fill (a photo card with its title and button on it)
    let has_kids = inst.get("children").and_then(|c| c.as_array()).is_some_and(|c| !c.is_empty());
    let image = s(p, "backgroundImage");

    // ---- how children are arranged ----
    if p.get("positioned").and_then(|v| v.as_bool()) == Some(true) {
        // a frame for placed children: one cell the size of the frame, every child sits in it
        layout.push("display:grid".into());
        layout.push("grid-template-columns:minmax(0,1fr)".into());
        layout.push("grid-template-rows:minmax(0,1fr)".into());
        // the frame is a size container: textScale in it is a percent of its width (cqw)
        layout.push("container-type:inline-size".into());
    } else if let Some(c) = n(p, "columns") {
        let cols = if c == 0.0 { "repeat(auto-fit,minmax(16rem,1fr))".to_string() } else { format!("repeat({},minmax(0,1fr))", c as i64) };
        layout.push("display:grid".into());
        layout.push(format!("grid-template-columns:{cols}"));
    } else {
        layout.push("display:flex".into());
        layout.push(format!("flex-direction:{}", if s(p, "direction") == Some("row") { "row" } else { "column" }));
        if p.get("wrap").and_then(|v| v.as_bool()) == Some(true) {
            layout.push("flex-wrap:wrap".into());
        }
    }
    if let Some(v) = s(p, "gap").and_then(|k| pick(SPACING, k)) {
        layout.push(format!("gap:{v}"));
    }
    if let Some(v) = s(p, "align") {
        layout.push(format!("align-items:{}", match v { "start" => "flex-start", "end" => "flex-end", o => o }));
    }
    if let Some(v) = s(p, "justify") {
        layout.push(format!("justify-content:{}", match v { "start" => "flex-start", "end" => "flex-end", "between" => "space-between", "around" => "space-around", o => o }));
    }
    for (k, css) in [("padding", "padding"), ("margin", "margin")] {
        let get = |name: &str| s(p, name).and_then(|t| if t == "auto" { Some("auto".to_string()) } else { pick(SPACING, t) });
        if let Some(v) = get(k) {
            layout.push(format!("{css}:{v}"));
        }
        if let Some(v) = get(&format!("{k}Y")) {
            layout.push(format!("{css}-top:{v}"));
            layout.push(format!("{css}-bottom:{v}"));
        }
        if let Some(v) = get(&format!("{k}X")) {
            layout.push(format!("{css}-left:{v}"));
            layout.push(format!("{css}-right:{v}"));
        }
    }
    // ---- size and place in the parent ----
    let mut place: Vec<String> = Vec::new();
    let mut transforms: Vec<String> = Vec::new();
    for (k, css, list) in [("width", "width", WIDTH), ("minWidth", "min-width", LIMIT), ("maxWidth", "max-width", LIMIT), ("height", "height", HEIGHT), ("minHeight", "min-height", HEIGHT)] {
        if let Some(v) = s(p, k).and_then(|t| pick(list, t)) {
            place.push(format!("{css}:{v}"));
        }
    }
    if let Some(v) = n(p, "grow") {
        place.push(format!("flex-grow:{}", num(v)));
    }
    if let Some(v) = n(p, "shrink") {
        place.push(format!("flex-shrink:{}", num(v)));
    }
    if let Some(v) = n(p, "span") {
        place.push(format!("grid-column:span {}", num(v)));
    }
    if let Some(v) = n(p, "rowSpan") {
        place.push(format!("grid-row:span {}", num(v)));
    }
    // placement by coordinates, percent of the parent frame. No `position:absolute` (the language forbids a node that can cover the page):
    // a frame is a one-cell grid, every child sits in that cell and is moved with `position:relative` offsets, which stay inside the frame.
    let coords = ["x", "y", "right", "bottom", "w", "h", "centerX", "centerY", "z"].iter().any(|k| n(p, k).is_some());
    if coords {
        let (x, y, r, b, w, h) = (n(p, "x"), n(p, "y"), n(p, "right"), n(p, "bottom"), n(p, "w"), n(p, "h"));
        let (cx, cy) = (n(p, "centerX"), n(p, "centerY"));
        place.push("grid-area:1 / 1".into());
        place.push("position:relative".into());
        // horizontal: x and w win over right (same rule as the layout engine); right alone anchors to the far edge; x and right stretch
        let (mut left, mut width): (Option<f64>, Option<f64>) = (x, w);
        let mut self_x = "start";
        if let Some(c) = cx {
            left = Some(50.0 + c);
        } else if x.is_none() {
            if let Some(rv) = r {
                self_x = "end";
                left = Some(-rv);
            }
        } else if w.is_none() {
            if let Some(rv) = r {
                width = Some(100.0 - x.unwrap_or(0.0) - rv);
            }
        }
        let (mut top, mut height): (Option<f64>, Option<f64>) = (y, h);
        let mut self_y = "start";
        if let Some(c) = cy {
            top = Some(50.0 + c);
        } else if y.is_none() {
            if let Some(bv) = b {
                self_y = "end";
                top = Some(-bv);
            }
        } else if h.is_none() {
            if let Some(bv) = b {
                height = Some(100.0 - y.unwrap_or(0.0) - bv);
            }
        }
        place.push(format!("justify-self:{self_x}"));
        place.push(format!("align-self:{self_y}"));
        if let Some(v) = left {
            place.push(format!("left:{}%", num(v)));
        }
        if let Some(v) = top {
            place.push(format!("top:{}%", num(v)));
        }
        if let Some(v) = width {
            place.push(format!("width:{}%", num(v)));
        }
        if let Some(v) = height {
            place.push(format!("height:{}%", num(v)));
        }
        if cx.is_some() || cy.is_some() {
            transforms.push(format!("translate({},{})", if cx.is_some() { "-50%" } else { "0" }, if cy.is_some() { "-50%" } else { "0" }));
        }
        if let Some(v) = n(p, "z") {
            place.push(format!("z-index:{}", num(v)));
        }
    } else if p.get("positioned").and_then(|v| v.as_bool()) == Some(true) {
        place.push("position:relative".into());
    }
    if let Some(v) = n(p, "ratio") {
        place.push(format!("aspect-ratio:{}", num(v)));
    }
    if let Some(v) = s(p, "aspect") {
        place.push(format!("aspect-ratio:{}", v.replace('/', " / ")));
    }
    if let Some(v) = s(p, "overflow") {
        look.push(format!("overflow:{v}"));
    }

    // ---- look ----
    let angle = n(p, "gradientAngle").unwrap_or(180.0);
    // the pattern is a layer over the fill: the fill goes last, so a colour is allowed there
    let pat = s(p, "pattern").map(|k| {
        let c = s(p, "patternColor").and_then(color_css).unwrap_or_else(|| "rgba(128,128,128,0.35)".into());
        match k {
            "dots" => format!("radial-gradient({c} 1px,transparent 1.5px) 0 0/10px 10px"),
            "streaks" => format!("linear-gradient(90deg,transparent 0,{c} 50%,transparent 100%) 0 0/56px 100%"),
            "stripes" => format!("linear-gradient(90deg,{c} 1px,transparent 1px) 0 0/10px 100%"),
            "lines" => format!("linear-gradient({c} 1px,transparent 1px) 0 0/100% 10px"),
            "grid" => format!("linear-gradient({c} 1px,transparent 1px) 0 0/12px 12px,linear-gradient(90deg,{c} 1px,transparent 1px) 0 0/12px 12px"),
            _ => format!("linear-gradient(45deg,{c} 25%,transparent 25%,transparent 50%,{c} 50%,{c} 75%,transparent 75%) 0 0/8px 8px"),
        }
    });
    let mesh = p.get("photoColors").and_then(|a| a.as_array()).map(|a| {
        let cols: Vec<String> = a.iter().filter_map(|c| c.as_str().and_then(color_css)).collect();
        let per = (n(p, "photoCols").unwrap_or(8.0) as usize).clamp(1, 12).min(cols.len().max(1));
        let rows = (cols.len() / per).max(1);
        let layers: Vec<String> = (0..rows)
            .map(|r| {
                let y = if rows > 1 { r as f64 * 100.0 / (rows - 1) as f64 } else { 0.0 };
                format!("linear-gradient(90deg,{}) 0 {}%/100% {}% no-repeat", cols[r * per..(r + 1) * per].join(","), num(y), num(100.0 / rows as f64 * 1.5))
            })
            .collect();
        (layers.join(","), cols[cols.len() / 2].clone())
    });
    let pat = match (&pat, &mesh) {
        (Some(pt), Some((m, _))) => Some(format!("{pt},{m}")),
        (None, Some((m, _))) => Some(m.clone()),
        _ => pat,
    };
    let mesh_base = mesh.map(|(_, c)| c);
    let over = pat.map(|l| format!("{l},")).unwrap_or_default();
    if let (Some(a), Some(b)) = (s(p, "gradientFrom").and_then(color_css), s(p, "gradientTo").and_then(color_css)) {
        let mid = s(p, "gradientVia").and_then(color_css).map(|m| format!("{m},")).unwrap_or_default();
        look.push(format!("background:{over}linear-gradient({}deg,{a},{mid}{b})", num(angle)));
    } else if let Some(c) = s(p, "background").and_then(color_css) {
        look.push(format!("background:{over}{c}"));
    } else if let Some(c) = mesh_base {
        look.push(format!("background:{over}{c}"));
    } else if placeholder.is_some() {
        look.push(format!("background:{over}var(--agui-surface3, #e4e4e7)"));
    } else if !over.is_empty() {
        look.push(format!("background:{over}transparent"));
    }
    if let Some(c) = s(p, "color").and_then(color_css) {
        look.push(format!("color:{c}"));
    }
    // the registry says which CSS variables its components read for these roles; the colour is already checked, the template is the registry's
    for (role, key) in [("accent", "accent"), ("onAccent", "onAccent")] {
        if let (Some(c), Some(vars)) = (s(p, key).and_then(color_css), hooks.get(role)) {
            for (var, tpl) in vars {
                look.push(format!("{var}:{}", tpl.replace("{c}", &c)));
            }
        }
    }
    let radius = s(p, "radius").and_then(|k| pick(RADIUS, k)).or_else(|| (placeholder == Some("avatar")).then(|| "9999px".to_string()));
    if let Some(v) = radius {
        look.push(format!("border-radius:{v}"));
    }
    for (key, css) in [("radiusTopLeft", "border-top-left-radius"), ("radiusTopRight", "border-top-right-radius"), ("radiusBottomRight", "border-bottom-right-radius"), ("radiusBottomLeft", "border-bottom-left-radius")] {
        if let Some(v) = s(p, key).and_then(|k| pick(RADIUS, k)) {
            look.push(format!("{css}:{v}"));
        }
    }
    if let Some(b) = s(p, "border").and_then(|k| pick(BORDER, k)) {
        look.push(format!("border:{b}"));
        if let Some(st) = s(p, "borderStyle") {
            look.push(format!("border-style:{st}"));
        }
        if b != "0" {
            let c = s(p, "borderColor").and_then(color_css).unwrap_or_else(|| "var(--agui-border, #e4e4e7)".into());
            look.push(format!("border-color:{c}"));
        }
    }
    if let Some(v) = s(p, "shadow").and_then(|k| pick(SHADOW, k)) {
        if v == "glow" {
            let c = s(p, "shadowColor").and_then(color_css).unwrap_or_else(|| "rgba(99,102,241,.45)".into());
            look.push(format!("box-shadow:0 0 36px 6px {c}"));
        } else {
            look.push(format!("box-shadow:{v}"));
        }
    }
    if let (Some(a), Some(b)) = (s(p, "textGradientFrom").and_then(color_css), s(p, "textGradientTo").and_then(color_css)) {
        look.push(format!("background:linear-gradient({}deg,{a},{b})", num(n(p, "textGradientAngle").unwrap_or(180.0))));
        look.push("-webkit-background-clip:text".into());
        look.push("background-clip:text".into());
        look.push("color:transparent".into());
        look.push("-webkit-text-fill-color:transparent".into());
    }
    if p.get("nowrap").and_then(|v| v.as_bool()) == Some(true) {
        look.push("white-space:nowrap".into());
    }
    if let Some(v) = n(p, "blur") {
        look.push(format!("filter:blur({}px)", num(v)));
    }
    if let Some(v) = n(p, "backdropBlur") {
        look.push(format!("backdrop-filter:blur({}px)", num(v)));
        look.push(format!("-webkit-backdrop-filter:blur({}px)", num(v)));
    }
    if let Some(pts) = p.get("outline").and_then(|a| a.as_array()) {
        let xy: Vec<(f64, f64)> = pts.chunks(2).filter_map(|c| Some((c.first()?.as_f64()?, c.get(1)?.as_f64()?))).collect();
        look.push(format!("clip-path:polygon({})", outline_points(&xy, n(p, "outlineRound").unwrap_or(0.0))));
    } else if let Some(shape) = s(p, "shape") {
        look.push(format!("clip-path:polygon({})", shape_points(shape, n(p, "shapeDepth").unwrap_or(12.0))));
    }
    if let Some(v) = n(p, "rotate") {
        transforms.push(format!("rotate({}deg)", num(v)));
    }
    for (key, f) in [("skewX", "skewX"), ("skewY", "skewY")] {
        if let Some(v) = n(p, key) {
            transforms.push(format!("{f}({}deg)", num(v)));
        }
    }
    if !transforms.is_empty() {
        look.push(format!("transform:{}", transforms.join(" ")));
    }
    if let Some(v) = n(p, "opacity") {
        look.push(format!("opacity:{}", num(v)));
    }
    if let Some(v) = s(p, "textSize").and_then(|k| pick(TEXT_SIZE, k)) {
        look.push(format!("font-size:{v}"));
    }
    if let Some(v) = n(p, "textScale") {
        look.push(format!("font-size:{}cqw", num(v)));
    }
    if let Some(v) = s(p, "weight") {
        look.push(format!("font-weight:{}", match v { "light" => 300, "medium" => 500, "semibold" => 600, "bold" => 700, "extrabold" => 800, _ => 400 }));
    }
    if let Some(v) = s(p, "lineHeight") {
        look.push(format!("line-height:{}", match v { "tight" => "1.1", "relaxed" => "1.75", _ => "1.5" }));
    }
    if let Some(v) = s(p, "letterSpacing") {
        look.push(format!("letter-spacing:{}", match v { "tight" => "-0.03em", "wide" => "0.05em", _ => "0" }));
    }
    if let Some(v) = s(p, "font") {
        look.push(format!("font-family:{}", match v {
            "serif" => "ui-serif,Georgia,Cambria,'Times New Roman',serif",
            "mono" => "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace",
            _ => "var(--agui-font, ui-sans-serif,system-ui,sans-serif)",
        }));
    }
    if let Some(v) = s(p, "textAlign") {
        look.push(format!("text-align:{v}"));
    }
    if placeholder.is_some() {
        if !has_kids {
            layout.push("align-items:center".into());
            layout.push("justify-content:center".into());
        }
        look.push("color:var(--agui-textMuted, #52525b)".into());
        look.push("overflow:hidden".into());
        if place.iter().all(|d| !d.starts_with("aspect-ratio") && !d.starts_with("height") && !d.starts_with("min-height")) {
            place.push(match placeholder { Some("avatar") => "aspect-ratio:1 / 1".to_string(), Some("logo") => "min-height:2rem".to_string(), _ => "aspect-ratio:16 / 9".to_string() });
        }
    }

    let label = s(p, "label").map(String::from);
    let body: Vec<Value> = if placeholder.is_some() && !has_kids {
        label.map(|t| vec![json!({"kind": "text", "value": t})]).unwrap_or_default()
    } else {
        vec![json!({"kind": "slot"})]
    };

    let tone = tone(p);
    let el = |style: Vec<String>, children: Vec<Value>| {
        let mut props = Map::new();
        props.insert("style".into(), json!(style.join(";")));
        if let Some(t) = tone {
            props.insert("data-agui-tone".into(), json!(t));
        }
        json!({"kind": "element", "tag": "div", "props": props, "children": children})
    };
    match image {
        // a picture behind the children: a grid of one cell, the picture and the content share it (no absolute positioning needed)
        Some(url) => {
            let mut outer = vec!["display:grid".to_string(), "box-sizing:border-box".into(), "min-width:0".into(), "position:relative".into(), "overflow:hidden".into()];
            outer.extend(place);
            outer.extend(look.into_iter().filter(|d| !d.starts_with("overflow")));
            let img = json!({"kind": "element", "tag": "img", "props": {"src": url, "alt": "", "style": "grid-area:1 / 1;width:100%;height:100%;object-fit:cover;border-radius:inherit;min-width:0"}});
            let mut inner = vec!["grid-area:1 / 1".to_string(), "position:relative".into()];
            inner.extend(layout);
            let mut kids = vec![img];
            kids.push(el(inner, body));
            el(outer, kids)
        }
        None => {
            let mut all = layout;
            all.extend(place);
            all.extend(look);
            el(all, body)
        }
    }
}
