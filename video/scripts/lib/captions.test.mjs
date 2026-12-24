import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { registry } from "./audio.mjs";
import { breakLines, captionCues, captionsKey, joinCues, LINE, readable, toSrt, turnOffTextTrack, videoCues } from "./captions.mjs";
import { videoTimeline } from "./video-timeline.mjs";

/** A beat said at `rate` seconds a word, from `start`. */
const beat = (text, start = 0, rate = 0.4) => ({
  words: text.split(" ").map((t, i) => ({ text: t, start: start + i * rate, end: start + (i + 0.9) * rate })),
});
const cuesOf = (...beats) => captionCues({ beats, duration: beats.at(-1).words.at(-1).end + 2 });
const shown = (cues) => cues.flatMap((c) => c.lines).join(" ");

test("a caption breaks at a sentence or a clause, not in the middle of one", () => {
  const cues = cuesOf(beat("In department A, eighty-two percent of women got in, against sixty-two percent of men. In the other two, men were ahead by less than four points."));
  for (const c of cues) assert.match(c.lines.at(-1), /[.,]$/);
});

test("two lines break where the sentence does, and never after a word that leans on the next", () => {
  assert.deepEqual(breakLines("In its six largest departments, forty-five percent of men got in.".split(" ")), ["In its six largest departments,", "forty-five percent of men got in."]);
  assert.deepEqual(breakLines("Short enough for one.".split(" ")), ["Short enough for one."]);
  assert.equal(breakLines(Array(30).fill("word")), null);
});

test("a caption starts on its first word and never runs into the next", () => {
  const cues = cuesOf(beat("Stop."), beat("The next sentence starts right away.", 0.5), beat("And one much later.", 20));
  assert.equal(cues[0].start, 0);
  assert.ok(cues[0].end < cues[1].start);
  assert.equal(cues[1].start, 0.5);
  // With room, it stays up a little after its last word, and then goes.
  assert.ok(cues[1].end > 0.5 + 6 * 0.4 && cues[1].end < 5);
});

test("a joined video's captions start where each piece does", () => {
  const one = [{ start: 1, end: 9, lines: ["One."] }];
  const joined = joinCues([{ cues: [], duration: 5 }, { cues: one, duration: 8 }, { cues: one, duration: 8 }]);
  assert.deepEqual(joined.map((c) => [c.start, c.end]), [[6, 13], [14, 21]]);
});

test("an .srt numbers its captions and times them to the millisecond", () => {
  assert.equal(toSrt([{ start: 0.6, end: 2.0004, lines: ["One.", "Two."] }, { start: 3725.25, end: 3727, lines: ["Three."] }]), "1\n00:00:00,600 --> 00:00:02,000\nOne.\nTwo.\n\n2\n01:02:05,250 --> 01:02:07,000\nThree.\n");
});

test("other words, or other times, are other captions", () => {
  const a = [{ start: 0, end: 1, lines: ["One."] }];
  assert.equal(captionsKey([a]), captionsKey([structuredClone(a)]));
  assert.notEqual(captionsKey([a]), captionsKey([[{ ...a[0], start: 0.1 }]]));
  assert.notEqual(captionsKey([a]), captionsKey([[], a]));
});

test("the text track is marked off, and the picture's and sound's stay on", () => {
  const box = (type, ...body) => {
    const b = Buffer.concat([Buffer.alloc(4), Buffer.from(type, "latin1"), ...body]);
    b.writeUInt32BE(b.length, 0);
    return b;
  };
  const track = (kind, flags) =>
    box("trak", box("tkhd", Buffer.from([0, 0, 0, flags]), Buffer.alloc(80)), box("mdia", box("mdhd", Buffer.alloc(24)), box("hdlr", Buffer.alloc(8), Buffer.from(kind, "latin1"), Buffer.alloc(12))));
  const movie = (textFlags) => Buffer.concat([box("ftyp", Buffer.alloc(8)), box("moov", box("mvhd", Buffer.alloc(100)), track("vide", 3), track("soun", 3), track("sbtl", textFlags)), box("mdat", Buffer.alloc(64, 7))]);
  const dir = mkdtempSync(path.join(os.tmpdir(), "captions-test-"));
  try {
    const file = path.join(dir, "a.mp4");
    writeFileSync(file, movie(3));
    turnOffTextTrack(file);
    assert.deepEqual(readFileSync(file), movie(2));
    writeFileSync(file, Buffer.concat([box("moov", track("vide", 3))]));
    assert.throws(() => turnOffTextTrack(file), /no text track/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("an opener has no captions", async () => assert.deepEqual(await videoCues(undefined), []));

test("every video's captions say its script, in order, two lines at a time", async () => {
  for (const { id, folder } of registry()) {
    const { timeline } = await videoTimeline(folder);
    const cues = captionCues(timeline);
    assert.equal(shown(cues).toLowerCase(), timeline.beats.flatMap((b) => b.words.map((w) => w.text)).join(" ").toLowerCase(), id);
    cues.forEach((c, i) => {
      assert.ok(c.lines.length <= 2 && c.lines.every((l) => l.length <= LINE), `${id}: ${c.lines.join(" / ")}`);
      assert.ok(c.end > c.start && (!cues[i + 1] || c.end <= cues[i + 1].start), `${id} at ${c.start}`);
    });
  }
});

test("capitals that are there for the voice are read in small letters, and SQL keeps its own", () => {
  const read = (text) => readable(beat(text).words).map((w) => w.text).join(" ");
  assert.equal(read("So x and y REALLY trade. NOT now."), "So x and y really trade. Not now.");
  assert.equal(read("A p-value is NOT that. Write NOT IN, or NOT EXISTS."), "A p-value is not that. Write NOT IN, or NOT EXISTS.");
  assert.equal(read("It IS the relationship. Write IS NULL, or IS NOT NULL."), "It is the relationship. Write IS NULL, or IS NOT NULL.");
  assert.equal(read("One unknown in an AND chain, about the world AND your sample."), "One unknown in an AND chain, about the world and your sample.");
});

// Capitals that are also everyday words, and are meant: SQL, and names said as
// words. Anything else in capitals that the narration also says in small
// letters is there for stress, and belongs in STRESSED.
const MEANT = new Set(
  "ALL AND BY CASE EXCEPT EXISTS GROUP HAVING ID IN IS JOIN LEFT LIKE LIMIT NOT NULL ON ORDER OVER PARTITION SELECT SUM UNION WHERE WITH DISTINCT DELETE GET PATCH POST PUT ACID CAP OK REST SOLID US WHO".split(" "),
);

test("no caption has a word in capitals only because the voice leans on it", async () => {
  const words = [];
  for (const { id, folder } of registry()) {
    const { timeline } = await videoTimeline(folder);
    for (const b of timeline.beats) for (const w of readable(b.words)) words.push([id, w.text.replace(/^[^\w]+|[^\w]+$/g, "")]);
  }
  const small = new Set(words.map(([, w]) => w).filter((w) => w === w.toLowerCase()));
  const shouted = words.filter(([, w]) => /^[A-Z’']{2,}$/.test(w) && small.has(w.toLowerCase()) && !MEANT.has(w));
  assert.deepEqual(shouted, []);
});
