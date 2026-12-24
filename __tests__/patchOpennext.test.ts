import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { applyPatch, PATCHES } from "../scripts/patch-opennext.mjs";

describe("scripts/patch-opennext.mjs", () => {
  it("replaces the text once and is idempotent", () => {
    const patch = { file: "x.js", from: "`a=${B}`", to: "`$&=${C}`" };
    const once = applyPatch("before `a=${B}` after", patch);
    expect(once).toBe("before `$&=${C}` after");
    expect(applyPatch(once!, patch)).toBeNull();
  });

  it("refuses a file that holds neither the old text nor the new", () => {
    expect(() => applyPatch("rewritten", { file: "x.js", from: "a", to: "b" })).toThrow(
      /no longer contains/,
    );
  });

  it.each(PATCHES.map((p) => [p.name, p] as const))("%s is applied to the installed package", (_, patch) => {
    const target = join(process.cwd(), patch.file);
    expect(existsSync(target)).toBe(true);
    expect(applyPatch(readFileSync(target, "utf8"), patch)).toBeNull();
  });

  // A browser that may answer from a stale copy hands out chunk names the
  // latest deploy has already removed.
  it("lets no prerendered response be reused stale by a browser", () => {
    const source = readFileSync(
      join(process.cwd(), "node_modules/@opennextjs/aws/dist/core/routing/cacheInterceptor.js"),
      "utf8",
    );
    const ssg = source.slice(source.indexOf("async function computeCacheControl"));
    const last = ssg.slice(0, ssg.indexOf("\n}\n")).split("return {").pop()!;
    expect(last).toContain("max-age=0");
    expect(last).not.toContain("stale-while-revalidate");
  });
});
