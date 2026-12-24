/**
 * The 1080p videos as GitHub releases, one video per series: each course and
 * each interview track in src/series.ts is a release holding <Series>.mp4,
 * the whole series stitched with its openers, <Series>.srt, its captions, and
 * <Series>.chapters.txt, the chapter list for a YouTube description. The
 * stand-alone videos belong to no series, so their release (videos-landscape)
 * holds a video and its captions for each. Every video also has its captions
 * inside it, as a text track a player can turn on (lib/captions.mjs). Run by
 * .github/workflows/video-releases.yml; every command shells out to `gh`,
 * which reads GH_TOKEN.
 *
 * Only what changed is rendered. A series is stitched from pieces, its
 * openers and videos, and each piece is kept, with the fingerprint it was
 * rendered from, in a draft release (`video-parts`), which only people who
 * can push to the repository see. render-all.mjs fingerprints every input of
 * a piece (its sources and the shared kit it imports, its narration and
 * images, its Root.tsx entry, the dependency versions and the render
 * settings), and `plan` asks it which pieces no longer match theirs. An edit
 * to one scene renders that video and stitches its series again, which copies
 * the picture and takes minutes; an edit to the shared kit renders everything
 * that imports it.
 *
 * One fingerprint file per piece, not one manifest, so the render jobs share
 * nothing: each uploads its own pieces and their own fingerprints, in that
 * order. A piece whose render or upload fails keeps its old fingerprint, and
 * the next run renders it again; until then its series keeps the video it has.
 *
 *   node scripts/video-releases.mjs plan [--only names] [--force] [--limit N] [--footage S]
 *       Read every fingerprint, plan the renders and the stitches, create any
 *       release that does not exist yet, and write `count`, `batches` (a JSON
 *       matrix), `series` (a JSON list) and `releases` to $GITHUB_OUTPUT, with
 *       a summary. `only` takes video ids and series names (Statistics). At
 *       most `limit` pieces a run (all of them unless given); each job gets
 *       about `footage` seconds of video (1500). A 4-core runner renders 1080p
 *       at about 1.2 times real time with four frames at once (measured: 20 s
 *       of video in 23.8 s, against 32.0 s with Remotion's default of two), so
 *       a job is about half an hour.
 *   node scripts/video-releases.mjs upload <ids>
 *       Upload each rendered piece in out/ to the release that keeps it as
 *       <id>.mp4, replacing the old one, then its fingerprint (from
 *       out/.render-manifest.json, which render-all wrote).
 *   node scripts/video-releases.mjs stitch <Series>
 *       Download a series' pieces, stitch them (render-series.mjs), and
 *       publish the video, its captions, its chapters and the fingerprint of
 *       what it was stitched from. Fails, leaving the published video alone, if
 *       a piece is missing or does not match this checkout. Needs a full ffmpeg
 *       on the PATH, for the text track.
 *   node scripts/video-releases.mjs stitch videos-landscape
 *       Put captions in the stand-alone videos that have none, or whose
 *       captions changed: download each, add the track, and publish it again
 *       with its .srt. Nothing is rendered.
 *   node scripts/video-releases.mjs notes <tags>
 *       Rewrite each release's notes, and delete the files it should no longer
 *       hold: a removed video, or, once a series' video is up, the separate
 *       chapters its release held before 2026-12-22. The workflow names every
 *       release on every run, so a change in how notes are written reaches
 *       them all.
 *   node scripts/video-releases.mjs releases
 *       List the releases and what each holds.
 */
