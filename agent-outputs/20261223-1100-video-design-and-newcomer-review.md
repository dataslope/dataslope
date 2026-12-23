# Video review: design, and watching without the website

Two questions about the 113 released videos: do the pages look right (type, color, arrows, layout), and can someone follow each video who has read nothing on Dataslope?

Eight reviewers watched every video as newcomers: all of the narration, and the last frame of every scene. A script then measured every video, one frame every three seconds: the size and contrast of all text, and where both ends of every arrow land. The serious findings, every factual one in the table below, and each arrow the script flagged at either end were then checked again on the real frames.

The full list, video by video, is in [findings.md](20261223-video-design-and-newcomer-review/findings.md).

## Done since

This page describes the videos as they were released on 2026-12-23. These parts of it are now fixed:

- **Statements:** all 28 in section 1, on the page and in the narration, along with the lessons that made the same mistakes.
- **Words:** terms a newcomer would not know get a short explanation, and the videos no longer carry any mention of "the lesson", "the course" or a unit number.
- **Pages:** the seven broken ones.
- **Type:** words are at least 22 px, and code and tables are larger. Code under 22 px went from 51% to none. Superscripts, subscripts and one kind of table badge stay smaller.
- **Color:** text on a colored band is black, and the bands are lighter. Text below 3:1 contrast went from 4.6% to 1.7%. Red only means wrong. A page colors a few key words, not whole sentences.
- **Arrows:** one open arrowhead everywhere.
- **Spacing:** the numbers under an axis stand 9 px below their tick marks, up from 4 to 7 px, and labels keep clear of axes, gridlines and upright lines. `check:design` now lists any that do not.
- **Page turns:** a page stays up until the next one arrives, and a question shows together with its number. Some turns used to be blank for two to three seconds.
- **Stillness:** no re-recorded video holds the same picture for three seconds or more.
- **Pictures:** one was added, for the opening of the Data Analyst series, the only series without one. The rest of the pages were looked at and left as they are, since more pictures would crowd them.
- **The full list:** all 369 findings have been checked against the current pages. The earlier rounds had already fixed 212 of them, and the last round fixed the other 157. None are left.

Still open: the choice of which interview questions to reframe or cut.

## The short answer

| Question | Answer |
| --- | --- |
| Can each video be followed alone? | Yes for nearly all. The usual gap is a word used before it is explained. Fourteen on-screen captions and one spoken line also mention "the lesson" or "the course" in videos that stand alone. |
| Are the font sizes natural? | Headings, yes. Code and tables are too small: 51% of code is under 22 px on a 1920 px page, often beside a large empty area. |
| Do the colors work? | The palette does. Colored text on a tint of its own color does not: about 4.6% of all text falls below 3:1 contrast, most of it there. About a fifth of it is purple keywords and orange numbers on the grey code panel, which land just under. |
| Are the arrows placed well? | Mostly. Of 1,194 arrows, 277 were flagged at one end or the other and looked at, and nearly all of those were fine. The list has 31 arrow findings, and 9 of them are clearly noticeable. |

## The numbers

369 findings: 6 severe, 163 clearly noticeable, 200 polish. Four more were already fixed on the branch that adds the six cases. The three columns on the right count the severe and noticeable ones only.

| Series | Videos | Severe | Noticeable | Polish | Hard to follow | Wrong or contradictory | Look |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Data Analyst | 9 | 0 | 11 | 19 | 5 | 2 | 4 |
| Data Scientist | 12 | 0 | 21 | 25 | 6 | 3 | 12 |
| Data Engineer | 12 | 0 | 18 | 19 | 8 | 3 | 7 |
| Analytics Engineer | 10 | 1 | 17 | 16 | 10 | 1 | 7 |
| Backend Engineer | 10 | 0 | 13 | 34 | 2 | 3 | 8 |
| Machine Learning Engineer | 11 | 0 | 22 | 31 | 8 | 5 | 9 |
| Statistics | 9 | 3 | 21 | 15 | 14 | 7 | 3 |
| Database design | 9 | 0 | 15 | 11 | 8 | 3 | 4 |
| Large language models | 7 | 2 | 12 | 8 | 10 | 3 | 1 |
| Natural language processing | 7 | 0 | 4 | 8 | 2 | 0 | 2 |
| Stand-alone videos | 17 | 0 | 9 | 14 | 6 | 1 | 2 |

## 1. Say something wrong

All checked: the arithmetic was redone, and the claim was compared with the script or the frame.

