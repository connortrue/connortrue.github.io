# LIVE-STATUS.md

Project: connortrue/connortrue.github.io. Branch: main. Live at https://connortrue.github.io/.
Updated: 2026-12-11 01:31 CST.

## Running now

Nothing. The /go/ redirect pages are live and no build or deploy is in progress.

## Last finished

Added four /go/ redirect pages in commit 4e9a95a at 01:27 CST, then checked the live site at 01:29 CST: /go/linkedin/, /go/discord/, /go/hashnode/ and /go/resume/ all returned 200, each live copy matches the repo file byte for byte, and a browser landed each one on /?ref=<place>.

## Results that matter

Posts published: 14
Feeds valid: 1 of 1 (parses, 14 items, live copy equals repo copy)
Pages built: 17 URLs in sitemap.xml, no /go/ URL in it
Redirect pages: 4 of 4 live and byte identical to the repo (1,874, 1,870, 1,874 and 1,866 bytes)
Pages checked live: 11 of 11 returned 200 (the 4 redirect pages, /, /blog/, /blog/2026-12-09/, /projects/, /feed.xml, /sitemap.xml, /robots.txt)
go/ in feed.xml: 0 matches
Pages build: success for commits 4e9a95a and 9617fb5 (GitHub Pages runs 48736523817 and 48736904987)
Unknown: the build time of the last GitHub Pages run. GitHub Pages does not report it from this repo.
Unknown: whether a tagged visit shows a row in the GoatCounter Campaigns widget. The dashboard needs a login, so this was not checked.

## Blocked

Nothing for this job.
Older finding, not caused by this change: /og.png returns 404 and index.html points og:image at https://connortrue.github.io/og.png. The file is not in the repo. The share card has no image until it is added. Unblocks with one 1200 by 630 PNG committed at og.png. It was left alone because this job only adds pages under /go/.

## Next step

Wait for the December 10 post. When it comes, add the post page, the /blog/ index link, the home page latest block, the feed item, the sitemap line and the forward link on the December 9 page, then rerun the live checks. To add a place to the /go/ links, add one line to go/refs.txt, run scripts/build-go-pages.sh and commit.

## Last five changes (newest first, Central time)

2026-12-11 01:27 CST | 4e9a95a | Added go/refs.txt, scripts/build-go-pages.sh and four /go/ redirect pages: linkedin, discord, hashnode, resume. No other file changed.
2026-12-10 02:22 CST | 1f98572 | LIVE-STATUS.md rewritten after the December 9 publish.
2026-12-10 02:20 CST | d2dd719 | Bot commit: adds blog/2026-12-09/, updates blog/index.html, index.html, blog/2026-12-08/ and sitemap.xml and feed.xml. Helper workflow deleted.
2026-12-10 02:20 CST | 6581c7a | Added the one-off publisher workflow that runs the post script.
2026-12-10 00:52 CST | dfc2b4c | Added LIVE-STATUS.md.

## Posts (from feed.xml, newest first)

| Date | Title |
| --- | --- |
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
