#!/usr/bin/env bash
# Installs the agui command (macOS and Linux):
#   curl -fsSL https://raw.githubusercontent.com/Frame-Square/agui/main/install.sh | bash
# It needs Rust's cargo. When cargo is missing it installs Rust first with rustup (the official installer, https://rustup.rs).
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

# 1. cargo: use the one on PATH, or the one rustup puts in ~/.cargo/bin, or install Rust
CARGO_BIN="${CARGO_HOME:-$HOME/.cargo}/bin"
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

# 2. agui itself, built from the repository (--force replaces an older agui)
info "Installing agui from $REPO (the first build takes a few minutes)..."
cargo install --git "$REPO" agui-cli --force --quiet || fail "cargo install did not finish (see the messages above)."

AGUI="$CARGO_BIN/agui"
[[ -x "$AGUI" ]] || AGUI="$(command -v agui || true)"
[[ -n "$AGUI" ]] || fail "agui was built but cannot be found in $CARGO_BIN."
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
