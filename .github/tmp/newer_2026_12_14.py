import os, sys, pathlib

root = pathlib.Path(__file__).resolve().parents[2]
os.chdir(root)

NAV = '      <nav aria-label="Post navigation" class="mt-12 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line pt-6 font-mono text-[12px] tracking-[-0.01em] text-muted">\n'
SPAN = "        <span></span>\n"
LINK = '        <a href="/blog/%s/" class="text-accent underline decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-accent-hover">Newer: %s</a>\n'

PAGES = [
    ("2026-12-10", "2026-12-11", "Dec 11, 2026"),
    ("2026-12-11", "2026-12-12", "Dec 12, 2026"),
]

for day, newer, label in PAGES:
    p = pathlib.Path("blog/%s/index.html" % day)
    t = p.read_text(encoding="utf-8")
    if "Newer:" in t:
        sys.exit("%s already has a newer link" % day)
    old = NAV + SPAN
    if t.count(old) != 1:
        sys.exit("%s: nav block not found once" % day)
    t = t.replace(old, NAV + LINK % (newer, label), 1)
    if t.count("Newer: %s</a>" % label) != 1 or t.count("Older: ") != 1:
        sys.exit("%s: nav links wrong after edit" % day)
    p.write_text(t, encoding="utf-8")
    print("wrote blog/%s/index.html newer link" % day)

print("done")
