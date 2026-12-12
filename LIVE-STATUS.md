# LIVE-STATUS.md

Project: connortrue/connortrue.github.io. Branch: main. Live at https://connortrue.github.io/.
Updated: 2026-12-11 03:13 CST.

## Running now

Nothing. Both title fixes are live and no build or deploy is in progress.

## Last finished

Gave the December 9 post a real title: December 9, 2026: Testing Five Small Models, Growing the Bench, and Pulling Back an Unverified Score. Commits c04a729 (one-off helper workflow) and 12bce4b (bot commit) on main. The helper files are gone from the repo. Checked live at 03:11 CST and every file that changed matches the repo blob byte for byte.

## Results that matter

Posts published: 15
December 10 title: December 10, 2026: Fixing the Battle Loop, Measuring Real Progress, and Catching a Poisoned Rule (commit 0ec9ace)
December 9 title: December 9, 2026: Testing Five Small Models, Growing the Bench, and Pulling Back an Unverified Score
Title places changed for December 9: page title tag, og:title, page heading, /blog/ row, feed item. The home page shows only the newest post, so it has no December 9 card. The sitemap holds no title field. Both were left alone.
Page heading markup: post pages use h2 for the heading and hold no h1.
Post bodies: unchanged. The December 9 page differs from the old copy on 3 lines only (title tag, og:title, h2).
Other posts: all 14 other post pages are byte identical to copies fetched before the change (md5 match on each).
Date-only titles left: 0. All 15 pages and all 15 feed item titles carry a real title.
Feeds valid: 1 of 1 (parses, 15 items, live copy equals the repo copy)
Pages built: 18 URLs in sitemap.xml, unchanged at 3,243 bytes
/go/ in sitemap.xml: 0 matches. /go/ in feed.xml: 0 matches. freebuff host: 0 matches
Live equals repo (git blob sha, byte size): / ebfd10f (13,921, unchanged), /blog/ ecf8a3a (13,728), /blog/2026-12-09/ 1b80291 (8,835), /feed.xml b13b294 (48,243), /sitemap.xml be6b5ed (3,243, unchanged)
Cache: GitHub Pages sends cache-control max-age=600, so a browser that loaded a page in the 10 minutes before the change can show the old copy until that expires. A hard refresh skips it.
Pages build: success for 12bce4b (GitHub Pages run 48750326855). Retitle helper workflow run 48750308289: success.
Unknown: the build time of the last GitHub Pages run. GitHub Pages does not report it from this repo.

## Line type scale

Four steps, largest first: 32, 22, 17, 13 (pixels).

32: heading step, weight 700. 32 px on the phone, 46 px at desktop. The home page post title moved to this step in T-50.
22: home page post title step before T-50.
17: body text. 16.5 px on the phone, 17 px at desktop.
13: small labels, dates and the all posts link, 12 to 13.5 px.

T-50 (branch design/t-50-hierarchy) is not merged to main and not deployed.

## Blocked

Nothing for this job.
Older finding, not caused by this change: /og.png returns 404 and every page points og:image at https://connortrue.github.io/og.png. The file is not in the repo, so the share card has no image until one is added.

## Next step

Wait for the December 11 post. When it comes, add the post page with a real title, the /blog/ index row, the home page latest block, the feed item, the sitemap line and the forward link on the December 10 page, then rerun the live checks. To add a place to the /go/ links, add one line to go/refs.txt, run scripts/build-go-pages.sh and commit.

## Last five changes (newest first, Central time)

2026-12-11 03:13 CST | HEAD | LIVE-STATUS.md rewritten after the December 9 title fix.
2026-12-11 03:10 CST | 12bce4b | Bot commit: gives the December 9 post a real title on the page, blog index and feed. Helper files deleted.
2026-12-11 03:09 CST | c04a729 | Added a one-off workflow that retitles the December 9 post.
2026-12-11 03:02 CST | 59436b4 | LIVE-STATUS.md rewritten after the December 10 title fix.
2026-12-11 02:57 CST | 0ec9ace | Bot commit: gives the December 10 post a real title on the page, home card, blog index and feed.

## Posts (from feed.xml, newest first)

| Date | Title |
| --- | --- |
| 2026-12-10 | December 10, 2026: Fixing the Battle Loop, Measuring Real Progress, and Catching a Poisoned Rule |
| 2026-12-09 | December 9, 2026: Testing Five Small Models, Growing the Bench, and Pulling Back an Unverified Score |
| 2026-12-08 | December 8, 2026: Fixing the Bench, Measuring the Phone Mesh, and Auditing the Plans |
| 2026-12-07 | December 7, 2026: Settling the Weekly Blog Flow, Updating LinkedIn, and Writing Machine Guardrails |
| 2026-12-06 | December 6, 2026: Fixing Analytics, Cleaning Up Giveaway Verdicts, and Checking Research Numbers |
| 2026-12-05 | Resetting the Learning Plan, Testing Mixture-of-Experts on a Phone, and Hitting Hardware Limits |
| 2026-12-04 | Stress-Testing the Job Search System, Checking Our Claims, and Setting Up the Week |
| 2026-12-03 | Cutting Token Waste, Reorganizing My AI Team, and Shipping a Job Search System |
| 2026-12-02 | Clearing a Full Chromebook Drive, Formalizing Privacy Rules, and Learning My Own Voice |
| 2026-12-01 | Starting the Vision Chronicle, Auditing Nightly Runs, and Planning the Next Build |
| 2026-11-30 | The Mini PC Post-Mortem, Tracing Memory Loss, and What Actually Drove Engagement |
| 2026-11-29 | Fixing Vision Bugs, Building a Deterministic Router, and Moving Off an Unplugged Drive |
| 2026-11-28 | When the Spare Phone Wiped, One Model at a Time, and Why the Fan Lost |
| 2026-11-27 | Fixing Phone Vision, Building a Torrent Sync Tool, and Measuring Network Bottlenecks |
| 2026-11-26 | Running Local AI on Spare Hardware: Speed, Vision, and Building Search From Scratch |
