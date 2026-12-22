# The 17 stand-alone videos: will they last, and where do they go?

Each is 65 to 98 seconds. Read end to end, with the on-screen text.

**Verdict.** As content they are almost all timeless: one line in the seventeen is out of date, LlmTemperature's closing advice. But fifteen of the seventeen have never been voiced, so the first question is which ones are worth recording. My answer: three statistics ones first, six data ones if the owner wants shorts that lead viewers to a series, and not the two that repeat a course.

**The voice.** Only CPointers and LlmTemperature have audio. The other fifteen have no folder in `video/public/narration/`, whose README lists what is voiced, so they play with estimated timing, no speech, and captions off by default. All seventeen are in the `videos-landscape` release, dated 19 December 2026. I downloaded two to check: BaseRate.mp4 has no audio track at all, CPointers.mp4 does. Voicing all fifteen is about 15,900 characters. Until they are recorded, any wording change in them is free.

## The ten most valuable changes, ranked

1. **Don't upload the fifteen silent ones as they are.** They are already in the GitHub release, so check whether any has gone to YouTube.
2. **Voice RandomWalks for the Statistics series** (~1,020 characters, in Hope's voice; the script names none, so it would default to Drew). It is the one stand-alone that teaches something no series covers.
3. **Voice SimpsonsParadox and BaseRate as shorts** (~1,170 and ~1,140 characters, both already set to Hope). They are the best hooks in the set. SimpsonsParadox could also replace the made-up version in Stats-8, because it has the real Berkeley numbers.
4. **Retire LlmTemperature, or fix its last line** (~150 characters). It is Llm-3's opening with the same prompt and the same numbers, and its advice is the only thing out of date in the set.
5. **Drop TfIdf.** Nlp-4 [3:09 common-in] to [5:08 sklearn-top] is the same three documents, the same steps and the same caution. Saves ~1,085 characters of voicing.
6. **Drop WhyNormalization.** DbDesign-1 and DbDesign-7 tell the same story with the same people. Saves ~1,060.
7. **If the owner wants shorts that lead to the interview series, voice these six:** SqlNullTrap, LeftJoinTrap, WindowFunctions, PandasGroupby, Overfitting and ListVsSet, about 5,900 characters in all. Each is one surprising result with a clean rule at the end. Don't merge them: the series make the same points already.
8. **Leave the programming four unvoiced for now** (RecursionFib, TypeErasure, BoxSizing, JavaEquality, about 4,500 characters). They are good and will last, but they are not data science, analytics or statistics. With CPointers they would make a separate programming playlist one day.

Nothing else is worth changing, so the list stops at eight.

## Placement, one by one

| Video | Voiced | Overlaps | Verdict |
| --- | --- | --- | --- |
| ListVsSet | no | DataEngineer-5 [4:25 hash] to [4:41 hash-jump], with the same million numbers and two million buckets | Useful as a separate short |
| SqlNullTrap | no | DataAnalyst-1 [4:43 anti-notin] to [5:07 anti-safe]; DataEngineer-1 [6:17 anti] | Useful as a separate short: the slower version of the point |
| WhyNormalization | no | DbDesign-1 [0:11 twice] to [0:44 anomaly]; DbDesign-7 [0:07 twice] to [1:02 join], same three anomalies, same Ada and Grace | **Redundant** |
| BaseRate | no | Stats-3 [3:00 test] to [4:39 rule], same odds, same nine percent, same second test, same closing line; DataScientist-2 [1:32 bayes-base] | Redundant inside the series, useful as a separate short |
| Overfitting | no | DataScientist-3 [1:05 overfit]; MachineLearningEngineer-1 [1:54 fit] | Useful as a separate short. No course series covers it |
| CPointers | yes | None | Separate, programming |
| WindowFunctions | no | DataAnalyst-4 [0:26 window] to [1:14 partition-rank]; AnalyticsEngineer-5 [0:25 window] to [0:51 window-why] | Useful as a separate short |
| LeftJoinTrap | no | DataAnalyst-1 [2:28 trap] to [2:41 trap-why] | Useful as a separate short |
| PandasGroupby | no | DataAnalyst-2 [1:57 groupby] to [2:31 gb-agg]; DataScientist-9 [1:33 split] to [2:39 pct] | Useful as a separate short |
| RandomWalks | no | None. Stats-1 [0:48 trend] shows noise making one trend; this shows two unrelated trends correlating | **Fold into Statistics**, Unit 8 |
| RecursionFib | no | BackendEngineer-8 [9:06 r-memo], one line | Separate, programming |
| TypeErasure | no | None | Separate, programming |
| BoxSizing | no | None | Separate, programming |
| LlmTemperature | yes | Llm-3 [0:08 logits] to [1:16 topp-cut], same pet, same scores, same settings; MachineLearningEngineer-6 [11:02 r-random] | **Redundant** |
| TfIdf | no | Nlp-4 [3:09 common-in] to [5:08 sklearn-top] | **Redundant** |
| JavaEquality | no | None | Separate, programming |
| SimpsonsParadox | no | Stats-8 [2:27 part2-in] to [3:27 ask], same closing line; DataAnalyst-7 [8:02 simpson]; DataScientist-7 [2:18 simpson] | Useful as a separate short, or **swap into Stats-8** |

**How to fold in RandomWalks.** Listing it as a second video under Unit 8 in `video/src/series.ts` is one line and plays it after Stats-8, but Stats-8's last beats lead straight into Unit 9, so it would interrupt them. Better as a scene inside Stats-8 after [5:38 fresh], the way Stats-5-Sampling already joins five videos.

## NOW: wrong or out of date today (1)

| Class | Video, time | Beat | Quote | Why it ages | Replacement line | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| NOW | LlmTemperature [1:28] | rule | "So turn temperature DOWN when there's one right answer, like extraction or code. And turn it UP when you want variety." | Many models no longer let you. Claude's API removed temperature, top_p and top_k in version 2026-10-21 and answers a request that sends one with a 400 on every model ([Claude API versioning](https://platform.claude.com/docs/en/api/versioning)). The lesson, sampling.mdx:237-253, already says "the knobs are often gone". The mechanism in the rest of the video is still right. | So a low temperature plays it safe, and a high one brings variety. Many models choose it for you, and won't let you change it. The draw still happens. | re-voice ~150 characters |

## AGES: true today, will date (1)

| Class | Video, time | Beat | Quote | Why it ages | Replacement line | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| AGES | JavaEquality [0:49] | boxing-128 | "Box one hundred twenty-eight, and it says false." | True on every released Java, and with default settings. Project Valhalla would change it: with value classes, Integer has no identity, so == compares contents. Reported as merged into JDK 28 (due March 2027), as a preview that is off by default ([InfoQ](https://infoq.com/news/2026/08/jep401-value-objects-preview)). I could not open the primary page, openjdk.org/jeps/401 (403), so check it before acting. No change needed until it is on by default. | none | leave for now |

## FINE (4)

Berkeley 1973 and its 1975 source in SimpsonsParadox; the timings measured on one machine in ListVsSet and RecursionFib; the pointer sizes in CPointers, which says "On this machine"; and scikit-learn's default in TfIdf. The point of each survives if the number moves.

## As part of a merged video

None has a "next" line, a unit number or "in this lesson", so any of them can be placed without changing a reference. LlmTemperature's on-screen label says "the lesson's own four-token example" (`llm-temperature/PromptScene.tsx:182`): screen only, if it stays.
