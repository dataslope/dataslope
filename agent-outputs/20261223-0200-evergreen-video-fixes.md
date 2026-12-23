# Evergreen video fixes: what was changed, and what wasn't

Follows the [evergreen review](20261222-2245-evergreen-video-review.md). The
owner chose "Cuts & wording fixes", which is sections 1 to 5 of that review and
its notes on playing as one video.

**Result:** 91 of the 118 videos changed, 89 of them in what is said. About
28,000 characters of narration are new, nearly twice the 15,000 the review
estimated. Another 493 sentences were cut or replaced. The Backend, Data
Engineer, Analytics Engineer and Machine Learning Part 0s, and the LLM course,
took more rewriting than the estimate allowed.

The full was/now table for each series, with a reason for each line, is in
[`20261222-evergreen-video-review/fixes/`](20261222-evergreen-video-review/fixes/).

## What changed

| Series | Main changes |
| --- | --- |
| Large Language Models | Three example sizes replace the ten-model price table. New: how a raw model becomes an assistant, and tools. Corrected: planning ahead, "nothing inside knows", stable price ratios |
| Natural Language Processing | New: why not just ask an LLM, how to score a classifier, and the 2017 transformer |
| Statistics | New: regression as the way to hold a confounder fixed |
| Database Design | Free cuts, and one new closing line in Unit 5 |
| All six interview tracks | Part 0 says what each round tests when an assistant can write the answer, not how AI has changed hiring. Survey figures, product news, "the page" and most repeated hand-offs are gone |

The tracks that disagreed now give the same answer on late-arriving dimensions,
small partitions, `QUALIFY` order and Simpson's paradox.

## Lesson pages corrected to match

- **How LLMs Work:** `what-a-language-model-is`, `why-models-hallucinate`,
  `pricing-structure`
- **Natural Language Processing:** `interesting-discussions`, `next-steps`
- **Interview prep:** Data Analyst (4 pages), Data Scientist (2), Data Engineer
  (3), Analytics Engineer (3), Backend Engineer (2), Machine Learning Engineer
  (1)

## A check that wasn't checking

`npm run check:frames` is meant to fail when an illustration is drawn larger
than its pixels. It had been counting **zero** images, so it always passed:
Remotion's `<Img>` draws nothing in a render that saves no pictures, which is
how the check runs. `src/components/Illustration.tsx` now uses a plain `<img>`
in that mode. Run again over all 91 changed
videos, it measured 281 illustrations and found none too large.

## Not done

- **Section 6**, one open case worked through in each interview track. Done
  since: [the six cases](20261223-1100-interview-cases-and-acronyms.md).
- **Section 7**, the 231 questions to reframe and 85 to cut. Only the few in
  each report's top ten were reworded.
- **The four deep dives** (Llm-2-1, Llm-4-1, Nlp-2-1, Nlp-3-1) still play inside
  the merged courses. That is the owner's call.
- **The 15 silent stand-alone videos** are still silent.

## How this was checked

- 90 tests, types, lint and every word cue pass in `video/`.
- Speech starts where its cue says, within 0.11 s, in every changed video.
- Every new or re-cut clip is within 3 loudness units of its video's median.
  Nine in ten fall between 0.7 below and 1.3 above.
- Every changed series' `check.mjs` was rerun except
  `da-spreadsheets`, which needs a local HyperFormula.
- In 14 key videos (every Part 0, and the ones with new scenes), effects
  stay at least 7 dB under the voice, except two older ones in Stats-8 (1:58 and
  4:06) that come within 5 to 6 dB for a moment.
- **Nobody has listened to the new audio**, and no full render has been watched.
  Listen first to Llm-3 from "So far, this machine only continues text", Nlp-1
  from "You could hand most of this to a large language model", and any
  track's Part 0.
