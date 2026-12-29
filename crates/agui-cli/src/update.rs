//! `agui update`: the newest agui in place of this one. When there is a release on GitHub its ready binary is downloaded and
//! checked (no Rust needed); when there is none, or none for this computer, the newest code is built with cargo.
use sha2::{Digest, Sha256};
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::{Command, ExitCode};
use std::time::Duration;

const REPO: &str = "https://github.com/Frame-Square/agui";
const NEWEST: &str = "https://api.github.com/repos/Frame-Square/agui/commits/main";
/// (the repository's name before: an agui built then has it in cargo's list)
const OLD_REPO: &str = "https://github.com/AGUI-labs/agui";
const NOW: &str = env!("CARGO_PKG_VERSION");
/// this agui is a file of a release (.github/workflows/release.yml sets it), not one built on this computer
const RELEASED: bool = option_env!("AGUI_RELEASE").is_some();

/// Where this agui came from.
#[derive(Clone, Copy, PartialEq)]
enum From {
    /// a file of a release
    Release,
    /// built by cargo from GitHub's code (the install script)
    Code,
    /// built on this computer in another way (a checkout): it can be newer than the release
    Here,
}

/// the name of this computer's file in a release (.github/workflows/release.yml), if there is one
fn asset() -> Option<&'static str> {
    match (std::env::consts::OS, std::env::consts::ARCH) {
        ("macos", "aarch64") => Some("agui-macos-arm64"),
        ("macos", "x86_64") => Some("agui-macos-x64"),
        ("linux", "x86_64") if cfg!(target_env = "gnu") => Some("agui-linux-x64"),
        ("windows", "x86_64") => Some("agui-windows-x64.exe"),
        _ => None,
    }
}

fn http(redirects: u32) -> ureq::Agent {
    ureq::AgentBuilder::new().redirects(redirects).timeout_connect(Duration::from_secs(20)).timeout_read(Duration::from_secs(60)).user_agent("agui").build()
}

/// "v0.12.3" -> [0, 12, 3]
fn parts(v: &str) -> Option<[u64; 3]> {
    let mut out = [0; 3];
    let mut it = v.trim().trim_start_matches('v').split('.');
    for p in &mut out {
        *p = it.next()?.parse().ok()?;
    }
    it.next().is_none().then_some(out)
}

/// The tag of the newest release: `<repo>/releases/latest` leads to it. None: there is no release.
fn latest(repo: &str) -> Result<Option<String>, String> {
    let mut url = format!("{repo}/releases/latest");
    // (a repository with a new name: its old address leads to the new one first)
    for _ in 0..4 {
        let r = match http(0).get(&url).call() {
            Ok(r) => r,
            Err(ureq::Error::Status(404, _)) => return Ok(None),
            Err(e) => return Err(format!("cannot reach {url}: {e}")),
        };
        match r.header("location") {
            Some(l) if l.ends_with("/releases/latest") => url = l.to_string(),
            l => return Ok(l.and_then(|l| l.rsplit_once("/releases/tag/")).map(|(_, t)| t.to_string()).filter(|t| parts(t).is_some())),
        }
    }
    Ok(None)
}

fn download(url: &str) -> Result<Option<Vec<u8>>, String> {
    let r = match http(5).get(url).call() {
        Ok(r) => r,
        Err(ureq::Error::Status(404, _)) => return Ok(None),
        Err(e) => return Err(format!("cannot download {url}: {e}")),
    };
    let size: Option<u64> = r.header("content-length").and_then(|n| n.parse().ok());
    let mut out = Vec::new();
    r.into_reader().take(300_000_000).read_to_end(&mut out).map_err(|e| format!("the download stopped: {e}"))?;
    if size.is_some_and(|n| n != out.len() as u64) {
        return Err("the download stopped before its end: run agui update again".into());
    }
    Ok(Some(out))
}

fn checksum(b: &[u8]) -> String {
    Sha256::digest(b).iter().map(|b| format!("{b:02x}")).collect()
}

/// The checksum a release gives for its binary. None: the release has none for this computer.
fn released(repo: &str, tag: &str, name: &str) -> Result<Option<String>, String> {
    let sum = download(&format!("{repo}/releases/download/{tag}/{name}.sha256"))?;
    Ok(sum.map(|s| String::from_utf8_lossy(&s).split_whitespace().next().unwrap_or("").to_lowercase()))
}

