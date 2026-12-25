// Pins the settings every illustration run defaults to (AGENTS.md,
// "Illustrations"): GPT Image 2.6, quality low, transparent background, always
// through the Batch API. `dry-run` reports what `run` and `submit` would do and
// makes no API call.
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

/** The dry run's summary: its first two lines, before the prompt text. */
function drySummary(...args: string[]) {
  const out = execFileSync(
    process.execPath,
    [
      join(ROOT, "scripts", "generate-illustrations.mjs"),
      "dry-run",
      "--only",
      "python-basics-thumbnail",
      ...args,
    ],
    { cwd: ROOT, encoding: "utf8" },
  );
  return out.split("\n").slice(0, 2).join("\n");
}

describe("illustration run defaults", () => {
  it("batches GPT Image 2.6 at low quality on a transparent background", () => {
    const summary = drySummary();
    expect(summary).toMatch(/model gpt-image-2\.6-(flare|sunburst) /);
    expect(summary).toContain("quality low");
    expect(summary).toContain("background transparent");
    expect(summary).toContain("1 batch job(s)");
  });

  it.each(["gpt-image-2.6-flare", "gpt-image-2.6-sunburst"])(
    "prices %s at the Batch rate",
    (model) => {
      // 664 output tokens at $15 / 1M.
      expect(drySummary("--model", model)).toContain("~$0.01 projected (batch pricing");
    },
  );
});
