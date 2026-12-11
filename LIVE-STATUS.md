# LIVE-STATUS.md

Project: connortrue/connortrue.github.io. Branch: main. Live at https://connortrue.github.io/.
Updated: 2026-12-11 02:59 CST.

## Running now

Nothing. The December 10 title fix is live and no build or deploy is in progress.

## Last finished

Gave the December 10 post a real title: December 10, 2026: Fixing the Battle Loop, Measuring Real Progress, and Catching a Poisoned Rule. Commits 5fdcf73 (one-off helper workflow) and 0ec9ace (bot commit) on main. Head is 0ec9ace. The helper files are gone from the repo. Checked live at 02:58 CST and every file that changed matches the repo blob byte for byte.

## Results that matter

Posts published: 15
Post title (December 10): December 10, 2026: Fixing the Battle Loop, Measuring Real Progress, and Catching a Poisoned Rule
Title places updated: page title tag, og:title, page heading, home card link, /blog/ row link, feed item title. The sitemap holds no title field, so it needed no title change.
Page heading markup: the post pages use h2 for the heading and hold no h1. The title is in that h2, the same as every older post.
Post body: unchanged. The live page differs from the old page on 3 lines only (title tag, og:title, h2).
Other posts: all 14 other post pages are byte identical to the copies fetched before this change (md5 match on each).
Older post with a date for a title: 2026-12-09 still reads December 9, 2026 in its title tag, h2 and feed item. Left alone, Connor decides.
Feeds valid: 1 of 1 (parses, 15 items, first item title is the new title, live copy equals the repo copy)
Pages built: 18 URLs in sitemap.xml, first post entry is /blog/2026-12-10/
/go/ in sitemap.xml: 0 matches. /go/ in feed.xml: 0 matches. freebuff host in sitemap, feed or pages: 0 matches
Pages checked live: 15 of 15 post pages returned 200, plus /, /blog/, /feed.xml and /sitemap.xml
Live equals repo (git blob sha, byte size): / ebfd10f (13,921), /blog/ 1c1aba1 (13,644), /blog/2026-12-10/ 3df66da (8,850), /feed.xml f767c94 (48,159), /sitemap.xml be6b5ed (3,243)
Cache: GitHub Pages sends cache-control max-age=600 on /blog/2026-12-10/, so a browser that loaded the page in the 10 minutes before the fix can show the old copy until that expires. A hard refresh skips it.
Pages build: success for 0ec9ace (GitHub Pages run 48749452318). Retitle helper workflow run 48749434776: success.
Unknown: the build time of the last GitHub Pages run. GitHub Pages does not report it from this repo.

## Blocked

Nothing for this job.
Older finding, not caused by this change: /og.png returns 404 and every page points og:image at https://connortrue.github.io/og.png. The file is not in the repo, so the share card has no image until one is added.

## Next step

Connor decides if the December 9 post gets a real title. It is the last post with a date for a title. Then wait for the December 11 post. When it comes, add the post page, the /blog/ index row, the home page latest block, the feed item, the sitemap line and the forward link on the December 10 page, then rerun the live checks. To add a place to the /go/ links, add one line to go/refs.txt, run scripts/build-go-pages.sh and commit.

## Last five changes (newest first, Central time)

2026-12-11 02:59 CST | pending | LIVE-STATUS.md rewritten after the December 10 title fix.
2026-12-11 02:57 CST | 0ec9ace | Bot commit: gives the December 10 post a real title on the page, home card, blog index and feed. Helper files deleted.
2026-12-11 02:56 CST | 5fdcf73 | Added a one-off workflow that retitles the December 10 post.
2026-12-11 02:07 CST | 1b49047 | LIVE-STATUS.md rewritten after the December 10 publish.
2026-12-11 02:04 CST | cd970f7 | Bot commit: updates blog/index.html, index.html, blog/2026-12-09/ and sitemap.xml. Helper workflow deleted.

## Posts (from feed.xml, newest first)

| Date | Title |
| --- | --- |
| 2026-12-10 | December 10, 2026: Fixing the Battle Loop, Measuring Real Progress, and Catching a Poisoned Rule |
| 2026-12-09 | December 9, 2026 |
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
