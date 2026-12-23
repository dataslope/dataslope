// Run with `npm test`.
import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { curl, scanApostrophes, shownFiles } from "./apostrophes.mjs";

const ROOT = path.join(fileURLToPath(new URL(".", import.meta.url)), "../..");
const scan = (source) => scanApostrophes("x.tsx", source).map((h) => h.text.trim());

test("every apostrophe a video shows is curly", () => {
  const found = shownFiles(ROOT).flatMap((f) =>
    scanApostrophes(f).map((h) => `${path.relative(ROOT, f)}:${h.line} ${h.text.trim()}`),
  );
  assert.deepEqual(found, []);
});

test("the finder reads page text and leaves code, cues and errors alone", () => {
  assert.deepEqual(scan(`<b title="What's left">It's a table&apos;s row</b>`), [`"What's left"`, "It's a table&apos;s row"]);
  assert.deepEqual(scan(`const a = \`the customers' \${n} orders\`;`), ["`the customers' ${"]);
  assert.deepEqual(scan(`n.word("hook", "what's left"); throw new Error("it isn't there"); const t = "don't";`), []);
  assert.deepEqual(scan(`const sql = "WHERE region = 'East'"; // it's a comment`), []);
  assert.deepEqual(scan(`const l = { text: "", cue: "name the files you'll touch" };`), []);
  assert.deepEqual(scan(`const s = "I can't believe it"; // straight: it is cut into tokens`), []);
  assert.equal(curl("Kimball's and the customers' rows"), "Kimball’s and the customers’ rows");
});
