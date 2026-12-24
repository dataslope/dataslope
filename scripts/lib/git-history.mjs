// Reading dates out of git, for the generators that date files by commit.
//
// The care here is about shallow clones, which is what production builds from:
// git presents a shallow clone's oldest commit as parentless, so its diff is
// its whole tree and it appears to have touched every file. Those "horizon"
// commits prove nothing about any one file and have to be left out.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** One `git` invocation, trimmed; "" when git or the repository is missing. */
export function git(args) {
  try {
    return execFileSync("git", args, {
      cwd: ROOT,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

/** True when this clone's history has been cut short. */
export const isShallow = () => git(["rev-parse", "--is-shallow-repository"]) === "true";

/** The commits on a shallow clone's horizon; a full clone has none. */
export function horizonCommits() {
  if (!isShallow()) return new Set();
  // `.git/shallow` lists them exactly; --git-path resolves it for worktrees
  // and separate git dirs.
  const path = git(["rev-parse", "--git-path", "shallow"]);
  if (path) {
    try {
      const shas = readFileSync(resolve(ROOT, path), "utf8").split("\n").filter(Boolean);
      if (shas.length) return new Set(shas);
    } catch {
      // Fall through: unreadable is not a reason to trust the boundary.
    }
  }
  // In a shallow clone "parentless" and "grafted" are the same set.
  return new Set(git(["rev-list", "--max-parents=0", "HEAD"]).split("\n").filter(Boolean));
}
