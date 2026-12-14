# What Counts as Proof

The 13th started with a scare. The morning check said the Pokemon run had stopped sending frames, and for a minute it looked like another silent failure. So I looked in the folder myself. Frames were there for the 12th and the 13th, next to the battle log and the journal. The check was wrong and the run was fine.

That set the tone for the day.

By the afternoon I had four phone apps that had passed their tests in the cloud and none of them installed on the phone. A dashboard, a status endpoint, a camera panel and three new routes. Each one had a green run behind it and a number I could have quoted. None of them had been held in a hand. So the honest thing to write down was that they were built and not yet proven.

The same gap showed up in how the work was tracked. A blind read of the task list checked 138 rows and found 75 that described work instead of showing it. Another 31 were closed on a story with nothing behind it. A lot of those rows were mine, so this one is my fault as much as anyone's. The rule that came out of it is simple. The state is one plain word, and the notes carry something real: a commit, a file path, a test exit code, actual output. If none of that exists, the row stays open.

On the handheld the gap is easier to see, because the device tells you. The first car combat build steered like a tank and felt wrong the moment it was in my hands, and no test in the cloud could have told me that. Each build after it fixed one thing I could feel: aiming that rotates in place, a camera that stays on the car, enemy cars that chase and hit. The check counts went up with each one, and they only mattered because the next time I held it, the car drove better.

The day closed with testing rules, which sounds dull and was the point of the whole day. A test may not swap a fake value in for a real setting. A test caught lying goes into a permanent log instead of being quietly patched. A public write-up gets checked for code that only lives on a phone and for docs that have gone stale.

None of that is exciting. It is the difference between a number that came from a real run and a number that came from my own summary of a run. The cloud can show that code does what the test says. Only the phone shows that code does what I need. Most of what went wrong on the 13th came from forgetting that, and most of what improved came from someone looking in the folder instead of trusting the check.
