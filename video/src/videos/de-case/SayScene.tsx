import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BLUE_INK, body, HAIRLINE, headline, INK, INK_SOFT, label, note } from "../../editorial/style";
import { ColumnRule, Ink } from "../../editorial/ui";
import { ds } from "../../theme/brand";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { LOG } from "./data";
import { Arrow, colsOf, DataTable, Drift, geoOf, Hero, Mark, MARK, OK_INK, Svg, TableName, X0 } from "./parts";

const FIG_X = 1230;
/** The nights in the recovery: the bad one, tonight, and where the load
 *  starts again. */
const DAYS = 7;
const BAD = DAYS - 1;
const BACK = 3;
const BOX = { w: 66, pitch: 84 };

const CHANGE = { new: "new", change: "refunded", delete: "deleted" } as const;

/**
 * The answer, out loud: which one to ship, how sure, what would change it and
 * what to do on a bad night, one line each. The change log beside them holds
 * the three orders from the run, the lost one and the deleted one included.
 * It ends on the question the assistant never asked, with the kangaroo that
 * left a parcel behind.
 */
export const SayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("say").from;
  const noAt = n.word("say", "No", { nth: 1 });
  const thisAt = n.word("say", "Ship this one");
  const sureAt = n.word("say", "say how sure you are");
  const holdsAt = n.word("say", "it holds if");
  const outlastsAt = n.word("say", "outlasts that hour");
  const mindAt = n.word("say-mind", "If either could fail");
  const minutesAt = n.word("say-mind", "within minutes");
  const logAt = n.word("say-mind", "read the database's change log");
  const listsAt = n.word("say-mind", "It lists every change");
  const deletesAt = n.word("say-mind", "deletes included");
  const badAt = n.word("say-bad", "when a night does go wrong");
  const checkAt = n.word("say-bad", "the check says so");
  const startAt = n.word("say-bad", "Start the load");
  const againAt = n.word("say-bad", "run it again");
  const safeAt = n.word("say-bad", "The merge makes that safe");
  const closeAt = n.beat("close").from;
  const minuteAt = n.word("close", "in a minute");
  const canAt = n.word("close", "Whether an order can change");
  const yoursAt = n.word("close", "yours to find out");
  const out = closeAt - 10;

  const rowY = [y(312), y(500), y(704)];
  const row = (i: number, at: number, title: string, lines: readonly (readonly [number, React.ReactNode])[]) => (
    <React.Fragment key={title}>
      <div style={{ position: "absolute", left: X0, top: rowY[i] - 26, width: 1010 * ease(frame, at - 4, 18), height: 1, background: HAIRLINE, opacity: 1 - ease(frame, out, 10) }} />
      <Ink at={at} out={out} style={{ left: X0, top: rowY[i], ...body(38), color: INK, whiteSpace: "nowrap" }}>
        {title}
      </Ink>
      {lines.map(([lineAt, text], k) => (
        <Ink key={k} at={lineAt} out={out} style={{ left: X0 + 430, top: rowY[i] + 6 + k * 46, ...note(29, INK), whiteSpace: "nowrap" }}>
          {text}
        </Ink>
      ))}
    </React.Fragment>
  );

  const log = { cols: ["saved", "order_id", "change"], rows: LOG.map((e) => [e.committed.slice(11), String(e.id), CHANGE[e.kind]]) };
  const logG = geoOf(log, FIG_X, y(500), h, { bodySize: 27, headSize: 22, headH: 44, rowH: 50 });
  const boxX = (i: number) => FIG_X + i * BOX.pitch;
  const boxY = y(800);

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={noAt} level={-32} />
      <Sfx name="el-pencil" at={logAt} level={-34} />
      <Sfx name="el-whoosh" at={againAt} level={-34} />
      <Sfx name="el-pop" at={closeAt + 4} level={-34} />
      <Drift from={from} to={closeAt + 20} scale={0.018}>
        <div style={{ position: "absolute", left: 92, top: y(150), display: "flex", gap: "0.3em", ...headline(66) }}>
          <Ink at={from - 4} dur={20} out={out} style={{ position: "relative", whiteSpace: "nowrap" }}>
            Would you ship the assistant’s script?
          </Ink>
          <Ink at={noAt - 2} out={out} style={{ position: "relative", color: ACCENT_INK, whiteSpace: "nowrap" }}>
            No.
          </Ink>
        </div>

        {row(0, sureAt, "How sure you are", [
          [holdsAt, "It holds if every change moves the stamp,"],
          [outlastsAt - 14, <React.Fragment key="m">and no save <Mark at={outlastsAt}>outlasts the hour</Mark></React.Fragment>],
        ])}
        <Ink at={thisAt} out={out} style={{ left: FIG_X, top: rowY[0], ...note(29, INK), whiteSpace: "nowrap" }}>
          <span style={{ color: OK_INK }}>Ship the merge</span>, an hour back,
          <br />
          checked before the commit
        </Ink>
        {row(1, mindAt, "What would change it", [
          [mindAt + 8, "Either one could fail,"],
          [minutesAt - 24, "or numbers needed within minutes:"],
          [logAt, "read the database’s change log"],
        ])}
        {row(2, badAt, "On a bad night", [
          [checkAt, "The check says so before 7:00"],
          [startAt, "Start a few days back, run it again"],
          [safeAt, "The merge makes that safe"],
        ])}
        <div style={{ opacity: 1 - ease(frame, out, 10) }}>
          <ColumnRule x={FIG_X - 50} top={y(300)} height={y(890) - y(300)} at={thisAt} />
        </div>

        {/* The change log: the lost order and the deleted one are both in it. */}
        <TableName g={logG} at={logAt} out={out}>
          The change log, in the order saved
        </TableName>
        <DataTable
          g={logG}
          cols={colsOf(log)}
          at={logAt + 4}
          out={out}
          rows={log.rows.map((cells, i) => ({ cells, at: listsAt + i * 9 }))}
          marks={LOG.flatMap((e, i) => (e.kind === "delete" ? [{ row: i, col: 2, at: deletesAt, color: MARK }] : []))}
        />

        {/* A bad night, and the load started again from before it. */}
        <Ink at={badAt + 6} out={out} style={{ left: FIG_X, top: boxY - 42, ...label(22, INK), whiteSpace: "nowrap" }}>
          The nights
        </Ink>
        <Svg opacity={1 - ease(frame, out, 10)}>
          {Array.from({ length: DAYS }, (_, i) => {
            const p = ease(frame, badAt + 6 + i * 3, 10);
            const redo = i >= BACK ? ease(frame, againAt + (i - BACK) * 5, 10) : 0;
            const bad = i === BAD ? ease(frame, checkAt, 10) * (1 - redo) : 0;
            return (
              <g key={i} opacity={p}>
                <rect x={boxX(i)} y={boxY} width={BOX.w} height={46} rx={7} fill={ds("green", 200)} />
                <rect x={boxX(i)} y={boxY} width={BOX.w} height={46} rx={7} fill={ACCENT} opacity={bad} />
                <rect x={boxX(i)} y={boxY} width={BOX.w} height={46} rx={7} fill={ds("green")} opacity={redo} />
              </g>
            );
          })}
        </Svg>
        <Arrow a={[boxX(BACK), boxY + 70]} b={[boxX(DAYS - 1) + BOX.w, boxY + 70]} at={startAt + 6} dur={28} color={INK} out={out} />
      </Drift>

      {/* The question the assistant never asked. */}
      <Drift from={closeAt} to={n.durationInFrames} scale={0.03} origin="50% 55%">
        <Hero at={closeAt} left={1070} top={y(255)} width={730} height={h(480)} />
        <Ink at={closeAt + 4} style={{ left: X0, top: y(290), ...body(40), color: INK_SOFT, whiteSpace: "nowrap" }}>
          An assistant can write the load
          <br />
          <span style={{ opacity: ease(frame, minuteAt - 4, 10) }}>in a minute.</span>
        </Ink>
        <Ink at={canAt} dur={22} style={{ left: X0 - 4, top: y(430), ...headline(116), whiteSpace: "nowrap" }}>
          Can an order
          <br />
          change?
        </Ink>
        <Ink at={yoursAt} style={{ left: X0, top: y(700), ...body(40), color: BLUE_INK, whiteSpace: "nowrap" }}>
          That’s yours to find out.
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
