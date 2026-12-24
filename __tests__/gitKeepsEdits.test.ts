/**
 * Switching branches and merging around work that is not committed yet. Every
 * expectation here is what git 2.43 does with the same commands.
 */

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, it, expect } from "vitest";
import { Bash, defineCommand } from "just-bash/browser";
import { createGitFs } from "@/app/_components/git/gitFs";
import { createGitCommand } from "@/app/_components/git/gitCommand";
import { runCommand } from "@/app/_components/git/runCommand";

const REPO = "/repo";

/** `main` holds a, b and c. `side` edits a, deletes c and adds new. */
async function forked(...then: string[]) {
  const { store, fs } = createGitFs();
  const bash = new Bash({
    fs: store as never,
    cwd: REPO,
    customCommands: [defineCommand("git", createGitCommand({ fs, dir: REPO, clock: { commits: 0 } }))],
  });
  await store.mkdir(REPO, { recursive: true });
  const run = async (cmd: string) => {
    const r = await runCommand(bash, cmd);
    return { out: r.stdout, err: r.stderr, code: r.exitCode };
  };
  for (const cmd of [
    "git init",
    "echo a > a; echo b > b; echo c > c; git add .; git commit -m one",
    "git switch -c side",
    "echo a2 > a; echo n > new; git rm -q c; git add .; git commit -m side",
    "git switch main",
    ...then,
  ]) {
    const r = await run(cmd);
    expect(r.code, `"${cmd}" failed: ${r.err}`).toBe(0);
  }
  const cat = async (path: string) => (await run(`cat ${path}`)).out;
  const status = async () => (await run("git status -s")).out;
  return { run, cat, status };
}

const refusal = (file: string, by: string, before: string) =>
  `error: Your local changes to the following files would be overwritten by ${by}:\n\t${file}\nPlease commit your changes or stash them before you ${before}.\nAborting\n`;

describe("switching branches with uncommitted work", () => {
  it("keeps staged edits, staged new files and unstaged edits on a new branch", async () => {
    for (const cmd of ["git checkout -b topic", "git switch -c topic", "git switch -c topic main"]) {
      const { run, cat, status } = await forked("echo A > a; echo z > z; git add a z; echo B > b");
      const r = await run(cmd);
      expect(r).toEqual({ out: expect.any(String), err: "", code: 0 });
      expect(await status()).toBe("M  a\n M b\nA  z\n");
      expect([await cat("a"), await cat("b"), await cat("z")]).toEqual(["A\n", "B\n", "z\n"]);
      expect((await run("git branch --show-current")).out).toBe("topic\n");
    }
  });

  it("carries edits the other branch does not touch", async () => {
    const { run, cat, status } = await forked("echo B > b; git add b");
    expect((await run("git switch side")).code).toBe(0);
    expect(await status()).toBe("M  b\n");
    expect([await cat("a"), await cat("b"), await cat("new")]).toEqual(["a2\n", "B\n", "n\n"]);
    expect((await run("ls")).out).toBe("a\nb\nnew\n");
  });

  it.each([
    ["staged", "echo A > a; git add a", "a", "M  a\n"],
    ["unstaged", "echo A > a", "a", " M a\n"],
    ["to a file the other branch deleted", "echo C > c", "c", " M c\n"],
  ])("refuses to overwrite an edit: %s", async (_name, edit, file, after) => {
    const { run, cat, status } = await forked(edit);
    expect(await run("git switch side")).toEqual({ out: "", err: refusal(file, "checkout", "switch branches"), code: 1 });
    expect(await status()).toBe(after);
    expect(await cat(file)).toBe(`${file.toUpperCase()}\n`);
    expect((await run("git branch --show-current")).out).toBe("main\n");
  });

  it("refuses to overwrite an untracked file, or a folder of them", async () => {
    const file = await forked("echo mine > new");
    const r = await file.run("git switch side");
    expect(r.code).toBe(1);
    expect(r.err).toContain("untracked working tree files would be overwritten by checkout:\n\tnew\n");
    expect(await file.cat("new")).toBe("mine\n");

    const folder = await forked("mkdir new; echo mine > new/file");
    const s = await folder.run("git switch side");
    expect(s.code).toBe(1);
    expect(s.err).toContain("would lose untracked files in them:\n\tnew\n");
    expect(await folder.cat("new/file")).toBe("mine\n");
  });

  it("accepts an edit already staged as the incoming version, and a missing file", async () => {
    for (const edit of ["echo a2 > a; git add a", "rm a"]) {
      const { run, cat, status } = await forked(edit);
      expect((await run("git switch side")).code).toBe(0);
      expect(await status()).toBe("");
      expect(await cat("a")).toBe("a2\n");
    }
  });

  it("still discards edits with --force", async () => {
    const { run, cat, status } = await forked("echo A > a; git add a");
    expect((await run("git checkout -f side")).code).toBe(0);
    expect(await status()).toBe("");
    expect(await cat("a")).toBe("a2\n");
  });

  it("removes a folder that only the other branch has files in", async () => {
    const { run, status } = await forked(
      "git switch -c deep; mkdir -p x/y; echo 1 > x/y/f; git add .; git commit -m deep",
    );
    expect((await run("git switch main")).code).toBe(0);
    expect((await run("ls")).out).toBe("a\nb\nc\n");
    expect(await status()).toBe("");
    expect((await run("git switch deep; cat x/y/f")).out).toContain("1\n");
  });

  it("detaches at a commit with edits in tow", async () => {
    const { run, status } = await forked("git switch side; echo B > b; git add b");
    expect((await run("git checkout HEAD~1")).code).toBe(0);
    expect(await status()).toBe("M  b\n");
    expect((await run("git switch -")).code).toBe(0);
    expect(await status()).toBe("M  b\n");
  });
});

