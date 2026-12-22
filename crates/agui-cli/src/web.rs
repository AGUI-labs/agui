//! The browser side of a project made by `agui init`: the AGUI web host and runtime (copied into this program from packages/web, so
//! `cargo install` is enough), the page that shows the artifact, the local server of `agui dev` (the page updates on every save) and
//! the static site `agui build` writes.

use std::io::{Read, Write};
use std::net::{IpAddr, Ipv4Addr, SocketAddr, TcpListener, TcpStream};
use std::sync::{Arc, Mutex};
use std::time::Duration;

/// The files a page needs to run an artifact: path in the site, content type, bytes. packages/web/build.sh rebuilds the wasm.
pub const ASSETS: &[(&str, &str, &[u8])] = &[
    ("agui/index.mjs", "text/javascript", include_bytes!("../../../packages/web/index.mjs")),
    ("agui/src/host.js", "text/javascript", include_bytes!("../../../packages/web/src/host.js")),
    ("agui/src/impl-minimal.js", "text/javascript", include_bytes!("../../../packages/web/src/impl-minimal.js")),
    ("agui/src/impl-solidui.js", "text/javascript", include_bytes!("../../../packages/web/src/impl-solidui.js")),
    ("agui/src/mapping.js", "text/javascript", include_bytes!("../../../packages/web/src/mapping.js")),
    ("agui/src/attrs.js", "text/javascript", include_bytes!("../../../packages/web/src/attrs.js")),
    ("agui/pkg-esm/agui_runtime.js", "text/javascript", include_bytes!("../../../packages/web/pkg-esm/agui_runtime.js")),
    ("agui/pkg-esm/agui_runtime_bg.wasm", "application/wasm", include_bytes!("../../../packages/web/pkg-esm/agui_runtime_bg.wasm")),
    // the look of the Native kit (registry minimal-ui), the components `agui init` starts with
    ("agui/logo.png", "image/png", include_bytes!("../../../docs/assets/agui-logo.png")),
    ("agui/native.css", "text/css", include_bytes!("../../../site/src/native.css")),
];

