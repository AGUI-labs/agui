use agui_runtime::Runtime;
use std::time::Instant;
fn main() {
    let path = std::env::args().nth(1).expect("artifact path");
    let src = std::fs::read_to_string(&path).unwrap();
    println!("artifact {} KB", src.len() / 1024);
    let t = Instant::now();
    let art: agui_types::Artifact = serde_json::from_str(&src).unwrap();
    println!("serde parse      {:>7.2} ms", t.elapsed().as_secs_f64() * 1e3);
    let t = Instant::now();
    let mut rt = Runtime::new(art).unwrap();
    println!("Runtime::new     {:>7.2} ms", t.elapsed().as_secs_f64() * 1e3);
    let t = Instant::now();
    rt.mount_all();
    let ops = rt.take_ops();
    println!("mount_all        {:>7.2} ms  ({} op words)", t.elapsed().as_secs_f64() * 1e3, ops.len());
}
