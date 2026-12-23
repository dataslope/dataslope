import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { label, note } from "../../editorial/style";
import { FigLabel, Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { SCORED, THREE } from "./data";
import { DATA, FIG_Y, Headline, INK, INK_SOFT, Kicker, Mark, NEG, NEG_INK, PAPER, POS, POS_INK, pulse, Svg, X0 } from "./parts";

const TILE_W = 104;
const TILE_H = 84;
const TILE_GAP = 18;
const TILE_Y = 402;
const tileX = (i: number) => X0 + i * (TILE_W + TILE_GAP);
const ANSWER_Y = 588;
const FIG20_Y = 712;
const BAR_Y = [758, 808, 858] as const;
const BAR_H = 32;
const BAR_X = 470;
/** A bar's length at a perfect score. */
const BAR_FULL = 1200;

/** A bracket over (or under) the tiles from `from` to `to`, drawn on `at`,
 *  its feet pointing at them. */
const Span: React.FC<{ from: number; to: number; y: number; feet: number; at: number; color: string }> = ({ from, to, y, feet, at, color }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 16);
  if (p <= 0) return null;
  const x0 = tileX(from) + 4;
  const x1 = tileX(to) + TILE_W - 4;
  const x = x0 + (x1 - x0) * p;
  return (
    <Svg>
      <path
        d={`M${x0},${y + feet} L${x0},${y} L${x},${y}${p >= 1 ? ` L${x1},${y + feet}` : ""}`}
        fill="none"
        stroke={color}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
    </Svg>
  );
};

/**
 * How to score a classifier, then what to do with the score. Fig. 19 is
 * twelve reviews in a row: the ones that really are negative bracketed above,
 * the ones the classifier called negative bracketed below, and the overlap
 * read both ways, as precision and as recall. Fig. 20 puts the rules, a
 * trained classifier and a large language model on the same reviews. Both
 * figures are illustrations: data.ts counts the first and the second carries
 * no numbers.
 */
