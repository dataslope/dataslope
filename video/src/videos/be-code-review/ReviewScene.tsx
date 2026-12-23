import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, INK, INK_SOFT, body, label, note } from "../../editorial/style";
import { Ink, NextLine, Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ARRIVED, COST, DIFFS, LINES, LISTINGS, REVIEW, WHOLE } from "./data";
import {
  Checklist,
  Code,
  DiffListing,
  diffHeight,
  diffWidth,
  Drift,
  FadeIn,
  FileTab,
  lineOf,
  lineTop,
  Mark,
  MARK_BAD,
  NumberLine,
  OK_INK,
  Py,
  Spot,
  TestGrid,
  Verdict,
} from "./parts";
import { M } from "../../editorial/math";

const LIST_X = 625;
const SIZE = 24;
/** The fix and the closing stand at the page's left, once the checklist has gone. */
const FIX_X = 120;
/** What stands beside them: the tests, the number lines, what the sort costs. */
const SIDE_X = 1000;
const R_X = 1400;
const R_W = 380;
const CHECK_ROW = 62;

/** An interval list as it prints, read back into numbers. */
const parse = (repr: string) => JSON.parse(repr) as [number, number][];

/** "in", "returns", "should be": a label and a value on one line. */
const Pair: React.FC<{ name: string; value: string; ink?: string; size?: number }> = ({ name, value, ink, size = 24 }) => (
  <span style={{ display: "flex", gap: 14, alignItems: "center", whiteSpace: "nowrap", fontSize: size }}>
    <span style={note(size, INK_SOFT)}>{name}</span>
    <Py text={value} size={size} ink={ink} />
  </span>
);

/** A word set beside a line it classifies, as plain text. */
const Kind: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>{children}</span>
);

/**
 * Question 3: reviewing code an assistant wrote. The page's five checks as a
 * checklist, then the diff as it arrived, read against them: three pass, the
 * boundaries fail twice (touching intervals kept apart, a contained interval
 * shrunk, each on a number line from the run), and the tests fail the last
 * check (the first cannot tell this code from a correct one, the second
 * asserts the bug). Then the checklist goes and the three-line fix takes the
 * left of the page, with the reviewer's tests on both versions beside it,
 * where the bugs were, the follow-up (closed or half-open), and what the sort
 * costs, into the next part.
 */
