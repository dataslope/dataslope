// Makes the da-case video's data, runs every query it shows on the site's
// Postgres engine (PGlite, the engine the Data Analyst pages'
// SQL blocks run in the reader's browser), checks every number the narration
// says against what came back, and writes what the scenes draw to
// results.json, which data.ts reads. From the repo root:
//
//   node video/src/videos/da-case/check.mjs
//
// The company and its customers are made up, by a seeded generator, so every
// run gives the same table. One row per customer who signed up from January 1
// to June 30, about 53 a day:
//   - renewed_on is 30 days after signing up, or NULL. It is NULL for a
//     customer who didn't renew and for one whose 30 days aren't up yet,
//     which is the case's turn. "Today" is June 30, so no June customer has
//     a renewal date;
//   - offered is true from April 1, when the new onboarding started;
//   - the onboarding is four calls, one a week. A customer who will not renew
//     gives up in week 1, 2, 3 or 4, or lasts to the end, and takes no call
//     after giving up; anyone still there misses a call 6% of the time;
//   - a month's chance of renewing is set below: it wanders before April, as
//     a real one does, and is a little higher after.
// The seed was picked for a February as good as April and May, so that the
// case has to deal with one. Nothing the video says rests on the settings,
// only on the rows they made.
/* global console, process, URL */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { figure } from "../../../scripts/lib/pg-figure.mjs";
import { script } from "./script.ts";

const failures = [];
const check = (ok, what) => {
  if (!ok) failures.push(what);
};

// ── The customers ───────────────────────────────────────────────────────────

const SEED = 3666;
const DAYS = [31, 28, 31, 30, 31, 30];
const RENEW = [0.435, 0.465, 0.45, 0.48, 0.48, 0.48];
/** The week a customer who won't renew gives up in: 1, 2, 3, 4, or never. */
const GIVE_UP = [0.25, 0.2, 0.15, 0.1, 0.3];
const FIRST_OFFERED_MONTH = 3; // April
const TODAY = "2026-06-30";
/** How many customers the figure of who finishes draws. */
const SAMPLE = 14;

/** mulberry32: a small seeded generator, the same on every machine. */
const rngOf = (seed) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const iso = (day) => new Date(Date.UTC(2026, 0, 1 + day)).toISOString().slice(0, 10);

function customers() {
  const rng = rngOf(SEED);
  const lastDay = DAYS.reduce((a, b) => a + b, 0) - 1;
  const rows = [];
  /** The first customers offered the calls, one line each in the figure of
   *  who gets to call four: which calls they took, and the day they gave up
   *  (null for one still there at day 30). */
  const sample = [];
  let day = 0;
  DAYS.forEach((days, month) => {
    for (let d = 0; d < days; d += 1, day += 1) {
      const signups = Math.round(53 + (rng() + rng() + rng() - 1.5) * 18);
      for (let i = 0; i < signups; i += 1) {
        const offered = month >= FIRST_OFFERED_MONTH;
        const renews = rng() < RENEW[month];
        let gaveUp = 5;
        if (!renews) {
          const u = rng();
          let sum = 0;
          gaveUp = 1 + GIVE_UP.findIndex((p) => u < (sum += p));
        }
        const taken = [];
        for (let week = 1; week <= 4; week += 1) {
          const callDay = 7 * week - 3 + Math.floor(rng() * 3);
          const takes = rng() < 0.94;
          if (offered && gaveUp > week && takes && day + callDay <= lastDay) taken.push(callDay);
        }
        const calls = taken.length;
        const renewedOn = renews && day + 30 <= lastDay ? `'${iso(day + 30)}'` : "NULL";
        rows.push(`(${rows.length + 1}, '${iso(day)}', ${offered}, ${calls}, ${calls === 4}, ${renewedOn})`);
        if (offered && sample.length < SAMPLE) {
          const left = gaveUp < 5 ? 7 * (gaveUp - 1) + 1 + (rows.length % 3) : null;
          sample.push({ id: rows.length, calls: taken, left, renewed: renews });
        }
      }
    }
  });
  return { rows, sample };
}

