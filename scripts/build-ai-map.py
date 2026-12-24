#!/usr/bin/env python3
"""Build AI_CODEBASE_MAP.md for the Personal Site from disk. Stdlib only, deterministic."""
import os, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = {".git", ".cache", "__pycache__", "node_modules", "work"}
TEXT = {".sh", ".md", ".html", ".css", ".xml", ".txt", ".cfg", ".json"}

COMMANDS = [
    ("scripts/check-site.sh", "site checks without Pillow (Python stdlib); exit 0 only if all pass"),
    ("scripts/build-go-pages.sh", "rebuild the `/go/` redirect pages"),
    ("scripts/mirror-pages.sh", "mirror build/deployed pages to the secondary host (needs git auth)"),
]
ROUTES = [
    ("/", "`index.html` home page"),
    ("/blog/", "`blog/index.html` index; weekly posts at `/blog/YYYY-MM-DD-weekly/`"),
    ("/projects/", "`projects/index.html` projects list"),
    ("/ai-privacy/", "`ai-privacy/index.html` public AI privacy page"),
    ("/go/discord/, /go/hashnode/, /go/linkedin/, /go/resume/", "`go/*/index.html` redirect pages"),
    ("/feed.xml, /sitemap.xml, /robots.txt, /og.png, /404.html", "feed, sitemap, robots, share card and missing-page page"),
]
KEY = [
    ("index.html", "home page and weekly writing excerpts"),
    ("projects/index.html", "projects list and public test-build links"),
    ("blog/index.html", "blog index"),
    ("blog/2026-12-15-weekly/index.html", "latest weekly recap (2026-12-15)"),
    ("ai-privacy/index.html", "AI privacy page (CC BY 4.0 writing)"),
    ("feed.xml", "Atom/RSS feed for the weekly posts"),
    ("sitemap.xml", "sitemap URLs and lastmod dates"),
    ("robots.txt", "crawler rules"),
    ("scripts/check-site.sh", "stdlib site checks including the og.png label reader"),
    ("scripts/build-go-pages.sh", "generates the go redirect pages"),
    ("scripts/mirror-pages.sh", "copies and rewrites the secondary host"),
    ("README.md", "host, licence and mirror rules"),
    ("LIVE-STATUS.md", "what is live and what is blocked"),
]


def git(*a):
    p = subprocess.run(["git", "-C", str(ROOT), *a], capture_output=True, text=True)
    return p.stdout.strip() if p.returncode == 0 else ""


def walk():
    out = []
    for d, dirs, names in os.walk(ROOT):
        dirs[:] = sorted(x for x in dirs if x not in SKIP and not (x.startswith(".") and x != ".github"))
        for n in sorted(names):
            if n.startswith(".") and n != ".nojekyll":
                continue
            out.append(Path(d) / n)
    return sorted(out, key=lambda p: p.relative_to(ROOT).as_posix())


def tree(files, max_depth=4, max_lines=170):
    root = {}
    for p in files:
        parts = p.relative_to(ROOT).parts
        if len(parts) > max_depth:
            parts = parts[:max_depth] + ("…",)
        node = root
        for i, part in enumerate(parts):
            if part == "…":
                node.setdefault("…", None); break
            if i == len(parts) - 1:
                node[part] = None
            else:
                node = node.setdefault(part, {})
    lines = []

    def render(node, pre):
        items = sorted(node.items(), key=lambda kv: (isinstance(kv[1], dict) and bool(kv[1]), kv[0]))
        for i, (name, child) in enumerate(items):
            last = i == len(items) - 1
            lines.append(pre + ("└── " if last else "├── ") + name + ("/" if isinstance(child, dict) else ""))
            if isinstance(child, dict) and child and name != "…":
                render(child, pre + ("    " if last else "│   "))

    render(root, "")
    if len(lines) > max_lines:
        extra = len(lines) - max_lines
        lines = lines[:max_lines] + [f"└── … ({extra} more lines; see git tree)"]
    return lines


def main():
    files = walk()
    branch = git("rev-parse", "--abbrev-ref", "HEAD") or "unknown"
    commit = git("rev-parse", "--short", "HEAD") or "unknown"
    date = git("log", "-1", "--format=%cI") or "unknown"
    recent = [x for x in git("log", "-12", "--format=%h %ad %s", "--date=short").splitlines() if x]
    out = [
        "# AI codebase map: Personal Site (connortrue.github.io)", "",
        "Read this file first in a fresh chat. Rebuild it from disk after each merge to main.", "",
        "## Snapshot", "", f"- Branch: `{branch}`", f"- Commit: `{commit}` ({date})", "",
        "## Tech stack", "",
        "- Static HTML, one stylesheet (`assets/styles-*.css`), no client JavaScript bundle",
        "- Bash and Python 3 standard-library checks in `scripts/`",
        "- GitHub Pages serves the repo root; secondary mirror host is separate", "",
        "## Build and test commands", "",
    ]
    out += [f"- `{c}` — {n}" for c, n in COMMANDS]
    out += ["", "## Directory tree", "", "```text", *tree(files), "```", "",
            "## Entry points and routes", ""]
    out += [f"- `{r}` — {n}" for r, n in ROUTES]
    out += ["", "## Key files: imports and users", ""]
    for rel, note in KEY:
        if not (ROOT / rel).exists():
            continue
        base = Path(rel).name
        users = set()
        for p in files:
            if p.suffix not in TEXT:
                continue
            pr = p.relative_to(ROOT).as_posix()
            if pr == rel or p.name in {"AI_CODEBASE_MAP.md", "AGENTS.md", "build-ai-map.py"}:
                continue
            t = p.read_text(errors="replace")
            if base in t or rel in t:
                users.add(pr)
        u = ", ".join(f"`{x}`" for x in sorted(users)[:8]) or "nothing else found"
        out.append(f"- `{rel}` — {note}. imports: none. used by: {u}.")
    out += ["", "## Recent git context", "", f"Latest {len(recent)} commits on `{branch}`:", "", "```text", *recent, "```", ""]
    target = ROOT / "AI_CODEBASE_MAP.md"
    target.write_text("\n".join(out), encoding="utf-8")
    print(f"wrote {target.relative_to(ROOT)} ({target.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