/// The binary of a release, checked against the checksum beside it. None: the release has none for this computer.
fn fetch(repo: &str, tag: &str, name: &str) -> Result<Option<Vec<u8>>, String> {
    let Some(want) = released(repo, tag, name)? else { return Ok(None) };
    let Some(bin) = download(&format!("{repo}/releases/download/{tag}/{name}"))? else { return Ok(None) };
    let got = checksum(&bin);
    if want != got {
        return Err(format!("the file that came is not the one that was released (its checksum is {got}, not {want}). Nothing was changed: run agui update again"));
    }
    Ok(Some(bin))
}

/// Puts the new binary where the old one is. It is written beside it, run once, then renamed over it, so there is always a whole
/// one there; a running agui (agui dev in another terminal) goes on with the old one until it is started again.
/// false: the new one does not run on this computer (a Linux older than the one it was built on), and the old one stays.
fn replace(exe: &Path, bin: &[u8], v: &str) -> Result<bool, String> {
    let dir = exe.parent().ok_or("this agui has no folder")?;
    let ext = if cfg!(windows) { ".exe" } else { "" };
    let new = dir.join(format!(".agui-new-{}{ext}", std::process::id()));
    let undo = |e: String| {
        let _ = std::fs::remove_file(&new);
        e
    };
    std::fs::write(&new, bin).map_err(|e| undo(format!("cannot write in {}: {e}", dir.display())))?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        std::fs::set_permissions(&new, std::fs::Permissions::from_mode(0o755)).map_err(|e| undo(e.to_string()))?;
    }
    let said = Command::new(&new).arg("--version").output().ok().filter(|o| o.status.success()).map(|o| String::from_utf8_lossy(&o.stdout).to_string());
    let Some(is) = said.as_deref().and_then(|s| s.strip_prefix("agui ")).and_then(|s| s.split_whitespace().next()) else {
        undo(String::new());
        return Ok(false);
    };
    if is != v {
        return Err(undo(format!("the file of release {v} says it is agui {is}, so the old one stays. Please report it: {REPO}/issues")));
    }
    // Windows does not write over a program that runs, but lets it be renamed
    if cfg!(windows) {
        let old = dir.join("agui-old.exe");
        let _ = std::fs::remove_file(&old);
        std::fs::rename(exe, &old).map_err(|e| undo(format!("cannot replace {}: {e}", exe.display())))?;
        return std::fs::rename(&new, exe).map(|()| true).map_err(|e| {
            let _ = std::fs::rename(&old, exe);
            undo(format!("cannot replace {}: {e}", exe.display()))
        });
    }
    std::fs::rename(&new, exe).map(|()| true).map_err(|e| undo(format!("cannot replace {}: {e}", exe.display())))
}

fn cargo_home() -> Option<PathBuf> {
    let home = std::env::var_os("HOME").or_else(|| std::env::var_os("USERPROFILE"));
    std::env::var_os("CARGO_HOME").map(PathBuf::from).or_else(|| home.map(|h| PathBuf::from(h).join(".cargo")))
}

/// the commit cargo built this version of agui from, out of its list (.crates.toml)
fn built_from(list: &str, v: &str) -> Option<String> {
    let line = list.lines().find(|l| l.trim_start().starts_with(&format!("\"agui-cli {v} ")) && [REPO, OLD_REPO].iter().any(|r| l.contains(&format!("git+{r}"))))?;
    let sha: String = line.split_once('#')?.1.chars().take_while(|c| c.is_ascii_hexdigit()).collect();
    (sha.len() == 40).then_some(sha)
}

/// this agui is the one in cargo's folder
fn in_cargo(exe: &Path) -> bool {
    cargo_home().is_some_and(|h| h.join("bin").canonicalize().ok().as_deref() == exe.parent())
}

/// the commit cargo built this agui from. None: it did not come from cargo and GitHub's code.
fn commit(exe: &Path) -> Option<String> {
    let home = cargo_home().filter(|_| in_cargo(exe))?;
    built_from(&std::fs::read_to_string(home.join(".crates.toml")).ok()?, NOW)
}

