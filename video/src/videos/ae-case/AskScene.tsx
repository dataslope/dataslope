import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, HAIRLINE, headline, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ANNUAL, dollars, EXAMPLES, MONTHS } from "./data";
import { Drift, Mark, OK_INK, RIGHT } from "./parts";

const LEDGER_V = 372;
const ROW = 62;
const COLS = [96, 760, 1240] as const;
const STRIP_V = 772;

/**
 * What to ask. The interviewer's answer is the headline, its two halves
 * marked as they are said: how much, and why it changed. Then a short ledger
 * of who counts for what, a row per case: a monthly plan at its price, a
 * trial and a paused account at zero, an annual plan at a twelfth. Then who
 * signs off: finance, and the year's months closing one after another under
 * it, June still open.
 */
export const AskScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("ask").from;
  const forAt = n.word("ask", "what the tables are for");
  const muchAt = n.word("ask", "how much recurring revenue");
  const whyAt = n.word("ask", "why did it change");
  const mrrAt = n.word("ask-mrr", "Monthly recurring revenue");
  const shortAt = n.word("ask-mrr", "MRR");
  const paysAt = n.word("ask-mrr", "what the current customers pay");
  const awkwardAt = n.word("ask-rules", "awkward cases");
  const trialAt = n.word("ask-rules", "A free trial");
  const pausedAt = n.word("ask-rules", "a paused account");
  const zeroAt = n.word("ask-rules", "counts as zero");
  const annualAt = n.word("ask-rules", "An annual plan");
  const twelfthAt = n.word("ask-rules", "a twelfth of its price");
  const whoAt = n.word("ask-who", "who signs off");
  const financeAt = n.word("ask-who", "It's finance");
  const closeAt = n.word("ask-who", "once they close a month");
  const moveAt = n.word("ask-who", "its number can't move");
  const end = n.beat("ask-who").to;

  // The monthly plan is the one the examples hold: a subscription at 120.
  const monthly = EXAMPLES.find((e) => e.kind === "stopped")!.may;
  const rows = [
    { who: "On a monthly plan", pays: `${dollars(monthly)} a month`, counts: dollars(monthly), at: paysAt, countAt: paysAt + 14 },
    { who: "On a free trial", pays: "nothing yet", counts: "$0", at: trialAt, countAt: zeroAt },
    { who: "Paused", pays: "nothing for now", counts: "$0", at: pausedAt, countAt: zeroAt + 5 },
    { who: "On an annual plan", pays: `${dollars(ANNUAL.invoice)} a year`, counts: dollars(ANNUAL.rows[0]), at: annualAt, countAt: twelfthAt },
  ];
  const top = y(LEDGER_V);
  const rowTop = (i: number) => top + h(52) + i * h(ROW);
  const open = MONTHS.length - 1;
  const step = (RIGHT - 480) / MONTHS.length;
  const stripY = y(STRIP_V);

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={muchAt} level={-35} />
      <Sfx name="el-pencil" at={whyAt} level={-35} />
      {rows.map((r) => (
        <Sfx key={r.who} name="el-tap" at={r.countAt} level={-33} />
      ))}
      <Sfx name="el-pop" at={financeAt} level={-32} />
      <Sfx name="el-sprinkle" at={closeAt} level={-36} />

      <Drift from={from} to={end + 40} scale={0.015}>
        {/* The question stands mid-page while it is asked, then makes room. */}
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${h(210) * (1 - ease(frame, mrrAt - 14, 26))}px)` }}>
        <Ink at={forAt - 4} dur={14} style={{ left: 93, top: y(112), whiteSpace: "nowrap", ...headline(40), color: INK_SOFT }}>
          What are the tables for?
        </Ink>
        <div style={{ position: "absolute", left: 92, top: y(170), ...headline(64) }}>
          <Ink at={muchAt - 2} dur={22} style={{ left: 0, top: 0, whiteSpace: "nowrap" }}>
            <Mark at={muchAt + 4}>How much</Mark> recurring revenue do we have,
          </Ink>
          <Ink at={whyAt - 2} dur={22} style={{ left: 0, top: h(80), whiteSpace: "nowrap" }}>
            and <Mark at={whyAt + 4}>why did it change</Mark> since last month?
          </Ink>
        </div>
        </div>

        {/* ── What counts, case by case ── */}
        <Ink at={mrrAt - 2} dur={16} style={{ left: COLS[0], top, whiteSpace: "nowrap" }}>
          <span style={note(26, INK)}>
            Monthly recurring revenue
            <span style={{ opacity: ease(frame, shortAt - 2, 10) }}> (MRR)</span>
          </span>
        </Ink>
        {[
          ["Pays", COLS[1], paysAt],
          ["Counts as, every month", COLS[2], paysAt + 8],
        ].map(([text, x, at]) => (
          <Ink key={text} at={Number(at)} dur={12} style={{ left: Number(x), top: top + 5, whiteSpace: "nowrap" }}>
            <span style={label(21, INK_SOFT)}>{text}</span>
          </Ink>
        ))}
        <div style={{ position: "absolute", left: 96, top: rowTop(0) - 1, height: 2, width: (RIGHT - 96) * ease(frame, mrrAt, 24), background: INK }} />
        {rows.map((r, i) => (
          <React.Fragment key={r.who}>
            {i ? (
              <div style={{ position: "absolute", left: 96, top: rowTop(i), height: 1, width: RIGHT - 96, background: HAIRLINE, opacity: 0.45 * ease(frame, awkwardAt + i * 3, 12) }} />
            ) : null}
            {[
              [r.who, COLS[0], r.at, INK],
              [r.pays, COLS[1], r.at + 6, INK_SOFT],
            ].map(([text, x, at, color]) => (
              <Ink key={text} at={Number(at)} dur={14} style={{ left: Number(x), top: rowTop(i), height: h(ROW), display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
                <span style={note(28, String(color))}>{text}</span>
              </Ink>
            ))}
            <Ink at={r.countAt} dur={14} style={{ left: COLS[2], top: rowTop(i), height: h(ROW), display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
              <span style={note(28, BLUE_INK)}>
                {r.counts}
                {i === 3 ? <span style={{ color: INK_SOFT }}>, a twelfth</span> : null}
              </span>
            </Ink>
          </React.Fragment>
        ))}
        <div style={{ position: "absolute", left: 96, top: rowTop(4), height: 1, width: RIGHT - 96, background: HAIRLINE, opacity: ease(frame, annualAt, 14) }} />

        {/* ── Who signs off, and what closing a month does ── */}
        <Ink at={whoAt - 2} dur={14} style={{ left: 96, top: stripY, whiteSpace: "nowrap" }}>
          <span style={label(21, INK_SOFT)}>Who signs off</span>
        </Ink>
        <Ink at={financeAt} dur={16} style={{ left: 96, top: stripY + h(34), whiteSpace: "nowrap" }}>
          <span style={note(34, INK)}>Finance</span>
        </Ink>
        {MONTHS.map((m, i) => {
          const isOpen = i === open;
          const shut = isOpen ? 0 : ease(frame, closeAt + i * 3, 10);
          const x = 480 + i * step;
          const solid = isOpen ? 0 : ease(frame, moveAt, 12);
          return (
            <React.Fragment key={m}>
              <div style={{ position: "absolute", left: x + 4, width: step - 8, top: stripY + h(36) + 46, height: 4 + 2 * solid, borderRadius: 3, background: OK_INK, transform: `scaleX(${shut})`, transformOrigin: "0 50%" }} />
              <div style={{ position: "absolute", left: x, width: step, top: stripY + h(36), textAlign: "center", ...note(26, INK), opacity: ease(frame, financeAt + 6 + i * 2, 10) }}>{m}</div>
              <div style={{ position: "absolute", left: x, width: step, top: stripY + h(36) + 62, textAlign: "center", ...note(21, isOpen ? INK_SOFT : OK_INK), opacity: isOpen ? ease(frame, closeAt + 34, 10) : shut }}>
                {isOpen ? "open" : "closed"}
              </div>
            </React.Fragment>
          );
        })}
      </Drift>
    </AbsoluteFill>
  );
};
