import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { INK, INK_SOFT, label, note, PAPER, TABULAR, svgText } from "../../editorial/style";
import { ColumnRule, FigLabel, Ink, outlineInk } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { QUOTED } from "./data";
import { A, A_INK, Arrow, B, Check, Count, Drift, FAINT, Headline, lerp, OK, pulse, Svg, X0 } from "./parts";

/** The four benchmarks as four columns of plain text and pictures, no cards:
 *  each column's left edge and the width its widest piece (GPQA's track)
 *  takes, spread so the last ends at the page's right margin, with a
 *  hairline centred in each gap. */
const COL_X = [X0, 573, 1026, 1480];
const COL_W = 320;
const COL_TOP = 352;
/** The picture under a column's name, in layout units from the column's top. */
const GLYPH_TOP = 64;
const TEXT_TOP = 318;
/** The deepest column's text (ARC-AGI's four lines) ends this far under
 *  TEXT_TOP, in px: where the hairlines stop. */
const TEXT_DEPTH = 3 * 31 + 30;

/** The ARC-style puzzles: a 3x3 input and the output its rule makes. Drawn,
 *  not real tasks: the cells only show what a grid puzzle looks like. */
const GRID_IN = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const GRID_OUT = [0, 0, 1, 0, 1, 0, 1, 0, 0];

/**
 * What the four families of benchmark ask (Fig. 3), one column per beat, each
 * with a small working picture: MMLU's four options and its fifty-seven
 * subjects, GPQA Diamond's 34% for PhDs outside the field, SWE-bench's issue,
 * patch and tests, and ARC-AGI's grid puzzle, then its game.
 */
