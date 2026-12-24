// Makes the ae-case company, builds the case's tables on the site's Postgres
// engine (PGlite, PostgreSQL 19, through video/scripts/lib/pg-figure.mjs over
// the package scripts/lib/sql-engines.mjs loads), and writes what came back to
// results.json, which data.ts reads. From the repo root:
//
//   node video/src/videos/ae-case/check.mjs
//
// THE COMPANY IS MADE UP. A seeded generator (company(), below) bills it for a
// year, July 2024 to June 2025: two plans, each monthly or annual, the annual
// one at ten months' price; customers join, take a free trial, change plan,
// pause and leave at rates written in RATES. Two things are put in on
// purpose, because they are the case: most annual customers renew on the
// first of January, and in June seventy monthly customers take the annual
// plan, for which billing closes the old subscription and opens a new one the
// same day. Everything the video shows is then read back from Postgres:
//
// - the fast answer: the invoices summed by month;
// - the design: three dimensions, fact_invoice, and fact_subscription_month,
//   one row per subscription per month as it stood on the month's last day,
//   an annual price at a twelfth, a trial or a paused account at zero;
// - why it changed: June against May, paired by subscription and then by
//   customer, each pair started, up, down or stopped;
// - the seventy, and what their discount takes off a month;
// - the three tests, on every month, for both ways of pairing;
// - an upgrade backdated into closed months, on its own copy of the database:
//   rebuilt from nothing (the closed months move) and with the closed months
//   kept (they do not, and the difference lands in June).
//
// Then it fails (exit 1) if the numbers stop holding the story, or a beat
// stops saying, in words, a number measured here.
/* global console, process, URL */
import { writeFileSync } from "node:fs";

import { figure } from "../../../scripts/lib/pg-figure.mjs";

const problems = [];
const expect = (ok, what) => {
  if (!ok) problems.push(what);
};

// ── The company ─────────────────────────────────────────────────────────────
const MONTHS = 12;
const JANUARY = 6; // July is 0
const JUNE = 11;
const SEED = 6796;
const PRICE = { starter_monthly: 60, starter_annual: 600, pro_monthly: 120, pro_annual: 1200 };
const RATES = {
  customers: 330, // on the books before July
  annual: 0.45, // of them on an annual plan
  renewInJanuary: 0.85, // of those, renewing on January 1
  pro: 0.5,
  second: 0.03, // holding a second subscription
  leave: 0.024, // a monthly subscription, per bill
  leaveAnnual: 0.07, // an annual one, at renewal
  pause: 0.005,
  up: 0.035,
  down: 0.018,
  joins: [14, 13, 16, 14, 15, 12, 15, 16, 14, 15, 14, 14],
  joinAnnual: 0.2,
  trial: 0.4, // of new monthly customers, a month free first
  trialLeaves: 0.45,
  june: 70, // monthly subscriptions moved to annual in June
};
const FAR = "9999-12-31";
const iso = (m, d) => new Date(Date.UTC(2024, 6 + m, d)).toISOString().slice(0, 10);