export const ReviewScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("review").from;
  const qAt = n.word("review", "Question three");
  const textAt = n.word("review", "How do you review code");
  const strangerAt = n.word("review", "Like a pull request from a capable stranger");
  const c1At = n.word("review-list", "Check that it does what was asked");
  const elseAt = n.word("review-list", "and nothing else");
  const c2At = n.word("review-list", "That every import");
  const c3At = n.word("review-list", "That it handles the boundaries");
  const c4At = n.word("review-list", "That it doesn't add an accidental");
  const c5At = n.word("review-list", "And that its tests would fail");
  const runAt = n.word("review-list", "Then run it");
  const caughtAt = n.word("review-back", "would have caught all three");
  const touchesAt = n.word("review-diff", "It touches one function");
  const callsAt = n.word("review-diff", "It calls nothing that doesn't exist");
  const passAt = n.word("review-diff", "It makes one pass over the input");
  const breaksAt = n.word("review-edges", "The boundaries are where it breaks");
  const sortAt = n.word("review-edges", "Besides the missing sort");
  const strictAt = n.word("review-edges", "the comparison is a strict less-than");
  const closedAt = n.word("review-edges", "These are closed intervals");
  const shareAt = n.word("review-edges", "share the point two");
  const mergeAt = n.word("review-edges", "and should merge");
  const apartAt = n.word("review-edges", "The code keeps them apart");
  const setsAt = n.word("review-contain", "And a merge sets the end");
  const tenAt = n.word("review-contain", "One to ten, then two to three");
  const becomesAt = n.word("review-contain", "becomes one to three");
  const shrankAt = n.word("review-contain", "The merge shrank the interval");
  const emptyAt = n.word("review-empty", "The empty list");
  const singleAt = n.word("review-empty", "and a single interval");
  const fineAt = n.word("review-empty", "come back fine");
  const hidesAt = n.word("review-empty", "it hides no errors");
  const lastAt = n.word("review-tests", "Last check");
  const firstAt = n.word("review-tests", "The first passes on this code");
  const aliveAt = n.word("review-tests", "on a correct version alike");
  const tellAt = n.word("review-tests", "so it can't tell them apart");
  const secondAt = n.word("review-tests", "The second asserts");
  const bugAt = n.word("review-tests", "That's the bug");
  const failsAt = n.word("review-tests", "on correct code it fails");
  const threeAt = n.word("review-fix", "Three changes fix it");
  const sortInAt = n.word("review-fix", "sort the input");
  const lteAt = n.word("review-fix", "compare with less-than-or-equal");
  const largerAt = n.word("review-fix", "keep the larger end");
  const writeAt = n.word("review-fix", "Then write the tests the review wanted");
  const unsortedAt = n.word("review-fix", "unsorted");
  const touchingAt = n.word("review-fix", "touching");
  const containedAt = n.word("review-fix", "contained");
  const allFailAt = n.word("review-fix", "On the assistant's code, all three fail");
  const allPassAt = n.word("review-fix", "On the fix, all three pass");
  const eachAt = n.word("review-where", "Each bug is a boundary");
  const assumptionAt = n.word("review-where", "or an unstated assumption");
  const obviousAt = n.word("review-where", "The obvious test touched none of them");
  const followAt = n.word("review-past", "Then expect the follow-up");
  const slotsAt = n.word("review-past", "Half-open booking slots");
  const nineAt = n.word("review-past", "nine to ten and ten to eleven");
  const overlapAt = n.word("review-past", "don't overlap");
  const askAt = n.word("review-past", "So ask whether the end is inclusive");
  const writeDownAt = n.word("review-past", "write the answer down as a test");
  const addedAt = n.word("next", "The fix also added a sort");
  const onePassAt = n.word("next", "from one pass");
  const nlognAt = n.word("next", "to n log n");
  const inOrderAt = n.word("next-cost", "On input already in order");
  const closeAt = n.word("next-cost", "close to one pass");
  const otherAt = n.word("next-cost", "The other choice is to require sorted input");
  const insideAt = n.word("next-cost", "For a helper this small, sort inside");
  const callerAt = n.word("next-cost", "the bug report came from a caller");
  const nextAt = n.word("next-line", "Next");
  const end = n.beat("next-line").to + 60;

  const top = y(330);
  const fn = DIFFS.arrived["intervals.py"];
  const tests = DIFFS.arrived["test_intervals.py"];
  const fix = WHOLE.fix;
  const fnW = diffWidth(fn, SIZE);
  const fixW = diffWidth(fix, SIZE);
  const testsW = diffWidth(tests, SIZE);
  const fnBottom = top + diffHeight(fn.length, SIZE);
  const testsBottom = top + diffHeight(tests.length, SIZE);
  const fixBottom = top + diffHeight(fix.length, SIZE);
  const tabTop = top - 46;

  // The code on screen: the diff as it arrived, its test file, then the fix.
  const diffIn = c1At + 12;
  const testsIn = lastAt;
  const fixIn = threeAt;
  const rOut = lastAt - 6;

  const compare = lineOf(fn, "start < merged[-1][1]");
  const loop = lineOf(fn, "for start, end in intervals");
  const setEnd = lineOf(fn, "merged[-1][1] = end");
  const append = lineOf(fn, "merged.append");

  // The two boundary cases, read from the runs.
  const touchIn = parse(REVIEW.touching.arg);
  const containIn = parse(REVIEW.contained.arg);
  const containOut = parse(REVIEW.contained.repr ?? "[]");
  const rTop = top + 10;
  const cTop = top + 306;

  // The assistant's tests: on this code, and on a correct one (the fix).
  const testRow = (name: string) => lineOf(tests, `def ${name}`);
  const verdictX = [LIST_X + testsW + 80, LIST_X + testsW + 210];
  // The reviewer's tests: their header on the file name's line.
  const gridRow = 48;
  const gridTop = top - gridRow;

  // The where-labels sit beside the three added lines of the fix.
  const added = fix.map((l, i) => (l.startsWith("+") ? i : -1)).filter((i) => i >= 0);
  const kinds = ["assumption", "boundary", "assumption"];

  // The closing shows the fixed function plain, its sort highlighted.
  const FIXED = LISTINGS.fixed;
  const sortedRow = lineOf(FIXED, "sorted(intervals)");
  const closeIn = addedAt - 8;

  // The follow-up's two number lines, beside the fix.
  const pastIn = followAt - 2;
  const pastOut = addedAt - 6;
  const costTop = top + lineTop(sortedRow, SIZE);

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={c1At} level={-30} />
      {[c1At, c2At, c3At, c4At, c5At].map((at, i) => (
        <Sfx key={i} name="el-pencil" at={at + 2} level={-38} />
      ))}
      <Sfx name="el-whoosh" at={diffIn} level={-36} />
      {[touchesAt, callsAt, passAt].map((at, i) => (
        <Sfx key={i} name="el-tap" at={at + 8} level={-32} />
      ))}
      <Sfx name="el-scratch" at={breaksAt + 4} level={-33} />
      <Sfx name="el-pencil" at={closedAt} level={-36} />
      <Sfx name="el-tap" at={apartAt + 2} level={-30} />
      <Sfx name="el-pencil" at={tenAt} level={-36} />
      <Sfx name="el-scratch" at={becomesAt + 6} level={-33} />
      <Sfx name="el-whoosh" at={testsIn} level={-38} />
      <Sfx name="el-scratch" at={tellAt + 4} level={-34} />
      <Sfx name="el-scratch" at={failsAt + 2} level={-32} />
      <Sfx name="el-whoosh" at={fixIn} level={-38} />
      <Sfx name="el-tap" at={allFailAt + 8} level={-32} />
      <Sfx name="el-tap" at={allPassAt + 8} level={-30} />
      <Sfx name="el-pencil" at={slotsAt} level={-36} />
      <Sfx name="el-scratch" at={nlognAt - 4} level={-36} />

      <Drift from={from} to={end}>
        <QuestionCard n={3} at={qAt - 4} textAt={textAt - 4} size={60} width={1300}>
          How do you review code an assistant wrote?
        </QuestionCard>
        <Ink at={strangerAt} dur={18} style={{ left: 96, top: y(232), ...body(36, true), color: INK, whiteSpace: "nowrap" }}>
          Like a pull request from a capable stranger.
        </Ink>
        <Spot id="be-code-review-clipboard" at={c1At} out={lastAt - 10} left={1690} top={122} width={116} height={165} />

        {/* ── The five checks ── */}
        <Checklist
          x={120}
          top={top}
          rowH={CHECK_ROW}
          out={fixIn - 4}
          items={[
            { label: "Does what was asked", at: c1At, badAt: apartAt + 4 },
            { label: "And nothing else", at: elseAt, okAt: touchesAt + 8 },
            { label: "Everything it uses exists", at: c2At, okAt: callsAt + 8 },
            { label: "Handles boundaries and error paths", at: c3At, badAt: breaksAt + 4 },
            {
              label: (
                <>
                  No accidental <M>O(n²)</M> loop or N+1 query
                </>
              ),
              at: c4At,
              okAt: passAt + 8,
            },
            { label: "Its tests fail without the change", at: c5At, badAt: tellAt + 4 },
            { label: "Then run it", at: runAt },
          ]}
        />

        {/* ── The diff as it arrived ── */}
        <FileTab x={LIST_X} top={tabTop} at={diffIn} out={fixIn - 4} on={[[diffIn, testsIn]]} name="intervals.py">
          +{LINES}
        </FileTab>
        <FileTab x={LIST_X + 290} top={tabTop} at={diffIn + 4} out={fixIn - 4} on={[[testsIn, fixIn]]} name="test_intervals.py">
          +{tests.length}
        </FileTab>
        <Note at={caughtAt} x={R_X} y={tabTop} out={testsIn}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>A review finds all three bugs</span>
        </Note>
        <DiffListing
          lines={fn}
          x={LIST_X}
          top={top}
          width={fnW}
          size={SIZE}
          at={diffIn}
          out={testsIn}
          marks={[
            { line: append, text: "append", at: callsAt + 4, out: passAt },
            { line: loop, at: passAt + 4, out: breaksAt },
            { line: loop, text: "in intervals", at: sortAt + 4, color: MARK_BAD },
            { line: compare, text: "<", at: strictAt + 6, color: MARK_BAD },
            { line: setEnd, at: setsAt + 4, color: MARK_BAD },
          ]}
        />

        {/* ── Touching intervals ── */}
        <Note at={closedAt} x={R_X} y={rTop} out={rOut}>
          <Pair name="In" value={REVIEW.touching.arg} />
        </Note>
        <NumberLine
          x={R_X + 20}
          y={rTop + 128}
          width={R_W - 40}
          from={0}
          to={4}
          ticks={[0, 1, 2, 3, 4]}
          at={closedAt + 4}
          out={rOut}
          segs={touchIn.map(([s, e], i) => ({ s, e, dy: 24 + i * 26, color: BAR, at: closedAt + 8 + i * 8 }))}
          points={[{ v: touchIn[1][0], dy: 37, at: shareAt + 4, r: 26 }]}
        />
        <Note at={mergeAt} x={R_X} y={rTop + 178} out={rOut}>
          <Pair name="Should be" value={REVIEW.fixed.touching.repr ?? ""} ink={OK_INK} />
        </Note>
        <Note at={apartAt} x={R_X} y={rTop + 232} out={rOut}>
          <Pair name="Returns" value={REVIEW.touching.repr ?? ""} ink={ACCENT_INK} />
        </Note>

        {/* ── A contained interval ── */}
        <Note at={tenAt} x={R_X} y={cTop} out={rOut}>
          <Pair name="In" value={REVIEW.contained.arg} />
        </Note>
        <NumberLine
          x={R_X + 20}
          y={cTop + 140}
          width={R_W - 40}
          from={0}
          to={11}
          ticks={[1, 2, 3, 10]}
          at={tenAt + 4}
          out={rOut}
          segs={[
            { s: containIn[0][0], e: containIn[0][1], dy: 52, color: BAR, at: tenAt + 8 },
            { s: containIn[1][0], e: containIn[1][1], dy: 24, color: BAR, at: tenAt + 16 },
            { s: containOut[0][1], e: containIn[0][1], dy: 52, color: ACCENT, at: becomesAt + 6, dashed: true, open: [true, false] },
          ]}
        />
        <Note at={shrankAt} x={R_X} y={cTop + 190} out={rOut}>
          <Pair name="Should be" value={REVIEW.fixed.contained.repr ?? ""} ink={OK_INK} />
        </Note>
        <Note at={becomesAt} x={R_X} y={cTop + 244} out={rOut}>
          <Pair name="Returns" value={REVIEW.contained.repr ?? ""} ink={ACCENT_INK} />
        </Note>
        <Note at={shrankAt + 8} x={R_X} y={cTop + 298} out={rOut}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <Mark at={shrankAt + 12} color={MARK_BAD}>
              The merge shrank it
            </Mark>
          </span>
        </Note>

        {/* ── The boundaries that pass, and no error hidden ── */}
        {[
          { at: emptyAt, call: REVIEW.empty, okAt: fineAt },
          { at: singleAt, call: REVIEW.single, okAt: fineAt + 4 },
        ].map((r, i) => (
          <Note key={i} at={r.at} x={LIST_X} y={fnBottom + 34 + i * 52} out={rOut}>
            <span style={{ display: "flex", gap: 28, alignItems: "center", whiteSpace: "nowrap" }}>
              <Pair name="In" value={r.call.arg} />
              <Pair name="Returns" value={r.call.repr ?? ""} ink={OK_INK} />
              <Verdict ok={r.call.ok} at={r.okAt} size={24} />
            </span>
          </Note>
        ))}
        <Note at={hidesAt} x={LIST_X} y={fnBottom + 138} out={rOut}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>No try or except: no error is hidden</span>
        </Note>

        {/* ── Its tests: this code, and a correct one ── */}
        <DiffListing
          lines={tests}
          x={LIST_X}
          top={top}
          width={testsW}
          size={SIZE}
          at={testsIn}
          wipe={false}
          out={fixIn - 4}
          marks={[1, 2, 3].map((k) => ({ line: testRow(ARRIVED.tests[1].name) + k, at: bugAt + 2 + k * 3, color: MARK_BAD }))}
        />
        {["This code", "Correct"].map((t, j) => (
          <Note key={t} at={firstAt - 4} x={verdictX[j] - 65} y={tabTop} out={fixIn - 4}>
            <span style={{ ...label(22, INK_SOFT), display: "inline-block", width: 130, textAlign: "center", whiteSpace: "nowrap" }}>{t}</span>
          </Note>
        ))}
        {ARRIVED.tests.map((t, i) => {
          const rowY = top + lineTop(testRow(t.name), SIZE) + 8;
          const onFix = REVIEW.assistantTestsOnFix.tests[i];
          const at0 = i === 0 ? firstAt + 4 : secondAt + 6;
          const at1 = i === 0 ? aliveAt + 4 : failsAt + 2;
          const gray = i === 0 ? tellAt : undefined;
          return (
            <React.Fragment key={t.name}>
              {[t.ok, onFix.ok].map((ok, j) => (
                <div key={j} style={{ position: "absolute", left: verdictX[j] - 14, top: rowY, opacity: (gray !== undefined ? 1 - 0.6 * ease(frame, gray, 12) : 1) * (1 - ease(frame, fixIn - 4, 10)) }}>
                  {frame >= (j ? at1 : at0) ? <Verdict ok={ok} at={j ? at1 : at0} size={28} gray={gray !== undefined && frame >= gray + 12} /> : null}
                </div>
              ))}
            </React.Fragment>
          );
        })}
        <Note at={tellAt} x={LIST_X} y={testsBottom + 28} out={fixIn - 4}>
          <span style={{ ...note(25, INK_SOFT), whiteSpace: "nowrap" }}>The first passes on both: it can’t tell them apart</span>
        </Note>
        <Note at={bugAt} x={LIST_X} y={testsBottom + 80} out={fixIn - 4}>
          <span style={{ ...note(25, INK), whiteSpace: "nowrap" }}>
            The second is <Mark at={bugAt + 6} color={MARK_BAD}>the bug, written down as a requirement</Mark>
          </span>
        </Note>

        {/* ── The fix, and the tests the review wanted ── */}
        <FileTab x={FIX_X} top={tabTop} at={fixIn} out={closeIn} name="intervals.py">
          <span style={{ color: OK_INK }}>+{added.length}</span> <span style={{ color: ACCENT_INK }}>−{fix.filter((l) => l.startsWith("-")).length}</span>
        </FileTab>
        <DiffListing
          lines={fix}
          x={FIX_X}
          top={top}
          width={fixW}
          size={SIZE}
          at={fixIn}
          wipe={false}
          signsAt={fixIn}
          out={closeIn}
          marks={[
            { line: added[0], text: "sorted(intervals)", at: sortInAt + 4, out: lteAt },
            { line: added[1], text: "<=", at: lteAt + 6, out: largerAt },
            { line: added[2], text: "max(merged[-1][1], end)", at: largerAt + 4, out: writeAt },
          ]}
        />
        {/* The closing: the function as it now reads. */}
        <FileTab x={FIX_X} top={tabTop} at={closeIn} name="intervals.py" />
        <DiffListing
          lines={FIXED}
          diff={false}
          x={FIX_X}
          top={top}
          width={fixW}
          size={SIZE}
          at={closeIn}
          wipe={false}
          marks={[{ line: sortedRow, text: "sorted(intervals)", at: addedAt + 4 }]}
        />
        {added.map((row, i) => (
          <Note key={row} at={(i === 0 ? assumptionAt : eachAt) + 4 + i * 4} x={FIX_X + fixW + 28} y={top + lineTop(row, SIZE) + 6} out={followAt - 6}>
            <Kind>{kinds[i]}</Kind>
          </Note>
        ))}
        <TestGrid
          x={SIDE_X}
          top={gridTop}
          rowH={gridRow}
          width={800}
          headAt={writeAt}
          out={followAt - 6}
          cols={[
            { title: "The assistant’s code", x: SIDE_X + 574 },
            { title: "The fix", x: SIDE_X + 750 },
          ]}
          rows={REVIEW.onAssistant.tests.map((t, i) => {
            const named = [undefined, unsortedAt, touchingAt, containedAt][i];
            return {
              name: <Code line={t.name} size={24} />,
              at: named ?? writeAt + 2,
              cells: [
                { ok: t.ok, at: (i === 0 ? allFailAt : allFailAt + 6 + i * 5) },
                { ok: REVIEW.onFix.tests[i].ok, at: allPassAt + 4 + i * 5 },
              ],
              markAt: i === 0 ? obviousAt + 4 : undefined,
            };
          })}
        />
        <Note at={obviousAt + 10} x={FIX_X + fixW + 28} y={top + lineTop(added[2] + 2, SIZE) + 6} out={followAt - 6}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>The obvious test touched none of them</span>
        </Note>

        {/* ── The follow-up: is the end inclusive? ── */}
        <Note at={pastIn} x={SIDE_X} y={top - 6} out={pastOut}>
          <span style={{ ...label(24, INK), whiteSpace: "nowrap" }}>
            Closed: <Py text={REVIEW.touching.arg} />
          </span>
        </Note>
        <NumberLine
          x={SIDE_X + 30}
          y={top + 116}
          width={560}
          from={0}
          to={4}
          ticks={[0, 1, 2, 3, 4]}
          at={pastIn + 2}
          out={pastOut}
          segs={touchIn.map(([s, e], i) => ({ s, e, dy: 24 + i * 26, color: BAR, at: pastIn + 6 + i * 6 }))}
          points={[{ v: touchIn[1][0], dy: 37, at: pastIn + 16, r: 26 }]}
        />
        <Note at={pastIn + 10} x={SIDE_X} y={top + 166} out={pastOut}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>Both hold 2: they touch</span>
        </Note>
        <Note at={slotsAt} x={SIDE_X} y={top + 262} out={pastOut}>
          <span style={{ ...label(24, INK), whiteSpace: "nowrap" }}>Half-open: booking slots</span>
        </Note>
        <NumberLine
          x={SIDE_X + 30}
          y={top + 384}
          width={560}
          from={8}
          to={12}
          ticks={[8, 9, 10, 11, 12]}
          at={slotsAt + 2}
          out={pastOut}
          segs={[
            { s: 9, e: 10, dy: 24, color: BAR, at: nineAt, open: [false, true] },
            { s: 10, e: 11, dy: 50, color: BAR, at: nineAt + 10, open: [false, true] },
          ]}
        />
        <Note at={overlapAt} x={SIDE_X} y={top + 434} out={pastOut}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>10 is in the second slot only: no overlap</span>
        </Note>
        <Note at={askAt} x={FIX_X} y={fixBottom + 44} out={pastOut}>
          <span style={{ ...note(28, INK), whiteSpace: "nowrap" }}>
            Ask: <Mark at={askAt + 8}>is the end inclusive?</Mark>
            <FadeIn at={writeDownAt}> Then write the answer down as a test.</FadeIn>
          </span>
        </Note>

        {/* ── What the sort costs ── */}
        <Note at={onePassAt} x={SIDE_X} y={costTop + 2}>
          <span style={{ ...note(28, INK), whiteSpace: "nowrap" }}>
            <span style={{ color: INK_SOFT }}>One pass</span>
            <FadeIn at={nlognAt - 2}>
              {" "}→{" "}
              <Mark at={nlognAt + 6}>
                <M>n log n</M>
              </Mark>
            </FadeIn>
          </span>
        </Note>
        <Note at={inOrderAt} x={SIDE_X} y={costTop + 78}>
          <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>
            Comparisons, <Num>{COST.n.toLocaleString("en-US")}</Num> intervals
          </span>
        </Note>
        {[
          { name: "Already in order", value: COST.inOrder, at: inOrderAt + 6, mark: closeAt + 2 },
          { name: "Shuffled", value: COST.shuffled, at: inOrderAt + 12 },
        ].map((r, i) => (
          <Note key={r.name} at={r.at} x={SIDE_X} y={costTop + 118 + i * 44}>
            <span style={{ display: "flex", alignItems: "baseline", whiteSpace: "nowrap", ...note(24, INK) }}>
              <span style={{ width: 230 }}>{r.name}</span>
              <span style={{ width: 80, textAlign: "right" }}>
                {r.mark === undefined ? <Num>{r.value.toLocaleString("en-US")}</Num> : (
                  // The highlight's margin is given back, so 999 stays right-aligned with the row below.
                  <span style={{ marginRight: "-0.14em" }}>
                    <Mark at={r.mark}>
                      <Num>{r.value.toLocaleString("en-US")}</Num>
                    </Mark>
                  </span>
                )}
              </span>
            </span>
          </Note>
        ))}
        <Note at={otherAt} x={SIDE_X} y={costTop + 250}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>Or require sorted input, and let callers sort?</span>
        </Note>
        <Note at={insideAt} x={SIDE_X} y={costTop + 298}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            A helper this small: <span style={{ color: OK_INK }}>sort inside</span>
          </span>
        </Note>
        <Note at={callerAt} x={SIDE_X} y={costTop + 346}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>The bug report came from a caller who didn’t</span>
        </Note>
        <NextLine at={nextAt} x={FIX_X} y={fixBottom + 40} width={1680}>
          algorithms as reasoning
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