const DIVERGE = "echo z > z; git add z; git commit -m z";
const CONFLICT = "echo a3 > a; git add a; git commit -m a3";

describe("merging with uncommitted work", () => {
  it("fast-forwards around a staged edit, and refuses to overwrite one", async () => {
    const apart = await forked("echo B > b; git add b");
    expect((await apart.run("git merge side")).out).toContain("Fast-forward");
    expect(await apart.status()).toBe("M  b\n");
    expect(await apart.cat("b")).toBe("B\n");

    const same = await forked("echo A > a; git add a");
    expect(await same.run("git merge side")).toEqual({ out: "", err: refusal("a", "merge", "merge"), code: 1 });
    expect(await same.status()).toBe("M  a\n");
    expect(await same.cat("a")).toBe("A\n");
  });

  it("refuses a real merge while anything is staged", async () => {
    const { run, cat, status } = await forked(DIVERGE, "echo B > b; git add b");
    expect(await run("git merge side")).toEqual({
      out: "",
      err: "error: Your local changes to the following files would be overwritten by merge:\n  b\nMerge with strategy ort failed.\n",
      code: 2,
    });
    expect(await status()).toBe("M  b\n");
    expect(await cat("b")).toBe("B\n");
  });

  it("merges around unstaged edits, including to a file only this branch has", async () => {
    const { run, cat, status } = await forked(DIVERGE, "echo B > b; echo Z > z");
    expect((await run("git merge side")).out).toContain("Merge made by the 'ort' strategy.");
    expect(await status()).toBe(" M b\n M z\n");
    expect([await cat("a"), await cat("b"), await cat("z")]).toEqual(["a2\n", "B\n", "Z\n"]);
    expect((await run("ls")).out).toBe("a\nb\nnew\nz\n");
  });

  it("refuses to overwrite an untracked file", async () => {
    const { run, cat } = await forked(DIVERGE, "echo mine > new");
    const r = await run("git merge side");
    expect(r.err).toContain("untracked working tree files would be overwritten by merge:\n\tnew\n");
    expect(await cat("new")).toBe("mine\n");
  });

  it("leaves other edits alone through a conflict, and through --abort", async () => {
    const { run, cat, status } = await forked(CONFLICT, "echo B > b");
    const r = await run("git merge side");
    expect(r.code).toBe(1);
    expect(r.err + r.out).toContain("CONFLICT (content): Merge conflict in a");
    expect(await cat("a")).toBe("<<<<<<< HEAD\na3\n=======\na2\n>>>>>>> side\n");
    expect(await cat("b")).toBe("B\n");
    expect((await run("ls")).out).toBe("a\nb\nnew\n");
    expect(await status()).toBe("UU a\n M b\nD  c\nA  new\n");

    expect((await run("git merge --abort")).code).toBe(0);
    expect(await status()).toBe(" M b\n");
    expect([await cat("a"), await cat("b"), await cat("c")]).toEqual(["a3\n", "B\n", "c\n"]);
    expect((await run("ls")).out).toBe("a\nb\nc\n");
  });

  it("commits a resolved conflict without the unrelated edit", async () => {
    const { run, cat, status } = await forked(CONFLICT, "echo B > b");
    await run("git merge side");
    expect((await run("echo both > a; git add a; git commit -m merged")).code).toBe(0);
    expect(await status()).toBe(" M b\n");
    expect((await run("git show HEAD:new")).out).toBe("n\n");
    expect((await run("git show HEAD:b")).out).toBe("b\n");
    expect((await run("git show HEAD:c")).code).not.toBe(0);
    expect(await cat("b")).toBe("B\n");
  });
});

