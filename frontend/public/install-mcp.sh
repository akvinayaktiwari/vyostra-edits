#!/bin/bash
# Vyostra Edits MCP installer for Mac (macOS 12+).
#
#   curl -fsSL https://edits.vyostra.com/install-mcp.sh | bash
#
# Adds the Vyostra Edits MCP to Claude Code, Claude Desktop and Codex (whichever you have). It gives Claude
# every Vyostra Edits skill and style plus editing tools. For any active plan: Monthly, Yearly or Lifetime.
# Without a token, the installer opens your browser so you can approve it with your Vyostra account.
# A personal token from https://edits.vyostra.com/download skips that step:
#
#   curl -fsSL https://edits.vyostra.com/install-mcp.sh | bash -s vye_...
set -euo pipefail

SITE="${VYOSTRA_EDITS_SITE:-https://edits.vyostra.com}"
API="$SITE/api"
TOKEN="${1:-${VYOSTRA_EDITS_TOKEN:-}}"
HOME_DIR="$HOME/Library/Application Support/Vyostra Edits"
SERVER="$HOME_DIR/mcp/server.cjs"
NAME="vyostra-edits"
DESKTOP_CONFIG="$HOME/Library/Application Support/Claude/claude_desktop_config.json"

say() { printf '%s\n' "$*"; }
fail() { printf '%s\n' "$*" >&2; exit 1; }
json_field() { sed -n "s/.*\"$1\":\"\([^\"]*\)\".*/\1/p" | head -n 1; }

check_computer() {
  [ "$(uname -s)" = "Darwin" ] || fail "This installer is for Mac. On Windows, run in PowerShell: irm $SITE/install-mcp.ps1 | iex"
  [ "$(id -u)" != "0" ] || fail "Run this as your normal user, not as root or with sudo."
  NODE="$(command -v node || true)"
  [ -n "$NODE" ] || fail "The Vyostra Edits MCP needs Node.js 18 or newer. Install it (brew install node, or nodejs.org), then run this again."
  "$NODE" -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 18 ? 0 : 1)' \
    || fail "Node.js $("$NODE" -v) is too old. Install Node.js 18 or newer (brew upgrade node), then run this again."
}

find_release() {
  local latest
  latest="$(curl -fsSL "$API/mcp/latest" 2>/dev/null)" || fail "The Vyostra Edits MCP isn't released yet. Check $SITE/download"
  VERSION="$(printf '%s' "$latest" | json_field version)"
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
      *) : ;;
    esac
  done
  fail "No approval yet. Run the installer again when you're ready."
}

approve_in_browser() {
  local start approve user_code
  start="$(curl -fsS -X POST "$API/download/device/start")" || fail "Could not reach ${SITE#https://}. Check your connection and try again."
  POLL_CODE="$(printf '%s' "$start" | json_field code)"
  user_code="$(printf '%s' "$start" | json_field userCode)"
  approve="$(printf '%s' "$start" | json_field approveUrl)"
  [ -n "$POLL_CODE" ] && [ -n "$approve" ] || fail "Could not start the install. Try again, or get a token at $SITE/download"
  say "Approve this install in your browser, signed in with the account you bought Vyostra Edits with."
  say "  Code: $user_code"
  say "  $approve"
  open "$approve" >/dev/null 2>&1 || true
  say "Waiting for approval (up to 10 minutes)..."
  wait_for_approval
  say "Approved."
}

download_server() {
  mkdir -p "$HOME_DIR/mcp"
  say "Downloading the Vyostra Edits MCP $VERSION..."
  curl -fsSL "$API/mcp/server?t=$TOKEN" -o "$SERVER.new" \
    || fail "This account has no active Vyostra Edits plan (or the token was revoked). See $SITE/download"
  mv "$SERVER.new" "$SERVER"
  ( umask 077; printf '%s\n' "$TOKEN" > "$HOME_DIR/token" )
}

# Claude Desktop starts MCP servers without your shell's PATH, so the config names node and Homebrew's folders.
connect_desktop() {
  [ -d "$(dirname "$DESKTOP_CONFIG")" ] || return 0
  [ ! -f "$DESKTOP_CONFIG" ] || cp "$DESKTOP_CONFIG" "$DESKTOP_CONFIG.bak"
  "$NODE" -e '
    const fs = require("fs"); const [file, name, node, server] = process.argv.slice(1)
    const config = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8") || "{}") : {}
    config.mcpServers = config.mcpServers || {}
    config.mcpServers[name] = { command: node, args: [server], env: { PATH: "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin" } }
    fs.writeFileSync(file, JSON.stringify(config, null, 2))' "$DESKTOP_CONFIG" "$NAME" "$NODE" "$SERVER" \
    || { say "  Claude Desktop: could not update its settings (left unchanged)."; return 0; }
  say "  Claude Desktop: connected (restart Claude Desktop to load it)."
}

connect_clients() {
  local any=0
  if command -v claude >/dev/null 2>&1; then
    claude mcp remove "$NAME" -s user >/dev/null 2>&1 || true
    claude mcp add "$NAME" -s user -- "$NODE" "$SERVER" >/dev/null && { say "  Claude Code: connected."; any=1; }
  fi
  if command -v codex >/dev/null 2>&1; then
    codex mcp remove "$NAME" >/dev/null 2>&1 || true
    codex mcp add "$NAME" -- "$NODE" "$SERVER" >/dev/null 2>&1 && { say "  Codex: connected."; any=1; }
  fi
  [ -d "$(dirname "$DESKTOP_CONFIG")" ] && any=1
  connect_desktop
  [ "$any" = 1 ] || say "  No Claude Code, Claude Desktop or Codex found. Install one, then run this installer again."
}

main() {
  check_computer
  find_release
  [ -n "$TOKEN" ] || approve_in_browser
  download_server
  say "Connecting Vyostra Edits..."
  connect_clients
  command -v ffmpeg >/dev/null 2>&1 || say "  Editing also needs ffmpeg: brew install ffmpeg"
  say ""
  say "Done. The Vyostra Edits MCP $VERSION is installed."
  say "Next: start a new chat and ask, for example:"
  say "  \"Use Vyostra Edits: cut the pauses in ~/Desktop/take1.mov and add word-by-word captions\""
}

main "$@"