function company() {
  let s = SEED;
  const rng = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const dayOfMonth = () => 1 + Math.floor(rng() * 28);
  const customers = [];
  const history = []; // one row per stretch a subscription holds a plan and a status
  const invoices = [];
  const subs = [];
  let lastSub = 0;
  const join = (since) => (customers.push({ id: customers.length + 1, since }), customers.length);
  const open = (customer, plan, status, from) => {
    const v = { sub: ++lastSub, customer, plan, status, from, to: FAR };
    history.push(v);
    return v;
  };
  const bill = (v, date) => invoices.push({ id: invoices.length + 1, sub: v.sub, customer: v.customer, plan: v.plan, date, amount: PRICE[v.plan] });
  /** The next stretch of the same subscription. */
  const turn = (x, today, change) => {
    x.v.to = today;
    x.v = { ...x.v, ...change, from: today, to: FAR };
    history.push(x.v);
  };
  const stop = (x, today) => {
    x.v.to = today;
    x.gone = true;
  };

  const before = iso(-1, 1);
  for (let i = 0; i < RATES.customers; i++) {
    const annual = rng() < RATES.annual;
    const tier = rng() < RATES.pro ? "pro" : "starter";
    const d = dayOfMonth();
    const renew = annual ? (rng() < RATES.renewInJanuary ? JANUARY : Math.floor(rng() * 12)) : null;
    const c = join(before);
    subs.push({ v: open(c, `${tier}_${annual ? "annual" : "monthly"}`, "active", before), d: renew === JANUARY ? 1 : d, renew, paused: 0 });
    if (rng() < RATES.second) subs.push({ v: open(c, "starter_monthly", "active", before), d, renew: null, paused: 0 });
  }
  for (let m = 0; m < MONTHS; m++) {
    const existing = subs.filter((x) => !x.gone);
    const movers = new Set();
    if (m === JUNE) {
      const pool = existing.filter((x) => x.renew === null && !x.paused && x.v.status === "active");
      while (movers.size < RATES.june) movers.add(pool[Math.floor(rng() * pool.length)]);
    }
    for (const x of existing) {
      const today = iso(m, x.d);
      if (x.renew !== null) {
        if (x.renew !== m) continue;
        if (rng() < RATES.leaveAnnual) stop(x, today);
        else bill(x.v, today);
      } else if (movers.has(x)) {
        // Billing closes the monthly subscription and opens an annual one.
        stop(x, today);
        const v = open(x.v.customer, x.v.plan.replace("monthly", "annual"), "active", today);
        bill(v, today);
        subs.push({ v, d: x.d, renew: JUNE, paused: 0 });
      } else if (x.v.status === "trial") {
        if (rng() < RATES.trialLeaves) stop(x, today);
        else {
          turn(x, today, { status: "active" });
          bill(x.v, today);
        }
      } else if (x.paused > 0) {
        if (--x.paused === 0) {
          turn(x, today, { status: "active" });
          bill(x.v, today);
        }
      } else {
        const r = rng();
        if (r < RATES.leave) {
          stop(x, today);
          continue;
        }
        if (r < RATES.leave + RATES.pause) {
          turn(x, today, { status: "paused" });
          x.paused = 2;
          continue;
        }
        if (r < RATES.leave + RATES.pause + RATES.up && x.v.plan === "starter_monthly") turn(x, today, { plan: "pro_monthly" });
        else if (r > 1 - RATES.down && x.v.plan === "pro_monthly") turn(x, today, { plan: "starter_monthly" });
        bill(x.v, today);
      }
    }
    for (let i = 0; i < RATES.joins[m]; i++) {
      const annual = rng() < RATES.joinAnnual;
      const tier = rng() < RATES.pro ? "pro" : "starter";
      const d = dayOfMonth();
      const today = iso(m, d);
      const c = join(today);
      const trial = !annual && rng() < RATES.trial;
      const v = open(c, `${tier}_${annual ? "annual" : "monthly"}`, trial ? "trial" : "active", today);
      if (!trial) bill(v, today);
      subs.push({ v, d, renew: annual ? m : null, paused: 0 });
    }
  }
  return { customers, history, invoices };
}

const made = company();

/** Billing's own count of the subscriptions paying on each month's last day,
 *  taken from the generator and not from the tables under test. */
const active = Array.from({ length: MONTHS }, (_, m) => {
  const last = iso(m + 1, 0);
  return made.history.filter((v) => v.status === "active" && v.from <= last && last < v.to).length;
});

// ── The raw tables, and the design ──────────────────────────────────────────
const q = (v) => (typeof v === "number" ? String(v) : `'${v}'`);
const values = (rows) => rows.map((r) => `(${r.map(q).join(", ")})`).join(",\n");
const billed = Array.from({ length: MONTHS }, (_, m) => [iso(m, 1), made.invoices.filter((i) => i.date.slice(0, 7) === iso(m, 1).slice(0, 7)).reduce((a, i) => a + i.amount, 0)]);

