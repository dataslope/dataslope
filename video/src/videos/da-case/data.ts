import results from "./results.json" with { type: "json" };

// Every query, result and number the case shows, read from results.json: what
// Postgres (PGlite, the engine the track's pages run) returned for the
// statements in check.mjs, which wrote it. The SQL printed on screen is the
// SQL in that file, so a listing cannot drift from what ran. Pure (no
// Remotion, no DOM).

export const VIDEO = "da-case";

/** Whether public/images/da-case/ holds the watercolor from
 *  illustrations.json. */
export const ILLUSTRATIONS = true;

type Value = string | number | boolean | null;
type Step = { sql: string; ok: boolean; columns: string[]; rows: Value[][] };
const STEPS = results.steps as unknown as Record<string, Step>;

const step = (id: string): Step => {
  const s = STEPS[id];
  if (!s?.ok) throw new Error(`results.json has no result for ${id}`);
  return s;
};

/** One comparison: its query, its two rows as a client prints them, and each
 *  side's share that renewed. The first row is the side with the calls. */
export type Comparison = { lines: string[]; cols: string[]; rows: string[][]; pct: [number, number] };
const comparison = (id: string): Comparison => {
  const s = step(id);
  const j = s.columns.indexOf("pct_renewed");
  return {
    lines: s.sql.split("\n"),
    cols: s.columns,
    rows: s.rows.map((r) => r.map((v) => (typeof v === "number" ? v.toLocaleString("en-US") : String(v)))),
    pct: [Number(s.rows[0][j]), Number(s.rows[1][j])],
  };
};

export const FINISHED = comparison("finished");
export const OFFERED = comparison("offered");
export const HONEST = comparison("honest");

/** Where the third query's extra line sits. */
export const WHERE_LINE = HONEST.lines.findIndex((l) => l.startsWith("WHERE"));

// The case turns on how little changes between the three: one word, then one
// line. Refuse a results.json where that stopped being true.
{
  const without = HONEST.lines.filter((_, i) => i !== WHERE_LINE).join("\n");
  if (WHERE_LINE < 0 || without !== OFFERED.lines.join("\n")) throw new Error("the third query is no longer the second plus one line");
  if (OFFERED.lines.join("\n").replaceAll("offered", "finished") !== FINISHED.lines.join("\n")) throw new Error("the second query is no longer the first with one word changed");
}

/** Each month's signups, whether they were offered the calls, and the share
 *  that renewed. */
export const MONTHS = step("months").rows.map((r) => ({
  month: String(r[0]),
  offered: r[1] === true,
  customers: Number(r[2]),
  renewed: Number(r[3]),
  pct: Number(r[4]),
}));
/** Days in each of those months, for the calendar axis. */
export const MONTH_DAYS = [31, 28, 31, 30, 31, 30] as const;

/** The three answers, in points: with the calls, minus without. `honest` is
 *  the third unrounded, with its 95% margin. */
export const GAPS = results.gaps;
/** Given by the interviewer: the calls pay for themselves at this gap. */
export const NEEDED: number = results.needed;

/** The third comparison rerun with who renews drawn again by chance: the gap
 *  each rerun came to. */
export const RERUNS: readonly number[] = results.reruns;

/** The first customers offered the calls: the days they took one, and the day
 *  they gave up (null if they never did). */
export const SAMPLE: readonly { id: number; calls: readonly number[]; left: number | null; renewed: boolean }[] = results.sample;

/** The coin flip: customers it needs, signups a month, and what chance alone
 *  does to its result (95%, in points). */
export const TRIAL = results.trial;

/** "+40", "−13": a gap as it is printed, with a real minus sign. */
export const signed = (v: number) => (v < 0 ? `−${Math.abs(v)}` : `+${v}`);
