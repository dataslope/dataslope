import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Illustration } from "../../components/Illustration";
import { bob, ease, pop } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { I, MathRun } from "../../editorial/math";
import { ACCENT_INK, body, headline, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { ILLUSTRATIONS, row, VIDEO } from "./data";
import { FILL } from "./kit";

/** A small chart of the four bars at one temperature, drawn from the data. */
const MiniBars: React.FC<{ t: number; x: number; top: number; height: number; at: number }> = ({ t, x, top, height, at }) => {
  const frame = useCurrentFrame();
  const { probs } = row(t);
  const bw = 30;
  const gap = 10;
  const width = probs.length * bw + (probs.length - 1) * gap;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: ease(frame, at, 12) }}>
        <line x1={x - 6} x2={x + width + 6} y1={top + height} y2={top + height} stroke={INK} strokeWidth={1.6} />
        {probs.map((p, i) => {
          const hgt = height * p * ease(frame, at + 2 + i * 3, 16);
          return <rect key={i} x={x + i * (bw + gap)} y={top + height - hgt} width={bw} height={hgt} fill={FILL[i]} />;
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: x - 20,
          width: width + 40,
          top: top + height + 12,
          textAlign: "center",
          opacity: ease(frame, at + 4, 12),
          ...note(22, INK_SOFT),
        }}
      >
        <MathRun>
          <I>T</I> = {t}
        </MathRun>
      </div>
    </>
  );
};

/** Rule, choose: low plays it safe, high brings variety; and some models let
 *  you set it while others choose it for you. */
export const RuleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = useNarration();
  const { y, h } = useLayout();
  const start = n.beat("rule").from;
  const lowAt = n.word("rule", "low");
  const rightAt = n.word("rule", "one right answer");
  const highAt = n.word("rule", "high");
  const varietyAt = n.word("rule", "variety");
  const letAt = n.word("choose", "let you");
  const othersAt = n.word("choose", "others");
  const eitherAt = n.word("choose", "Either way");
  const thermo = pop(frame, start + 4, fps, 16);

  return (
    <AbsoluteFill>
      <Ink at={start - 2} dur={14} style={{ left: 120, top: y(150) }}>
        <span style={label(22, ACCENT_INK)}>Low or high</span>
      </Ink>

      <MiniBars t={0.2} x={128} top={y(250)} height={h(120)} at={lowAt - 6} />
      <Ink at={lowAt - 4} dur={20} style={{ left: 340, top: y(250), width: 960 }}>
        <div style={{ ...headline(64), lineHeight: 1.08 }}>Low plays it safe.</div>
      </Ink>
      <Ink at={rightAt - 2} dur={18} style={{ left: 340, top: y(342), width: 960 }}>
        <div style={{ ...body(32) }}>One right answer: a date in an email, a line of code.</div>
      </Ink>

      <MiniBars t={1.5} x={128} top={y(500)} height={h(120)} at={highAt - 6} />
      <Ink at={highAt - 4} dur={20} style={{ left: 340, top: y(500), width: 960 }}>
        <div style={{ ...headline(64, true), color: INK, lineHeight: 1.08 }}>High brings variety.</div>
      </Ink>
      <Ink at={varietyAt + 4} dur={18} style={{ left: 340, top: y(592), width: 960 }}>
        <div style={{ ...body(32) }}>Many good answers: brainstorming, drafting.</div>
      </Ink>

      {/* Who sets it, and that it is there either way. */}
      <Ink at={letAt - 6} dur={18} style={{ left: 120, top: y(752), whiteSpace: "nowrap" }}>
        <div style={{ ...body(36), color: INK }}>
          Some models let you set it. <span style={{ opacity: ease(frame, othersAt - 2, 12) }}>Others choose it for you.</span>
        </div>
      </Ink>
      <Ink at={eitherAt - 2} dur={18} style={{ left: 120, top: y(808), whiteSpace: "nowrap" }}>
        <div style={{ ...body(36, true), color: INK }}>Either way, it’s behind every word.</div>
      </Ink>

      {ILLUSTRATIONS ? (
        <Illustration
          video={VIDEO}
          id="llm-temperature-thermometer"
          style={{
            position: "absolute",
            left: 1400,
            // 445 tall: its 1016 pixels cover a 4K render without stretching.
            top: y(170) + h(57),
            width: 380,
            height: h(445),
            opacity: thermo,
            transform: `translateY(${bob(frame, 5, 110) + (1 - thermo) * 30}px)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