const RAW = `CREATE TABLE raw_customers (customer_id integer PRIMARY KEY, joined_on date);
INSERT INTO raw_customers VALUES
${values(made.customers.map((c) => [c.id, c.since]))};
CREATE TABLE subscription_history (subscription_id integer, customer_id integer, plan_id text, status text, valid_from date, valid_to date);
INSERT INTO subscription_history VALUES
${values(made.history.map((v) => [v.sub, v.customer, v.plan, v.status, v.from, v.to]))};
CREATE TABLE raw_invoices (invoice_id integer, subscription_id integer, customer_id integer, plan_id text, invoice_date date, amount numeric(10,2));
INSERT INTO raw_invoices VALUES
${values(made.invoices.map((i) => [i.id, i.sub, i.customer, i.plan, i.date, i.amount]))};
CREATE TABLE billing_totals (month date, billed numeric(12,2), active integer);
INSERT INTO billing_totals VALUES
${values(billed.map((r, m) => [...r, active[m]]))};
`;
/** The case's model, as the screen prints it. */
const FACT = `SELECT m.month, s.subscription_id, s.customer_id, s.plan_id,
  CASE WHEN s.status <> 'active' THEN 0
       WHEN p.billed = 'annual' THEN p.price / 12
       ELSE p.price
  END::numeric(10,2) AS mrr
FROM dim_month m
JOIN subscription_history s
  ON s.valid_from <= m.last_day AND m.last_day < s.valid_to
JOIN dim_plan p ON p.plan_id = s.plan_id`;
const MODELS = `CREATE TABLE dim_customer AS SELECT customer_id, joined_on FROM raw_customers;
CREATE TABLE dim_plan (plan_id text PRIMARY KEY, plan text, billed text, price numeric(10,2));
INSERT INTO dim_plan VALUES
${values(Object.entries(PRICE).map(([id, price]) => [id, id.split("_")[0], id.split("_")[1], price]))};
CREATE TABLE dim_month AS
SELECT d::date AS month, (d + interval '1 month' - interval '1 day')::date AS last_day, d < DATE '${iso(JUNE, 1)}' AS closed
FROM generate_series(timestamp '${iso(0, 1)}', timestamp '${iso(JUNE, 1)}', interval '1 month') AS d;
CREATE TABLE fact_invoice AS
SELECT invoice_id, date_trunc('month', invoice_date)::date AS month, subscription_id, customer_id, plan_id, invoice_date, amount FROM raw_invoices;
CREATE TABLE fact_subscription_month AS
${FACT};
`;

// ── The questions asked of them ─────────────────────────────────────────────
/** The fast answer, as an assistant writes it. */
const FAST = `SELECT date_trunc('month', invoice_date)::date AS month,
       SUM(amount) AS revenue
FROM invoices
GROUP BY 1
ORDER BY 1;`;
const MRR = `SELECT month, SUM(mrr) AS mrr
FROM fact_subscription_month
GROUP BY 1
ORDER BY 1;`;
/** What each subscription, or each customer, paid in each month: the one line
 *  that changes between the two readings of June, printed on screen. */
const HELD = (key) => `SELECT month, ${key}, SUM(mrr) AS mrr
FROM fact_subscription_month
GROUP BY month, ${key}`;
/** Each month set beside the one before, paired on \`key\`, then sorted into
 *  the four things that can have happened. */
const PAIRS = (key) => `WITH held AS (
${HELD(key)}
), pairs AS (
  SELECT COALESCE(n.${key}, b.${key}) AS ${key}, COALESCE(n.month, (b.month + interval '1 month')::date) AS month,
         COALESCE(b.mrr, 0) AS before, COALESCE(n.mrr, 0) AS after
  FROM held n
  FULL JOIN held b ON b.${key} = n.${key} AND b.month = (n.month - interval '1 month')::date
), moved AS (
  SELECT *, after - before AS change,
         CASE WHEN before = 0 THEN 'started' WHEN after = 0 THEN 'stopped' WHEN after > before THEN 'up' ELSE 'down' END AS what
  FROM pairs WHERE after <> before
)`;
const JUNE_IS = `DATE '${iso(JUNE, 1)}'`;
const PIECES = (key) => `${PAIRS(key)}
SELECT what, COUNT(*) AS how_many, SUM(change) AS change
FROM moved WHERE month = ${JUNE_IS}
GROUP BY 1 ORDER BY 1;`;
/** Months whose four pieces do not add up to the change: none, if it passes. */
const PIECES_TEST = (key) => `${PAIRS(key)}, total AS (
  SELECT month, SUM(mrr) - LAG(SUM(mrr)) OVER (ORDER BY month) AS change FROM fact_subscription_month GROUP BY 1
)
SELECT t.month FROM total t
LEFT JOIN (SELECT month, SUM(change) AS pieces FROM moved GROUP BY 1) p ON p.month = t.month
WHERE t.change IS NOT NULL AND COALESCE(p.pieces, 0) <> t.change;`;
/** The subscriptions that stopped in June whose customer started another the
 *  same day. */