import { execFileSync } from "node:child_process";
import { existsSync, linkSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { OPENERS_OUT } from "../src/series.ts";
import { registry } from "./lib/audio.mjs";
import { canEmbed, captionsKey, embedCaptions, toSrt, videoCues } from "./lib/captions.mjs";
import { ARRIVING, gh, ghIfExists, land } from "./lib/github.mjs";
import { batch, expandOnly, PARTS_TAG, planRun, releases, stamp, stitchedFrom } from "./lib/releases.mjs";
import { videoTimeline } from "./lib/video-timeline.mjs";

const VIDEO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(VIDEO_ROOT, "out");
const FINGERPRINT = ".fingerprint.json";
const CHAPTERS = ".chapters.txt";
const CAPTIONS = ".srt";
/** An opener's length (REVEAL_FRAMES.opener at 30 fps). */
const OPENER_SECONDS = 5;

const [command, ...rest] = process.argv.slice(2);
const opt = (name) => {
  const i = rest.indexOf(name);
  return i >= 0 ? rest[i + 1] : undefined;
};
const positional = rest.filter((a, i) => !a.startsWith("--") && !rest[i - 1]?.startsWith("--"));

const output = (name, value) => {
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`, { flag: "a" });
  else console.log(`${name}=${value}`);
};
const summary = (markdown) => {
  if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + "\n", { flag: "a" });
  else console.log(markdown);
};
/** Runs `fn` with a scratch directory, removed afterwards: in `under`, for
 *  files that are hard-linked into out/, which must be on the same disk. */
const withTmp = async (fn, under = os.tmpdir()) => {
  const dir = mkdtempSync(path.join(under, "video-releases-"));
  try {
    return await fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const VIDEOS = registry();
const RELEASES = releases();
const folderOf = (id) => VIDEOS.find((v) => v.id === id)?.folder;
/** A piece render-all keeps in out/openers/: anything that is not a video. */
const isOpener = (id) => !folderOf(id);
/** render-all's key for a piece's 1080p output: its path under out/. */
const keyOf = (id) => `${isOpener(id) ? `${OPENERS_OUT}/` : ""}${id}-fhd.mp4`;
const secondsOf = async (id) => (isOpener(id) ? OPENER_SECONDS : (await videoTimeline(folderOf(id))).timeline.duration);
/** The captions this commit gives each published file (captionsKey): a series
 *  by its key, a stand-alone video by its id. */
const captionsNow = async () =>
  Object.fromEntries(
    await Promise.all(
      RELEASES.flatMap((r) => (r.key ? [[r.key, r.pieces]] : r.pieces.map((id) => [id, [id]]))).map(async ([name, ids]) => [
        name,
        captionsKey(await Promise.all(ids.map((id) => videoCues(folderOf(id))))),
      ]),
    ),
  );
/** The release a piece's file is kept in: a stand-alone video's own, or the parts. */
const storeOf = (id) => RELEASES.find((r) => !r.key && r.pieces.includes(id))?.tag ?? PARTS_TAG;
const mmss = (s) => {
  const t = Math.round(s);
  const h = Math.floor(t / 3600);
  const ss = String(t % 60).padStart(2, "0");
  return h ? `${h}:${String(Math.floor((t % 3600) / 60)).padStart(2, "0")}:${ss}` : `${Math.floor(t / 60)}:${ss}`;
};

/**
 * A release's fingerprint files by name, all of them or only `ids`': {} when it
 * has none. Each is a request of the 1,000 an hour, so ask for the ones needed.
 * One whose video is not there (an upload that never finished) is left out, so
 * that video is made again.
 */
function pullFingerprints(tag, dir, ids) {
  const listed = ghIfExists(["release", "view", tag, "--json", "assets"]);
  if (listed === null) return {};
  const there = new Set(JSON.parse(listed).assets.filter((a) => a.state === "uploaded").map((a) => a.name));
  const names = [...there].filter((n) => n.endsWith(FINGERPRINT)).map((n) => n.slice(0, -FINGERPRINT.length));
  const wanted = names.filter((n) => there.has(`${n}.mp4`) && (!ids || ids.includes(n)));
  if (!wanted.length) return {};
  const into = path.join(dir, tag);
  mkdirSync(into, { recursive: true });
  gh(["release", "download", tag, "--dir", into, "--clobber", ...wanted.flatMap((n) => ["--pattern", `${n}${FINGERPRINT}`])]);
  const out = {};
  for (const f of readdirSync(into).filter((x) => x.endsWith(FINGERPRINT))) {
    try {
      out[f.slice(0, -FINGERPRINT.length)] = JSON.parse(readFileSync(path.join(into, f), "utf8"));
    } catch {
      // Unreadable: as if it had never been rendered.
    }
  }
  return out;
}

/** Which of `ids` no longer match their fingerprint, and why (render-all's answer). */
function stalePieces(ids, prints, dir) {
  const manifest = path.join(dir, "published.json");
  const planFile = path.join(dir, "plan.json");
  writeFileSync(manifest, JSON.stringify(Object.fromEntries(ids.filter((id) => prints[id]?.record).map((id) => [keyOf(id), prints[id].record]))));
  execFileSync(process.execPath, ["scripts/render-all.mjs", "--fhd", "--trust-manifest", "--dry-run", "--manifest", manifest, "--plan", planFile, ids.join(",")], {
    cwd: VIDEO_ROOT,
    stdio: ["ignore", "ignore", "inherit"],
  });
  return new Map(JSON.parse(readFileSync(planFile, "utf8")).todo.map((v) => [v.id, v.reason]));
}

/** A release has to exist before anything can be uploaded to it. */
function ensureRelease(tag, title, notes, extra = []) {
  if (ghIfExists(["release", "view", tag, "--json", "tagName"]) !== null) return;
  gh(["release", "create", tag, "--title", title, "--notes", notes, "--target", process.env.GITHUB_SHA ?? "main", ...extra]);
  console.log(`created release ${tag}`);
}

// --- Commands ---------------------------------------------------------------

async function plan() {
  const captions = await captionsNow();
  const { work, stale } = await withTmp((dir) => {
    const prints = {};
    for (const tag of [PARTS_TAG, ...RELEASES.filter((r) => !r.key).map((r) => r.tag)]) Object.assign(prints, pullFingerprints(tag, dir));
    const published = Object.fromEntries(RELEASES.filter((r) => r.key).map((r) => [r.key, pullFingerprints(r.tag, dir)[r.key]]));
    const stale = stalePieces(RELEASES.flatMap((r) => r.pieces), prints, dir);
    const only = opt("--only") ? expandOnly(opt("--only").split(",").map((s) => s.trim()).filter(Boolean)) : null;
    const known = new Set(RELEASES.flatMap((r) => r.pieces));
    const ids = only?.map((n) => (known.has(n) ? n : (VIDEOS.find((v) => v.folder === n)?.id ?? n)));
    const unknown = ids?.filter((id) => !known.has(id)) ?? [];
    if (unknown.length) throw new Error(`Not in a release: ${unknown.join(", ")}`);
    const limit = Number(opt("--limit") ?? 0) || Infinity;
    return { stale, work: planRun({ all: RELEASES, stale, prints, published, captions, only: ids, force: rest.includes("--force"), limit }) };
  });
  const { now, later, stitch, waiting, caption } = work;

  const seconds = new Map();
  for (const p of now) seconds.set(p.id, await secondsOf(p.id));
  const batches = batch(now.map((p) => p.id), (id) => seconds.get(id), Math.max(60, Number(opt("--footage") ?? 1500)));

  // The releases this run writes to.
  const touched = RELEASES.filter((r) => (r.key ? stitch.includes(r.key) : now.some((p) => r.pieces.includes(p.id))));
  if (now.some((p) => storeOf(p.id) === PARTS_TAG)) {
    ensureRelease(
      PARTS_TAG,
      "Video parts (not published)",
      "The openers and videos each series is stitched from, kept so that a change to one of them does not re-render the others. Written by `.github/workflows/video-releases.yml`. Keep this release a draft; deleting it re-renders every series.",
      ["--draft"],
    );
  }
  for (const r of touched) ensureRelease(r.tag, r.title, "Rendering; the notes are written once the video is uploaded.");

  output("count", now.length);
  output("batches", JSON.stringify(batches));
  // The stand-alone videos' release joins the list when one needs captions.
  output("series", JSON.stringify([...stitch, ...RELEASES.filter((r) => !r.key && r.pieces.some((id) => caption.includes(id))).map((r) => r.tag)]));
  // Every release's notes, so a change in how they are written reaches the
  // ones nothing was rendered for.
  output("releases", RELEASES.map((r) => r.tag).join(" "));

  const lines = [`### To render: ${now.length}. To stitch: ${stitch.length ? stitch.join(", ") : "none"}.`, ""];
  if (caption.length) lines.push(`To caption: ${caption.join(", ")}.`, "");
  if (!stale.size && !now.length && !stitch.length && !caption.length) lines.push("Every release is up to date: nothing a video is made from has changed since it was rendered.");
  for (const p of now) lines.push(`- \`${p.id}\`: ${p.reason}`);
  if (later.length) {
    lines.push("", `Over the limit, so not rendered yet (run the workflow again, or raise \`limit\`):`, "");
    for (const p of later) lines.push(`- \`${p.id}\`: ${p.reason}`);
  }
  if (waiting.length) {
    lines.push("", "Not stitched yet, because pieces of them are out of date and not in this run; the published videos stay as they are:", "");
    for (const w of waiting) lines.push(`- ${w.key}: ${w.behind.length} of its pieces`);
  }
  summary(lines.join("\n"));
}

/** Uploads files to a release, `files` being { name: file }, through hard links
 *  in a folder of their own, so a failed upload leaves the files where a retry
 *  looks for them. */
function uploadAs(tag, files) {
  const dir = mkdtempSync(path.join(OUT, "upload-"));
  try {
    const assets = Object.entries(files).map(([name, file]) => {
      linkSync(file, path.join(dir, name));
      return path.join(dir, name);
    });
    gh(["release", "upload", tag, ...assets, "--clobber"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
/** Uploads videos, { name: file }, each in place of the one there, which stays
 *  up until the new one has arrived. */
function uploadVideos(tag, files) {
  uploadAs(tag, Object.fromEntries(Object.entries(files).map(([name, file]) => [ARRIVING + name, file])));
  land(tag, Object.keys(files));
}
/** Uploads texts, { name: text }. */
async function uploadTexts(tag, texts) {
  await withTmp((dir) => {
    const files = Object.entries(texts).map(([name, text]) => {
      writeFileSync(path.join(dir, name), text);
      return path.join(dir, name);
    });
    gh(["release", "upload", tag, ...files, "--clobber"]);
  });
}
const json = (data) => JSON.stringify(data, null, 2) + "\n";

async function upload() {
  const ids = (positional[0] ?? "").split(",").filter(Boolean);
  if (!ids.length) throw new Error("upload <ids>");
  const manifestFile = path.join(OUT, ".render-manifest.json");
  const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : {};
  for (const id of ids) {
    const file = path.join(OUT, keyOf(id));
    if (!existsSync(file) || !manifest[keyOf(id)]) {
      console.error(`${id}: not rendered, so not uploaded; the next run renders it again`);
      process.exitCode = 1;
      continue;
    }
    // The video first, its fingerprint second: a fingerprint never claims a
    // video its release does not hold.
    const tag = storeOf(id);
    uploadVideos(tag, { [`${id}.mp4`]: file });
    const print = {
      record: manifest[keyOf(id)],
      commit: process.env.GITHUB_SHA ?? null,
      rendered: new Date().toISOString(),
      seconds: Math.round((await secondsOf(id)) * 10) / 10,
      bytes: statSync(file).size,
    };
    await uploadTexts(tag, { [`${id}${FINGERPRINT}`]: json(print) });
    console.log(`${id} → ${tag}`);
  }
}

/** Adds captions to a release's stand-alone videos that lack this commit's. */
async function captionAlone({ tag, pieces }) {
  const captions = await captionsNow();
  const { prints, stale } = await withTmp((dir) => {
    const prints = pullFingerprints(tag, dir);
    return { prints, stale: stalePieces(pieces, prints, dir) };
  });
  // A video that doesn't match this commit is timed to other words: the run
  // that renders it captions it.
  const todo = pieces.filter((id) => !stale.has(id) && prints[id].captions !== captions[id]);
  const srts = {};
  for (const id of todo) {
    const cues = await videoCues(folderOf(id));
    if (cues.length) srts[id] = toSrt(cues);
    console.log(`${id}: ${cues.length} captions`);
  }
  const ids = Object.keys(srts);
  if (ids.length) {
    await withTmp((dir) => {
      const file = (id) => path.join(dir, `${id}.mp4`);
      gh(["release", "download", tag, "--dir", dir, ...ids.flatMap((id) => ["--pattern", `${id}.mp4`])]);
      for (const id of ids) {
        embedCaptions(file(id), srts[id]);
        prints[id].bytes = statSync(file(id)).size;
      }
      uploadVideos(tag, Object.fromEntries(ids.map((id) => [`${id}.mp4`, file(id)])));
    }, OUT);
    await uploadTexts(tag, Object.fromEntries(ids.map((id) => [`${id}${CAPTIONS}`, srts[id]])));
  }
  if (todo.length) await uploadTexts(tag, Object.fromEntries(todo.map((id) => [`${id}${FINGERPRINT}`, json({ ...prints[id], captions: captions[id] })])));
}

async function stitch() {
  const release = RELEASES.find((r) => (r.key ?? r.tag) === positional[0]);
  if (!release) throw new Error(`stitch <name>: one of ${RELEASES.map((r) => r.key ?? r.tag).join(", ")}`);
  if (!canEmbed()) throw new Error("Captions inside the videos need a full ffmpeg on the PATH (apt-get install ffmpeg); Remotion's own has no subtitles.");
  mkdirSync(OUT, { recursive: true });
  if (!release.key) return captionAlone(release);
  const { key, tag, pieces } = release;
  const prints = await withTmp((dir) => {
    const prints = pullFingerprints(PARTS_TAG, dir, pieces);
    const stale = stalePieces(pieces, prints, dir);
    if (stale.size) throw new Error(`${key}: not stitched, and its published video left as it is, because these pieces do not match this commit: ${[...stale.keys()].join(", ")}`);
    // Into out/, under the names render-series reads.
    const into = path.join(OUT, "parts");
    mkdirSync(into, { recursive: true });
    mkdirSync(path.join(OUT, OPENERS_OUT), { recursive: true });
    gh(["release", "download", PARTS_TAG, "--dir", into, "--clobber", ...pieces.flatMap((id) => ["--pattern", `${id}.mp4`])]);
    for (const id of pieces) renameSync(path.join(into, `${id}.mp4`), path.join(OUT, keyOf(id)));
    rmSync(into, { recursive: true });
    return prints;
  });
  execFileSync(process.execPath, ["scripts/render-series.mjs", key, "--fhd", "--no-render"], { cwd: VIDEO_ROOT, stdio: "inherit" });

  const file = path.join(OUT, "series", `${key}-fhd.mp4`);
  const chapters = path.join(OUT, "series", `${key}-fhd${CHAPTERS}`);
  const seconds = Number(
    execFileSync("npx", ["remotion", "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file], { cwd: VIDEO_ROOT, encoding: "utf8" }),
  );
  const expected = pieces.reduce((n, id) => n + prints[id].seconds, 0);
  if (!(Math.abs(seconds - expected) < 5)) throw new Error(`${key}: stitched to ${mmss(seconds)}, but its pieces add up to ${mmss(expected)}; not published`);

  uploadVideos(tag, { [`${key}.mp4`]: file });
  uploadAs(tag, { [`${key}${CAPTIONS}`]: path.join(OUT, "series", `${key}-fhd${CAPTIONS}`), [`${key}${CHAPTERS}`]: chapters });
  const print = {
    pieces: stitchedFrom(release, prints),
    chapters: readFileSync(chapters, "utf8").trim().split("\n"),
    captions: (await captionsNow())[key],
    commit: process.env.GITHUB_SHA ?? null,
    rendered: new Date().toISOString(),
    seconds: Math.round(seconds * 10) / 10,
    bytes: statSync(file).size,
  };
  await uploadTexts(tag, { [`${key}${FINGERPRINT}`]: json(print) });
  console.log(`${key} → ${tag}`);
}

async function notes() {
  const tags = positional.join(" ").split(/[\s,]+/).filter(Boolean);
  const repo = process.env.GITHUB_REPOSITORY;
  await withTmp((dir) => {
    /** Deletes this workflow's own files in a release that are not `ids`'. */
    const prune = (tag, ids) => {
      const keep = new Set(ids);
      for (const name of gh(["release", "view", tag, "--json", "assets", "--jq", ".assets[].name"]).split("\n").filter(Boolean)) {
        const m = /^(.+?)(\.mp4|\.srt|\.fingerprint\.json|\.chapters\.txt)$/.exec(name);
        if (!m || keep.has(m[1])) continue;
        gh(["release", "delete-asset", tag, name, "--yes"]);
        console.log(`${tag}: removed ${name}`);
      }
    };
    /** A file's row: its link, length and size, commit and time. */
    const row = (tag, name, e) => {
      const commit = e.commit ? (repo ? `[\`${e.commit.slice(0, 7)}\`](https://github.com/${repo}/commit/${e.commit})` : `\`${e.commit.slice(0, 7)}\``) : "";
      const link = (file) => (repo ? `[${file}](https://github.com/${repo}/releases/download/${tag}/${file})` : file);
      return `| ${link(`${name}.mp4`)} | ${mmss(e.seconds)}, ${Math.round(e.bytes / 1e6)} MB | ${e.captions ? link(`${name}${CAPTIONS}`) : ""} | ${commit} | ${stamp(e.rendered)} |`;
    };
    const table = ["| Video | Length, size | Captions | Made from | On |", "| --- | --- | --- | --- | --- |"];
    const captioned = `The captions are inside each video, off until you turn them on in your player, and beside it as an \`${CAPTIONS}\` file, which is what YouTube takes.`;
    const made = "made by the video releases workflow (`.github/workflows/video-releases.yml`), which replaces a file here only when something it is made from changes.";

    for (const r of RELEASES.filter((x) => tags.includes(x.tag))) {
      const prints = pullFingerprints(r.tag, dir);
      if (r.key ? !prints[r.key] : !Object.keys(prints).length) {
        // Not stitched yet (a render failed), or no such release so far: what
        // it holds stays.
        console.log(`${r.tag}: ${r.key ? `${r.key}.mp4 is` : "its videos are"} not up yet; notes and files left as they are`);
        continue;
      }
      const name = r.title.replace(/ \(1080p\)$/, "");
      const body = r.key
        ? [
            `${name}: the whole series in one video at 1920x1080, ${made}`,
            "",
            ...table,
            row(r.tag, r.key, prints[r.key]),
            "",
            ...(prints[r.key].captions ? [captioned, ""] : []),
            `Chapters, as a YouTube description takes them (also in \`${r.key}${CHAPTERS}\`):`,
            "",
            "```text",
            ...prints[r.key].chapters,
            "```",
          ]
        : [
            `${name}: short videos that belong to no series, each at 1920x1080, ${made}`,
            "",
            ...table,
            ...r.pieces.map((id) => (prints[id] ? row(r.tag, id, prints[id]) : `| \`${id}\` | not rendered yet | | | |`)),
            "",
            ...(r.pieces.some((id) => prints[id]?.captions) ? [captioned] : []),
          ];
      const file = path.join(dir, r.tag, "notes.md");
      writeFileSync(file, body.join("\n") + "\n");
      gh(["release", "edit", r.tag, "--title", r.title, "--notes-file", file]);
      prune(r.tag, r.key ? [r.key] : r.pieces);
      console.log(`${r.tag}: notes rewritten`);
    }
    if (ghIfExists(["release", "view", PARTS_TAG, "--json", "tagName"]) !== null) prune(PARTS_TAG, RELEASES.filter((r) => r.key).flatMap((r) => r.pieces));
  });
}

if (command === "plan") await plan();
else if (command === "upload") await upload();
else if (command === "stitch") await stitch();
else if (command === "notes") await notes();
else if (command === "releases") for (const r of RELEASES) console.log(`${r.tag.padEnd(42)} ${r.key ? `${r.key}.mp4, stitched from ${r.pieces.length} pieces` : `${r.pieces.length} videos`}`);
else {
  console.error("video-releases.mjs plan | upload <ids> | stitch <series> | notes <tags> | releases");
  process.exit(1);
}
