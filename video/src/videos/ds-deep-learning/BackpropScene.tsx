import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard, Tick } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BLUE_INK, INK, INK_SOFT, PAPER, TABULAR, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { MONO } from "../../theme/fonts";
import { I, M, MathRun } from "../../editorial/math";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { BACKPROP } from "./data";
import { Drift, ElbowArrow, Mark, num, OK_INK, Tagline, X0 } from "./parts";

const ROW = 470;
const BOX_H = 96;
/** The chain, left to right: an operation, the value it hands on, with
 *  arrows of 60 px between them (they were 20 px stubs that read as glyphs). */
const OPS = [
  { x: 150, w: 230, text: <M>w · x + b</M> },
  { x: 640, w: 150, text: <M>sigmoid</M> },
  { x: 1080, w: 220, text: <M>(a − y)²</M> },
];
const VALS = [
  { x: 460, name: <I>z</I> },
  { x: 870, name: <I>a</I> },
  { x: 1380, name: "loss" },
];
const ARROW = 60;
const SLOPE_Y = 630;
const PRODUCT_Y = 780;

/** A step of the computation: a rounded box with its operation in it. */
const Op: React.FC<{ x: number; w: number; top: number; height: number; at: number; children: React.ReactNode }> = ({
  x,
  w,
  top,
  height,
  at: from,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame, from, 12);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top,
        width: w,
        height,
        boxSizing: "border-box",
        border: `2.4px solid ${INK}`,
        borderRadius: 10,
        background: PAPER,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: p,
        transform: `translateY(${(1 - p) * 8}px)`,
        fontFamily: MONO,
        fontSize: 27,
        fontWeight: 500,
        color: INK,
        fontVariantLigatures: "none",
      }}
    >
      {children}
    </div>
  );
};

/**
 * Question 4 on one sigmoid neuron (x 1.5, w 0.8, b -0.2, target 1): the
 * forward values left to right, then the error sent back right to left, a
 * local slope under each step, -0.538, 0.197 and 1.5, multiplied into the
 * weight's gradient, -0.159, which nudging the weight by hand confirms.
 */
