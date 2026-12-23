// The series this overview introduces: the eleven parts of the Analytics
// Engineer track in series order (this overview, the nine topic videos, then
// the case), each with how many numbered questions its own script asks, its
// watercolor hero and a short title that fits its column. The counts come
// from check.mjs, which reads every part's script.ts ("Question one." to the
// last) and writes them to results.json, so a bar cannot drift from what a
// viewer hears. Pure.

import results from "./results.json" with { type: "json" };

export const VIDEO = "ae-interview";

/** The platypus and the two small spots in illustrations.json (the easel
 *  beside the dashboard, the assistant's speech bubble) are generated and
 *  imported (public/images/ae-interview/). */
export const ILLUSTRATIONS = true;

export type Part = {
  n: number;
  /** A short title that fits a column; the opener carries the full one. */
  title: string;
  video: string;
  /** The hero's illustration id, `<folder>-<creature>` as every video's
   *  illustrations.json names it; the creature is the plan's. */
  hero: string;
};

export const PARTS: readonly Part[] = [
  { n: 0, title: "The interview", video: "ae-interview", hero: "ae-interview-platypus" },
  { n: 1, title: "Facts and grain", video: "ae-facts-and-grain", hero: "ae-facts-and-grain-sparrow" },
  { n: 2, title: "Changing dimensions", video: "ae-changing-dimensions", hero: "ae-changing-dimensions-hermit-crab" },
  { n: 3, title: "dbt", video: "ae-dbt", hero: "ae-dbt-weaver-bird" },
  { n: 4, title: "Incremental", video: "ae-incremental", hero: "ae-incremental-snail" },
  { n: 5, title: "Advanced SQL", video: "ae-advanced-sql", hero: "ae-advanced-sql-giraffe" },
  { n: 6, title: "Warehousing", video: "ae-warehousing", hero: "ae-warehousing-camel" },
  { n: 7, title: "Testing", video: "ae-testing", hero: "ae-testing-woodpecker" },
  { n: 8, title: "Metrics", video: "ae-metrics", hero: "ae-metrics-pelican" },
  { n: 9, title: "AI assistants", video: "ae-ai-semantic-layer", hero: "ae-ai-semantic-layer-dolphin" },
  { n: 10, title: "A case", video: "ae-case", hero: "ae-case-bear" },
];

const QUESTIONS: Readonly<Record<string, number>> = results.questions;

/** How many numbered questions a part's script asks (this overview and the
 *  case ask none). */
export const questionsOf = (p: Part): number => {
  const q = QUESTIONS[p.video];
  if (q === undefined) throw new Error(`results.json has no question count for ${p.video}: run check.mjs`);
  return q;
};

/** The parts after this overview, the nine topic videos and the case: the
 *  columns of the bar chart. */
export const TOPIC_PARTS: readonly Part[] = PARTS.filter((p) => p.n > 0);

/** The part number of each video, by its folder, so a label that points at
 *  a part ("Part 9") follows PARTS if the order changes. */
export const partOf = (video: string): number => {
  const part = PARTS.find((p) => p.video === video);
  if (!part) throw new Error(`no part is the video ${video}`);
  return part.n;
};
