// Counts the questions the da-interview overview promises, from the eight
// parts it introduces, and writes them to results.json, which data.ts reads.
// No runtime is needed. From the repo root:
//
//   node video/src/videos/da-interview/check.mjs
//
// A part's count is the number of the last question on its closing list (the
// highest `n:` in its RapidScene.tsx), and has to be the count its own
// opening says aloud ("twenty-four you should be ready for").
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

const results = { questions: parts.reduce((a, p) => a + p.questions, 0), parts };
writeFileSync(new URL("./results.json", import.meta.url), `${JSON.stringify(results, null, 2)}\n`);
console.log(JSON.stringify(results));
