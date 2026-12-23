// Counts the questions the da-interview overview promises, from the eight
// parts it introduces, and writes them to results.json, which data.ts reads.
// No runtime is needed. From the repo root:
//
//   node video/src/videos/da-interview/check.mjs
//
// A part's count is the number of the last question on its closing list (the
// highest `n:` in its RapidScene.tsx), and has to be the count its own
// opening says aloud ("twenty-four you should be ready for"). The narration
// has to say the total those counts come to, and how many parts follow: the
// eight counted here, and the case (da-case), which asks one open question.
/* global console, process, URL */
import { readFileSync, writeFileSync } from "node:fs";

const PARTS = [
  "da-sql",
  "da-pandas",
  "da-statistics-communication",
  "da-advanced-sql",
  "da-spreadsheets",
  "da-visualization",
  "da-ab-testing",
  "da-ai-assisted",
];

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty"];
const inWords = (n) => (n < 20 ? ONES[n] : [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join("-"));

const parts = [];
for (const part of PARTS) {
  const dir = new URL(`../${part}/`, import.meta.url);
  const rapid = readFileSync(new URL("RapidScene.tsx", dir), "utf8");
  const questions = Math.max(...[...rapid.matchAll(/\{ n: (\d+), label:/g)].map((m) => Number(m[1])));
  const { script } = await import(new URL("script.ts", dir));
  // The opening is the first scene: every beat before the second one marked.
  const second = script.beats.findIndex((b, i) => i > 0 && b.scene);
  const opening = script.beats.slice(0, second).map((b) => b.text).join(" ").toLowerCase();
  if (!new RegExp(`(?<![-\\w])${inWords(questions)}(?![-\\w])`).test(opening)) {
    console.error(`${part}: its list ends at ${questions}, and its opening doesn't say "${inWords(questions)}"`);
    process.exitCode = 1;
  }
  parts.push({ part, questions });
}

const total = parts.reduce((a, p) => a + p.questions, 0);
const { script: own } = await import(new URL("./script.ts", import.meta.url));
const said = own.beats.find((b) => b.id === "series").text.toLowerCase();
const hundred = total >= 100 && total < 200 ? `a hundred and ${inWords(total - 100)} questions` : undefined;
for (const phrase of [`${inWords(PARTS.length + 1)} parts follow`, `${inWords(PARTS.length)} of them`, hundred]) {
  if (phrase === undefined || !said.includes(phrase)) {
    console.error(`the narration doesn't say "${phrase ?? total}"`);
    process.exitCode = 1;
  }
}
const nth = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][PARTS.length + 1];
if (!own.beats.find((b) => b.id === "series-case").text.toLowerCase().includes(`the ${nth} is a case`)) {
  console.error(`the narration doesn't say the ${nth} is a case`);
  process.exitCode = 1;
}

const results = { questions: total, parts };
writeFileSync(new URL("./results.json", import.meta.url), `${JSON.stringify(results, null, 2)}\n`);
console.log(JSON.stringify(results));
