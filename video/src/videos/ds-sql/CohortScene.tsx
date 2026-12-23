import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, INK, INK_SOFT, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { CohortGrid, cohortGridWidth } from "./CohortGrid";
import { COHORT } from "./data";
import { CODE, colsOf, DataTable, Drift, geoOf, lineOf, Listing, listingHeight, MARK_OK, QMono, ROWS, rowsAt, TableName, X0 } from "./parts";

const TOP = 300;
/** The two CTEs, as wide as the month offset's first line (72 characters). */
const CTE_X = 500;
const CTE_W = 1090;
/** Between a CTE and the note beside it. */
const NOTE_GAP = 36;
/** The final SELECT, right of the counts it returns. */
const COUNT_X = 700;
const COUNT_W = 990;
/** The shares: the grid at the left margin, its SELECT beside it. */
const CELL = 150;
const CELL_H = 80;
const GRID_TOP = 360;
const SHARE_W = 870;

/**
 * Question 4, on the video's own activity log. A few of its rows; then the
 * page's cohort query a step at a time, each step's lines up only while they
 * are talked about: the CTE that finds each user's cohort, the CTE that
 * labels every event with its month offset (built from the year and month
 * parts: Postgres has no month-difference function), and the SELECT that
 * counts per cohort and offset, beside what it returns, with January's 8, 6,
 * 4, 3 picked out. Last, those counts as shares of each cohort's month zero
 * (one more SELECT, FIRST_VALUE picking month 0), which is the opening's
 * chart again, its outline drawn as the narration says why the newest
 * cohorts are the shortest rows.
 */
