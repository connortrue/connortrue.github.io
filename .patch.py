import pathlib

NEW = "December 10, 2026: Fixing the Battle Loop, Measuring Real Progress, and Catching a Poisoned Rule"

edits = {
    "blog/2026-12-10/index.html": [
        ("<title>December 10, 2026 - Connor</title>",
         "<title>" + NEW + " - Connor</title>"),
        ('property="og:title" content="December 10, 2026 - Connor"',
         'property="og:title" content="' + NEW + ' - Connor"'),
        (">\n            December 10, 2026\n          </h2>",
         ">\n            " + NEW + "\n          </h2>"),
    ],
    "index.html": [
        ('<a href="/blog/2026-12-10/" class="transition-colors hover:text-accent">December 10, 2026</a>',
         '<a href="/blog/2026-12-10/" class="transition-colors hover:text-accent">' + NEW + '</a>'),
    ],
    "blog/index.html": [
        ('<a href="/blog/2026-12-10/" class="transition-colors hover:text-accent">December 10, 2026</a>',
         '<a href="/blog/2026-12-10/" class="transition-colors hover:text-accent">' + NEW + '</a>'),
    ],
    "feed.xml": [
        ("<title>December 10, 2026</title>", "<title>" + NEW + "</title>"),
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
