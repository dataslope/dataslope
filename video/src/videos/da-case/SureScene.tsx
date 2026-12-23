import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BAR, BLUE_INK, INK, INK_SOFT, note } from "../../editorial/style";
import { KEY_BAND } from "../../editorial/tint";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { GAPS, HONEST, MONTHS, RERUNS } from "./data";
import { calX, Columns, Drift, Headline, Kicker, lerp, OK_INK, useColumns, type Zoom, ZoomAxis, zoomX } from "./parts";

const Z: Zoom = { lo: -1, hi: 8, x0: 160, x1: 1220 };
const AXIS = 660;
const DOT = 17;
const BIN = 0.25;

/** Each rerun's place in its stack, in the order they were drawn. */
const STACKED = (() => {
  const heights = new Map<number, number>();
  return RERUNS.map((v) => {
    const bin = Math.floor(v / BIN);
    const k = heights.get(bin) ?? 0;
    heights.set(bin, k + 1);
    return { v, x: (bin + 0.5) * BIN, k };
  });
})();
const customers = HONEST.rows.reduce((a, r) => a + Number(r[1].replaceAll(",", "")), 0);

/**
 * How sure, twice. First chance: the third comparison rerun two hundred
 * times with who renews drawn again, one dot each on a stretch of the same
 * scale, so "two points either way" is something to see, and the line the
 * calls need stands at its far edge. Then February: a month with no calls at
 * all, level with April and May.
 */
export const SureScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();
  const { top } = useColumns();

  const from = n.beat("sure").from;
  const threeAt = n.word("sure", "that three");
  const manyAt = n.word("sure", "With this many");
  const chanceAt = n.word("sure", "chance alone");
  const twoAt = n.word("sure", "two points either way");
  const anythingAt = n.word("sure", "anything from one");
  const fiveAt = n.word("sure", "five is what");
  const febFrom = n.beat("sure-feb").from;
  const febAt = n.word("sure-feb", "February");
  const goodAt = n.word("sure-feb", "as good as April");
  const nobodyAt = n.word("sure-feb", "nobody had been offered");
  const maybeAt = n.word("sure-so", "Maybe the calls help");
  const monthsAt = n.word("sure-so", "Maybe April and May");
  const end = n.beat("sure-so").to;

  const out = febFrom - 6;
  const gone = ease(frame, out, 10);
  const base = y(AXIS);
  // The dots fall while chance is being talked about, thinning at the end.
  const fallSpan = twoAt + 10 - manyAt;
  const fallAt = (i: number) => manyAt + (i / RERUNS.length) * fallSpan;
  const lo = GAPS.honest - GAPS.margin;
  const hi = GAPS.honest + GAPS.margin;
  const band = ease(frame, twoAt, 18);
  const settle = ease(frame, anythingAt, 14);
  const level = ease(frame, goodAt - 4, 22);

  return (
    <AbsoluteFill>
      <Sfx name="el-sprinkle" at={manyAt + 6} level={-34} />
      <Sfx name="el-sprinkle" at={manyAt + 44} level={-35} />
      <Sfx name="el-pencil" at={twoAt} level={-34} />
      <Sfx name="el-tap" at={febAt + 2} level={-33} />
      <Sfx name="el-pencil" at={goodAt - 4} level={-34} />

      <Drift from={from} to={end + 40} scale={0.012}>
        <Kicker at={from} out={out}>
          How sure is that three?
        </Kicker>
        <Headline lead="Three points," turn="give or take two." at={threeAt - 6} turnAt={twoAt - 4} size={68} out={out} />
        <Kicker at={febFrom + 4}>Renewed, by month of signup</Kicker>
        <Headline lead="February did as well," turn="with no calls." at={febAt - 2} turnAt={nobodyAt - 2} size={68} />

        {/* ── Two hundred reruns ── */}
        {gone < 1 ? (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - gone }}>
            {/* One to five, tinted behind the dots. */}
            <div style={{ position: "absolute", left: zoomX(Z, lo), top: y(270), width: (zoomX(Z, hi) - zoomX(Z, lo)) * band, height: base - y(270), background: KEY_BAND }} />
            <ZoomAxis z={Z} y={base} top={y(270)} at={from + 6} needAt={from + 16} ticks={[0, 1, 2, 3, 4, 5, 6, 7]} title="The same scale, closer up" />
            {STACKED.map((d, i) => {
              const p = ease(frame, fallAt(i), 14);
              if (p <= 0) return null;
              const inside = d.v >= lo && d.v <= hi;
              const cy = base - 12 - d.k * (DOT + 1);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: zoomX(Z, d.x) - DOT / 2,
                    top: lerp(y(250), cy, p) - DOT / 2,
                    width: DOT,
                    height: DOT,
                    borderRadius: DOT / 2,
                    background: inside ? BAR : ds("gray", 400),
                    opacity: Math.min(1, p * 3) * (inside ? 1 : 1 - 0.3 * settle),
                  }}
                />
              );
            })}
            <Note at={chanceAt - 2} x={1300} y={y(330)}>
              <div style={{ ...note(30, INK), lineHeight: 1.35 }}>
                Chance alone, 200 times
                <div style={{ ...note(25, INK_SOFT), marginTop: 10, lineHeight: 1.4 }}>
                  Each dot: the same {customers.toLocaleString("en-US")} customers,
                  <br />
                  with who renews drawn again
                </div>
              </div>
            </Note>
            <Note at={anythingAt - 2} x={1300} y={y(480)}>
              <span style={{ ...note(34, BLUE_INK), whiteSpace: "nowrap" }}>Anything from 1 to 5</span>
            </Note>
            <Note at={fiveAt - 2} x={1300} y={y(540)}>
              <span style={{ ...note(34, OK_INK), whiteSpace: "nowrap" }}>The calls need 5</span>
            </Note>
          </div>
        ) : null}

        {/* ── February ── */}
        <Columns
          axisAt={febFrom}
          at={[0, 1, 2, 3, 4].map((i) => febFrom + 2 + i * 3)}
          groupsAt={febFrom + 14}
          dim={{ months: [0, 2], at: febAt + 4 }}
          lit={[
            { month: 1, at: febAt },
            { month: 3, at: goodAt + 6 },
            { month: 4, at: goodAt + 14 },
          ]}
        >
          <div style={{ position: "absolute", left: calX(31), top: top(MONTHS[1].pct) - 2, width: (calX(151) - calX(31)) * level, height: 0, borderTop: `4px dashed ${INK}` }} />
        </Columns>
        <Note at={maybeAt - 2} x={calX(151) + 60} y={y(360)}>
          <span style={{ ...note(34, INK), whiteSpace: "nowrap" }}>Maybe the calls help</span>
        </Note>
        <Note at={monthsAt - 2} x={calX(151) + 60} y={y(430)}>
          <div style={{ ...note(34, INK), lineHeight: 1.35 }}>
            Maybe April and May
            <br />
            were just good months
          </div>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