export const FamiliesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  // ── Cues ──
  const from = n.beat("families").from;
  const fixedAt = n.word("families", "fixed");
  const answersAt = n.word("families", "known answers");
  const mmluAt = n.word("mmlu", "MMLU");
  const choiceAt = n.word("mmlu", "multiple choice");
  const fiftyAt = n.word("mmlu", "fifty-seven");
  const mathAt = n.word("mmlu", "math");
  const lawAt = n.word("mmlu", "law");
  const gpqaAt = n.word("gpqa", "GPQA Diamond");
  const scienceAt = n.word("gpqa", "science");
  const phdAt = n.word("gpqa", "PhDs");
  const webAt = n.word("gpqa", "web");
  const thirtyAt = n.word("gpqa", "thirty-four percent");
  const sweAt = n.word("swe", "SWE-bench");
  const issueAt = n.word("swe", "GitHub issue");
  const patchAt = n.word("swe", "patch");
  const testsAt = n.word("swe", "tests");
  const arcAt = n.word("arc", "Arc AGI");
  const ruleAt = n.word("arc", "rule");
  const gridAt = n.word("arc", "grid puzzles");
  const versionAt = n.word("arc", "version three");
  const gameAt = n.word("arc", "game");
  const playingAt = n.word("arc", "playing");
  const end = n.beat("read").from;

  const cardAt = [mmluAt - 6, gpqaAt - 6, sweAt - 6, arcAt - 6];
  const top = y(COL_TOP);
  // The hairlines run from the names to the last line of text under them.
  const ruleTop = top + h(22);
  const ruleH = top + h(TEXT_TOP) + TEXT_DEPTH - ruleTop;
  const gy = (v: number) => top + h(GLYPH_TOP + v);

  return (
    <AbsoluteFill>
      {/* ── Sound: each column, and the piece of each picture that lands ── */}
      {cardAt.map((at, i) => (
        <Sfx key={i} name="el-pop" at={at + 2} level={-31} />
      ))}
      <Sfx name="el-tap" at={choiceAt + 6} level={-27} />
      <Sfx name="el-tap" at={thirtyAt - 2} level={-27} />
      <Sfx name="el-tap" at={testsAt + 2} level={-27} />
      <Sfx name="el-pencil" at={gridAt - 2} level={-35} />

      <Headline at={from - 6} second={answersAt - 4} italic="with known answers.">
        A fixed set of questions
      </Headline>
      <FigLabel n="3" title="What four benchmarks ask" at={fixedAt - 2} x={X0} y={y(296)} />

      <Drift from={from} to={end} amount={0.012} origin="50% 60%">
        {/* A hairline in each gap, inking in with the column to its right. */}
        {[1, 2, 3].map((i) => (
          <ColumnRule key={i} x={(COL_X[i - 1] + COL_W + COL_X[i]) / 2} top={ruleTop} height={ruleH} at={cardAt[i]} />
        ))}

        {/* ── MMLU: one question, four options, fifty-seven subjects ── */}
        <CardTitle x={COL_X[0]} top={top} at={cardAt[0]} name="MMLU" />
        <Svg opacity={ease(frame, cardAt[0] + 4, 12)}>
          {[0, 1, 2, 3].map((k) => {
            const oy = gy(40 + k * 44);
            const picked = k === 2 ? ease(frame, choiceAt + 4, 10) : 0;
            return (
              <g key={k} opacity={ease(frame, cardAt[0] + 6 + k * 3, 10)}>
                <circle cx={COL_X[0] + 16} cy={oy} r={11} fill={picked > 0 ? A : PAPER} stroke={picked > 0 ? A : INK_SOFT} strokeWidth={2.2} />
                <rect x={COL_X[0] + 42} y={oy - 5} width={[190, 150, 210, 130][k]} height={10} rx={5} fill={B} opacity={0.55} />
              </g>
            );
          })}
        </Svg>
        <Ink at={fiftyAt - 2} dur={12} style={{ left: COL_X[0], top: gy(210) - 12, whiteSpace: "nowrap" }}>
          <span style={{ ...label(26, A_INK), fontWeight: 500 }}>
            <Count at={fiftyAt - 2} to={QUOTED.mmluSubjects} dur={18} />
          </span>
          <span style={{ ...label(24, INK), marginLeft: 10 }}>subjects</span>
        </Ink>
        <CardText x={COL_X[0]} top={top + h(TEXT_TOP)} lines={[[choiceAt, "Multiple choice,"], [mathAt, "elementary math"], [lawAt, "to professional law"]]} />

        {/* ── GPQA Diamond: the bar PhDs from other fields reach ── */}
        <CardTitle x={COL_X[1]} top={top} at={cardAt[1]} name="GPQA Diamond" />
        <GpqaBar x={COL_X[1]} y={gy(150)} w={COL_W} at={phdAt} fill={thirtyAt} value={QUOTED.gpqaNonExpertPhd} />
        <Ink at={phdAt - 2} dur={12} style={{ left: COL_X[1], top: gy(40) - 14, width: COL_W }}>
          <span style={{ ...note(22, INK), lineHeight: 1.25 }}>PhDs from other fields,</span>
        </Ink>
        <Ink at={webAt - 4} dur={12} style={{ left: COL_X[1], top: gy(70) - 14, width: COL_W }}>
          <span style={{ ...note(22, INK), lineHeight: 1.25 }}>with web access</span>
        </Ink>
        <CardText x={COL_X[1]} top={top + h(TEXT_TOP)} lines={[[scienceAt, "Graduate-level biology,"], [scienceAt + 6, "chemistry and physics"]]} />

        {/* ── SWE-bench: issue, patch, the project's own tests ── */}
        <CardTitle x={COL_X[2]} top={top} at={cardAt[2]} name="SWE-bench Verified" />
        <SweFlow x={COL_X[2]} y={gy(30)} issueAt={issueAt} patchAt={patchAt} testsAt={testsAt} />
        <CardText x={COL_X[2]} top={top + h(TEXT_TOP)} lines={[[issueAt, "A real GitHub issue;"], [patchAt, "the patch must pass"], [testsAt, "the project’s own tests"]]} />

        {/* ── ARC-AGI: the rule behind a grid, then a game ── */}
        <CardTitle x={COL_X[3]} top={top} at={cardAt[3]} name="ARC-AGI" />
        <ArcGrids x={COL_X[3]} y={gy(20)} gridAt={gridAt} ruleAt={ruleAt} />
        <ArcGame x={COL_X[3]} y={gy(134)} at={versionAt} playAt={playingAt} />
        <CardText
          x={COL_X[3]}
          top={top + h(TEXT_TOP)}
          lines={[
            [gridAt, "Find the rule behind"],
            [gridAt + 6, "a few grid puzzles;"],
            [gameAt, "version 3: learn a game"],
            [playingAt, "by playing it"],
          ]}
        />
      </Drift>
    </AbsoluteFill>
  );
};

