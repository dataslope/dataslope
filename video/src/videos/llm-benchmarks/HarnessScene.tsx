import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { body, HAIRLINE, INK, INK_SOFT, label, note, TABULAR } from "../../editorial/style";
import { onTint } from "../../editorial/tint";
import { FigLabel, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { arrowHead } from "../../components/arrow";
import { MONO } from "../../theme/fonts";
import { HARNESS, MISS_QUEUE, TICKETS } from "./data";
import { A, Check, Cross, Drift, Headline, lerp, Marked, OK_INK, pulse, Svg, TRAP, TRAP_INK, X0 } from "./parts";

const COL = { ticket: X0, expected: 740, cheap: 1000, good: 1250 };
const HEAD_Y = 348;
const ROW0 = 400;
const STEP = 53;
/** The cells' size, and how far a check or a cross sits from its column. */
const CELL = 24;
const MARK_DX = 196;
const TABLE_X1 = 1476;
const TOTAL_X = 1540;

/**
 * The harness (Fig. 13): ten tickets with the queue each belongs in, and two
 * stand-in models. The cheap one gets three right, 30%, and
 * the good one all ten; then the failure list: every miss of the cheap one
 * went to "other". The loop itself is a
 * pointer that steps down the table as each mark lands, once per model.
 */
export const HarnessScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  // ── Cues ──
  const from = n.beat("harness").from;
  const loopAt = n.word("harness", "loop");
  const ticketsAt = n.word("harness", "ten tickets");
  const queueAt = n.word("harness", "right queue");
  const modelsAt = n.word("harness", "stand-in models");
  const cheapAt = n.word("scores", "cheap one");
  const threeAt = n.word("scores", "three");
  const thirtyAt = n.word("scores", "Thirty percent");
  const otherAt = n.word("scores", "other");
  const allTenAt = n.word("scores", "all ten");
  const missesAt = n.word("misses", "misses");
  const sevenAt = n.word("misses", "all seven");
  const toOtherAt = n.word("misses", "other");
  const queueEndAt = n.word("misses", "that queue");
  const end = n.beat("freetext").from;

  const ry = (i: number) => y(ROW0) + h(i * STEP);
  const rowAt = (i: number) => Math.round(lerp(ticketsAt - 4, modelsAt - 2, i / 9));
  const cheapMark = (i: number) => Math.round(lerp(cheapAt, thirtyAt - 6, i / 9));
  const goodMark = (i: number) => Math.round(lerp(otherAt, allTenAt + 4, i / 9));
  const missTint = ease(frame, missesAt - 2, 14);

  // The loop runs twice, once per stand-in, a row per mark as it lands.
  const passes = [
    { mark: cheapMark },
    { mark: goodMark },
  ];
  const passOf = frame >= goodMark(0) - 8 ? 1 : 0;
  const pass = passes[passOf];
  const landed = TICKETS.filter((_, i) => frame >= pass.mark(i) - 4).length;
  const row = Math.max(0, landed - 1);
  const stepT = ease(frame, pass.mark(row) - 4, 5);
  const pointerY = lerp(ry(Math.max(0, row - 1)), ry(row), row === 0 ? 1 : stepT);
  const running = (k: number) =>
    ease(frame, passes[k].mark(0) - 8, 8) * (1 - ease(frame, passes[k].mark(TICKETS.length - 1) + 10, 10));
  const pointerOn = Math.max(running(0), running(1));

  return (
    <AbsoluteFill>
      {/* ── Sound: the rows, the scores, the misses ── */}
      <Sfx name="el-sprinkle" at={ticketsAt - 2} level={-35} />
      <Sfx name="el-tap" at={thirtyAt - 2} level={-26} />
      <Sfx name="el-tap" at={allTenAt} level={-26} />
      <Sfx name="el-pencil" at={sevenAt - 2} level={-34} />

      <Headline at={from - 6} second={loopAt - 2} italic="a loop.">
        The harness is just
      </Headline>
      <FigLabel n="13" title="Ten tickets, two stand-in models (keyword rules, not real LLMs)" at={from} x={X0} y={y(282)} />

      <Drift from={from} to={end} amount={0.01} origin="40% 60%">
        {/* The loop's pointer, on the row it is scoring. */}
        <Svg opacity={pointerOn}>
          <path d={arrowHead([[X0 - 30, pointerY], [X0 - 12, pointerY]], 14, 9)} fill="none" stroke={A} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>

        {/* Header. */}
        <Ink at={from + 4} dur={12} style={{ left: COL.ticket, top: y(HEAD_Y) - 16, whiteSpace: "nowrap" }}>
          <span style={label(22, INK_SOFT)}>Ticket</span>
        </Ink>
        <Ink at={queueAt - 4} dur={12} style={{ left: COL.expected, top: y(HEAD_Y) - 16, whiteSpace: "nowrap" }}>
          <span style={label(22, INK_SOFT)}>Right queue</span>
        </Ink>
        <Ink at={modelsAt - 4} dur={12} style={{ left: COL.cheap, top: y(HEAD_Y) - 16, whiteSpace: "nowrap" }}>
          <span style={label(22, INK_SOFT)}>Cheap stand-in</span>
        </Ink>
        <Ink at={modelsAt} dur={12} style={{ left: COL.good, top: y(HEAD_Y) - 16, whiteSpace: "nowrap" }}>
          <span style={label(22, INK_SOFT)}>Good stand-in</span>
        </Ink>
        <Svg opacity={ease(frame, from + 6, 12)}>
          <line x1={X0} x2={TABLE_X1} y1={y(HEAD_Y) + 16} y2={y(HEAD_Y) + 16} stroke={INK} strokeWidth={2} />
        </Svg>

        {TICKETS.map((t, i) => {
          const cheapOk = t.cheap === t.expected;
          const goodOk = t.good === t.expected;
          const at = rowAt(i);
          const rowY = ry(i);
          return (
            // The three it got right step back once the misses are read.
            <div key={t.text} style={{ opacity: cheapOk ? 1 - 0.55 * missTint : 1 }}>
              {/* A miss of the cheap model, tinted once the misses are read. */}
              <Svg opacity={cheapOk ? 0 : missTint * (0.1 + pulse(frame, queueEndAt + i * 2, 18) * 0.1)}>
                <rect x={X0 - 10} y={rowY - h(STEP) / 2} width={TABLE_X1 - X0 + 20} height={h(STEP) - 2} fill={TRAP} />
              </Svg>
              <Ink at={at} dur={10} style={{ left: COL.ticket, top: rowY - 16, whiteSpace: "nowrap" }}>
                <span style={note(CELL, INK)}>{t.text}</span>
              </Ink>
              <Ink at={Math.max(at, queueAt - 4 + i)} dur={10} style={{ left: COL.expected, top: rowY - 16, whiteSpace: "nowrap" }}>
                <span style={{ fontFamily: MONO, fontSize: CELL, color: INK }}>{t.expected}</span>
              </Ink>
              <Ink at={cheapMark(i) - 4} dur={10} style={{ left: COL.cheap, top: rowY - 16, whiteSpace: "nowrap" }}>
                <span style={{ fontFamily: MONO, fontSize: CELL, color: cheapOk ? INK : onTint(TRAP_INK, missTint), fontWeight: cheapOk ? 400 : 500 }}>
                  {cheapOk ? t.cheap : <Marked at={toOtherAt - 2 + i}>{t.cheap}</Marked>}
                </span>
              </Ink>
              <Ink at={goodMark(i) - 4} dur={10} style={{ left: COL.good, top: rowY - 16, whiteSpace: "nowrap" }}>
                <span style={{ fontFamily: MONO, fontSize: CELL, color: INK }}>{t.good}</span>
              </Ink>
              <Svg>
                {cheapOk ? <Check x={COL.cheap + MARK_DX} y={rowY} at={cheapMark(i)} size={20} /> : <Cross x={COL.cheap + MARK_DX} y={rowY} at={cheapMark(i)} size={16} />}
                {goodOk ? <Check x={COL.good + MARK_DX} y={rowY} at={goodMark(i)} size={20} /> : <Cross x={COL.good + MARK_DX} y={rowY} at={goodMark(i)} size={16} />}
                <line x1={X0} x2={TABLE_X1} y1={rowY + h(STEP) / 2 - 1} y2={rowY + h(STEP) / 2 - 1} stroke={HAIRLINE} strokeWidth={0.8} opacity={ease(frame, at + 4, 10) * 0.6} />
              </Svg>
            </div>
          );
        })}

        {/* The two scores. */}
        <Ink at={threeAt - 2} dur={12} style={{ left: TOTAL_X, top: y(400), whiteSpace: "nowrap" }}>
          <span style={label(22, INK_SOFT)}>Cheap stand-in</span>
        </Ink>
        <Ink at={thirtyAt - 2} dur={14} style={{ left: TOTAL_X, top: y(400) + 34, whiteSpace: "nowrap" }}>
          <span style={{ ...body(64), color: TRAP_INK, ...TABULAR }}>{HARNESS.cheap}%</span>
        </Ink>
        <Ink at={threeAt} dur={12} style={{ left: TOTAL_X, top: y(400) + 118, whiteSpace: "nowrap" }}>
          <span style={note(22, INK_SOFT)}>
            <span style={TABULAR}>{HARNESS.cheapRight}</span> of <span style={TABULAR}>{TICKETS.length}</span> right
          </span>
        </Ink>
        <Ink at={otherAt - 2} dur={12} style={{ left: TOTAL_X, top: y(620), whiteSpace: "nowrap" }}>
          <span style={label(22, INK_SOFT)}>Good stand-in</span>
        </Ink>
        <Ink at={allTenAt - 2} dur={14} style={{ left: TOTAL_X, top: y(620) + 34, whiteSpace: "nowrap" }}>
          <span style={{ ...body(64), color: OK_INK, ...TABULAR }}>{HARNESS.good}%</span>
        </Ink>
        {/* The failure list, read: every miss went to one queue. */}
        <Ink at={sevenAt - 2} dur={14} style={{ left: TOTAL_X, top: y(800), whiteSpace: "nowrap" }}>
          <span style={{ ...note(24, INK), fontWeight: 500 }}>
            All <span style={TABULAR}>{HARNESS.cheapMisses.length}</span> misses sent to{" "}
            <span style={{ fontFamily: MONO, fontSize: "max(22px, 0.92em)", color: TRAP_INK }}>{MISS_QUEUE}</span>
          </span>
        </Ink>
        <Ink at={queueEndAt - 2} dur={14} style={{ left: TOTAL_X, top: y(800) + 40, whiteSpace: "nowrap" }}>
          <span style={{ ...note(24, INK) }}>Who reads that queue?</span>
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
