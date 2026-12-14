import html, re, sys, pathlib

root = pathlib.Path(__file__).resolve().parents[2]
old_cwd = pathlib.Path.cwd()
import os
os.chdir(root)

NEW_DAY = "2026-12-13"
PREV_DAY = "2026-12-12"
TITLE = "December 13, 2026: What Counts as Proof"
OLD_TITLE = "December 12, 2026: Getting the Phone Mesh Honest and Unplugged"
OLD_DESC = "Yesterday was about finding out what the local phone mesh actually does when nobody is babysitting it."

src = pathlib.Path(".github/tmp/post.md").read_text(encoding="utf-8")
lines = [ln for ln in src.split("\n") if ln.strip()]
if lines[0] != "# What Counts as Proof":
    sys.exit("bad source heading: %r" % lines[0])
paras = lines[1:]
if len(paras) != 7:
    sys.exit("expected 7 paragraphs, got %d" % len(paras))

# ---- post page, built from the previous post page ----
page = pathlib.Path("blog/%s/index.html" % PREV_DAY).read_text(encoding="utf-8")
if page.count(OLD_TITLE) != 3:
    sys.exit("expected 3 title places, found %d" % page.count(OLD_TITLE))
page = page.replace(OLD_TITLE, TITLE)
if page.count(OLD_DESC) != 3:
    sys.exit("expected 3 description places, found %d" % page.count(OLD_DESC))
first_sentence = paras[0].split(". ")[0] + "."
page = page.replace(OLD_DESC, first_sentence)

if page.count("/blog/%s/" % PREV_DAY) != 2:
    sys.exit("expected canonical and og:url only, found %d" % page.count("/blog/%s/" % PREV_DAY))
page = page.replace("/blog/%s/" % PREV_DAY, "/blog/%s/" % NEW_DAY)

nav_old = 'href="/blog/2026-12-11/" class="text-accent underline decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-accent-hover">Older: Dec 11, 2026</a>'
nav_new = 'href="/blog/%s/" class="text-accent underline decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-accent-hover">Older: Dec 12, 2026</a>' % PREV_DAY
if page.count(nav_old) != 1:
    sys.exit("older link not found once")
page = page.replace(nav_old, nav_new)
if "post-%s" % PREV_DAY not in page or page.count("post-%s" % PREV_DAY) != 2:
    sys.exit("expected two previous ids")
page = page.replace("post-%s" % PREV_DAY, "post-%s" % NEW_DAY)
if page.count(">Dec 12, 2026</a>") != 1:
    sys.exit("date line not found once")
page = page.replace(">Dec 12, 2026</a>", ">Dec 13, 2026</a>")

body = "".join("            <p>%s</p>\n" % html.escape(p, quote=False) for p in paras[:-1])
body += "            <p>%s</p>" % html.escape(paras[-1], quote=False)
pat = re.compile(r'(text-prose sm:text-\[17px\] sm:leading-\[1\.7\]">\n)(.*?)(\n          </div>)', re.S)
if len(pat.findall(page)) != 1:
    sys.exit("body block not found once")
page = pat.sub(lambda m: m.group(1) + body + m.group(3), page)
if "2026-12-12" not in page or page.count("2026-12-12") != 1:
    sys.exit("previous date should survive only in the older link")

out = pathlib.Path("blog/%s" % NEW_DAY)
out.mkdir(parents=True, exist_ok=True)
(out / "index.html").write_text(page, encoding="utf-8")
print("wrote blog/%s/index.html" % NEW_DAY)

# ---- blog index row ----
bi_path = pathlib.Path("blog/index.html")
bi = bi_path.read_text(encoding="utf-8")
row = ('        <article id="post-%s" class="border-t border-line pt-8">\n'
       '          <p class="font-mono text-[12px] tracking-[-0.01em] text-muted"><a href="/blog/%s/" class="hit-y transition-colors hover:text-ink">Dec 13, 2026</a></p>\n'
       '          <h2 class="mt-2 max-w-[34ch] text-[22px] leading-[1.25] font-semibold tracking-[-0.01em] text-ink sm:text-[26px]">\n'
       '            <a href="/blog/%s/" class="transition-colors hover:text-accent">%s</a>\n'
       '          </h2>\n'
       '        </article>\n') % (NEW_DAY, NEW_DAY, NEW_DAY, TITLE)