const SWITCHED = `SELECT old.customer_id, old.subscription_id AS stopped, old.valid_to AS on_day, old.plan_id AS was,
       new.subscription_id AS started, new.valid_from AS from_day, new.plan_id AS became
FROM subscription_history old
JOIN subscription_history new
  ON new.customer_id = old.customer_id AND new.subscription_id > old.subscription_id AND new.valid_from = old.valid_to
WHERE old.valid_to BETWEEN ${JUNE_IS} AND DATE '${iso(JUNE, 30)}'
ORDER BY 1;`;

const JAN1 = iso(JANUARY, 1);
const main = await figure(`${RAW}${MODELS}`, {
  invoices: "CREATE VIEW invoices AS SELECT * FROM raw_invoices;",
  fast: FAST,
  mrr: MRR,
  subscription: PIECES("subscription_id"),
  customer: PIECES("customer_id"),
  switched: SWITCHED,
  discount: `WITH s AS (${SWITCHED.replace(/\nORDER BY 1;$/, "")})
SELECT COUNT(*) AS customers, SUM(o.price)::numeric(10,2) AS closed, SUM(n.price / 12)::numeric(10,2) AS opened,
       SUM(o.price - n.price / 12)::numeric(10,2) AS a_month,
       COUNT(*) FILTER (WHERE o.billed = 'monthly' AND n.billed = 'annual' AND o.plan = n.plan) AS monthly_to_annual,
       MIN(n.price / o.price)::int AS least_months, MAX(n.price / o.price)::int AS most_months
FROM s JOIN dim_plan o ON o.plan_id = s.was JOIN dim_plan n ON n.plan_id = s.became;`,
  // A pro annual plan invoiced in July: the year it pays for is the window,
  // so its one invoice and its twelve rows can be drawn over each other.
  annualRows: `SELECT to_char(f.month, 'YYYY-MM') AS month, f.subscription_id, f.plan_id, f.mrr, i.amount AS invoiced
FROM fact_subscription_month f
LEFT JOIN fact_invoice i ON i.subscription_id = f.subscription_id AND i.month = f.month
WHERE f.subscription_id = (SELECT MIN(subscription_id) FROM fact_invoice
  WHERE plan_id = 'pro_annual' AND month = DATE '${iso(0, 1)}'
    AND subscription_id IN (SELECT subscription_id FROM fact_subscription_month GROUP BY 1 HAVING COUNT(*) = 12))
ORDER BY f.month;`,
  // A subscription held all year that paid, paused, and paid again.
  pausedRows: `SELECT to_char(month, 'YYYY-MM') AS month, subscription_id, plan_id, mrr FROM fact_subscription_month
WHERE subscription_id = (SELECT MIN(subscription_id) FROM (
  SELECT subscription_id FROM fact_subscription_month GROUP BY 1
  HAVING COUNT(*) = 12 AND COUNT(*) FILTER (WHERE mrr = 0) = 2 AND SUM(mrr) FILTER (WHERE month = DATE '${iso(0, 1)}') > 0 AND COUNT(DISTINCT mrr) = 2) x)
ORDER BY month;`,
  // The part of each month's invoices that annual plans paid.
  invoicedAnnual: `SELECT f.month, COALESCE(SUM(f.amount) FILTER (WHERE p.billed = 'annual'), 0) AS annual
FROM fact_invoice f JOIN dim_plan p ON p.plan_id = f.plan_id GROUP BY 1 ORDER BY 1;`,
  // One real subscription per kind of change in June: the two halves of one
  // customer's switch, and the first that went up and down.
  examples: `${PAIRS("subscription_id")}, kinds AS (
  SELECT what, MIN(subscription_id) AS subscription_id FROM moved WHERE month = ${JUNE_IS} AND what IN ('up', 'down') GROUP BY 1
  UNION ALL
  SELECT * FROM (SELECT unnest(ARRAY['stopped', 'started']) AS what, unnest(ARRAY[stopped, started]) AS subscription_id
    FROM (SELECT * FROM (${SWITCHED.replace(/\nORDER BY 1;$/, "")}) s WHERE was = 'pro_monthly' ORDER BY customer_id LIMIT 1) one) halves
)
SELECT k.what, k.subscription_id, m.before, m.after FROM kinds k JOIN moved m ON m.subscription_id = k.subscription_id AND m.month = ${JUNE_IS};`,
  // Annual subscriptions in force at the end of January, and how many of them
  // were invoiced on January 1.
  january: `SELECT COUNT(*) AS annual, COUNT(i.invoice_id) AS on_the_first
FROM fact_subscription_month f JOIN dim_plan p ON p.plan_id = f.plan_id AND p.billed = 'annual'
LEFT JOIN fact_invoice i ON i.subscription_id = f.subscription_id AND i.invoice_date = DATE '${JAN1}'
WHERE f.month = DATE '${JAN1}';`,
  counts: `SELECT (SELECT COUNT(*) FROM fact_subscription_month) AS rows, (SELECT COUNT(*) FROM fact_invoice) AS invoices,
  (SELECT COUNT(DISTINCT customer_id) FROM fact_subscription_month WHERE month = ${JUNE_IS} AND mrr > 0) AS paying_in_june,
  (SELECT COUNT(*) FROM fact_subscription_month WHERE month = ${JUNE_IS} AND mrr = 0) AS at_zero_in_june,
  (SELECT COUNT(*) FROM (SELECT customer_id FROM fact_subscription_month WHERE month = ${JUNE_IS} GROUP BY 1 HAVING COUNT(*) > 1) x) AS on_two;`,
  // The three tests: each returns the rows that break it.
  testGrain: "SELECT subscription_id, month FROM fact_subscription_month GROUP BY 1, 2 HAVING COUNT(*) > 1;",
  testPiecesSubscription: PIECES_TEST("subscription_id"),
  testPiecesCustomer: PIECES_TEST("customer_id"),
  testBilling: `SELECT b.month FROM billing_totals b
LEFT JOIN (SELECT month, SUM(amount) AS invoiced FROM fact_invoice GROUP BY 1) f ON f.month = b.month
WHERE f.invoiced IS DISTINCT FROM b.billed;`,
  testActive: `SELECT b.month FROM billing_totals b
LEFT JOIN (SELECT month, COUNT(*) FILTER (WHERE mrr > 0) AS paying FROM fact_subscription_month GROUP BY 1) f ON f.month = b.month
WHERE f.paying IS DISTINCT FROM b.active;`,
});

