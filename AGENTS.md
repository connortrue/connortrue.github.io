# Agent instructions

## Start here

Read `AI_CODEBASE_MAP.md` first in a fresh chat. It gives the snapshot, tech stack, real build and test commands, directory tree, routes, key files and recent git context.

After each merge to main, rebuild the map and commit it:

```
python3 scripts/build-ai-map.py
```

The script uses only the Python standard library and reads the repo from disk. Do not edit `AI_CODEBASE_MAP.md` by hand.

Run `scripts/check-site.sh` before you commit a site change. Host, licence and mirror rules are in `README.md`.
