import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { note } from "../../editorial/style";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { SCRIPT_FAST, TRAIN } from "./code";
import { STUCK, SWEEP, TEN, two } from "./data";
import {
  ACCENT,
  ACCENT_INK,
  Anteater,
  Axes,
  clamp01,
  COL,
  Curve,
  Digit,
  Drift,
  Fade,
  HAIRLINE,
  Headline,
  INK,
  INK_SOFT,
  Kicker,
  Line,
  lineOf,
  type Plot,
  plotX,
  plotY,
  RIGHT,
  Script,
  Svg,
  TOP,
  Value,
} from "./parts";

/** Eight of the ten digits, as a sample of what the script reads. */
const SAMPLE = [5, 0, 4, 1, 9, 2, 6, 3];
const RATES = [...new Set(SWEEP.map((s) => s.lr))];
const UNITS = [...new Set(SWEEP.map((s) => s.hidden))];

/**
 * The prompt and the fast answer. The script stands on the left, where it
 * stands for the rest of the video; the loss draws on the right, ten passes
 * at 2.30. Then the assistant's three suggestions change their three places
 * in the script, and the nine runs they make draw nine flat lines.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("hook").from;
  const wontAt = n.word("hook", "The loss won't");
  const debugAt = n.word("hook", "Debug it");
  const lossBeat = n.beat("hook-loss").from;
  const digitsAt = n.word("hook-loss", "handwritten digits");
  const lossAt = n.word("hook-loss", "The loss");
  const wrongAt = n.word("hook-loss", "how wrong it is");
  const startAt = n.word("hook-loss", "starts at two point three");
  const tenAt = n.word("hook-loss", "Ten passes");
  const stillAt = n.word("hook-loss", "still two point three");
  const answerAt = n.word("fast", "The assistant has an answer");
  const lrAt = n.word("fast", "The learning rate's");
  const lowerAt = n.word("fast", "lower it");
  const biggerAt = n.word("fast", "Use a bigger network");
  const longerAt = n.word("fast", "Train for longer");
  const runAt = n.word("fast-run", "so you run it");
  const ratesAt = n.word("fast-run", "three lower rates");
  const netsAt = n.word("fast-run", "three bigger networks");
  const timesAt = n.word("fast-run", "three times as long");
  const nineAt = n.word("fast-run", "Nine runs");
  const nobodyAt = n.word("fast-run", "nobody has asked");
  const end = n.beat("fast-run").to;

  const plot: Plot = { x0: COL + 60, x1: RIGHT - 20, y0: y(414), y1: y(824), xMax: 10, yMax: 2.5 };
  const flat = clamp01((frame - tenAt) / Math.max(1, stillAt + 10 - tenAt));

  // Nine small charts, rates down and networks across.
  const colW = 204;
  const colX = (j: number) => COL + 156 + j * (colW + 16);
  const rowH = 176;
  const rowTop = (i: number) => y(TOP) + 74 + i * (rowH + 16);
  const lineTop = 48;
  const drawAt = (k: number) => nineAt + k * 6;

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={from + 6} level={-36} />
      <Sfx name="el-pop" at={from + 10} level={-32} />
      <Sfx name="el-tap" at={startAt} level={-32} />
      <Sfx name="el-pencil" at={tenAt} level={-36} />
      <Sfx name="el-tap" at={lowerAt} level={-32} />
      <Sfx name="el-tap" at={biggerAt + 8} level={-32} />
      <Sfx name="el-tap" at={longerAt + 4} level={-32} />
      <Sfx name="el-whoosh" at={runAt} level={-37} />
      {SWEEP.map((_, k) => (k % 3 === 0 ? <Sfx key={k} name="el-pencil" at={drawAt(k)} level={-38} /> : null))}

      <Drift from={from} to={end + 40} scale={0.014}>
        <Kicker at={from - 4}>A case, start to finish</Kicker>
        <Headline lead="The loss won’t go down." turn="Debug it." at={wontAt - 2} turnAt={debugAt - 2} />

        <Script
          at={from - 2}
          stagger={2.4}
          versions={[
            { src: TRAIN, at: 0 },
            { src: TRAIN.replace("lr=0.5", "lr=0.1"), at: lowerAt },
            { src: TRAIN.replace("lr=0.5", "lr=0.1").replace("Net(64, 32, 10)", "Net(64, 256, 10)"), at: biggerAt + 8 },
            { src: SCRIPT_FAST, at: longerAt + 4 },
          ]}
          marks={[
            { line: lineOf(TRAIN, "lr=0.5"), at: lrAt, text: "lr=0.5", out: lowerAt },
            { line: lineOf(TRAIN, "lr=0.5"), at: lowerAt, text: "lr=0.1" },
            { line: lineOf(TRAIN, "Net("), at: biggerAt + 8, text: "Net(64, 256, 10)" },
            { line: lineOf(TRAIN, "for epoch"), at: longerAt + 4, text: "range(30)" },
          ]}
        />
        <Anteater
          at={from + 10}
          left={COL + 30}
          top={y(400)}
          width={740}
          to={{ at: lossBeat - 10, left: 1600, top: y(98), width: 200 }}
        />

        {/* ── What it reads, and its loss ── */}
        {SAMPLE.map((d, i) => {
          const q = ease(frame, digitsAt - 2 + i * 3, 10) * (1 - ease(frame, answerAt - 4, 10));
          return <Digit key={i} scan={TEN[d]} x={COL + i * 102} y={y(TOP) + (1 - q) * 10} cell={9} opacity={q} />;
        })}
        <Axes
          plot={plot}
          at={lossAt - 2}
          out={runAt}
          yTicks={[0, 0.5, 1, 1.5, 2, 2.5]}
          xTicks={[0, 2, 4, 6, 8, 10].map((v) => ({ v }))}
          yTitle={
            <>
              Loss<Fade at={wrongAt - 2}>: how wrong it is</Fade>
            </>
          }
          xTitle="Passes over the data"
        />
        <div style={{ opacity: 1 - ease(frame, runAt, 10) }}>
          <Curve plot={plot} xs={[0, 10]} ys={[STUCK.start, STUCK.loss[9]]} p={Math.max(frame >= startAt ? 0.0001 : 0, flat)} color={ACCENT} />
        </div>
        <Value at={startAt + 2} out={runAt} x={plotX(plot, 0) + 26} y={plotY(plot, STUCK.start) + 32} align="left" color={ACCENT_INK}>
          {two(STUCK.start)}
        </Value>
        <Value at={stillAt} out={runAt} x={plotX(plot, 10)} y={plotY(plot, STUCK.loss[9]) + 32} align="right" color={ACCENT_INK}>
          {two(STUCK.loss[9])}
        </Value>

        {/* ── Nine runs ── */}
        {UNITS.map((u, j) => (
          <div key={u} style={{ position: "absolute", left: colX(j), width: colW, top: y(TOP) + 10, textAlign: "center", whiteSpace: "nowrap", ...note(22, INK), fontWeight: 600, opacity: ease(frame, netsAt + j * 4, 10) }}>
            {u} units
          </div>
        ))}
        {RATES.map((r, i) => (
          <div key={r} style={{ position: "absolute", left: COL, top: rowTop(i) + lineTop - 30 + rowH / 2 - 34, whiteSpace: "nowrap", ...note(22, INK), fontWeight: 600, opacity: ease(frame, ratesAt + i * 4, 10) }}>
            Rate {r}
          </div>
        ))}
        {SWEEP.map((s, k) => {
          const i = RATES.indexOf(s.lr);
          const j = UNITS.indexOf(s.hidden);
          const shown = ease(frame, Math.max(ratesAt + i * 4, netsAt + j * 4), 10);
          const p = ease(frame, drawAt(k), 18);
          const [x0, x1, y0, y1] = [colX(j) + 8, colX(j) + colW - 8, rowTop(i), rowTop(i) + rowH - 34];
          const ly = y1 - (s.last / 2.5) * (y1 - y0);
          return (
            <React.Fragment key={k}>
              <Svg opacity={shown}>
                <path d={`M${x0},${y0} V${y1} H${x1}`} fill="none" stroke={HAIRLINE} strokeWidth={1.5} />
                {p > 0 ? <line x1={x0 + 3} x2={x0 + 3 + (x1 - x0 - 3) * p} y1={ly} y2={ly} stroke={ACCENT} strokeWidth={5} strokeLinecap="round" /> : null}
              </Svg>
              <Value at={drawAt(k) + 10} x={(x0 + x1) / 2} y={ly + 34} size={24} color={ACCENT_INK}>
                {s.last.toFixed(1)}
              </Value>
            </React.Fragment>
          );
        })}
        <Line at={timesAt} x={COL} y={rowTop(3) + 2} size={24} color={INK_SOFT}>
          30 passes each
          <Fade at={nobodyAt}>
            <span style={{ color: ACCENT_INK, fontWeight: 600 }}>. Nobody has asked what’s wrong</span>
          </Fade>
        </Line>
        {/* The fast answer, in the digits' place. */}
        <Line at={answerAt} out={runAt} x={COL} y={y(TOP) + 6} size={26} color={INK_SOFT}>
          The assistant’s answer
        </Line>
        <Line at={lowerAt} out={runAt} x={COL} y={y(TOP) + 46} size={30} weight={600}>
          Lower rate<Fade at={biggerAt + 8}>, bigger network</Fade>
          <Fade at={longerAt + 4}>, longer run</Fade>
        </Line>
      </Drift>
    </AbsoluteFill>
  );
};