const rows = (fig, id) => {
  const s = fig.steps[id];
  if (!s?.ok) throw new Error(`${id} failed: ${s?.error ?? "no such step"}`);
  return s.rows;
};
const num = Number;
const byMonth = (id) => rows(main, id).map((r) => num(r[1]));
const invoiced = byMonth("fast");
const mrr = byMonth("mrr");
const pieces = (fig, id) => Object.fromEntries(rows(fig, id).map(([what, n, change]) => [what, { count: num(n), change: num(change) }]));
const bySubscription = pieces(main, "subscription");
const byCustomer = pieces(main, "customer");
const switched = rows(main, "switched");
const [nSwitched, closedOut, opened, discount, monthlyToAnnual, leastMonths, mostMonths] = rows(main, "discount")[0].map(num);
const [annualInJanuary, onTheFirst] = rows(main, "january")[0].map(num);
const [nRows, nInvoices, payingInJune, atZero, onTwo] = rows(main, "counts")[0].map(num);
const change = mrr[JUNE] - mrr[JUNE - 1];
const failing = Object.fromEntries(["testGrain", "testPiecesSubscription", "testPiecesCustomer", "testBilling", "testActive"].map((t) => [t, rows(main, t).length]));

// ── An upgrade backdated into closed months ─────────────────────────────────
/** One starter subscription, active and unchanged all year. In June, support
 *  records that it was on pro since March 10. */
const steady = made.history.find((v) => v.plan === "starter_monthly" && v.from === iso(-1, 1) && v.to === FAR && made.history.filter((w) => w.sub === v.sub).length === 1).sub;
const SINCE = iso(8, 10);
const LATE = `UPDATE subscription_history SET valid_to = DATE '${SINCE}' WHERE subscription_id = ${steady};
INSERT INTO subscription_history
SELECT subscription_id, customer_id, 'pro_monthly', status, DATE '${SINCE}', DATE '${FAR}' FROM subscription_history WHERE subscription_id = ${steady};
`;
const rebuilt = await figure(`${RAW}${MODELS}${LATE}DROP TABLE fact_subscription_month;
CREATE TABLE fact_subscription_month AS
${FACT};
`, { mrr: MRR });
const frozen = await figure(`${RAW}${MODELS}${LATE}DELETE FROM fact_subscription_month f USING dim_month m WHERE m.month = f.month AND NOT m.closed;
INSERT INTO fact_subscription_month
${FACT}
WHERE NOT m.closed;
`, { mrr: MRR, customer: PIECES("customer_id"), grain: main.steps.testGrain.sql, pieces: PIECES_TEST("customer_id") });
const moved = (fig) => rows(fig, "mrr").map((r, i) => num(r[1]) - mrr[i]);
const late = { rebuilt: moved(rebuilt), frozen: moved(frozen), up: pieces(frozen, "customer").up.change - byCustomer.up.change };

