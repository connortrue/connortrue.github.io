from pathlib import Path

feed = Path("feed.xml")
data = feed.read_bytes()

old = b"      <title>December 8, 2026</title>\n"
new = (
    b"      <title>December 8, 2026: Fixing the Bench, Measuring the Phone Mesh, "
    b"and Auditing the Plans</title>\n"
)

found = data.count(old)
if found != 1:
    raise SystemExit(f"expected 1 match, found {found}")

feed.write_bytes(data.replace(old, new))
print("feed title updated")
