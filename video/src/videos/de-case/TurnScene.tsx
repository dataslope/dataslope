import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, body, INK, INK_SOFT, label, note, svgText } from "../../editorial/style";
import { Badge, ColumnRule, Ink } from "../../editorial/ui";
import { ds } from "../../theme/brand";
import { MONO, SANS } from "../../theme/fonts";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { clock, CUT, GHOST, MISSING, money, REFUND } from "./data";
import { Arrow, colsOf, DataTable, Drift, DRIFT_ORIGIN, geoOf, Headline, MARK_OK, NightsTable, NoRows, pulse, RIGHT, Svg, TableName, X0 } from "./parts";

// ── The save in flight ──────────────────────────────────────────────────────

/** Seconds from the load at 2:00:00, across the whole page. */
const T_MIN = -7.5;
const T_MAX = 7.5;
const px = (t: number) => X0 + ((t - T_MIN) / (T_MAX - T_MIN)) * (RIGHT - X0);
const { loaded: LOADED, mark: MARK_T, lost: LOST, ahead: AHEAD } = CUT;
const LANES = [...LOADED, ...AHEAD];

/**
 * The turn. The two faults on screen are easy to fix, and fixing them leaves
 * the warehouse short by three orders. The rest of the scene follows one of
 * them across the full width of the page, on a clock that runs from seven
 * seconds before the load: its save begins and is stamped, the load goes by,
 * the save finishes; an order stamped later becomes the load's latest change;
 * and every later night reads from there on. Every bar is a save from the
 * run, to scale.
 */
