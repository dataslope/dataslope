/**
 * Captions: the narration as text, timed to the voice. Each published video
 * has them twice, as an .srt file beside it (what YouTube takes) and as a text
 * track inside the MP4 (what QuickTime and VLC offer as subtitles).
 *
 * They come from the timeline the video itself plays (videoTimeline: the
 * script's words at ElevenLabs' times), so they say exactly what the voice
 * says, when it says it, with nothing transcribed.
 *
 * Plain Node, no packages: the release plan runs before `npm ci`.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, fstatSync, mkdtempSync, openSync, readSync, renameSync, rmSync, writeFileSync, writeSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { videoTimeline } from "./video-timeline.mjs";

/** Two lines of 42 characters: the usual limit for subtitles, and as much as
 *  a viewer reads at a glance. */
export const LINE = 42;
/** The longest one caption stays up, in seconds. */
const LONGEST = 7;
/** A caption stays this long after its last word, if the next one allows. */
const LINGER = 0.6;
/** And is up for at least this long, if the next one allows. */
const SHORTEST = 1;
/** The blank moment between two captions (two frames of 30), so that one
 *  replacing another reads as a change. */
const GAP = 0.067;

/** Words that lean on the next one: a line ending in one reads as cut off. */
const LEANS = new Set("a an the of to in on at by for from with and or but if as is are was were be it its it's that this than then so not no your their our my his her we you they i he she".split(" "));

/** Words a script sets in capitals so that the voice leans on them. Read, they
 *  shout, so captions set them in small letters. */
const STRESSED = new Set("ITSELF REALLY LOW HIGH KIND SAME FIRST MORE EXACTLY ALWAYS WHICH WRONG AREN'T ONE AVERAGES HUNDREDS HUNDRED CAUSED MEANS MEAN TYPE NO BOTH RIGHT EASY ROUTE INTO NOT IS AND".split(" "));
/** Some of those are SQL too, and keep their capitals beside these words. */
const SQL_BESIDE = {
  NOT: (before, after) => ["IN", "EXISTS", "NULL", "LIKE", "BETWEEN"].includes(after) || before === "IS",
  IS: (before, after) => ["NULL", "NOT"].includes(after),
  AND: (before) => ["an", "the"].includes(before),
  INTO: (before) => before === "INSERT",
};
const bare = (word) => word?.replace(/^[^\w]+|[^\w]+$/g, "").replaceAll("’", "'");

/** A beat's words as they are read: the script's, without capitals for stress. */
export function readable(words) {
  return words.map((w, i) => {
    const said = bare(w.text);
    if (!STRESSED.has(said) || SQL_BESIDE[said]?.(bare(words[i - 1]?.text), bare(words[i + 1]?.text))) return w;
    const small = w.text.toLowerCase();
    const opens = i === 0 || ENDS_SENTENCE.test(words[i - 1].text);
    return { ...w, text: opens ? small.replace(/[a-z]/, (c) => c.toUpperCase()) : small };
  });
}

