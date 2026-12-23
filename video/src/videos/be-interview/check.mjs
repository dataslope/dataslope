// Counts what the be-interview overview shows about the Backend / Software
// Engineer track, on the track's own pages
// (content/interview/backend-engineer/), and writes it to results.json. No
// runtime is needed: the counts are of the headings the pages are built
// from. From the repo root:
//
//   node video/src/videos/be-interview/check.mjs
//
// It counts every page's `###` headings, in the track's order (meta.json):
// the seven pages the series keeps, and the one it leaves out (python, the
// syntax page).
//
// Then it fails (exit 1) if:
// - a kept page's question count stops matching the parts that answer it
//   (data.ts PARTS, plus the one question this overview answers and the one
//   Part 4 answers together with its twin);
// - a page stops saying what the narration quotes from it (the round
//   formats behind the companies' policies);
// - the narration stops saying, in words, the number of parts that answer
//   questions, that the tenth is a case, or what it takes from the pages.
/* global console, process, URL */
import { readFileSync, writeFileSync } from "node:fs";

const dir = new URL("../../../../content/interview/backend-engineer/", import.meta.url);
const read = (file) => readFileSync(new URL(file, dir), "utf8");
const count = (text, re) => (text.match(re) ?? []).length;

const LEFT_OUT = "python";
const order = JSON.parse(read("meta.json")).pages;
const pages = order
  .filter((p) => p !== "index" && p !== "multiple-choice-questions")
  .map((page) => ({ page, questions: count(read(`${page}.mdx`), /^### /gm) }));
const kept = pages.filter((p) => p.page !== LEFT_OUT);
const left = pages.find((p) => p.page === LEFT_OUT);

const results = {
  keptPages: kept.length,
  keptQuestions: kept.reduce((a, p) => a + p.questions, 0),
  leftOut: { page: LEFT_OUT, questions: left.questions },
  pages,
};

writeFileSync(new URL("./results.json", import.meta.url), `${JSON.stringify(results, null, 2)}\n`);
console.log(JSON.stringify({ ...results, pages: undefined }));

// Node strips the types from script.ts and data.ts.
const { script } = await import(new URL("./script.ts", import.meta.url).href);
const { PARTS, QUESTIONS, ANSWERED_HERE, ANSWERED_TOGETHER } = await import(new URL("./data.ts", import.meta.url).href);
const problems = [];
// Every kept page's questions are answered once, by the parts that take it.
for (const p of kept) {
  const byParts = PARTS.filter((x) => x.page === p.page).reduce((a, x) => a + x.questions, 0);
  const extra = (ANSWERED_HERE.page === p.page ? ANSWERED_HERE.questions : 0) + (ANSWERED_TOGETHER.page === p.page ? ANSWERED_TOGETHER.questions : 0);
  if (byParts + extra !== p.questions) problems.push(`${p.page}.mdx asks ${p.questions}; the parts answer ${byParts} + ${extra}`);
}
if (PARTS.some((x) => x.page === LEFT_OUT)) problems.push("a part answers from the page the series leaves out");

// What the narration quotes, still on the pages.
const quotes = [
  ["ai-assisted-coding.mdx", "The coding interview comes in two kinds"],
  ["ai-assisted-coding.mdx", "expected to use their usual AI tools"],
  ["ai-assisted-coding.mdx", "one of the two onsite coding rounds became a 60-minute AI-enabled round: a multi-file project in CoderPad with a built-in assistant"],
  ["ai-assisted-coding.mdx", "You read, debug, and optimize existing code with an approved assistant"],
  ["ai-assisted-coding.mdx", "using unapproved generative AI during an interview can disqualify a candidate"],
  ["ai-assisted-coding.mdx", "no AI in take-homes or live interviews unless the interviewer says otherwise"],
  ["ai-assisted-coding.mdx", "at least one round is back in person"],
  ["ai-assisted-coding.mdx", "because an assistant can complete them and the reviewer cannot see how"],
  ["ai-assisted-coding.mdx", "Ask the recruiter, for every round, whether AI is allowed."],
  // "ai-ask-practice", and the take-home line's "or an online test".
  ["ai-assisted-coding.mdx", "algorithm practice still matters for AI-off rounds and phone screens"],
  ["ai-assisted-coding.mdx", "Take-home projects and automated code tests have lost"],
  ["index.mdx", "multi-file projects to extend"],
  ["index.mdx", "streaming, retries, cost measured in tokens, and prompt injection"],
  ["index.mdx", "usually in a live coding setting. Backend roles add API/system design and\ndatabase questions on top."],
];
// Compared with every run of whitespace read as one space, so a rewrap of the
// page (or a fact moved into an indented footnote) is not a failure.
const flat = (t) => t.replace(/\s+/g, " ");
for (const [file, phrase] of quotes) if (!flat(read(file)).includes(flat(phrase))) problems.push(`${file} no longer says: ${phrase}`);
// The two follow-ups the hook asks, in the AI page's words.
if (!flat(read("ai-assisted-coding.mdx")).includes('"why this approach?" and "what breaks under load?"')) problems.push("the AI page no longer quotes the hook's two follow-ups");

// The number of parts, in the narration's words.
const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const text = (id) => {
  const b = script.beats.find((x) => x.id === id);
  if (!b) throw new Error(`script.ts has no beat "${id}"`);
  return b.text.toLowerCase();
};
const claims = [
  ["series-parts", `${ONES[PARTS.length]} parts follow`],
  ["series-case", "the tenth is a case"],
  // The formats the page's table describes, said without the companies.
  ["ai-allowed-who", "an hour extending a multi-file project with the assistant built in"],
  ["ai-allowed-who", "unfamiliar code to read, debug and speed up"],
  ["ai-banned-rule", "without permission can disqualify you"],
  ["ai-banned-rule", "in person"],
  ["ai", "two kinds"],
  ["ai-ask-practice", "and in phone screens"],
];
for (const [id, phrase] of claims) if (!text(id).includes(phrase)) problems.push(`script.ts "${id}" no longer says "${phrase}"`);

for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.error(`ok: ${kept.length} kept pages, ${results.keptQuestions} questions, ${QUESTIONS} answered by the nine parts`);
