import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { BAR, INK, INK_SOFT, PAPER, TABULAR, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { ds, inkOf } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { I, MathRun } from "../../editorial/math";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ATTN } from "./data";
import { Cells, Drift, Mark, num, OK, OK_INK, pulse, Svg, Tagline, WARM, X0 } from "./parts";

/** A superscript in the math face, as `M` sets one. */
const SUP: React.CSSProperties = { fontSize: "0.7em", verticalAlign: "0.45em", lineHeight: 0 };
const TOK_X = 130;
const ROW0 = 450;
const ROW_H = 74;
const GX = 560;
const GW = 116;
const SUM_X = GX + 4 * GW + 34;
const BLEND_X = 1290;
/** The row whose blend is spelled out. */
const PICK = 2;
/** Query, key and value: three chips per token, in three inks. */
const QKV = [
  { name: "q", color: BAR, long: "Query", says: "what a token looks for" },
  { name: "k", color: WARM, long: "Key", says: "what it offers" },
  { name: "v", color: ds("purple", 500), long: "Value", says: "what it passes on" },
];
const CHIP_X = TOK_X + 110;
const CHIP = 42;

/** One of the three chips, its letter in black on the tint. */
const Chip: React.FC<{ x: number; y: number; h: number; name: string; color: string }> = ({ x, y, h, name, color }) => (
  <g>
    <rect x={x} y={y} width={CHIP} height={h} rx={5} fill={`color-mix(in srgb, ${color} 30%, ${PAPER})`} stroke={color} strokeWidth={2} />
    <text x={x + CHIP / 2} y={y + h / 2 + 8} textAnchor="middle" style={{ fontFamily: MONO, fontSize: 24, fontWeight: 500, fill: INK }}>
      {name}
    </text>
  </g>
);

/**
 * Question 12: first what it does, one token drawing on the others through
 * lines as thick as their weights, and what a query, a key and a value are
 * for. Then the formula, its parts marked as they are named, with where
 * Q, K and V come from (three learned matrices) and what d is; four tokens
 * each making a query, a key and a value; their dot-product scores, then the softmaxed
 * weights as a heat map whose rows each add to 1.00; and one row's output
 * spelled out as its blend of the four values, then every row at once.
 * The vectors are random, length four (check.mjs), so the weights mean
 * nothing about the words: the arithmetic is the point.
 */
