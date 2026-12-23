# Will the videos last? An evergreen and age-of-AI review

**Reviewed:** all 118 videos, as the ten series they now ship as and the 17
stand-alone ones, on 2026-12-22. This is a list of findings and proposed lines.
**Sections 1 to 5 have since been applied:** see
[what was changed](20261223-0200-evergreen-video-fixes.md). Times below are from
before those edits.

**Asked:** will the courses stay true (evergreen), and will the interview
tracks still be worth watching when anyone can ask an assistant? A third
question came with the new releases: does each series work as one video?

**Answer.** Mostly yes. The interview tracks are already built around answers
that run, look right and are wrong, which is the skill that lasts. Statistics
and Database Design are close to timeless. The Large Language Models course is
the one that is ageing quickly. What dates everywhere else is concentrated in
a few places: each track's Part 0, product news, and lines that point at a
website the viewer isn't on.

One report per series, with every finding's time, beat, quote, reason,
replacement line and cost, is in
[`20261222-evergreen-video-review/`](20261222-evergreen-video-review/).

## Scorecard

**Now** is wrong or out of date today. **Ages** is true today and will date.
Interview questions are judged by whether they still test something once an
assistant can answer: **keep**, **reframe** (same answer, better question), or
**cut**.

| Series | Now | Ages | Keep / reframe / cut | In one line |
| --- | --- | --- | --- | --- |
| [Statistics](20261222-evergreen-video-review/Statistics.md) | 0 | 2 | | Ready. Never names regression |
| [Database Design](20261222-evergreen-video-review/DatabaseDesign.md) | 2 | 0 | | Ready after one free ten-second cut |
| [Natural Language Processing](20261222-evergreen-video-review/NaturalLanguageProcessing.md) | 6 | 4 | | Never says "large language model" |
| [Large Language Models](20261222-evergreen-video-review/LargeLanguageModels.md) | 11 | 18 | | The mechanism lasts, the prices don't |
| [Data Analyst](20261222-evergreen-video-review/DataAnalyst.md) | 1 | 14 | 79 / 49 / 28 | Strong; the rapid-fire syntax rounds are weak |
| [Data Scientist](20261222-evergreen-video-review/DataScientist.md) | 2 | 10 | 92 / 56 / 10 | Strong; Part 5, deep learning, is weak |
| [Data Engineer](20261222-evergreen-video-review/DataEngineer.md) | 2 | 15 | 98 / 45 / 14 | Strong; Part 0 promises two things it never delivers |
| [Analytics Engineer](20261222-evergreen-video-review/AnalyticsEngineer.md) | 4 | 15 | 73 / 41 / 20 | Best AI material; Part 3 is dbt configuration |
| [Backend Engineer](20261222-evergreen-video-review/BackendEngineer.md) | 0 | 11 | 92 / 21 / 9 | Nothing wrong today; no production incident |
| [Machine Learning Engineer](20261222-evergreen-video-review/MachineLearningEngineer.md) | 2 | 8 | 110 / 19 / 4 | The most future-proof track |
| [Stand-alone (17)](20261222-evergreen-video-review/StandAlone.md) | 1 | 1 | | Timeless, but 15 of the 17 have no voice |
| **Total** | **31** | **98** | **544 / 231 / 85** | |

Of 860 interview questions judged, 63% can stay as they are and 10% are worth
dropping. (Some rows answer two spoken questions together, so the total is a
little under the number of questions asked.)

## What to change, in order

### 1. Take the market out of the Large Language Models course

Llm-4 [1:46 to 2:47] teaches cost through ten named models under the headline
"The market, October 2026." It was out of date within two months. Every point
it makes works with one example price ("two dollars in, ten out") and three
sizes: small, mid-size, large. The bills in the video stay right, because they
were worked out at those prices. Llm-5 [5:15, 5:24] needs the same.

Four more claims in the course are now wrong:

| Where | It says | Why not |
| --- | --- | --- |
| Llm-1 0:20 | sampling is "a knob you control" | Several current APIs refuse temperature and top-p |
| Llm-1 0:40 | "not because anything decided it in advance" | Interpretability work shows models planning ahead |
| Llm-3 2:23, 2:58 | "nothing inside knows" what it doesn't know | Models carry a partial signal of it |
| Llm-4 0:18, 0:39 | prices "always in the same proportions", and "keep falling" | Neither holds across current price lists |

It also skips how a raw model becomes an assistant, and never mentions tools.
About 3,600 characters in all.