// ── results.json ────────────────────────────────────────────────────────────
const months = rows(main, "fast").map((r) => String(r[0]).slice(0, 7));
const results = {
  version: main.version,
  months,
  invoiced,
  invoicedAnnual: byMonth("invoicedAnnual"),
  mrr,
  sql: { fast: FAST, bySubscription: HELD("subscription_id"), byCustomer: HELD("customer_id") },
  annualRows: rows(main, "annualRows"),
  pausedRows: rows(main, "pausedRows"),
  january: { annual: annualInJanuary, onTheFirst },
  counts: { rows: nRows, invoices: nInvoices, payingInJune, atZero, onTwo },
  /** What the switched customers' closed subscriptions paid a month, and what
   *  their new ones do: the part of both bars that is the same people. */
  june: { change, bySubscription, byCustomer, switched: nSwitched, closed: closedOut, opened, discount, without: change + discount },
  /** One per kind: what, subscription, May's amount, June's. */
  examples: rows(main, "examples"),
  /** The customer behind two of the examples, whose two rows the turn shows. */
  switcher: Object.fromEntries(main.steps.switched.columns.map((c, i) => [c, switched.find((r) => r[1] === rows(main, "examples").find((e) => e[0] === "stopped")[1])[i]])),
  tests: failing,
  late: { subscription: steady, since: SINCE, was: PRICE.starter_monthly, became: PRICE.pro_monthly, ...late },
};
writeFileSync(new URL("./results.json", import.meta.url), `${JSON.stringify(results, null, 2)}\n`);
console.log(JSON.stringify({ ...results, sql: undefined, annualRows: results.annualRows.length, pausedRows: results.pausedRows.length }));

// ── What the numbers have to be, for the story to hold ──────────────────────
const sum = (p) => Object.values(p).reduce((a, x) => a + x.change, 0);
const second = [...invoiced].sort((a, b) => b - a);
expect(rows(main, "mrr").every((r, i) => String(r[0]).slice(0, 7) === months[i]) && months.length === MONTHS, "the two monthly totals cover different months");
expect(second[0] === invoiced[JANUARY] && second[1] === invoiced[JUNE], "January is not the tallest invoice month, with June second");
expect(onTheFirst / annualInJanuary > 0.5, `most annual customers are not billed on January 1 (${onTheFirst} of ${annualInJanuary})`);
expect(mrr[JANUARY] > mrr[JANUARY - 1] && mrr[JANUARY] / mrr[JANUARY - 1] < 1.02, "January's recurring revenue is not a little more than December's");
expect(mrr[JANUARY + 1] > mrr[JANUARY], "the business shrank in February");
expect(sum(bySubscription) === change && sum(byCustomer) === change, "the four pieces do not add up to June's change");
expect(Object.keys(bySubscription).length === 4 && Object.keys(byCustomer).length === 4, "a piece is missing");
expect(Math.abs(-bySubscription.stopped.change / mrr[JUNE - 1] - 0.2) < 0.005, "what stopped is not a fifth of May");
expect(nSwitched === RATES.june && monthlyToAnnual === nSwitched && new Set(switched.map((r) => r[0])).size === nSwitched, "the switches are not one per customer, monthly to annual");
expect(
  closedOut - opened === discount &&
    bySubscription.stopped.change + closedOut === byCustomer.stopped.change &&
    bySubscription.started.change - opened === byCustomer.started.change &&
    bySubscription.down.change - discount === byCustomer.down.change &&
    bySubscription.up.change === byCustomer.up.change,
  "taking the switches out of the first four pieces does not give the second four",
);
expect(bySubscription.stopped.count - byCustomer.stopped.count === nSwitched, "pairing by customer does not take exactly the switches out of what stopped");
expect(leastMonths === 10 && mostMonths === 10, "an annual plan is not the price of ten months");
expect(discount > -byCustomer.stopped.change && discount > -byCustomer.down.change - discount, "the discount is not June's biggest loss, by customer");
expect(change < 0 && mrr.slice(1, JUNE).every((v, i) => v >= mrr[i]), "June is not the first month the total fell");
expect(results.examples.length === 4, "a kind of change has no example");
expect(change + discount > 0, "without the discount, June did not grow");
expect(Object.values(failing).every((n) => n === 0), `a test fails: ${JSON.stringify(failing)}`);
expect(late.rebuilt.join() === "0,0,0,0,0,0,0,0,60,60,60,60" && late.frozen.join() === "0,0,0,0,0,0,0,0,0,0,0,60" && late.up === 60, `the backdated upgrade lands elsewhere: ${JSON.stringify(late)}`);
expect(rows(frozen, "grain").length === 0 && rows(frozen, "pieces").length === 0, "a test fails with the closed months kept");
expect(results.annualRows.length === 12 && results.annualRows.every((r, i) => num(r[3]) === 100 && num(r[4]) === (i ? 0 : 1200)), "the annual plan is not one invoice of 1,200 in July and twelve rows of 100");
expect(results.switcher && String(results.switcher.on_day) === String(results.switcher.from_day), "the switch shown is not on one day");
expect(results.pausedRows.filter((r) => num(r[3]) === 0).length === 2, "the paused account has no two rows at zero");