const { rows, sample } = customers();
const SETUP = `CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY, signed_up DATE, offered BOOLEAN,
  calls_taken INTEGER, finished BOOLEAN, renewed_on DATE);
INSERT INTO customers VALUES ${rows.join(",")};`;

// ── The queries ─────────────────────────────────────────────────────────────

const PCT = "ROUND(100.0 * COUNT(renewed_on) / COUNT(*))";

const { steps, version } = await figure(SETUP, {
  // The three on screen. The second changes one word of the first; the third
  // adds one line to the second.
  finished: `SELECT finished,
  COUNT(*) AS customers,
  ${PCT} AS pct_renewed
FROM customers
GROUP BY finished
ORDER BY finished DESC;`,
  offered: `SELECT offered,
  COUNT(*) AS customers,
  ${PCT} AS pct_renewed
FROM customers
GROUP BY offered
ORDER BY offered DESC;`,
  honest: `SELECT offered,
  COUNT(*) AS customers,
  ${PCT} AS pct_renewed
FROM customers
WHERE signed_up + 30 <= '${TODAY}'
GROUP BY offered
ORDER BY offered DESC;`,
  // The chart: each month's signups, and the share that renewed.
  months: `SELECT TO_CHAR(signed_up, 'Mon') AS month,
  BOOL_AND(offered) AS offered,
  COUNT(*) AS customers,
  COUNT(renewed_on) AS renewed,
  ${PCT} AS pct_renewed
FROM customers
GROUP BY 1
ORDER BY MIN(signed_up);`,
  // Not on screen as SQL: the honest gap and its 95% margin, in points.
  gap: `WITH g AS (
  SELECT offered, COUNT(*) AS n, 1.0 * COUNT(renewed_on) / COUNT(*) AS p
  FROM customers WHERE signed_up + 30 <= '${TODAY}' GROUP BY offered
)
SELECT ROUND(100 * (a.p - b.p), 2) AS gap,
  ROUND(100 * 1.96 * SQRT(a.p * (1 - a.p) / a.n + b.p * (1 - b.p) / b.n), 2) AS margin
FROM g a, g b WHERE a.offered AND NOT b.offered;`,
  // Offered and past their 30 days, by how many calls they took: whoever
  // stopped early is hardly ever a renewal.
  byCalls: `SELECT calls_taken, COUNT(*) AS customers, ${PCT} AS pct_renewed
FROM customers
WHERE offered AND signed_up + 30 <= '${TODAY}'
GROUP BY calls_taken ORDER BY calls_taken;`,
  // The same customers, read back from the table.
  sample: `SELECT customer_id, calls_taken, finished, renewed_on IS NOT NULL AS renewed
FROM customers WHERE offered ORDER BY customer_id LIMIT ${SAMPLE};`,
  // June: who has reached 30 days, and who has been offered the calls.
  june: `SELECT COUNT(*) AS customers,
  COUNT(*) FILTER (WHERE signed_up + 30 <= '${TODAY}') AS had_thirty_days,
  COUNT(renewed_on) AS renewed,
  BOOL_AND(offered) AS all_offered
FROM customers WHERE signed_up >= '2026-06-01';`,
});
for (const [id, s] of Object.entries(steps)) check(s.ok, `${id}: ${s.error}`);
if (failures.length) throw new Error(failures.join("\n"));

const cell = (id, row, col) => steps[id].rows[row][steps[id].columns.indexOf(col)];
const pct = (id, row) => Number(cell(id, row, "pct_renewed"));

// ── The coin flip's size ────────────────────────────────────────────────────

/** Signups per half to catch p1 rising to p2, at 5% significance and 80%
 *  power: the sample-size formula of Part 7 (da-ab-testing). */