/** A column's name, inked on its cue with a small swell as it lands. */
const CardTitle: React.FC<{ x: number; top: number; at: number; name: string }> = ({ x, top, at, name }) => {
  const frame = useCurrentFrame();
  const { h } = useLayout();
  return (
    <Ink at={at} dur={14} style={{ left: x, top: top + h(22), whiteSpace: "nowrap" }}>
      <span style={{ ...label(28, INK), fontWeight: 500, transform: `scale(${1 + pulse(frame, at + 10, 18) * 0.04})`, display: "inline-block" }}>
        {name}
      </span>
    </Ink>
  );
};

/** Up to four lines of a column's description, each inked on its own cue. */
const CardText: React.FC<{ x: number; top: number; lines: [number, string][] }> = ({ x, top, lines }) => (
  <>
    {lines.map(([at, text], i) => (
      <Ink key={i} at={at - 2} dur={12} style={{ left: x, top: top + i * 31, whiteSpace: "nowrap" }}>
        <span style={note(23, INK)}>{text}</span>
      </Ink>
    ))}
  </>
);

/** GPQA's bar: a 0 to 100 track and the share PhDs outside the field reach. */
const GpqaBar: React.FC<{ x: number; y: number; w: number; at: number; fill: number; value: number }> = ({ x, y, w, at, fill, value }) => {
  const frame = useCurrentFrame();
  const t = ease(frame, at, 14);
  const p = ease(frame, fill - 6, 18);
  if (t <= 0) return null;
  return (
    <>
      <Svg opacity={t}>
        <rect x={x} y={y} width={w} height={28} rx={4} fill={STEP_FILL} />
        <rect x={x} y={y} width={(w * value * p) / 100} height={28} rx={4} fill={B} />
        <text x={x} y={y + 58} style={svgText({ ...label(22, INK_SOFT), fontWeight: 500, ...TABULAR })}>
          0
        </text>
        <text x={x + w} y={y + 58} textAnchor="end" style={svgText({ ...label(22, INK_SOFT), fontWeight: 500, ...TABULAR })}>
          100
        </text>
      </Svg>
      <Ink at={fill - 2} dur={12} style={{ left: x + (w * value) / 100 - 30, top: y - 46, whiteSpace: "nowrap" }}>
        <span style={{ ...label(28, INK), fontWeight: 500 }}>
          <Count at={fill - 6} to={value} dur={18} suffix="%" />
        </span>
      </Ink>
    </>
  );
};

/** A plain box's gray, and a step box's height (8px padding about a 22px line). */
const STEP_FILL = `color-mix(in srgb, ${ds("gray", 400)} 22%, ${PAPER})`;
const BOX_H = 42;

