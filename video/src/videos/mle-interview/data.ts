// The parts this overview introduces: the ten topic videos of the Machine
// Learning Engineer track in order, then the case that ends it. Each comes
// with its watercolor hero and a short title that fits its column, and each
// topic video with the questions it answers. A part's count is the one it gives itself in its opening ("Eighteen questions: thirteen
// worked through, then five quick ones."), so the bar a viewer sees here is
// the number they hear when that part starts. check.mjs reads each part's
// script and fails when the two differ, or when the narration stops saying
// the total. Pure.

export const VIDEO = "mle-interview";

/** The red panda and the two small spots (coin purse, whiteboard marker) in
 *  illustrations.json; generated and imported by the builder. The red panda
 *  is also the track's YouTube thumbnail animal. */
export const ILLUSTRATIONS = true;

export type Part = {
  n: number;
  title: string;
  video: string;
  /** The hero's illustration id, `<folder>-<creature>`; check.mjs warns if
   *  the part's illustrations.json does not hold this id. */
  hero: string;
  /** The questions the part answers, by its own count. */
  questions: number;
};

export const PARTS: readonly Part[] = [
  { n: 1, title: "Generalization", video: "mle-generalization", hero: "mle-generalization-flamingo", questions: 12 },
  { n: 2, title: "Models", video: "mle-models", hero: "mle-models-toucan", questions: 18 },
  { n: 3, title: "Coding", video: "mle-coding", hero: "mle-coding-tree-frog", questions: 15 },
  { n: 4, title: "Statistics", video: "mle-statistics", hero: "mle-statistics-zebra", questions: 17 },
  { n: 5, title: "Deep learning", video: "mle-deep-learning", hero: "mle-deep-learning-orangutan", questions: 15 },
  { n: 6, title: "NLP and LLMs", video: "mle-nlp-llms", hero: "mle-nlp-llms-dolphin", questions: 19 },
  { n: 7, title: "System design", video: "mle-system-design", hero: "mle-system-design-giraffe", questions: 17 },
  { n: 8, title: "MLOps", video: "mle-mlops", hero: "mle-mlops-walrus", questions: 17 },
  { n: 9, title: "Serving LLMs", video: "mle-serving-llms", hero: "mle-serving-llms-kingfisher", questions: 4 },
  { n: 10, title: "LLM evals", video: "mle-llm-evals", hero: "mle-llm-evals-pelican", questions: 6 },
];

/** The last part: one open-ended prompt, worked start to finish. It asks no
 *  numbered question, so it has a column on the chart and no bar. */
export const CASE = { n: 11, title: "A case", video: "mle-case", hero: "mle-case-anteater" } as const;

/** Every question the ten topic parts work through (140). */
export const QUESTIONS = PARTS.reduce((a, p) => a + p.questions, 0);

/** The topic videos whose hero is in public/images/<video>/<hero>.webp
 *  already. The parts are drawn alongside this one, and a render cannot
 *  look for a file that may not be there (a missing image fails it), so the
 *  series chart draws a part's hero only once its folder is listed here, and
 *  leaves the rest out. check.mjs fails when a listed hero's file is missing
 *  and warns when a hero's file is there but not listed, so switching one on
 *  is one line. */
export const HEROES_IN: ReadonlySet<string> = new Set([
  "mle-generalization",
  "mle-models",
  "mle-coding",
  "mle-statistics",
  "mle-deep-learning",
  "mle-nlp-llms",
  "mle-system-design",
  "mle-mlops",
  "mle-serving-llms",
  "mle-llm-evals",
  "mle-case",
]);

/** The index's three rounds ("rounds"), as the screen names them. */
export const ROUNDS = ["Coding", "ML concepts", "ML system design"] as const;

/** The index's four probes ("rounds-probe" to "rounds-ops"), their topics as
 *  the page lists them, and the parts that answer them (monitoring and drift
 *  are Part 8's, the rest of system design Part 7's; MLOps' latency and cost
 *  are Part 7's serving questions and the rest Part 8's). The page's coding
 *  bullet also names pandas, which no part asks about, so it is left out.
 *  Then the other subjects with a part of their own ("rounds-more"). */
export const PROBES: readonly { name: string; topics: string; parts: number[] }[] = [
  { name: "ML fundamentals", topics: "supervised vs unsupervised, over/underfitting, regularization, metrics, leakage", parts: [1, 2] },
  { name: "Coding", topics: "data structures and algorithms, NumPy", parts: [3] },
  { name: "ML system design", topics: "training and serving pipelines, feature stores, batch vs online inference, monitoring and drift", parts: [7, 8] },
  { name: "MLOps", topics: "reproducibility, versioning data and models, CI/CD, latency and cost", parts: [7, 8] },
];
export const ALSO_COVERED = { name: "Also covered", topics: "statistics, deep learning, NLP and LLMs", parts: [4, 5, 6] } as const;

/** What the LLM page says is still asked ("llm": "Classical ML did not
 *  leave: expect bias and variance, leakage, metrics, and a coding round"),
 *  and the parts that answer each: the first three are Part 1's, the coding
 *  round Part 3's. */
export const STILL_ASKED: readonly { name: string; parts: number[] }[] = [
  { name: "Bias and variance", parts: [1] },
  { name: "Leakage", parts: [1] },
  { name: "Metrics", parts: [1] },
  { name: "A coding round", parts: [3] },
];

/** What LLMs added ("llm-design" to "llm-not"), the LLM page's four items,
 *  and the parts that answer each. */
export const ADDED: readonly { name: string; parts: number[] }[] = [
  { name: "Application design", parts: [6, 10] },
  { name: "Inference economics", parts: [9] },
  { name: "Evaluation without one right answer", parts: [10] },
  { name: "When not to use an LLM", parts: [10] },
];
