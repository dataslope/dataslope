import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { I, MathRun } from "../../editorial/math";
import { body, INK, INK_SOFT, label } from "../../editorial/style";
import { Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { curvePath, DATA, DATA_INK, H0, Head, Label, Mark, phi, pulse, Strike, Svg } from "./parts";

const LEFT = 160;
const TABLE_X = 1010;
/** The null world, drawn beside the swapped conditional: centre and one SD in
 *  px, base and peak in page units, and where its shaded tails begin (in
 *  SDs). */
const NW = { cx: 1400, sd: 108, base: 650, peak: 210, tail: 2 };

/** The two conditionals, each a 44px formula with its gloss under it, in
 *  px: the gloss 10px under its formula, the next formula 40px under that
 *  gloss, the fallacy line as far again under the second. */
const GLOSS_DY = 10;
const COND_STEP = 136;

/** A conditional probability set the way the lesson writes it. */
const Cond: React.FC<{ a: React.ReactNode; b: React.ReactNode; color: string }> = ({ a, b, color }) => (
  <span style={{ ...body(44), color, whiteSpace: "nowrap" }}>
    <MathRun>
      <I>P</I>({a} <span style={{ color: INK_SOFT }}>|</span> {b})
    </MathRun>
  </span>
);

/**
 * What a p-value is not: the chance the null is true (the swapped
 * conditional), and the size of an effect. Unit 8 shows the second one, with
 * an effect size to compare it with.
 */
export const IsntScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  // ── Cues ──
  const isntFrom = n.beat("isnt").from;
  const notAt = n.word("isnt", "NOT");
  const trueAt = n.word("isnt", "true");
  const assumingAt = n.word("isnt", "assuming");
  const dataAt = n.word("swap", "chance of the data");
  const givenAt = n.word("swap", "given", { nth: 1 });
  const nullGivenAt = n.word("swap", "chance of the null");
  const givenDataAt = n.word("swap", "given", { nth: 2 });
  const norAt = n.word("size", "Nor");
  const effectAt = n.word("size", "effect");
  const hackFrom = n.beat("hack-in").from;
  const fallacyEndAt = n.word("swap", "fallacy");
  const swapAt = n.word("swap", "Swap");
  const fallacyAt = n.word("swap", "prosecutor's");

  const shake = pulse(frame, swapAt, 18);
  const dim = 1 - 0.45 * ease(frame, hackFrom - 4, 20);
  // The null world: drawn on "assuming the null", tails on "the chance of the
  // data".
  const worldIn = ease(frame, assumingAt - 4, 24);
  const tailIn = ease(frame, dataAt - 2, 14);
  const nwx = (z: number) => NW.cx + z * NW.sd;
  const nwy = (v: number) => y(NW.base) - h(NW.peak) * (v / phi(0));

  return (
    <AbsoluteFill>
      {/* ── Sound: the strike, the swap, the second strike ── */}
      <Sfx name="el-scratch" at={notAt + 2} level={-30} />
      <Sfx name="el-pencil" at={assumingAt - 4} level={-35} />
      <Sfx name="el-whoosh" at={swapAt - 2} level={-33} />
      <Sfx name="el-scratch" at={effectAt + 2} level={-31} />

      <Head a="What a p-value" b="isn't." at={isntFrom - 4} bAt={notAt - 4} />

      <div style={{ position: "absolute", inset: 0, opacity: dim }}>
        {/* ── Not the chance the null is true ── */}
        <Ink at={notAt - 2} dur={16} style={{ left: LEFT, top: y(310), whiteSpace: "nowrap" }}>
          <span style={{ ...body(44), color: ease(frame, trueAt + 4, 10) > 0.5 ? INK_SOFT : INK }}>
            <Strike at={trueAt + 4}>
              <MathRun>
                <I>P</I>(<H0 bare /> is true)
              </MathRun>
            </Strike>
          </span>
        </Ink>
        <Ink at={assumingAt - 4} dur={16} style={{ left: LEFT, top: y(310) + 70, whiteSpace: "nowrap" }}>
          <Label size={24} color={INK_SOFT} weight={520}>
            It was computed by assuming the null.
          </Label>
        </Ink>

        {/* ── The swapped conditional ── */}
        {/* Each conditional with its gloss 10px under it, not beside it: a
            22px Inter gloss on the line of a 44px serif formula read as one
            line in two sizes and two faces. */}
        <Ink at={dataAt - 4} dur={16} style={{ left: LEFT, top: y(530), whiteSpace: "nowrap" }}>
          <Cond a="data" b={<H0 bare />} color={DATA_INK} />
          <div style={{ ...label(22, DATA_INK), marginTop: GLOSS_DY, opacity: ease(frame, givenAt, 12) }}>the p-value</div>
        </Ink>
        <Ink
          at={nullGivenAt - 4}
          dur={16}
          style={{ left: LEFT, top: y(530) + COND_STEP, whiteSpace: "nowrap", transform: `translateX(${Math.sin(shake * Math.PI * 3) * 6}px)` }}
        >
          <Cond a={<H0 bare />} b="data" color={INK} />
          <div style={{ ...label(22, INK_SOFT), marginTop: GLOSS_DY, opacity: ease(frame, givenDataAt, 12) }}>not the p-value</div>
        </Ink>
        <Ink at={fallacyAt - 4} dur={18} style={{ left: LEFT, top: y(530) + 2 * COND_STEP, whiteSpace: "nowrap" }}>
          <span style={{ ...body(32, true), color: INK_SOFT }}>
            Swapping them: <Mark at={fallacyEndAt}>the prosecutor&apos;s fallacy</Mark>
          </span>
        </Ink>

        {/* ── The null world, where a p-value is computed: H0 is assumed, never tested ── */}
        {worldIn > 0 ? (
          <div style={{ position: "absolute", inset: 0 }}>
            <Ink at={assumingAt - 6} dur={14} style={{ left: TABLE_X, top: y(310), whiteSpace: "nowrap" }}>
              <Label size={24}>
                The null world: every run assumes <H0 />
              </Label>
            </Ink>
            <Svg>
              <line x1={TABLE_X} x2={TABLE_X + 780 * worldIn} y1={y(NW.base)} y2={y(NW.base)} stroke={INK} strokeWidth={1.6} />
              {tailIn > 0 ? (
                <>
                  <path d={curvePath(phi, -3.6, -NW.tail, nwx, nwy, y(NW.base))} fill={DATA} opacity={0.85 * tailIn} />
                  <path d={curvePath(phi, NW.tail, 3.6, nwx, nwy, y(NW.base))} fill={DATA} opacity={0.85 * tailIn} />
                </>
              ) : null}
              <path
                d={curvePath(phi, -3.6, 3.6, nwx, nwy)}
                fill="none"
                stroke={INK_SOFT}
                strokeWidth={2.4}
                pathLength={1}
                strokeDasharray={`${worldIn} 1`}
              />
            </Svg>
            <Note at={dataAt + 2} x={TABLE_X + 780} y={y(NW.base) - 96} align="right">
              <span style={{ ...body(30), color: DATA_INK, whiteSpace: "nowrap" }}>
                <MathRun>
                  <I>P</I>(data <span style={{ color: INK_SOFT }}>|</span> <H0 bare />)
                </MathRun>
              </span>
            </Note>
            <Note at={givenAt + 4} x={TABLE_X + 780} y={y(NW.base) + 14} align="right">
              <Label size={21} color={DATA_INK} weight={520}>
                data at least this extreme
              </Label>
            </Note>
            <Note at={nullGivenAt + 4} x={TABLE_X} y={y(NW.base) + 62}>
              <Label size={22} color={INK}>
                It assumes <H0 />, so it can&apos;t say how likely <H0 /> is.
              </Label>
            </Note>
          </div>
        ) : null}

        {/* ── Not the size of an effect either ── */}
        <Ink at={norAt - 2} dur={16} style={{ left: TABLE_X, top: y(530) + COND_STEP + 130, whiteSpace: "nowrap" }}>
          <span style={{ ...body(44), color: ease(frame, effectAt + 4, 10) > 0.5 ? INK_SOFT : INK }}>
            <Strike at={effectAt + 4}>The size of the effect</Strike>
          </span>
          <div style={{ ...label(24, INK_SOFT), marginTop: GLOSS_DY, opacity: ease(frame, effectAt + 10, 12) }}>
            A p-value also depends on how much data you have.
          </div>
        </Ink>
      </div>
    </AbsoluteFill>
  );
};
