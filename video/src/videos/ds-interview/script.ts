import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "The Data Scientist interview" (16:9), Part 0 of the Data
 * Scientist interview prep videos
 * (agent-outputs/20261022-0445-data-scientist-interview-video-plan.md), after
 * content/interview/data-scientist/index.mdx: the four kinds of round, the
 * five things interviewers probe across the loop, why each of them is about
 * telling when an answer is wrong, and what the twelve parts hold (eleven of
 * questions, then one case), and the bridge into Part 1.
 *
 * It opens the track's one merged video and is embedded alone on the role
 * page, so it speaks of parts, never of videos or pages, and counts nothing
 * but its own questions. What it says about AI is kept to what lasts: an
 * assistant can write the work, and the interview asks whether you can judge
 * it. Part 11 answers the rest.
 *
 * Its own opening, unlike the Data Analyst overview's three columns: the loop
 * as a route with four stops, then the five things as columns, a query and a
 * model that both report a perfect hundred and are both wrong, and the twelve
 * parts as a strip of their own watercolor heroes, with the otter as this
 * part's own.
 *
 * Facts: the page's own wording for the loop and the probes; the query is
 * Part 10's inner join over January's users (100%, where the left join gives
 * 50%), and the model is Part 3's unpruned tree (100% on its training rows,
 * 84% on the others), both read from those parts' results.json; the 158
 * questions of the first eleven parts, counted from the parts themselves by
 * check.mjs. The twelfth is a case and adds none.
 *
 * Written for Drew's ear: initialisms in plain caps, and no sentence opens
 * with "A" before an initialism.
 */
export const script: NarrationScript = {
  id: "ds-interview",
  voice: "drew",
  minPause: COURSE_MIN_PAUSE,
  tail: 2.6,
  beats: [
    {
      id: "loop",
      scene: true,
      text: "Most data scientist loops run four kinds of round. Probability and statistics questions. A modeling case: how would you predict this? An experiment to design, usually an A B test. And a coding screen, in Python and pandas or in SQL.",
      pauseAfter: 0.8,
    },
    {
      id: "probe",
      scene: true,
      text: "Across the loop, interviewers probe five things.",
    },
    {
      id: "probe-list",
      text: "Statistics and probability: distributions, tests and intervals. Modeling: the bias and variance trade-off, regularization, validation, and the metric you pick. Experimentation: the design, its power, and the pitfalls. Coding, in pandas, NumPy and SQL. And communication: explaining a model and its caveats to someone who doesn't build them.",
      pauseAfter: 0.8,
    },
    {
      id: "ai",
      scene: true,
      text: "An assistant can write the query and fit the model. These rounds test whether you can tell when it's wrong.",
      pauseAfter: 0.7,
    },
    {
      id: "ai-rounds",
      text: "And some coding rounds allow an assistant and grade how you check its work. Others ban it, so ask the recruiter about each round.",
      pauseAfter: 0.8,
    },
    {
      id: "series",
      scene: true,
      text: "There are a hundred and fifty-eight questions here, from statistics to LLM evaluation.",
    },
    {
      id: "series-how",
      text: "In every part, the questions worth a figure come first, and the one-line answers close it.",
    },
    {
      id: "series-case",
      text: "The last one is different: a case, start to finish.",
      pauseAfter: 0.8,
    },
    { id: "next", text: "Next: Statistics." },
  ],
};
