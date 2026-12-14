import os, sys, pathlib

root = pathlib.Path(__file__).resolve().parents[2]
os.chdir(root)

p = pathlib.Path("LIVE-STATUS.md")
t = p.read_text(encoding="utf-8")

old = "Newer link: /blog/2026-12-12/ now links forward to /blog/2026-12-13/. The pages for Dec 10 and Dec 11 still have no newer link."
new = "Newer link: every post page from November 26 to December 12 has a newer link. December 13 has none, because it is the newest post."

if t.count(old) != 1:
    sys.exit("stale line not found once")
t = t.replace(old, new, 1)
if t.count(new) != 1 or "still have no newer link" in t:
    sys.exit("new line wrong after edit")
p.write_text(t, encoding="utf-8")
print("fixed the newer link line")
