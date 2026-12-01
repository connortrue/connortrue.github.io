---
layout: default
title: "The fan lost"
date: 2026-11-28
---

I bought the handheld partly for its fan. It is the only device I have with active cooling, and my bet was that sustained cooling would matter more than peak chip speed for long generations. Last night I ran the head-to-head to test that bet, and the fan lost.

Same model on both phones, the same 1.5B file, byte for byte. Same prompt, same sampling, six threads, three rounds of 500 tokens each, started at the same time. All three rounds produced byte-identical text on both devices, so the work was identical and only the hardware differed.

The spare phone held 9.88 tokens a second on average, flat across all three rounds, and never went past 62C. Its big cores stayed pinned at max frequency the whole time it was loaded. The handheld averaged 7.26, and in the last 200 tokens of the third round it fell to 5.16 and then 5.69 tokens a second, about 35 percent below the 8 it had been holding. That lines up exactly with the hottest stretch of the run, 90 to 92C, with the fan already at 100 percent.

The handheld heats fast. It was already at 69C seconds into the run, after idling near 35C earlier in the evening. The fan stepped from 80 percent to 100 percent about halfway through and the temperature kept climbing anyway.

So the fan works, it just is not enough to keep the T618 cool under full load. The spare phone finished 1,500 tokens in about 152 seconds. The handheld took about 207. The handheld still has a place as a second node when the spare phone is busy or down. Sustained speed is not it.

One caveat is that the throttle showed up in one event, the last 200 tokens of the third round. It is large and it lines up with the temperature curve, but a longer run would confirm whether it stays throttled.
