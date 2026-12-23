// Checks the ae-interview overview against the Analytics Engineer track, and
// counts the questions in each part for its bar chart. No runtime is needed:
// it reads the parts' own scripts and the track's pages
// (content/interview/analytics-engineer/). From the repo root:
//
//   node video/src/videos/ae-interview/check.mjs
//
// It writes results.json, which data.ts reads: for every part, how many
// numbered questions its script asks ("Question one." and so on).
//
// Then it fails (exit 1) if:
// - a part's questions are not numbered one after another from one;
// - the parts are not Parts 0 to 10 in order;
// - a page stops saying what the narration rests on;
// - the narration stops saying how many parts follow, which one covers the
//   AI topics, or that the last one is a case.
/* global console, process, URL */
import { readFileSync, writeFileSync } from "node:fs";

const dir = new URL("../../../../content/interview/analytics-engineer/", import.meta.url);
const read = (file) => readFileSync(new URL(file, dir), "utf8");

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const below100 = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));

const problems = [];

// The parts, by folder, in the series' order. data.ts cannot be read first:
// it reads the results.json written here, so its order is compared below.
const VIDEOS = [
  "ae-interview",
  "ae-facts-and-grain",
  "ae-changing-dimensions",
  "ae-dbt",
  "ae-incremental",
  "ae-advanced-sql",
  "ae-warehousing",
  "ae-testing",
  "ae-metrics",
  "ae-ai-semantic-layer",
  "ae-case",
];
const questions = {};
for (const video of VIDEOS) {
  // Node strips the types from script.ts.
  const { script } = await import(new URL(`../${video}/script.ts`, import.meta.url).href);
  const asked = script.beats.flatMap((b) => [...b.text.matchAll(/\bQuestion ([a-z-]+)\./g)].map((m) => m[1]));
  const wanted = asked.map((_, i) => below100(i + 1));
  if (asked.join() !== wanted.join()) problems.push(`${video}: questions are numbered ${asked.join(", ")}`);
  questions[video] = asked.length;
}
writeFileSync(new URL("./results.json", import.meta.url), `${JSON.stringify({ questions }, null, 2)}\n`);
console.log(JSON.stringify(questions));

const { script } = await import(new URL("./script.ts", import.meta.url).href);
const { PARTS, TOPIC_PARTS, partOf } = await import(new URL("./data.ts", import.meta.url).href);
if (PARTS.map((p) => p.n).join() !== "0,1,2,3,4,5,6,7,8,9,10") problems.push("PARTS is not Parts 0 to 10 in order");
if (PARTS.map((p) => p.video).join() !== VIDEOS.join()) problems.push("PARTS lists other videos than the ones counted here");
if (questions["ae-interview"] !== 0) problems.push("this overview asks no numbered question");
if (questions["ae-case"] !== 0 || TOPIC_PARTS.at(-1)?.video !== "ae-case") problems.push("the last part is the case, which asks no numbered question");

// What the narration rests on, still on the pages.
const quotes = [
  // "hook", "hook-more"
  ["index.mdx", "Analytics Engineer sits between data engineering and analytics"],
  ["index.mdx", "turning raw warehouse tables into clean,\ntested, documented models (usually with **dbt**)"],
  // "probe" to "probe-tradeoffs", the four bullets in order
  ["index.mdx", "- **SQL & modeling**, dimensional modeling (facts & dimensions), star schemas, grain, and slowly-changing dimensions."],
  ["index.mdx", "- **dbt**, models, refs, sources, tests, materializations (view / table / incremental), and documentation."],
  ["index.mdx", "- **Software practice**, version control, CI, modularity (staging → intermediate → marts), and DRY SQL."],
  ["index.mdx", "- **Trade-offs**, when to materialize as a table vs view vs incremental model, and cost/freshness balance."],
  // "ai", "ai-why", "ai-work"
  ["ai-and-the-semantic-layer.mdx", "### How has the Analytics Engineer interview changed with AI?"],
  ["ai-and-the-semantic-layer.mdx", "Dimensional modeling, dbt, and SQL are still the core. Added on top:"],
  ["index.mdx", "assistants are only as reliable as the metric definitions underneath them, and those are an analytics engineer's work."],
  // "ai-sql" to "ai-review"
  ["ai-and-the-semantic-layer.mdx", "**Text-to-SQL versus a semantic layer**: why one gives confidently wrong\n  answers and how the other prevents them."],
  ["ai-and-the-semantic-layer.mdx", "**AI-ready modeling**: documentation, tests, and access rules written for a\n  reader that is a language model."],
  ["index.mdx", "**Evaluating an analytics assistant** by comparing result sets with verified answers, including questions it should decline."],
  ["index.mdx", "**AI-written dbt models** reviewed for grain, incremental logic, and duplicate metrics"],
  // "ai-ask", "ai-more"
  ["index.mdx", "some coding rounds allow an assistant. Ask the recruiter about each round."],
  ["index.mdx", "[AI & the semantic layer](/interview-prep/analytics-engineer/ai-and-the-semantic-layer) covers these questions in depth."],
];
for (const [file, phrase] of quotes) if (!read(file).includes(phrase)) problems.push(`${file} no longer says: ${phrase}`);

// The numbers the narration says in words.
const text = (id) => {
  const b = script.beats.find((x) => x.id === id);
  if (!b) throw new Error(`script.ts has no beat "${id}"`);
  return b.text.toLowerCase();
};
const claims = [
  ["series-parts", `${below100(TOPIC_PARTS.length)} parts`],
  ["series-case", "and last, a case"],
  ["ai-more", `part ${below100(partOf("ae-ai-semantic-layer"))} covers all four`],
  ["ai-four", "four more topics"],
  ["next", "next: facts, dimensions and grain"],
];
for (const [id, phrase] of claims) if (!text(id).includes(phrase)) problems.push(`script.ts "${id}" no longer says "${phrase}"`);

for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.error(`ok: ${TOPIC_PARTS.length} parts after this one, ${TOPIC_PARTS.reduce((a, p) => a + questions[p.video], 0)} numbered questions; ${quotes.length} page quotes hold`);
