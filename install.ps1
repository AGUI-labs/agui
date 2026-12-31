# Installs the agui command (Windows, PowerShell):
#   irm https://raw.githubusercontent.com/Frame-Square/agui/main/install.ps1 | iex
# It downloads the ready agui of the latest release and checks it: no Rust needed. When there is none for this computer it builds
# agui with Rust's cargo, and installs Rust first if it is missing (winget, Rustlang.Rustup).
# Set $env:AGUI_NO_RUSTUP = "1" to stop instead of installing Rust. Set $env:NO_COLOR = "1" for plain output.
$ErrorActionPreference = "Stop"
$Repo = "https://github.com/Frame-Square/agui"
$Color = -not $env:NO_COLOR -and $Host.UI.SupportsVirtualTerminal
$E = [char]27
function Paint([string]$Text, [string]$Code) { if ($Color) { "$E[$Code" + "m$Text$E[0m" } else { $Text } }
function Fail([string]$Msg) { Write-Host ((Paint "error" "1;31") + ": $Msg"); exit 1 }
function Info([string]$Msg) { Write-Host (Paint $Msg "2") }

$CargoBin = Join-Path ($(if ($env:CARGO_HOME) { $env:CARGO_HOME } else { Join-Path $HOME ".cargo" })) "bin"

# 1. the ready agui of the latest release. $false: there is none that runs here, so it has to be built.
function Get-Ready {
  if (-not [Environment]::Is64BitOperatingSystem) { return $false }
  $ProgressPreference = "SilentlyContinue"  # (the progress bar of Invoke-WebRequest makes it many times slower)
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $New = Join-Path $CargoBin "agui-new-$PID.exe"
  try {
    New-Item -ItemType Directory -Force -Path $CargoBin | Out-Null
    $From = "$Repo/releases/latest/download/agui-windows-x64.exe"
    Info "Downloading agui..."
    try {
      Invoke-WebRequest -UseBasicParsing -Uri $From -OutFile $New
      Invoke-WebRequest -UseBasicParsing -Uri "$From.sha256" -OutFile "$New.sha256"
    } catch { return $false }
    $Want = ((Get-Content -Raw "$New.sha256").Trim() -split "\s+")[0]
    $Got = (Get-FileHash -Algorithm SHA256 $New).Hash
    if ($Got -ne $Want) { Fail "the file that came is not the one that was released (its checksum is $Got, not $Want). Nothing was installed: run this again." }
    try { & $New --version | Out-Null } catch { return $false }
    if ($LASTEXITCODE -ne 0) { return $false }
    # Windows does not write over a program that runs, but lets it be renamed
    $To = Join-Path $CargoBin "agui.exe"; $Old = Join-Path $CargoBin "agui-old.exe"
    if (Test-Path $To) {
      Remove-Item -Force -ErrorAction SilentlyContinue $Old
      Move-Item -Force $To $Old
    }
    Move-Item -Force $New $To
    Remove-Item -Force -ErrorAction SilentlyContinue $Old
    return $true
  } finally {
    Remove-Item -Force -ErrorAction SilentlyContinue $New, "$New.sha256"
  }
}

# 2. no ready one: cargo builds it from the repository (--force replaces an older agui)
function Build-Agui {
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
  Info "Building agui from $Repo (this takes a few minutes)..."
  cargo install --git $Repo agui-cli --force --quiet
  if ($LASTEXITCODE -ne 0) { Fail "cargo install did not finish (see the messages above)." }
}

if (-not (Get-Ready)) {
  Info "There is no ready agui for this computer."
  Build-Agui
}

$Agui = Join-Path $CargoBin "agui.exe"
if (-not (Test-Path $Agui)) { Fail "agui was installed but cannot be found in $CargoBin." }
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
