#!/bin/bash
# Vyostra Edits installer for Mac (macOS 12+).
#
#   curl -fsSL https://edits.vyostra.com/install.sh | bash
#
# Installs the Vyostra Edits engine (video editing skills for Claude Code) into your user folder and
# links its skills into ~/.claude/skills. No admin rights, nothing in Applications.
#
# For Vyostra Edits Lifetime owners. Without a token, the installer opens your browser so you can
# approve this install with your Vyostra account, then carries on by itself. A personal token from
# https://edits.vyostra.com/download skips that step:
#
#   curl -fsSL https://edits.vyostra.com/install.sh | bash -s vye_...
set -euo pipefail

SITE="${VYOSTRA_EDITS_SITE:-https://edits.vyostra.com}"
API="$SITE/api"
TOKEN="${1:-${VYOSTRA_EDITS_TOKEN:-}}"
HOME_DIR="$HOME/Library/Application Support/Vyostra Edits"
ENGINE="$HOME_DIR/engine"
SKILLS_DIR="$HOME/.claude/skills"
SUPPORT="support@vyostra.com"

say() { printf '%s\n' "$*"; }
fail() { printf '%s\n' "$*" >&2; exit 1; }

# First string value of a JSON field, e.g. json_field code. The API returns compact JSON.
json_field() { sed -n "s/.*\"$1\":\"\([^\"]*\)\".*/\1/p" | head -n 1; }

check_computer() {
  [ "$(uname -s)" = "Darwin" ] || fail "This installer is for Mac. On Windows, run in PowerShell: irm $SITE/install.ps1 | iex"
  [ "$(id -u)" != "0" ] || fail "Run this as your normal user, not as root or with sudo."
}

# Checked before approval, so nobody approves an install that has nothing to download yet.
find_release() {
  local manifest
  manifest="$(curl -fsSL "$API/download/latest?edition=mcp" 2>/dev/null)" \
    || fail "There's no release of Vyostra Edits yet. Check $SITE/download"
  URL="$(printf '%s' "$manifest" | grep -oE '"url":"[^"]+\.zip"' | head -n 1 | sed 's/^"url":"//; s/"$//')"
  VERSION="$(printf '%s' "$manifest" | json_field version)"
  [ -n "$URL" ] || fail "There's no release of Vyostra Edits yet. Check $SITE/download"
}

wait_for_approval() {
  local response status body
  for _ in $(seq 1 200); do
    sleep 3
    response="$(curl -sS -w '\n%{http_code}' "$API/download/device/poll?code=$POLL_CODE" 2>/dev/null || printf '\n000')"
    status="$(printf '%s' "$response" | tail -n 1)"
    body="$(printf '%s' "$response" | sed '$d')"
    case "$status" in
      200) TOKEN="$(printf '%s' "$body" | json_field token)"; [ -n "$TOKEN" ] && return 0 ;;
      403) fail "The install was declined in the browser. Run the installer again if that was a mistake." ;;
      410) fail "The approval link expired. Run the installer again." ;;
      *) : ;; # 202 = still waiting; network blips are retried
    esac
  done
  fail "No approval yet. Run the installer again when you're ready."
}

approve_in_browser() {
  local start approve user_code
  start="$(curl -fsS -X POST "$API/download/device/start")" \
    || fail "Could not reach ${SITE#https://}. Check your connection and try again."
  POLL_CODE="$(printf '%s' "$start" | json_field code)"
  user_code="$(printf '%s' "$start" | json_field userCode)"
  approve="$(printf '%s' "$start" | json_field approveUrl)"
  [ -n "$POLL_CODE" ] && [ -n "$approve" ] || fail "Could not start the install. Try again, or get a token at $SITE/download"
  say "Approve this install in your browser, signed in with the Google account you bought Vyostra Edits with."
  say "  Code: $user_code"
  say "  $approve"
  open "$approve" >/dev/null 2>&1 || true
  say "Waiting for approval (up to 10 minutes)..."
  wait_for_approval
  say "Approved."
}

download_and_install() {
  local new
  TMP_DIR="$(mktemp -d)"
  trap 'rm -rf "${TMP_DIR:-}"' EXIT
  say "Downloading Vyostra Edits $VERSION..."
  if ! curl -fL --progress-bar "$URL?t=$TOKEN" -o "$TMP_DIR/engine.zip"; then
    fail "This install isn't approved for an account that owns Vyostra Edits (or the token was revoked).
Get Vyostra Edits or a new token at $SITE/download"
  fi
  say "Installing..."
  /usr/bin/ditto -x -k "$TMP_DIR/engine.zip" "$TMP_DIR/unpacked"
  new="$(find "$TMP_DIR/unpacked" -maxdepth 2 -type d -name skills | head -n 1)"
  [ -n "$new" ] || fail "Could not find the engine inside the download. Email $SUPPORT."
  mkdir -p "$HOME_DIR"
  rm -rf "$ENGINE"
  /usr/bin/ditto "$(dirname "$new")" "$ENGINE"
  xattr -dr com.apple.quarantine "$ENGINE" 2>/dev/null || true
}

# Each skill stays inside the engine (its ../../packs paths must resolve) and is linked into Claude's skills.
link_skills() {
  local dir name linked=0 kept=()
  mkdir -p "$SKILLS_DIR"
  for dir in "$ENGINE"/skills/*/; do
    [ -f "$dir/SKILL.md" ] || continue
    name="$(basename "$dir")"
    if [ -e "$SKILLS_DIR/$name" ] && [ ! -L "$SKILLS_DIR/$name" ]; then kept+=("$name"); continue; fi
    ln -sfn "${dir%/}" "$SKILLS_DIR/$name"
    linked=$((linked + 1))
  done
  say "  Claude Code: $linked skills ready in $SKILLS_DIR"
  [ ${#kept[@]} -eq 0 ] || say "  Left your own folders with the same name untouched: ${kept[*]}"
}

# The engine reads this token to check the licence, so it needs no extra sign-in.
save_token() {
  ( umask 077; mkdir -p "$HOME_DIR"; printf '%s\n' "$TOKEN" > "$HOME_DIR/token" )
}

report_tools() {
  local tool missing=()
  for tool in ffmpeg ffprobe node python3; do command -v "$tool" >/dev/null 2>&1 || missing+=("$tool"); done
  if [ ${#missing[@]} -eq 0 ]; then say "  Tools: ffmpeg, node and python3 are ready."; return; fi
  say "  Rendering also needs: ${missing[*]}. Install with Homebrew: brew install ffmpeg node python@3.12"
}

main() {
  check_computer
  find_release
  [ -n "$TOKEN" ] || approve_in_browser
  download_and_install
  save_token
  say "Connecting Vyostra Edits to Claude Code..."
  link_skills
  report_tools
  say ""
  say "Done. Vyostra Edits $VERSION is installed in: $ENGINE"
  say "Next: start a new chat in Claude Code and ask, for example:"
  say "  \"List the editing styles from the video style library and help me pick one for ~/Desktop/take1.mov\""
}

main "$@"
