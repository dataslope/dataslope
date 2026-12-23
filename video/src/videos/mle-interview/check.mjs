// Checks what the mle-interview overview says about the eleven parts it opens
// and about the interview, against the parts' own scripts and the track's
// pages (content/interview/machine-learning-engineer/). From the repo root:
//
//   node video/src/videos/mle-interview/check.mjs
//
// It fails (exit 1) if:
// - a part's own count of its questions, in its opening, stops matching
//   data.ts PARTS (the bars), or the narration stops saying their total;
// - a page stops saying what the narration quotes from it;
// - a hero the chart draws has no file.
// It warns (and does not fail) when a part's illustrations.json lacks the hero
// id PARTS gives it.
/* global console, process, URL */
import { existsSync, readFileSync } from "node:fs";

const dir = new URL("../../../../content/interview/machine-learning-engineer/", import.meta.url);
const read = (file) => readFileSync(new URL(file, dir), "utf8");

// Node strips the types from script.ts and data.ts.
const { script } = await import(new URL("./script.ts", import.meta.url).href);
const { PARTS, CASE, QUESTIONS, PROBES, ALSO_COVERED, ADDED, STILL_ASKED, HEROES_IN } = await import(new URL("./data.ts", import.meta.url).href);
const problems = [];
const warnings = [];

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const below100 = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));
const said = (n) => (n < 100 ? below100(n) : `a hundred${n % 100 ? ` and ${below100(n % 100)}` : ""}`);

// Each part counts its own questions before its first one: "Eighteen
// questions: ...", or, in Part 8, "Twelve questions are worked through here,
// and five go quickly."
const UNITS = Object.fromEntries(ONES.map((w, n) => [w, n]).filter(([w]) => w));
for (const x of PARTS) {
  const part = await import(new URL(`../${x.video}/script.ts`, import.meta.url).href);
  const beats = part.script.beats.map((b) => b.text);
  const opening = beats.slice(0, beats.findIndex((t) => /^Questions? one\b/.test(t))).join(" ");
  const total = opening.match(/\b([A-Z][a-z]+) questions\b/);
  const quick = opening.match(/questions are worked through here, and (\w+) go quickly/);
  const counted = total ? (UNITS[total[1].toLowerCase()] ?? NaN) + (quick ? UNITS[quick[1]] : 0) : NaN;
  if (counted !== x.questions) problems.push(`Part ${x.n} counts ${counted} questions in its opening; PARTS says ${x.questions}`);
}
// Every part a label points at exists.
for (const row of [...PROBES, ALSO_COVERED, ...ADDED, ...STILL_ASKED]) for (const n of row.parts) if (!PARTS.some((x) => x.n === n)) problems.push(`"${row.name}" points at Part ${n}, which is not in PARTS`);

// The heroes, against what the other parts' writers have declared so far.
const COLUMNS = [...PARTS, CASE];
for (const x of COLUMNS) {
  const file = new URL(`../${x.video}/illustrations.json`, import.meta.url);
  if (!existsSync(file)) {
    warnings.push(`Part ${x.n}: ${x.video}/illustrations.json not written yet; hero assumed ${x.hero}`);
    continue;
  }
  const ids = JSON.parse(readFileSync(file, "utf8")).prompts.map((p) => p.id);
  if (!ids.includes(x.hero)) warnings.push(`Part ${x.n}: ${x.video}/illustrations.json has no "${x.hero}" (it has ${ids.join(", ")})`);
}

// The heroes the series chart draws (data.ts HEROES_IN), against the files:
// a listed hero with no file would fail every render, and a file not listed
// is a hero left off the chart.
for (const x of COLUMNS) {
  const there = existsSync(new URL(`../../../public/images/${x.video}/${x.hero}.webp`, import.meta.url));
  if (HEROES_IN.has(x.video) && !there) problems.push(`Part ${x.n}: HEROES_IN lists ${x.video}, but public/images/${x.video}/${x.hero}.webp is not there`);
  if (!HEROES_IN.has(x.video) && there) warnings.push(`Part ${x.n}: ${x.hero}.webp is in public/images/ now; add "${x.video}" to HEROES_IN in data.ts`);
}
for (const v of HEROES_IN) if (!COLUMNS.some((x) => x.video === v)) problems.push(`HEROES_IN lists ${v}, which is not a part`);

