import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BAR, BLUE_INK, halo, HAIRLINE, INK, INK_SOFT, label, note, TABULAR } from "../../editorial/style";
import { FigLabel, Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ATTENTION, count, kTokens } from "./data";
import { Drift, Headline, Kicker, Svg, tint, X0 } from "./kit";
import { ds, inkOf } from "../../theme/brand";

/** Fig. 16: every token scored with itself and the ones before it, at two lengths. */
const CELL = 32;
const GRID_Y = 330;
/** How many scores `n` tokens take, each with itself and every one before it. */
const scores = (n: number) => (n * (n + 1)) / 2;
const GRIDS = [
  { n: 6, x: 150 },
  { n: 12, x: 440 },
] as const;
/** Fig. 17: work against length, both axes logarithmic. */
const LX0 = 1010;
const LX1 = 1600;
const L_TOP = 330;
const L_BASE = 790;
const W_MAX = 30000;
const X_TICKS = [8000, 32000, 128000, 1000000];
const Y_TICKS = [1, 10, 100, 1000, 10000];

/**
 * Square to square-num: why long context took years. Every token scores
 * itself and every token before it, a triangle, so the work grows roughly
 * with the square of the length: from 8,000 tokens to 1,000,000 is 125 times
 * the text and 15,623 times the scores (measure.py).
 */
