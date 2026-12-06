# connortrue.github.io

A mirror of [connortrue.freebuff.site](https://connortrue.freebuff.site), served
at the domain root: the home page, `/blog/` (10 posts), `/projects/`, `/feed.xml`,
`/sitemap.xml`, `/robots.txt`, `/og.png`, and a `404.html` that GitHub Pages
serves for a missing path. Static HTML and one stylesheet, no client JavaScript
bundle. The freebuff deployment is still the primary copy and is not touched here.

## Refresh it

From the site project, run:

```sh
scripts/mirror-pages.sh
```

It copies the build output, or the deployed pages when no build is present,
rewrites the origin in the share card, feed, sitemap and robots links, then
commits and pushes to `main`. GitHub Pages rebuilds on its own. It needs git
access to this repo (`gh auth login`, a credential helper, or `GITHUB_TOKEN`).

## Removed: the first hand-written posts

The repo's first version kept its posts in `posts/` and a plain list on the home
page. Those pages were removed on Dec 6, 2026, because they were less redacted
than the current blog (model tags, mesh names, exact command counts) and the
mirror had made them reachable at this domain. Nothing on the site links to them
any more. Their text exists in the site's own Drive folder, not here.
