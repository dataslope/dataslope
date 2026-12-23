import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BLUE_INK, HAIRLINE, headline, label } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { FINISHED, GAPS, HONEST, OFFERED, signed, WHERE_LINE } from "./data";
import { Drift, gapX, Headline, Kicker, OK, OK_INK, useAxisY } from "./parts";
import { Code } from "../da-sql/parts";

const groupBy = (lines: readonly string[]) => lines.find((l) => l.startsWith("GROUP BY"))!;

/**
 * The whole case in one picture: three queries, told apart by the only line
 * that differs, each standing over the place on the scale where its answer
 * landed. All three ran; the first two step back; then the track's last line
 * takes the headline.
 */
export const CloseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();
  const axisY = useAxisY();

  const from = n.beat("close").from;
  const at = [n.word("close", "Plus forty"), n.word("close", "minus thirteen"), n.word("close", "plus three")];
  const ranAt = n.word("close", "ran without an error");
  const onlyAt = n.word("close", "Only the last");
  const worthAt = n.word("close", "worth showing");
  const lastAt = n.beat("close-last").from;
  const end = n.beat("close-last").to;

  const answers = [
    { v: GAPS.fast, line: groupBy(FINISHED.lines), ink: BLUE_INK },
    { v: GAPS.flip, line: groupBy(OFFERED.lines), ink: ACCENT_INK },
    { v: Math.round(GAPS.honest), line: HONEST.lines[WHERE_LINE], ink: BLUE_INK },
  ];
  const numTop = y(330);
  const lineTop = numTop + 112;
  const tickTop = lineTop + 56;

  return (
    <AbsoluteFill>
      {at.map((a, i) => (
        <Sfx key={i} name="el-pop" at={a} level={-32} />
      ))}
      <Sfx name="el-chime" at={lastAt - 4} level={-32} />

      <Drift from={from} to={end + 60} scale={0.01}>
        <Kicker at={from}>Three queries</Kicker>
        <Headline lead="Same table," turn="three answers." at={from} turnAt={at[1] - 4} size={68} out={lastAt - 8} />
        <Headline lead="Telling them apart is the job." at={lastAt - 2} size={84} />

        {answers.map((a, i) => {
          const p = ease(frame, at[i] - 2, 14);
          if (p <= 0) return null;
          const last = i === answers.length - 1;
          const dim = last ? 0 : ease(frame, onlyAt, 14) * 0.66;
          const x = gapX(a.v);
          const tick = ease(frame, ranAt - 2 + i * 5, 12);
          return (
            <React.Fragment key={a.v}>
              <div style={{ position: "absolute", left: x - 300, width: 600, top: numTop, textAlign: "center", opacity: p * (1 - dim), transform: `translateY(${(1 - p) * 14}px)` }}>
                <div style={{ ...headline(100), color: a.ink, lineHeight: "104px" }}>{signed(a.v)}</div>
              </div>
              <Ink at={at[i] + 6} dur={16} style={{ left: x - 300, width: 600, top: lineTop, textAlign: "center", whiteSpace: "nowrap", opacity: 1 - dim }}>
                <Code line={a.line} size={24} />
              </Ink>
              {tick > 0 ? (
                <div style={{ position: "absolute", left: x - 100, width: 200, top: tickTop, display: "flex", justifyContent: "center", alignItems: "center", gap: 10, ...label(24, OK_INK), opacity: tick * (1 - dim) }}>
                  <svg width={22} height={20}>
                    <path d="M2,11 L8,17 L20,3" fill="none" stroke={OK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${tick} 1`} />
                  </svg>
                  Ran
                </div>
              ) : null}
              {/* Down to its mark on the scale. */}
              <div style={{ position: "absolute", left: x - 0.5, top: tickTop + 52, width: 1.5, height: (axisY - 104 - tickTop - 52) * ease(frame, at[i] + 10, 18), background: last ? BLUE_INK : HAIRLINE, opacity: 1 - dim }} />
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: gapX(3) + 60, top: tickTop + 96, ...label(28, BLUE_INK), whiteSpace: "nowrap", opacity: ease(frame, worthAt - 2, 14) }}>Worth showing to Sales</div>
      </Drift>
    </AbsoluteFill>
  );
};
