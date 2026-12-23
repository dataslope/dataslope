/**
 * Measures what makes a frame look right or wrong, over every composition: a
 * frame every second, no pixels written (src/editorial/designAudit.ts).
 *
 * - Arrows: how far the tip stops from what it points at, how far the start
 *   stands from what it leaves, and any words the line runs through. A tip
 *   should stop a little short of its target, about as far as the start
 *   stands off: touching reads as a collision, and a wide gap as an arrow to
 *   nowhere.
 * - Type: the smallest sizes on each page. A video is watched on a phone too,
 *   where a 1920-wide page is about 400 points across.
 *   Code and tables are the first thing a phone loses, so theirs starts
 *   higher: 24 to 26px where the page has room, and nothing under 22.
 * - Contrast: any text under 3:1 against what is behind it, and any colored
 *   text on a tint. A band already carries the color, so text on it is black
 *   (but for a wrong table cell, whose red text is the owner's pick).
 * - Room: words crowded by a line: a number under its tick, a label standing
 *   on an axis, a label beside a line that runs past it.
 *
 * A list to look at, not a gate: an arrow can point at a line, a gap in a row
 * or an edge the audit does not know, so look at the frame before changing
 * the scene. Only what holds for two samples or more is listed.
 *
 *   npm run check:design                        # every composition
 *   npm run check:design -- TfIdf,BaseRate      # just these
 *   npm run check:design -- --json out.json     # also write every measurement
 */
import { getCompositions, renderFrames } from "@remotion/renderer";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { bundleVideo } from "./lib/bundle.mjs";

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? null : args.splice(i, 2)[1];
};
const jsonOut = flag("--json");
const every = Number(flag("--every") ?? 1);
const only = args[0]?.split(",");
/** Gaps a tip or a start may keep, in pixels on the 1080p page. */
const NEAR = 3;
/** A table cell's padding puts the value itself up to 60px past the tip. */
const FAR = 60;
/** The dot an arrow may start from. */
const DOT = 9;
const SMALL = 22;
const SMALL_CODE = 22;
const LOW = 3;
/** The least room between words and a line, in pixels. Draw them with more:
 *  9 under a tick, 14 above an axis, 16 beside a line. */
const ROOM = { tick: 6, axis: 8, side: 8 };
/** A line shorter than this beside words is a mark of its own: a cap, a dash. */
const RUNS_PAST = 60;

const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE ?? null;
const serveUrl = process.env.SERVE_URL ?? (await bundleVideo(path.resolve("src/index.ts")));
const compositions = (await getCompositions(serveUrl, { browserExecutable, inputProps: {} })).filter(
  (c) => c.durationInFrames > 1 && (!only || only.includes(c.id)),
);

