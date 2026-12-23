// The parts this overview introduces: the eleven topic parts in the track's
// order, under the titles their own openers carry in the merged video, each
// with the watercolor hero its own folder holds and the number of questions
// it answers, counted from the parts by check.mjs into results.json; and the
// twelfth, a case, which has no numbered questions to count. The two
// perfect scores of the "tell when it's wrong" figure are Part 10's and Part
// 3's. Pure.

import { HOOK } from "../ds-ml-evaluation/data";
import { RETAIN } from "../ds-sql/data";
import results from "./results.json" with { type: "json" };

export const VIDEO = "ds-interview";

/** The otter is generated through the Batch API; this waits on its import. */
export const ILLUSTRATIONS = true;

export type Part = { n: number; title: string; questions: number; video: string; hero: string };

const HEROES: readonly { title: string; video: string; hero: string }[] = [
  { title: "Statistics", video: "ds-statistics", hero: "ds-statistics-hedgehog" },
  { title: "Probability", video: "ds-probability", hero: "ds-probability-rabbit" },
  { title: "Evaluating models", video: "ds-ml-evaluation", hero: "ds-ml-evaluation-beaver" },
  { title: "Machine learning models", video: "ds-ml-models", hero: "ds-ml-models-raccoon" },
  { title: "Deep learning", video: "ds-deep-learning", hero: "ds-deep-learning-octopus" },
  { title: "Experiment design", video: "ds-experiment-design", hero: "ds-experiment-design-heron" },
  { title: "Experiments in practice", video: "ds-experiments-in-practice", hero: "ds-experiments-in-practice-turtle" },
  { title: "Product sense and metrics", video: "ds-product-sense", hero: "ds-product-sense-squirrel" },
  { title: "Python and pandas", video: "ds-python-pandas", hero: "ds-python-pandas-badger" },
  { title: "SQL for data science", video: "ds-sql", hero: "ds-sql-seal" },
  { title: "Evaluating LLMs", video: "ds-llm-evaluation", hero: "ds-llm-evaluation-parrot" },
];

export const PARTS: readonly Part[] = HEROES.map((p, i) => {
  const counted = results.parts[i];
  if (counted?.part !== p.video) throw new Error(`results.json has ${counted?.part} where Part ${i + 1} is ${p.video}`);
  return { n: i + 1, questions: counted.questions, ...p };
});

/** The last part: one case, from the interviewer's sentence to the answer. */
export const CASE = { n: PARTS.length + 1, title: "Who will cancel?", video: "ds-case", hero: "ds-case-lion" };

/** The track's questions, each answered once: the sum of the parts (158). */
export const QUESTIONS: number = results.questions;

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** Part 10's one-line SELECT, its alias on a line of its own, so the listing
 *  has the width to set the query at the size the model beside it takes. */
const aliasBelow = (lines: readonly string[]) => lines.flatMap((l) => l.replace(/ (AS \w+)$/, "\n       $1").split("\n"));

/** Two answers that look perfect, each beside what it should have said: Part
 *  10's retention, counted over an inner join that dropped the users who
 *  left, and Part 3's tree, scored on the rows it trained on. */
export const WRONG = {
  query: { lines: aliasBelow(RETAIN.innerRate.lines), says: pct(Number(RETAIN.innerRate.rows[0][0])), really: pct(Number(RETAIN.leftRate.rows[0][0])) },
  model: {
    lines: ["tree = DecisionTreeClassifier()", "tree.fit(X_train, y_train)", "tree.score(X_train, y_train)"],
    says: pct(HOOK.train),
    really: pct(HOOK.test),
  },
};
