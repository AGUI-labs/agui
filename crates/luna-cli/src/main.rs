use luna_compiler::compile;
use luna_registry::InMemory;
use luna_types::Diagnostic;
mod source;
use std::process::ExitCode;

const USAGE: &str = "luna - compile and validate JSON UI specs

USAGE:
  luna check <doc.json> [--registry <manifest.json | https://link>] [--offline] [--json]
  luna build <doc.json> [--registry <manifest.json | https://link>] [--offline] [--strip] [--pretty] -o <artifact.json>

--registry   a file path or a direct link to a manifest. Add #sha256=<hex> to a link to pin it.
             Without --registry, the document's meta.registry is used.
--offline    use the cached copy of a linked registry, never the network.

check   validate only; prints diagnostics (human readable, or JSON with --json)
build   validate and write the compiled artifact (compact JSON; --pretty for reading; --strip drops the source map and
        generated keys: use it for what ships to a runtime)
Exit code is 1 when there are errors.";

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match run(&args) {
        Ok(code) => code,
        Err(msg) => {
            eprintln!("luna: {msg}\n\n{USAGE}");
            ExitCode::from(2)
        }
    }
}

fn flag(args: &[String], name: &str) -> Option<String> {
    args.iter().position(|a| a == name).and_then(|i| args.get(i + 1).cloned())
}

fn run(args: &[String]) -> Result<ExitCode, String> {
    let cmd = args.first().map(|s| s.as_str()).ok_or("missing command")?;
    if cmd != "check" && cmd != "build" {
        return Err(format!("unknown command '{cmd}'"));
    }
    let doc_path = args.get(1).filter(|a| !a.starts_with('-')).ok_or("missing document path")?;
    let src = std::fs::read_to_string(doc_path).map_err(|e| format!("cannot read {doc_path}: {e}"))?;
    let reg_src = match flag(args, "--registry") {
        Some(r) => r,
        None => serde_json::from_str::<serde_json::Value>(&src)
            .ok()
            .and_then(|d| d.pointer("/meta/registry").and_then(|r| r.as_str()).map(String::from))
            .ok_or("no registry: pass --registry <path or link>, or set meta.registry in the document")?,
    };
    let loaded = source::load(&reg_src, args.iter().any(|a| a == "--offline"))?;
    if source::is_url(&reg_src) && !loaded.pinned {
        eprintln!("note: registry link is not pinned; add #sha256={} to pin it", loaded.manifest.hash);
    }
    if loaded.from_cache {
        eprintln!("note: using cached copy of {}", loaded.origin);
    }
    let result = compile(&src, &InMemory(loaded.manifest));

    let json_out = args.iter().any(|a| a == "--json");
    if json_out {
        println!("{}", serde_json::to_string_pretty(&result.diagnostics).unwrap());
    } else {
        for d in &result.diagnostics {
            print_human(d);
        }
    }
    let errors = result.diagnostics.iter().filter(|d| d.is_error()).count();
    if errors > 0 {
        if !json_out {
            eprintln!("\n{errors} error(s). Nothing written.");
        }
        return Ok(ExitCode::from(1));
    }
    if cmd == "build" {
        let out = flag(args, "-o").ok_or("missing -o <artifact.json>")?;
        let mut artifact = result.artifact.expect("artifact exists when there are no errors");
        if args.iter().any(|a| a == "--strip") {
            // runtime artifact: no source map, no generated keys. content_hash still identifies the full artifact.
            for n in &mut artifact.nodes {
                n.source.clear();
                if n.key.starts_with('@') {
                    n.key.clear();
                }
            }
        }
        let text = if args.iter().any(|a| a == "--pretty") { serde_json::to_string_pretty(&artifact) } else { serde_json::to_string(&artifact) };
        std::fs::write(&out, text.unwrap()).map_err(|e| format!("cannot write {out}: {e}"))?;
        eprintln!("ok: {} nodes -> {out} ({})", artifact.nodes.len(), artifact.content_hash);
    } else if !json_out {
        eprintln!("ok: no errors ({} warning(s))", result.diagnostics.len());
    }
    Ok(ExitCode::SUCCESS)
}

fn print_human(d: &Diagnostic) {
    println!("{}[{}]: {}", if d.is_error() { "error" } else { "warning" }, d.code, d.message);
    println!("  --> {}", if d.pointer.is_empty() { "(document)" } else { &d.pointer });
    if let Some(h) = &d.hint {
        if let Some(s) = h.get("didYouMean") {
            println!("  = did you mean {s}?");
        }
        if let Some(a) = h.get("allowed").or_else(|| h.get("available")) {
            println!("  = allowed: {a}");
        }
    }
}