const perHalf = (p1, p2) => {
  const [zAlpha, zBeta] = [1.959964, 0.841621];
  const mean = (p1 + p2) / 2;
  return Math.ceil((zAlpha * Math.sqrt(2 * mean * (1 - mean)) + zBeta * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 / (p2 - p1) ** 2);
};
const part7 = JSON.parse(readFileSync(new URL("../da-ab-testing/results.json", import.meta.url), "utf8"));
check(String(perHalf(0.1, 0.12)) === part7.py.sampleSize.steps.twelve.value.str, `the formula gives ${perHalf(0.1, 0.12)} where Part 7 measured ${part7.py.sampleSize.steps.twelve.value.str}`);

/** Given by the interviewer: the calls pay for themselves at five more
 *  renewals in every hundred. */
const NEEDED = 5;
const before = pct("honest", 1);
const half = perHalf(before / 100, (before + NEEDED) / 100);
const monthly = rows.length / DAYS.length;
const trial = { half, total: 2 * half, monthly: Math.round(monthly), months: Math.ceil((2 * half) / monthly) };
/** What chance alone does to the trial's own result: two months of signups,
 *  half to a side, 95% either way, in points. */
trial.margin = Number((196 * Math.sqrt((2 * ((before + NEEDED) / 100) * (1 - (before + NEEDED) / 100)) / monthly)).toFixed(1));

// ── Chance alone ────────────────────────────────────────────────────────────

/** The honest comparison rerun: the same two groups' sizes and the renewal
 *  rates the third query found, with who renews drawn again by chance each
 *  time, and the gap it comes to. One dot each in the figure. */
const RERUNS = 200;
const [sideA, sideB] = steps.honest.rows.map((r) => ({ n: r[1] }));
const exact = steps.months.rows.slice(0, 5).reduce(
  (t, [, offered, n, renewed]) => {
    const side = offered ? t.a : t.b;
    side.n += n;
    side.renewed += renewed;
    return t;
  },
  { a: { n: 0, renewed: 0 }, b: { n: 0, renewed: 0 } },
);
check(exact.a.n === sideA.n && exact.b.n === sideB.n, "the months don't add up to the third query's groups");
const draw = rngOf(7);
const rate = ({ n, renewed }) => {
  let k = 0;
  for (let i = 0; i < n; i += 1) if (draw() < renewed / n) k += 1;
  return (100 * k) / n;
};
const reruns = Array.from({ length: RERUNS }, () => Number((rate(exact.a) - rate(exact.b)).toFixed(2)));

// ── What the narration says ─────────────────────────────────────────────────

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const words = (n) => (n < 20 ? ONES[n] : [TENS[Math.floor(n / 10)], n % 10 ? ONES[n % 10] : ""].filter(Boolean).join("-"));

/** The beat has to say this phrase, built from the measured number. */
const says = (beat, phrase) => {
  const text = script.beats.find((b) => b.id === beat)?.text.toLowerCase();
  check(text?.includes(phrase.toLowerCase()), `${beat} doesn't say "${phrase}": ${text}`);
};

const fast = pct("finished", 0) - pct("finished", 1);
const flip = pct("offered", 0) - pct("offered", 1);
const honest = pct("honest", 0) - pct("honest", 1);
const [gap, margin] = steps.gap.rows[0].map(Number);
const months = steps.months.rows.map((r) => ({ month: r[0], offered: r[1], customers: r[2], pct: Number(r[4]) }));
const [, feb, , apr, may, jun] = months;

says("fast-result", `${words(pct("finished", 0))} percent of the finishers renewed`);
says("fast-result", `everyone else, ${words(pct("finished", 1))}`);
says("fast-sell", `${words(fast)}-point gap`);
says("ask-decide", `${words(NEEDED)} more customers in every hundred`);
check(sample.every((c, i) => c.id === steps.sample.rows[i][0] && c.calls.length === steps.sample.rows[i][1] && c.renewed === steps.sample.rows[i][3]), "the drawn customers aren't the table's");
check(sample.filter((c) => c.calls.length === 4).every((c) => c.left === null), "a finisher left early");
check(cell("byCalls", 4, "calls_taken") === 4 && steps.byCalls.rows.slice(0, 3).every((r) => Number(r[2]) < 25), "customers who took two calls or fewer renew often");
says("flip", `${words(pct("offered", 0))} percent of the customers offered the calls renewed`);
says("flip", `who weren't, ${words(pct("offered", 1))}`);
check(months.slice(0, 5).every((m) => m.pct >= 40 && m.pct < 50), "January to May aren't all in the forties");
says("june-bars", "January to May all sit in the forties");
check(jun.pct === 0 && Number(cell("june", 0, "renewed")) === 0, "June isn't zero");
says("june-bars", "June is zero");
check(Number(cell("june", 0, "had_thirty_days")) === 0, "a June customer has had thirty days");
check(cell("june", 0, "all_offered") === true, "a June customer wasn't offered the calls");
check(Math.round(jun.customers / 100) === 16, `June has ${jun.customers} customers`);
says("june-why", "all sixteen hundred");
says("june-three", `${words(pct("honest", 0))} percent against ${words(pct("honest", 1))}`);
says("june-three", `${words(honest)} points`);
check(Math.round(gap) === honest && Math.abs(gap - honest) < 0.2, `the gap is ${gap}`);
check(Math.round(margin) === 2, `the margin is ${margin}`);
{
  const inside = reruns.filter((v) => Math.abs(v - gap) <= margin).length / RERUNS;
  check(inside > 0.92 && inside < 0.98, `${inside} of the reruns fall inside the margin`);
}
says("sure", `about ${words(Math.round(margin))} points either way`);
says("sure", `from ${words(Math.round(gap - margin))} to ${words(Math.round(gap + margin))}`);
check(feb.pct === apr.pct && feb.pct === may.pct && feb.offered === false, "February doesn't match April and May");
says("sure-feb", `${words(feb.pct)} percent renewed`);
says("say-know", `about ${words(honest)} more customers in every hundred`);
says("say-enough", `${words(trial.months)} months of signups`);
says("say-enough", `a gap of ${words(NEEDED)}`);
// Two months of signups from July 1 end on August 31, and that day's
// customers reach thirty days on September 30.
check(new Date(Date.UTC(2026, 7, 31 + 30)).toISOString().slice(5, 10) === "09-30", "the last renewal isn't September 30");
says("say-enough", "the end of September");
says("say-change", `${words(NEEDED)} points ahead`);
check(honest < NEEDED, "the three isn't under what the calls need");
says("say-know", `${words(honest)} wouldn't pay`);
says("say-change", "Anything less, stop");
says("close", `plus ${words(fast)}, minus ${words(-flip)}, plus ${words(honest)}`);

// ── results.json ────────────────────────────────────────────────────────────

/** The steps the scenes read; the rest only check the narration. */
const DRAWN = ["finished", "offered", "honest", "months"];
const results = {
  version,
  today: TODAY,
  needed: NEEDED,
  gaps: { fast, flip, honest: gap, margin },
  trial,
  reruns,
  sample,
  steps: Object.fromEntries(DRAWN.map((id) => [id, steps[id]])),
};
const out = new URL("./results.json", import.meta.url);
writeFileSync(out, `${JSON.stringify(results, null, 2)}\n`);
console.log(`wrote ${fileURLToPath(out)} (${version}, ${rows.length} customers)`);
for (const id of ["finished", "offered", "honest", "months", "byCalls", "june", "gap", "sample"]) console.log(id, JSON.stringify(steps[id].rows));
console.log("gaps", JSON.stringify(results.gaps), "trial", JSON.stringify(trial));
if (failures.length) {
  console.error(`FAILED:\n  ${failures.join("\n  ")}`);
  process.exitCode = 1;
} else console.log("every spoken number checked");