const all = {};
let listed = 0;
for (const composition of compositions) {
  const arrows = {}; // "from to tip" -> { n, frame, start, tip, over }
  const type = {}; // "size family contrast name" -> { n, frame }
  const close = {}; // "kind gap words" -> { n, frame, long, at }
  await renderFrames({
    serveUrl,
    composition,
    inputProps: { audit: "design" },
    outputDir: null,
    imageFormat: "none",
    scale: 1,
    everyNthFrame: Math.round(composition.fps * every),
    concurrency: Number(process.env.CONCURRENCY ?? 2),
    browserExecutable,
    // The measurements arrive as browser logs; they are not echoed.
    logLevel: "error",
    onStart: () => {},
    onFrameUpdate: () => {},
    onBrowserLog: ({ text }) => {
      const at = text.match(/ at frame (\d+)$/);
      if (!at) return;
      const frame = Number(at[1]);
      const line = text.slice(0, at.index);
      const c = line.match(/^\[close\] (\S+) (\d+)\/(\d+) (\S+) (".*)$/s);
      if (c) {
        const key = `${c[1]} ${c[2]} ${c[5]}`;
        const was = close[key];
        close[key] = { n: (was?.n ?? 0) + 1, frame: Math.min(was?.frame ?? frame, frame), last: Math.max(was?.last ?? frame, frame), long: Number(c[3]), at: c[4] };
        return;
      }
      const a = line.match(/^\[arrow\] (\S+ to \S+) \| start (.*?) \| tip (.*?) \| over (.*)$/s);
      const into = a ? arrows : line.startsWith("[type] ") ? type : null;
      if (!into) return;
      const key = a ? a[1] : line.slice(7);
      const was = into[key];
      into[key] = { ...(a ? { start: a[2], tip: a[3], over: a[4] } : {}), n: (was?.n ?? 0) + 1, frame: Math.min(was?.frame ?? frame, frame), last: Math.max(was?.last ?? frame, frame) };
    },
  });
  // A slow camera push moves every arrow a pixel or two between samples: the
  // same arrow again, not another one.
  const points = (key) => key.match(/-?\d+/g).map(Number);
  for (const [key, a] of Object.entries(arrows)) {
    const at = points(key);
    const same = Object.keys(arrows).find((k) => k !== key && arrows[k].frame < a.frame && points(k).every((v, i) => Math.abs(v - at[i]) <= 14));
    if (!same) continue;
    const n = arrows[same].n + a.n;
    arrows[same] = { ...a, n, frame: arrows[same].frame };
    delete arrows[key];
  }
  all[composition.id] = { fps: composition.fps, frames: composition.durationInFrames, arrows, type, close };

  const found = [];
  for (const [ends, a] of Object.entries(arrows)) {
    if (a.n < 2) continue;
    const gap = (s) => (s === "none" ? null : Number(s.split(" ")[0]));
    const why = [];
    for (const [end, s] of [["tip", a.tip], ["start", a.start]]) {
      const g = gap(s);
      if (g === null) why.push(`${end} meets nothing`);
      // A cut-out's box is mostly empty: how far in the drawing starts is for the eye.
      else if (g < 0 && s.endsWith("<img>")) continue;
      else if (end === "start" && g < 0 && g >= -DOT && s.endsWith("<circle>")) continue;
      else if (g < 0) why.push(`${end} is ${-g}px inside ${s.slice(s.indexOf(" ") + 1)}`);
      else if (g < NEAR && s.includes('"')) why.push(`${end} touches ${s.slice(s.indexOf(" ") + 1)}`);
      else if (g > FAR) why.push(`${end} stops ${g}px from ${s.slice(s.indexOf(" ") + 1)}`);
    }
    if (a.over !== "-") why.push(`line runs through ${a.over}`);
    if (why.length) found.push(`arrow ${ends} @${a.last}: ${why.join("; ")}`);
  }
  // One line per size and one per contrast, with a few of the words set in it.
  const groups = new Map();
  for (const [key, t] of Object.entries(type)) {
    const [size, family, contrast] = key.split(" ");
    if (t.n < 2) continue; // a color on its way to another
    const words = `${key.slice(key.indexOf('"'))} @${t.last}`;
    const add = (label) => groups.set(label, [...(groups.get(label) ?? []), words]);
    if (Number(size) < (family === "mono" ? SMALL_CODE : SMALL)) add(`type ${size}px ${family}`);
    if (/^\S+ \S+ \S+ tint "/.test(key)) add("colored text on a tint");
    else if (Number(contrast) < LOW) add(`contrast ${contrast}`);
  }
  for (const [key, c] of Object.entries(close)) {
    const [kind, gap] = key.split(" ");
    if (c.n < 2 || !(Number(gap) < ROOM[kind]) || (kind === "side" && c.long < RUNS_PAST)) continue;
    const label = `${gap}px from ${kind === "tick" ? "its tick" : kind === "axis" ? "the axis under it" : "the line beside it"}`;
    groups.set(label, [...(groups.get(label) ?? []), `${key.slice(key.indexOf('"'))} @${c.last}`]);
  }
  for (const [label, words] of [...groups].sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })))
    found.push(`${label}, ${words.length} ${words.length === 1 ? "run" : "runs"}: ${words.slice(0, 3).join(", ")}${words.length > 3 ? ", …" : ""}`);
  listed += found.length;
  console.log(`${composition.id}: ${Object.keys(arrows).length} arrows, ${found.length} to look at`);
  for (const f of found) console.log(`  · ${f}`);
}
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(all));
console.log(`\n${listed} to look at in ${compositions.length} compositions.`);
