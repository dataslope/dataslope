import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { arrowHead } from "../../components/arrow";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { note } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { SCRIPT_BATCH, TRAIN } from "./code";
import { BATCH, two } from "./data";
import {
  ACCENT,
  ACCENT_INK,
  Axes,
  BAR,
  clamp01,
  COL,
  Curve,
  Digit,
  Drift,
  glide,
  Headline,
  INK,
  INK_SOFT,
  Kicker,
  Line,
  lineOf,
  MARK_BAD,
  MARK_OK,
  OK,
  OK_INK,
  type Plot,
  plotX,
  plotY,
  RIGHT,
  Script,
  Svg,
  TOP,
  Value,
} from "./parts";

/** Ten weights and the way each gradient points, in px on the page. Only a
 *  picture of the idea: the script's network has 2,410 of them. */
const WEIGHTS = [18, -34, 6, 40, -12, 28, -44, 12, -22, 34];
const GRADS = [-62, 54, 70, -66, -52, -78, 74, 58, 66, -56];

/**
 * The test that tells the suspects apart. The script's own loop, on the same
 * 32 pictures 300 times: what a working loop would do is dashed in, and the
 * red line doesn't move. Then the loop's three lines, read in order over ten
 * weights: the arrows are worked out, wiped, and the step moves nothing. The
 * two lines trade places, the weights move, and the loss falls along the
 * dashed line. The curves are check.mjs's.
 */