### 2. Tell the NLP viewer why this still matters

The first question in anyone's mind is "why not just ask an LLM?", and the
course doesn't answer it. One new beat in the first minute does: the classical
tools are fast, cheap, repeatable and explainable, and they are the score a
bigger model has to beat. The history also stops in 2013; it needs the
transformer. About 1,700 characters with the smaller fixes.

### 3. Rewrite each interview track's Part 0

All six describe "eight videos" or "nine", website features and a question
count, then report what AI has changed as news. They were the first thing to
date, and one merged video per track breaks them outright. A line that lasts:
"A plausible query is cheap to produce, and a wrong one looks just like a right
one." Roughly 200 to 450 characters each.

### 4. Remove the survey numbers and product news

These are true and attributed, and the
[November drift review](20261120-1530-interview-video-page-drift.md) kept the
dated citations for that reason. For a series meant to last I would now cut
them: the argument around each one reads better without it.

| Where | What | Cost |
| --- | --- | --- |
| Backend, Part 0 1:02, 1:11 | Karat's 2026 survey | Free |
| Backend, Part 7 0:38, 0:49 | Stack Overflow 2025 figures. The 2026 survey dropped the question | Free |
| Backend, Part 9 9:54 to 10:27 | METR's trial, and its own correction | About 90 characters |
| Analytics Engineer, Part 3 10:31 | "dbt v2 … generally available since September 2026" | About 150 to cut, 310 to replace |
| Database Design, Unit 9 3:10, 3:18 | "Postgres eighteen point three". 19 is out | Free |

### 5. Correct the smaller lines that are wrong today

| Where | Line | Correction |
| --- | --- | --- |
| Data Engineer, Part 11 5:34 | pgvector filters after the search and returns too few rows | Since 1.0.0 (2026-12-08) HNSW keeps scanning by default |
| Data Engineer, Part 10 1:52 | Airflow's scheduler re-parses files | In Airflow 3 a separate DAG processor does |
| Analytics Engineer, Part 3 4:44 | you can't test an ephemeral model on its own | You can; run on dbt 1.12 and 2.0 |
| Analytics Engineer, Part 6 3:59 | `LIMIT` never cuts BigQuery cost | On a clustered table it can |
| Analytics Engineer, Part 6 6:53 | Snowflake bills by warehouse size | Adaptive warehouses bill per query |
| Analytics Engineer, Part 7 4:20 | `dbt source freshness` | dbt v2 calls it a legacy subcommand |
| Data Analyst, Part 2 8:24; Data Scientist, Part 9 7:14 | 8,900 bytes drop to 418 | True only in the site's in-browser Python. Free cut |
| Data Scientist, Part 11 0:15 | "This page has nine questions" | It has ten. Free cut |
| Machine Learning, Part 5 1:55 | GELU is the usual choice in transformers | Mostly gated units now, as Part 6 4:45 says |
| Machine Learning, Part 3 3:54 | float32 is "what GPUs run on" | Sixteen bits or fewer |

Two more are worth fixing with them. Data Analyst Part 2 (5:20) and Data
Scientist Part 9 (5:05) ask about a pandas warning that pandas 3.0 removed; ask
about the bug it warned of, which is permanent. And Data Scientist Part 11
(6:40) calls a t-test on skewed revenue "the wrong test", which contradicts
Part 1 of the same track.

### 6. Work one open case through in every interview track

**Done since** ([the six cases](20261223-1100-interview-cases-and-acronyms.md)).

This is the largest gap, and it is the same one in all six. Every question asks
for one decision at a time. Real rounds hand over something vague, and choosing
the problem is the part an assistant can't do. New scenes, and worth more than
all the wording above.

| Track | The missing case |
| --- | --- |
| Data Analyst | "Is the new onboarding working?" Part 0 calls this a third of the interview |
| Data Scientist | "Predict which customers will cancel." Part 0 names it as one of four rounds |
| Data Engineer | An ordinary pipeline design, and a review of a load an assistant wrote. Part 0 promises both |
| Analytics Engineer | "Here is a business. Design the tables." |
| Backend Engineer | "This endpoint got slow an hour ago. Find out why." |
| Machine Learning Engineer | "The loss won't go down." Debug someone else's training code |

### 7. Reframe the lookup questions

231 questions have a good answer behind a question an assistant settles in a
second. Most need one new spoken line: start from the symptom, not the term.
"What is dropout?" becomes "Validation loss is lower than training loss. Is
that a bug?" Do these when a part is being voiced for another reason. The 85
cuts are lower priority still, because questions are numbered aloud.

