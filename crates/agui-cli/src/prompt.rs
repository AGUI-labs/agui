//! Questions in the terminal for `agui init`: a line of text, and a choice from a list (arrow keys, or the option's number).
//! Only used when both stdin and stderr are a terminal; everything else (CI, AI agents, pipes) uses flags and defaults.
use std::io::{IsTerminal, Read, Write};

/// True when a person can answer: stdin and stderr are both a terminal.
pub fn interactive() -> bool {
    std::io::stdin().is_terminal() && std::io::stderr().is_terminal()
}

fn bar() -> String {
    crate::banner::dim("│")
}

/// Asks for a line of text. An empty answer is `default`.
pub fn text(question: &str, default: &str) -> Result<String, String> {
    eprint!("  {} {question} {}\n  {}  ", crate::banner::purple("◆"), crate::banner::dim(&format!("({default})")), bar());
    let _ = std::io::stderr().flush();
    let mut line = String::new();
    let n = std::io::stdin().read_line(&mut line).map_err(|e| format!("cannot read the answer: {e}"))?;
    if n == 0 {
        return Err("stopped: no answer".into());
    }
    let answer = line.trim();
    Ok(if answer.is_empty() { default.to_string() } else { answer.to_string() })
}

/// Asks to pick one of `options` (label, hint); returns its index. Arrow keys (or j/k) move, Enter picks, a digit picks
/// that option, Ctrl-C stops. Without raw mode (Windows), the person types the number.
pub fn select(question: &str, options: &[(&str, &str)], default: usize) -> Result<usize, String> {
    eprintln!("  {} {question} {}", crate::banner::purple("◆"), crate::banner::dim("(↑/↓ and Enter)"));
    let width = options.iter().map(|(l, _)| l.chars().count()).max().unwrap_or(0);
    let draw = |cur: usize, first: bool| {
        let mut out = String::new();
        if !first {
            out.push_str(&format!("\x1b[{}A", options.len()));
        }
        for (i, (label, hint)) in options.iter().enumerate() {
            let line = if i == cur {
                format!("  {}  {} {}  {}", bar(), crate::banner::purple("●"), crate::banner::purple(&format!("{label:width$}")), hint)
            } else {
                format!("  {}  {} {:width$}  {}", bar(), crate::banner::dim("○"), label, crate::banner::dim(hint))
            };
            out.push_str(&format!("\r\x1b[2K{line}\r\n"));
        }
        eprint!("{out}");
        let _ = std::io::stderr().flush();
    };
    let Some(raw) = RawMode::on() else {
        for (i, (label, hint)) in options.iter().enumerate() {
            eprintln!("  {}  {}. {:width$}  {}", bar(), i + 1, label, crate::banner::dim(hint));
        }
        let n = text(&format!("Number (1-{})", options.len()), &(default + 1).to_string())?;
        return match n.parse::<usize>() {
            Ok(k) if (1..=options.len()).contains(&k) => Ok(k - 1),
            _ => Err(format!("'{n}' is not a number from 1 to {}", options.len())),
        };
    };
    let mut cur = default;
    draw(cur, true);
    let mut stdin = std::io::stdin();
    let mut b = [0u8; 8];
    loop {
        let n = stdin.read(&mut b).map_err(|e| format!("cannot read the answer: {e}"))?;
        if n == 0 {
            drop(raw);
            return Err("stopped: no answer".into());
        }
        match &b[..n] {
            [3] | [4] => {
                drop(raw);
                eprintln!();
                return Err("stopped (Ctrl-C): nothing was made".into());
            }
            [b'\r'] | [b'\n'] => break,
            [27, b'[', b'A'] | [b'k'] => cur = (cur + options.len() - 1) % options.len(),
            [27, b'[', b'B'] | [b'j'] | [b'\t'] => cur = (cur + 1) % options.len(),
            [d] if d.is_ascii_digit() && (1..=options.len()).contains(&((d - b'0') as usize)) => {
                cur = (d - b'0') as usize - 1;
                draw(cur, false);
                break;
            }
            _ => continue,
        }
        draw(cur, false);
    }
    drop(raw);
    Ok(cur)
}

/// The terminal in raw mode (every key at once, no echo) while this lives; set back when dropped. Unix only (`stty`).
struct RawMode(String);

impl RawMode {
    fn on() -> Option<RawMode> {
        if cfg!(windows) {
            return None;
        }
        let tty = || std::fs::File::open("/dev/tty").ok();
        let saved = std::process::Command::new("stty").arg("-g").stdin(tty()?).output().ok()?;
        if !saved.status.success() {
            return None;
        }
        let ok = std::process::Command::new("stty").args(["raw", "-echo"]).stdin(tty()?).status().ok()?.success();
        ok.then(|| RawMode(String::from_utf8_lossy(&saved.stdout).trim().to_string()))
    }
}

impl Drop for RawMode {
    fn drop(&mut self) {
        if let Ok(tty) = std::fs::File::open("/dev/tty") {
            let _ = std::process::Command::new("stty").arg(&self.0).stdin(tty).status();
        }
    }
}
