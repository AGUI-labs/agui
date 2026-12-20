//! Registry manifest model (metadata only: no HTML/CSS/JS here) and the provider trait the compiler uses.
use serde::Deserialize;
use serde_json::Value;
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use std::path::Path;

pub mod lint;

#[derive(Debug, Clone, Deserialize)]
pub struct Manifest {
    pub id: String,
    pub version: String,
    #[serde(default)]
    pub compat: Value,
    pub components: BTreeMap<String, Component>,
    #[serde(default)]
    pub tokens: BTreeMap<String, String>,
    /// How a document can recolour this registry's components without knowing their markup: role (`accent` = the colour of the main action,
    /// `onAccent` = the text on it) to the CSS variables the components read, each with a value template (`{c}` is the colour, written in
    /// `color-mix(...)` if a shade is wanted). A `Box` with `accent`/`onAccent` sets them for everything inside it.
    #[serde(default)]
    pub hooks: BTreeMap<String, BTreeMap<String, String>>,
    /// Styling vocabulary. `classes` is the list of class names an `element`'s `class` may use (for example Tailwind utilities the host
    /// ships CSS for). When the manifest lists none, `class` is not checked.
    #[serde(default)]
    pub styles: Styles,
    /// Where the real components live, by target (`web/solid`...). The compiler ignores it; `agui registry check` checks its shape.
    #[serde(default)]
    pub implementations: Value,
    /// sha256 of the manifest bytes, filled in by `from_str` / `load`.
    #[serde(skip)]
    pub hash: String,
}

#[derive(Debug, Clone, Default, Deserialize)]
pub struct Styles {
    #[serde(default)]
    pub classes: Vec<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct Component {
    #[serde(default)]
    pub semantics: String,
    #[serde(default)]
    pub props: BTreeMap<String, PropSchema>,
    #[serde(default)]
    pub children: ChildRule,
    #[serde(default)]
    pub events: BTreeMap<String, Value>,
    /// A composite component: a node tree made of this registry's other components, expanded by the compiler where the document uses
    /// it. `{"bind":"props.x"}` reads the prop x, `{"kind":"slot"}` is where the instance's children go, `{"action":"emit","event":"e"}`
    /// runs the handlers the instance gave to event e. The runtime and the hosts never see it: the artifact holds only the expansion.
    #[serde(default)]
    pub template: Option<Value>,
    /// Set when the component is on its way out: the text says what to use instead. Old documents still compile; the compiler warns (UI2017)
    /// and the AI prompt leaves the component out, so new documents use the replacement.
    #[serde(default)]
    pub deprecated: Option<String>,
    /// Other words people use for this component ("box", "section", "navbar"). Several components may share a word: a word never picks
    /// one. When a document names a component the registry does not have, the compiler offers every component that lists that word.
    #[serde(default)]
    pub synonyms: Vec<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct PropSchema {
    #[serde(rename = "type", default)]
    pub ty: Option<String>,
    #[serde(rename = "enum", default)]
    pub choices: Option<Vec<Value>>,
    #[serde(default)]
    pub default: Option<Value>,
    #[serde(default)]
    pub required: bool,
    #[serde(default)]
    pub description: String,
    /// For `type: "array"`: the shape of every element (spec 1.2). Either a scalar type name ("string" | "number" | "boolean"),
    /// `{"type":"object","fields":{name:{type,required,enum}}}` (closed object) or `{"type":"object","values":"scalar"}` (open map of scalars).
    #[serde(default)]
    pub items: Option<Value>,
    /// The prop takes the name of a design token of this group (`"color"`: the manifest's `tokens` entries named `color.<name>`).
    /// Its `enum` is then exactly a set of those names, so a value that is not in the theme is an error, whatever the model wrote.
    #[serde(default)]
    pub tokens: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(untagged)]
pub enum Allow {
    Kind(String),
    Names(Vec<String>),
}

#[derive(Debug, Clone, Deserialize)]
pub struct ChildRule {
    #[serde(default = "Allow::any")]
    pub allow: Allow,
}

impl Allow {
    fn any() -> Allow {
        Allow::Kind("any".into())
    }
}

impl Default for ChildRule {
    fn default() -> Self {
        ChildRule { allow: Allow::any() }
    }
}

impl Manifest {
    pub fn from_str(src: &str) -> Result<Manifest, String> {
        let mut m: Manifest = serde_json::from_str(src).map_err(|e| format!("invalid registry manifest: {e}"))?;
        m.hash = format!("{:x}", Sha256::digest(src.as_bytes()));
        Ok(m)
    }
    pub fn load(path: &Path) -> Result<Manifest, String> {
        let src = std::fs::read_to_string(path).map_err(|e| format!("cannot read {}: {e}", path.display()))?;
        Manifest::from_str(&src)
    }
    pub fn pin(&self) -> String {
        format!("{}#sha256:{}", self.version, self.hash)
    }
}

/// The compiler never fetches anything itself; it asks a provider. Implementations: in-memory, filesystem, cached HTTP (later).
pub trait RegistryProvider {
    fn manifest(&self) -> &Manifest;
}

pub struct InMemory(pub Manifest);

impl RegistryProvider for InMemory {
    fn manifest(&self) -> &Manifest {
        &self.0
    }
}
