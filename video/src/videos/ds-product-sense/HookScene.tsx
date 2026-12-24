import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, HAIRLINE, HIGHLIGHT, INK, INK_SOFT, PAPER, TABULAR, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { HOOK, num } from "./data";
import { Clear, DATA, Drift, Headline, Kicker, madeUp, Mark, pulse, Spot, X0 } from "./parts";

/** The two numbers' columns: the first column's left edge is X0, the second's
 *  starts `gap` after the first's `w`, with a hairline centred in the gap. */
const TILE = { top: 300, w: 520, h: 270, gap: 40 };
const SQUARES = { top: 700, size: 54, gap: 14, small: 40 };
/** Where a column's pieces sit under its top (the name's line box sits 22
 *  down, where the tile's border used to hold it), and its small line's width. */
const COL = { name: 22, value: 54, delta: 136, lineTop: 184, lineBottom: 244, lineW: 460 };

/** One number off the dashboard, set as a column of plain text: its name,
 *  its value, the change, and a small line. `lit` lays the highlighter behind
 *  the value; `dim` fades the column back. */
const Tile: React.FC<{
  x: number;
  top: number;
  at: number;
  name: string;
  value: string;
  delta: React.ReactNode;
  deltaAt: number;
  line: readonly number[];
  lineAt: number;
  lit?: number;
  dim?: number;
}> = ({ x, top, at: from, name, value, delta, deltaAt, line, lineAt, lit, dim }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, from, 14);
  const l = lit === undefined ? 0 : ease(frame, lit, 12);
  const d = dim === undefined ? 0 : ease(frame, dim, 14) * 0.6;
  const draw = ease(frame, lineAt, 24);
  if (p <= 0) return null;
  // The highlighter behind the value, given back as margin.
  const lift: React.CSSProperties = {
    padding: "0 10px",
    margin: "0 -10px",
    borderRadius: 6,
    background: l > 0 ? `color-mix(in srgb, ${HIGHLIGHT} ${l * 100}%, transparent)` : undefined,
  };
  const lo = Math.min(...line);
  const hi = Math.max(...line);
  const sh = COL.lineBottom - COL.lineTop;
  const pts = line.map((v, i) => [(i / (line.length - 1)) * COL.lineW, COL.lineBottom - ((v - lo) / (hi - lo || 1)) * sh] as const);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top,
        width: TILE.w,
        height: TILE.h,
        opacity: p * (1 - d),
        transform: `translateY(${(1 - p) * 20}px)`,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: COL.name, ...label(22, INK_SOFT), fontWeight: 500, whiteSpace: "nowrap" }}>{name}</div>
      <div style={{ position: "absolute", left: 0, top: COL.value, ...note(64, INK), fontWeight: 500, ...TABULAR, whiteSpace: "nowrap" }}>
        <span style={lift}>{value}</span>
      </div>
      <div style={{ position: "absolute", left: 0, top: COL.delta, opacity: ease(frame, deltaAt, 10), ...TABULAR, whiteSpace: "nowrap" }}>{delta}</div>
      <svg width={TILE.w} height={TILE.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path
          d={pts.map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join(" ")}
          fill="none"
          stroke={DATA}
          strokeWidth={3.4}
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={`${draw} 1`}
        />
      </svg>
    </div>
  );
};

