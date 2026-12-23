import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { Tick } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BAR, body, HAIRLINE, headline, INK, INK_SOFT, note, svgText, TABULAR } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { EDIT, GHOST, REFUND } from "./data";
import { colsOf, DataTable, Drift, geoOf, Headline, Mark, MARK_BAD, OK_INK, RIGHT, Strike, Svg, X0 } from "./parts";

/** Where the drawings start, right of the questions. */
const FIG_X = 860;
/** The night, midnight to eight. */
const HOURS = 8;
const hourX = (t: number) => FIG_X + 24 + (t / HOURS) * (RIGHT - FIG_X - 48);

/** A settled choice: what is enough, ticked, and what it rules out, struck. */
const Verdict: React.FC<{ x: number; top: number; yes: string; yesAt: number; no: string; noAt: number }> = ({ x, top, yes, yesAt, no, noAt }) => (
  <div style={{ position: "absolute", left: x, top, display: "flex", gap: 56 }}>
    <Ink at={yesAt} style={{ position: "relative", display: "flex", gap: 12, alignItems: "center", ...note(28, OK_INK), whiteSpace: "nowrap" }}>
      <Tick at={yesAt + 2} size={24} />
      {yes}
    </Ink>
    <Ink at={noAt - 12} style={{ position: "relative", ...note(28, INK_SOFT), whiteSpace: "nowrap" }}>
      <Strike at={noAt + 4}>{no}</Strike>
    </Ink>
  </div>
);

/**
 * The three questions, each with the answer finance would give and what that
 * settles: seven in the morning rules out streaming, two hundred megabytes
 * rules out a cluster. The third settles nothing. A refund, an edit and a
 * delete change three real orders, and the other two answers step back.
 */
