#!/usr/bin/env bash
# Downloads one logo per listing domain into public/logos/<domain>.webp.
# Run from the repo root:  bash scripts/fetch-logos.sh
# Needs network access to icon.horse (and icons.duckduckgo.com as a fallback).
# Domains that already have a logo are skipped, so it's safe to re-run after
# adding listings. src/lib/logos.ts is regenerated at the end.
set -euo pipefail
cd "$(dirname "$0")/.."
RAW=$(mktemp -d)
mkdir -p public/logos
bun scripts/list-logo-domains.ts > "$RAW/domains.txt"

fetch_one() {
  d="$1"; raw="$2"
  [ -f "public/logos/$d.webp" ] && return 0
  # icon.horse marks a made-up letter icon with X-Icon-Fallback: true; skip those.
  hdr=$(curl -s -L --max-time 20 -D - -o "$raw/$d.img" "https://icon.horse/icon/$d" || true)
  if echo "$hdr" | grep -qi '^x-icon-fallback: *true' || [ ! -s "$raw/$d.img" ]; then
    rm -f "$raw/$d.img"
    code=$(curl -s -L --max-time 20 -o "$raw/$d.img" -w '%{http_code}' "https://icons.duckduckgo.com/ip3/$d.ico" || true)
    [ "$code" = "200" ] || rm -f "$raw/$d.img"
  fi
}
export -f fetch_one
xargs -P 8 -I{} bash -c 'fetch_one "$@"' _ {} "$RAW" < "$RAW/domains.txt"

python3 scripts/convert-logos.py "$RAW"
bun scripts/write-logo-index.ts
