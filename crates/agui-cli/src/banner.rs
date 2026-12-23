//! The AGUI banner: the name in big block letters, in the purple of the logo (light at the top, deep at the bottom).
//! It goes to stderr, only when stderr is a terminal and NO_COLOR is not set to anything; otherwise plain letters or nothing.

use std::io::IsTerminal;

const ART: [&str; 6] = [
    " █████╗  ██████╗ ██╗   ██╗██╗",
    "██╔══██╗██╔════╝ ██║   ██║██║",
    "███████║██║  ███╗██║   ██║██║",
    "██╔══██║██║   ██║██║   ██║██║",
    "██║  ██║╚██████╔╝╚██████╔╝██║",
    "╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═╝",
];

/// The logo's purple, from its light top (#e4d8ff) to its deep bottom (#6b4ce6).
const TOP: (u8, u8, u8) = (0xe4, 0xd8, 0xff);
const BOTTOM: (u8, u8, u8) = (0x6b, 0x4c, 0xe6);

/// Colour is used when stderr is a terminal and NO_COLOR is not set (https://no-color.org).
pub fn color() -> bool {
    std::io::stderr().is_terminal() && std::env::var_os("NO_COLOR").is_none_or(|v| v.is_empty())
}

/// Text in the brand purple (bold), or plain without colour.
pub fn purple(s: &str) -> String {
    if color() {
        format!("\x1b[1;38;2;{};{};{}m{s}\x1b[0m", 0xb3, 0xa6, 0xff)
    } else {
        s.to_string()
    }
}

/// Dim text (for hints), or plain without colour.
pub fn dim(s: &str) -> String {
    if color() {
        format!("\x1b[2m{s}\x1b[0m")
    } else {
        s.to_string()
    }
}

/// The banner and one line under it: the version and what AGUI is.
pub fn text() -> String {
    let c = color();
    let n = ART.len() - 1;
    let mut out = String::from("\n");
    for (i, line) in ART.iter().enumerate() {
        if c {
            let mix = |a: u8, b: u8| (a as f32 + (b as f32 - a as f32) * i as f32 / n as f32).round() as u8;
            let (r, g, b) = (mix(TOP.0, BOTTOM.0), mix(TOP.1, BOTTOM.1), mix(TOP.2, BOTTOM.2));
            out.push_str(&format!("  \x1b[38;2;{r};{g};{b}m{line}\x1b[0m\n"));
        } else {
            out.push_str(&format!("  {line}\n"));
        }
    }
    out.push_str(&format!("\n  {}  {}\n\n", purple(&format!("v{} pre-alpha", env!("CARGO_PKG_VERSION"))), dim("AI writes the screen. AGUI checks it. Your app shows it.")));
    out
}

/// Prints the banner to stderr, so it never mixes with output a script reads from stdout.
pub fn print() {
    eprint!("{}", text());
}
