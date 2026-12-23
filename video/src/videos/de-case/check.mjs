// Runs the case for real and writes what came back to results.json, which
// data.ts reads. From the repo root (about a minute):
//
//   node video/src/videos/de-case/check.mjs
//
// The engine is the track's: Postgres (PGlite), the one its load figures run
// on. The app's table is app.orders and the warehouse's is warehouse.orders;
// both live in one database here, so each statement on screen is the
// statement that ran. Each version of the job loads its own copy of the
// warehouse (its schema's name is swapped in), from the same app, on the same
// three nights.
//
// The data is made up, seeded, and at the size the interviewer gives: 200,000
// orders a day for three days, around the clock. An order's save takes a
// second or so, sometimes much longer (lognormal, median 1 s); updated_at is
// the moment the save begins, which is what a DEFAULT now() column gives in
// Postgres (checked below), and nobody else can see the order until the save
// commits. 3% of orders are refunded later, 1% are edited, and 0.03% are
// deleted outright. The app's table is moved forward in commit order to 2:00
// each night, and then every version of the job runs.
//
// The seed is a typical one: over seeds 1 to 60 the merge alone ends the third
// night short of 0 to 10 orders, 4 in the median. Seed 24 loses 3, and the one
// it loses on the first night is easy to follow.
//
// PGlite is one connection, so two transactions cannot overlap in it. The
// overlap is therefore modeled: a row reaches app.orders once its commit time
// has passed, and carries the time its save began.
/* global console, process, URL, Blob */
import { readFileSync, writeFileSync } from "node:fs";

const { PGlite } = await import(new URL("../../../../node_modules/@electric-sql/pglite/dist/index.js", import.meta.url).href);
const { script } = await import(new URL("./script.ts", import.meta.url).href);

// ── The made-up orders ──────────────────────────────────────────────────────

const SEED = 24;
const PER_DAY = 200_000;
const DAY = 86_400;
const NIGHTS = 3;
const T0 = Date.UTC(2024, 5, 3, 2, 0, 0); // the first day starts at 2:00

