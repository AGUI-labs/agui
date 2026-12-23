//! Lists site/kit/chunks (solidUI's components, one chunk each, loaded when a page uses them) for web.rs, which serves and copies them
//! with the other assets. The names have hashes and change with every kit build, so the list is made here, not written by hand.
use std::{env, fs, path::Path};

fn main() {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../site/kit/chunks");
    println!("cargo:rerun-if-changed={}", dir.display());
    let mut names: Vec<String> = fs::read_dir(&dir).map(|d| d.filter_map(|e| e.ok()).map(|e| e.file_name().to_string_lossy().into_owned()).filter(|n| n.ends_with(".js")).collect()).unwrap_or_default();
    names.sort();
    let mut out = String::from("pub const KIT_CHUNKS: &[(&str, &str, &[u8])] = &[\n");
    for n in &names {
        let p = dir.join(n).canonicalize().expect("a chunk of the kit");
        out.push_str(&format!("    (\"agui/kit/chunks/{n}\", \"text/javascript\", include_bytes!({:?})),\n", p.display().to_string()));
    }
    out.push_str("];\n");
    fs::write(Path::new(&env::var("OUT_DIR").unwrap()).join("kit_chunks.rs"), out).unwrap();
}
