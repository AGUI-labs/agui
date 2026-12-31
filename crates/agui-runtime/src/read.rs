//! Reads the JSON of a compiled artifact for the runtime, once and without copies: text is borrowed from the source where it
//! can be (no escapes in it), and a small object is a short sorted list instead of a map with room for eleven entries.
//! A page has thousands of small objects ({"bind": "state.x"}), so this is most of what opening it costs.
use serde::de::{Deserialize, Deserializer, IgnoredAny, MapAccess, SeqAccess, Visitor};
use serde_json::{Number, Value};
use std::borrow::Cow;
use std::collections::BTreeMap;
use std::fmt;

/// Text of the artifact.
#[derive(Debug, Default)]
pub struct Text<'a>(pub Cow<'a, str>);

impl<'de: 'a, 'a> Deserialize<'de> for Text<'a> {
    fn deserialize<D: Deserializer<'de>>(d: D) -> Result<Self, D::Error> {
        struct V;
        impl<'de> Visitor<'de> for V {
            type Value = Text<'de>;
            fn expecting(&self, f: &mut fmt::Formatter) -> fmt::Result {
                f.write_str("a string")
            }
            fn visit_borrowed_str<E>(self, s: &'de str) -> Result<Text<'de>, E> {
                Ok(Text(Cow::Borrowed(s)))
            }
            fn visit_str<E>(self, s: &str) -> Result<Text<'de>, E> {
                Ok(Text(Cow::Owned(s.to_string())))
            }
        }
        d.deserialize_str(V)
    }
}

/// The entries of an object in the order of their names, each name once (the last one wins), as in a sorted map.
#[derive(Debug, Default)]
pub struct Fields<'a>(pub Vec<(Text<'a>, Json<'a>)>);

impl<'a> Fields<'a> {
    fn read<'de: 'a, A: MapAccess<'de>>(mut a: A) -> Result<Self, A::Error> {
        let mut v: Vec<(Text<'a>, Json<'a>)> = Vec::new();
        while let Some(k) = a.next_key::<Text>()? {
            let x = a.next_value()?;
            // the compiler writes the names in order: this is the usual case
            if v.last().is_none_or(|(l, _)| l.0 < k.0) {
                if v.is_empty() {
                    v.reserve_exact(1);
                }
                v.push((k, x));
            } else {
                match v.binary_search_by(|(n, _)| n.0.cmp(&k.0)) {
                    Ok(i) => v[i].1 = x,
                    Err(i) => v.insert(i, (k, x)),
                }
            }
        }
        Ok(Fields(v))
    }
    pub fn iter(&self) -> impl Iterator<Item = (&str, &Json<'a>)> {
        self.0.iter().map(|(k, v)| (&*k.0, v))
    }
    pub fn get(&self, name: &str) -> Option<&Json<'a>> {
        self.iter().find(|(k, _)| *k == name).map(|(_, v)| v)
    }
}

impl<'de: 'a, 'a> Deserialize<'de> for Fields<'a> {
    fn deserialize<D: Deserializer<'de>>(d: D) -> Result<Self, D::Error> {
        struct V;
        impl<'de> Visitor<'de> for V {
            type Value = Fields<'de>;
            fn expecting(&self, f: &mut fmt::Formatter) -> fmt::Result {
                f.write_str("a map")
            }
            fn visit_map<A: MapAccess<'de>>(self, a: A) -> Result<Fields<'de>, A::Error> {
                Fields::read(a)
            }
        }
        d.deserialize_map(V)
    }
}

