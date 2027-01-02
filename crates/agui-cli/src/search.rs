//! `/search.json`: what every page of a site says, for a search box on the site. Plain data, so a page reads it like any other API.
//! The bars and the footer that stand on every page are left out: a search for a word in them would find all pages.
use serde_json::{json, Value};

/// The entry of one page: its address, title and description, its headings, and its text. `said` is `render_words`'s HTML.
pub fn entry(route: &str, head: &crate::pages::Head, said: &str) -> Value {
    let (headings, text) = read(said);
    json!({ "url": route, "title": head.title, "description": head.description, "headings": headings, "text": text })
}

/// The headings, and all the words in one line.
fn read(html: &str) -> (Vec<String>, String) {
    let (mut all, mut heads, mut head): (String, Vec<String>, Option<String>) = (String::new(), vec![], None);
    // how deep in parts that are left out
    let (mut out, mut rest) = (0usize, html);
    while !rest.is_empty() {
        let Some(at) = rest.find('<') else {
            add(rest, out, &mut all, &mut head);
            break;
        };
        add(&rest[..at], out, &mut all, &mut head);
        // a '>' in a value is not the end of the tag
        let mut quoted = false;
        let Some(end) = rest[at..].find(|c| { quoted ^= c == '"'; c == '>' && !quoted }).map(|e| at + e) else { break };
        let (tag, closed) = match rest[at + 1..end].strip_prefix('/') { Some(t) => (t, true), None => (&rest[at + 1..end], false) };
        let name = tag.split(|c: char| c.is_whitespace() || c == '/').next().unwrap_or("").to_ascii_lowercase();
        match name.as_str() {
            "nav" | "footer" => out = if closed { out.saturating_sub(1) } else { out + 1 },
            "h1" | "h2" | "h3" | "h4" | "h5" | "h6" if out == 0 => {
                if !closed {
                    head = Some(String::new());
                } else if let Some(h) = head.take().map(|h| one_line(&h)).filter(|h| !h.is_empty()) {
                    heads.push(h);
                }
            }
            _ => {}
        }
        // words on both sides of a tag are two words, but not inside a line: "<b>A</b>GUI"
        if !matches!(name.as_str(), "b" | "i" | "em" | "strong" | "a" | "span" | "mark" | "small" | "code" | "u" | "s" | "sub" | "sup") {
            add(" ", out, &mut all, &mut head);
        }
        rest = &rest[end + 1..];
    }
    (heads, one_line(&all))
}

fn add(text: &str, out: usize, all: &mut String, head: &mut Option<String>) {
    if out == 0 {
        all.push_str(text);
        if let Some(h) = head {
            h.push_str(text);
        }
    }
}

fn one_line(s: &str) -> String {
    // "&amp;" last: "&amp;lt;" is the text "&lt;"
    let s = [("&lt;", "<"), ("&gt;", ">"), ("&quot;", "\""), ("&#39;", "'"), ("&amp;", "&")].iter().fold(s.to_string(), |s, (a, b)| s.replace(a, b));
    s.split_whitespace().collect::<Vec<_>>().join(" ")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_words_of_a_page_without_its_bars() {
        let (heads, text) = read("<div><nav><a href=\"/\">Home</a></nav><main><h1>Tea &amp; <b>c</b>ake</h1><p title=\"a>b\">One</p><p>two &amp;lt;</p></main><footer><nav>x</nav><h2>Site</h2> Privacy</footer>end</div>");
        assert_eq!(heads, ["Tea & cake"]);
        assert_eq!(text, "Tea & cake One two &lt; end");
        assert_eq!(read(""), (vec![], String::new()));
        assert_eq!(read("a < b").1, "a");
    }
}