/** SWE-bench as three steps: the issue, the patch, the tests that judge it. */
const SweFlow: React.FC<{ x: number; y: number; issueAt: number; patchAt: number; testsAt: number }> = ({ x, y, issueAt, patchAt, testsAt }) => {
  const frame = useCurrentFrame();
  const { h } = useLayout();
  const step = h(66);
  const box = (at: number, i: number, text: string, mono = false) => {
    const passed = i === 2 && frame >= testsAt + 6;
    return (
    <Ink at={at - 2} dur={12} style={{ left: x, top: y + i * step, whiteSpace: "nowrap" }}>
      <div
        style={{
          width: 220,
          boxSizing: "border-box",
          padding: "8px 16px",
          borderRadius: 5,
          // A step is a fill, no outline: gray, and green once the tests pass.
          background: passed ? `color-mix(in srgb, ${OK} 22%, ${PAPER})` : STEP_FILL,
          // Green text once it is green (the owner, 2026-11-13: "use a green
          // text color for the project's tests badge").
          ...(mono ? { fontFamily: MONO, fontSize: 24, lineHeight: "26px", color: INK } : { ...label(22, passed ? outlineInk("green") : INK), fontWeight: 500 }),
        }}
      >
        {text}
      </div>
    </Ink>
    );
  };
  return (
    <>
      {box(issueAt, 0, "GitHub issue")}
      {/* Box bottom to the next box's top. */}
      <Arrow from={[x + 110, y + BOX_H]} to={[x + 110, y + step - 1]} at={patchAt - 6} dur={8} width={2} />
      {box(patchAt, 1, "+ patch", true)}
      <Arrow from={[x + 110, y + step + BOX_H]} to={[x + 110, y + 2 * step - 1]} at={testsAt - 6} dur={8} width={2} />
      {box(testsAt, 2, "project’s tests")}
      <Svg>
        <Check x={x + 250} y={y + 2 * step + 20} at={testsAt + 6} size={26} />
      </Svg>
    </>
  );
};

/** ARC-AGI-2's kind of task: a grid, an arrow, the grid the rule makes. */
const ArcGrids: React.FC<{ x: number; y: number; gridAt: number; ruleAt: number }> = ({ x, y, gridAt, ruleAt }) => {
  const frame = useCurrentFrame();
  const cell = 26;
  const grid = (gx: number, cells: number[], at: number) => (
    <g>
      {cells.map((c, i) => {
        const p = ease(frame, at + i * 1.5, 8);
        return (
          <rect
            key={i}
            x={gx + (i % 3) * (cell + 3)}
            y={y + Math.floor(i / 3) * (cell + 3)}
            width={cell}
            height={cell}
            rx={3}
            fill={c ? A : PAPER}
            // A filled cell is a fill; an empty one keeps its outline, as a slot.
            stroke={c ? "none" : FAINT}
            strokeWidth={1.5}
            opacity={p}
          />
        );
      })}
    </g>
  );
  return (
    <>
      <Svg>
        {grid(x, GRID_IN, ruleAt - 4)}
        {grid(x + 190, GRID_OUT, gridAt + 6)}
      </Svg>
      <Arrow from={[x + 100, y + 42]} to={[x + 172, y + 42]} at={gridAt} dur={10} width={2.2} />
    </>
  );
};

/** ARC-AGI-3's kind of task: a little game board and a piece that moves as
 *  it is played. */
const ArcGame: React.FC<{ x: number; y: number; at: number; playAt: number }> = ({ x, y, at, playAt }) => {
  const frame = useCurrentFrame();
  const t = ease(frame, at - 2, 12);
  if (t <= 0) return null;
  const cell = 22;
  const cols = 9;
  const rows = 3;
  // The piece walks along the middle row toward the goal once play starts.
  const walk = Math.min(cols - 1, Math.max(0, Math.floor((frame - (playAt - 18)) / 5)));
  const goal = cols - 1;
  return (
    <Svg opacity={t}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const wall = r !== 1 && (c === 3 || c === 6);
        return (
          <rect
            key={i}
            x={x + c * (cell + 3)}
            y={y + r * (cell + 3)}
            width={cell}
            height={cell}
            rx={3}
            fill={wall ? B : PAPER}
            stroke={FAINT}
            strokeWidth={1.2}
          />
        );
      })}
      <rect x={x + goal * (cell + 3) + 4} y={y + cell + 3 + 4} width={cell - 8} height={cell - 8} rx={2} fill={OK} />
      <circle cx={x + lerp(0, walk, 1) * (cell + 3) + cell / 2} cy={y + (cell + 3) + cell / 2} r={8} fill={INK} />
    </Svg>
  );
};
