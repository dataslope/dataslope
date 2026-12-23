import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BAR, BLUE_INK, HIGHLIGHT, INK, INK_SOFT, note } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ART, Arrow, Drift, Headline, Kicker, Mark, Spot, VRule, X0 } from "./parts";

/** The two columns under the prompt, either side of a hairline: what gets
 *  drawn, and what gets asked about it. */
const COL_X = [X0, X0 + 600] as const;
const RULE_X = X0 + 530;
/** The sketch under each: three boxes joined by arrows, in px. */
const BOX_W = 104;
const BOX_H = 52;
const BOX_GAP = 52;
const CHIPS = [
  { n: 1, word: "Start", cue: "how to start" },
  { n: 2, word: "Estimate", cue: "what to estimate" },
  { n: 3, word: "Diagram", cue: "the first diagram" },
  { n: 4, word: "Failure", cue: "what can take it down" },
  { n: 5, word: "Edge", cue: "what goes in front of it" },
] as const;
const CHIP_W = 236;
const CHIP_GAP = 58;

/** Three boxes and two arrows, drawn in from `at`; `whyAt` writes "why?" in
 *  each, one after the other. */
const Boxes: React.FC<{ x: number; y: number; at: number; whyAt?: number }> = ({ x, y, at, whyAt }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((i) => {
        const p = ease(frame, at + i * 5, 12);
        const left = x + i * (BOX_W + BOX_GAP);
        return (
          <React.Fragment key={i}>
            {i ? <Arrow points={[[left - BOX_GAP + 6, y + BOX_H / 2], [left - 6, y + BOX_H / 2]]} at={at + i * 5 + 4} dur={8} head={10} width={2} color={INK_SOFT} /> : null}
            <div
              style={{
                position: "absolute",
                left,
                top: y,
                width: BOX_W,
                height: BOX_H,
                boxSizing: "border-box",
                border: `2.2px solid ${INK_SOFT}`,
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: p,
              }}
            >
              {whyAt === undefined ? null : (
                <span style={{ ...note(24, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap", opacity: ease(frame, whyAt + i * 6, 10) }}>why?</span>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

/**
 * The opening: the prompt itself as the headline, and the crow on its
 * signpost. Under it, the easy part and the interview: three boxes drawn, and
 * the same three with "why?" asked of each. Then the plan: five questions, one design carried through
 * all of them, each named in a word on a chip as it is said.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const designAt = n.word("hook", "Design a URL shortener");
  const drawAt = n.word("hook-why", "Drawing the boxes");
  const easyAt = n.word("hook-why", "the easy part");
  const defendAt = n.word("hook-why", "Defending every choice");
  const roundAt = n.word("hook-why", "is the interview");
  const fiveAt = n.word("plan", "Five questions");
  const oneAt = n.word("plan", "one design");
  const carriedAt = n.word("plan", "carried through all of them");
  const chipAt = CHIPS.map((c) => n.word("plan", c.cue));
  const end = n.beat("plan").to;

  const colTop = y(340);
  const boxTop = colTop + 122;
  const dimCols = 1 - ease(frame, fiveAt, 14) * 0.5;
  const chipY = y(748);
  const chipH = 58;
  const chipX = (i: number) => X0 + i * (CHIP_W + CHIP_GAP);
  const thread = ease(frame, carriedAt, 30);
  const lastChip = chipX(CHIPS.length - 1) + 120;
  const crowW = 470;
  const crowH = Math.round((crowW * ART.crow[1]) / ART.crow[0]);

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={designAt} level={-36} />
      <Sfx name="el-tap" at={drawAt} level={-34} />
      <Sfx name="el-tap" at={defendAt} level={-34} />
      <Sfx name="el-pencil" at={roundAt} level={-37} />
      <Sfx name="el-pencil" at={carriedAt} level={-37} />
      {chipAt.map((a, i) => (
        <Sfx key={i} name="el-tap" at={a} level={-35} />
      ))}

      <Drift from={0} to={end + 30}>
        <Kicker at={Math.max(0, designAt - 10)}>Backend engineer interview questions · Approaching system design</Kicker>
        <Headline lead="Design a URL shortener." at={designAt} size={84} />
        <Spot id="crow" at={designAt + 6} left={1316} top={y(250)} width={crowW} height={crowH} />

        {/* What gets drawn, and what gets asked about it. */}
        <div style={{ position: "absolute", inset: 0, opacity: dimCols }}>
          {[
            { at: drawAt, text: "Drawing the boxes", subAt: easyAt, sub: <>The easy part</>, ink: INK_SOFT },
            { at: defendAt, text: "Defending every choice", subAt: roundAt, sub: <Mark at={roundAt + 4}>The interview</Mark>, ink: INK },
          ].map((c, i) => {
            const p = ease(frame, c.at - 2, 14);
            return (
              <div
                key={c.text}
                style={{ position: "absolute", left: COL_X[i], top: colTop, whiteSpace: "nowrap", opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}
              >
                <div style={{ ...note(34, INK), fontWeight: 500 }}>{c.text}</div>
                <div style={{ ...note(28, c.ink), marginTop: 10, opacity: ease(frame, c.subAt - 2, 12) }}>{c.sub}</div>
              </div>
            );
          })}
          <Boxes x={COL_X[0]} y={boxTop} at={drawAt + 4} />
          <Boxes x={COL_X[1]} y={boxTop} at={defendAt + 4} whyAt={defendAt + 16} />
        </div>
        <VRule x={RULE_X} top={colTop + 4} bottom={boxTop + BOX_H} at={defendAt - 2} dim={fiveAt} />

        {/* The plan: five questions on one design. */}
        <Ink at={fiveAt} dur={14} style={{ left: X0, top: chipY - 76 }}>
          <span style={{ ...note(28, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Five questions,{" "}
            <span style={{ color: BLUE_INK, opacity: ease(frame, oneAt, 10) }}>one design</span>
          </span>
        </Ink>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={X0} x2={X0 + (lastChip - X0) * thread} y1={chipY + chipH + 6} y2={chipY + chipH + 6} stroke={BAR} strokeWidth={3} opacity={thread > 0 ? 1 : 0} />
        </svg>
        {CHIPS.map((c, i) => {
          const at = chipAt[i];
          const p = ease(frame, at - 2, 12);
          const next = chipAt[i + 1] ?? end + 20;
          const lit = Math.min(ease(frame, at, 8), 1 - ease(frame, next, 10));
          if (p <= 0) return null;
          return (
            <div
              key={c.n}
              style={{
                position: "absolute",
                left: chipX(i),
                top: chipY,
                height: chipH,
                display: "flex",
                alignItems: "center",
                fontSize: 30,
                opacity: p,
                transform: `translateY(${(1 - p) * 10}px)`,
              }}
            >
              <span style={{ position: "relative", display: "inline-block", margin: "0 0.14em", whiteSpace: "nowrap" }}>
                <span
                  style={{
                    position: "absolute",
                    left: "-0.14em",
                    right: "-0.14em",
                    top: "0.04em",
                    bottom: "-0.06em",
                    background: HIGHLIGHT,
                    borderRadius: "0.14em",
                    opacity: lit,
                  }}
                />
                <span style={{ position: "relative", ...note(30, ACCENT_INK), fontWeight: 500 }}>{c.n}</span>
                <span style={{ position: "relative", ...note(30, INK), fontWeight: 500 }}> {c.word}</span>
              </span>
            </div>
          );
        })}
      </Drift>
    </AbsoluteFill>
  );
};
