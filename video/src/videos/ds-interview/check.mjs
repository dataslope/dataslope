// Counts the questions the ds-interview overview promises, from the eleven
// parts that hold them (the twelfth is a case, with none to count), and writes
// them to results.json, which data.ts reads.
// No runtime is needed. From the repo root:
//
//   node video/src/videos/ds-interview/check.mjs
//
// A part's count is the number of the last question on its closing list (the
// highest `n:` in its RapidScene.tsx), and has to be the count its own
// opening says aloud ("nineteen questions follow"), or the sum of the two it
// says instead ("eleven questions get a figure, and three close the round").
/* global console, process, URL */
import { readFileSync, writeFileSync } from "node:fs";

const PARTS = [
  "ds-statistics",
  "ds-probability",
  "ds-ml-evaluation",
  "ds-ml-models",
  "ds-deep-learning",
  "ds-experiment-design",
  "ds-experiments-in-practice",
  "ds-product-sense",
  "ds-python-pandas",
  "ds-sql",
  "ds-llm-evaluation",
];

const WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const numberIn = (text) => WORDS.indexOf(text.toLowerCase()) + 1;

const parts = [];
for (const part of PARTS) {
  const dir = new URL(`../${part}/`, import.meta.url);
  const rapid = readFileSync(new URL("RapidScene.tsx", dir), "utf8");
  const questions = Math.max(...[...rapid.matchAll(/^\s*(?:\{ )?n: (\d+),/gm)].map((m) => Number(m[1])));
  const { script } = await import(new URL("script.ts", dir));
  // The opening is the first scene: every beat before the second one marked.
  const second = script.beats.findIndex((b, i) => i > 0 && b.scene);
  const opening = script.beats.slice(0, second).map((b) => b.text).join(" ");
  const said = [...opening.matchAll(new RegExp(`\\b(${WORDS.join("|")})(?: \\w+)? questions\\b`, "gi"))].map((m) => numberIn(m[1]));
  const split = opening.match(new RegExp(`\\b(${WORDS.join("|")}) questions get a figure, and (${WORDS.join("|")}) close`, "i"));
  if (!said.includes(questions) && !(split && numberIn(split[1]) + numberIn(split[2]) === questions)) {
    console.error(`${part}: its list ends at ${questions}, and its opening says ${JSON.stringify(said)}`);
    process.exitCode = 1;
  }
  parts.push({ part, questions });
}

const results = { questions: parts.reduce((a, p) => a + p.questions, 0), parts };
writeFileSync(new URL("./results.json", import.meta.url), `${JSON.stringify(results, null, 2)}\n`);
console.log(JSON.stringify(results));
