// The parts this overview introduces: the eight topic parts in the track's
// order, each with the watercolor hero its own folder holds and the number of
// questions it answers, counted from the parts by check.mjs into
// results.json; then the case, one open question that adds none. The two queries of the "is it right?" figure are Part 8's.
// Pure.

import { BOUNDARY } from "../da-ai-assisted/data";
import results from "./results.json" with { type: "json" };

export type Part = { n: number; title: string; questions: number; video: string; hero: string };

const HEROES: readonly { title: string; video: string; hero: string }[] = [
  { title: "SQL", video: "da-sql", hero: "da-sql-desk" },
  { title: "Pandas", video: "da-pandas", hero: "da-pandas-panda" },
  { title: "Statistics & communication", video: "da-statistics-communication", hero: "da-statistics-communication-elephant" },
  { title: "Advanced SQL", video: "da-advanced-sql", hero: "da-advanced-sql-penguin" },
  { title: "Excel & spreadsheets", video: "da-spreadsheets", hero: "da-spreadsheets-marmot" },
  { title: "Data visualization", video: "da-visualization", hero: "da-visualization-duck" },
  { title: "A/B testing & metrics", video: "da-ab-testing", hero: "da-ab-testing-fox" },
  { title: "AI-assisted analysis", video: "da-ai-assisted", hero: "da-ai-assisted-owl" },
];

export const PARTS: readonly Part[] = HEROES.map((p, i) => {
  const counted = results.parts[i];
  if (counted?.part !== p.video) throw new Error(`results.json has ${counted?.part} where Part ${i + 1} is ${p.video}`);
  return { n: i + 1, questions: counted.questions, ...p };
});

/** The ninth part, which asks one open question rather than a list of them. */
export const CASE = { n: PARTS.length + 1, title: "A case", video: "da-case", hero: "da-case-hare" } as const;

/** The track's questions, each answered once: the sum of the parts. */
export const QUESTIONS: number = results.questions;

/** One January total, asked two ways: the assistant's BETWEEN, which stops as
 *  the 31st begins, and the half-open range that keeps the whole day. Only
 *  the last line differs. */
export const PAIR = {
  wrong: { lines: BOUNDARY.assistant.lines, total: BOUNDARY.assistant.rows[0][0] },
  right: { lines: BOUNDARY.halfOpen.lines, total: BOUNDARY.halfOpen.rows[0][0] },
};