export const ScoreScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  // ── Cues ──
  const from = n.beat("measure").from;
  const countAt = n.word("measure", "count two things");
  const calledAt = n.word("measure", "called negative");
  const wereAt = n.word("measure", "really were", { nth: 1 });
  const trulyAt = n.word("measure", "really were negative");
  const catchAt = n.word("measure", "catch");
  const precisionAt = n.word("measure", "precision");
  const recallAt = n.word("measure", "recall");
  const rulesAt = n.word("learn", "rules");
  const trainAt = n.word("learn", "train");
  const llmAt = n.word("learn", "large language model");
  const scoreAt = n.word("learn", "score them all");
  const barelyAt = n.word("learn", "barely wins");
  const keepAt = n.word("learn", "keep the small one");

  const { truth, called, both, nTruth, nCalled } = SCORED;
  const first = (xs: readonly number[]) => xs[0];
  const last = (xs: readonly number[]) => xs[xs.length - 1];
  const nameAt = [rulesAt, trainAt, llmAt];
  const barTop = (i: number) => y(BAR_Y[i]);
  const barLen = (i: number) => THREE[i].score * BAR_FULL * ease(frame, scoreAt - 2 + i * 6, 22);
  const gap = ease(frame, barelyAt - 2, 12);

  const answer = (k: number, name: string, nameWord: number, at: number, text: string) => (
    <Note at={at} x={X0} y={y(ANSWER_Y) + k * 46}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 16, whiteSpace: "nowrap" }}>
        <span style={{ ...note(27, INK), fontWeight: 500, width: 140, opacity: ease(frame, nameWord - 2, 12) }}>
          <Mark at={nameWord}>{name}</Mark>
        </span>
        <span style={{ ...note(27, INK) }}>{text}</span>
      </div>
    </Note>
  );

  return (
    <AbsoluteFill>
      {/* ── Sound ── */}
      <Sfx name="el-sprinkle" at={from} level={-33} />
      <Sfx name="el-pencil" at={calledAt - 2} level={-34} />
      <Sfx name="el-tap" at={wereAt + 4} level={-30} />
      <Sfx name="el-pencil" at={trulyAt - 2} level={-34} />
      <Sfx name="el-tap" at={catchAt} level={-30} />
      {nameAt.map((t, i) => (
        <Sfx key={i} name="el-tap" at={t - 2} level={-31} />
      ))}
      <Sfx name="el-whoosh" at={scoreAt - 2} level={-35} />
      <Sfx name="el-chime" at={n.beat("learn").to + 8} level={-33} />

      <Kicker at={from - 10}>Rule-based sentiment</Kicker>
      <Headline at={from - 4} second={countAt - 2} italic="count two things.">
        To score a classifier,
      </Headline>

      {/* ── Fig. 19: twelve reviews, what they are and what they were called ── */}
      <FigLabel n="19" title={`An example: ${truth.length} reviews, + or − as a person reads them`} at={from - 2} x={X0} y={y(FIG_Y)} />
      {truth.map((neg, i) => {
        const p = ease(frame, from + 2 + i * 2, 12);
        const caught = both.includes(i);
        const lit = caught ? Math.max(pulse(frame, wereAt + 2 + i * 3, 24), pulse(frame, catchAt + i * 3, 24)) : 0;
        const ring = caught ? ease(frame, wereAt + 2 + i * 3, 10) : 0;
        const color = neg ? NEG : POS;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: tileX(i),
              top: y(TILE_Y),
              width: TILE_W,
              height: TILE_H,
              boxSizing: "border-box",
              borderRadius: 8,
              background: `color-mix(in srgb, ${color} 18%, ${PAPER})`,
              boxShadow: `inset 0 0 0 ${3 * ring}px ${NEG}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: p,
              transform: `translateY(${(1 - p) * 10 - lit * 8}px)`,
              ...note(44, neg ? NEG_INK : POS_INK),
              fontWeight: 500,
            }}
          >
            {neg ? "−" : "+"}
          </div>
        );
      })}
      <Span from={first(SCORED.negatives)} to={last(SCORED.negatives)} y={y(TILE_Y) - 26} feet={14} at={trulyAt - 2} color={NEG} />
      <Ink at={trulyAt} dur={14} style={{ left: tileX(0) + 4, top: y(TILE_Y) - 64, whiteSpace: "nowrap" }}>
        <span style={{ ...label(24, NEG_INK), fontWeight: 500 }}>Really negative: {nTruth}</span>
      </Ink>
      <Span from={first(called)} to={last(called)} y={y(TILE_Y) + TILE_H + 26} feet={-14} at={calledAt - 2} color={INK} />
      <Ink at={calledAt} dur={14} style={{ left: tileX(first(called)) + 4, top: y(TILE_Y) + TILE_H + 36, whiteSpace: "nowrap" }}>
        <span style={{ ...label(24, INK), fontWeight: 500 }}>Called negative: {nCalled}</span>
      </Ink>
      {answer(0, "Precision", precisionAt, wereAt + 8, `${both.length} of the ${nCalled} it called negative really were`)}
      {answer(1, "Recall", recallAt, catchAt + 4, `${both.length} of the ${nTruth} that really were negative, it caught`)}

      {/* ── Fig. 20: one set of reviews, three ways to call them ── */}
      <FigLabel n="20" title="An example: three classifiers, scored on the same reviews" at={rulesAt - 4} x={X0} y={y(FIG20_Y)} />
      <Svg>
        <line
          x1={BAR_X}
          x2={BAR_X}
          y1={barTop(0) - 6}
          y2={barTop(0) - 6 + (barTop(2) + h(BAR_H) + 12 - barTop(0)) * ease(frame, rulesAt, 16)}
          stroke={INK}
          strokeWidth={1.8}
        />
        {THREE.map((c, i) => (
          <rect key={c.name} x={BAR_X} y={barTop(i)} width={barLen(i)} height={h(BAR_H)} fill={i === 2 ? INK_SOFT : DATA} opacity={i === 2 ? 0.55 : i === 0 ? 0.55 : 1} />
        ))}
        {/* What the bigger model won by. */}
        <rect
          x={BAR_X + THREE[1].score * BAR_FULL}
          y={barTop(2) - 5}
          width={(THREE[2].score - THREE[1].score) * BAR_FULL}
          height={h(BAR_H) + 10}
          fill="none"
          stroke={INK}
          strokeWidth={2.4}
          opacity={gap}
        />
      </Svg>
      {THREE.map((c, i) => (
        <Ink key={c.name} at={nameAt[i] - 2} dur={14} style={{ left: X0, top: barTop(i) + h(BAR_H) / 2 - 17, whiteSpace: "nowrap" }}>
          <span style={{ ...note(26, INK), lineHeight: 1.3, ...(i === 1 ? { fontWeight: 500 } : {}) }}>{i === 1 ? <Mark at={keepAt}>{c.name}</Mark> : c.name}</span>
        </Ink>
      ))}
      <Ink at={barelyAt} dur={12} style={{ left: BAR_X + THREE[2].score * BAR_FULL + 24, top: barTop(2) + h(BAR_H) / 2 - 16, whiteSpace: "nowrap" }}>
        <span style={{ ...note(24, INK) }}>Barely ahead</span>
      </Ink>
      <Ink at={keepAt} dur={14} style={{ left: BAR_X + THREE[2].score * BAR_FULL + 24, top: barTop(1) + h(BAR_H) / 2 - 16, whiteSpace: "nowrap" }}>
        <span style={{ ...note(24, INK), fontWeight: 500 }}><Mark at={keepAt + 14}>Keep this one</Mark></span>
      </Ink>
    </AbsoluteFill>
  );
};
