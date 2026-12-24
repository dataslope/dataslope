import assert from "node:assert/strict";
import { test } from "node:test";
import { ARRIVING, land, limitWait } from "./github.mjs";

test("a call the request limit refused waits for the reset, and no other failure waits", () => {
  const refused = "HTTP 403: API rate limit exceeded for installation.";
  assert.equal(limitWait(refused, { remaining: 0, reset: 1600 }, 1000), 605);
  // The reset has passed while we asked.
  assert.equal(limitWait(refused, { remaining: 0, reset: 990 }, 1000), 5);
  assert.equal(limitWait("You have exceeded a secondary rate limit", { remaining: 700, reset: 1600 }, 1000), 60);
  assert.equal(limitWait("release not found", { remaining: 0, reset: 1600 }, 1000), null);
  assert.equal(limitWait(undefined, { remaining: 0, reset: 1600 }, 1000), null);
});

/** A release as GitHub keeps it, taking the calls `land` makes. */
const release = (names) => {
  const assets = names.map((name, i) => ({ name, apiUrl: `https://api.github.com/repos/o/r/releases/assets/${i}` }));
  const calls = [];
  const call = (args) => {
    calls.push(args.join(" "));
    if (args[0] === "release") return JSON.stringify({ assets });
    const i = assets.findIndex((a) => a.apiUrl.endsWith(args[3]));
    assert.ok(i >= 0, `no such asset: ${args[3]}`);
    if (args[2] === "DELETE") assets.splice(i, 1);
    else {
      const name = args[5].replace(/^name=/, "");
      assert.ok(!assets.some((a) => a.name === name), "GitHub refuses a second file of the same name");
      assets[i].name = name;
    }
  };
  return { call, calls, names: () => assets.map((a) => a.name).sort() };
};

test("a new file takes the old one's place, and a first one simply its name", () => {
  const r = release(["A.mp4", "A.srt", `${ARRIVING}A.mp4`, `${ARRIVING}B.mp4`]);
  land("t", ["A.mp4", "B.mp4"], r.call);
  assert.deepEqual(r.names(), ["A.mp4", "A.srt", "B.mp4"]);
});

test("nothing published goes when any new file did not arrive", () => {
  const r = release(["A.mp4", "B.mp4", `${ARRIVING}A.mp4`]);
  assert.throws(() => land("t", ["A.mp4", "B.mp4"], r.call), /B\.mp4 did not arrive/);
  assert.deepEqual(r.names(), ["A.mp4", "B.mp4", `${ARRIVING}A.mp4`]);
});
