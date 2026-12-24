#!/usr/bin/env node
/**
 * Post-install patches for the OpenNext adapter. Each one is a single string
 * replaced in a file under node_modules/@opennextjs, listed in PATCHES below
 * with the reason it exists.
 *
 * Idempotent: a file that already holds the new text is left alone, and a
 * patch whose `fixedUpstream` text is there is no longer needed and can be
 * deleted. If neither the old text nor the new one is found, the package
 * changed shape and this exits non-zero: a deploy that fails at install is
 * better than one that ships the bug.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

export const PATCHES = [
  /*
   * Inline Next 16.4's `server/preview-props.json` into the Worker like every
   * other manifest.
   *
   * Workerd has no filesystem, so OpenNext's build replaces Next's
   * `loadManifest()` with a function that returns each manifest inlined, and
   * throws `Unexpected loadManifest(...) call!` for any path it did not inline.
   * The set it inlines is a glob, `{*-manifest,required-server-files,
   * prefetch-hints}.json`. Next 16.4 moved the draft-mode keys out of
   * `prerender-manifest.json` into `server/preview-props.json`, which that glob
   * does not match, and reads it in the `Server` constructor. So the Next server
   * cannot be constructed inside the Worker at all, and every request that is
   * not answered by cache interception 500s: `/api/auth/*`, `/api/*`,
   * `/s/[shareId]`, the 404 page. Prerendered pages still serve, which is what
   * makes it easy to miss. Measured on `opennextjs-cloudflare preview` with
   * @opennextjs/cloudflare 1.20.9 (the latest when Next 16.4.0 shipped).
   */
  {
    name: "preview-props.json in the inlined manifests",
    file: "node_modules/@opennextjs/cloudflare/dist/cli/build/patches/plugins/load-manifest.js",
    from: "{*-manifest,required-server-files,prefetch-hints}.json",
    to: "{*-manifest,required-server-files,prefetch-hints,preview-props}.json",
    fixedUpstream: "preview-props",
  },
  /*
   * Stop browsers from reusing a prerendered page across a deploy.
   *
   * OpenNext answers every prerendered page and every client-navigation
   * payload with `s-maxage=…, stale-while-revalidate=2592000`. The first part
   * is for a CDN, but browsers honour the second: Chromium answers a fetch()
   * from its own cache for up to 30 days, and only then asks the server. After
   * a deploy that copy names chunks the asset store has dropped, so the next
   * click threw a ChunkLoadError. The reload in staleBuild.ts did not help,
   * because a reload refreshes the page and not the payload behind the link.
   *
   * `max-age=0, must-revalidate` is what OpenNext itself sends for pages-router
   * HTML. It costs no extra Worker requests: a stale answer was always followed
   * by a background request for the fresh one.
   */
  {
    name: "browsers revalidate prerendered pages",
    file: "node_modules/@opennextjs/aws/dist/core/routing/cacheInterceptor.js",
    from: "`s-maxage=${CACHE_ONE_YEAR}, stale-while-revalidate=${CACHE_ONE_MONTH}`",
    to: "`public, max-age=0, s-maxage=${CACHE_ONE_YEAR}, must-revalidate`",
  },
];

/** The patched source, or null when there is nothing to do. Throws when the
 *  file holds neither the old text nor the new. */
export function applyPatch(source, { file, from, to, fixedUpstream = to }) {
  if (source.includes(to) || source.includes(fixedUpstream)) return null;
  if (!source.includes(from)) {
    throw new Error(
      `${file} no longer contains the text this patch replaces (${from}).\n` +
        "Check whether this version still needs it. See scripts/patch-opennext.mjs.",
    );
  }
  return source.replace(from, () => to);
}

function main() {
  for (const patch of PATCHES) {
    const target = join(ROOT, patch.file);
    if (!existsSync(target)) {
      // @opennextjs/cloudflare not installed (yet); nothing to do.
      console.log(`[patch-opennext] ${patch.file} not installed, skipping`);
      continue;
    }
    let patched;
    try {
      patched = applyPatch(readFileSync(target, "utf8"), patch);
    } catch (err) {
      console.error(`[patch-opennext] ${err.message}`);
      process.exit(1);
    }
    if (patched === null) {
      console.log(`[patch-opennext] ${patch.name}: no patch needed`);
      continue;
    }
    writeFileSync(target, patched);
    console.log(`[patch-opennext] ${patch.name}: patched ${patch.file}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
