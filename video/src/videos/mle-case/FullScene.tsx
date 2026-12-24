import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { note } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { SCRIPT_BIG, SCRIPT_LOOP_FIXED } from "./code";
import { BIG, FULL, int, two } from "./data";
import {
  ACCENT,
  ACCENT_INK,
  Axes,
  clamp01,
  COL,
  Curve,
  Drift,
  Fade,
  glide,
  Headline,
  INK_SOFT,
  Kicker,
  lerp,
  Line,
  lineOf,
  MARK_OK,
  Marks,
  MarksHead,
  marksHeight,
  MARKS_W,
  OK,
  OK_INK,
  type Plot,
  plotX,
  plotY,
  RIGHT,
  Script,
  Tick,
  TOP,
  Value,
  X0,
} from "./parts";

/**
 * The turn. The mended loop's full run, ten passes: 2.30 to 2.25. Then the
 * usual advice, on the same chart and the same axes, which stretch from
 * 10 passes to 150: the bigger network's loss falls to 0.02, in green, with a
 * check beside it. Then the script gives its place to the digits the model
 * hasn't seen, and the green line turns red with them.
 */
export const FullScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("full").from;
  const tenAt = n.word("full", "Ten passes");
  const toAt = n.word("full", "to two point two five");
  const stuckAt = n.word("full", "Still stuck");
  const adviceAt = n.word("full-tempt", "This time");
  const biggerAt = n.word("full-tempt", "A much bigger network");
  const longerAt = n.word("full-tempt", "trained for much longer");
  const downAt = n.word("full-tempt", "takes the loss down");
  const twoAt = n.word("full-tempt", "point oh two");
  const stopAt = n.word("full-tempt", "You could stop here");
  const showAt = n.beat("full-held").from;
  const digitsAt = n.word("full-held", "digits it hasn't seen");
  const scoresAt = n.word("full-held", "it scores one in ten");
  const guessAt = n.word("full-held", "That's guessing again");
  const everyAt = n.word("full-turn", "It memorized every answer");
  const plainAt = n.word("full-turn", "Plain overfitting");
  const lookAt = n.word("full-turn", "so look at the answers");
  const end = n.beat("full-turn").to;

  const stretch = glide(frame, longerAt + 4, 34);
  const plot: Plot = { x0: COL + 60, x1: RIGHT - 20, y0: y(300), y1: y(824), xMax: lerp(10, BIG.epochs, stretch), yMax: 2.5 };
  const xs1 = [0, ...FULL.loss.map((_, i) => i + 1)];
  const xs2 = [0, ...BIG.loss.map((_, i) => i + 1)];
  const bad = ease(frame, scoresAt + 10, 16);
  const landed = twoAt + 14;
  const p2 = clamp01((frame - downAt) / Math.max(1, landed - downAt));
  const net = lineOf(SCRIPT_BIG, "Net(");
  const epochs = lineOf(SCRIPT_BIG, "for epoch");
  const gridTop = y(TOP) + 56;
  const barTop = gridTop + marksHeight(FULL.test) + 44;

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={tenAt} level={-36} />
      <Sfx name="el-tap" at={stuckAt} level={-32} />
      <Sfx name="el-tap" at={biggerAt + 6} level={-32} />
      <Sfx name="el-whoosh" at={longerAt + 4} level={-36} />
      <Sfx name="el-pencil" at={downAt} level={-35} />
      <Sfx name="el-chime" at={landed} level={-32} />
      <Sfx name="el-pop" at={digitsAt - 4} level={-33} />
      <Sfx name="el-scratch" at={scoresAt + 6} level={-34} />
      <Sfx name="el-tap" at={everyAt + 6} level={-33} />

      <Drift from={from} to={end + 40} scale={0.014}>
        <Kicker at={from - 4}>The full run</Kicker>
        <Headline lead="Ten passes:" turn="2.30 to 2.25." at={tenAt - 4} turnAt={toAt - 14} out={adviceAt - 8} />
        <Headline lead="Bigger, for longer:" turn="down to 0.02." at={adviceAt} turnAt={twoAt - 4} out={showAt - 8} />
        <Headline lead="On digits it hasn’t seen," turn="it’s guessing again." at={showAt} turnAt={guessAt - 2} />

        <Script
          at={from - 2}
          out={showAt - 6}
          versions={[
            { src: SCRIPT_LOOP_FIXED, at: 0 },
            { src: SCRIPT_LOOP_FIXED.replace("Net(64, 32, 10)", "Net(64, 512, 10)"), at: biggerAt + 6 },
            { src: SCRIPT_BIG, at: longerAt + 4 },
          ]}
          marks={[
            { line: lineOf(SCRIPT_BIG, "opt.zero_grad"), at: from + 8, color: MARK_OK },
            { line: lineOf(SCRIPT_BIG, "loss.backward"), at: from + 12, color: MARK_OK },
            { line: net, at: biggerAt + 6, text: "Net(64, 512, 10)" },
            { line: epochs, at: longerAt + 4, text: "range(150)" },
          ]}
        />

        {/* ── One chart for both runs ── */}
        <Axes
          plot={plot}
          at={from + 4}
          yTicks={[0, 0.5, 1, 1.5, 2, 2.5]}
          xTicks={[
            ...[0, 2, 4, 6, 8].map((v) => ({ v, opacity: v === 0 ? 1 : clamp01(1 - stretch * 5) })),
            { v: 10, opacity: clamp01(1 - stretch * 5) + clamp01(stretch * 4 - 3) },
            ...[50, 100, 150].map((v) => ({ v, opacity: clamp01(stretch * 4 - 3) })),
          ]}
          yTitle="Loss"
          xTitle="Passes over the data"
        />
        <Curve plot={plot} xs={xs1} ys={[FULL.start, ...FULL.loss]} p={clamp01((frame - tenAt) / Math.max(1, toAt + 26 - tenAt))} color={ACCENT} />
        <Value at={tenAt + 4} out={longerAt} x={plotX(plot, 0) + 14} y={plotY(plot, FULL.start) + 44} align="left" color={ACCENT_INK}>
          {two(FULL.start)}
        </Value>
        <Value at={toAt + 20} out={longerAt} x={RIGHT - 20} y={plotY(plot, FULL.loss[9]) + 44} align="right" color={ACCENT_INK}>
          {two(FULL.loss[9])}
        </Value>
        <Value at={longerAt + 36} x={plotX(plot, 10) + 6} y={plotY(plot, FULL.loss[9]) - 30} align="left" size={24} color={ACCENT_INK}>
          2.25, the small network
        </Value>
        <Curve plot={plot} xs={xs2} ys={[BIG.start, ...BIG.loss]} p={p2} color={`color-mix(in srgb, ${ACCENT} ${Math.round(bad * 100)}%, ${OK})`} />
        <Ink at={landed - 4} dur={12} style={{ left: RIGHT - 220, width: 200, top: plotY(plot, 0) - 78, textAlign: "right", ...note(40, bad > 0.5 ? ACCENT_INK : OK_INK), fontWeight: 600 }}>
          {two(BIG.loss[BIG.loss.length - 1])}
        </Ink>
        <Tick at={stopAt - 6} out={scoresAt} x={RIGHT - 164} y={plotY(plot, 0) - 72} size={38} />

        {/* ── The digits it hasn't seen, in the script's place ── */}
        <MarksHead
          x={X0}
          y={y(TOP) - 2}
          at={digitsAt - 6}
          count={
            <Fade at={scoresAt + 18}>
              <span style={{ color: ACCENT_INK }}>
                {BIG.right} of {BIG.test} right
              </span>
            </Fade>
          }
        >
          Digits it hasn’t seen
        </MarksHead>
        <Marks x={X0} y={gridTop} n={BIG.test} at={digitsAt - 6} states={[{ mask: BIG.marks, at: scoresAt }]} />
        <MarksHead
          x={X0}
          y={barTop}
          at={everyAt - 2}
          count={
            <span style={{ color: OK_INK }}>
              {int(BIG.trainRight)} of {int(BIG.train)} right
            </span>
          }
        >
          Digits it trained on
        </MarksHead>
        <div style={{ position: "absolute", left: X0, top: barTop + 48, width: MARKS_W * ease(frame, everyAt + 4, 26), height: 26, borderRadius: 4, background: OK }} />
        <Line at={plainAt} x={X0} y={barTop + 92} size={24} color={INK_SOFT}>
          Plain overfitting would still beat guessing<Fade at={lookAt}>, so look at the labels</Fade>
        </Line>
      </Drift>
    </AbsoluteFill>
  );
};
