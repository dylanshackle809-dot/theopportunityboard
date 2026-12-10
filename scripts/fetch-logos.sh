#!/usr/bin/env bash
# Downloads one logo per listing domain into public/logos/<domain>.webp.
# Run from the repo root:  bash scripts/fetch-logos.sh
# Needs network access to icon.horse (and icons.duckduckgo.com as a fallback),
# then to each organization's own website, then to Google's favicon cache, for
# any that are still missing.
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

# Second pass: for domains the icon services couldn't cover, take the icon the
# organization publishes on its own website.
RAW2=$(mktemp -d)
while read -r d; do [ -f "public/logos/$d.webp" ] || echo "$d"; done < "$RAW/domains.txt" > "$RAW2/todo.txt"
python3 -I scripts/fetch-site-icons.py "$RAW2" "$RAW2/todo.txt"
python3 scripts/convert-logos.py "$RAW2"

# Third pass: Google's favicon cache, for sites that block us but not Google.
# It answers 404 when it has no real icon, so a bare globe never sneaks in.
RAW3=$(mktemp -d)
google_one() {
  d="$1"; raw="$2"
  [ -f "public/logos/$d.webp" ] && return 0
  code=$(curl -s -L --max-time 20 -o "$raw/$d.img" -w '%{http_code}' \
    "https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://$d&size=128" || true)
  [ "$code" = "200" ] || rm -f "$raw/$d.img"
}
export -f google_one
xargs -P 8 -I{} bash -c 'google_one "$@"' _ {} "$RAW3" < "$RAW/domains.txt"
python3 scripts/convert-logos.py "$RAW3"
bun scripts/write-logo-index.ts
