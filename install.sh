#!/usr/bin/env bash
# Installs the agui command (macOS and Linux):
#   curl -fsSL https://raw.githubusercontent.com/Frame-Square/agui/main/install.sh | bash
# It downloads the ready agui of the latest release and checks it: no Rust needed. When there is none for this computer it builds
# agui with Rust's cargo, and installs Rust first if it is missing (rustup, the official installer, https://rustup.rs).
# Set AGUI_NO_RUSTUP=1 to stop instead of installing Rust. Set NO_COLOR=1 for plain output.
set -euo pipefail

REPO="https://github.com/Frame-Square/agui"

if [[ -t 1 && -z "${NO_COLOR:-}" ]]; then
  PURPLE=$'\033[1;38;2;179;166;255m'; DIM=$'\033[2m'; RED=$'\033[1;31m'; RESET=$'\033[0m'
  GRAD=($'\033[38;2;228;216;255m' $'\033[38;2;203;187;251m' $'\033[38;2;177;158;246m' $'\033[38;2;152;130;240m' $'\033[38;2;127;101;235m' $'\033[38;2;107;76;230m')
else
  PURPLE=""; DIM=""; RED=""; RESET=""; GRAD=("" "" "" "" "" "")
fi

fail() { printf '%serror%s: %s\n' "$RED" "$RESET" "$1" >&2; exit 1; }
info() { printf '%s%s%s\n' "$DIM" "$1" "$RESET"; }

banner() {
  local art=(
    " █████╗  ██████╗ ██╗   ██╗██╗"
    "██╔══██╗██╔════╝ ██║   ██║██║"
    "███████║██║  ███╗██║   ██║██║"
    "██╔══██║██║   ██║██║   ██║██║"
    "██║  ██║╚██████╔╝╚██████╔╝██║"
    "╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═╝"
  )
  printf '\n'
  for i in "${!art[@]}"; do printf '  %s%s%s\n' "${GRAD[$i]}" "${art[$i]}" "$RESET"; done
  printf '\n'
}

CARGO_BIN="${CARGO_HOME:-$HOME/.cargo}/bin"

# 1. the ready agui of the latest release, for this computer
asset() {
  case "$(uname -s) $(uname -m)" in
    "Darwin arm64") echo agui-macos-arm64 ;;
    "Darwin x86_64") echo agui-macos-x64 ;;
    "Linux x86_64") echo agui-linux-x64 ;;
  esac
}
checksum() {
  if command -v shasum >/dev/null 2>&1; then shasum -a 256 "$1"; else sha256sum "$1"; fi | awk '{print $1}'
}
# (a connection that stands still is given up and tried again)
get() { curl -fL --retry 3 --connect-timeout 15 --speed-limit 1000 --speed-time 20 "$@"; }
# 0: agui is in place. 1: there is no ready agui that runs here, so it has to be built.
ready() {
  local name tag from want got
  name="$(asset)"
  [[ -n "$name" ]] && command -v curl >/dev/null 2>&1 || return 1
  command -v shasum >/dev/null 2>&1 || command -v sha256sum >/dev/null 2>&1 || return 1
  # .../releases/latest leads to .../releases/tag/v1.2.3
  tag="$(get -s -o /dev/null -w '%{url_effective}' "$REPO/releases/latest" 2>/dev/null)" || return 1
  tag="${tag##*/}"
  [[ "$tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || return 1
  from="$REPO/releases/download/$tag/$name"
  want="$(get -s "$from.sha256" 2>/dev/null | awk '{print $1}')" || return 1
  mkdir -p "$CARGO_BIN" || fail "cannot make the folder $CARGO_BIN."
  NEW="$CARGO_BIN/.agui-new-$$"
  trap 'rm -f "$NEW"' EXIT
  info "Downloading agui ${tag#v}..."
  if [[ -t 2 ]]; then
    get --progress-bar -o "$NEW" "$from" || return 1
  else
    get -sS -o "$NEW" "$from" || return 1
  fi
  got="$(checksum "$NEW")"
  [[ "$got" == "$want" ]] || fail "the file that came is not the one that was released (its checksum is $got, not $want). Nothing was installed: run this again."
  chmod 755 "$NEW"
  # (a Linux older than the one it was built on cannot run it)
  "$NEW" --version </dev/null >/dev/null 2>&1 || return 1
  mv -f "$NEW" "$CARGO_BIN/agui" || fail "cannot write $CARGO_BIN/agui."
}

# 2. no ready one: cargo builds it from the repository (--force replaces an older agui). cargo is the one on PATH, or the one
# rustup puts in ~/.cargo/bin, or Rust is installed first
build() {
  if ! command -v cargo >/dev/null 2>&1; then
    if [[ -x "$CARGO_BIN/cargo" ]]; then
      export PATH="$CARGO_BIN:$PATH"
    elif [[ -n "${AGUI_NO_RUSTUP:-}" ]]; then
      fail "cargo was not found. Install Rust from https://rustup.rs, then run this again."
    else
      command -v curl >/dev/null 2>&1 || fail "curl is needed to install Rust. Install curl, or Rust from https://rustup.rs, then run this again."
      info "Rust was not found: installing it with rustup (https://rustup.rs)..."
      curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --no-modify-path >/dev/null \
        || fail "the Rust installer did not finish. Install Rust from https://rustup.rs, then run this again."
      export PATH="$CARGO_BIN:$PATH"
    fi
  fi
  info "Building agui from $REPO (this takes a few minutes)..."
  cargo install --git "$REPO" agui-cli --force --quiet || fail "cargo install did not finish (see the messages above)."
}

if ! ready; then
  info "There is no ready agui for this computer."
  build
fi

AGUI="$CARGO_BIN/agui"
[[ -x "$AGUI" ]] || AGUI="$(command -v agui || true)"
[[ -n "$AGUI" ]] || fail "agui was installed but cannot be found in $CARGO_BIN."
VERSION="$("$AGUI" --version 2>/dev/null | awk '{print $2}')"

# 3. done: the banner, where it went, and what to run next
banner
shown="${AGUI/#$HOME/~}"
printf '  %sagui v%s pre-alpha%s was installed successfully to %s%s%s\n\n' "$PURPLE" "$VERSION" "$RESET" "$PURPLE" "$shown" "$RESET"
case ":$PATH:" in
  *":$CARGO_BIN:"*) ;;
  *)
    info "  $CARGO_BIN is not on your PATH yet. Add it, for example:"
    rc="$(basename "${SHELL:-bash}")"; bin="${CARGO_BIN/#$HOME/\$HOME}"
    printf '    echo '\''export PATH="%s:$PATH"'\'' >> ~/.%src\n' "$bin" "$rc"
    printf '    exec $SHELL\n\n'
    ;;
esac
printf '  To get started, run:\n\n'
printf '    %sagui init my-app%s\n' "$PURPLE" "$RESET"
printf '    %scd my-app%s\n' "$PURPLE" "$RESET"
printf '    %sagui dev%s\n\n' "$PURPLE" "$RESET"
info "  Docs: https://github.com/Frame-Square/agui#readme"
printf '\n'
