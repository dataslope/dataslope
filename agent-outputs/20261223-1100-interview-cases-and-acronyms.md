# Six interview cases, and how the acronyms are said

Closes section 6 of the [evergreen review](20261222-2245-evergreen-video-review.md):
each interview track now ends on one open-ended case, worked from the first
question to what you would say to the interviewer.

| Track | Part | The case | What it turns on |
| --- | --- | --- | --- |
| Data Analyst | 9 | "Is the new onboarding working?" | What the question means before what the data says |
| Data Scientist | 12 | "Predict which customers will cancel" | Which day you stand on, and what the model is for |
| Data Engineer | 12 | "Would you ship this pipeline?" | Late, changed and deleted rows, and a check before finance reads it |
| Analytics Engineer | 10 | "Design the tables for a subscription company" | What one row is, and what "revenue" means |
| Backend Engineer | 10 | "This endpoint got slow an hour ago" | Reading the evidence in order, not guessing |
| Machine Learning Engineer | 11 | "The loss won't go down. Debug it" | Three silent faults, and one test for each |

An AI assistant gives a quick, plausible and wrong answer in several of them.
That is the point: the work left over is asking, checking and deciding.

- Every number is from code that runs: each case's `check.mjs` builds its data,
  runs what the page shows, writes `results.json`, and fails if the narration
  says a number it did not measure.
- Each track's opener now lists the case, and each former last part hands over
  to it.
- The Data Analyst's AI part lost its old closing line, which would have ended
  the series one part early.

## Chapter lists

A series' `.chapters.txt` now writes "Unit 1 - Thinking statistically", with a
plain hyphen, where it had a middle dot.

## Acronyms

LLM is sent to the voice spelled as it sounds (`SAY` in
`video/src/narration/lexicon.ts`), and every line that says it was recorded
again. For the others, every initialism in the narration was timed, and the
128 slowest lines were tried again with a beat's new `quick` list. The new
take was kept where it was at least a tenth quicker (72 lines) and the old
recording put back where it was not (56). The new lines match the old in
length and loudness, and every cue still lands.

## Tools

`npm run check:design` measures type, contrast and both ends of every arrow
(see "Checks" in `video/README.md`). It was written for the
[design review](20261223-1100-video-design-and-newcomer-review.md).
