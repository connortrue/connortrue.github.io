import pathlib

NEW = "December 9, 2026: Testing Five Small Models, Growing the Bench, and Pulling Back an Unverified Score"

edits = {
    "blog/2026-12-09/index.html": [
        ("<title>December 9, 2026 - Connor</title>",
         "<title>" + NEW + " - Connor</title>"),
        ('property="og:title" content="December 9, 2026 - Connor"',
         'property="og:title" content="' + NEW + ' - Connor"'),
        (">\n            December 9, 2026\n          </h2>",
         ">\n            " + NEW + "\n          </h2>"),
    ],
    "blog/index.html": [
        ('<a href="/blog/2026-12-09/" class="transition-colors hover:text-accent">December 9, 2026</a>',
         '<a href="/blog/2026-12-09/" class="transition-colors hover:text-accent">' + NEW + '</a>'),
    ],
    "feed.xml": [
        ("<title>December 9, 2026</title>", "<title>" + NEW + "</title>"),
    ],
}

for path, pairs in edits.items():
    p = pathlib.Path(path)
    t = p.read_text(encoding="utf-8")
    for old, new in pairs:
        n = t.count(old)
        assert n == 1, (path, old[:40], n)
        t = t.replace(old, new)
    p.write_text(t, encoding="utf-8")
    print("patched", path, len(t.encode()))
print("ok")