/// A JSON value of the artifact.
#[derive(Debug, Default)]
pub enum Json<'a> {
    #[default]
    Null,
    Bool(bool),
    Num(Number),
    Str(Text<'a>),
    List(Vec<Json<'a>>),
    Obj(Fields<'a>),
}

impl<'a> Json<'a> {
    pub fn get(&self, name: &str) -> Option<&Json<'a>> {
        match self {
            Json::Obj(f) => f.get(name),
            _ => None,
        }
    }
    pub fn as_str(&self) -> Option<&str> {
        match self {
            Json::Str(s) => Some(&s.0),
            _ => None,
        }
    }
    pub fn as_f64(&self) -> Option<f64> {
        match self {
            Json::Num(n) => n.as_f64(),
            _ => None,
        }
    }
    pub fn as_list(&self) -> Option<&[Json<'a>]> {
        match self {
            Json::List(l) => Some(l),
            _ => None,
        }
    }
    pub fn as_obj(&self) -> Option<&Fields<'a>> {
        match self {
            Json::Obj(f) => Some(f),
            _ => None,
        }
    }
    pub fn to_value(&self) -> Value {
        match self {
            Json::Null => Value::Null,
            Json::Bool(b) => Value::Bool(*b),
            Json::Num(n) => Value::Number(n.clone()),
            Json::Str(s) => Value::String(s.0.to_string()),
            Json::List(l) => Value::Array(l.iter().map(Json::to_value).collect()),
            Json::Obj(f) => Value::Object(f.iter().map(|(k, v)| (k.to_string(), v.to_value())).collect()),
        }
    }
    /// The same value, borrowed from one that was read into a map.
    pub fn of(v: &'a Value) -> Json<'a> {
        match v {
            Value::Null => Json::Null,
            Value::Bool(b) => Json::Bool(*b),
            Value::Number(n) => Json::Num(n.clone()),
            Value::String(s) => Json::Str(Text(Cow::Borrowed(s))),
            Value::Array(l) => Json::List(l.iter().map(Json::of).collect()),
            Value::Object(m) => Json::Obj(Fields(m.iter().map(|(k, v)| (Text(Cow::Borrowed(k)), Json::of(v))).collect())),
        }
    }
}

impl<'de: 'a, 'a> Deserialize<'de> for Json<'a> {
    fn deserialize<D: Deserializer<'de>>(d: D) -> Result<Self, D::Error> {
        struct V;
        impl<'de> Visitor<'de> for V {
            type Value = Json<'de>;
            fn expecting(&self, f: &mut fmt::Formatter) -> fmt::Result {
                f.write_str("any valid JSON value")
            }
            fn visit_unit<E>(self) -> Result<Json<'de>, E> {
                Ok(Json::Null)
            }
            fn visit_bool<E>(self, b: bool) -> Result<Json<'de>, E> {
                Ok(Json::Bool(b))
            }
            fn visit_i64<E>(self, n: i64) -> Result<Json<'de>, E> {
                Ok(Json::Num(n.into()))
            }
            fn visit_u64<E>(self, n: u64) -> Result<Json<'de>, E> {
                Ok(Json::Num(n.into()))
            }
            fn visit_f64<E>(self, n: f64) -> Result<Json<'de>, E> {
                Ok(Number::from_f64(n).map_or(Json::Null, Json::Num))
            }
            fn visit_borrowed_str<E>(self, s: &'de str) -> Result<Json<'de>, E> {
                Ok(Json::Str(Text(Cow::Borrowed(s))))
            }
            fn visit_str<E>(self, s: &str) -> Result<Json<'de>, E> {
                Ok(Json::Str(Text(Cow::Owned(s.to_string()))))
            }
            fn visit_seq<A: SeqAccess<'de>>(self, mut a: A) -> Result<Json<'de>, A::Error> {
                let mut v = vec![];
                while let Some(x) = a.next_element()? {
                    v.push(x);
                }
                Ok(Json::List(v))
            }
            fn visit_map<A: MapAccess<'de>>(self, a: A) -> Result<Json<'de>, A::Error> {
                Fields::read(a).map(Json::Obj)
            }
        }
        d.deserialize_any(V)
    }
}

/// `agui_types::ArtNode` with what the runtime uses.
#[derive(serde::Deserialize)]
pub struct Node<'a> {
    #[serde(borrow)]
    pub kind: Text<'a>,
    #[serde(borrow, default)]
    pub name: Option<Text<'a>>,
    pub parent: Option<usize>,
    #[serde(borrow, default)]
    pub props: Fields<'a>,
    #[serde(borrow, default)]
    pub on: Fields<'a>,
    #[serde(borrow, default)]
    pub text: Option<Json<'a>>,
    #[serde(borrow, default)]
    pub visible: Option<Json<'a>>,
}

/// `agui_types::Artifact` with what the runtime uses.
#[derive(serde::Deserialize)]
pub struct Art<'a> {
    #[serde(rename = "artifactVersion")]
    _version: IgnoredAny,
    #[serde(rename = "pins")]
    _pins: IgnoredAny,
    #[serde(rename = "contentHash")]
    _hash: IgnoredAny,
    #[serde(default)]
    pub state: BTreeMap<String, Value>,
    #[serde(default)]
    pub resources: BTreeMap<String, Value>,
    #[serde(default)]
    pub mutations: BTreeMap<String, Value>,
    #[serde(borrow)]
    pub nodes: Vec<Node<'a>>,
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The reader gives the same values as serde_json's own, for every kind of value, also with escapes, repeated and unsorted names.
    #[test]
    fn reads_what_serde_json_reads() {
        for src in [
            "null", "true", "-3", "18446744073709551615", "1.5e3", "0.1", "\"\"", r#""a\"b\nक 😀""#, r#""\u0041\ud83d\ude00""#, "[]", "{}", r#"[1,[2,{"b":1,"a":[null,false]}]]"#,
            r#"{"b":1,"a":2,"c":3,"a":4,"\u0062":5}"#,
        ] {
            let v: Value = serde_json::from_str(src).unwrap();
            let j: Json = serde_json::from_str(src).unwrap();
            assert_eq!(j.to_value(), v, "{src}");
            assert_eq!(Json::of(&v).to_value(), v, "{src}");
        }
        for bad in ["", "{", "[1,]", "{\"a\"}", "tru", "\"a", "1 2"] {
            assert!(serde_json::from_str::<Json>(bad).is_err(), "{bad}");
        }
    }
}
