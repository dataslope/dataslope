/**
 * `gh`, as the video releases use it: a call that GitHub's request limit
 * refuses waits for the limit to reset, and a published video stays up until
 * the one replacing it has arrived.
 *
 * A workflow's token gets 1,000 requests an hour for the whole repository. On
 * 2026-12-24 two release runs in one hour used them up while series were being
 * published. `gh release upload --clobber` deletes the old file before it
 * sends the new one, so three series had no video until they were stitched
 * again.
 *
 * Plain Node, no packages: the release plan runs before `npm ci`.
 */
import { execFileSync } from "node:child_process";

const run = (args) => execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 });
const sleep = (seconds) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, seconds * 1000);

/**
 * How long to wait, in seconds, before trying a refused call again: null when
 * it wasn't the request limit that refused it. `core` is GitHub's own count,
 * { remaining, reset }, with `reset` in seconds since 1970, as `now` is.
 */
export function limitWait(stderr, core, now) {
  if (!/rate limit/i.test(String(stderr ?? ""))) return null;
  // Requests left means it was the limit on bursts, which lasts a minute.
  return core.remaining > 0 ? 60 : Math.max(0, core.reset - now) + 5;
}

/** Runs `gh`, waiting out the request limit up to twice. */
export function gh(args) {
  for (let tries = 0; ; tries++) {
    try {
      return run(args);
    } catch (err) {
      if (tries === 2 || limitWait(err.stderr, { remaining: 1 }, 0) === null) throw err;
      // Asking for the count does not use it up.
      const wait = limitWait(err.stderr, JSON.parse(run(["api", "rate_limit", "--jq", ".resources.core"])), Date.now() / 1000);
      console.log(`GitHub's request limit is used up: waiting ${Math.ceil(wait / 60)} min to run gh ${args.slice(0, 3).join(" ")}`);
      sleep(wait);
    }
  }
}

/** gh's output, or null when the release, or the files asked for, do not
 *  exist. Any other failure throws: read as "nothing published yet", a network
 *  error would re-render every video, or create a second draft. */
export function ghIfExists(args) {
  try {
    return gh(args);
  } catch (err) {
    if (/release not found|no assets/i.test(String(err.stderr))) return null;
    throw err;
  }
}

/** What a file is called in its release until it replaces the old one. */
export const ARRIVING = "arriving-";

/**
 * Replaces files in a release with the ones already uploaded beside them as
 * `arriving-<name>`: for each, the old one goes and the new one takes its
 * name, two quick requests. `call` is `gh`, or a test's stand-in.
 */
export function land(tag, names, call = gh) {
  const { assets } = JSON.parse(call(["release", "view", tag, "--json", "assets"]));
  const api = (name) => {
    const url = assets.find((a) => a.name === name)?.apiUrl;
    return url && new URL(url).pathname.slice(1);
  };
  const missing = names.filter((n) => !api(ARRIVING + n));
  if (missing.length) throw new Error(`${tag}: ${missing.join(", ")} did not arrive; what is published stays`);
  for (const name of names) {
    if (api(name)) call(["api", "-X", "DELETE", api(name)]);
    call(["api", "-X", "PATCH", api(ARRIVING + name), "-f", `name=${name}`, "--silent"]);
  }
}
