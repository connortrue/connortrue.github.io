# AI codebase map: Personal Site (connortrue.github.io)

Read this file first in a fresh chat. Rebuild it from disk after each merge to main.

## Snapshot

- Branch: `main`
- Commit: `cca9cc8` (2026-12-24T10:56:32-06:00)

## Tech stack

- Static HTML, one stylesheet (`assets/styles-*.css`), no client JavaScript bundle
- Bash and Python 3 standard-library checks in `scripts/`
- GitHub Pages serves the repo root; secondary mirror host is separate

## Build and test commands

- `scripts/check-site.sh` — site checks without Pillow (Python stdlib); exit 0 only if all pass
- `scripts/build-go-pages.sh` — rebuild the `/go/` redirect pages
- `scripts/mirror-pages.sh` — mirror build/deployed pages to the secondary host (needs git auth)

## Directory tree

```text
├── .nojekyll
├── 404.html
├── AGENTS.md
├── AI_CODEBASE_MAP.md
├── LICENSE
├── LIVE-STATUS.md
├── README.md
├── favicon.svg
├── feed.xml
├── index.html
├── og.png
├── robots.txt
├── sitemap.xml
├── ai-privacy/
│   └── index.html
├── assets/
│   └── styles-DrYCatp7.css
├── blog/
│   ├── index.html
│   ├── 2026-11-27-weekly/
│   │   └── index.html
│   ├── 2026-12-04-weekly/
│   │   └── index.html
│   ├── 2026-12-11-weekly/
│   │   └── index.html
│   └── 2026-12-15-weekly/
│       └── index.html
├── go/
│   ├── refs.txt
│   ├── discord/
│   │   └── index.html
│   ├── hashnode/
│   │   └── index.html
│   ├── linkedin/
│   │   └── index.html
│   └── resume/
│       └── index.html
├── projects/
│   └── index.html
└── scripts/
    ├── build-ai-map.py
    ├── build-go-pages.sh
    ├── check-site.sh
    └── mirror-pages.sh
```

## Entry points and routes

- `/` — `index.html` home page
- `/blog/` — `blog/index.html` index; weekly posts at `/blog/YYYY-MM-DD-weekly/`
- `/projects/` — `projects/index.html` projects list
- `/ai-privacy/` — `ai-privacy/index.html` public AI privacy page
- `/go/discord/, /go/hashnode/, /go/linkedin/, /go/resume/` — `go/*/index.html` redirect pages
- `/feed.xml, /sitemap.xml, /robots.txt, /og.png, /404.html` — feed, sitemap, robots, share card and missing-page page

## Key files: imports and users

- `index.html` — home page and weekly writing excerpts. imports: none. used by: `scripts/build-go-pages.sh`, `scripts/check-site.sh`, `scripts/mirror-pages.sh`.
- `projects/index.html` — projects list and public test-build links. imports: none. used by: `scripts/build-go-pages.sh`, `scripts/check-site.sh`, `scripts/mirror-pages.sh`.
- `blog/index.html` — blog index. imports: none. used by: `scripts/build-go-pages.sh`, `scripts/check-site.sh`, `scripts/mirror-pages.sh`.
- `blog/2026-12-15-weekly/index.html` — latest weekly recap (2026-12-15). imports: none. used by: `scripts/build-go-pages.sh`, `scripts/check-site.sh`, `scripts/mirror-pages.sh`.
- `ai-privacy/index.html` — AI privacy page (CC BY 4.0 writing). imports: none. used by: `scripts/build-go-pages.sh`, `scripts/check-site.sh`, `scripts/mirror-pages.sh`.
- `feed.xml` — Atom/RSS feed for the weekly posts. imports: none. used by: `LIVE-STATUS.md`, `README.md`, `ai-privacy/index.html`, `blog/2026-11-27-weekly/index.html`, `blog/2026-12-04-weekly/index.html`, `blog/2026-12-11-weekly/index.html`, `blog/2026-12-15-weekly/index.html`, `blog/index.html`.
- `sitemap.xml` — sitemap URLs and lastmod dates. imports: none. used by: `README.md`, `robots.txt`, `scripts/build-go-pages.sh`, `scripts/check-site.sh`, `scripts/mirror-pages.sh`.
- `robots.txt` — crawler rules. imports: none. used by: `README.md`, `scripts/mirror-pages.sh`.
- `scripts/check-site.sh` — stdlib site checks including the og.png label reader. imports: none. used by: nothing else found.
- `scripts/build-go-pages.sh` — generates the go redirect pages. imports: none. used by: `go/refs.txt`.
- `scripts/mirror-pages.sh` — copies and rewrites the secondary host. imports: none. used by: `README.md`.
- `README.md` — host, licence and mirror rules. imports: none. used by: `scripts/check-site.sh`.
- `LIVE-STATUS.md` — what is live and what is blocked. imports: none. used by: `scripts/check-site.sh`.

## Recent git context

Latest 12 commits on `main`:

```text
cca9cc8 2026-12-24 Merge branch 't413-site-scope' into main
9b01610 2026-12-23 T-413: restore the 11 Dec dates in the feed and sitemap
794149a 2026-12-23 Fix Meta AI objection form wording and stale licence line
1257c7f 2026-12-23 Add the AI privacy page to the feed
40b6ad9 2026-12-23 Link the AI privacy page from the projects page
88ac176 2026-12-23 Add the /ai-privacy/ page
fd83371 2026-12-23 Add public AI privacy page at /ai-privacy/ and extend the CC BY 4.0 licence to it
32a59e6 2026-12-23 Apply approved site copy edits for the Duck.ai audit
0615d42 2026-12-22 Add the signed test builds line to the home page games section
d8164b5 2026-12-22 Show signed test builds, the audit line and the GitHub link on the projects page
849d745 2026-12-22 Publish the weekly recap for December 15 to 21, 2026
33cfe06 2026-12-20 Merge branch 't413-site-scope' into main
```
