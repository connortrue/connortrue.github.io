# connortrue.github.io

This is the primary copy of the site, served at the domain root: the home page,
`/blog/` (three weekly recap posts, one per page at `/blog/YYYY-MM-DD-weekly/`; `/blog/` is the index),
`/projects/`, `/feed.xml`, `/sitemap.xml`, `/robots.txt`, and a `404.html` that
GitHub Pages serves for a missing path. Static HTML and one stylesheet, no
client JavaScript bundle.

The freebuff deployment at [connortrue.freebuff.site](https://connortrue.freebuff.site)
is the secondary copy. Each host names itself in its feed, sitemap, share card and
robots by design: a visitor who has the freebuff link stays on that version and its
servers. There is deliberately no canonical tag pointing one host at the other.

## Known gap

`/og.png` is not in this repo yet, so link previews for this host have no share
card. That is accepted for now (Dec 6, 2026): the pages themselves are complete.
Adding it is a single push of the 57 KB PNG, not a site change.

## Analytics

GoatCounter (`connortrue.goatcounter.com`) points at this host as of Dec 6, 2026.
The tracking script is gated on `location.hostname === 'connortrue.github.io'`,
so only this copy is counted and preview visits stay out of the stats. The site
source still carries the freebuff hostname; `scripts/mirror-pages.sh` rewrites
the gate to this host on every mirror, so a rebuild cannot silently kill
analytics. The same line needs changing in the source when it is reachable.

## Refresh it

From the site project, run:

```sh
scripts/mirror-pages.sh
```

It copies the build output, or the deployed pages when no build is present,
rewrites the origin in the share card, feed, sitemap and robots links, then
commits and pushes to `main`. GitHub Pages rebuilds on its own. It needs git
access to this repo (`gh auth login`, a credential helper, or `GITHUB_TOKEN`).

The mirror script keeps each host's own origin when it copies: this host says
`connortrue.github.io`, the freebuff copy says `connortrue.freebuff.site`. Do not
normalise the two.

## Still owned by the site

Two edits exist only in this copy and need the site's source: the GoatCounter
host gate, and the `qwen-tests` entry's link to
[local-ai-mesh-benchmarks](https://github.com/connortrue/local-ai-mesh-benchmarks).
Both are edits to the site project ("Connor — one-page site"), so they need that
source on the machine that builds it. The mirror script now reapplies the
GoatCounter gate, but not the results link.

## Removed: the first hand-written posts

The repo's first version kept its posts in `posts/` and a plain list on the home
page. Those pages were removed on Dec 6, 2026, because they were less redacted
than the current blog (model tags, mesh names, exact command counts) and the
mirror had made them reachable at this domain. Nothing on the site links to them
any more. Their text exists in the site's own Drive folder, not here.