export const SquareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();
  const start = n.beat("square").from;
  const buildAt = n.word("square", "build");
  const everyAt = n.word("triangle", "Every token", { nth: 1 });
  const itselfAt = n.word("triangle", "itself");
  const beforeAt = n.word("triangle", "every token before it");
  const growsAt = n.word("triangle", "the work grows");
  const squareAt = n.word("triangle", "square");
  const eightAt = n.word("square-num", "eight thousand");
  const millionAt = n.word("square-num", "a million");
  const textAt = n.word("square-num", "hundred and twenty-five");
  const fifteenAt = n.word("square-num", "fifteen thousand");

  const lx = (v: number) => LX0 + ((LX1 - LX0) * Math.log10(v / ATTENTION.short)) / Math.log10(ATTENTION.long / ATTENTION.short);
  const ly = (w: number) => y(L_BASE) - ((y(L_BASE) - y(L_TOP)) * Math.log10(w)) / Math.log10(W_MAX);
  const curve = (key: "linear" | "quadratic") =>
    ATTENTION.curve.map((p, i) => `${i ? "L" : "M"}${lx(p.n).toFixed(1)},${ly(p[key]).toFixed(1)}`).join(" ");
  const linP = ease(frame, millionAt - 4, 26);
  const quadP = ease(frame, fifteenAt - 20, 30);

  return (
    <AbsoluteFill>
      <Sfx name="el-sprinkle" at={itselfAt - 2} level={-35} />
      <Sfx name="el-sprinkle" at={growsAt - 2} level={-35} />
      <Sfx name="el-pencil" at={millionAt - 4} level={-35} />
      <Sfx name="el-whoosh" at={fifteenAt - 20} level={-34} />

      <Drift from={start} to={n.beat("raw").from} amount={0.012} origin="45% 60%">
      <Kicker at={start - 6}>Context windows</Kicker>
      <Headline lead="Why did long context take years?" at={start - 4} out={everyAt - 8} />
      <Headline lead="Every token looks back," turn="so the work grows with the square." at={everyAt - 4} turnAt={squareAt - 2} size={52} />

      {/* Fig. 16: the scores attention works out, at a length and at twice it. */}
      <FigLabel n="16" title="Every token scores itself and the ones before it" at={buildAt - 6} x={X0} y={y(250)} />
      {GRIDS.map((g, k) => {
        // The first triangle: the diagonal on "itself", the rest on "before
        // it", a row at a time. The second fills as the work is said to grow.
        const cellAt = (r: number, col: number) =>
          k === 0 ? (col === r ? itselfAt - 4 + r * 2 : beforeAt - 4 + (scores(r) + col) * 1.2) : growsAt - 4 + (scores(r) + col) * 0.35;
        const countAt = cellAt(g.n - 1, g.n - 2) + 6;
        const side = g.n * CELL;
        const top = y(GRID_Y);
        return (
          <React.Fragment key={g.n}>
            <Svg opacity={ease(frame, (k === 0 ? buildAt : everyAt) - 2, 12)}>
              {/* The tokens along the top and the side. */}
              {Array.from({ length: g.n }, (_, i) => (
                <React.Fragment key={i}>
                  <rect x={g.x + i * CELL + 4} y={top - 18} width={CELL - 8} height={10} fill={BAR} />
                  <rect x={g.x - 18} y={top + i * CELL + 4} width={10} height={CELL - 8} fill={BAR} />
                </React.Fragment>
              ))}
              {/* The whole square, faint: half of it is never worked out. */}
              <rect x={g.x} y={top} width={side} height={side} fill="none" stroke={HAIRLINE} strokeWidth={1.2} strokeDasharray="4 5" />
              {Array.from({ length: g.n * g.n }, (_, c) => {
                const r = Math.floor(c / g.n);
                const col = c % g.n;
                if (col > r) return null;
                const p = ease(frame, cellAt(r, col), 6);
                if (p <= 0) return null;
                return (
                  <rect
                    key={c}
                    x={g.x + col * CELL + 2}
                    y={top + r * CELL + 2}
                    width={CELL - 4}
                    height={CELL - 4}
                    fill={tint(BAR, k === 0 ? 34 : 44)}
                    opacity={p}
                  />
                );
              })}
            </Svg>
            <Note at={countAt} x={g.x} y={top + side + 18}>
              <span style={{ ...note(22, INK), fontWeight: 500, whiteSpace: "nowrap", ...TABULAR }}>
                {g.n} tokens, {scores(g.n)} scores
              </span>
            </Note>
          </React.Fragment>
        );
      })}

      {/* Fig. 17: the work, against a reference that grows only with the text. */}
      <FigLabel n="17" title="Work, relative to an 8,000-token context (log scales)" at={eightAt - 6} x={LX0 - 60} y={y(250)} />
      <Svg opacity={ease(frame, eightAt - 2, 12)}>
        {Y_TICKS.map((w) => (
          <line key={w} x1={LX0} x2={LX1} y1={ly(w)} y2={ly(w)} stroke={HAIRLINE} strokeWidth={0.8} strokeDasharray="2 5" />
        ))}
        <line x1={LX0} x2={LX1} y1={ly(1)} y2={ly(1)} stroke={INK} strokeWidth={1.6} />
        <path d={curve("linear")} fill="none" stroke={BAR} strokeWidth={3} strokeDasharray="0.012 0.009" pathLength={1} style={{ clipPath: `inset(0 ${(1 - linP) * 100}% 0 0)` }} />
        <path d={curve("quadratic")} fill="none" stroke={ds("orange", 500)} strokeWidth={3.4} pathLength={1} strokeDasharray={`${quadP} 1`} />
      </Svg>
      {Y_TICKS.map((w) => (
        <div key={w} style={{ position: "absolute", right: 1920 - LX0 + 12, top: ly(w) - 13, opacity: ease(frame, eightAt, 12), ...note(22, INK_SOFT) }}>
          {count(w)}×
        </div>
      ))}
      {X_TICKS.map((v) => (
        <div
          key={v}
          style={{ position: "absolute", left: lx(v) - 40, width: 80, top: ly(1) + 12, textAlign: "center", opacity: ease(frame, eightAt, 12), ...note(22, INK_SOFT) }}
        >
          {kTokens(v)}
        </div>
      ))}
      <Ink at={eightAt + 4} dur={12} style={{ left: LX0, top: ly(1) + 44, width: LX1 - LX0, textAlign: "center" }}>
        <span style={label(22)}>Context length, in tokens (log scale)</span>
      </Ink>
      <Note at={textAt - 2} x={LX1 + 14} y={ly(ATTENTION.lengthRatio) - 16}>
        <span style={{ ...note(24, BLUE_INK), fontWeight: 500, ...TABULAR, ...halo }}>{count(ATTENTION.lengthRatio)}×</span>
        <div style={note(22, INK_SOFT)}>the text</div>
      </Note>
      <Note at={fifteenAt - 2} x={LX1 + 14} y={ly(ATTENTION.workRatio) - 16}>
        <span style={{ ...note(24, inkOf.orange), fontWeight: 500, ...TABULAR, ...halo }}>{count(ATTENTION.workRatio)}×</span>
        <div style={note(22, INK_SOFT)}>the work</div>
      </Note>
      {/* Why the square is a straight line here. */}
      <Note at={fifteenAt + 10} x={LX0 + 14} y={ly(9000)}>
        <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>On log axes, a square is a line twice as steep.</span>
      </Note>
      </Drift>
    </AbsoluteFill>
  );
};
