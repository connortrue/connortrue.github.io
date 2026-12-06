# connortrue.github.io

This is the primary copy of the site, served at the domain root: the home page,
`/blog/` (10 posts), `/projects/`, `/feed.xml`, `/sitemap.xml`, `/robots.txt`, and
a `404.html` that GitHub Pages serves for a missing path. Static HTML and one
stylesheet, no client JavaScript bundle.

The freebuff deployment at [connortrue.freebuff.site](https://connortrue.freebuff.site)
stays up as the secondary copy.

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

## Still owned by the site

The freebuff copy still names its own origin in its feed, sitemap, share card and
robots until its source carries a canonical pointing here, and the `qwen-tests`
entry on the shipped page has no link yet. Both are edits to the site project
("Connor — one-page site"), so they need that source on the machine that builds it.
Until then each host names itself, which is consistent, just not canonical.

## Removed: the first hand-written posts

The repo's first version kept its posts in `posts/` and a plain list on the home
page. Those pages were removed on Dec 6, 2026, because they were less redacted
than the current blog (model tags, mesh names, exact command counts) and the
mirror had made them reachable at this domain. Nothing on the site links to them
any more. Their text exists in the site's own Drive folder, not here.
