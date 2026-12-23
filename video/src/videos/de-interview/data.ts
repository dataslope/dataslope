// The series this overview introduces: its twelve parts in the track's order,
// each with the watercolor hero its own folder holds and the number of
// questions it answers (none for the last, which works one case), under a short title that fits its column. The counts
// are kept here and nowhere else, and only the bars show them: no total is
// spoken. check.mjs fails when a part's own plan beat says another number.
// Pure.

export const VIDEO = "de-interview";

/** The meerkat is generated and imported
 *  (public/images/de-interview/). */
export const ILLUSTRATIONS = true;

/** `questions` is null for the part that works a case from start to finish. */
export type Part = { n: number; title: string; questions: number | null; video: string; hero: string };

export const PARTS: readonly Part[] = [
  { n: 1, title: "SQL I", questions: 22, video: "de-sql-patterns", hero: "de-sql-patterns-koala" },
  { n: 2, title: "SQL II", questions: 10, video: "de-sql-performance", hero: "de-sql-performance-cheetah" },
  { n: 3, title: "Modeling I", questions: 15, video: "de-dimensional-modeling", hero: "de-dimensional-modeling-starfish" },
  { n: 4, title: "Modeling II", questions: 15, video: "de-modeling-history", hero: "de-modeling-history-chameleon" },
  { n: 5, title: "Python", questions: 18, video: "de-python", hero: "de-python-ant" },
  { n: 6, title: "Pipelines", questions: 11, video: "de-pipelines", hero: "de-pipelines-mole" },
  { n: 7, title: "Distributed", questions: 17, video: "de-distributed", hero: "de-distributed-honeybee" },
  { n: 8, title: "Streaming", questions: 15, video: "de-streaming", hero: "de-streaming-salmon" },
  { n: 9, title: "Warehousing", questions: 9, video: "de-warehousing", hero: "de-warehousing-hamster" },
  { n: 10, title: "Orchestration", questions: 14, video: "de-orchestration", hero: "de-orchestration-collie" },
  { n: 11, title: "Pipelines for AI", questions: 11, video: "de-pipelines-for-ai", hero: "de-pipelines-for-ai-llama" },
  { n: 12, title: "A case", questions: null, video: "de-case", hero: "de-case-kangaroo" },
];

/** The part number of each topic video, by its folder, so a label that points
 *  at a part ("Parts 1–2", "Part 11") follows PARTS if the order changes. */
export const partOf = (video: string): number => {
  const part = PARTS.find((p) => p.video === video);
  if (!part) throw new Error(`no part is the video ${video}`);
  return part.n;
};
