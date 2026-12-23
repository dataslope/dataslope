import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { note } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { FIXED, SERVE } from "./data";
import {
  ACCENT,
  ACCENT_INK,
  Arrow,
  
  Cell,
  clamp01,
  COL,
  Code,
  Digit,
  Drift,
  Fade,
  glide,
  Headline,
  INK,
  INK_SOFT,
  Kicker,
  lerp,
  Line,
  Marks,
  MarksHead,
  OK,
  OK_INK,
  TOP,
  X0,
} from "./parts";

const NONE = "0".repeat(SERVE.test);
const CELL = 28;
const PIC = CELL * 8;
const PIC_X = 960;
const FN_X = 500;
const FN_W = 330;
const NET_X = 1300;
const NET_W = 180;
const SAID_X = 1590;

/** A function between a picture and the network: an outlined box holding one
 *  line of code. */
const Fn: React.FC<{ y: number; code: string; opacity: number }> = ({ y, code, opacity }) => (
  <div style={{ position: "absolute", left: FN_X, top: y - 36, width: FN_W, height: 72, boxSizing: "border-box", border: `2px solid ${INK}`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", opacity }}>
    <Code line={code} size={27} />
  </div>
);

/**
 * The service. The block of held-out digits clears as they are sent, then
 * goes red in one sweep, none of 354, beside what the network scored before
 * and what guessing would get. Then one saved picture through both paths:
 * training flips it, the service doesn't, and the network sees a photo
 * negative. The two functions become one, the lower picture turns over, and
 * the answers match.
 */
export const ServeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("serve").from;
  const sameAt = n.word("serve", "those same test digits");
  const noneAt = n.word("serve", "it gets none right");
  const guessAt = n.word("serve-read", "Guessing would get");
  const missAt = n.word("serve-read", "To miss every single one");
  const learnedAt = n.word("serve-read", "learned its digits");
  const elseAt = n.word("serve-read", "be looking at something else");
  const oneAt = n.beat("serve-both").from;
  const trainAt = n.word("serve-both", "training", { nth: 1 });
  const servingAt = n.word("serve-both", "serving");
  const reachesAt = n.word("serve-both", "compare what reaches");
  const flipAt = n.word("serve-both", "Training flips");
  const inkAt = n.word("serve-both", "so ink is one");
  const doesntAt = n.word("serve-both", "The service doesn't");
  const negativeAt = n.word("serve-both", "a photo negative");
  const fixAt = n.word("serve-fix", "Put the flip");
  const bothAt = n.word("serve-fix", "that both paths call");
  const matchAt = n.word("serve-fix", "the answers match");
  const end = n.beat("serve-fix").to;

  const out = oneAt - 10;
  const first = 1 - ease(frame, out, 10);
  const gridTop = y(TOP) + 56;
  const barW = (v: number) => (v / SERVE.test) * 620;
  const bars = [
    { name: "The network you tested", v: FIXED.right, at: from + 12, color: OK, ink: OK_INK, text: `${FIXED.right}` },
    { name: "The live service", v: 0, at: noneAt + 14, color: ACCENT, ink: ACCENT_INK, text: "0" },
    { name: "Guessing", v: SERVE.guess, at: guessAt, color: ds("gray", 400), ink: INK, text: "about 35" },
  ];

  // ── One picture, two paths ──
  const mid = y(562);
  const yT = y(418);
  const yS = y(740);
  const merge = glide(frame, fixAt + 2, 30);
  const turned = glide(frame, bothAt + 10, 26);
  const paths = ease(frame, oneAt, 12);
  const one = SERVE.one;
  const serveRow = one.serveRow.map((v, i) => lerp(v, one.trainRow[i], turned));
  const lane = (cy: number, at: number, seenAt: number, saidAt: number) => ({ cy, at, seenAt, saidAt });
  const lanes = [
    { ...lane(yT, trainAt, flipAt + 6, inkAt + 34), name: "Training", code: "1 - scan / 16", values: one.trainRow, said: one.good, ok: true },
    { ...lane(yS, servingAt, doesntAt + 6, negativeAt + 10), name: "The service", code: "scan / 16", values: serveRow, said: one.bad, ok: false },
  ];

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={from + 4} level={-33} />
      <Sfx name="el-scratch" at={noneAt + 4} level={-33} />
      <Sfx name="el-tap" at={guessAt} level={-33} />
      <Sfx name="el-tap" at={missAt} level={-33} />
      <Sfx name="el-pop" at={oneAt} level={-33} />
      <Sfx name="el-pencil" at={trainAt} level={-37} />
      <Sfx name="el-pop" at={flipAt + 6} level={-34} />
      <Sfx name="el-pop" at={doesntAt + 6} level={-34} />
      <Sfx name="el-tap" at={negativeAt + 10} level={-32} />
      <Sfx name="el-whoosh" at={fixAt + 2} level={-36} />
      <Sfx name="el-chime" at={matchAt + 4} level={-33} />

      <Drift from={from} to={end + 40} scale={0.014}>
        <Kicker at={from - 4}>In production</Kicker>
        <Headline lead="It ships," turn="and gets none right." at={from - 2} turnAt={noneAt - 2} out={guessAt - 8} />
        <Headline lead="That’s worse than guessing." at={guessAt} out={out} />
        <Headline lead="One picture, through both paths." at={oneAt} out={fixAt - 8} />
        <Headline lead="One function," turn="called by both paths." at={fixAt} turnAt={bothAt - 2} />

        {/* ── None of 354 ── */}
        <MarksHead
          x={X0}
          y={y(TOP) - 2}
          at={from}
          out={out}
          count={
            <span style={{ position: "relative", display: "inline-block", width: 200, textAlign: "right" }}>
              <span style={{ position: "absolute", right: 0, color: OK_INK, opacity: 1 - ease(frame, sameAt - 4, 8) }}>{FIXED.right} right</span>
              <span style={{ color: ACCENT_INK, opacity: ease(frame, noneAt + 14, 10) }}>
                {SERVE.right} of {SERVE.test} right
              </span>
            </span>
          }
        >
          The same test digits<Fade at={sameAt}>, sent to the live service</Fade>
        </MarksHead>
        <Marks
          x={X0}
          y={gridTop}
          n={SERVE.test}
          at={from}
          out={out}
          states={[
            { mask: FIXED.marks, at: from, dur: 14 },
            { mask: "", at: sameAt - 4, dur: 14 },
            { mask: NONE, at: noneAt, dur: 30 },
          ]}
        />
        {bars.map((b, i) => {
          const p = ease(frame, b.at, 22);
          if (p <= 0) return null;
          return (
            <div key={i} style={{ position: "absolute", left: COL, top: gridTop + i * 118, opacity: Math.min(1, p * 2) * first }}>
              <div style={{ ...note(26, INK), whiteSpace: "nowrap" }}>{b.name}</div>
              <div style={{ position: "relative", height: 34, marginTop: 10 }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: Math.max(4, barW(b.v) * p), height: 34, background: b.color, borderRadius: 3 }} />
                <div style={{ position: "absolute", left: Math.max(4, barW(b.v)) + 16, top: 0, ...note(26, b.ink), lineHeight: "34px", fontWeight: 600, whiteSpace: "nowrap", opacity: ease(frame, b.at + 12, 8) }}>{b.text}</div>
              </div>
            </div>
          );
        })}
        <Line at={learnedAt - 4} out={out} x={COL} y={gridTop + 400} size={36} weight={600}>
          It has learned its digits
        </Line>
        <Line at={elseAt - 2} out={out} x={COL} y={gridTop + 456} size={36} weight={600}>
          It’s looking at <span style={{ color: ACCENT_INK }}>something else</span>
        </Line>

        {/* ── One picture, both paths ── */}
        {frame > oneAt - 6 ? (
          <div style={{ position: "absolute", inset: 0, opacity: paths }}>
            <div style={{ position: "absolute", left: X0, width: PIC, top: mid - PIC / 2 - 46, ...note(26, INK), fontWeight: 600, whiteSpace: "nowrap" }}>A saved picture</div>
            <Digit scan={one.scan} x={X0} y={mid - PIC / 2} cell={CELL} />

            {/* The two functions, then the one. */}
            <Arrow points={[[X0 + PIC + 14, mid], [FN_X - 12, mid]]} at={fixAt + 18} />
            {lanes.map((l, i) => (
              <Fn key={i} y={lerp(l.cy, mid, merge)} code={l.code} opacity={ease(frame, l.at, 12) * (1 - clamp01((merge - 0.45) / 0.35))} />
            ))}
            <Fn y={mid} code="prepare(scan)" opacity={clamp01((merge - 0.6) / 0.35)} />
            <Line at={fixAt + 24} x={FN_X + FN_W / 2} y={mid + 50} width={FN_W} align="center" size={24} color={INK_SOFT}>
              The flip, in one place
            </Line>

            {lanes.map((l, i) => {
              const seen = ease(frame, l.seenAt, 14);
              const said = ease(frame, l.saidAt, 10);
              const now = i === 0 ? 1 : turned;
              const good = i === 0 || frame >= matchAt;
              return (
                <React.Fragment key={i}>
                  <Arrow points={[[X0 + PIC + 14, mid], [420, mid], [420, l.cy], [FN_X - 12, l.cy]]} at={l.at - 6} out={fixAt} />
                  <Arrow points={[[FN_X + FN_W + 12, l.cy], [PIC_X - 14, l.cy]]} at={Math.max(l.at + 6, reachesAt)} out={fixAt} />
                  <Arrow points={[[FN_X + FN_W + 12, mid], [896, mid], [896, l.cy], [PIC_X - 14, l.cy]]} at={bothAt - 4} />
                  <div style={{ position: "absolute", left: PIC_X, top: l.cy - PIC / 2 - 42, ...note(26, INK), fontWeight: 600, whiteSpace: "nowrap", opacity: ease(frame, l.at, 12) }}>{l.name}</div>
                  <div style={{ position: "absolute", left: PIC_X, top: l.cy - PIC / 2, width: PIC, height: PIC, boxSizing: "border-box", border: `2px dashed ${ds("gray", 400)}`, borderRadius: 6, opacity: ease(frame, reachesAt, 12) * (1 - seen) }} />
                  <Digit values={l.values} x={PIC_X} y={l.cy - PIC / 2} cell={CELL} opacity={seen} />
                  <div style={{ position: "absolute", left: PIC_X, top: l.cy + PIC / 2 + 12, ...note(24, i === 0 || now > 0.5 ? INK : ACCENT_INK), whiteSpace: "nowrap", opacity: i === 0 ? ease(frame, inkAt, 10) : ease(frame, doesntAt + 18, 10) }}>
                    {i === 0 || now > 0.5 ? "Ink is 1, paper is 0" : "Ink is 0, paper is 1"}
                  </div>
                  <Arrow points={[[PIC_X + PIC + 14, l.cy], [NET_X - 12, l.cy]]} at={l.saidAt - 14} />
                  <Cell x={NET_X} y={l.cy - 36} w={NET_W} h={72} size={26} opacity={ease(frame, l.saidAt - 12, 10)}>
                    Network
                  </Cell>
                  <Arrow points={[[NET_X + NET_W + 12, l.cy], [SAID_X - 14, l.cy]]} at={l.saidAt - 4} />
                  <div style={{ position: "absolute", left: SAID_X, top: l.cy - 70, height: 140, display: "flex", alignItems: "center", ...note(120, good ? OK_INK : ACCENT_INK), lineHeight: 1, fontWeight: 600, opacity: said }}>
                    {i === 1 && good ? one.good : l.said}
                  </div>
                </React.Fragment>
              );
            })}
            <Ink at={matchAt + 14} dur={16} style={{ left: NET_X, top: mid - 22, whiteSpace: "nowrap", ...note(32, OK_INK), fontWeight: 600 }}>
              Live: {SERVE.fixedRight} of {SERVE.test} right
            </Ink>
          </div>
        ) : null}
      </Drift>
    </AbsoluteFill>
  );
};
