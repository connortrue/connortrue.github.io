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

## Kept from the earlier hand-written version

`posts/` still holds the Markdown originals and standalone pages from the first
version of this site; the mirror leaves them in place. That version's home page
said longer pieces are canonical on Hashnode and that this site was the Markdown
backup and portfolio — kept here so the note survives.
