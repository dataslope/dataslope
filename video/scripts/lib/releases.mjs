/**
 * What scripts/video-releases.mjs publishes and how it decides what to do,
 * apart from the `gh` calls, so the decisions can be tested
 * (releases.test.mjs).
 *
 * A series (a course or an interview track in src/series.ts) is published as
 * one video. Its pieces, the openers and the videos it is stitched from, are
 * kept in PARTS_TAG, a draft release only the repository's maintainers can
 * see, so a change to one scene re-renders one piece rather than the series.
 * The stand-alone videos belong to no series and are published one by one.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SERIES, chapterTitle, seriesPieces } from "../../src/series.ts";
import { registry } from "./audio.mjs";

const VIDEO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The draft release that holds every series' pieces. */
export const PARTS_TAG = "video-parts";
/** The Studio folder of the videos that belong to no series. */
const STAND_ALONE = "Landscape";

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Every video's Studio folder, from the <Folder> elements around it in Root.tsx. */
export function studioFolders(root = VIDEO_ROOT) {
  const src = readFileSync(path.join(root, "src", "Root.tsx"), "utf8");
  const folderOf = new Map();
  const stack = [];
  for (const m of src.matchAll(/<Folder name="([^"]+)">|<\/Folder>|<Composition\s+id="([^"]+)"/g)) {
    if (m[1]) stack.push(m[1]);
    else if (m[0] === "</Folder>") stack.pop();
    else folderOf.set(m[2], stack[0] ?? "Videos");
  }
  return folderOf;
}

/**
 * The public releases. A series' release is { tag, title, key, pieces,
 * chapters }: one video, <key>.mp4, stitched from `pieces`, and its chapter
 * list's lines without their times. The stand-alone videos' is
 * { tag, title, pieces }: each piece a video of its own.
 */
export function releases() {
  const folders = studioFolders();
  const ofSeries = Object.entries(SERIES).map(([key, s]) => {
    const pieces = seriesPieces(key, s.units).map((p) => p.id);
    const folder = folders.get(s.units[0].videos[0]);
    return { tag: `videos-${slug(folder)}`, title: `${s.name} (1080p)`, key, pieces, chapters: s.units.map((u) => chapterTitle(s, u)) };
  });
  const alone = registry().filter((v) => folders.get(v.id) === STAND_ALONE);
  return [...ofSeries, { tag: `videos-${slug(STAND_ALONE)}`, title: "Stand-alone videos (1080p)", pieces: alone.map((v) => v.id) }];
}

/** `--only`'s names as piece ids: a series' key stands for all its pieces. */
export const expandOnly = (names, all = releases()) => names.flatMap((n) => all.find((r) => r.key === n)?.pieces ?? [n]);

/** Which render of each piece a series was stitched from: what tells a
 *  published series from one with a newer piece, or a new order. */
export const stitchedFrom = (release, prints) => release.pieces.map((id) => ({ id, rendered: prints[id]?.rendered ?? null }));

/** An ISO time as a release's notes write it, to the second. GitHub shows
 *  notes as written, in no reader's own time zone, so it says which it is. */
export const stamp = (iso) => `${new Date(iso).toISOString().slice(0, 19).replace("T", " ")} UTC`;

/** Whether a published series lists its chapters as this commit writes them,
 *  times aside: "0:00 Part 0 - The interview". */
const sameChapters = (release, published) =>
  JSON.stringify(published?.chapters?.map((line) => line.replace(/^[\d:]+ /, ""))) === JSON.stringify(release.chapters);

/**
 * One run's work.
 *
 * - `stale`: Map of piece id → why its render is out of date.
 * - `prints`: every piece's fingerprint file by id; `published`: every
 *   published series' by key.
 * - `captions`: the captions this commit gives each published file
 *   (captionsKey), by series key or stand-alone id.
 * - `only` (ids, or null for all), `force` and `limit` narrow or widen what
 *   renders.
 *
 * A series is stitched when a piece of it renders in this run, or when what is
 * published was stitched from other renders (a stitch that failed, a new
 * order), lists its chapters in other words, or has other captions. It never
 * mixes old and new: while one of its pieces is out of date and not rendering
 * now, it waits, and its published video stays.
 *
 * `caption` is the stand-alone videos to put captions in: the ones rendering
 * now, which come without, and any whose captions are missing or have changed.
 */
export function planRun({ all, stale, prints, published, captions, only = null, force = false, limit = Infinity }) {
  const wanted = new Set(only ?? all.flatMap((r) => r.pieces));
  const todo = all
    .flatMap((r) => r.pieces)
    .filter((id) => wanted.has(id) && (force || stale.has(id)))
    .map((id) => ({ id, reason: stale.get(id) ?? "forced" }));
  const now = todo.slice(0, limit);
  const later = todo.slice(limit);
  const rendering = new Set(now.map((p) => p.id));

  const stitch = [];
  const waiting = [];
  for (const r of all.filter((x) => x.key)) {
    const behind = r.pieces.filter((id) => stale.has(id) && !rendering.has(id));
    const changed =
      r.pieces.some((id) => stale.has(id) || rendering.has(id)) ||
      JSON.stringify(published[r.key]?.pieces) !== JSON.stringify(stitchedFrom(r, prints)) ||
      !sameChapters(r, published[r.key]) ||
      published[r.key]?.captions !== captions[r.key];
    if (!changed) continue;
    if (behind.length) waiting.push({ key: r.key, behind });
    else stitch.push(r.key);
  }
  const caption = all
    .filter((r) => !r.key)
    .flatMap((r) => r.pieces)
    .filter((id) => rendering.has(id) || (!stale.has(id) && prints[id]?.captions !== captions[id]));
  return { now, later, stitch, waiting, caption };
}

/** Jobs filled to about `footage` seconds of video each, in order; a video
 *  longer than that gets a job of its own. */
export function batch(pieces, secondsOf, footage) {
  const batches = [];
  let b = null;
  for (const id of pieces) {
    const seconds = secondsOf(id);
    if (!b || b.seconds + seconds > footage) batches.push((b = { n: batches.length + 1, ids: [], seconds: 0 }));
    b.ids.push(id);
    b.seconds += seconds;
  }
  return batches.map((x) => ({ ...x, ids: x.ids.join(","), seconds: Math.round(x.seconds) }));
}