let state = SEED;
const u = () => {
  state |= 0;
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const normal = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
const wait = (mean) => -mean * Math.log(1 - u());
const save = () => Math.exp(normal()); // seconds from begin to commit
const cents = (x) => Math.max(3, Math.round(100 * x) / 100);
/** Seconds from T0, as the timestamp Postgres stores. */
const stamp = (s) => new Date(T0 + Math.round(s * 1000)).toISOString().slice(0, 23).replace("T", " ");

const events = []; // order_id, kind, status, amount, began, committed
let slowest = 0;
for (let t = wait(DAY / PER_DAY), id = 100_001; t < NIGHTS * DAY; t += wait(DAY / PER_DAY), id++) {
  const amount = cents(18 * Math.exp(0.6 * normal()));
  let took = save();
  slowest = Math.max(slowest, took);
  const committed = t + took;
  events.push([id, "new", "paid", amount, t, committed]);
  const fate = u();
  if (fate >= 0.0403) continue;
  const later = committed + 60 + wait(0.8 * DAY);
  took = save();
  slowest = Math.max(slowest, took);
  if (fate < 0.03) events.push([id, "change", "refunded", amount, later, later + took]);
  else if (fate < 0.04) events.push([id, "change", "paid", cents(amount * (0.5 + u())), later, later + took]);
  else events.push([id, "delete", "", 0, later, later + took]);
}

// ── The three versions of the job, as the screen shows them ─────────────────

const APPEND = `INSERT INTO warehouse.orders
SELECT * FROM app.orders
WHERE updated_at > (
  SELECT coalesce(max(updated_at), '-infinity')
  FROM warehouse.orders
);`;
// The version to ship keeps the assistant's lines where they are, so the
// screen can show the two in one place and mark only what was added.
const merge = (back) => `MERGE INTO warehouse.orders w USING (
SELECT * FROM app.orders
WHERE updated_at > (
  SELECT coalesce(max(updated_at), '-infinity')${back ? `\n         - interval '${back}'` : ""}
  FROM warehouse.orders
)) a ON a.order_id = w.order_id
WHEN MATCHED THEN UPDATE SET status = a.status,
  amount = a.amount, updated_at = a.updated_at
WHEN NOT MATCHED THEN INSERT VALUES
  (a.order_id, a.status, a.amount, a.updated_at);`;
const GONE = `UPDATE warehouse.orders w SET status = 'deleted'
WHERE NOT EXISTS (SELECT 1 FROM app.orders a
                  WHERE a.order_id = w.order_id);`;
const COUNT = `SELECT count(*), sum(amount)
FROM app.orders
WHERE status = 'paid';`;
const JOBS = {
  append: [APPEND],
  merge: [merge(null), GONE],
  ship: [merge("1 hour"), GONE],
};

const db = await PGlite.create();
const query = async (sql) => (await db.query(sql.replace(/;\s*$/, ""), [], { rowMode: "array" })).rows;
const into = (job, sql) => sql.replaceAll("warehouse.orders", `wh_${job}.orders`);
const COLUMNS = "order_id integer, status text, amount numeric(10,2), updated_at timestamp(3)";

await db.exec(`CREATE SCHEMA app;
CREATE TABLE app.orders (${COLUMNS}, PRIMARY KEY (order_id));
CREATE TABLE events (order_id integer, kind text, status text, amount numeric(10,2), began timestamp(3), committed timestamp(3));`);
for (const job of Object.keys(JOBS)) await db.exec(`CREATE SCHEMA wh_${job}; CREATE TABLE wh_${job}.orders (${COLUMNS});`);
const seen = events.filter((e) => e[5] <= NIGHTS * DAY);
const csv = seen.map((e) => [...e.slice(0, 4), stamp(e[4]), stamp(e[5])].join(",")).join("\n");
await db.query("COPY events FROM '/dev/blob' WITH (FORMAT csv)", [], { blob: new Blob([csv]) });

/** Moves the app forward to 2:00 of night k, in commit order. */
const advance = async (k) => {
  const w = `committed > '${stamp((k - 1) * DAY)}' AND committed <= '${stamp(k * DAY)}'`;
  await db.exec(`INSERT INTO app.orders SELECT order_id, status, amount, began FROM events WHERE kind = 'new' AND ${w};
UPDATE app.orders o SET status = e.status, amount = e.amount, updated_at = e.began FROM events e WHERE e.kind = 'change' AND ${w} AND e.order_id = o.order_id;
DELETE FROM app.orders o USING events e WHERE e.kind = 'delete' AND ${w} AND e.order_id = o.order_id;
ANALYZE app.orders;`);
};
const paid = async (table) => {
  const [[count, total]] = await query(COUNT.replace("app.orders", table));
  return { count: Number(count), total };
};
/** a - b, in dollars, exact to the cent. */
const less = (a, b) => (Math.round(100 * Number(a)) - Math.round(100 * Number(b))) / 100;

// ── Three nights ────────────────────────────────────────────────────────────

const nights = [];
const marks = []; // the latest change the append job had loaded, after each night
for (let k = 1; k <= NIGHTS; k++) {
  await advance(k);
  const night = { app: await paid("app.orders") };
  for (const [job, statements] of Object.entries(JOBS)) {
    for (const sql of statements) await db.exec(into(job, sql));
    night[job] = await paid(`wh_${job}.orders`);
  }
  nights.push(night);
  marks.push((await query("SELECT max(updated_at)::text FROM wh_append.orders"))[0][0]);
}
const last = nights[NIGHTS - 1];
const gap = (night, job) => ({ count: night[job].count - night.app.count, total: less(night[job].total, night.app.total) });

// ── What went wrong, order by order ─────────────────────────────────────────

const ROW = "order_id, status, amount, updated_at::timestamp(0)::text";
const twice = await query(`SELECT a.status, count(*)::int, sum(old.amount)
FROM (SELECT order_id FROM wh_append.orders GROUP BY 1 HAVING count(*) > 1) d
JOIN app.orders a USING (order_id)
JOIN (SELECT DISTINCT ON (order_id) order_id, amount FROM wh_append.orders ORDER BY order_id, updated_at) old USING (order_id)
GROUP BY 1 ORDER BY 1`);
const NOT_IN_APP = "NOT EXISTS (SELECT FROM app.orders a WHERE a.order_id = w.order_id)";
const [[ghosts, ghostTotal]] = await query(`SELECT count(DISTINCT order_id)::int, sum(amount) FROM wh_append.orders w WHERE status = 'paid' AND ${NOT_IN_APP}`);
const missing = await query(`SELECT a.order_id, a.amount, e.began::text, e.committed::text
FROM app.orders a JOIN events e ON e.order_id = a.order_id AND e.kind = 'new'
WHERE NOT EXISTS (SELECT FROM wh_merge.orders w WHERE w.order_id = a.order_id) ORDER BY 1`);
const missingTotal = missing.reduce((s, m) => s + Math.round(100 * Number(m[1])), 0) / 100;

// The orders on screen: a refund of an ordinary size, an edit, and a deleted order.
const [[refundId]] = await query(`SELECT a.order_id FROM app.orders a JOIN wh_append.orders w USING (order_id)
WHERE a.status = 'refunded' AND a.amount BETWEEN 40 AND 60 AND a.updated_at < '${stamp(1.8 * DAY)}'
GROUP BY 1 HAVING count(*) = 2 ORDER BY 1 LIMIT 1`);
const [[ghostId]] = await query(`SELECT order_id FROM wh_append.orders w WHERE amount BETWEEN 20 AND 40 AND ${NOT_IN_APP} ORDER BY 1 LIMIT 1`);
const [[editId]] = await query(`SELECT order_id FROM wh_append.orders WHERE order_id BETWEEN ${refundId} AND ${ghostId}
GROUP BY 1 HAVING count(*) = 2 AND count(DISTINCT amount) = 2 AND min(amount) > 20 ORDER BY 1 LIMIT 1`);
const rows = (table, id) => query(`SELECT ${ROW} FROM ${table} WHERE order_id = ${id} ORDER BY updated_at`);
const refund = { warehouse: await rows("wh_append.orders", refundId), app: await rows("app.orders", refundId) };
const edit = { warehouse: await rows("wh_append.orders", editId), app: await rows("app.orders", editId) };
const ghost = { warehouse: await rows("wh_append.orders", ghostId), app: await rows("app.orders", ghostId) };

// The first night's last seconds: every save that began in the 7 s before
// 2:00, in seconds from 2:00, and the latest change the load saw.
const secs = (text, k) => Math.round(Date.parse(`${text.replace(" ", "T")}Z`) - (T0 + k * DAY * 1000)) / 1000;
const lost = new Set(missing.map((m) => m[0]));
const cut = {
  mark: secs(marks[0], 1),
  saves: seen
    .filter((e) => e[4] > DAY - 7 && e[4] <= DAY)
    .map((e) => ({ id: e[0], began: secs(stamp(e[4]), 1), committed: secs(stamp(e[5]), 1), lost: e[1] === "new" && lost.has(e[0]) }))
    .sort((a, b) => a.began - b.began),
};
// The one the narration follows: the first of the missing orders.
const [one] = missing;
const example = { id: one[0], amount: one[1], began: secs(one[2], 1), committed: secs(one[3], 1) };

// The same three orders in the database's change log: one entry a commit, in
// commit order.
const log = seen
  .filter((e) => (e[0] === example.id && e[1] === "new") || (e[0] === refundId && e[1] === "change") || (e[0] === ghostId && e[1] === "delete"))
  .sort((a, b) => a[5] - b[5])
  .map((e) => ({ id: e[0], kind: e[1], status: e[2], committed: stamp(Math.floor(e[5])).slice(0, 19) }));

// ── The version to ship: a rerun, and a day to recover ──────────────────────

const print = async (table, where = "true") => (await query(`SELECT md5(string_agg(w::text, '|' ORDER BY order_id)) FROM ${table} w WHERE ${where}`))[0][0];
const before = await print("wh_ship.orders");
for (const sql of JOBS.ship) await db.exec(into("ship", sql));
const rerunSame = (await print("wh_ship.orders")) === before;
// Lose the second day's changes from the warehouse, then start the load two
// days back: every order the app holds is in the warehouse again, row for row.
const wiped = (await db.query(`DELETE FROM wh_ship.orders WHERE updated_at > '${stamp(DAY)}' AND updated_at <= '${stamp(2 * DAY)}'`)).affectedRows;
for (const sql of [merge("2 days"), GONE]) await db.exec(into("ship", sql));
const recovered = (await print("wh_ship.orders", "status <> 'deleted'")) === (await print("app.orders"));

// now() is the moment a transaction began, however long it runs.
const nowIsBegin = await db.transaction(async (tx) => {
  const at = async (f) => (await tx.query(`SELECT ${f}::text AS t`)).rows[0].t;
  const first = await at("now()");
  await tx.query("SELECT pg_sleep(0.2)");
  return first === (await at("now()")) && first < (await at("clock_timestamp()"));
});
const version = (await query("SELECT version()"))[0][0].split(" on ")[0];
await db.close();

const results = {
  version,
  sql: { append: APPEND, ship: merge("1 hour"), gone: GONE },
  nights,
  twice: Object.fromEntries(twice.map(([status, n]) => [status, n])),
  ghosts,
  missing: missing.map(([id, amount]) => ({ id, amount })),
  refund,
  edit,
  ghost,
  cut,
  example,
  log,
  slowest: Math.round(slowest * 10) / 10,
};
const path = new URL("./results.json", import.meta.url);
writeFileSync(path, `${JSON.stringify(results, null, 2)}\n`);

// ── What the narration says, checked against what ran ───────────────────────

const says = (id, words) => script.beats.find((b) => b.id === id)?.text.includes(words) ?? false;
const doubled = twice.reduce((s, r) => s + r[1], 0);
const oldCopies = twice.reduce((s, r) => s + Math.round(100 * Number(r[2])), 0) / 100;
const A = nights.map((n) => gap(n, "append"));
const M = nights.map((n) => gap(n, "merge"));
const S = nights.map((n) => gap(n, "ship"));
const zero = (g) => g.count === 0 && g.total === 0;
const checks = [
  ["200,000 orders a day at 1 KB is 200 MB", says("ask-big", "Two hundred thousand orders a day, about a kilobyte each. That's two hundred megabytes") && Math.abs(events.filter((e) => e[1] === "new").length / NIGHTS / PER_DAY - 1) < 0.01],
  ["the first night matches to the cent", says("hook-runs", "The first night, the warehouse matches the app to the cent") && zero(A[0])],
  [`three nights: $${A[2].total} too much`, says("run-gap", "over a hundred sixty thousand dollars too much") && A[2].total > 160_000 && A[2].total < 165_000],
  [`${doubled} orders in twice`, says("run-twice", "Between refunds and edits, seven and a half thousand orders") && Math.round(doubled / 100) === 75],
  ["the gap is the old copies, plus the deleted orders, less the missing ones", Math.abs(oldCopies + Number(ghostTotal) - missingTotal - A[2].total) < 0.005],
  ["the refunded order: a paid row, then a refunded one on day two", says("run-twice", "refunded on the second day") && JSON.stringify(refund.warehouse.map((r) => r[1])) === '["paid","refunded"]' && refund.app[0][1] === "refunded" && Math.floor(secs(`${refund.app[0][3]}.000`, 0) / DAY) === 1],
  ["the deleted order is in the warehouse and not the app", ghost.warehouse.length === 1 && ghost.app.length === 0],
  [`merge alone: $${-M[2].total} short`, says("turn-gap", "forty-one dollars and ninety-two cents short") && M[2].total === -41.92 && M[2].total === -missingTotal],
  ["the edited order: two amounts in the warehouse, the later one in the app", edit.warehouse.length === 2 && edit.app[0][2] === edit.warehouse[1][2]],
  ["the change log holds all three orders", log.length === 3 && new Set(log.map((e) => e.kind)).size === 3],
  [`${missing.length} orders never arrived`, says("turn-gap", "Three orders never arrived") && missing.length === 3 && M[2].count === -3],
  [`the example: ${example.began} s to ${example.committed} s`, says("turn-save", "began five seconds before the load. It finished five seconds after") && Math.round(example.began) === -5 && Math.round(example.committed) === 5],
  [`the latest change loaded: ${cut.mark} s`, says("turn-mark", "an order stamped three seconds later") && Math.round(cut.mark - example.began) === 3 && cut.mark < 0],
  [`the slowest save: ${results.slowest} s`, says("ship-back", "eighty-two seconds") && Math.round(slowest) === 82],
  ["the version to ship matches every night", says("ship-nights", "it matches to the cent every time") && S.every(zero)],
  ["a rerun changes nothing", rerunSame],
  ["night two's check stops the append, and the merge alone over the one order", says("ship-catch", "over one missing order") && !zero(A[1]) && M[1].count === -1 && M[1].total === -Number(example.amount)],
  [`a lost day (${wiped} rows) comes back`, wiped > 100_000 && recovered],
  ["now() is when the transaction began", nowIsBegin],
];
for (const [what, ok] of checks) console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
console.log(`${version}; app ${last.app.count} paid, $${last.app.total}; append ${JSON.stringify(A)}; merge ${JSON.stringify(M)}; results.json ${readFileSync(path).length} bytes`);
if (checks.some(([, ok]) => !ok)) process.exit(1);