marker = "        <!-- POSTS:ALL:START -->\n"
if bi.count(marker) != 1 or "post-%s" % NEW_DAY in bi:
    sys.exit("blog index marker problem")
bi_path.write_text(bi.replace(marker, marker + row, 1), encoding="utf-8")
print("wrote blog/index.html row")

# ---- home page latest block ----
hp_path = pathlib.Path("index.html")
hp = hp_path.read_text(encoding="utf-8")
start = "<!-- POSTS:LATEST:START -->"
end = "<!-- POSTS:LATEST:END -->"
new_block = """<!-- POSTS:LATEST:START -->
        <article class="mt-6">
          <p class="font-mono text-[12px] tracking-[-0.01em] text-muted">Dec 13, 2026</p>
          <h3 class="mt-2 max-w-[34ch] text-[32px] leading-[1.1] font-bold tracking-[-0.01em] text-ink sm:text-[46px] sm:leading-[1.06]">
            <a href="/blog/2026-12-13/" class="transition-colors hover:text-accent">%s</a>
          </h3>
          <div class="t50-measure mt-4 space-y-4 text-[16.5px] leading-[1.65] text-prose sm:text-[17px] sm:leading-[1.7]">
            <p>%s</p>
          </div>
          <p class="mt-4 text-[16.5px] leading-[1.65] sm:text-[17px] sm:leading-[1.7]">
            <a
              href="/blog/2026-12-13/"
              class="text-accent underline decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-accent-hover"
              >Read the full post</a
            >
          </p>
        </article>
        """ % (TITLE, html.escape(paras[0], quote=False))
if hp.count(start) != 1 or hp.count(end) != 1:
    sys.exit("home page markers missing")
hp = re.sub(re.escape(start) + r".*?" + re.escape(end), lambda m: new_block + end, hp, count=1, flags=re.S)
hp_path.write_text(hp, encoding="utf-8")
print("wrote index.html latest block")

# ---- feed item ----
feed_path = pathlib.Path("feed.xml")
feed = feed_path.read_text(encoding="utf-8")
plain = "".join("<p>%s</p>" % p for p in paras)
desc = plain.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
item = ('    <item>\n'
        '      <title>%s</title>\n'
        '      <link>https://connortrue.github.io/blog/%s/</link>\n'
        '      <guid isPermaLink="false">https://connortrue.github.io/blog/#post-%s</guid>\n'
        '      <pubDate>Sun, 13 Dec 2026 00:00:00 GMT</pubDate>\n'
        '      <description>%s</description>\n'
        '    </item>\n') % (TITLE, NEW_DAY, NEW_DAY, desc)
old_build = "    <lastBuildDate>Sat, 12 Dec 2026 00:00:00 GMT</lastBuildDate>\n"
if feed.count(old_build) != 1 or "post-%s" % NEW_DAY in feed:
    sys.exit("feed anchor problem")
feed = feed.replace(old_build, "    <lastBuildDate>Sun, 13 Dec 2026 00:00:00 GMT</lastBuildDate>\n" + item, 1)
feed_path.write_text(feed, encoding="utf-8")
print("wrote feed.xml item")

# ---- sitemap ----
sm_path = pathlib.Path("sitemap.xml")
sm = sm_path.read_text(encoding="utf-8")
old_blog = "    <loc>https://connortrue.github.io/blog/</loc>\n    <lastmod>2026-12-12</lastmod>"
if sm.count(old_blog) != 1:
    sys.exit("sitemap blog entry problem")
sm = sm.replace(old_blog, "    <loc>https://connortrue.github.io/blog/</loc>\n    <lastmod>2026-12-13</lastmod>")
entry = ("  <url>\n"
         "    <loc>https://connortrue.github.io/blog/%s/</loc>\n"
         "    <lastmod>%s</lastmod>\n"
         "    <changefreq>monthly</changefreq>\n"
         "    <priority>0.7</priority>\n"
         "  </url>\n") % (NEW_DAY, NEW_DAY)
anchor = "  <url>\n    <loc>https://connortrue.github.io/blog/%s/</loc>" % PREV_DAY
if sm.count(anchor) != 1:
    sys.exit("sitemap previous entry problem")
sm_path.write_text(sm.replace(anchor, entry + anchor, 1), encoding="utf-8")
print("wrote sitemap.xml entry")
print("done")
