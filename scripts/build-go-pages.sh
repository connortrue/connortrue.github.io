#!/usr/bin/env bash
# Build the short /go/ redirect pages from go/refs.txt.
#
# One line per place in go/refs.txt. A line is "slug", or "slug ref" when the
# campaign ref should differ from the slug. Each line writes go/<slug>/index.html,
# which sends the browser to /?ref=<ref> on this same host.
#
# These pages are noindex and nofollow on purpose. They are not in sitemap.xml
# or feed.xml and they must not be added there.
#
# Usage: scripts/build-go-pages.sh          (write the pages)
#        scripts/build-go-pages.sh --check  (write nothing, fail if stale)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REFS="$ROOT/go/refs.txt"
check=0
[ "${1:-}" = "--check" ] && check=1

[ -f "$REFS" ] || { echo "Missing $REFS" >&2; exit 1; }

stale=0
written=0

page() {
  local slug="$1" ref="$2"
  cat <<HTML
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <title>Redirecting - Connor</title>
    <meta http-equiv="refresh" content="0; url=/?ref=${ref}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <script>
      // Tag the visit, then go. The path is relative to this host, so every
      // copy of the site keeps its own home page.
      location.replace('/?ref=${ref}')
    </script>
    <style>
      :root { color-scheme: light dark }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
        background: #ffffff;
        color: #18181b;
        font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
        line-height: 1.6;
      }
      main { max-width: 34ch }
      h1 { margin: 0 0 12px; font-size: 20px; line-height: 1.25; letter-spacing: -0.01em }
      p { margin: 0 0 16px; font-size: 16px; color: #52525b }
      a { color: #1d4ed8; text-decoration: underline; text-underline-offset: 3px }
      a:hover { color: #1e40af }
      @media (prefers-color-scheme: dark) {
        body { background: #0b0b0d; color: #f4f4f5 }
        p { color: #a1a1aa }
        a { color: #93b4ff }
        a:hover { color: #c7d6ff }
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Going to the home page</h1>
      <p>
        This short link tags the visit as <code>${ref}</code>. If the page does not move on its own, use the link below.
      </p>
      <p><a href="/?ref=${ref}">Continue to the home page</a></p>
    </main>
  </body>
</html>
HTML
}

while read -r slug ref _; do
  case "${slug:-}" in '' | '#'*) continue ;; esac
  ref="${ref:-$slug}"
  if ! printf '%s' "$slug" | grep -Eq '^[a-z0-9][a-z0-9-]*$'; then
    echo "Bad slug in go/refs.txt: $slug" >&2
    exit 1
  fi
  if ! printf '%s' "$ref" | grep -Eq '^[A-Za-z0-9._~-]+$'; then
    echo "Bad ref in go/refs.txt: $ref" >&2
    exit 1
  fi
  dir="$ROOT/go/$slug"
  out="$dir/index.html"
  if [ "$check" = 1 ]; then
    if [ ! -f "$out" ] || ! diff -q <(page "$slug" "$ref") "$out" >/dev/null; then
      echo "Stale or missing: go/$slug/index.html" >&2
      stale=1
    fi
    continue
  fi
  mkdir -p "$dir"
  page "$slug" "$ref" >"$out"
  written=$((written + 1))
done <"$REFS"

if [ "$check" = 1 ]; then
  [ "$stale" = 0 ] || exit 1
  echo "go/ pages match go/refs.txt"
  exit 0
fi

# Drop pages for places that are no longer listed.
for dir in "$ROOT"/go/*/; do
  [ -f "$dir/index.html" ] || continue
  slug="$(basename "$dir")"
  grep -qE "^${slug}([[:space:]]|$)" "$REFS" || { rm -rf "$dir"; echo "Removed go/$slug/"; }
done

echo "Wrote $written page(s) from go/refs.txt"
