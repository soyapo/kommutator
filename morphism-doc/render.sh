#!/usr/bin/env bash
# Build morphism.html and print morphism.pdf with a headless Chromium browser.
set -euo pipefail
cd "$(dirname "$0")"
node build.js
BROWSER=""
for cand in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" "/Applications/Chromium.app/Contents/MacOS/Chromium"; do
  [ -x "$cand" ] && { BROWSER="$cand"; break; }
done
[ -n "$BROWSER" ] || { echo "No Chromium-based browser found" >&2; exit 1; }
PROFILE="$(mktemp -d)"; trap 'rm -rf "$PROFILE"' EXIT
"$BROWSER" --headless=new --disable-gpu --no-first-run --no-default-browser-check --user-data-dir="$PROFILE" \
  --virtual-time-budget=10000 --run-all-compositor-stages-before-draw --no-pdf-header-footer \
  --print-to-pdf="$PWD/morphism.pdf" "file://$PWD/morphism.html" 2>/dev/null
echo "wrote $PWD/morphism.pdf"
