# connortrue.github.io

This is the primary copy of the site, served at the domain root: the home page,
`/blog/` (10 posts), `/projects/`, `/feed.xml`, `/sitemap.xml`, `/robots.txt`, and
a `404.html` that GitHub Pages serves for a missing path. Static HTML and one
stylesheet, no client JavaScript bundle.

The freebuff deployment at [connortrue.freebuff.site](https://connortrue.freebuff.site)
is the secondary copy. Each host names itself in its feed, sitemap, share card and
robots by design: a visitor who has the freebuff link stays on that version and its
servers. There is deliberately no canonical tag pointing one host at the other.

## Known gap

`/og.png` is not in this repo yet, so link previews for this host have no share
card. That is accepted for now (Dec 6, 2026): the pages themselves are complete.
Adding it is a single push of the 57 KB PNG, not a site change.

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

One edit on the shipped page needs the site's source: the `qwen-tests` entry has
no link yet, and the proof link to
[local-ai-mesh-benchmarks](https://github.com/connortrue/local-ai-mesh-benchmarks)
belongs there. That is an edit to the site project ("Connor — one-page site"), so
it needs that source on the machine that builds it.

## Removed: the first hand-written posts

The repo's first version kept its posts in `posts/` and a plain list on the home
page. Those pages were removed on Dec 6, 2026, because they were less redacted
than the current blog (model tags, mesh names, exact command counts) and the
mirror had made them reachable at this domain. Nothing on the site links to them
any more. Their text exists in the site's own Drive folder, not here.
