/**
 * Types for the generated map of when each lesson last changed
 * (`lib/generated/lesson-dates.js`, from `scripts/build-lesson-dates.mjs`).
 * Committed, unlike the `.js`, so typecheck works on a fresh checkout.
 *
 * Keyed by path under `content/` ("courses/python-basics/loops.mdx"), valued
 * by day ("2026-08-13"). A lesson nothing could date has no entry.
 */
declare const lessonDates: Record<string, string | undefined>;

export default lessonDates;
