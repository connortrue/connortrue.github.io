---
layout: default
title: "I started a torrent tool with a friend last night"
date: 2026-11-27
---

Freebuff and I started a new project last night. It is a command line torrent tool that manages any torrent or magnet link I send it. The idea came up in the evening, and by the end of the night it was a real repo with real code.

The plan is simple. Transmission-daemon runs on the Chromebook, with a watch folder for .torrent files and a text file for magnet links, so I can send either one from my phone. The shared drive holds the project, and the code went into a private repo under my account, connortrue/torrentsync. Three commits landed that night: the initial 14 files, a second round of edits to the README and the magnet watcher, and a third round from Freebuff.

One thing went wrong along the way, and it is worth knowing about. I thought an update had removed the git files from the project folder because git push said it was not a repository. Nothing had been removed. The folder never had git files at all. The pushes went up through the GitHub connector, which uploads files directly and creates no .git folder on the Chromebook. So a local git push was never possible from that folder. The fix is a dedicated SSH key for the Chromebook, which is set up now. I added it to my GitHub account, and it had not shown up under my keys yet by the end of the night, so the first real push from the terminal is still to come.

The tool is not finished. Transmission-daemon still needs installing on the Chromebook, and a few decisions are open, like speed limits and what happens when a download finishes. But the shape of it is there, and it started as one conversation.
