# Statistics for Data Science with Python: will it last?

Nine videos, 69:46. Read end to end, with the on-screen text and `data.ts`.

**Verdict.** Ready to publish as an evergreen series: nothing in it is out of date today, and nearly every example is a simulation or a dated historical case. The two lines that could age are small. The real gaps are one subject, regression, and some repetition that only shows when nine videos play in a row.

## The most valuable changes, ranked

There are eight worth making, not ten.

1. **Cut the doubled hand-offs between units** (table below). Free. The worst is Unit 2 into Unit 3, two sentences repeated almost word for word. Cut the "next" beats, not the openings, because each video is also embedded alone in a lesson: Stats-2 [7:43 next], Stats-3 [7:33 next], Stats-6 [6:20 next].
2. **Say the word regression.** It is the next thing every learner meets and the course never names it, though Stats-8 [3:42 rises] already draws fitted lines. Minimum, after Stats-8 [4:02 coin]: "When you can't run one, regression can draw that line with age held fixed. But only for the variables you thought to measure." (~125 characters). Better: a short unit of its own.
3. **Trim "a big sample makes anything significant", which is made four times.** Stats-7 [3:37 size] to [3:53 same] and Stats-8 [1:22 sweep] to [1:38 settle] are the same demonstration. In Stats-7 keep "Nor is it the size of an effect." and cut the rest of the three beats; in Stats-9 cut [4:46 tiny]. Free. Stats-8's version is the one to keep, because it has the effect size to compare with.
4. **Size the A/B test once.** Stats-7 [6:14 ab] and Stats-9 [3:12 size] both work out ten percent to twelve at eighty percent power. Cut Stats-7 [6:14 ab] and [6:27 halve], free; Unit 9 is where it is used.
5. **Bring in RandomWalks**, the stand-alone video, as the one lesson on data over time. Nothing in the course warns that two trending series will correlate. Its scenes are finished but it has never been voiced: about 1,020 characters. See the StandAlone report for where it can go.
6. **Loosen the peeking rule**, Stats-9 [3:21 peek] (~121 characters).
7. **Make the two reporting rules agree.** Stats-8-InterpretingResults [2:21 trio] says "Report all three." and Stats-9-StatisticsInPractice [4:15 four] says "Report all four together". Replace the first with: "How big, how precise, and whether it's there at all. Report them together." (~74 characters).
8. **Swap the made-up admissions data for the real thing.** Stats-8 [2:32 admit] names Berkeley, then uses "two made-up departments". The stand-alone SimpsonsParadox has the real 1973 numbers. It has never been voiced (about 1,170 characters) and adds about 20 seconds, so do it only if the owner wants the real case.

## NOW: wrong or out of date today (0)

None found.

## AGES: true today, will date (2)

| Class | Video, time | Beat | Quote | Why it ages | Replacement line | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| AGES | Stats-9-StatisticsInPractice [3:21] | peek | "And no peeking." | Stated as absolute. Sequential tests, built to be looked at as they run, are standard in experiment platforms, and the owner's own interview videos already say so: DataAnalyst-7 [7:48 peek-fix] and DataScientist-6 [6:19 peek-why]. The demo that follows is right for an ordinary test. | And no peeking, unless the test was built for it. Here's another test, with both arms identical. There's nothing to find. | re-voice ~121 characters |
| AGES | Stats-2-DescribingData [3:17] | libs | "numpy divides by n unless you ask, and pandas by n minus one." | Two libraries' defaults. Unchanged for more than a decade and useful to know, so low priority. | none | leave |

## FINE: dated but attributed (7)

The Literary Digest and Gallup 1936, Wald 1943, the 1990 door puzzle, Berkeley 1973, the 2017 dinosaur datasets, Cohen's labels, and the Texas sharpshooter. There are no product versions, prices or "nowadays" lines in the narration or on screen.

## As one merged video

| Ends | Opens | Fix |
| --- | --- | --- |
| Stats-2-DescribingData [7:43 next] "A summary and a plot describe the data you have. To reason about data you haven't seen, you need probability... starting with what a probability even means." | Stats-3-Probability [0:00 hook] "A summary and a plot describe the data you already have. To reason about data you haven't seen, you need probability... starting with what a probability even means." | Cut the first, free |
| Stats-3-Probability [7:33 next] "An expected value and a variance sum up one random variable. And many random variables share a handful of familiar shapes... the named distributions." | Stats-4-Distributions [0:00 hook] "A mean and a variance sum up one random variable. But the random variables you'll meet keep taking the same few shapes... and those shapes have names." | Cut the first, free |
| Stats-6-Estimation [6:20 next] "So an interval says which values are plausible. A test asks about one value in particular... could the effect be zero?" | Stats-7-TestingHypotheses [0:00 hook] "An interval tells you which values are plausible. A test asks about one value in particular... usually, could the effect be zero?" | Cut the first, free |

| Told more than once | Where | Fix |
| --- | --- | --- |
| A big enough sample makes a tiny effect significant | Stats-7 [3:37 size]; Stats-8 [0:06 huge] to [0:32 why]; Stats-8 [1:22 sweep] to [1:42 world]; Stats-9 [4:46 tiny] | Change 3 |
| Ten percent to twelve, eighty percent power | Stats-7-TestingHypotheses [6:14 ab] "three thousand, eight hundred and forty-one users in each arm" and Stats-9-StatisticsInPractice [3:12 size] "about three thousand eight hundred per arm" | Change 4 |
| Peeking and p-hacking | Stats-7 [4:35 peek] in one line, Stats-9 [3:21 peek] to [3:44 result-in] as a demonstration | Leave: the first names it, the second shows it |
| Decide before you look | Stats-7 [4:44 cure], Stats-8 [6:54 next], Stats-9 [0:00 hook] | Leave: it is the course's theme, and Unit 9 is built on it |

The other hand-offs, the wrong-unit check and the wording are clean. No line says "in this lesson" or "on this page". Stats-9 [5:01 began] says "This course began with two groups", which pays off better in one video than it did in nine.

## Missing or out of proportion, ranked

1. **Regression.** Change 2. The course page on correlation gives it "a light note", and next-steps.mdx names it as the natural next course, so leaving out the detail is a choice. Leaving out the word is the problem.
2. **Data over time.** Change 5.
3. **Cause and effect without an experiment.** Stats-8 [4:02 coin] says "The cure is a randomized experiment." Often there can't be one, and the course stops there. The line in change 2 is the minimum; two or three more sentences on comparing like with like would do it properly.
4. **Missing values.** Stats-2 [5:21 kinds] mentions a placeholder for missing, and survivorship is covered well, but what to do about blanks in a column is never raised. Low priority.

The proportions are right for an introduction. Sampling is the longest unit at 11:15, and it earns it.
