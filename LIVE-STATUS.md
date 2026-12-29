# LIVE-STATUS.md

Project: connortrue/connortrue.github.io. Branch: main. Live at https://connortrue.github.io/.
Updated: 2026-12-29.

## Running now

Nothing. No build or deploy is in progress.

## Last finished

Published the weekly recap for December 22 to 28, 2026, 2026-12-29.

## What is live

Posts published: 5 weekly recaps. feed.xml holds 5 items and /blog/ holds 5 rows. Both are newest first:
- Closing 3D Shapes, Shipping Rust Rally Rumble, and Plain Terms That Went Live — December 22 to 28, 2026 — /blog/2026-12-29-weekly/
- Chasing Steady Votes, Shipping Signed Test Builds, and Skipping Unneeded Bundles — December 15 to 21, 2026 — /blog/2026-12-15-weekly/
- Building in 3D, Untangling Loops, and Keeping the Logs Honest — December 11 to 18, 2026 — /blog/2026-12-11-weekly/
- Getting Honest Metrics, Testing Small Models, and Cleaning Up the Writing Flow — December 4 to 10, 2026 — /blog/2026-12-04-weekly/
- Rebuilding After a Reset, Fixing Phone Vision, and Cutting Wasted Work — November 27 to December 3, 2026 — /blog/2026-11-27-weekly/

Sitemap: 12 URLs (home, /blog/, five weekly posts, /ai-privacy/, /papers/character-maker/, /terms/, /privacy/, /projects/).

## Blocked

/og.png returns 404 on the live site, and every page points og:image at it. og.png is on the branch now and on main after merge. The live URL returns 404 until deploy. After deploy, run `curl -I` against https://connortrue.github.io/og.png and confirm it returns 200.
