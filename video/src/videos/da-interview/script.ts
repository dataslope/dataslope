import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "The Data Analyst interview" (16:9), Part 0 of the Data
 * Analyst interview prep videos
 * (agent-outputs/20261021-2314-data-analyst-interview-video-plan.md), after
 * content/interview/data-analyst/index.mdx: what the loop looks like, the four
 * things interviewers probe, why checking a query is one of them, and what the
 * nine parts cover, then the bridge into Part 1.
 *
 * It opens the track's one merged video and is embedded alone on the role
 * page, so it speaks of parts, never of videos or pages, and counts nothing
 * but its own questions. What it says about AI is kept to what lasts: a wrong
 * query looks like a right one, and each round has its own rule. Part 8
 * answers the rest.
 *
 * Its own opening, as every part has had since Part 4: three columns for the
 * three parts of the loop, then the nine parts as a grid of their own
 * watercolor heroes: eight topic parts, and the case.
 *
 * Facts: the page's own wording for the loop and the probes; the two queries
 * and their totals are Part 8's date boundary (da-ai-assisted's results.json);
 * the eight topic parts and their 156 questions, counted from the parts
 * themselves by check.mjs, which also checks the "nine" and the "156" said
 * below. The ninth part is one open question, so it adds none to the count.
 *
 * Written for Drew's ear: "AI" and "BI" are spelled out the first time.
 */
export const script: NarrationScript = {
  id: "da-interview",
  voice: "drew",
  minPause: COURSE_MIN_PAUSE,
  tail: 2.6,
  beats: [
    {
      id: "loop",
      scene: true,
      text: "A data analyst interview usually comes in three parts. First, a SQL screen, live or as a take-home. A few questions on spreadsheets and statistics. And a conversation that starts with: how would you analyze this?",
      pauseAfter: 0.8,
    },
    {
      id: "probe",
      scene: true,
      text: "Across the three parts, interviewers probe four things. SQL fluency: joins, GROUP BY, WHERE against HAVING, CASE, and window functions. Framing: picking the right grain, meaning what one row stands for, handling nulls, and not counting anything twice after a join. Communication: your assumptions, your caveats, and what you'd check next. And tools: a spreadsheet, and a BI tool, short for business intelligence, like Tableau, Power BI or Looker.",
      pauseAfter: 0.8,
    },
    {
      id: "ai",
      scene: true,
      text: "An AI assistant can write a plausible query in seconds, and a wrong one looks just like a right one. So expect to be handed one, and asked: is it right?",
      pauseAfter: 0.7,
    },
    {
      id: "ai-rounds",
      text: "Some coding rounds allow an assistant, and others ban it. So practice without one, and ask the recruiter about each round.",
      pauseAfter: 0.8,
    },
    {
      id: "series",
      scene: true,
      text: "Nine parts follow. Eight of them cover a hundred and fifty-six questions, from SQL to checking an assistant's work.",
    },
    {
      id: "series-how",
      text: "Each part works through the questions that need a figure, then takes the rest quickly.",
    },
    {
      id: "series-case",
      text: "The ninth is a case, start to finish.",
      pauseAfter: 0.8,
    },
    { id: "next", text: "Next: SQL." },
  ],
};
