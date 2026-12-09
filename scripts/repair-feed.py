#!/usr/bin/env python3
"""One-off repair: take feed.xml from the last good commit and prepend the
December 8 post, built from its own page. Safe to run more than once."""

import html
import pathlib
import re
import subprocess
import sys

GOOD_COMMIT = "738bf485473c1cc3d5b698c34a5b5487a67be8f6"
POST_ID = "post-2026-12-08"
FEED = pathlib.Path("feed.xml")
PAGE = pathlib.Path("blog/2026-12-08/index.html")

feed = subprocess.run(
    ["git", "show", f"{GOOD_COMMIT}:feed.xml"],
    capture_output=True,
    text=True,
    check=True,
).stdout

if POST_ID in feed:
    print("feed already has the post, nothing to do")
    sys.exit(0)

page = PAGE.read_text(encoding="utf-8")
body = re.search(r'<div class="mt-4 max-w-\[62ch\][^"]*">\n(.*?)\n          </div>', page, re.S).group(1)
body = "\n".join(line.strip() for line in body.split("\n")).replace("\n", "")

item = (
    "    <item>\n"
    "      <title>December 8, 2026</title>\n"
    "      <link>https://connortrue.github.io/blog/2026-12-08/</link>\n"
    f'      <guid isPermaLink="false">https://connortrue.github.io/blog/#{POST_ID}</guid>\n'
    "      <pubDate>Tue, 08 Dec 2026 00:00:00 GMT</pubDate>\n"
    f"      <description>{html.escape(body, quote=False)}</description>\n"
    "    </item>\n"
)

feed = feed.replace(
    "<lastBuildDate>Mon, 07 Dec 2026 00:00:00 GMT</lastBuildDate>",
    "<lastBuildDate>Tue, 08 Dec 2026 00:00:00 GMT</lastBuildDate>",
    1,
)
feed = feed.replace("    <item>\n", item + "    <item>\n", 1)
FEED.write_text(feed, encoding="utf-8")
print(f"feed rebuilt, {len(feed)} bytes")