/**
 * The opening. Two tiles from one made-up dashboard: total signups, up again
 * as it is every day, and users still cooking four weeks in, down two points.
 * Only the second can say something is wrong. Then the round in one line, the
 * made-up app every number belongs to, and fourteen squares for the fourteen
 * questions: eleven with a figure, three in a sentence.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const twoAt = n.word("hook", "Two numbers");
  const sameAt = n.word("hook", "the same dashboard");
  const signupsAt = n.word("hook", "Total signups");
  const upAt = n.word("hook", "up again");
  const everyAt = n.word("hook", "every single day");
  const cookingAt = n.word("hook", "Users still cooking");
  const downAt = n.word("hook", "down two points");
  const onlyAt = n.word("hook", "Only one of them");
  const wrongAt = n.word("hook", "something is wrong");
  const senseAt = n.word("plan", "Product sense");
  const judgmentAt = n.word("plan", "is that judgment");
  const codeAt = n.word("plan", "no code in this round");
  const madeUpAt = n.word("plan-app", "one made-up recipe app");
  const elevenAt = n.word("plan-count", "Eleven questions");
  const threeAt = n.word("plan-count", "three close the round");
  const beginAt = n.word("north-in", "Begin with the number");
  const steersAt = n.word("north-in", "steers by");
  const clearAt = n.pageEnd("north-in") - 12;
  const end = n.beat("north-in").to;

  // Cumulative signups only climb; the cohort line holds, then slips.
  const signups = Array.from({ length: 24 }, (_, i) => 1 + i * 0.9 + (i % 3) * 0.12);
  const cooking = [31, 31.2, 30.9, 31.1, 31, 31.2, 30.8, 31, 31.1, 30.9, 31, 31.1, 30.9, 31, 30.8, 30.6, 30.2, 29.9, 29.6, 29.3, 29.1, 29, 29.1, 29];
  const col2 = X0 + TILE.w + TILE.gap;
  const sqIn = (i: number) => (i < 11 ? elevenAt + i * 1.5 : threeAt + (i - 11) * 3);

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={signupsAt + 2} level={-32} />
      <Sfx name="el-pop" at={cookingAt + 2} level={-32} />
      <Sfx name="el-tap" at={downAt + 2} level={-32} />
      <Sfx name="el-pencil" at={wrongAt} level={-34} />
      <Sfx name="el-sprinkle" at={elevenAt} level={-36} />
      <Sfx name="el-whoosh" at={steersAt} level={-36} />

      <Drift from={0} to={end + 40}>
        <Kicker at={6}>Data scientist interview questions</Kicker>
        <Headline lead="Two numbers" turn="from the same dashboard." at={twoAt - 4} turnAt={sameAt - 4} out={senseAt - 6} size={68} />
        {/* Up until the cut, so the bridge never empties to the kicker. */}
        <Headline lead="Product sense" turn="is that judgment." at={senseAt - 2} turnAt={judgmentAt - 2} size={68} />

        <Clear at={clearAt}>
          <Tile
            x={X0}
            top={y(TILE.top)}
            at={signupsAt - 4}
            name="Total signups"
            value={num(HOOK.signups)}
            delta={<span style={{ ...note(26, INK_SOFT), fontWeight: 500 }}>▲ {num(HOOK.signupsToday)} today</span>}
            deltaAt={upAt}
            line={signups}
            lineAt={everyAt - 4}
            dim={onlyAt + 6}
          />
          {/* The hairline between the two columns, as tall as their text,
              inking in with the second. */}
          <div
            style={{
              position: "absolute",
              left: (X0 + COL.lineW + col2) / 2,
              top: y(TILE.top) + COL.name,
              width: 1,
              height: COL.lineBottom - COL.name,
              background: HAIRLINE,
              opacity: ease(frame, cookingAt - 4, 14),
            }}
          />
          <Tile
            x={col2}
            top={y(TILE.top)}
            at={cookingAt - 4}
            name="Still cooking 4 weeks after joining"
            value={`${HOOK.retentionNow}%`}
            delta={
              <span style={{ ...note(26, ACCENT_INK), fontWeight: 500 }}>
                ▼ 2 points, from {HOOK.retentionWas}%
              </span>
            }
            deltaAt={downAt}
            line={cooking}
            lineAt={downAt - 2}
            lit={onlyAt + 6}
          />
          <Note at={wrongAt} x={col2} y={y(TILE.top) + h(TILE.h) + h(22)}>
            <span style={{ ...note(28, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
              <Mark at={wrongAt + 4}>The one that can say something is wrong</Mark>
            </span>
          </Note>
          <Note at={madeUpAt} x={X0} y={y(TILE.top) - h(44)}>
            <span style={{ ...madeUp(22), opacity: 1 }}>One made-up recipe app: all its numbers are invented</span>
          </Note>

          {/* Fourteen questions, under what kind of round they make: eleven
              with a figure, three in a sentence. */}
          <Note at={codeAt} x={X0} y={y(SQUARES.top) - 62} out={beginAt - 8}>
            <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>No code in this round</span>
          </Note>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {Array.from({ length: 14 }, (_, i) => {
              const p = ease(frame, sqIn(i), 8);
              if (p <= 0) return null;
              const small = i >= 11;
              const s = (small ? SQUARES.small : SQUARES.size) * p;
              const x0 = X0 + i * (SQUARES.size + SQUARES.gap) + (small ? 30 : 0);
              const cy = y(SQUARES.top) + SQUARES.size / 2;
              const glow = i === 0 ? pulse(frame, beginAt, 26) : 0;
              return (
                <rect
                  key={i}
                  x={x0 + ((small ? SQUARES.small : SQUARES.size) - s) / 2}
                  y={cy - s / 2}
                  width={s}
                  height={s}
                  rx={8}
                  fill={small ? PAPER : `color-mix(in srgb, ${HIGHLIGHT} ${glow * 100}%, ${DATA})`}
                  stroke={small ? DATA : "none"}
                  strokeWidth={2.4}
                  transform={glow ? `rotate(${glow * 6} ${x0 + SQUARES.size / 2} ${cy})` : undefined}
                />
              );
            })}
          </svg>
          <Note at={elevenAt + 8} x={X0} y={y(SQUARES.top) + SQUARES.size + h(14)}>
            <span style={{ ...label(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>11 with a figure</span>
          </Note>
          <Note at={threeAt + 6} x={X0 + 11 * (SQUARES.size + SQUARES.gap) + 30} y={y(SQUARES.top) + SQUARES.size + h(14)}>
            <span style={{ ...label(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>3 in a sentence</span>
          </Note>
          <Note at={beginAt + 4} x={X0} y={y(SQUARES.top) - 62}>
            <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>
              <b style={{ color: INK }}>First:</b> the number a whole team steers by
            </span>
          </Note>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: ease(frame, beginAt + 8, 8) }}>
            <line
              x1={X0 + SQUARES.size / 2}
              x2={X0 + SQUARES.size / 2}
              y1={y(SQUARES.top) - 29}
              y2={y(SQUARES.top) - 6}
              stroke={INK_SOFT}
              strokeWidth={2}
            />
          </svg>

          <Spot id="ds-product-sense-squirrel" at={sameAt} left={1290} top={y(250)} width={500} height={430} />
        </Clear>
      </Drift>
    </AbsoluteFill>
  );
};