## Playing as one video

- **Repeated hand-offs.** Many parts end on the sentence the next one opens
  with. Cutting the closing "next" line is free, and the opening has to stay
  because each video is also embedded alone in a lesson. Three pairs in
  Statistics, five in Database Design, three in NLP, six in Machine Learning,
  four in Backend.
- **Deep dives.** Four bonus videos play inside the merged courses and repeat
  the unit before them: Llm-2-1, Llm-4-1, Nlp-2-1 and Nlp-3-1. Leaving them out
  of `video/src/series.ts` takes LLM from 36:15 to 30:17 and NLP from 38:08 to
  32:53, and repairs four broken "next" lines. **Left as they are for now: this
  is the owner's call.** They would need a place in the stand-alone release.
- **"The page."** Spoken often in five of the six tracks (15 lines in Machine
  Learning, 16 in Analytics Engineer, 13 in Data Scientist, 11 in Data
  Engineer, 4 in Backend). One sentence in Part 0 explains it; rewording each
  is better and costs more.
- **Tracks that disagree.** Most viewers will watch one track, but these are
  worth settling: late-arriving dimensions (Data Engineer 4 · 4:15 against
  Analytics Engineer 2 · 4:58), partitioning a million rows (9 · 4:14 against
  6 · 6:38), what `QUALIFY` runs before (1 · 2:14 against 5 · 3:11), and
  Simpson's paradox in a test (Data Analyst 7 · 8:27 against Data Scientist
  7 · 2:48).

## The stand-alone videos

**Fifteen of the 17 are silent.** Only CPointers and LlmTemperature have
narration; the other files in the `videos-landscape` release have no audio
track at all (all 17 were downloaded and checked). They are published as if
finished, so either voice them or hold them back.

| Do | Videos | Why |
| --- | --- | --- |
| Voice first | RandomWalks, SimpsonsParadox, BaseRate | About 3,300 characters. RandomWalks teaches the one thing Statistics lacks, and belongs in its Unit 8 |
| Voice as shorts, if wanted | SqlNullTrap, LeftJoinTrap, WindowFunctions, PandasGroupby, Overfitting, ListVsSet | About 5,900 characters. The interview tracks already cover all six |
| Retire | LlmTemperature, TfIdf, WhyNormalization | The courses now teach the same examples |
| Leave | CPointers, RecursionFib, TypeErasure, BoxSizing, JavaEquality | Programming, with no series to join |

## What it would cost

Narration is about 650,000 characters. Rough totals, counting replacement lines
only:

| Work | Characters | Notes |
| --- | --- | --- |
| Free cuts and on-screen edits | 0 | Scene cues and `check.mjs` pins on a cut line have to move |
| Wording: sections 1 to 5, plus "the page" and the other lines that will date | about 15,000 | Around 2% of the narration |
| Six worked cases and the other new questions | about 10,000 to 12,000 | New scenes too |
| Voicing the three best stand-alones | about 3,300 | Scenes exist |

## Lines to avoid in the next script

Most findings trace to one of these:

1. "Now", "newest", "has changed", "more and more".
2. A named model, a price, or a version number, spoken aloud. Put it on screen,
   where a change is free.
3. A count of website content, or "this page", "this video", "nine videos".
4. A survey percentage standing in for an argument.
5. A default from one library or vendor stated as how the thing works.

## How this was checked, and what wasn't

- Every script was read end to end against its timings and on-screen text. The
  full 13.4 hours were **not** rewatched. Facts, layout and pacing had their
  frame-by-frame reviews in October and November.
- Eighteen frames from the released files were viewed at flagged moments, and
  each showed what the finding describes.
- A script checked quoted lines against the transcripts.
- Product claims were checked against primary sources or by running the code
  (pandas 3.1, dbt 1.12 and 2.0, PostgreSQL 19). Where a source couldn't be
  opened, the finding says so.
- Keep, reframe and cut are judgement. How common AI-allowed rounds are could
  not be confirmed from a primary source, so no finding depends on it.
- Two site pages turned up stale along the way and were not edited:
  `content/interview/data-engineer/pipelines-for-ai.mdx:188` (pgvector's
  iterative scans are now on by default for HNSW) and
  `content/interview/analytics-engineer/data-warehousing.mdx:249` (no mention
  of Snowflake's adaptive warehouses).