/// The newest code, built with cargo (there is no ready binary to take, or this agui was built from the code).
fn from_code(exe: &Path, check: bool) -> Result<ExitCode, String> {
    let bin = cargo_home().map(|h| h.join("bin"));
    let (ours, have) = (in_cargo(exe), commit(exe));
    let newest = http(5).get(NEWEST).set("accept", "application/vnd.github.sha").call().ok().and_then(|r| r.into_string().ok()).map(|s| s.trim().to_string());
    if have.is_some() && have == newest {
        println!("agui {NOW} is the newest: it was built from the latest code.");
        return Ok(ExitCode::SUCCESS);
    }
    if check {
        println!("{}", if newest.is_none() { "GitHub did not say what its newest code is: try again later." } else if have.is_some() { "There is newer code. Run: agui update" } else { "This agui was not installed from GitHub's code, so it cannot be compared. To get the newest: agui update" });
        return Ok(ExitCode::SUCCESS);
    }
    let named = bin.map(|b| b.join(if cfg!(windows) { "cargo.exe" } else { "cargo" })).filter(|p| p.exists());
    let cargo = named.unwrap_or_else(|| PathBuf::from("cargo"));
    if !Command::new(&cargo).arg("--version").output().is_ok_and(|o| o.status.success()) {
        return Err(format!("the newest agui has to be built on this computer, and Rust, which builds it, was not found. The install line brings both: see {REPO}#install"));
    }
    // Windows does not write over a program that runs: it is renamed first, and comes back when the build fails
    let old = exe.with_file_name("agui-old.exe");
    let aside = cfg!(windows) && ours && {
        let _ = std::fs::remove_file(&old);
        std::fs::rename(exe, &old).is_ok()
    };
    println!("Building the newest agui from {REPO} (a few minutes)...");
    let done = Command::new(&cargo).args(["install", "--git", REPO, "agui-cli", "--force"]).status();
    if !done.as_ref().is_ok_and(|s| s.success()) {
        if aside {
            let _ = std::fs::rename(&old, exe);
        }
        return Err("cargo did not finish (see the messages above), so the old agui stays".into());
    }
    println!("agui is up to date now. Start agui dev again if it is running.");
    if !ours {
        println!("Note: the new one is in cargo's folder; the agui you ran is {}.", exe.display());
    }
    Ok(ExitCode::SUCCESS)
}

pub fn run(args: &[String]) -> Result<ExitCode, String> {
    if let Some(a) = args.iter().find(|a| *a != "--check") {
        return Err(format!("it takes only --check, not '{a}'"));
    }
    let check = !args.is_empty();
    let exe = std::env::current_exe().and_then(|p| p.canonicalize()).map_err(|e| format!("cannot find this agui: {e}"))?;
    let from = if RELEASED { From::Release } else if commit(&exe).is_some() { From::Code } else { From::Here };
    match (latest(REPO)?, asset()) {
        (Some(tag), Some(name)) => match from_release(REPO, &tag, name, &exe, NOW, from, check)? {
            Some(say) => {
                println!("{say}");
                Ok(ExitCode::SUCCESS)
            }
            None => from_code(&exe, check),
        },
        _ => from_code(&exe, check),
    }
}