const ENDS_SENTENCE = /[.!?]["')\]]*$/;
const ENDS_CLAUSE = /[,;:]["')\]]*$/;

/** How bad it is to break after this word: 0 at a sentence's end. */
const breakCost = (word) => {
  if (ENDS_SENTENCE.test(word)) return 0;
  if (ENDS_CLAUSE.test(word)) return 0.7;
  return LEANS.has(word.toLowerCase()) ? 3.5 : 2;
};

/** A caption's words as one line, or as the best two; null if they need more. */
export function breakLines(words) {
  const whole = words.join(" ");
  if (whole.length <= LINE) return [whole];
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const two = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (two.some((l) => l.length > LINE)) continue;
    const cost = breakCost(words[i - 1]) + Math.abs(two[0].length - two[1].length) / 14;
    if (!best || cost < best.cost) best = { cost, two };
  }
  return best && best.two;
}

/** Splits one beat's words into captions, choosing the breaks together, so an
 *  early one is not made at the expense of a one-word caption at the end. */
function splitBeat(words) {
  // best[i]: the cheapest way to caption words i onwards.
  const best = Array(words.length + 1).fill(null);
  best[words.length] = { cost: 0 };
  for (let i = words.length - 1; i >= 0; i--) {
    for (let j = i + 1; j <= words.length; j++) {
      const part = words.slice(i, j);
      const lines = breakLines(part.map((w) => w.text));
      if (!lines && j > i + 1) break;
      const seconds = part.at(-1).end - part[0].start;
      const chars = part.reduce((n, w) => n + w.text.length + 1, -1);
      const cost =
        1 +
        (j < words.length ? breakCost(part.at(-1).text) : 0) +
        (chars < 20 ? (20 - chars) / 10 : 0) +
        Math.max(0, seconds - LONGEST) * 4 +
        // A sentence ending inside a caption is fine when both are short.
        0.5 * part.slice(0, -1).filter((w) => ENDS_SENTENCE.test(w.text)).length +
        best[j].cost;
      if (!best[i] || cost < best[i].cost) best[i] = { cost, to: j, lines: lines ?? [part[0].text] };
    }
  }
  const out = [];
  for (let i = 0; i < words.length; i = best[i].to) out.push({ start: words[i].start, end: words[best[i].to - 1].end, lines: best[i].lines });
  return out;
}

/** A video's captions, [{ start, end, lines }] in seconds from its start. */
export function captionCues(timeline) {
  const cues = timeline.beats.filter((b) => b.words.length).flatMap((b) => splitBeat(readable(b.words)));
  return cues.map((c, i) => ({
    ...c,
    end: Math.min(Math.max(c.end + LINGER, c.start + SHORTEST), cues[i + 1] ? cues[i + 1].start - GAP : timeline.duration),
  }));
}

/** The captions of the video in `folder`: none for an opener (no folder), or
 *  for a video with no recording yet, whose words nobody says. */
export async function videoCues(folder) {
  const video = folder ? await videoTimeline(folder) : null;
  return video?.voiced ? captionCues(video.timeline) : [];
}

/** The captions of videos played one after another: `parts` are
 *  { cues, duration }, a part with nothing said having no cues. */
export function joinCues(parts) {
  let t = 0;
  const out = [];
  for (const { cues, duration } of parts) {
    for (const c of cues) out.push({ ...c, start: c.start + t, end: Math.min(c.end, duration) + t });
    t += duration;
  }
  return out;
}

const time = (seconds) => {
  const ms = Math.round(seconds * 1000);
  const two = (n) => String(n).padStart(2, "0");
  return `${two(Math.floor(ms / 3600000))}:${two(Math.floor(ms / 60000) % 60)}:${two(Math.floor(ms / 1000) % 60)},${String(ms % 1000).padStart(3, "0")}`;
};

export const toSrt = (cues) => cues.map((c, i) => `${i + 1}\n${time(c.start)} --> ${time(c.end)}\n${c.lines.join("\n")}\n`).join("\n");

/** What a published file's fingerprint says of its captions, from the cues of
 *  each video in it: the same as long as this commit would caption it alike. */
export const captionsKey = (parts) => createHash("sha256").update(JSON.stringify(parts)).digest("hex").slice(0, 16);

/** Whether this machine has an ffmpeg that writes MP4 text tracks. Remotion's
 *  own, which everything else here uses, is built without any subtitles. */
export function canEmbed() {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8" });
  return r.status === 0 && /\bmov_text\b/.test(r.stdout);
}

/** The boxes an MP4 is made of, from `at` up to `end`: `read(at, n)` gives bytes. */
function* boxes(read, at, end) {
  while (at + 8 <= end) {
    const head = read(at, 16);
    let size = head.readUInt32BE(0);
    let header = 8;
    if (size === 1) [size, header] = [Number(head.readBigUInt64BE(8)), 16];
    if (size === 0) size = end - at;
    if (size < header) return;
    yield { type: head.toString("latin1", 4, 8), at, body: at + header, end: at + size };
    at += size;
  }
}

/** Marks an MP4's text track as off. ffmpeg marks its first one as on, whatever
 *  `-disposition` says, and a player that follows the mark shows the captions
 *  over the picture of a viewer who never asked for them. */
export function turnOffTextTrack(file) {
  const fd = openSync(file, "r+");
  try {
    // 16 bytes even at the very end of the file, where fewer are left.
    const read = (at, n) => {
      const b = Buffer.alloc(n);
      readSync(fd, b, 0, n, at);
      return b;
    };
    const find = (parent, type) => [...boxes(read, parent.body, parent.end)].filter((b) => b.type === type);
    const [moov] = find({ body: 0, end: fstatSync(fd).size }, "moov");
    const text = find(moov, "trak").filter((trak) => {
      const [hdlr] = find(find(trak, "mdia")[0], "hdlr");
      return ["sbtl", "text"].includes(read(hdlr.body + 8, 4).toString("latin1"));
    });
    if (!text.length) throw new Error(`${file}: no text track`);
    for (const trak of text) {
      // tkhd: a version byte, then three bytes of flags; the lowest bit is "enabled".
      const at = find(trak, "tkhd")[0].body + 3;
      writeSync(fd, Buffer.from([read(at, 1)[0] & ~1]), 0, 1, at);
    }
  } finally {
    closeSync(fd);
  }
}

/**
 * Puts `srt` inside `file` as an English text track, replacing one that is
 * there. Picture and sound are copied, not encoded again. The track is off
 * until the viewer turns it on.
 */
export function embedCaptions(file, srt) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "captions-"));
  const srtFile = path.join(dir, "captions.srt");
  const out = `${file}.captioned.mp4`;
  try {
    writeFileSync(srtFile, srt);
    const r = spawnSync(
      "ffmpeg",
      [
        ...["-y", "-v", "error", "-i", file, "-i", srtFile],
        // A silent video has no sound to map.
        ...["-map", "0:v", "-map", "0:a?", "-map", "1:0", "-c", "copy", "-c:s", "mov_text"],
        ...["-metadata:s:s:0", "language=eng", "-metadata:s:s:0", "handler_name=English"],
        ...["-movflags", "+faststart", out],
      ],
      { encoding: "utf8" },
    );
    if (r.status !== 0) throw new Error(`ffmpeg could not add captions to ${file}:\n${r.stderr ?? r.error}`);
    turnOffTextTrack(out);
    renameSync(out, file);
  } finally {
    rmSync(out, { force: true });
    rmSync(dir, { recursive: true, force: true });
  }
}
