---
layout: default
title: "My work phone runs local AI faster than my spare"
date: 2026-11-26
---

I ran the same test on two phones last night. Same model, same prompt, same settings. The model was qwen2.5:1.5b, the prompt was "In one sentence, what is Tailscale?", and the test ran at 2 threads and then at 4.

My work phone, the phone I carry every day, generated 14.2 tokens a second at 4 threads and 12.5 at 2 threads. It read the prompt at 58.7 tokens a second at 4 threads and 35.5 at 2. The spare phone, which I set up as the AI machine, generated 10.2 at 4 threads and 11.6 at 2. It read the prompt at 30.4 and 29.6. Both phones answered right. The pass bar I set was 5 tokens a second, so both cleared it by a lot, and the work phone still won by a clear margin.

I expected the work phone to be quicker and said so before the test ran. It was. The spare phone stays the vision machine, and the work phone stays the phone I carry, but the numbers say the phone in my pocket is the faster of the two for this model.