| Video | Time | Now | Should be |
| --- | --- | --- | --- |
| Stats-9, in practice | 1:49 | Explores all 244 bills, then tests the hunch on 73 of the same bills, "that never had a say in the hunch" | Split before exploring, or test on new bills |
| Stats-8, interpreting | 7:03 | Simpson's paradox is one of three traps "shaped by the data" | Two traps. Simpson's comes from a lurking variable, and fresh data would show it again |
| Llm-3, generation | 5:05 | "Every token attends to every other token" | Itself and the tokens before it, as chapter 2 teaches |
| Llm-5, benchmarks | 4:27 | Two models still close after thirty examples "probably are" equal | Thirty can't tell: 80% and 70% look that close about four times in ten |
| Llm-2, meaning | 4:59 | A token never sees later ones, but the chapter's own example needs "big", which comes after "it" | Add a sentence on where the two meet |
| Stats-1, thinking | 5:08 | "Would doubling it mean anything?" separates quantities from labels | It fails for temperatures and years. Ask whether the gap between two values means anything |
| Stats-4, distributions | 5:41 | "A z of two isn't a two percent chance", beside 97.7% | "A z isn't a probability. It's a position" |
| Stats-4, distributions | 6:38 | The raw data "can't" give a 95th percentile | It can. The model gives it from two numbers |
| Stats-5, sampling | 2:19 | "Variance ± 0.68, one standard deviation" | "Scatter": a standard deviation isn't a variance |
| Stats-6, estimation | 2:09 | "A wider interval isn't safer" | It misses less often, and says less |
| DataScientist-1, statistics | 3:38 | "Its width is the precision" | The narrower, the more precise |
| DataScientist-1, statistics | 8:39 | Ten t-tests flag something "about a third of the time" | More than a quarter: 28.5% |
| DataScientist-4, models | 7:14 | After PCA "the species still separate" | One does. The other two overlap |
| DataAnalyst-6, visualization | 1:10 | Saturation has "about three times the error" | The order is published. These numbers are not |
| DataAnalyst-8, AI-assisted | 6:13 | Screen: "a rerun gives the same labels" | "Rerun a sample to check", as the voice says |
| DataEngineer-7, distributed | 1:41 | "Only a shuffle still writes to local disk" | So does any step that runs out of memory |
| DataEngineer-9, warehousing | 6:44 | Iceberg compacts small files "for you" | You run or schedule it |
| AnalyticsEngineer-7, testing | 5:06 | The command on screen lacks `--defer` | Add it |
| BackendEngineer-1, system design | 6:15 | "This diagram has three" single points of failure | The ID counter is a fourth |
| BackendEngineer-5, concurrency | 10:52 | "All of this was about code running at the same time" | "Work that overlaps in time", which is question one's point |
| MachineLearningEngineer-1 | 6:45 | "Every user" on both sides | Most users: some drawn columns aren't |
| MachineLearningEngineer-2 | 6:14 | "More than tripled", beside ×4.3 and ×4.8 | "More than quadrupled" |
| MachineLearningEngineer-4 | 1:46 | "No such formula" for a median's error | There is one. It isn't that simple |
| MachineLearningEngineer-5 | 9:32 | 22 million multiply-adds sounds costly | A seventh of the dense layer's |
| DbDesign-1 | 2:47 | "Even a type is a rule", told with a units mix-up | A column's name can carry the unit |
| DbDesign-8 | 2:23 | "Copies one fact, on purpose" | Two facts, as chapter 7 says |
| DbDesign-9 | 1:30 | Two bars look like a benchmark, but their lengths are invented | Label them a sketch, or drop them |
| RecursionFib | 0:20 | "8 of the 15 calls" repeat work | 9, and one bubble is the wrong color |

## 2. Leave a newcomer behind

A clause each would fix most of these.

- **Database design:** Postgres, SQL and schema are never introduced (chapter 1), nor "join" (3) or "left join" (5).
- **Statistics:** "a critical value, two point oh one" arrives without a meaning (6, severe). A histogram's bar, the box plot and the normal curve are used before they are explained (2). "Churned", "convert" and "Welch's t-test" never are.
- **A/B testing (DataAnalyst-7):** standard error and power are used several questions before they are explained.
- **AI topics:** embeddings (DataEngineer-11) and attention's query, key and value (DataScientist-5) are named but not explained.
- **Numbers from nowhere:** "over six million" rows (AnalyticsEngineer-4 and DataEngineer-10) needs a starting count that is only in the code. "Eighty percent of the way" (DataAnalyst-3) needs one line of arithmetic.
- **"The lesson" on screen:** LeftJoinTrap, ListVsSet, WindowFunctions, RecursionFib (2), RandomWalks, TfIdf (5), Nlp-5 (2, and once in the voice), and "Unit 4" in Llm-3.

## 3. Pages that need repair

- **AnalyticsEngineer-9, 1:36 (severe):** a long arrow runs to the edge of the page and points at nothing.
- **BackendEngineer-9, 5:18:** in the finished design, a cache hit has no way back, and nothing takes jobs off the queue.
- **MachineLearningEngineer-8, 2:57:** the triggers point at "Train", the third box, past the checks the answer is about.
- **DataEngineer-8, 9:03:** the "slow down" arrow stays on screen while the voice says Kafka doesn't do this.
- **DataScientist-4, 2:32:** the decision tree has lost its top edges.
- **DbDesign-4, 3:16:** three rules side by side, in the smallest type of the course.
- **DbDesign-1, 2:47:** the chapter's best story has its emptiest page.

## 4. Style, across the whole set

These are choices, because each touches many pages.

1. **Bigger code and tables.** Many pages set code at 19 to 21 px and leave a third of the page empty. On a phone held sideways, 19 px comes out at about 8. Most would fit at 24 to 26 px with the result under the code instead of beside it.
2. **Black text on tints.** Blue, green, purple or orange text on a pink, green or yellow band is the hardest thing to read in these videos, and the band already carries the color. On plain white the brand colors measure 3.0 to 3.4:1. That is fine for headings and labels, and weak for code at 19 px, which is one more reason for the first item.
3. **Curly apostrophes.** Titles mix straight ones (What's) with curly ones (What’s): about 500 against 83.
4. **Clear what's finished.** Old material stays on the page and squeezes the current point into a corner.
5. **No notes to ourselves.** "Run for real", "Drawn: it needs two sessions at once" and "seed 1; no provider is called" mean nothing to a viewer.
6. **Stronger last pages.** Closing pages and quick-question rounds are the weakest: small, scattered, or missing the table the answer rests on.