export const AskScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("ask").from;
  const whoAt = n.word("ask-who", "Who reads this");
  const financeAt = n.word("ask-who", "Finance, by seven");
  const onceAt = n.word("ask-who", "once a night");
  const streamAt = n.word("ask-who", "streaming buys you nothing");
  const bigAt = n.word("ask-big", "How big is it");
  const ordersAt = n.word("ask-big", "Two hundred thousand orders");
  const kbAt = n.word("ask-big", "about a kilobyte each");
  const mbAt = n.word("ask-big", "two hundred megabytes a night");
  const machineAt = n.word("ask-big", "one machine");
  const clusterAt = n.word("ask-big", "no cluster");
  const changeAt = n.word("ask-change", "And can an order change");
  const canAt = n.word("ask-change", "It can");
  const refundAt = n.word("ask-change", "Customers get refunds");
  const editAt = n.word("ask-change", "support edits orders");
  const deleteAt = n.word("ask-change", "somebody deletes one");
  const lastAt = n.word("ask-test", "That last answer");
  const end = n.beat("ask-test").to;

  const R1 = y(285);
  const R2 = y(462);
  const R3 = y(648);
  const back = 1 - ease(frame, lastAt, 16) * 0.68;
  const axisY = R1 + 62;

  const table = { cols: REFUND.cols, rows: [REFUND.warehouse[0], EDIT[0], GHOST] };
  const g = geoOf(table, FIG_X, R3, h, { bodySize: 24, headH: 42, rowH: 50, extra: [REFUND.app] });
  const mid = (i: number) => g.rowTop(i) + h(50) / 2 - 16;

  const question = (at: number, top: number, text: React.ReactNode, opacity: number) => (
    <Ink at={at} dur={22} style={{ left: X0, top, ...body(40), color: INK, whiteSpace: "nowrap", opacity }}>
      {text}
    </Ink>
  );

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={whoAt} level={-34} />
      <Sfx name="el-tap" at={bigAt} level={-34} />
      <Sfx name="el-tap" at={refundAt} level={-33} />
      <Sfx name="el-tap" at={editAt} level={-33} />
      <Sfx name="el-scratch" at={deleteAt + 2} level={-31} />
      <Drift from={from} to={end + 30}>
        <Headline at={from - 4} lead="Before you answer, ask" turn="three things." turnAt={n.word("ask", "three things") - 4} size={72} />

        {/* Who reads it, and by when. */}
        {question(whoAt, R1, "Who reads it, and by when?", back)}
        <Ink at={financeAt} style={{ left: X0, top: R1 + 58, ...note(28, INK_SOFT), opacity: back, whiteSpace: "nowrap" }}>
          Finance, by 7:00 in the morning
        </Ink>
        <Svg opacity={back}>
          <line x1={hourX(0)} y1={axisY} x2={hourX(0) + (hourX(HOURS) - hourX(0)) * ease(frame, whoAt + 8, 30)} y2={axisY} stroke={HAIRLINE} strokeWidth={2} />
          {Array.from({ length: HOURS + 1 }, (_, t) => (
            <line key={t} x1={hourX(t)} y1={axisY - 6} x2={hourX(t)} y2={axisY + 6} stroke={HAIRLINE} strokeWidth={2} opacity={ease(frame, whoAt + 10 + t * 3, 8)} />
          ))}
          <text x={hourX(0)} y={axisY + 36} textAnchor="middle" style={svgText(note(22, INK_SOFT))} opacity={ease(frame, whoAt + 12, 10)}>
            midnight
          </text>
          <circle cx={hourX(7)} cy={axisY} r={11 * ease(frame, financeAt + 8, 10)} fill={INK} />
          <text x={hourX(7)} y={axisY - 24} textAnchor="middle" style={svgText(note(24, INK))} opacity={ease(frame, financeAt + 8, 10)}>
            Finance reads, 7:00
          </text>
          <circle cx={hourX(2)} cy={axisY} r={11 * ease(frame, onceAt, 10)} fill={BAR} />
          <text x={hourX(2)} y={axisY - 24} textAnchor="middle" style={svgText(note(24, INK))} opacity={ease(frame, onceAt, 10)}>
            One load, 2:00
          </text>
        </Svg>
        <div style={{ opacity: back }}>
          <Verdict x={FIG_X + 24} top={axisY + 58} yes="Once a night" yesAt={onceAt + 4} no="Streaming" noAt={streamAt} />
        </div>

        {/* How big it is. */}
        {question(bigAt, R2, "How big is it?", back)}
        <Ink at={ordersAt} style={{ left: X0, top: R2 + 58, ...note(28, INK_SOFT), opacity: back, whiteSpace: "nowrap" }}>
          200,000 orders a day, about 1 KB each
        </Ink>
        <div style={{ position: "absolute", left: FIG_X + 24, top: R2 - 6, display: "flex", gap: 22, alignItems: "baseline", ...headline(54), ...TABULAR, opacity: back }}>
          <Ink at={ordersAt} style={{ position: "relative", whiteSpace: "nowrap" }}>
            200,000
          </Ink>
          <Ink at={kbAt} style={{ position: "relative", whiteSpace: "nowrap" }}>
            × 1 KB
          </Ink>
          <Ink at={mbAt} style={{ position: "relative", whiteSpace: "nowrap" }}>
            = 200 MB a night
          </Ink>
        </div>
        <div style={{ opacity: back }}>
          <Verdict x={FIG_X + 24} top={R2 + 76} yes="One machine" yesAt={machineAt} no="Cluster" noAt={clusterAt} />
        </div>

        {/* Whether an order can change: the answer that settles nothing yet. */}
        {question(
          changeAt,
          R3,
          <>
            Can an order <Mark at={lastAt}>change</Mark> after
            <br />
            it's written?
          </>,
          1,
        )}
        <Ink at={canAt} style={{ left: X0, top: R3 + 112, ...note(28, ACCENT_INK), whiteSpace: "nowrap" }}>
          It can, three ways
        </Ink>
        <DataTable
          g={g}
          cols={colsOf(table)}
          at={changeAt + 8}
          rows={[
            { cells: table.rows[0], at: changeAt + 12 },
            { cells: table.rows[1], at: changeAt + 17 },
            { cells: table.rows[2], at: changeAt + 22, strikeAt: deleteAt + 2 },
          ]}
          swaps={[
            { row: 0, col: 1, at: refundAt + 8, value: REFUND.app[1] },
            { row: 0, col: 3, at: refundAt + 14, value: REFUND.app[3] },
            { row: 1, col: 2, at: editAt + 8, value: EDIT[1][2] },
            { row: 1, col: 3, at: editAt + 14, value: EDIT[1][3] },
          ]}
          marks={[
            { row: 0, col: 1, at: refundAt + 8, color: MARK_BAD },
            { row: 1, col: 2, at: editAt + 8, color: MARK_BAD },
          ]}
        />
        {(
          [
            ["Refunded", refundAt],
            ["Edited", editAt],
            ["Deleted", deleteAt],
          ] as const
        ).map(([text, at], i) => (
          <Ink key={text} at={at + 6} style={{ left: g.right + 28, top: mid(i), ...note(24, ACCENT_INK), whiteSpace: "nowrap" }}>
            {text}
          </Ink>
        ))}
      </Drift>
    </AbsoluteFill>
  );
};