describe("merging a file both branches changed", () => {
  it("joins changes that do not touch, and stages them beside a conflict", async () => {
    const lines = (first: string, last: string) => `printf '${first}\\n2\\n3\\n4\\n5\\n6\\n${last}\\n' > long`;
    const setup = [
      `${lines("1", "7")}; git add long; git commit -m long`,
      `git switch -c other; ${lines("1", "seven")}; git add .; git commit -m seven`,
      `git switch main; ${lines("one", "7")}; git add .; git commit -m one`,
    ];
    const joined = "one\n2\n3\n4\n5\n6\nseven\n";

    const plain = await forked(...setup);
    expect((await plain.run("git merge other")).code).toBe(0);
    expect(await plain.cat("long")).toBe(joined);
    expect(await plain.status()).toBe("");

    const mixed = await forked(
      ...setup,
      "git switch other; echo a4 > a; git add a; git commit -m a4",
      "git switch main; echo a5 > a; git add a; git commit -m a5",
    );
    expect((await mixed.run("git merge other")).code).toBe(1);
    expect(await mixed.cat("long")).toBe(joined);
    expect(await mixed.status()).toBe("UU a\nM  long\n");
    expect((await mixed.run("echo a6 > a; git add a; git commit -m merged")).code).toBe(0);
    expect(await mixed.status()).toBe("");
    expect((await mixed.run("git show HEAD:long")).out).toBe(joined);
  });
});

describe("the merge library", () => {
  // Bundled code runs in strict mode, where assigning to a variable nobody
  // declared throws. diff3 0.0.4 does that on every merge of a file both
  // sides changed, and Node's sloppy require hides it.
  it("runs in strict mode", () => {
    const require = createRequire(import.meta.url);
    const load = (file: string): unknown => {
      const mod = { exports: {} as unknown };
      const source = readFileSync(require.resolve(file), "utf8");
      new Function("require", "module", "exports", `"use strict";${source}`)(
        (id: string) => load(id.startsWith("./") ? `diff3/${id.slice(2)}` : id),
        mod,
        mod.exports,
      );
      return mod.exports;
    };
    const merge = load("diff3") as (a: string[], o: string[], b: string[]) => unknown[];
    expect(merge(["a3"], ["a"], ["a2"])).toHaveLength(1);
    expect(merge(["x", "b", "c"], ["a", "b", "c"], ["a", "b", "z"])).toEqual([{ ok: ["x", "b", "z"] }]);
  });
});
