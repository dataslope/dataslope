import results from "./results.json" with { type: "json" };

// Every number, table and listing the case shows, read from results.json:
// what Postgres (PGlite, PostgreSQL 19) returned when check.mjs built the
// made-up company's tables and asked them. The SQL printed on screen is the
// SQL in that file, split into lines, so a listing cannot drift from what
// ran. Pure (no Remotion, no DOM).

export const VIDEO = "ae-case";

/** Whether public/images/ae-case/ holds the bear from illustrations.json. */
export const ILLUSTRATIONS = true;

/** The hero's prompt id, and its trimmed size in pixels, so it keeps its
 *  aspect and is never drawn past half its pixels on the 1080p layout. */
export const BEAR = { id: "ae-case-bear", w: 913, h: 1022 } as const;

const NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** The twelve months, July to June, as an axis prints them. */
export const MONTHS: readonly string[] = results.months.map((m) => NAMES[Number(m.slice(5)) - 1]);
const at = (month: string) => {
  const i = MONTHS.indexOf(month);
  if (i < 0) throw new Error(`the year has no ${month}`);
  return i;
};
export const DEC = at("Dec");
export const JAN = at("Jan");
export const FEB = at("Feb");
export const MAR = at("Mar");
export const MAY = at("May");
export const JUN = at("Jun");

/** Dollars invoiced in each month, the part of it that is annual plans, and
 *  the recurring revenue on each month's last day. */
export const INVOICED: readonly number[] = results.invoiced;
export const INVOICED_ANNUAL: readonly number[] = results.invoicedAnnual;
export const MRR: readonly number[] = results.mrr;

/** 34430 → "$34,430"; a change carries its sign, with a real minus. */
export const dollars = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
export const signed = (v: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toLocaleString("en-US")}`;

// ── SQL, as it ran ──────────────────────────────────────────────────────────
export const SQL = {
  fast: results.sql.fast.split("\n"),
  bySubscription: results.sql.bySubscription.split("\n"),
  byCustomer: results.sql.byCustomer.split("\n"),
} as const;

// ── One annual plan, one paused account ─────────────────────────────────────
type Row = readonly (string | number | null)[];
const annual = results.annualRows as unknown as Row[];
/** The annual plan's one invoice, and what each of its twelve rows holds. */
export const ANNUAL = { invoice: Number(annual[0][4]), rows: annual.map((r) => Number(r[3])) };
export const PAUSED: readonly number[] = (results.pausedRows as unknown as Row[]).map((r) => Number(r[3]));

// ── Why it changed: the four pieces ─────────────────────────────────────────
export type Kind = "started" | "up" | "down" | "stopped";
/** The order both waterfalls draw them in, and the narration's words. */
export const KINDS: readonly Kind[] = ["started", "up", "down", "stopped"];
export const WORDS: Record<Kind, string> = { started: "started", up: "went up", down: "went down", stopped: "stopped" };

export type Piece = {
  kind: Kind;
  count: number;
  change: number;
  /** Where the piece starts and ends, in dollars of recurring revenue. */
  from: number;
  to: number;
};
const piecesOf = (by: Record<Kind, { count: number; change: number }>): Piece[] => {
  let level = MRR[MAY];
  const out = KINDS.map((kind) => {
    const from = level;
    level += by[kind].change;
    return { kind, ...by[kind], from, to: level };
  });
  if (level !== MRR[JUN]) throw new Error(`the four pieces end at ${level}, not at June's ${MRR[JUN]}`);
  return out;
};
export const BY_SUBSCRIPTION = piecesOf(results.june.bySubscription);
export const BY_CUSTOMER = piecesOf(results.june.byCustomer);
export const JUNE = results.june;
/** The highest level either waterfall reaches, which sets the scale of both. */
export const PEAK = Math.max(...[...BY_SUBSCRIPTION, ...BY_CUSTOMER].flatMap((p) => [p.from, p.to]));

/** One real subscription of each kind, in the pieces' order: its id, what it
 *  paid a month in May, and in June. */
const examples = results.examples as unknown as [Kind, number, string, string][];
export const EXAMPLES = KINDS.map((kind) => {
  const e = examples.find((x) => x[0] === kind);
  if (!e) throw new Error(`results.json has no example that ${WORDS[kind]}`);
  return { kind, id: e[1], may: Number(e[2]), june: Number(e[3]) };
});
const example = (kind: Kind) => EXAMPLES.find((e) => e.kind === kind)!;

/** The customer behind two of those examples: one plan closed and another
 *  opened on the same day. */
export const SWITCHER = {
  customer: results.switcher.customer_id,
  day: results.switcher.on_day,
  old: { id: results.switcher.stopped, plan: results.switcher.was, paid: example("stopped").may },
  new: { id: results.switcher.started, plan: results.switcher.became, pays: example("started").june },
};
if (example("stopped").id !== SWITCHER.old.id || example("started").id !== SWITCHER.new.id) throw new Error("the switched customer is not the one in the examples");

/** The upgrade recorded in June as of March 10: what it adds to the open
 *  month, with the closed ones kept. */
export const LATE = { ...results.late, months: [MAR, MAR + 1, MAY, JUN] };