// What the narration quotes, still on the pages.
const quotes = [
  ["llm-systems-and-evals.mdx", 'ML system design rounds used to mean "design a recommender" or "design fraud\ndetection"'],
  ["llm-systems-and-evals.mdx", "the prompt is just\nas often \"design an assistant over our documents\" or \"this LLM feature is too\nslow and too expensive; fix it\""],
  ["llm-systems-and-evals.mdx", "### How has the ML Engineer interview changed with LLMs?"],
  ["llm-systems-and-evals.mdx", "Classical ML did not leave: expect bias and variance, leakage, metrics, and\na coding round"],
  ["llm-systems-and-evals.mdx", "**LLM application design**: retrieval, prompting, tool use, guardrails, and\n  fallbacks, drawn as a system with latency and cost budgets."],
  ["llm-systems-and-evals.mdx", "**Inference economics**: why generation is slow, what the GPU memory is\n  spent on, and which lever buys what."],
  ["llm-systems-and-evals.mdx", "**Evaluation design**: building a test set, trusting or distrusting an\n  automated judge, and connecting offline scores to online outcomes."],
  ["llm-systems-and-evals.mdx", "**Judgment about when not to use an LLM**"],
  // Item 4's line on screen.
  ["llm-systems-and-evals.mdx", "When a smaller model or a rule does the job better on the axes that matter:"],
  // Item 2's topics on screen, in the index's words.
  ["index.mdx", "- **Inference economics**: why generation is slow, where GPU memory goes (the KV cache), and what batching, quantization, and speculative decoding buy."],
  ["index.mdx", "Expect a coding/DSA round, an\nML-concepts round, and an ML system design round"],
  ["index.mdx", "- **ML fundamentals**, supervised vs unsupervised, over/underfitting, regularization, evaluation metrics, data leakage."],
  ["index.mdx", "- **Coding**, data structures & algorithms (see the [Backend track](/interview-prep/backend-engineer)), plus NumPy/pandas."],
  ["index.mdx", "- **ML system design**, training/serving pipelines, feature stores, batch vs online inference, monitoring & drift."],
  ["index.mdx", "- **MLOps**, reproducibility, versioning data & models, CI/CD, latency and cost trade-offs."],
  ["index.mdx", "plus AI-on coding rounds at some companies. Ask the recruiter about each round."],
  ["index.mdx", "**[Statistics & probability]"],
  ["index.mdx", "**[Deep learning]"],
  ["index.mdx", "**[NLP & LLMs]"],
];
for (const [file, phrase] of quotes) if (!read(file).includes(phrase)) problems.push(`${file} no longer says: ${phrase}`);

// The numbers the narration says in words.
const text = (id) => {
  const b = script.beats.find((x) => x.id === id);
  if (!b) throw new Error(`script.ts has no beat "${id}"`);
  return b.text;
};
const claims = [
  ["series", `${below100(COLUMNS.length)[0].toUpperCase()}${below100(COLUMNS.length).slice(1)} parts follow`],
  ["series-count", `work through ${said(QUESTIONS)} questions`],
  ["rounds", "Expect three rounds"],
  ["rounds", `probe ${below100(PROBES.length)} areas`],
  ["llm", `added is ${below100(ADDED.length)} things`],
  ["series-case", "the two LLM parts"],
  ["series-case", "Last, a case, start to finish."],
];
for (const [id, phrase] of claims) if (!text(id).includes(phrase)) problems.push(`script.ts "${id}" no longer says "${phrase}"`);
// The parts are named in series order, by the words of their titles.
{
  const spoken = `${text("series-parts")} ${text("series-case")}`.toLowerCase();
  const keys = ["generalization", "models", "coding", "statistics", "deep learning", "nlp", "system design", "monitoring", "serving", "evaluating", "a case"];
  const at = keys.map((k) => spoken.indexOf(k));
  if (at.some((i) => i < 0) || at.some((i, j) => j > 0 && i < at[j - 1])) problems.push(`"series-parts" and "series-case" no longer name the parts in order (${keys.filter((k, j) => at[j] < 0).join(", ") || "order"})`);
  if (keys.length !== COLUMNS.length) problems.push("the spoken list and the parts differ in length");
}

for (const w of warnings) console.error(`warning: ${w}`);
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.error(`ok: eleven parts, the ten with questions counting ${QUESTIONS} between them (${PARTS.map((x) => x.questions).join(", ")}) and then the case, as the narration says`);