// ── The numbers the narration says in words ─────────────────────────────────
const { script } = await import(new URL("./script.ts", import.meta.url).href);
const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const below100 = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));
/** 6900 "sixty-nine hundred", 1050 "a thousand fifty", 400 "four hundred". */
const said = (n) => {
  if (n >= 1000 && n < 1100) return `a thousand${n % 100 ? ` ${below100(n % 100)}` : ""}`;
  const rest = n % 100;
  return n < 100 ? below100(n) : `${below100(Math.floor(n / 100))} hundred${rest ? ` ${below100(rest)}` : ""}`;
};
/** Whole thousands, as they are said: 130260 "a hundred thirty thousand". */
const thousands = (n) => {
  const k = Math.round(n / 1000);
  return k >= 100 && k < 200 ? `a hundred ${below100(k - 100)}` : below100(k);
};
const text = (id) => {
  const b = script.beats.find((x) => x.id === id);
  if (!b) throw new Error(`script.ts has no beat "${id}"`);
  return b.text.toLowerCase();
};
const claims = [
  ["fast-run", `january comes to ${thousands(invoiced[JANUARY])} thousand dollars`],
  ["fast-run", `february, ${thousands(invoiced[JANUARY + 1])}`],
  ["ask-rules", "a twelfth of its price"],
  ["grain-rows", `${said(PRICE.pro_annual)} dollars becomes ${below100(results.annualRows.length)} rows of a hundred`],
  ["grain-sum", `${thousands(mrr[JANUARY])} thousand dollars`],
  ["bridge-june", `down ${said(-change)} dollars`],
  ["bridge-parts", `${said(-bySubscription.stopped.change)} dollars stopped, a fifth of the total`],
  ["bridge-parts", `${said(Math.round(bySubscription.started.change / 100) * 100)} started`],
  ["turn", `${below100(bySubscription.stopped.count)} subscriptions stopped in june. ${below100(nSwitched)} of them`],
  ["turn-june", `still down ${said(-change)}`],
  ["turn-june", `${below100(byCustomer.stopped.count)} customers stopped, worth ${said(-byCustomer.stopped.change)}`],
  ["turn-june", `those ${below100(nSwitched)}`],
  ["turn-june", `a year for the price of ${below100(leastMonths)} months`],
  ["turn-june", `${said(discount)} dollars a month`],
  ["turn-why", "from monthly to annual"],
  ["turn-cash", "second-best month"],
  ["say-tests", `${below100(3)} tests`],
  ["say-tests", "invoices and active subscriptions that match billing's own totals"],
  ["turn-june", `grew by ${said(change + discount)}`],
];
for (const [id, phrase] of claims) if (!text(id).includes(phrase)) problems.push(`script.ts "${id}" does not say "${phrase}"`);
const length = script.beats.reduce((a, b) => a + b.text.length, 0);
expect(length <= 3700, `the script is ${length} characters, over 3,700`);

for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.error(`ok: ${main.version}; invoiced ${invoiced[JANUARY]} then ${invoiced[JANUARY + 1]}; June ${change}; ${length} characters`);
