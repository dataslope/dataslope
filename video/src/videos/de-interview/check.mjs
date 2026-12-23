// Checks what the de-interview overview says about its own series against the
// parts themselves. Nothing is run and nothing is written. From the repo root:
//
//   node video/src/videos/de-interview/check.mjs
//
// - the bars: each part's question count in data.ts (PARTS) is the number its
//   own script says in its plan (the case has no plan and no count);
// - the words: the number of parts, and the part that is Pipelines for AI,
//   which walks through one design (its question two) and works through the
//   first three AI topics, and the case, which takes the fourth.
//
// Node strips the types from the scripts and data.ts.
/* global console, process, URL */
const { script } = await import(new URL("./script.ts", import.meta.url).href);
const { PARTS } = await import(new URL("./data.ts", import.meta.url).href);
const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const said = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));

const aiPart = PARTS.find((p) => p.video === "de-pipelines-for-ai").n;
const casePart = PARTS.find((p) => p.video === "de-case").n;
const claims = [
  [script, "probe-parts", `part ${said(aiPart)} walks through one design`],
  [script, "ai-more", `part ${said(aiPart)} works through the first three`],
  [script, "ai-more-code", `part ${said(casePart)} takes the fourth`],
  [script, "series", `in ${said(PARTS.length)} parts`],
];
for (const p of PARTS) {
  if (p.questions === null) continue;
  const part = (await import(new URL(`../${p.video}/script.ts`, import.meta.url).href)).script;
  claims.push([part, "plan", said(p.questions)]);
}
const ai = (await import(new URL("../de-pipelines-for-ai/script.ts", import.meta.url).href)).script;
claims.push([ai, "rag", "question two. walk through the ingestion pipeline"]);

const wrong = claims.filter(([s, id, words]) => !s.beats.find((b) => b.id === id)?.text.toLowerCase().includes(words));
if (wrong.length) {
  console.error(`the narration no longer says:\n${wrong.map(([s, id, w]) => `  ${s.id} ${id}: "${w}"`).join("\n")}`);
  process.exit(1);
}
console.log(`the series agrees with its parts: ${PARTS.map((p) => `${p.n}: ${p.questions ?? "a case"}`).join(", ")}`);