export const CohortScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("cohort").from;
  const qAt = n.word("cohort", "Question");
  const textAt = n.word("cohort", "How do you write a cohort retention query");
  const logAt = n.word("cohort-log", "Here's a made-up activity log");
  const earliestAt = n.word("cohort-month", "Take each user's earliest month");
  const cohortAt = n.word("cohort-month", "that's their cohort");
  const labelAt = n.word("cohort-month", "label every event");
  const countAt = n.word("cohort-count", "Count distinct users");
  const eightAt = n.word("cohort-count", "eight users");
  const sixAt = n.word("cohort-count", "then six");
  const divideAt = n.word("cohort-rate", "Divide each count");
  const zeroAt = n.word("cohort-rate", "the cohort's month zero");
  const sharesAt = n.word("cohort-rate", "the counts become shares");
  const pctAt = [
    n.word("cohort-rate", "a hundred"),
    n.word("cohort-rate", "seventy-five"),
    n.word("cohort-rate", "fifty"),
    n.word("cohort-rate", "thirty-eight percent"),
  ];
  const stairAt = n.word("cohort-stair", "the newest cohorts are the shortest");
  const fewestAt = n.word("cohort-stair", "the fewest months");
  const end = n.beat("session-in").to;

  const sample = COHORT.sample;
  const sg = geoOf(sample, X0, y(TOP), h, { rowH: 44 });
  const P = COHORT.page;
  const pg = geoOf(P, X0, y(TOP), h, ROWS);
  const cohortCol = P.cols.indexOf("cohort");
  const retained = P.cols.indexOf("retained");
  const january = P.rows.flatMap((r, i) => (r[cohortCol] === P.rows[0][cohortCol] ? [i] : []));
  // The page's query, cut where each step ends.
  const firstEnd = lineOf(P.lines, "),") + 1;
  const labelEnd = P.lines.indexOf(")") + 1;
  const seenLines = P.lines.slice(0, firstEnd);
  const labelLines = P.lines.slice(firstEnd, labelEnd);
  const countLines = ["WITH first_seen AS (…), labeled AS (…)", ...P.lines.slice(labelEnd)];
  const labelTop = y(TOP) + listingHeight(seenLines.length, CODE) + h(16);
  // The step that turns counts into shares, the last SELECT of the same
  // query carried one CTE further (counts): FIRST_VALUE is month 0.
  const S = COHORT.shares.lines;
  const shareLines = S.slice(lineOf(S, "SELECT cohort, month_offset, retained,"), lineOf(S, "FROM counts") + 1);
  const shareX = X0 + cohortGridWidth(CELL) + 88;
  // The four counts are spoken in a row: eight, then six, four and three.
  const countMarkAt = (k: number) => (k === 0 ? eightAt + 2 : sixAt + 2 + (k - 1) * 9);

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={earliestAt + 6} level={-34} />
      <Sfx name="el-pencil" at={labelAt + 6} level={-34} />
      {january.map((_, k) => (
        <Sfx key={k} name="el-tap" at={countMarkAt(k)} level={-34} />
      ))}
      <Sfx name="el-sprinkle" at={sharesAt} level={-34} />
      <Sfx name="el-pencil" at={stairAt + 2} level={-34} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={4} at={qAt - 4} textAt={textAt - 4} size={60}>
          How do you write a cohort retention query?
        </QuestionCard>

        {/* ── The log ── */}
        <TableName g={sg} at={logAt} out={countAt}>
          activity
        </TableName>
        <DataTable g={sg} cols={colsOf(sample, { user_id: { ink: BLUE_INK } })} at={logAt} out={countAt} rows={rowsAt(sample.rows, logAt + 4)} />
        <Note at={logAt + 10} x={X0} y={sg.rowTop(sample.rows.length) + h(14)} out={countAt}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
            The first 6 of {COHORT.events} events
            <br />
            from {COHORT.users} made-up users
          </span>
        </Note>

        {/* ── The page's query ── */}
        <Listing
          lines={seenLines}
          x={CTE_X}
          top={y(TOP)}
          width={CTE_W}
          size={CODE}
          at={earliestAt - 4}
          out={countAt}
          marks={[{ line: lineOf(seenLines, "MIN(event_date)"), at: earliestAt + 4 }]}
        />
        <Note at={cohortAt + 2} x={CTE_X + CTE_W + NOTE_GAP} y={y(TOP) + h(38)} out={countAt}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            Each user’s
            <br />
            cohort month
          </span>
        </Note>
        <Listing
          lines={labelLines}
          x={CTE_X}
          top={labelTop}
          width={CTE_W}
          size={CODE}
          at={labelAt - 6}
          out={countAt}
          marks={labelLines.flatMap((l, i) => (l.includes("EXTRACT(") ? [i] : [])).map((line, k) => ({ line, at: labelAt + 12 + k * 4 }))}
        />
        <Note at={labelAt + 24} x={CTE_X + CTE_W + NOTE_GAP} y={labelTop + h(110)} out={countAt}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            Months since
            <br />
            that cohort
          </span>
        </Note>
        <Listing
          lines={countLines}
          x={COUNT_X}
          top={y(TOP)}
          width={COUNT_W}
          size={CODE}
          at={countAt + 2}
          out={divideAt}
          marks={[{ line: lineOf(countLines, "COUNT(DISTINCT user_id)"), at: countAt + 10, color: MARK_OK }]}
        />

        {/* ── Counts per cohort and offset ── */}
        <DataTable
          g={pg}
          cols={colsOf(P, { retained: { ink: BLUE_INK } })}
          at={countAt}
          out={divideAt + 6}
          rows={rowsAt(P.rows, countAt + 4, 2)}
          bands={[{ row: 0, at: eightAt - 4, color: MARK_OK }]}
          marks={january.map((row, k) => ({ row, col: retained, at: countMarkAt(k) }))}
        />

        {/* ── As shares: the opening's chart ── */}
        <div
          style={{
            position: "absolute",
            left: shareX,
            top: y(GRID_TOP) - h(46),
            ...note(26, INK),
            whiteSpace: "nowrap",
            opacity: ease(frame, divideAt + 2, 12),
          }}
        >
          <QMono>retained</QMono> ÷ the cohort&rsquo;s month 0
        </div>
        <CohortGrid
          x={X0}
          top={y(GRID_TOP)}
          cell={CELL}
          cellH={h(CELL_H)}
          at={divideAt + 4}
          fill={(r, c) => (r === 0 ? pctAt[c] : sharesAt + c * 6 + r * 3)}
          rowMark={{ row: 0, at: pctAt[0] - 4 }}
          stairAt={stairAt}
          blankNote={{ at: fewestAt, text: "not reached yet" }}
        />
        <Listing
          lines={shareLines}
          x={shareX}
          top={y(GRID_TOP)}
          width={SHARE_W}
          size={CODE}
          at={divideAt + 6}
          marks={[{ line: lineOf(shareLines, "FIRST_VALUE(retained)"), at: zeroAt + 2 }]}
        />
      </Drift>
    </AbsoluteFill>
  );
};
