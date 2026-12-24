import assert from "node:assert/strict";
import { test } from "node:test";
import { SERIES } from "../../src/series.ts";
import { registry } from "./audio.mjs";
import { batch, expandOnly, planRun, releases, stamp, stitchedFrom, studioFolders } from "./releases.mjs";

const all = [
  { tag: "a", key: "A", pieces: ["A-open", "A-1", "A-2"], chapters: ["Unit 1 - First", "Unit 2 - Second"] },
  { tag: "b", key: "B", pieces: ["B-open", "B-1"], chapters: ["Part 0 - Only"] },
  { tag: "alone", pieces: ["Solo"] },
];
const captions = { A: "cap-a", B: "cap-b", Solo: "cap-solo" };
const prints = Object.fromEntries(all.flatMap((r) => r.pieces).map((id) => [id, { rendered: "2026-12-01", captions: captions[id] }]));
const published = {
  A: { pieces: stitchedFrom(all[0], prints), chapters: ["0:00 Unit 1 - First", "1:02:03 Unit 2 - Second"], captions: "cap-a" },
  B: { pieces: stitchedFrom(all[1], prints), chapters: ["0:00 Part 0 - Only"], captions: "cap-b" },
};
const run = (x) => planRun({ all, stale: new Map(), prints, published, captions, ...x });
const ids = (pieces) => pieces.map((p) => p.id);

test("every video is released once: in its series, in Statistics Unit 5, or on its own", () => {
  const released = releases().flatMap((r) => r.pieces);
  assert.equal(new Set(released).size, released.length);
  // Unit 5's five parts play inside Stats-5-Sampling, so they are not
  // released. A new video missing from src/series.ts would land here.
  const left = registry().map((v) => v.id).filter((id) => !released.includes(id));
  assert.deepEqual(left.filter((id) => !/^Stats-5-\d-/.test(id)), []);
  assert.equal(left.length, 5);
});

test("a series' videos share one Studio folder, which names its release", () => {
  const folders = studioFolders();
  for (const [key, s] of Object.entries(SERIES)) {
    assert.equal(new Set(s.units.flatMap((u) => u.videos).map((id) => folders.get(id))).size, 1, key);
  }
  const tags = releases().map((r) => r.tag);
  assert.equal(new Set(tags).size, tags.length);
  assert.ok(tags.includes("videos-interview-data-analyst"));
});

test("nothing changed: nothing renders and nothing is stitched", () => {
  assert.deepEqual(run({}), { now: [], later: [], stitch: [], waiting: [], caption: [] });
});

test("one changed video renders alone, and only its series is stitched", () => {
  const w = run({ stale: new Map([["A-2", "changed: scene"]]) });
  assert.deepEqual(w.now, [{ id: "A-2", reason: "changed: scene" }]);
  assert.deepEqual(w.stitch, ["A"]);
});

test("a stand-alone video renders without touching a series", () => {
  const w = run({ stale: new Map([["Solo", "changed"]]) });
  assert.deepEqual(ids(w.now), ["Solo"]);
  assert.deepEqual(w.stitch, []);
  // It renders without captions, so they go in after.
  assert.deepEqual(w.caption, ["Solo"]);
});

test("a published video with no captions, or older ones, gets them with nothing rendered", () => {
  const w = run({ captions: { ...captions, A: "new", Solo: "new" } });
  assert.deepEqual(w.now, []);
  assert.deepEqual(w.stitch, ["A"]);
  assert.deepEqual(w.caption, ["Solo"]);
  const { captions: _, ...bare } = prints.Solo;
  assert.deepEqual(run({ prints: { ...prints, Solo: bare } }).caption, ["Solo"]);
});

test("a stand-alone video that is out of date and not rendering now is not captioned", () => {
  const w = run({ stale: new Map([["Solo", "changed"], ["A-1", "changed"]]), only: ["A-1"], captions: { ...captions, Solo: "new" } });
  assert.deepEqual(w.caption, []);
});

test("a series waits while a piece of it is out of date and not in this run", () => {
  const stale = new Map([["A-1", "changed"], ["A-2", "changed"], ["B-1", "changed"]]);
  const limited = run({ stale, limit: 1 });
  assert.deepEqual(ids(limited.now), ["A-1"]);
  assert.deepEqual(ids(limited.later), ["A-2", "B-1"]);
  assert.deepEqual(limited.stitch, []);
  assert.deepEqual(limited.waiting, [{ key: "A", behind: ["A-2"] }, { key: "B", behind: ["B-1"] }]);
  const named = run({ stale, only: ["B-1"] });
  assert.deepEqual(named.stitch, ["B"]);
  assert.deepEqual(named.waiting.map((w) => w.key), ["A"]);
});

test("a stitch that failed last time is done again, with nothing to render", () => {
  assert.deepEqual(run({ published: { B: published.B } }).stitch, ["A"]);
  const newer = { ...prints, "A-1": { rendered: "2026-12-02" } };
  const w = run({ prints: newer });
  assert.deepEqual(w.now, []);
  assert.deepEqual(w.stitch, ["A"]);
});

test("a new order is a new stitch", () => {
  const reordered = [{ ...all[0], pieces: ["A-open", "A-2", "A-1"] }, ...all.slice(1)];
  assert.deepEqual(run({ all: reordered }).stitch, ["A"]);
});

test("a chapter list in other words is stitched again, with nothing to render", () => {
  const old = { ...published.A, chapters: ["0:00 Unit 1 · First", "1:02:03 Unit 2 · Second"] };
  const w = run({ published: { ...published, A: old } });
  assert.deepEqual(w.now, []);
  assert.deepEqual(w.stitch, ["A"]);
});

test("a chapter is its unit's label, a hyphen and its title", () => {
  const chapters = releases().find((r) => r.key === "DataEngineer").chapters;
  assert.deepEqual(chapters.slice(0, 2), ["Part 0 - The interview", "Part 1 - SQL patterns"]);
});

test("force renders what is named though nothing changed", () => {
  const w = run({ force: true, only: ["B-open", "B-1"] });
  assert.deepEqual(w.now, [{ id: "B-open", reason: "forced" }, { id: "B-1", reason: "forced" }]);
  assert.deepEqual(w.stitch, ["B"]);
});

test("a series' name stands for its pieces in `only`", () => {
  assert.deepEqual(expandOnly(["B", "Solo"], all), ["B-open", "B-1", "Solo"]);
});

test("jobs fill to about the footage asked for, in order", () => {
  const seconds = { a: 600, b: 600, c: 600, d: 2000, e: 5 };
  assert.deepEqual(
    batch(Object.keys(seconds), (id) => seconds[id], 1500).map((b) => [b.n, b.ids, b.seconds]),
    [[1, "a,b", 1200], [2, "c", 600], [3, "d", 2000], [4, "e", 5]],
  );
});

test("a release's notes give the time to the second, and its zone", () => {
  assert.equal(stamp("2026-12-23T12:41:07.123Z"), "2026-12-23 12:41:07 UTC");
});
