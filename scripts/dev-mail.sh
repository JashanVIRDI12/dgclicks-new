#!/usr/bin/env bash
# `npm run dev:mail`: open the latest enquiry saved by the dev server.
# In development contact.php keeps each email as an .eml file inside the
# PHP container (see scripts/dev-chat.sh) instead of sending it; this
# copies the newest one out and opens it in your mail app.
set -euo pipefail

container=$(docker ps --filter "publish=8767" --format '{{.Names}}' 2>/dev/null | head -1 || true)
if [[ -z "$container" ]]; then
  echo "No dev PHP container on port 8767 — start the site with \`npm run dev\` first." >&2
  exit 1
fi
latest=$(docker exec "$container" sh -c 'ls -t /tmp/dgclicks-mail/*.eml 2>/dev/null | head -1' || true)
if [[ -z "$latest" ]]; then
  echo "No enquiries saved yet — send one from http://localhost:3000/contact/ (or :3001)." >&2
  exit 1
fi
out="${TMPDIR:-/tmp}"; out="${out%/}/dgclicks-mail"
mkdir -p "$out"
docker cp "$container:$latest" "$out/" >/dev/null
file="$out/$(basename "$latest")"
echo "Saved enquiry: $file"
if command -v open >/dev/null 2>&1; then open "$file"; fi
