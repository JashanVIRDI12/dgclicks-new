#!/usr/bin/env bash
# `npm run dev`: start Digi's PHP endpoint in Docker (if the private
# config and Docker are available), then Next.js. Without them the site
# still runs and Digi falls back to quick answers.
# `npm run dev:chat` refuses to start without live chat.
set -euo pipefail
cd "$(dirname "$0")/.."

require_chat=false
[[ "${1:-}" == "--require-chat" ]] && require_chat=true

PORT=8767
container=""
ready() { [[ "$(curl -sS -o /dev/null -w '%{http_code}' "http://127.0.0.1:${PORT}/chat.php" 2>/dev/null)" == "405" ]]; }

if ready; then
  echo "Digi: using the PHP chat server already on port ${PORT}."
elif [[ ! -r dgclicks-chat-config.php ]]; then
  echo "Digi: no private config (dgclicks-chat-config.php) — quick answers only. See docs/assistant-setup.md." >&2
elif ! command -v docker >/dev/null 2>&1 || ! docker info >/dev/null 2>&1; then
  echo "Digi: Docker isn't running — quick answers only." >&2
else
  container="dgclicks-chat-dev-$$"
  # This container serves Digi's chat endpoint during development.
  docker run --rm -d --name "$container" -p "127.0.0.1:${PORT}:8000" \
    -e DGCLICKS_MAIL_TRANSPORT=log \
    -v "$PWD/public/api:/site/public_html:ro" \
    -v "$PWD/dgclicks-chat-config.php:/site/dgclicks-chat-config.php:ro" \
    php:8.3-cli php -S 0.0.0.0:8000 -t /site/public_html >/dev/null || container=""
  for _ in {1..40}; do ready && break; sleep 0.25; done
  if ! ready; then
    [[ -n "$container" ]] && docker stop -t 1 "$container" >/dev/null 2>&1 || true
    container=""
    echo "Digi: the PHP chat server didn't start — quick answers only." >&2
  else
    echo "Digi: live chat on port ${PORT}."
  fi
fi

if [[ "$require_chat" == true ]] && ! ready; then exit 1; fi

cleanup() { [[ -n "$container" ]] && docker stop -t 1 "$container" >/dev/null 2>&1 || true; }
trap cleanup EXIT

npx next dev "$@"