/// What was done with a release, in words. None: the code is to be built instead, as the release has no binary that runs on this
/// computer, or this agui has the release's version but was built from the code, which can be newer than the release.
fn from_release(repo: &str, tag: &str, name: &str, exe: &Path, now: &str, from: From, check: bool) -> Result<Option<String>, String> {
    let v = tag.trim_start_matches('v');
    let newest = || Ok(Some(format!("agui {now} is the newest version.")));
    if parts(tag) < parts(now) {
        return newest();
    }
    // the same version: the files of a release can be made again, so the file itself is compared
    let same = parts(tag) == parts(now);
    if same {
        match from {
            From::Code => return Ok(None),
            From::Here => return Ok(Some(format!("agui {now} is the newest version. (This one was built on this computer: to get newer code, build it again.)"))),
            From::Release => {}
        }
        let Some(want) = released(repo, tag, name)? else { return newest() };
        if want == checksum(&std::fs::read(exe).map_err(|e| format!("cannot read {}: {e}", exe.display()))?) {
            return newest();
        }
        if check {
            return Ok(Some(format!("There is a newer file of agui {v}. Run: agui update")));
        }
    }
    if check {
        return Ok(Some(format!("agui {v} is there (this is {now}). Run: agui update\nWhat is new: {repo}/releases/tag/{tag}")));
    }
    println!("Downloading agui {v}...");
    let Some(bin) = fetch(repo, tag, name)? else { return Ok(None) };
    if !replace(exe, &bin, v)? {
        println!("The ready agui does not run on this computer.");
        return Ok(None);
    }
    if same {
        return Ok(Some(format!("agui {v} was replaced with the newest file of this version. Start agui dev again if it is running.\nWhat is new: {repo}/releases/tag/{tag}")));
    }
    Ok(Some(format!("agui {now} -> {v}. Start agui dev again if it is running.\nWhat is new: {repo}/releases/tag/{tag}")))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;

    /// a small GitHub: /releases/latest leads to `tag`, and the files of the release
    fn site(tag: Option<&'static str>, files: Vec<(&'static str, Vec<u8>)>) -> String {
        let l = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let at = format!("http://{}", l.local_addr().unwrap());
        let base = at.clone();
        std::thread::spawn(move || {
            for s in l.incoming() {
                let mut s = s.unwrap();
                let mut buf = [0; 4096];
                let n = s.read(&mut buf).unwrap_or(0);
                let head = String::from_utf8_lossy(&buf[..n]).to_string();
                let path = head.split(' ').nth(1).unwrap_or("").to_string();
                let (status, extra, body) = if path == "/releases/latest" {
                    ("302 Found", format!("location: {base}/releases{}\r\n", tag.map(|t| format!("/tag/{t}")).unwrap_or_default()), vec![])
                } else if let Some((_, b)) = files.iter().find(|(f, _)| path.ends_with(&format!("/{f}"))) {
                    ("200 OK", String::new(), b.clone())
                } else {
                    ("404 Not Found", String::new(), vec![])
                };
                let _ = write!(s, "HTTP/1.1 {status}\r\n{extra}content-length: {}\r\nconnection: close\r\n\r\n", body.len());
                let _ = s.write_all(&body);
            }
        });
        at
    }
    fn sum(b: &[u8]) -> Vec<u8> {
        format!("{}  agui-test\n", checksum(b)).into_bytes()
    }

    #[test]
    fn versions() {
        assert!(parts("v0.10.0") > parts("0.9.9"));
        assert_eq!(parts("v1.2.3"), Some([1, 2, 3]));
        assert!(["", "v1", "1.2", "1.2.3.4", "v1.2.x", "nightly"].iter().all(|v| parts(v).is_none()));
    }

    #[test]
    fn finds_the_newest_release() {
        assert_eq!(latest(&site(Some("v0.2.0"), vec![])).unwrap().as_deref(), Some("v0.2.0"));
        assert_eq!(latest(&site(None, vec![])).unwrap(), None);
        // the repository has a new name: the old address leads to the new one
        let (new, l) = (site(Some("v0.3.0"), vec![]), std::net::TcpListener::bind("127.0.0.1:0").unwrap());
        let old = format!("http://{}", l.local_addr().unwrap());
        std::thread::spawn(move || {
            let mut s = l.accept().unwrap().0;
            let _ = s.read(&mut [0; 4096]);
            let _ = write!(s, "HTTP/1.1 301 Moved Permanently\r\nlocation: {new}/releases/latest\r\ncontent-length: 0\r\nconnection: close\r\n\r\n");
        });
        assert_eq!(latest(&old).unwrap().as_deref(), Some("v0.3.0"));
        assert!(latest("http://127.0.0.1:1").is_err());
    }

    #[test]
    fn reads_the_commit_cargo_built() {
        let sha = "875b55c16a171eef9a3436002f4094620f2f0da0";
        assert_eq!(built_from(&format!("[v1]\n\"agui-cli 0.1.0 (git+https://github.com/Frame-Square/agui#{sha})\" = [\"agui\"]\n"), "0.1.0").as_deref(), Some(sha));
        assert_eq!(built_from(&format!("[v1]\n\"agui-cli 0.1.0 (git+{OLD_REPO}#{sha})\" = [\"agui\"]\n"), "0.1.0").as_deref(), Some(sha));
        assert_eq!(built_from("[v1]\n\"agui-cli 0.1.0 (path+file:///x/agui)\" = [\"agui\"]\n", "0.1.0"), None);
        // (what cargo built was replaced by the file of a newer release since)
        assert_eq!(built_from(&format!("[v1]\n\"agui-cli 0.1.0 (git+{REPO}#{sha})\" = [\"agui\"]\n"), "0.2.0"), None);
    }

    #[cfg(unix)]
    #[test]
    fn replaces_itself_with_a_release() {
        let dir = std::env::temp_dir().join(format!("agui-update-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let exe = dir.join("agui");
        let new = b"#!/bin/sh\necho 'agui 0.2.0 (pre-alpha)'\n".to_vec();
        let go = |files, check| {
            std::fs::write(&exe, "old").unwrap();
            let r = from_release(&site(None, files), "v0.2.0", "agui-test", &exe, "0.1.0", From::Release, check);
            assert_eq!(std::fs::read_dir(&dir).unwrap().count(), 1, "nothing is left beside it");
            (r, std::fs::read(&exe).unwrap())
        };
        // newer: the new file is there, and runs
        let (r, now) = go(vec![("agui-test", new.clone()), ("agui-test.sha256", sum(&new))], false);
        assert!(r.unwrap().unwrap().starts_with("agui 0.1.0 -> 0.2.0"));
        assert_eq!(now, new);
        assert!(Command::new(&exe).output().unwrap().stdout.starts_with(b"agui 0.2.0"));
        // only asked, a wrong checksum, a file that does not run, none for this computer: the old one stays
        let (r, now) = go(vec![("agui-test", new.clone()), ("agui-test.sha256", sum(&new))], true);
        assert!(r.unwrap().unwrap().contains("0.2.0 is there") && now == b"old");
        let (r, now) = go(vec![("agui-test", new.clone()), ("agui-test.sha256", sum(b"other"))], false);
        assert!(r.unwrap_err().contains("checksum") && now == b"old");
        // (one that does not run here: the code is built instead)
        let bad = b"#!/bin/sh\nexit 1\n".to_vec();
        let (r, now) = go(vec![("agui-test", bad.clone()), ("agui-test.sha256", sum(&bad))], false);
        assert!(r.unwrap().is_none() && now == b"old");
        let other = b"#!/bin/sh\necho 'agui 0.1.9 (pre-alpha)'\n".to_vec();
        let (r, now) = go(vec![("agui-test", other.clone()), ("agui-test.sha256", sum(&other))], false);
        assert!(r.unwrap_err().contains("says it is agui 0.1.9") && now == b"old");
        let (r, now) = go(vec![], false);
        assert!(r.unwrap().is_none() && now == b"old");
        // an older release: nothing to do
        assert_eq!(from_release("http://127.0.0.1:1", "v0.0.9", "agui-test", &exe, "0.1.0", From::Release, false).unwrap().unwrap(), "agui 0.1.0 is the newest version.");
        // the same version: the file of the release is taken when it is another one, then there is nothing to do
        let files = || vec![("agui-test", new.clone()), ("agui-test.sha256", sum(&new))];
        let same = |files, from, check| from_release(&site(None, files), "v0.2.0", "agui-test", &exe, "0.2.0", from, check).unwrap();
        std::fs::write(&exe, "old").unwrap();
        assert!(same(files(), From::Release, true).unwrap().contains("Run: agui update") && std::fs::read(&exe).unwrap() == b"old");
        // (one built from the code is never taken back to the release; a release with no file for this computer says nothing new)
        assert!(same(files(), From::Here, false).unwrap().contains("built on this computer") && std::fs::read(&exe).unwrap() == b"old");
        assert!(same(files(), From::Code, false).is_none() && std::fs::read(&exe).unwrap() == b"old");
        assert_eq!(same(vec![], From::Release, false).unwrap(), "agui 0.2.0 is the newest version.");
        assert!(same(files(), From::Release, false).unwrap().starts_with("agui 0.2.0 was replaced with the newest file") && std::fs::read(&exe).unwrap() == new);
        assert_eq!(same(files(), From::Release, false).unwrap(), "agui 0.2.0 is the newest version.");
        std::fs::remove_file(&exe).unwrap();
        std::fs::remove_dir(&dir).unwrap();
    }
}
