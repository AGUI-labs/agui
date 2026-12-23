//! Loads a registry manifest from a file path or a direct link.
//!
//! A registry is just a manifest JSON file at a URL (any static host). The compiler never fetches; this
//! module does, then hands the compiler an already-parsed manifest, so compiles stay deterministic.
//!
//! URL forms:
//!   https://host/path/manifest.json
//!   https://host/path/manifest.json#sha256=<hex>     pin: the fetched bytes must hash to this, or loading fails
//! Only https is allowed (http only for localhost). Responses are capped at 1 MiB with a 10 s timeout.
//! Fetched manifests are cached under ~/.cache/agui/registries/ and used when the network is down or --offline is set.
use agui_registry::Manifest;
use sha2::{Digest, Sha256};
use std::io::Read;
use std::path::{Path, PathBuf};
use std::time::Duration;

const MAX_BYTES: u64 = 1024 * 1024;

pub struct Loaded {
    pub manifest: Manifest,
    pub origin: String,
    pub pinned: bool,
    pub from_cache: bool,
    /// the manifest as JSON, as it was read (the screen editor shows the components and their props from it)
    pub json: serde_json::Value,
}

pub fn is_url(s: &str) -> bool {
    s.starts_with("http://") || s.starts_with("https://")
}

pub fn load(src: &str, offline: bool) -> Result<Loaded, String> {
    if !is_url(src) {
        let json = std::fs::read_to_string(src).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
        return Ok(Loaded { manifest: Manifest::load(Path::new(src))?, origin: src.to_string(), pinned: false, from_cache: false, json });
    }
    let (url, pin) = match src.split_once('#') {
        Some((u, frag)) => (u, frag.strip_prefix("sha256=").map(|h| h.to_lowercase())),
        None => (src, None),
    };
    check_url(url)?;
    let cache = cache_path(url);
    let (bytes, from_cache) = if offline {
        (read_cache(&cache).ok_or_else(|| format!("--offline: no cached copy of {url}"))?, true)
    } else {
        match fetch(url) {
            Ok(b) => (b, false),
            Err(e) => match read_cache(&cache) {
                Some(b) => {
                    eprintln!("warning: could not fetch {url} ({e}); using cached copy");
                    (b, true)
                }
                None => return Err(format!("could not fetch {url}: {e}")),
            },
        }
    };
    let hash = format!("{:x}", Sha256::digest(&bytes));
    if let Some(want) = &pin {
        if &hash != want {
            return Err(format!("integrity check failed for {url}: expected sha256 {want}, got {hash}. Refusing to use it."));
        }
    }
    let text = String::from_utf8(bytes).map_err(|_| "registry manifest is not valid UTF-8".to_string())?;
    let manifest = Manifest::from_str(&text)?;
    if !from_cache {
        write_cache(&cache, text.as_bytes());
    }
    Ok(Loaded { manifest, origin: url.to_string(), pinned: pin.is_some(), from_cache, json: serde_json::from_str(&text).unwrap_or_default() })
}

fn check_url(url: &str) -> Result<(), String> {
    if url.starts_with("https://") {
        return Ok(());
    }
    let local = ["http://localhost", "http://127.0.0.1", "http://[::1]"].iter().any(|p| url.starts_with(p));
    if local {
        Ok(())
    } else {
        Err(format!("only https:// links are allowed for registries (http:// only for localhost): {url}"))
    }
}

fn fetch(url: &str) -> Result<Vec<u8>, String> {
    let agent = ureq::AgentBuilder::new().timeout(Duration::from_secs(10)).redirects(3).build();
    let resp = agent.get(url).set("accept", "application/json").call().map_err(|e| e.to_string())?;
    let mut buf = Vec::new();
    resp.into_reader().take(MAX_BYTES + 1).read_to_end(&mut buf).map_err(|e| e.to_string())?;
    if buf.len() as u64 > MAX_BYTES {
        return Err("manifest is larger than 1 MiB".into());
    }
    Ok(buf)
}

fn cache_dir() -> Option<PathBuf> {
    let base = std::env::var_os("XDG_CACHE_HOME").map(PathBuf::from).or_else(|| std::env::var_os("HOME").map(|h| PathBuf::from(h).join(".cache")))?;
    Some(base.join("agui").join("registries"))
}
fn cache_path(url: &str) -> Option<PathBuf> {
    cache_dir().map(|d| d.join(format!("{:x}.json", Sha256::digest(url.as_bytes()))))
}
fn read_cache(p: &Option<PathBuf>) -> Option<Vec<u8>> {
    std::fs::read(p.as_ref()?).ok()
}
fn write_cache(p: &Option<PathBuf>, bytes: &[u8]) {
    if let Some(p) = p {
        if let Some(d) = p.parent() {
            let _ = std::fs::create_dir_all(d);
        }
        let _ = std::fs::write(p, bytes);
    }
}
