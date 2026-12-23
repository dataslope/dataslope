// What the mle-case video draws, read from results.json, which check.mjs
// measured in Pyodide with NumPy and scikit-learn's bundled digits (script.ts
// says what is real and what is made here). Pure: no React, no Remotion, so
// the scenes and any test can import it.
import results from "./results.json" with { type: "json" };

export const VIDEO = "mle-case";

/** The anteater is prompted in illustrations.json and generated into
 *  public/images/mle-case. */
export const ILLUSTRATIONS = true;

/** An 8x8 scan, row by row, as it sits in the file: 16 is paper, 0 is ink,
 *  null is a missing pixel. */
export type Scan = readonly (number | null)[];
export type Pair = { scan: Scan; label: number; true: number };

/** The file, before and after the cleaning line. */
export const FILE = results.file;

/** The script as written: loss at the start and after each of ten passes. */
export const STUCK = results.stuck;

/** The assistant's nine runs, by rate and by hidden units, 30 passes each. */
export const SWEEP = results.sweep as { lr: number; hidden: number; first: number; last: number; moved: number }[];

/** The one-batch test: stuck, then mended (`loss` every `every` steps), and
 *  the 32 pictures with the labels they came with. */
export const BATCH = results.batch as unknown as {
  size: number;
  steps: number;
  stuck: [number, number];
  loss: number[];
  every: number;
  end: number;
  labelsRight: number;
  right: number;
  pictures: Pair[];
};

/** The full run with the loop mended. */
export const FULL = results.full;

/** The assistant's advice on top of the mended loop. `marks` is one digit per
 *  held-out picture, 1 where its answer matched the file's label. */
export const BIG = results.big;

/** Pictures beside labels: the top of the file, the middle, and the rows
 *  around the first incomplete scan, before the cleaning line. */
export const PAIRS = results.pairs as unknown as {
  top: Pair[];
  midFrom: number;
  mid: Pair[];
  gapFrom: number;
  gap: { scan: Scan; label: number }[];
};

/** Both faults mended: the network the script started with, ten passes. */
export const FIXED = results.fixed;

/** The live service on the same held-out scans, and one scan through both
 *  paths (`trainRow` and `serveRow` are what reaches the network). */
export const SERVE = results.serve as unknown as {
  test: number;
  right: number;
  fixedRight: number;
  guess: number;
  one: { scan: Scan; label: number; bad: number; good: number; trainRow: number[]; serveRow: number[] };
};

/** Each fault put back alone. */
export const BACK = results.back;

/** One clear picture of each digit, 0 to 9, from the strips above (the
 *  middle strip's first nine reads better than the top's). */
export const TEN: Scan[] = Array.from({ length: 10 }, (_, d) => {
  const found = [PAIRS.mid[0], ...PAIRS.top, ...PAIRS.mid].find((p) => p.true === d);
  if (!found) throw new Error(`no picture of a ${d} among the strips`);
  return found.scan;
});

/** "2.30": a loss as the screen writes it. */
export const two = (v: number) => v.toFixed(2);
/** "1,419" */
export const int = (v: number) => Math.round(v).toLocaleString("en-US");
