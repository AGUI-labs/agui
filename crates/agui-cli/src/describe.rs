//! A registry in short words for a model: one line per component, with every prop, its type and default, the events and what the
//! component is for. The sentences about single props are left out (agui_component gives those), which makes it less than half
//! as long as the full description. eval/prompt.ts (describeRegistryShort) writes the same text; tools/mcp/test.ts compares the two.
use serde_json::Value;

/// How to read the lines. Said once, above them.
pub const LEGEND: &str = "One line per component: Name(props) {children} on events - what it is for.\nProps: name! must be given; name alone is a string; name=x has the default x (leave the prop out to get it); name: a|b|c is one of these (1|2|3: a number); name: T[] is a list, written out in props; {a!, b} is an object with these fields.\n{any}: takes children; without it, none. on change(value): the event's payload, read with { \"bind\": \"event.value\" }.";

fn list(v: Option<&Value>) -> impl Iterator<Item = (&String, &Value)> {
    v.and_then(Value::as_object).into_iter().flatten()
}

fn plain(v: &Value) -> String {
    v.as_str().map_or_else(|| v.to_string(), String::from)
}

/// What must be given first, then by name (serde_json keeps an object's keys sorted).
fn props(v: Option<&Value>) -> String {
    let (must, may): (Vec<_>, Vec<_>) = list(v).partition(|(_, s)| s["required"] == true);
    must.into_iter().chain(may).map(|(n, s)| prop(n, s)).collect::<Vec<_>>().join(", ")
}

/// `label!`, `size: sm|md=sm`, `disabled=false`, `columns!: {key!, label!}[]`.
fn prop(name: &str, s: &Value) -> String {
    let default = s.get("default").filter(|d| *d != "").map(|d| format!("={}", plain(d))).unwrap_or_default();
    let ty = s["type"].as_str().unwrap_or("any");
    // a default of true or 16 says the type by itself
    let says_itself = s.get("enum").is_none() && (ty == "string" || (!default.is_empty() && (ty == "boolean" || ty == "number")));
    let ty = if says_itself { String::new() } else { format!(": {}", type_of(s)) };
    format!("{name}{}{ty}{default}", if s["required"] == true { "!" } else { "" })
}

fn type_of(s: &Value) -> String {
    if let Some(e) = s["enum"].as_array() {
        return e.iter().map(plain).collect::<Vec<_>>().join("|");
    }
    let ty = s["type"].as_str().unwrap_or("any");
    match &s["items"] {
        Value::String(t) if ty == "array" => format!("{t}[]"),
        Value::Object(o) if ty == "array" && o.contains_key("fields") => format!("{{{}}}[]", props(o.get("fields"))),
        Value::Object(_) if ty == "array" => "{<key>: value}[]".into(),
        _ => ty.into(),
    }
}

/// What a component is for, without the sentences the signs already say ("No children.", "Give items as a literal array ...").
fn purpose(s: &str) -> String {
    let said = |x: &&str| {
        let literal = x.strip_prefix("Give ").and_then(|r| r.split_once(" as a literal array")).is_some_and(|(names, _)| {
            let w: Vec<&str> = names.split(' ').collect();
            matches!(w[..], [_] | [_, "and", _])
        });
        !(literal || x.starts_with("No children.") || x.starts_with("No children and no events.") || x.starts_with("No events and no children"))
    };
    s.split_inclusive(". ").map(str::trim_end).filter(said).flat_map(str::split_whitespace).collect::<Vec<_>>().join(" ")
}

/// One line per component of the manifest (deprecated ones are left out).
pub fn short(manifest: &Value) -> String {
    let lines = list(manifest.get("components")).filter(|(_, c)| c.get("deprecated").is_none_or(Value::is_null)).map(|(name, c)| {
        let children = match c.pointer("/children/allow") {
            Some(Value::String(s)) if s == "none" => String::new(),
            Some(Value::Array(a)) => format!(" {{{}}}", a.iter().map(plain).collect::<Vec<_>>().join(", ")),
            Some(v) => format!(" {{{}}}", plain(v)),
            None => " {any}".into(),
        };
        let events: Vec<String> = list(c.get("events"))
            .map(|(e, d)| {
                let pay: Vec<String> = list(d.get("payload")).map(|(k, t)| if t == "string" { k.clone() } else { format!("{k}: {}", t.as_str().unwrap_or("object")) }).collect();
                if pay.is_empty() { e.clone() } else { format!("{e}({})", pay.join(", ")) }
            })
            .collect();
        let on = if events.is_empty() { String::new() } else { format!(" on {}", events.join(", ")) };
        format!("{name}({}){children}{on} - {}", props(c.get("props")), purpose(c["semantics"].as_str().unwrap_or("")))
    });
    lines.collect::<Vec<_>>().join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn a_component_is_one_line_with_its_props_events_and_purpose() {
        let m = json!({"components": {
            "Button": {"semantics": "Triggers an action. Use one per view.", "props": {"label": {"type": "string", "required": true}, "size": {"type": "string", "enum": ["sm", "md"], "default": "sm"}, "off": {"type": "boolean", "default": false}, "width": {"type": "number"}}, "events": {"press": {}, "hold": {"payload": {"ms": "number", "by": "string"}}}, "children": {"allow": "none"}},
            "Table": {"semantics": "Give columns and rows as a literal array written in props, never as state. No children. Compares records.", "props": {"columns": {"type": "array", "required": true, "items": {"type": "object", "fields": {"key": {"type": "string", "required": true}, "align": {"type": "string", "enum": ["left", "right"]}}}}, "rows": {"type": "array", "items": {"type": "object", "values": "scalar"}}, "tags": {"type": "array", "items": "string"}}, "children": {"allow": "any"}},
            "Old": {"deprecated": "use Button"}
        }});
        assert_eq!(short(&m), "Button(label!, off=false, size: sm|md=sm, width: number) on hold(by, ms: number), press - Triggers an action. Use one per view.\nTable(columns!: {key!, align: left|right}[], rows: {<key>: value}[], tags: string[]) {any} - Compares records.");
    }
}
