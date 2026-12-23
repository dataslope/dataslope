import results from "./results.json" with { type: "json" };

// Every query count, statement, time and share the video shows, read from
// results.json, which check.mjs wrote: the counts, the statements and the
// tests' results from both versions of the endpoint, run; the times from its
// model over those counts. Pure (no Remotion, no DOM).

export const VIDEO = "be-case";

/** Whether illustrations.json's art is painted yet. */
export const ILLUSTRATIONS = true;

/** The hero, trimmed to 1510x997, so at 4K it is drawn at most 755x498. */
export const HERO = { id: "be-case-bloodhound", w: 1510, h: 997 };

/** The ten causes and fixes the fast answer lists: the video's own list, not
 *  a recorded reply. The three the narration names come first. */
export const CAUSES = [
  { cause: "A missing index", fix: "Add an index" },
  { cause: "Too few servers", fix: "Add a server" },
  { cause: "Repeated reads", fix: "Add a cache" },
  { cause: "Locks held too long", fix: "Shorten transactions" },
  { cause: "Too few connections", fix: "Raise the pool size" },
  { cause: "Stale statistics", fix: "Refresh them" },
  { cause: "A burst of traffic", fix: "Limit each client" },
  { cause: "A slow service behind it", fix: "Set a timeout" },
  { cause: "Garbage collection", fix: "Tune the memory" },
  { cause: "A network fault", fix: "Check the route" },
] as const;
/** The three fixes the narration names, struck one by one as the evidence
 *  rules them out. */
export const FIXES = ["Add an index", "Add a server", "Add a cache"] as const;

// ── The two hours, by minute ────────────────────────────────────────────────

const T = results.timeline;
/** Minutes after `start` (13:30, as minutes after midnight): the release,
 *  the rollback, the first minute p95 is slow and the first it is not. */
export const TIMELINE = {
  start: T.start,
  released: T.released,
  rolledBack: T.rolledBack,
  slowFrom: T.slowFrom,
  slowTo: T.slowTo,
  /** [median, p95] in ms, one pair a minute. */
  minutes: T.minutes as [number, number][],
};
/** "14:02", for a minute after `start`. */
export const clock = (m: number) => `${Math.floor((T.start + m) / 60)}:${String((T.start + m) % 60).padStart(2, "0")}`;
export const SUMMARY = results.summary;

// ── The trace ───────────────────────────────────────────────────────────────

const spans = results.trace.spans as number[];
let t = results.trace.head;
/** Each query of the traced request: when it starts and how long it takes,
 *  in ms from the request's start. */
export const SPANS = spans.map((ms) => {
  const start = t;
  t += ms;
  return { start, ms };
});
export const TRACE = {
  total: results.trace.total,
  longest: results.trace.longest,
  longestAt: spans.indexOf(results.trace.longest),
  tripMs: results.model.tripMs,
};
export const SHOP = results.shop;

/** The first parcels of the traced shop, as the release returns them. Before
 *  it, the response had the id and the status alone. */
export const SAMPLE = SHOP.sample as { id: number; status: string; arrives: string }[];

/** The statement each query sends, as the trace lists it: the columns left
 *  out, its parameter filled in. */
export const statement = (i: number) =>
  i === 0 ? `SELECT … FROM parcels WHERE customer_id = ${SHOP.id}` : `SELECT … FROM estimates WHERE parcel_id = ${SHOP.ids[0] + i - 1}`;
if (SHOP.ids[SHOP.ids.length - 1] !== SHOP.ids[0] + SHOP.parcels - 1) throw new Error("the traced shop's parcels are not consecutive");

// ── The code ────────────────────────────────────────────────────────────────

/** A listing as DiffListing takes it: difflib's added lines carry a "+". */
const diffed = (code: readonly string[], added: readonly string[][]) => {
  const plus = new Set(added.map(([, text]) => text));
  return code.map((l) => (plus.has(l) ? `+${l}` : ` ${l}`));
};
export const RELEASE_CODE = diffed(results.code.release, results.diff.release);
export const FIX_CODE = diffed(results.code.fix, results.diff.fix);
export const COUNT_TEST = results.code.countTest as string[];
/** The release's one added line, on its own. */
export const ADDED = results.diff.release[0][1].trim();

// ── Who was slow ────────────────────────────────────────────────────────────

export type Dot = { parcels: number; before: number; release: number; shop: boolean; slow: boolean };
const points = results.points as [number, number, number][];
const cut = [...points].sort((a, b) => b[1] - a[1])[points.length / 20 - 1][1];
/** One request a customer, in ms: under the release, and with one query (the
 *  fix, and the version before the release, send the same one). `slow` is
 *  the slowest one in twenty under the release. */
export const DOTS: readonly Dot[] = points.map(([parcels, release, one]) => ({
  parcels,
  before: one,
  release,
  shop: parcels > results.who.peopleMax,
  slow: release >= cut,
}));
export const WHO = results.who;

// ── The proof ───────────────────────────────────────────────────────────────

/** The sizes the narration tries, with the queries each version sends. */
export const SIZES = [2, 20, 50, 400].map((parcels, i) => ({ parcels, release: results.flat.release[i], fix: results.flat.fix[i] }));
export const TESTS = results.tests;