export const AttnScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("attn").from;
  const qAt = n.word("attn", "Question twelve");
  const textAt = n.word("attn", "What is self-attention");
  const drawAt = n.word("attn-why", "draw on the others");
  const relevanceAt = n.word("attn-why", "weighted by relevance");
  const forAt = [
    n.word("attn-why", "A token's query"),
    n.word("attn-why", "its key"),
    n.word("attn-why", "its value"),
  ];
  const makesAt = n.word("attn-qkv", "Three learned matrices");
  const scoreAt = n.word("attn-score", "Score every query against every key");
  const dotAt = n.word("attn-score", "with a dot product");
  const rootAt = n.word("attn-score", "Divide by the square root of d");
  const entriesAt = n.word("attn-score", "the number of entries in each");
  const oneKeyAt = n.word("attn-score", "all its weight on one key");
  const softAt = n.word("attn-score", "softmax each row into weights");
  const hereAt = n.word("attn-grid", "Here are four tokens");
  const rowAt = n.word("attn-grid", "Every row adds up to one");
  const blendAt = n.word("attn-grid", "its row's blend of all four values");
  const onceAt = n.word("attn-grid", "all four rows are computed at once");
  const end = n.beat("attn-grid").to;

  const A = ATTN;
  const toWeights = ease(frame, softAt, 14);
  const rowY = (i: number) => y(ROW0) + i * h(ROW_H);
  const picked = ease(frame, blendAt - 4, 10) * (1 - ease(frame, onceAt, 10));
  const all = ease(frame, onceAt, 10);
  const swell = pulse(frame, onceAt + 4, 24);

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={makesAt} level={-36} />
      <Sfx name="el-tap" at={scoreAt + 4} level={-36} />
      <Sfx name="el-whoosh" at={softAt} level={-34} />
      <Sfx name="el-pop" at={rowAt + 4} level={-32} />
      <Sfx name="el-sprinkle" at={onceAt} level={-34} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={12} at={qAt - 4} textAt={textAt - 4} size={60}>
          What is self-attention?
        </QuestionCard>

        <Note at={makesAt - 2} x={X0} y={y(300)}>
          <MathRun style={{ fontSize: 34, color: INK }}>
            <Mark at={softAt}>softmax(</Mark>
            <Mark at={scoreAt + 2}>
              <I>QK</I>
              <sup style={SUP}>T</sup>
            </Mark>{" "}
            <Mark at={rootAt}>
              / √<I>d</I>
            </Mark>
            <Mark at={softAt}>)</Mark> <I>V</I>
          </MathRun>
        </Note>
        <Note at={makesAt} x={X0 + 560} y={y(290)}>
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}><MathRun>
              <I>Q</I>, <I>K</I>, <I>V</I>
            </MathRun>
            : each token’s vector × three learned matrices</span>
        </Note>
        <Note at={entriesAt - 2} x={X0 + 560} y={y(326)}>
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap", ...TABULAR }}>
            <MathRun>
              <I>d</I> = {A.d}
            </MathRun>
            , the entries in each{" "}
            <MathRun>
              <I>q</I>
            </MathRun>{" "}
            and{" "}
            <MathRun>
              <I>k</I>
            </MathRun>
            ;{" "}
            <span style={{ opacity: ease(frame, oneKeyAt - 2, 10) }}>
              <MathRun>
                √<I>d</I>
              </MathRun>{" "}
              keeps the softmax from putting all its weight on one key</span>
          </span>
        </Note>

        {/* ── Four tokens, each with a query, a key and a value ── */}
        {A.tokens.map((t, i) => (
          <React.Fragment key={t}>
            <Tagline x={TOK_X} y={rowY(i) + h(16)} at={textAt + 14 + i * 2} size={26} color={INK} weight={500}>
              {t}
            </Tagline>
            <Svg opacity={ease(frame, makesAt + 4 + i * 2, 10)}>
              {QKV.map((c, k) => (
                <Chip key={c.name} x={CHIP_X + k * (CHIP + 8)} y={rowY(i) + h(14)} h={h(38)} name={c.name} color={c.color} />
              ))}
            </Svg>
          </React.Fragment>
        ))}
        <Tagline x={CHIP_X} y={rowY(0) - h(28)} at={makesAt + 4} size={22}>
          query, key, value
        </Tagline>

        {/* ── What it does: one token taking from every other, by weight ── */}
        <Svg opacity={1 - ease(frame, makesAt - 8, 10)}>
          {A.tokens.map((t, j) => {
            if (j === PICK) return null;
            const p = ease(frame, drawAt + Math.abs(j - PICK) * 4, 16);
            const y0 = rowY(j) + h(ROW_H) / 2;
            const y1 = rowY(PICK) + h(ROW_H) / 2;
            const bend = CHIP_X + 60 + 50 * Math.abs(j - PICK);
            const w = 2.5 + 14 * A.weights[PICK][j] * ease(frame, relevanceAt, 14);
            return (
              <path key={t} d={`M${CHIP_X - 14},${y0} C${bend},${y0} ${bend},${y1} ${CHIP_X - 14},${y1}`} fill="none" stroke={OK} strokeWidth={w} opacity={0.8} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
            );
          })}
        </Svg>
        {/* What the three are for: gone before the scores take their place. */}
        {QKV.map((c, k) => (
          <Note key={c.name} at={forAt[k] - 2} x={GX} y={rowY(k) + h(10)} out={scoreAt - 8}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <svg width={CHIP + 4} height={h(38) + 4} style={{ overflow: "visible" }}>
                <Chip x={2} y={2} h={h(38)} name={c.name} color={c.color} />
              </svg>
              <span style={{ ...note(28, INK), whiteSpace: "nowrap" }}>
                <b style={{ display: "inline-block", width: 100 }}>{c.long}</b>
                {c.says}
              </span>
            </div>
          </Note>
        ))}

        {/* ── The grid: scores, then weights ── */}
        {A.tokens.map((t, j) => (
          <Tagline key={t} x={GX + j * GW + GW / 2} y={rowY(0) - h(34)} width={GW} align="center" at={scoreAt + j * 2} size={22} color={INK}>
            {t}
          </Tagline>
        ))}
        <div style={{ opacity: 1 - toWeights }}>
          <Cells values={A.scores.map((r) => r.map((v) => num(v)))} x={GX} y={rowY(0)} w={GW} h={h(ROW_H)} at={scoreAt + 2} size={24} color={INK_SOFT} bracket={false} />
        </div>
        <Cells
          values={A.weights}
          x={GX}
          y={rowY(0)}
          w={GW}
          h={h(ROW_H)}
          at={softAt + 2}
          size={25}
          bracket={false}
          format={(v) => v.toFixed(2)}
          fill={{ color: OK, at: softAt + 6, max: 0.8 }}
        />
        <Tagline x={GX + 2 * GW} y={rowY(4) + h(10)} width={4 * GW} align="center" at={scoreAt + 6} out={softAt} size={22}>
          Each query against each key<span style={{ opacity: ease(frame, dotAt - 2, 10) }}>, by dot product</span>
        </Tagline>
        <Tagline x={GX + 2 * GW} y={rowY(4) + h(10)} width={4 * GW} align="center" at={softAt + 6} size={22}>
          Weights: how much each token takes from each
        </Tagline>
        {A.roundedSums.map((s, i) => (
          <Tagline key={i} x={SUM_X} y={rowY(i) + h(20)} at={rowAt + i * 3} size={24} color={INK} weight={500}>
            = {s.toFixed(2)}
          </Tagline>
        ))}
        <Tagline x={SUM_X} y={rowY(0) - h(34)} at={rowAt} size={22}>
          row sum
        </Tagline>
        <Svg>
          {A.tokens.map((_, i) => {
            const o = i === PICK ? Math.max(picked, all) : all;
            if (o <= 0) return null;
            return (
              <rect
                key={i}
                x={GX - 4}
                y={rowY(i) + 1}
                width={4 * GW + 8}
                height={h(ROW_H) - 2}
                rx={6}
                fill="none"
                stroke={i === PICK && picked > 0 ? INK : OK}
                strokeWidth={2.6 + 2 * swell}
                opacity={o}
              />
            );
          })}
        </Svg>
        <Note at={hereAt - 2} x={GX} y={rowY(4) + h(52)}>
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>Four tokens, random vectors of length {A.d}</span>
        </Note>

        {/* ── One row's output, spelled out ── */}
        <Note at={blendAt - 2} x={BLEND_X} y={rowY(0)}>
          <span style={{ ...note(25, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Output for &ldquo;{A.tokens[PICK]}&rdquo; =
          </span>
        </Note>
        {A.tokens.map((t, j) => (
          <Note key={t} at={blendAt + 2 + j * 3} x={BLEND_X + 30} y={rowY(0) + h(52) + j * h(46)}>
            <span style={{ ...note(25, INK), whiteSpace: "nowrap", ...TABULAR }}>
              <span style={{ display: "inline-block", width: 28 }}>{j > 0 ? "+" : ""}</span>
              <b style={{ color: OK_INK }}>{A.weights[PICK][j].toFixed(2)}</b> × <span style={{ fontFamily: MONO, fontSize: 24, color: inkOf.purple }}>v</span>
              <span style={{ ...label(23, INK_SOFT) }}>({t})</span>
            </span>
          </Note>
        ))}
        <Note at={onceAt + 2} x={BLEND_X} y={rowY(0) + h(52) + 4 * h(46) + h(20)}>
          <span style={{ ...note(25, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            <Mark at={onceAt + 6}>All four rows at once</Mark>
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
