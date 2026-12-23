import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QMono, QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BLUE_INK, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { RATE } from "./data";
import { CODE, colsOf, DataTable, Drift, ErrorBox, geoOf, lineOf, Listing, listingHeight, MARK_BAD, MARK_OK, ROWS, rowsAt, Strike, X0 } from "./parts";

const TOP = 300;
/** Every version of the query sits on paper of one width. */
const SQL_W = 910;
const DATA_X = 1130;

/**
 * Question 3, on the page's funnel. Right: its first six variants as data,
 * two with no sessions. Left, in Postgres, the engine the page's blocks run:
 * the bare division, refused with "ERROR: division by zero"; then the same
 * query with NULLIF, where the error was, and its result with C and F null
 * (and why a COALESCE to zero would lie). Then integer division, 0 for A and
 * B until the query's own line gains its * 1.0. Every version breaks its
 * lines alike, so only the rate's line changes from one to the next.
 */
export const RateScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("rate").from;
  const qAt = n.word("rate", "Question");
  const textAt = n.word("rate", "How do you compute a rate");
  const fourAt = n.word("rate-none", "Four variants");
  const pgAt = n.word("rate-error", "In Postgres, dividing by that zero");
  const errorAt = n.word("rate-error", "is an error");
  const wrapAt = n.word("rate-nullif", "Wrap the denominator");
  const nullAt = n.word("rate-nullif", "turns a zero into a null");
  const cAt = n.word("rate-nullif", "variant C gets a null rate");
  const coalesceAt = n.word("rate-coalesce", "don't patch it with coalesce");
  const intAt = n.word("rate-int", "Then watch integer division");
  const aAt = n.word("rate-int", "a hundred twenty conversions");
  const thousandAt = n.word("rate-int", "a thousand sessions");
  const zeroAt = n.word("rate-int", "is zero");
  const multAt = n.word("rate-int", "Multiply by one point oh first");
  const twelveAt = n.word("rate-int", "point one two");
  const end = n.beat("cohort-in").to;

  // ── Right: the page's funnel, its first six variants ──
  const F = RATE.funnel;
  const sessions = F.cols.indexOf("sessions");
  const conversions = F.cols.indexOf("conversions");
  const empty = F.rows.flatMap((r, i) => (Number(r[sessions]) === 0 ? [i] : []));
  const fg = geoOf(F, DATA_X, y(TOP) + h(40), h, ROWS);

  // ── Left: Postgres, the bare division, then NULLIF where the error was ──
  const pgTop = y(TOP) + h(40);
  const P = RATE.pgFixed;
  const pRate = P.cols.indexOf("rate");
  const pNulls = P.rows.flatMap((r, i) => (r[pRate] === "null" ? [i] : []));
  const pg = geoOf(P, X0, pgTop + listingHeight(P.lines.length, CODE) + h(18), h, ROWS);

  // ── Left, last: integer division ──
  const T = RATE.pgTruncated;
  const W = RATE.pgWidened;
  const rateLine = lineOf(T.lines, "AS rate");
  const tTop = pgTop + listingHeight(T.lines.length, CODE) + h(18);
  const tg = geoOf(T, X0, tTop, h, { ...ROWS, extra: W.rows });

  return (
    <AbsoluteFill>
      <Sfx name="el-scratch" at={errorAt + 2} level={-32} />
      <Sfx name="el-pencil" at={wrapAt + 6} level={-34} />
      <Sfx name="el-pop" at={cAt + 4} level={-32} />
      <Sfx name="el-scratch" at={zeroAt + 2} level={-32} />
      <Sfx name="el-pop" at={twelveAt} level={-32} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={3} at={qAt - 4} textAt={textAt - 4} size={60}>
          How do you compute a rate without dividing by zero?
        </QuestionCard>

        {/* ── Right: the data ── */}
        <div style={{ position: "absolute", left: DATA_X, top: y(TOP), ...label(22, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, fourAt - 4, 12) }}>
          The funnel: {RATE.noSessions} of {RATE.variants} variants have no sessions
        </div>
        <DataTable
          g={fg}
          cols={colsOf(F, { sessions: { ink: BLUE_INK }, conversions: { ink: BLUE_INK } })}
          at={fourAt - 2}
          rows={rowsAt(F.rows, fourAt + 2)}
          marks={[
            ...empty.map((row, k) => ({ row, col: sessions, at: fourAt + 14 + k * 4, out: intAt, color: MARK_BAD })),
            { row: 0, col: conversions, at: aAt + 2 },
            { row: 0, col: sessions, at: thousandAt + 2 },
          ]}
        />

        {/* ── Left: Postgres ── */}
        <div style={{ position: "absolute", left: X0, top: y(TOP), ...label(22, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, pgAt - 4, 12) }}>
          The same table, in Postgres
        </div>
        <Listing lines={RATE.pgBare.lines} x={X0} top={pgTop} width={SQL_W} size={CODE} at={pgAt - 2} out={wrapAt - 2} marks={[{ line: lineOf(RATE.pgBare.lines, "AS rate"), at: pgAt + 8 }]} />
        <ErrorBox
          x={X0}
          top={pgTop + listingHeight(RATE.pgBare.lines.length, CODE) + h(18)}
          width={SQL_W}
          at={errorAt - 2}
          out={wrapAt - 2}
          kind={RATE.pgBare.kind}
          message={RATE.pgBare.message}
          size={CODE}
        />
        {/* The fix, where the error was: NULLIF, and the query runs. */}
        <Listing
          lines={P.lines}
          x={X0}
          top={pgTop}
          width={SQL_W}
          size={CODE}
          at={wrapAt}
          out={intAt}
          marks={[{ line: lineOf(P.lines, "NULLIF"), at: wrapAt + 8, color: MARK_OK }]}
        />
        <DataTable
          g={pg}
          cols={colsOf(P, { rate: { ink: BLUE_INK } })}
          at={nullAt - 2}
          out={intAt}
          rows={rowsAt(P.rows, nullAt + 2)}
          marks={pNulls.map((row, k) => ({ row, col: pRate, at: cAt + 4 + k * 4, color: MARK_OK }))}
        />
        <Note at={coalesceAt} x={pg.right + 40} y={pg.rowTop(2)} out={intAt}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            <Strike at={coalesceAt + 10} top="0.68em">
              <QMono>COALESCE(rate, 0)</QMono>
            </Strike>
            <br />
            C has no rate, not a rate of 0
          </span>
        </Note>

        <Listing
          lines={T.lines}
          x={X0}
          top={pgTop}
          width={SQL_W}
          size={CODE}
          at={intAt + 2}
          marks={[
            { line: rateLine, at: zeroAt - 6, out: multAt - 8, color: MARK_BAD },
            { line: rateLine, at: multAt, color: MARK_OK },
          ]}
          swaps={[{ line: rateLine, at: multAt, text: W.lines[rateLine] }]}
        />
        <DataTable
          g={tg}
          cols={colsOf(T, { rate: { ink: BLUE_INK } })}
          at={intAt + 6}
          rows={rowsAt(T.rows, intAt + 10, 3)}
          marks={T.rows.flatMap((_, row) => [
            { row, col: 1, at: zeroAt + row * 3, out: twelveAt, color: MARK_BAD },
            { row, col: 1, at: twelveAt + row * 3, color: MARK_OK },
          ])}
          // A swap's color is the new value's ink, not a band. The new value
          // lands as the narration says it.
          swaps={T.rows.map((_, row) => ({ row, col: 1, at: twelveAt + row * 3, value: W.rows[row][1], color: INK }))}
        />
        <Note at={zeroAt + 2} x={tg.right + 40} y={tg.rowTop(0) + h(8)} out={multAt}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            120 / 1000 <span style={{ color: ACCENT_INK }}>truncates to 0</span>
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};

