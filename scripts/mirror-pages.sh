#!/usr/bin/env bash
# Mirror the personal site into connortrue/connortrue.github.io.
#
# The site's own build is the source of truth. If this script sits in a project
# whose build output exists (dist/, or dist/client/ for a Vite build), that output
# is copied. Otherwise the copy already serving at SITE_URL is copied, so the
# mirror can still be refreshed from a folder that has no source in it.
#
# Auth: git needs write access to the repo — GITHUB_TOKEN in the environment,
# or `gh auth login` / a credential helper.
#
# Usage: scripts/mirror-pages.sh
#   GITHUB_TOKEN=...            (a token with contents: write)
#   SITE_URL=https://connortrue.freebuff.site
#   ORIGIN=https://connortrue.github.io
#   REPO=connortrue/connortrue.github.io
#   BRANCH=main
set -euo pipefail

SITE_URL="${SITE_URL:-https://connortrue.freebuff.site}"
ORIGIN="${ORIGIN:-https://connortrue.github.io}"
REPO="${REPO:-connortrue/connortrue.github.io}"
BRANCH="${BRANCH:-main}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
out="$work/site"

build=""
if [ -f "$ROOT/dist/index.html" ]; then
  build="$ROOT/dist"
elif [ -f "$ROOT/dist/client/index.html" ]; then
  build="$ROOT/dist/client"
fi

if [ -n "$build" ]; then
  echo "Using the build in $build"
  mkdir -p "$out"
  cp -R "$build/." "$out/"
else
  echo "No build output in $ROOT; copying the deployed output from $SITE_URL"
  mkdir -p "$out/blog" "$out/projects" "$out/assets"
  for path in index.html blog/index.html projects/index.html \
    feed.xml sitemap.xml robots.txt og.png favicon.svg; do
    curl -fsSL "$SITE_URL/$path" -o "$out/$path"
  done
  css="$(grep -o '/assets/styles-[^"]*\.css' "$out/index.html" | head -1)"
  if [ -z "$css" ]; then
    echo "No stylesheet link on the home page; is $SITE_URL up?" >&2
    exit 1
  fi
  curl -fsSL "$SITE_URL$css" -o "$out/${css#/}"
fi

# Canonical, share-card, feed, sitemap and robots links point at the mirror.
grep -rl --include='*.html' --include='*.xml' --include='*.txt' "$SITE_URL/" "$out" |
  xargs -r sed -i "s|$SITE_URL/|$ORIGIN/|g"

# The GoatCounter gate must name this host. The stats site was moved to the
# GitHub site on Dec 6, 2026, so the mirror counts and the freebuff copy does
# not. The source still carries the freebuff hostname; this is what fixes it on
# every mirror until the source is changed too.
origin_host="${ORIGIN#*://}"
origin_host="${origin_host%%/*}"
grep -rl --include='*.html' "location.hostname ===" "$out" |
  xargs -r sed -i -E "s|location\.hostname === '[^']*'|location.hostname === '${origin_host}'|g"

if [ -n "${GITHUB_TOKEN:-}" ]; then
  remote="https://x-access-token:$GITHUB_TOKEN@github.com/$REPO.git"
else
  remote="https://github.com/$REPO.git"
fi
git clone --quiet --depth 1 --branch "$BRANCH" "$remote" "$work/repo"
cd "$work/repo"
# A new build hashes the stylesheet differently; drop the old ones so they
# do not pile up in the repo.
find assets -maxdepth 1 -name 'styles-*.css' -delete 2>/dev/null || true
cp -R "$out/." .

if [ -z "$(git status --porcelain)" ]; then
  echo "Already matches $SITE_URL; nothing to push."
  exit 0
fi

git add -A
git commit -m "Mirror $SITE_URL"
if ! git push --quiet origin "$BRANCH"; then
  echo "Push failed: set GITHUB_TOKEN (contents: write) or run gh auth login." >&2
  exit 1
fi
echo "Pushed. GitHub Pages rebuilds on its own; check $ORIGIN in a minute."
