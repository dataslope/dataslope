import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { M } from "../../editorial/math";
import { note } from "../../editorial/style";
import { Badge, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { TRAIN } from "./code";
import { STUCK, TEN, two } from "./data";
import { Arrow, BAR, clamp01, COL, Digit, Drift, Fade, Headline, INK, INK_SOFT, Kicker, Line, lineOf, Script, scriptLineY, Svg, TOP, X0 } from "./parts";

const PITCH = 168;
const CELL = 14;
const PIC = CELL * 8;
const picX = (d: number) => X0 + d * PITCH + (PITCH - PIC) / 2;

/** A bracket along the script's right side, drawn down on `at`. */
const Bracket: React.FC<{ x: number; y0: number; y1: number; at: number }> = ({ x, y0, y1, at }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 16);
  if (p <= 0) return null;
  return (
    <Svg>
      <path d={`M${x},${y0} H${x + 16} V${y1} H${x}`} fill="none" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} />
    </Svg>
  );
};

/**
 * Reading the number, then the one thing worth asking. Ten digits, one even
 * chance each, and the log of ten is the loss the script prints: it is still
 * guessing. Then the script comes back in its place and splits into its two
 * halves, the data and the training loop, both of them suspects.
 */
export const AskScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("ask").from;
  const tenAt = n.word("ask", "Ten, one for each");
  const evenAt = n.word("ask", "Give each an even chance");
  const logAt = n.word("ask", "the log of ten");
  const valueAt = n.word("ask", "two point three");
  const slowAt = n.word("ask", "This model isn't");
  const guessAt = n.word("ask", "It's still guessing");
  const newAt = n.beat("ask-new").from;
  const neverAt = n.word("ask-new", "Never");
  const wroteAt = n.word("ask-new", "The assistant wrote all of it");
  const dataAt = n.word("ask-new", "so the data");
  const loopAt = n.word("ask-new", "the training loop");
  const bothAt = n.word("ask-new", "both suspects");
  const testAt = n.word("ask-new", "you want one test");
  const apartAt = n.word("ask-new", "tells them apart");
  const end = n.beat("ask-new").to;

  const out = newAt - 10;
  const gone = 1 - ease(frame, out, 10);
  const barBase = y(634);
  const barH = 176;
  const top = y(TOP);
  const dataMid = top + (scriptLineY(0) + scriptLineY(6)) / 2;
  const loopMid = top + (scriptLineY(lineOf(TRAIN, "for epoch")) + scriptLineY(16)) / 2;
  const testMid = (dataMid + loopMid) / 2;

  return (
    <AbsoluteFill>
      {TEN.map((_, d) => (d % 2 === 0 ? <Sfx key={d} name="el-tap" at={tenAt + d * 4} level={-37} /> : null))}
      <Sfx name="el-pop" at={evenAt + 4} level={-32} />
      <Sfx name="el-chime" at={valueAt + 2} level={-34} />
      <Sfx name="el-whoosh" at={newAt - 6} level={-37} />
      <Sfx name="el-pencil" at={dataAt} level={-36} />
      <Sfx name="el-pencil" at={loopAt} level={-36} />
      <Sfx name="el-pop" at={testAt} level={-32} />

      <Drift from={from} to={end + 40} scale={0.014}>
        <Kicker at={from - 4}>Before any fix</Kicker>
        <Headline lead="First, read the number:" turn={`${two(STUCK.start)}.`} at={from - 2} turnAt={from + 10} out={slowAt - 8} />
        <Headline lead="It isn’t learning slowly." turn="It’s still guessing." at={slowAt - 2} turnAt={guessAt - 2} out={out} />
        <Headline lead="Has it ever trained anything?" turn="Never." at={newAt - 2} turnAt={neverAt - 2} />

        {/* ── Ten digits, one even chance each ── */}
        <Line at={tenAt - 2} out={out} x={X0} y={y(270)} size={40}>
          Ten classes<Fade at={evenAt}>, an even chance each</Fade>
        </Line>
        <Ink at={logAt - 2} dur={18} out={out} style={{ left: 980, top: y(250), whiteSpace: "nowrap", ...note(76, INK) }}>
          <M>log 10 = </M>
          <Fade at={valueAt - 2}>
            <M>2.30</M>
          </Fade>
        </Ink>
        <Line at={valueAt + 10} out={out} x={984} y={y(250) + 112} size={24} color={INK_SOFT}>
          The natural log: the loss of an even guess, and of this script
        </Line>
        {TEN.map((scan, d) => {
          const q = ease(frame, tenAt - 2 + d * 4, 10);
          const b = ease(frame, evenAt + d * 1.5, 20);
          return (
            <React.Fragment key={d}>
              <Digit scan={scan} x={picX(d)} y={y(668) + (1 - q) * 12} cell={CELL} opacity={q * gone} />
              <div style={{ position: "absolute", left: picX(d), width: PIC, top: barBase - barH * b, height: barH * b, background: BAR, borderRadius: "3px 3px 0 0", opacity: gone }} />
              <div style={{ position: "absolute", left: picX(d) - 20, width: PIC + 40, top: barBase - barH - 44, textAlign: "center", whiteSpace: "nowrap", ...note(24, INK), fontWeight: 600, opacity: clamp01(b * 2 - 1) * gone }}>
                10%
              </div>
              <div style={{ position: "absolute", left: picX(d), width: PIC, top: y(668) + PIC + 16, textAlign: "center", ...note(30, INK), fontWeight: 600, opacity: q * gone }}>{d}</div>
            </React.Fragment>
          );
        })}
        <Svg opacity={ease(frame, evenAt - 4, 12) * gone}>
          <line x1={X0} x2={X0 + PITCH * 10} y1={barBase} y2={barBase} stroke={INK} strokeWidth={2} />
        </Svg>

        {/* ── Two suspects ── */}
        <Script at={newAt - 2} versions={[{ src: TRAIN, at: 0 }]} />
        <Bracket x={936} y0={top + scriptLineY(0) - 14} y1={top + scriptLineY(6) + 14} at={dataAt} />
        <Bracket x={936} y0={top + scriptLineY(10) - 14} y1={top + scriptLineY(16) + 14} at={loopAt} />
        {[
          { text: "The data", mid: dataMid, at: dataAt + 6 },
          { text: "The training loop", mid: loopMid, at: loopAt + 6 },
        ].map((s, i) => (
          <Ink key={i} at={s.at} dur={14} style={{ left: COL, top: s.mid - 27, height: 54, display: "flex", alignItems: "center", gap: 24, whiteSpace: "nowrap", ...note(40, INK), fontWeight: 600 }}>
            {s.text}
            <span style={{ opacity: ease(frame, bothAt + i * 5, 10) }}>
              <Badge tone="red" size={36}>
                suspect
              </Badge>
            </span>
          </Ink>
        ))}
        <Line at={wroteAt} out={testAt - 4} x={COL} y={testMid - 18} size={28} color={INK_SOFT}>
          The assistant wrote both, and neither has worked before
        </Line>
        <Line at={testAt} x={COL} y={testMid - 23} size={34} weight={600}>
          One test<Fade at={apartAt - 2}> that tells them apart</Fade>
        </Line>
        <Arrow points={[[COL + 64, testMid - 40], [COL + 64, dataMid + 50]]} at={apartAt} head={16} width={3} />
        <Arrow points={[[COL + 64, testMid + 40], [COL + 64, loopMid - 50]]} at={apartAt} head={16} width={3} />
      </Drift>
    </AbsoluteFill>
  );
};
