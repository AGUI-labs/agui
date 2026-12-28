//! Which attributes an `element` node may carry and which `style` text is safe. The compiler refuses what is not; the runtime and the
//! server renderer apply the same rule again, because an artifact can be written by hand and never meet the compiler.

/// What an `element` node may carry besides `data-*` and `aria-*`: presentation, identity, accessibility and links. Nothing that runs code
/// (`on*`), loads a page (`srcdoc`), or posts somewhere (`action`, `formaction`).
pub const ELEMENT_ATTRS: &[&str] = &[
    "class", "id", "style", "title", "alt", "role", "lang", "dir", "tabindex", "hidden", "href", "src", "width", "height", "target", "rel", "colspan", "rowspan", "scope",
    "start", "for", "disabled", "open", "loading",
];
/// `data-foo` and `aria-foo`: letters, digits and dashes after the prefix.
pub fn is_data_or_aria(name: &str) -> bool {
    ["data-", "aria-"].iter().any(|p| name.strip_prefix(p).is_some_and(|r| !r.is_empty() && r.chars().all(|c| c.is_ascii_alphanumeric() || c == '-')))
}
/// May an element's `href` or `src` be this address? The web, mail, phone, or a place on the site; a picture may be a data: image.
/// The compiler refuses the others when they are written in the document; one that comes from state meets this rule.
pub fn url_allowed(name: &str, value: &str) -> bool {
    // a browser ignores spaces and line breaks in a scheme, so they are ignored here too
    let s: String = value.chars().filter(|c| *c > ' ').flat_map(char::to_lowercase).collect();
    match s.find(['/', '?', '#', ':']).filter(|i| s[*i..].starts_with(':')) {
        Some(i) => ["https", "http", "mailto", "tel"].contains(&&s[..i]) || (name == "src" && s.starts_with("data:image/")),
        None => true,
    }
}
const STYLE_FNS: &[&str] = &[
    "var", "calc", "rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color", "color-mix", "min", "max", "clamp", "repeat", "minmax", "fit-content", "translate",
    "translatex", "translatey", "scale", "rotate", "skew", "skewx", "skewy", "blur", "polygon", "linear-gradient", "radial-gradient", "conic-gradient", "cubic-bezier", "steps",
];
/// Why a literal `style` value is refused, if it is: anything that fetches a resource (`url()`, `image-set()`, `@import`), runs script,
/// or lets a node leave its place in the page (`position: fixed | absolute | sticky`, which is how a fake overlay is made).
pub fn style_problem(style: &str) -> Option<String> {
    let mut text = String::new();
    let mut rest = style;
    while let Some(i) = rest.find("/*") {
        text.push_str(&rest[..i]);
        match rest[i + 2..].find("*/") {
            Some(j) => rest = &rest[i + 2 + j + 2..],
            None => return Some("an unterminated comment".into()),
        }
    }
    text.push_str(rest);
    let low = text.to_ascii_lowercase();
    for bad in ["\\", "<", ">", "@", "javascript:", "expression", "behavior", "-moz-binding"] {
        if low.contains(bad) {
            return Some(if bad == "\\" { "a backslash is not allowed in a style (it can hide a function name)".to_string() } else { format!("'{bad}' is not allowed in a style") });
        }
    }
    // every function in the value is on the list
    let b = low.as_bytes();
    for (i, &c) in b.iter().enumerate() {
        if c == b'(' {
            let start = b[..i].iter().rposition(|x| !(x.is_ascii_alphanumeric() || *x == b'-')).map_or(0, |k| k + 1);
            let f = &low[start..i];
            if !STYLE_FNS.contains(&f) {
                return Some(format!("the function '{f}()' is not allowed in a style (it can load a resource)"));
            }
        }
    }
    // var() must carry a fallback: a name the page does not define makes the whole declaration do nothing, silently (a model guessing
    // --color-danger got a button with white text and no background). With a fallback the style still works.
    let mut from = 0;
    while let Some(k) = low[from..].find("var(") {
        let open = from + k + 3;
        let (mut depth, mut comma) = (0i32, false);
        for ch in low[open..].chars() {
            match ch {
                '(' => depth += 1,
                ')' => {
                    depth -= 1;
                    if depth == 0 {
                        break;
                    }
                }
                ',' if depth == 1 => comma = true,
                _ => {}
            }
        }
        if !comma {
            return Some("var() needs a fallback, for example var(--color-danger, #dc2626): a variable the page does not define makes the declaration do nothing".into());
        }
        from = open + 1;
    }
    for decl in low.split(';').map(str::trim).filter(|d| !d.is_empty()) {
        let Some((prop, value)) = decl.split_once(':') else { return Some(format!("'{decl}' is not a declaration (property: value)")) };
        let prop = prop.trim();
        if prop.is_empty() || !prop.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') {
            return Some(format!("'{prop}' is not a CSS property name"));
        }
        // Viewport-height units size a node by the window that shows it. Inside a preview, a card or an iframe that window grows with the
        // content, so `height: 100vh` never settles and the page stretches without end. Use %, rem, px or auto instead.
        if let Some(unit) = viewport_height_unit(value) {
            return Some(format!("the unit '{unit}' sizes a node by the window, which makes a preview grow without end: use %, rem, px or auto (a viewport width such as vw is fine)"));
        }
        if prop == "position" && !["static", "relative"].contains(&value.trim().trim_end_matches("!important").trim()) {
            return Some("position can only be static or relative: fixed, absolute and sticky let a node cover the page".into());
        }
    }
    None
}

/// The first viewport-height unit (`vh`, `dvh`, `svh`, `lvh`, `vmin`, `vmax`) written after a number in a declaration value, if any.
fn viewport_height_unit(value: &str) -> Option<&'static str> {
    let b = value.as_bytes();
    for unit in ["dvh", "svh", "lvh", "vmin", "vmax", "vh"] {
        let mut from = 0;
        while let Some(k) = value[from..].find(unit) {
            let at = from + k;
            let after = at + unit.len();
            let number_before = at > 0 && (b[at - 1].is_ascii_digit() || b[at - 1] == b'.');
            let word_after = after < b.len() && (b[after].is_ascii_alphanumeric() || b[after] == b'-');
            if number_before && !word_after {
                return Some(unit);
            }
            from = after;
        }
    }
    None
}
