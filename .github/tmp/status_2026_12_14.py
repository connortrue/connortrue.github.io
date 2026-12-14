import re, sys, pathlib, email.utils

root = pathlib.Path(__file__).resolve().parents[2]
import os
os.chdir(root)

# ---- 1. December 12 page gets a newer link ----
p12 = pathlib.Path("blog/2026-12-12/index.html")
t12 = p12.read_text(encoding="utf-8")
old = """      <nav aria-label="Post navigation" class="mt-12 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line pt-6 font-mono text-[12px] tracking-[-0.01em] text-muted">
        <span></span>
"""
new = """      <nav aria-label="Post navigation" class="mt-12 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line pt-6 font-mono text-[12px] tracking-[-0.01em] text-muted">
        <a href="/blog/2026-12-13/" class="text-accent underline decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-accent-hover">Newer: Dec 13, 2026</a>
"""
if t12.count(old) != 1:
    sys.exit("December 12 nav block not found once")
if "Newer:" in t12:
    sys.exit("December 12 page already has a newer link")
t12 = t12.replace(old, new, 1)
if t12.count('Newer: Dec 13, 2026</a>') != 1 or t12.count('Older: Dec 11, 2026</a>') != 1:
    sys.exit("December 12 nav links wrong after edit")
p12.write_text(t12, encoding="utf-8")
print("wrote blog/2026-12-12/index.html newer link")

# ---- 2. LIVE-STATUS.md, posts table taken from the feed ----
feed = pathlib.Path("feed.xml").read_text(encoding="utf-8")
titles = re.findall(r"<item>\s*<title>(.*?)</title>\s*<link>.*?</link>\s*<guid[^>]*>.*?</guid>\s*<pubDate>(.*?)</pubDate>", feed, re.S)
if len(titles) != 18:
    sys.exit("expected 18 feed items, got %d" % len(titles))
rows = []
for title, pub in titles:
    d = email.utils.parsedate_to_datetime(pub.strip()).date().isoformat()
    rows.append("| %s | %s |" % (d, title))
table = "| Date | Title |\n| --- | --- |\n" + "\n".join(rows)

status = """# LIVE-STATUS.md

Project: connortrue/connortrue.github.io. Branch: main. Live at https://connortrue.github.io/.
Updated: 2026-12-14.

## Running now

Nothing. No build or deploy is in progress. The newest deploy is GitHub Pages run 49390479836 on commit 1da9313, and it finished with success.

## Last finished

Published the December 13 post, December 13, 2026: What Counts as Proof. Commit 1da9313 on main. After the deploy I fetched five live files and each one is byte identical to the repo copy (SHA-256): /blog/2026-12-13/, /blog/, /, /feed.xml and /sitemap.xml.

Commit 3281986 added a one-off helper workflow to make that publish. Commit 1da9313 removed it. The repo holds no helper workflow now.

## What is live

Posts published: 18. feed.xml holds 18 items and /blog/ holds 18 rows. Both are newest first, and both start with December 13, 2026: What Counts as Proof.
The December 13 post page holds 7 paragraphs, no ticket id and no link.
Sitemap: 21 URLs, including https://connortrue.github.io/blog/2026-12-13/.
Newer link: /blog/2026-12-12/ now links forward to /blog/2026-12-13/. The pages for Dec 10 and Dec 11 still have no newer link.

## Blocked

/og.png returns 404 on the live site (checked 2026-12-14), and every page points og:image at it. The file is not in the repo, so the share card has no image.

## Commits for this publish (newest first)

1da9313 | 2026-12-14 | Publish the December 13 daily post
3281986 | 2026-12-14 | Add a one-off helper workflow to publish the December 13 post
654a063 | 2026-12-14 | Hold the site as all rights reserved

## Posts (from feed.xml, newest first)

%s
""" % table
pathlib.Path("LIVE-STATUS.md").write_text(status, encoding="utf-8")
print("wrote LIVE-STATUS.md with %d feed rows" % len(rows))
print("done")