export const BatchScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("batch").from;
  const takeAt = n.word("batch", "Take thirty-two pictures");
  const aloneAt = n.word("batch", "train on those alone");
  const overAt = n.word("batch", "over and over");
  const worksAt = n.word("batch", "A working loop");
  const dropsAt = n.word("batch", "the loss drops");
  const nothingAt = n.word("batch", "almost nothing");
  const stepsAt = n.word("batch-stuck", "Three hundred steps");
  const hasntAt = n.word("batch-stuck", "it hasn't moved");
  const wrongAt = n.word("batch-stuck", "Wrong labels");
  const faultAt = n.word("batch-stuck", "so the fault");
  const readAt = n.beat("batch-loop").from;
  const backAt = n.word("batch-loop", "Backward works out");
  const whichAt = n.word("batch-loop", "which way to move");
  const zeroAt = n.word("batch-loop", "Zero grad wipes");
  const stepAt = n.word("batch-loop", "Then step moves");
  const leftAt = n.word("batch-loop", "by what's left");
  const isZeroAt = n.word("batch-loop", "which is zero");
  const wipeAt = n.word("batch-fix", "Wipe first");
  const workAt = n.word("batch-fix", "then work out");
  const andAt = n.word("batch-fix", "and the loss on those");
  const fallsAt = n.word("batch-fix", "falls to point");
  const end = n.beat("batch-fix").to;

  const plot: Plot = { x0: COL + 60, x1: RIGHT - 20, y0: y(664), y1: y(824), xMax: BATCH.steps, yMax: 2.5 };
  const xs = BATCH.loss.map((_, i) => i * BATCH.every);
  const picsOut = 1 - ease(frame, readAt - 4, 10);

  // The weights: arrows grow, are wiped, grow again, and carry the dots.
  const wx = (i: number) => COL + 40 + i * 78;
  const mid = y(430);
  const half = 118;
  const grown = (i: number) => glide(frame, backAt + 4 + i * 2, 18) * (1 - glide(frame, zeroAt + 2 + i, 14));
  const again = (i: number) => glide(frame, workAt + i, 14);
  const moved = glide(frame, andAt, 22);
  const machine = ease(frame, readAt, 14);
  const loop = (text: string) => lineOf(SCRIPT_BATCH, text);

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={takeAt} level={-32} />
      <Sfx name="el-tap" at={aloneAt} level={-34} />
      <Sfx name="el-pencil" at={dropsAt - 6} level={-37} />
      <Sfx name="el-pencil" at={stepsAt} level={-36} />
      <Sfx name="el-tap" at={faultAt} level={-31} />
      <Sfx name="el-pop" at={backAt + 4} level={-33} />
      <Sfx name="el-scratch" at={zeroAt + 2} level={-36} />
      <Sfx name="el-tap" at={isZeroAt} level={-32} />
      <Sfx name="el-whoosh" at={wipeAt} level={-35} />
      <Sfx name="el-pop" at={workAt} level={-34} />
      <Sfx name="el-chime" at={fallsAt + 26} level={-33} />

      <Drift from={from} to={end + 40} scale={0.014}>
        <Kicker at={from - 4}>One batch</Kicker>
        <Headline lead="Can it memorize 32 pictures?" at={from - 2} out={faultAt - 8} />
        <Headline lead="The fault is in the loop." at={faultAt - 2} />

        <Script
          at={from - 2}
          versions={[
            { src: TRAIN, at: 0 },
            { src: SCRIPT_BATCH, at: aloneAt },
          ]}
          trade={{ a: loop("loss.backward"), b: loop("opt.zero_grad"), at: wipeAt - 2 }}
          marks={[
            { line: loop("train[:32]"), at: aloneAt + 4, text: "[train[:32]]", out: stepsAt },
            { line: loop("range(300)"), at: overAt, text: "range(300)", out: readAt - 6 },
            { line: loop("loss.backward"), at: backAt, out: zeroAt },
            { line: loop("opt.zero_grad"), at: zeroAt, out: stepAt, color: MARK_BAD },
            { line: loop("opt.step"), at: stepAt, out: wipeAt - 4 },
            { line: loop("opt.zero_grad"), at: wipeAt, color: MARK_OK },
            { line: loop("loss.backward"), at: workAt, color: MARK_OK },
          ]}
          dim={[{ lines: [0, 9], at: faultAt }]}
        />

        {/* ── The 32 pictures ── */}
        {BATCH.pictures.map((p, i) => {
          const q = ease(frame, takeAt - 2 + i * 0.8, 8) * picsOut;
          return <Digit key={i} scan={p.scan} x={COL + (i % 8) * 102} y={y(TOP) + Math.floor(i / 8) * 86} cell={9} opacity={q} />;
        })}

        {/* ── Ten weights, and the way each should move ── */}
        {machine > 0 ? (
          <div style={{ position: "absolute", inset: 0, opacity: machine }}>
            <div style={{ position: "absolute", left: COL, top: y(TOP) - 4, display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap", ...note(24, INK) }}>
              <svg width={18} height={18}>
                <circle cx={9} cy={9} r={9} fill={INK} />
              </svg>
              a weight
              <span style={{ display: "flex", alignItems: "center", gap: 14, marginLeft: 34, opacity: ease(frame, whichAt - 4, 10) }}>
                <svg width={18} height={34} style={{ overflow: "visible" }}>
                  <path d="M9,33 V1" stroke={BAR} strokeWidth={5} />
                  <path d={arrowHead([[9, 33], [9, 24], [9, 14], [9, 1]], 15, 9)} fill="none" stroke={BAR} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                its gradient: which way to move
              </span>
            </div>
            <Svg>
              {WEIGHTS.map((w, i) => {
                const g = GRADS[i];
                const len = g * (grown(i) + again(i) * (1 - moved));
                const cy = mid - w - g * moved;
                const tip = cy - len;
                const headLen = Math.min(18, Math.abs(len) * 0.5);
                return (
                  <React.Fragment key={i}>
                    <line x1={wx(i)} x2={wx(i)} y1={mid - half} y2={mid + half} stroke={ds("gray", 200)} strokeWidth={2} />
                    {Math.abs(len) > 3 ? (
                      <>
                        <line x1={wx(i)} x2={wx(i)} y1={cy} y2={tip} stroke={BAR} strokeWidth={6} />
                        <path d={arrowHead([[wx(i), cy], [wx(i), (cy + tip) / 2], [wx(i), tip]], headLen, headLen * 0.58)} fill="none" stroke={BAR} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                      </>
                    ) : null}
                    <circle cx={wx(i)} cy={cy} r={11} fill={INK} />
                    <text x={wx(i)} y={mid + half + 36} textAnchor="middle" opacity={ease(frame, leftAt + i, 8) * (1 - ease(frame, wipeAt - 4, 8))} style={{ ...note(28), fontWeight: 600, fill: ACCENT_INK }}>
                      0
                    </text>
                  </React.Fragment>
                );
              })}
            </Svg>
          </div>
        ) : null}

        {/* ── The loss on those 32 ── */}
        <Axes
          plot={plot}
          at={worksAt - 14}
          yTicks={[0, 1, 2]}
          digits={0}
          xTicks={[0, 100, 200, 300].map((v) => ({ v }))}
          yTitle="Loss on these 32"
          xTitle="Steps"
        />
        <Curve plot={plot} xs={xs} ys={BATCH.loss} p={clamp01((frame - dropsAt + 6) / Math.max(1, nothingAt + 18 - dropsAt))} color={ds("gray", 400)} width={3.5} dash="4 9" dot={false} />
        <Ink at={worksAt + 4} dur={14} out={fallsAt - 6} style={{ left: plotX(plot, 96), top: plotY(plot, 1.32) - 16, whiteSpace: "nowrap", ...note(24, INK_SOFT) }}>
          What a working loop does
        </Ink>
        <Curve
          plot={plot}
          xs={[0, BATCH.steps]}
          ys={BATCH.stuck}
          p={clamp01((frame - stepsAt) / Math.max(1, hasntAt + 8 - stepsAt))}
          color={ACCENT}
          opacity={1 - 0.65 * ease(frame, fallsAt, 14)}
        />
        <Value at={hasntAt} x={plotX(plot, BATCH.steps)} y={plotY(plot, BATCH.stuck[1]) - 34} align="right" color={ACCENT_INK} size={26} out={fallsAt}>
          {two(BATCH.stuck[1])}
        </Value>
        <Curve plot={plot} xs={xs} ys={BATCH.loss} p={clamp01((frame - fallsAt + 6) / 34)} color={OK} />
        <Value at={fallsAt + 26} x={plotX(plot, BATCH.steps)} y={plotY(plot, 0) - 40} align="right" color={OK_INK} size={28}>
          {two(BATCH.end)}
        </Value>
        <Line at={wrongAt} out={readAt - 4} x={COL} y={y(TOP) + 4 * 86 + 4} size={24} color={INK_SOFT}>
          A working loop memorizes wrong labels too
        </Line>
      </Drift>
    </AbsoluteFill>
  );
};
