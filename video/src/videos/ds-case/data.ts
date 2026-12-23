import results from "./results.json" with { type: "json" };

// Every number the video shows, read from results.json: what check.mjs got
// back from simulating the salons and running the notebook, the SQL and the
// models on them in Pyodide. The company and its data are made up, and the
// screen says so. Pure (no Remotion, no DOM).

export const VIDEO = "ds-case";

/**
 * Whether public/images/ds-case/ holds the watercolor from
 * illustrations.json. Every frame is laid out with room for it either way.
 */
export const ILLUSTRATIONS = true;

export const NOTEBOOK = results.notebook;
export const RULE = results.rule;
export const FAST = results.fast;
/** Each column and what shuffling it costs the score, largest first. */
export const LEANS = results.leans as [string, number][];
export const TABLE = results.table;
export const SALON = results.salon;
export const OTHERS = results.others;
export const ASOF = results.asof;
export const USE = results.use;
export const TOSS = results.toss;

/** Calls the new team makes in a month. */
export const CALLS = USE.calls;
/** Leavers in the SQL list, in an average month. */
export const RULE_LEAVERS = Math.round(USE.rule);
export const TREE_LEAVERS = Math.round(USE.tree);
export const RANDOM_LEAVERS = Math.round(USE.random);
/** The names on the SQL list that stay with nobody phoning. */
export const STAY = USE.stay;
/** Leavers in one half of the SQL list's top 400. */
export const HALF_LEAVERS = TOSS.leaversPerHalf;

/** A count with thousands separators. */
export const count = (x: number) => x.toLocaleString("en-US");

/** A share as a whole percent. */
export const pct = (x: number) => `${Math.round(x * 100)}%`;
