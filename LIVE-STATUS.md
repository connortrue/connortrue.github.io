# LIVE-STATUS.md

Project: connortrue/connortrue.github.io. Branch: main. Live at https://connortrue.github.io/.
Updated: 2026-12-27.

## Running now

Nothing. No build or deploy is in progress.

## Last finished

Published the pal creator working paper at /pal-creator/ (version 1.0, 27 December 2026), 2026-12-27.

## What is live

Posts published: 4 weekly recaps. feed.xml holds 4 items and /blog/ holds 4 rows. Both are newest first:
- Chasing Steady Votes, Shipping Signed Test Builds, and Skipping Unneeded Bundles — December 15 to 21, 2026 — /blog/2026-12-15-weekly/
- Building in 3D, Untangling Loops, and Keeping the Logs Honest — December 11 to 18, 2026 — /blog/2026-12-11-weekly/
- Getting Honest Metrics, Testing Small Models, and Cleaning Up the Writing Flow — December 4 to 10, 2026 — /blog/2026-12-04-weekly/
- Rebuilding After a Reset, Fixing Phone Vision, and Cutting Wasted Work — November 27 to December 3, 2026 — /blog/2026-11-27-weekly/

Working paper: The pal creator: what we built and how it works — /pal-creator/ — version 1.0, 27 December 2026. Copyright 2026 Connor True. All rights reserved.

Sitemap: 9 URLs (home, /blog/, four weekly posts, /ai-privacy/, /pal-creator/, /projects/).

## Blocked

/og.png returns 404 on the live site, and every page points og:image at it. og.png is on the branch now and on main after merge. The live URL returns 404 until deploy. After deploy, run `curl -I` against https://connortrue.github.io/og.png and confirm it returns 200.