/// The page: mounts `artifact` (a file next to it) with the plain-DOM components of its registry. `dev` adds the part that asks the
/// dev server for news after every save and shows compiler errors over the page.
pub fn page(artifact: &str, dev: bool) -> String {
    let dev_part = if dev { DEV_SCRIPT } else { "" };
    format!(
        r#"<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AGUI app</title>
<link rel="stylesheet" href="./agui/native.css">
<link rel="icon" href="./agui/logo.png">
<style>
:root[data-theme=dark]{{--n-bg:#0e0a0c;--n-fill:#1b1519;--n-line:#2e262b}}
html,body{{background:#0e0a0c}}body{{padding:0}}
#app{{max-width:520px;min-height:calc(100vh - 80px);margin:40px auto;padding:0 20px;display:flex;flex-direction:column;justify-content:center}}
#app>[data-dir=column]{{align-items:center;text-align:center}}
#app .figure img[src$="agui/logo.png"]{{width:96px;margin:0 auto 8px;border:0;border-radius:0}}
#app .figure figcaption:empty{{display:none}}
#agui-note{{max-width:520px;margin:40px auto;padding:0 20px;color:var(--n-mut)}}
</style>
</head>
<body>
<div id="app"></div>
<script type="module">
import {{ mount, minimalUi, solidUi }} from "./agui/index.mjs";
const root = document.getElementById("app");
let app;
// shows the artifact; the components follow the registry it was built for
async function show() {{
  const r = await fetch("./{artifact}", {{ cache: "no-store" }});
  if (!r.ok) return false;
  const artifact = await r.json();
  const reg = Object.keys(artifact.pins?.registry ?? {{}})[0];
  const kit = reg === "minimal-ui" ? minimalUi : reg === "solidui" ? solidUi : null;
  app?.dispose(); app = undefined; root.replaceChildren();
  if (!kit) {{ root.textContent = `This page has components for the registries minimal-ui and solidui; the document uses "${{reg}}". Mount the artifact in your own app with that registry's components (see packages/web in the AGUI repository).`; return true; }}
  app = await mount(root, artifact, kit);
  return true;
}}
await show();
{dev_part}
</script>
</body>
</html>
"#
    )
}

const DEV_SCRIPT: &str = r#"// agui dev: ask the server for news; on a new good build show it again, on errors show them over the page
const box = document.createElement("pre");
box.id = "agui-errors";
box.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;max-height:60vh;overflow:auto;margin:0;padding:14px 16px;border-radius:10px;background:#2b0b0b;color:#ffd7d7;font:12.5px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:0 8px 30px rgba(0,0,0,.35);z-index:99999";
box.hidden = true;
document.body.append(box);
let seen = -1, down = false;
async function poll() {
  try {
    const s = await (await fetch("/__agui/status", { cache: "no-store" })).json();
    if (down) { down = false; box.hidden = true; }
    if (s.version !== seen) {
      const first = seen === -1; seen = s.version;
      if (s.ok) { box.hidden = true; if (!first) { await show(); console.info("[agui] updated"); } }
      else { box.textContent = "agui: the document has errors, so the page shows the last good version.\n\n" + s.report; box.hidden = false; }
    }
  } catch {
    if (!down) { down = true; box.textContent = "agui: the dev server stopped. Run agui dev again, then reload this page."; box.hidden = false; }
  }
  setTimeout(poll, 400);
}
poll();
"#;

/// What the dev server knows about the latest build. `version` goes up after every build, good or bad.
#[derive(Default)]
pub struct Status {
    pub version: u64,
    pub ok: bool,
    /// the compiler's messages as the terminal shows them
    pub report: String,
    /// the last artifact that compiled, as JSON text
    pub artifact: Option<String>,
}

/// Opens the port. The default port moves on to the next free one; a port the user chose must be free.
pub fn listen(host: IpAddr, port: Option<u16>) -> Result<(TcpListener, u16), String> {
    const DEFAULT: u16 = 4400;
    match port {
        Some(p) => TcpListener::bind(SocketAddr::new(host, p))
            .map(|l| (l, p))
            .map_err(|e| format!("cannot open port {p} on {host}: {e}. Stop the program that uses it, or pick another with --port <number>")),
        None => {
            for p in DEFAULT..DEFAULT + 20 {
                if let Ok(l) = TcpListener::bind(SocketAddr::new(host, p)) {
                    if p != DEFAULT {
                        eprintln!("port {DEFAULT} is in use, using {p}");
                    }
                    return Ok((l, p));
                }
            }
            Err(format!("ports {DEFAULT} to {} are all in use: pick one with --port <number>", DEFAULT + 19))
        }
    }
}

/// This computer's address on the local network, for the `Network:` line. Connecting a UDP socket sends nothing.
pub fn lan_ip() -> Option<IpAddr> {
    let s = std::net::UdpSocket::bind("0.0.0.0:0").ok()?;
    s.connect("192.0.2.1:9").ok()?;
    s.local_addr().ok().map(|a| a.ip()).filter(|ip| !ip.is_loopback())
}

/// Answers requests until the program stops: one thread per connection.
pub fn serve(listener: TcpListener, state: Arc<Mutex<Status>>, artifact_name: String) {
    let page = page(&artifact_name, true);
    std::thread::spawn(move || {
        for stream in listener.incoming().flatten() {
            let (state, page, name) = (state.clone(), page.clone(), artifact_name.clone());
            std::thread::spawn(move || {
                let _ = answer(stream, &state, &page, &name);
            });
        }
    });
}

fn answer(mut s: TcpStream, state: &Mutex<Status>, page: &str, artifact_name: &str) -> std::io::Result<()> {
    s.set_read_timeout(Some(Duration::from_secs(5)))?;
    let mut buf = Vec::new();
    let mut chunk = [0u8; 2048];
    while !buf.windows(4).any(|w| w == b"\r\n\r\n") && buf.len() < 16 * 1024 {
        let n = s.read(&mut chunk)?;
        if n == 0 {
            break;
        }
        buf.extend_from_slice(&chunk[..n]);
    }
    let head = String::from_utf8_lossy(&buf);
    let mut parts = head.lines().next().unwrap_or("").split_whitespace();
    let (method, target) = (parts.next().unwrap_or(""), parts.next().unwrap_or("/"));
    let path = target.split(['?', '#']).next().unwrap_or("/");
    let send = |s: &mut TcpStream, code: &str, ctype: &str, body: &[u8]| -> std::io::Result<()> {
        write!(s, "HTTP/1.1 {code}\r\nContent-Type: {ctype}\r\nContent-Length: {}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n", body.len())?;
        if method != "HEAD" {
            s.write_all(body)?;
        }
        s.flush()
    };
    if method != "GET" && method != "HEAD" {
        return send(&mut s, "405 Method Not Allowed", "text/plain; charset=utf-8", b"only GET and HEAD");
    }
    if path == "/" || path == "/index.html" {
        return send(&mut s, "200 OK", "text/html; charset=utf-8", page.as_bytes());
    }
    if path == "/__agui/status" {
        let st = state.lock().unwrap();
        let body = serde_json::json!({ "version": st.version, "ok": st.ok, "report": st.report }).to_string();
        return send(&mut s, "200 OK", "application/json", body.as_bytes());
    }
    if path.strip_prefix('/') == Some(artifact_name) {
        let art = state.lock().unwrap().artifact.clone();
        return match art {
            Some(a) => send(&mut s, "200 OK", "application/json", a.as_bytes()),
            None => send(&mut s, "404 Not Found", "text/plain; charset=utf-8", b"no good build yet: fix the errors shown in the terminal"),
        };
    }
    if let Some((_, ctype, bytes)) = ASSETS.iter().find(|(p, _, _)| path.strip_prefix('/') == Some(*p)) {
        return send(&mut s, "200 OK", ctype, bytes);
    }
    send(&mut s, "404 Not Found", "text/plain; charset=utf-8", b"not found")
}

/// `agui build` in a project: the page, the artifact and the runtime in one folder that any static server can host.
pub fn write_site(dir: &std::path::Path, artifact_name: &str, artifact: &str) -> Result<usize, String> {
    let w = |rel: &str, bytes: &[u8]| -> Result<usize, String> {
        let p = dir.join(rel);
        if let Some(parent) = p.parent() {
            std::fs::create_dir_all(parent).map_err(|e| format!("cannot create {}: {e}", parent.display()))?;
        }
        std::fs::write(&p, bytes).map_err(|e| format!("cannot write {}: {e}", p.display()))?;
        Ok(bytes.len())
    };
    let mut total = w("index.html", page(artifact_name, false).as_bytes())?;
    total += w(artifact_name, artifact.as_bytes())?;
    for (rel, _, bytes) in ASSETS {
        total += w(rel, bytes)?;
    }
    Ok(total)
}

/// The address to print for a bind address: `localhost` for the loopback one.
pub fn shown_host(host: IpAddr) -> String {
    if host == IpAddr::V4(Ipv4Addr::LOCALHOST) { "localhost".into() } else { host.to_string() }
}