export const TurnScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("turn").from;
  const mergeAt = n.word("turn", "Merge on the order id");
  const updatesAt = n.word("turn", "a change updates the row");
  const markAt = n.word("turn", "mark the deleted orders");
  const runAt = n.word("turn-gap", "Run the same three nights");
  const shortAt = n.word("turn-gap", "forty-one dollars");
  const threeAt = n.word("turn-gap", "Three orders never arrived");

  const hereAt = n.word("turn-save", "Here's one");
  const stampAt = n.word("turn-save", "The app stamps an order");
  const beginsAt = n.word("turn-save", "when its save begins");
  const fiveAt = n.word("turn-save", "five seconds before");
  const loadAt = n.word("turn-save", "the load");
  const finishedAt = n.word("turn-save", "It finished");
  const afterAt = n.word("turn-save", "five seconds after");
  const untilAt = n.word("turn-save", "Until then");
  const withoutAt = n.word("turn-mark", "went by without it");
  const pickAt = n.word("turn-mark", "it did pick up");
  const laterAt = n.word("turn-mark", "three seconds later");
  const becameAt = n.word("turn-mark", "its latest change");
  const everyAt = n.word("turn-never", "Every later night");
  const behindAt = n.word("turn-never", "this order is behind it");
  const neverAt = n.word("turn-never", "never read again");
  const doubledAt = n.word("turn-blind", "A doubled order");
  const findAt = n.word("turn-blind", "you can find");
  const missingAt = n.word("turn-blind", "A missing one");
  const nothingAt = n.word("turn-blind", "nothing there");
  const end = n.beat("turn-blind").to;
  const lineOut = doubledAt - 8;

  // The two fixes, on the rows from the run.
  const fixes = { cols: REFUND.cols, rows: [...REFUND.warehouse, GHOST] };
  const fixG = geoOf(fixes, X0, y(350), h, { bodySize: 28, headSize: 23, headH: 50, rowH: 72, extra: [[GHOST[0], "deleted", GHOST[2], GHOST[3]]] });
  const phase1 = hereAt - 10;
  const missTable = { cols: ["order_id", "amount"], rows: MISSING.map((m) => [String(m.id), m.amount]) };
  const missG = geoOf(missTable, 1330, y(640), h, { bodySize: 28, headSize: 22, headH: 46, rowH: 54 });

  // The clock: narration time to seconds from the load.
  const now = interpolate(
    frame,
    [hereAt - 6, beginsAt + 6, fiveAt, loadAt + 8, finishedAt, afterAt + 14, untilAt + 40],
    [T_MIN, LOST.began, LOST.began + 0.9, 0, 0.5, LOST.committed, T_MAX],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const width = (began: number, committed: number) => Math.max(0, px(Math.min(committed, now)) - px(began));
  const redY = y(408);
  const RED_H = 44;
  const lanesTop = y(500);
  const pitch = h(14.4);
  const laneY = (i: number) => lanesTop + i * pitch;
  const axisY = y(796);
  const markLane = LANES.findIndex((s) => s.began === MARK_T);
  const loadedP = ease(frame, pickAt, 18);
  const readP = ease(frame, everyAt + 6, 40);
  const finished = now >= LOST.committed;

  const ask = (id: string) => (
    <span style={{ fontFamily: MONO, fontSize: 26, color: INK }}>WHERE order_id = {id}</span>
  );
  const found = { cols: REFUND.cols, rows: REFUND.warehouse };
  const foundG = geoOf(found, X0, y(470), h, { bodySize: 26, headSize: 22, headH: 46, rowH: 58 });

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={updatesAt} level={-33} />
      <Sfx name="el-tap" at={beginsAt} level={-31} />
      <Sfx name="el-whoosh" at={loadAt - 4} level={-33} />
      <Sfx name="el-tap" at={afterAt + 12} level={-32} />
      <Sfx name="el-tap" at={becameAt} level={-31} />
      <Sfx name="el-whoosh" at={everyAt + 6} level={-33} />
      <Drift from={from} to={phase1 + 20} scale={0.02} origin={DRIFT_ORIGIN}>
        {/* The two easy fixes, and what is left. */}
        <Headline at={from - 4} out={phase1} lead="Fix those two," turn="and stop?" turnAt={n.word("turn", "and stop") - 4} size={72} />
        <TableName g={fixG} at={from + 4} out={phase1}>
          The warehouse
        </TableName>
        <DataTable
          g={fixG}
          cols={colsOf(fixes)}
          at={from + 4}
          out={phase1}
          rows={[
            { cells: fixes.rows[0], at: from + 8, strikeAt: updatesAt, collapseAt: updatesAt + 20 },
            { cells: fixes.rows[1], at: from + 13 },
            { cells: fixes.rows[2], at: from + 18 },
          ]}
          swaps={[{ row: 2, col: 1, at: markAt + 6, value: "deleted" }]}
          marks={[
            { row: 1, col: 1, at: updatesAt + 12, color: MARK_OK },
            { row: 2, col: 1, at: markAt + 6, color: MARK_OK },
          ]}
        />
        {(
          [
            ["Merge on the order id", "One row an order, updated in place", mergeAt],
            ["Mark the deleted orders", "The row stays, and stops counting", markAt],
          ] as const
        ).map(([title, sub, at], i) => (
          <React.Fragment key={title}>
            <Ink at={at} out={phase1} style={{ left: 1130, top: y(330) + i * h(124), ...body(36), color: INK, whiteSpace: "nowrap" }}>
              {title}
            </Ink>
            <Ink at={at + 14} out={phase1} style={{ left: 1130, top: y(330) + i * h(124) + 52, ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
              {sub}
            </Ink>
          </React.Fragment>
        ))}
        <NightsTable job="merge" x={X0} top={y(640)} size={28} rowH={h(54)} rowAt={[runAt, runAt + 9, runAt + 18]} warehouseAt={runAt + 26} diffAt={shortAt - 8} out={phase1} />
        <Ink at={runAt} out={phase1} style={{ left: X0, top: y(640) - 38, ...label(22, INK), whiteSpace: "nowrap" }}>
          What customers paid
        </Ink>
        <TableName g={missG} at={threeAt} out={phase1}>
          Never arrived
        </TableName>
        <DataTable g={missG} cols={colsOf(missTable)} at={threeAt} out={phase1} rows={missTable.rows.map((cells, i) => ({ cells, at: threeAt + 4 + i * 7 }))} />
      </Drift>

      {/* One of the three, across the load. */}
      <Drift from={hereAt} to={lineOut + 20} scale={0.012} origin={DRIFT_ORIGIN}>
        <Headline at={hereAt - 2} out={lineOut} lead={`Order ${LOST.id},`} turn="saved across the load" turnAt={hereAt + 8} size={66} />
        <Svg opacity={1 - ease(frame, lineOut, 10)}>
          {/* The axis and its clock. */}
          <line x1={px(T_MIN)} y1={axisY} x2={px(T_MIN) + (px(T_MAX) - px(T_MIN)) * ease(frame, hereAt - 4, 26)} y2={axisY} stroke={INK} strokeWidth={2} />
          {[-6, -3, 0, 3, 6].map((t, i) => (
            <g key={t} opacity={ease(frame, hereAt + 4 + i * 6, 10)}>
              <line x1={px(t)} y1={axisY} x2={px(t)} y2={axisY + 9} stroke={INK} strokeWidth={2} />
              <text x={px(t)} y={axisY + 36} textAnchor="middle" style={svgText(note(22, INK_SOFT))}>
                {clock(t)}
              </text>
            </g>
          ))}

          {/* Every other save of those seconds: gray, then blue once loaded. */}
          {LANES.map((s, i) => {
            const late = s.committed > 0;
            const on = late ? ease(frame, everyAt + 18, 12) : loadedP;
            return (
              <g key={s.id}>
                <rect x={px(s.began)} y={laneY(i)} width={width(s.began, s.committed)} height={8} rx={3} fill={ds("gray", 300)} />
                <rect x={px(s.began)} y={laneY(i)} width={width(s.began, s.committed)} height={8} rx={3} fill={BAR} opacity={on} />
              </g>
            );
          })}

          {/* The order that is lost, stamped at its left end. */}
          <g opacity={ease(frame, beginsAt, 6)}>
            <line x1={px(LOST.began)} y1={redY + RED_H} x2={px(LOST.began)} y2={redY + RED_H + (axisY + h(84) - redY - RED_H) * ease(frame, behindAt, 18)} stroke={ACCENT} strokeWidth={2.4} strokeDasharray="7 7" />
            <rect
              x={px(LOST.began)}
              y={redY}
              width={Math.max(6, width(LOST.began, LOST.committed))}
              height={RED_H}
              rx={6}
              fill={`color-mix(in srgb, ${ACCENT} ${finished ? 100 : 22}%, var(--ds-white))`}
              stroke={ACCENT}
              strokeWidth={2.4}
            />
            <rect x={px(LOST.began) - 5} y={redY - 10} width={10} height={RED_H + 20} rx={4} fill={ACCENT} />
          </g>

          {/* The load, and what it took for its latest change. */}
          <line x1={px(0)} y1={y(306)} x2={px(0)} y2={y(306) + (axisY - y(306)) * ease(frame, loadAt - 2, 14)} stroke={INK} strokeWidth={3 + 4 * pulse(frame, withoutAt, 24)} />
          <rect x={px(MARK_T) - 4} y={laneY(markLane) - 6} width={8} height={20} rx={3} fill={BLUE_INK} opacity={ease(frame, laterAt - 10, 8)} />
          <line x1={px(MARK_T)} y1={laneY(markLane)} x2={px(MARK_T)} y2={laneY(markLane) + (axisY + h(84) - laneY(markLane)) * ease(frame, becameAt - 4, 14)} stroke={BAR} strokeWidth={4} />
          {/* What every later night reads. */}
          <rect x={px(MARK_T)} y={axisY + h(48)} width={(px(T_MAX) - px(MARK_T)) * readP} height={h(36)} fill={BAR} opacity={0.18} />
        </Svg>
        <Arrow a={[px(MARK_T) + 6, axisY + h(66)]} b={[px(T_MAX), axisY + h(66)]} at={everyAt + 6} dur={40} color={BAR} width={3} out={lineOut} />

        <Ink at={loadAt - 2} out={lineOut} style={{ left: px(0) + 16, top: y(306) - 4, ...note(26, INK), whiteSpace: "nowrap" }}>
          The load, 2:00:00
        </Ink>
        <Ink at={beginsAt - 2} out={lineOut} style={{ left: px(LOST.began) - 6, top: redY - 52, ...note(27, ACCENT_INK), whiteSpace: "nowrap" }}>
          Save begins
        </Ink>
        <Ink at={stampAt + 10} out={lineOut} style={{ left: X0, width: px(LOST.began) - X0 - 22, top: redY + 1, textAlign: "right", whiteSpace: "nowrap" }}>
          <Badge tone="red" size={25} style={{ fontFamily: SANS }}>
            Stamped {clock(LOST.began)}
          </Badge>
        </Ink>
        <Ink at={afterAt + 10} out={lineOut} style={{ left: px(LOST.committed) - 160, top: redY - 52, ...note(27, ACCENT_INK), whiteSpace: "nowrap" }}>
          Save finishes
        </Ink>
        <Ink at={untilAt} out={lineOut} style={{ left: px(0) + 24, width: px(LOST.committed) - px(0) - 24, top: redY + RED_H + 14, ...note(25, INK_SOFT), textAlign: "right", whiteSpace: "nowrap" }}>
          Until here, nothing else can see it
        </Ink>
        <Ink at={laterAt - 4} out={lineOut} style={{ left: X0, width: px(MARK_T) - 70 - X0, top: laneY(markLane) - 14, ...note(25, BLUE_INK), textAlign: "right", whiteSpace: "nowrap" }}>
          Stamped {clock(MARK_T)}
        </Ink>
        <Ink at={becameAt} out={lineOut} style={{ left: px(LOST.began), width: px(MARK_T) - px(LOST.began) - 14, top: axisY + h(48), ...note(26, BLUE_INK), textAlign: "right", whiteSpace: "nowrap" }}>
          Latest change
        </Ink>
        <Ink at={everyAt + 14} out={lineOut} style={{ left: px(MARK_T) + 6, top: axisY + h(92), ...note(26, INK), whiteSpace: "nowrap" }}>
          Every later night reads from here on
        </Ink>
        <Ink at={behindAt + 6} out={lineOut} style={{ left: X0, width: px(LOST.began) - X0 + 160, top: axisY + h(92), ...note(26, INK), textAlign: "right", whiteSpace: "nowrap" }}>
          Behind it<span style={{ opacity: ease(frame, neverAt, 10) }}>: <span style={{ color: ACCENT_INK }}>never read again</span></span>
        </Ink>
      </Drift>

      {/* Which of the two mistakes you can see. */}
      <Drift from={lineOut} to={end + 30} scale={0.02} origin={DRIFT_ORIGIN}>
        <Headline at={doubledAt - 2} lead="Look for each in the warehouse" size={66} />
        <Ink at={doubledAt} style={{ left: X0, top: y(330), ...body(40), color: INK, whiteSpace: "nowrap" }}>
          A doubled order
        </Ink>
        <Ink at={doubledAt + 8} style={{ left: X0, top: y(330) + 62, whiteSpace: "nowrap" }}>
          {ask(REFUND.warehouse[0][0])}
        </Ink>
        <DataTable g={foundG} cols={colsOf(found)} at={findAt - 4} rows={found.rows.map((cells, i) => ({ cells, at: findAt + i * 8 }))} />
        <Ink at={findAt + 24} style={{ left: X0, top: foundG.rowTop(2) + 24, ...note(28, INK), whiteSpace: "nowrap" }}>
          Two rows: you can see it
        </Ink>
        <ColumnRule x={1030} top={y(330)} height={y(740) - y(330)} at={missingAt} />
        <Ink at={missingAt} style={{ left: 1140, top: y(330), ...body(40), color: INK, whiteSpace: "nowrap" }}>
          A missing one
        </Ink>
        <Ink at={missingAt + 8} style={{ left: 1140, top: y(330) + 62, whiteSpace: "nowrap" }}>
          {ask(String(LOST.id))}
        </Ink>
        <NoRows x={1140} top={y(470)} at={missingAt + 14} col="order_id" />
        <Ink at={nothingAt} style={{ left: 1140, top: foundG.rowTop(2) + 24, ...note(28, INK), whiteSpace: "nowrap" }}>
          <span style={{ color: ACCENT_INK }}>Nothing there</span> to look at
        </Ink>
        <Ink at={nothingAt + 14} style={{ left: 1140, top: foundG.rowTop(2) + 66, ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
          Yet the app has it, for {money(LOST.amount)}
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
