#!/usr/bin/env node
/**
 * One-off: delete every Postgres cloud save and share made before the move to
 * PGlite 0.6 (CHANGELOG.md, 2026-12-18).
 *
 * A Postgres bundle carries the database as a raw data directory, and a data
 * directory only opens on the PostgreSQL major that wrote it. Everything saved
 * before the move was written by PostgreSQL 18 and cannot be opened by the
 * PostgreSQL 19 the site now runs, so it is dropped rather than kept around
 * to fail on open. Nothing in the app tells the two apart; this script is the
 * whole of the cleanup.
 *
 * `--before` is the moment the PGlite 0.6 build went live (the deployment
 * time in the Cloudflare dashboard). A cloud save is re-written in place
 * under the same R2 key whenever it is saved again, so one updated after the
 * cutoff is already a PostgreSQL 19 bundle and is left alone; a share is an
 * immutable snapshot, so its creation time decides. Run it soon after the
 * deploy: until it has run, opening an old save fails with PGlite's own error.
 *
 *   node scripts/drop-postgres-18-saves.mjs --before 2026-12-18T12:00:00Z --dry-run
 *   node scripts/drop-postgres-18-saves.mjs --before 2026-12-18T12:00:00Z --remote
 *
 * Without `--remote` it works on the local D1 and R2 state `wrangler dev`
 * uses, which is how it was tested. R2 objects go first and the rows after,
 * so an interrupted run can simply be repeated: the rows it did not reach
 * still name the objects, and deleting an object that is already gone
 * succeeds. It talks to Cloudflare through `wrangler` and its login, like
 * `npm run db:migrate:remote`.
 */
import { spawnSync } from "node:child_process";

const DATABASE = "dataslope-auth";
const BUCKET = "dataslope-workspaces";

function fail(message) {
  console.error(`drop-postgres-18-saves: ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { before: null, remote: false, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--remote") args.remote = true;
    else if (arg === "--dry-run") args.dryRun = true;
    else if (arg === "--before") args.before = argv[++i] ?? null;
    else if (arg.startsWith("--before=")) args.before = arg.slice(9);
    else fail(`unknown argument ${arg}`);
  }
  if (!args.before) fail("--before <ISO time the PGlite 0.6 build went live> is required");
  // Stored timestamps are `Date#toISOString()` strings, which compare
  // correctly as text once the cutoff is written the same way. The strict
  // pattern is also what makes it safe to inline into the SQL below.
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?Z$/.test(args.before)) {
    fail(`--before must be a UTC ISO time such as 2026-12-18T12:00:00Z, got ${args.before}`);
  }
  const cutoff = new Date(args.before);
  if (Number.isNaN(cutoff.getTime())) fail(`--before is not a valid time: ${args.before}`);
  if (cutoff.getTime() > Date.now()) fail("--before is in the future");
  args.before = cutoff.toISOString();
  return args;
}

function wrangler(args, { json = false } = {}) {
  const result = spawnSync("npx", ["--no-install", "wrangler", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.status !== 0) {
    fail(`wrangler ${args.slice(0, 3).join(" ")} failed:\n${result.stderr || result.stdout}`);
  }
  if (!json) return null;
  // `d1 execute --json` prints an array with one entry per statement.
  const parsed = JSON.parse(result.stdout);
  return parsed.flatMap((statement) => statement.results ?? []);
}

function d1(sql, target, opts) {
  return wrangler(["d1", "execute", DATABASE, target, "--json", "--command", sql], opts);
}

const args = parseArgs(process.argv.slice(2));
const target = args.remote ? "--remote" : "--local";
const savedBefore = `playground = 'postgres' AND updated_at < '${args.before}'`;
const sharedBefore = `playground = 'postgres' AND created_at < '${args.before}'`;

const rows = d1(
  `SELECT 'cloud save' AS kind, user_id || '/' || id AS ref, r2_key, size_bytes
     FROM cloud_workspaces WHERE ${savedBefore}
   UNION ALL
   SELECT 'share' AS kind, id AS ref, r2_key, size_bytes
     FROM playground_shares WHERE ${sharedBefore}`,
  target,
  { json: true },
);

const bytes = rows.reduce((sum, row) => sum + Number(row.size_bytes ?? 0), 0);
const count = (kind) => rows.filter((row) => row.kind === kind).length;
console.log(
  `${args.remote ? "remote" : "local"}: ${count("cloud save")} cloud saves and ` +
    `${count("share")} shares written before ${args.before} ` +
    `(${(bytes / 1e6).toFixed(1)} MB in ${BUCKET})`,
);

if (args.dryRun) {
  for (const row of rows) console.log(`  ${row.kind.padEnd(10)} ${row.ref}  ${row.r2_key}`);
  process.exit(0);
}
if (rows.length === 0) process.exit(0);

for (const [i, row] of rows.entries()) {
  wrangler(["r2", "object", "delete", `${BUCKET}/${row.r2_key}`, target]);
  process.stdout.write(`\r  deleted ${i + 1}/${rows.length} objects`);
}
process.stdout.write("\n");

d1(`DELETE FROM cloud_workspaces WHERE ${savedBefore}`, target);
d1(`DELETE FROM playground_shares WHERE ${sharedBefore}`, target);
console.log(`  deleted ${rows.length} rows`);