export const BackpropScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("backprop").from;
  const qAt = n.word("backprop", "Question four");
  const textAt = n.word("backprop", "What is backpropagation");
  const chainAt = n.word("backprop", "It's the chain rule");
  const backAt = n.word("backprop", "run backward from the loss");
  const localAt = n.word("backprop", "its own local slope");
  const sweepAt = n.word("backprop", "One backward sweep");
  const costAt = n.word("backprop", "for about the cost");
  const thisAt = n.word("backprop-chain", "For this one neuron");
  const s1At = n.word("backprop-chain", "minus point five four");
  const s2At = n.word("backprop-chain", "point two, and");
  const s3At = n.word("backprop-chain", "one point five");
  const prodAt = n.word("backprop-chain", "Their product");
  const handAt = n.word("backprop-chain", "nudging the weight by hand");
  const end = n.beat("backprop-chain").to;

  const B = BACKPROP;
  const fwd = [num(B.z, 1), B.a.toFixed(3), B.loss.toFixed(3)];
  const slopes = [
    { x: OPS[0].x, w: OPS[0].w, text: <M>{`∂z/∂w = ${B.dz_dw}`}</M>, at: s3At },
    { x: OPS[1].x - 30, w: OPS[1].w + 60, text: <M>{`∂a/∂z = ${B.da_dz.toFixed(3)}`}</M>, at: s2At },
    { x: OPS[2].x, w: OPS[2].w, text: <M>{`∂loss/∂a = ${num(B.dL_da, 3)}`}</M>, at: s1At },
  ];
  const mid = y(ROW) + h(BOX_H) / 2;

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={chainAt} level={-36} />
      <Sfx name="el-whoosh" at={backAt + 2} level={-34} />
      <Sfx name="el-tap" at={s1At} level={-36} />
      <Sfx name="el-tap" at={s2At} level={-36} />
      <Sfx name="el-tap" at={s3At} level={-36} />
      <Sfx name="el-pop" at={prodAt + 4} level={-32} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={4} at={qAt - 4} textAt={textAt - 4} size={60}>
          What is backpropagation, intuitively?
        </QuestionCard>

        <Note at={chainAt - 2} x={X0} y={y(300)}>
          <span style={{ ...note(27, INK), whiteSpace: "nowrap" }}>
            The chain rule, run backward:{" "}
            <span style={{ opacity: ease(frame, sweepAt - 2, 10) }}>
              one sweep gives every weight its gradient,{" "}
              <span style={{ opacity: ease(frame, costAt - 2, 10) }}>at about the cost of the forward pass</span>
            </span>
          </span>
        </Note>

        {/* ── The forward pass, left to right ── */}
        <Tagline x={OPS[0].x + OPS[0].w / 2} y={y(ROW) - h(44)} width={OPS[0].w + 160} align="center" at={thisAt - 4} size={21} color={BLUE_INK}>
          <M>{`w = ${B.w}, x = ${B.x}, b = ${num(B.b, 1)}`}</M>
        </Tagline>
        <Tagline x={OPS[2].x + OPS[2].w / 2} y={y(ROW) - h(44)} width={OPS[2].w} align="center" at={thisAt} size={21} color={BLUE_INK}>
          target <M>{`y = ${B.y}`}</M>
        </Tagline>
        {OPS.map((op, i) => (
          <React.Fragment key={op.x}>
            <Op x={op.x} w={op.w} top={y(ROW)} height={h(BOX_H)} at={chainAt + i * 4}>
              {op.text}
            </Op>
            <ElbowArrow points={[[op.x + op.w + 8, mid], [op.x + op.w + 8 + ARROW, mid]]} at={chainAt + 2 + i * 4} color={INK_SOFT} width={2} head={11} />
            <Tagline x={VALS[i].x} y={mid - h(18)} at={chainAt + 4 + i * 4} size={26} color={BLUE_INK}>
              <MathRun>
                {VALS[i].name} = {fwd[i]}
              </MathRun>
            </Tagline>
            {i < OPS.length - 1 ? (
              <ElbowArrow points={[[OPS[i + 1].x - 8 - ARROW, mid], [OPS[i + 1].x - 8, mid]]} at={chainAt + 4 + i * 4} color={INK_SOFT} width={2} head={11} />
            ) : null}
          </React.Fragment>
        ))}

        {/* ── The error, sent back, with a local slope under each step ── */}
        <ElbowArrow points={[[1420, y(SLOPE_Y) - h(26)], [OPS[0].x + 10, y(SLOPE_Y) - h(26)]]} at={backAt} dur={30} color={ACCENT} width={2.4} head={13} />
        <Tagline x={1440} y={y(SLOPE_Y) - h(44)} at={backAt + 4} size={21} color={ACCENT_INK}>
          back from the loss
        </Tagline>
        <Tagline x={1440} y={y(SLOPE_Y)} at={localAt} size={21}>
          each step&apos;s local slope
        </Tagline>
        {slopes.map((s) => (
          <Tagline key={s.x} x={s.x + s.w / 2} y={y(SLOPE_Y)} width={s.w + 80} align="center" at={s.at - 2} size={23} color={ACCENT_INK}>
            {s.text}
          </Tagline>
        ))}

        {/* ── Multiplied: the weight's gradient, and the same by hand ── */}
        <Note at={prodAt - 2} x={X0} y={y(PRODUCT_Y)}>
          <MathRun style={{ fontSize: 34, color: INK, ...TABULAR }}>
            ∂loss/∂<I>w</I> = {num(B.dL_da, 3)} × {B.da_dz.toFixed(3)} × {B.dz_dw} ={" "}
            <Mark at={prodAt + 6}>
              <span style={{ color: ACCENT_INK }}>{num(B.grad, 3)}</span>
            </Mark>
          </MathRun>
        </Note>
        <Note at={handAt - 2} x={1080} y={y(PRODUCT_Y)}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Tick at={handAt + 4} size={30} />
            <span style={{ ...note(30, OK_INK), fontWeight: 500, whiteSpace: "nowrap", ...TABULAR }}>Nudging{" "}
              <MathRun>
                <I>w</I>
              </MathRun>{" "}
              by hand: {num(B.finiteDiff, 3)}</span>
          </div>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
