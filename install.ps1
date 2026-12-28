# Installs the agui command (Windows, PowerShell):
#   irm https://raw.githubusercontent.com/Frame-Square/agui/main/install.ps1 | iex
# It needs Rust's cargo. When cargo is missing it installs Rust first with winget (Rustlang.Rustup).
# Set $env:AGUI_NO_RUSTUP = "1" to stop instead of installing Rust. Set $env:NO_COLOR = "1" for plain output.
$ErrorActionPreference = "Stop"
$Repo = "https://github.com/Frame-Square/agui"
$Color = -not $env:NO_COLOR -and $Host.UI.SupportsVirtualTerminal
$E = [char]27
function Paint([string]$Text, [string]$Code) { if ($Color) { "$E[$Code" + "m$Text$E[0m" } else { $Text } }
function Fail([string]$Msg) { Write-Host ((Paint "error" "1;31") + ": $Msg"); exit 1 }
function Info([string]$Msg) { Write-Host (Paint $Msg "2") }

$CargoBin = Join-Path ($(if ($env:CARGO_HOME) { $env:CARGO_HOME } else { Join-Path $HOME ".cargo" })) "bin"

# 1. cargo: on PATH, in ~/.cargo/bin, or install Rust
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
  if (Test-Path (Join-Path $CargoBin "cargo.exe")) {
    $env:Path = "$CargoBin;$env:Path"
  } elseif ($env:AGUI_NO_RUSTUP) {
    Fail "cargo was not found. Install Rust from https://rustup.rs, then run this again."
  } else {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { Fail "winget is needed to install Rust. Install Rust from https://rustup.rs, then run this again." }
    Info "Rust was not found: installing it with winget (Rustlang.Rustup)..."
    winget install --id Rustlang.Rustup -e --silent --accept-package-agreements --accept-source-agreements | Out-Null
    $env:Path = "$CargoBin;$env:Path"
    if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) { Fail "the Rust installer did not finish. Install Rust from https://rustup.rs, open a new terminal, then run this again." }
  }
}

# 2. agui itself, built from the repository (--force replaces an older agui)
Info "Installing agui from $Repo (the first build takes a few minutes)..."
cargo install --git $Repo agui-cli --force --quiet
if ($LASTEXITCODE -ne 0) { Fail "cargo install did not finish (see the messages above)." }

$Agui = Join-Path $CargoBin "agui.exe"
if (-not (Test-Path $Agui)) { Fail "agui was built but cannot be found in $CargoBin." }
$Version = ((& $Agui --version) -split " ")[1]

# 3. done: the banner, where it went, and what to run next
$Art = @(
  " █████╗  ██████╗ ██╗   ██╗██╗",
  "██╔══██╗██╔════╝ ██║   ██║██║",
  "███████║██║  ███╗██║   ██║██║",
  "██╔══██║██║   ██║██║   ██║██║",
  "██║  ██║╚██████╔╝╚██████╔╝██║",
  "╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═╝"
)
$Grad = @("38;2;228;216;255", "38;2;203;187;251", "38;2;177;158;246", "38;2;152;130;240", "38;2;127;101;235", "38;2;107;76;230")
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Write-Host ""
for ($i = 0; $i -lt $Art.Count; $i++) { Write-Host ("  " + (Paint $Art[$i] $Grad[$i])) }
Write-Host ""
Write-Host ("  " + (Paint "agui v$Version pre-alpha" "1;38;2;179;166;255") + " was installed successfully to " + (Paint $Agui "1;38;2;179;166;255"))
Write-Host ""
if (-not (($env:Path -split ";") -contains $CargoBin)) {
  Info "  $CargoBin is not on your PATH yet: open a new terminal, or add it in Settings > System > About > Advanced system settings > Environment Variables."
  Write-Host ""
}
Write-Host "  To get started, run:"
Write-Host ""
Write-Host ("    " + (Paint "agui init my-app" "1;38;2;179;166;255"))
Write-Host ("    " + (Paint "cd my-app" "1;38;2;179;166;255"))
Write-Host ("    " + (Paint "agui dev" "1;38;2;179;166;255"))
Write-Host ""
Info "  Docs: https://github.com/Frame-Square/agui#readme"
Write-Host ""
