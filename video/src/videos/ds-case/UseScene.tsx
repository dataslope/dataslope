import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, map } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { headline, INK } from "../../editorial/style";
import { ColumnRule } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { CALLS, RANDOM_LEAVERS, RULE_LEAVERS, TREE_LEAVERS, USE } from "./data";
import { CANCEL, CANCEL_INK, cell, Drift, fieldH, type Grid, Headline, lerp, line, madeUp, mix, RIGHT, Say, type Salon, Salons, soft, STAYS, STAYS_INK, X0 } from "./parts";

const COLS = 25;
const PITCH = 20.8;
const FIELD_W = COLS * PITCH;
/** Three fields across the page, a wide gap between them. */
const STEP = (RIGHT - X0 - FIELD_W) / 2;
const R = 7.6;
/** In layout coordinates; the next scene picks the SQL field up from here. */
export const FIELD_TOP = 350;

/**
 * Two hundred calls, three ways to spend them. Each field is the same two
 * hundred dots, and what differs is how many of them are about to cancel.
 * Then the tree's seven extra names come down out of its third row, and a
 * call that keeps one leaver in four keeps fewer than two of them.
 */
export const UseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("use").from;
  const callsAt = n.word("use", "two hundred calls");
  const averageAt = n.word("use", "On average");
  const randomAt = n.word("use", "two hundred salons picked");
  const sevenAt = n.word("use", "seven that are about to cancel");
  const treeAt = n.word("use", "The tree's list");
  const seventyAt = n.word("use", "seventy-five");
  const sqlAt = n.word("use", "The one line");
  const sixtyAt = n.word("use", "sixty-eight");
  const buysAt = n.word("use-gap", "All that modeling");
  const extraAt = n.word("use-gap", "seven more names");
  const keepsAt = n.word("use-gap", "keeps one leaver in four");
  const fewerAt = n.word("use-gap", "fewer than two customers");
  const end = n.beat("stay").from;

  const top = y(FIELD_TOP);
  const grid = (k: number): Grid => ({ x: X0 + k * STEP, y: top, pitch: PITCH, cols: COLS });
  const height = fieldH(grid(0), CALLS);

  const lists = [
    { name: "Picked at random", at: randomAt, turnAt: sevenAt, leavers: RANDOM_LEAVERS },
    { name: "The tree", at: treeAt, turnAt: seventyAt, leavers: TREE_LEAVERS },
    { name: "One line of SQL", at: sqlAt, turnAt: sixtyAt, leavers: RULE_LEAVERS },
  ];

  // The names the tree finds and the SQL does not, lifted out and set large.
  const extra = TREE_LEAVERS - RULE_LEAVERS;
  const bigY = y(782);
  const bigDx = 92;
  const bigX = grid(1).x + 46;
  const bigR = 32;
  const kept = map(frame, [keepsAt + 10, fewerAt], [0, USE.extraKept]);

  const dots: Salon[] = [];
  lists.forEach((l, k) => {
    const g = grid(k);
    for (let i = 0; i < CALLS; i++) {
      const p = ease(frame, l.at + (i % COLS) * 0.5 + Math.floor(i / COLS), 8);
      if (p <= 0) continue;
      const turn = i < l.leavers ? ease(frame, l.turnAt + i * 0.22, 8) : 0;
      const [x, cy] = cell(g, i);
      dots.push({ x, y: cy, r: R * p, fill: mix(STAYS, CANCEL, turn) });
    }
  });
  const lifted = Array.from({ length: extra }, (_, j) => {
    const p = ease(frame, extraAt + j * 3, 22);
    const [x, cy] = cell(grid(1), RULE_LEAVERS + j);
    return { x: lerp(x, bigX + j * bigDx, p), y: lerp(cy, bigY, p), r: lerp(R, bigR, p), p, share: Math.min(1, Math.max(0, kept - j)) };
  });

  return (
    <AbsoluteFill>
      {lists.map((l, k) => (
        <Sfx key={l.name} name="el-sprinkle" at={l.turnAt} level={k ? -34 : -38} />
      ))}
      <Sfx name="el-whoosh" at={extraAt - 2} level={-36} />
      <Sfx name="el-pop" at={fewerAt} level={-33} />

      <Drift from={from} to={end + 40}>
        <Headline lead="Two hundred calls," turn="three ways to pick them." at={from + 2} turnAt={callsAt + 10} size={68} top={118} />
        <Say x={X0} y={y(226)} at={averageAt} style={soft(26)}>
          Average month, January to June
        </Say>
        <Say x={RIGHT} y={y(226) + 4} at={averageAt + 6} right style={madeUp(20)}>
          Simulated data
        </Say>

        {[1, 2].map((k) => (
          <ColumnRule key={k} x={grid(k).x - (STEP - FIELD_W) / 2} top={top - 46} height={height + 216} at={lists[k].at} />
        ))}

        <Salons dots={dots} />
        {lists.map((l, k) => {
          const g = grid(k);
          return (
            <React.Fragment key={l.name}>
              <Say x={g.x} y={top - 48} at={l.at} style={line(28)}>
                {l.name}
              </Say>
              <Say x={g.x} y={top + height + 14} at={l.turnAt} style={{ ...headline(104), fontVariantNumeric: "tabular-nums lining-nums" }}>
                {l.leavers}
              </Say>
              <Say x={g.x} y={top + height + 132} at={l.turnAt + 6} style={line(26, CANCEL_INK)}>
                about to cancel
              </Say>
            </React.Fragment>
          );
        })}

        {/* The seven, and what a call does for them. */}
        <Say x={X0} y={bigY - 40} at={buysAt} style={line(30)}>
          What the modeling buys,
          <br />
          in names a month
        </Say>
        <Salons
          dots={lifted.map((d) => (d.p > 0 ? { x: d.x, y: d.y, r: d.r, fill: CANCEL } : null))}
        />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {lifted.map((d, j) => {
            if (d.share <= 0) return null;
            // A salon kept is one that stays: the blue rises through the dot.
            const h = 2 * d.r * d.share;
            return (
              <g key={j}>
                <clipPath id={`kept-${j}`}>
                  <rect x={d.x - d.r} y={d.y + d.r - h} width={2 * d.r} height={h} />
                </clipPath>
                <circle cx={d.x} cy={d.y} r={d.r} fill={STAYS} clipPath={`url(#kept-${j})`} />
              </g>
            );
          })}
        </svg>
        <Say x={bigX + extra * bigDx} y={bigY - 52} at={extraAt + 22} style={{ ...headline(76), color: INK }}>
          +{extra}
        </Say>
        <Say x={bigX - bigR} y={bigY + 56} at={keepsAt} style={soft(27)}>
          If a call keeps one in four,
        </Say>
        <Say x={bigX - bigR + 342} y={bigY + 56} at={fewerAt} style={line(27, STAYS_INK)}>
          {USE.extraKept.toFixed(1)} customers stay
        </Say>
      </Drift>
    </AbsoluteFill>
  );
};
