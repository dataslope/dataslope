import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { Bars, sx, type XScale } from "../../editorial/charts";
import { useLayout } from "../../editorial/layout";
import { fmt, halo, headline, HIGHLIGHT, INK, INK_SOFT, label, note } from "../../editorial/style";
import { FigLabel, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ORDERS } from "./data";
import { Arrow, Bracket, DATA, Drift, lerp, Mark, Pulse, STAT, STAT_INK, Svg, Tag } from "./parts";
import { ds } from "../../theme/brand";

const BASE = 830;
const X0 = 160;
const X1_WIDE = 1720;
const X1_NARROW = 860;

/** The bar the narration explains: the tallest one, its bin and its count. */
const TALLEST = ORDERS.counts.indexOf(Math.max(...ORDERS.counts));
const BIN_LO = ORDERS.lo + TALLEST * ORDERS.bin;

/** A row of the when-to-use table: a small shape, the case, the center. */
const ROWS = [
  { beat: "symmetric", word: "Symmetric", center: "mean", what: "Symmetric, no wild values", answer: "Mean", stat: true, sub: "Uses every value" },
  { beat: "skewed", word: "Skewed", center: "median", what: "Skewed, or outliers", answer: "Median", stat: false, sub: "Incomes, prices, wait times" },
  { beat: "categories", word: "Categories", center: "mode", what: "Categories", answer: "Mode", stat: false, sub: "The most common one" },
  { beat: "peaks", word: "two peaks", center: "single", what: "Two peaks", answer: "No single center", stat: false, sub: "" },
] as const;

/** The little shape at the start of each row, drawn in as the row arrives. */
const Glyph: React.FC<{ kind: number; x: number; y: number; p: number; hot?: number }> = ({ kind, x, y, p, hot = 0 }) => {
  const w = 86;
  const hgt = 46;
  const path = (f: (t: number) => number) =>
    Array.from({ length: 41 }, (_, i) => {
      const t = i / 40;
      return `${i ? "L" : "M"}${(x + t * w).toFixed(1)},${(y + hgt - f(t) * hgt).toFixed(1)}`;
    }).join(" ");
  const bell = (t: number) => Math.exp(-((t - 0.5) ** 2) / 0.03);
  const skew = (t: number) => (t <= 0 ? 0 : Math.min(1, 7.4 * t * Math.exp(-6 * t) * 2.2));
  const two = (t: number) => Math.max(Math.exp(-((t - 0.27) ** 2) / 0.012), Math.exp(-((t - 0.73) ** 2) / 0.012));
  return (
    <Svg>
      <line x1={x} x2={x + w} y1={y + hgt + 1} y2={y + hgt + 1} stroke={INK_SOFT} strokeWidth={1.4} opacity={p} />
      {kind === 2 ? (
        [0.55, 1, 0.35].map((v, i) => (
          <rect key={i} x={x + 6 + i * 28} y={y + hgt - v * hgt * p} width={20} height={v * hgt * p} fill={i === 1 && hot > 0.5 ? ds("blue", 800) : DATA} opacity={0.85} />
        ))
      ) : (
        <path
          d={path(kind === 0 ? bell : kind === 1 ? skew : two)}
          fill="none"
          stroke={DATA}
          strokeWidth={3}
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={`${p} 1`}
        />
      )}
    </Svg>
  );
};

/**
 * Part 1, second scene: five hundred right-skewed orders, the median and the
 * mean pulled up the tail, then the histogram makes room for the lesson's
 * rules of which center to use when.
 */
export const SkewScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  // ── Cues ──
  const ordersFrom = n.beat("orders").from;
  const fiveAt = n.word("orders", "five hundred");
  const barAt = n.word("bar", "each bar");
  const rangeAt = n.word("bar", "price range");
  const binAt = n.word("bar", "bin");
  const modestAt = n.word("modest", "modest");
  const tailAt = n.word("modest", "long tail");
  const rightAt = n.word("modest", "right");
  const twentyThreeAt = n.word("median", "twenty-three");
  const twentySixAt = n.word("mean", "twenty-six");
  const widerAt = n.word("alarm", "wider");
  const everythingAt = n.word("symmetric", "everything");
  const incomesAt = n.word("skewed", "incomes");
  const commonAt = n.word("categories", "most common");
  const hidesAt = n.word("spread-in", "hides");
  const examplesAt = [n.word("skewed", "incomes"), n.word("skewed", "prices"), n.word("skewed", "wait times")];
  const typicalAt = n.word("skewed", "typical");
  const medianAt = n.word("median", "median");
  const meanAt = n.word("mean", "mean");
  const dragsAt = n.word("mean", "drags");
  const alarmAt = n.word("alarm", "alarm");
  const leadAt = n.word("alarm", "lead");
  const aboveAt = n.word("alarm", "above");
  const rightFrom = n.beat("right").from;
  const dependsAt = n.word("right", "depends");
  const rowAt = ROWS.map((r) => n.word(r.beat, r.word));
  const answerAt = ROWS.map((r) => n.word(r.beat, r.center));
  const moveAt = n.word("spread-in", "move");
  const subAt = [everythingAt, incomesAt, commonAt, 0];

  // The histogram narrows to make room for the table.
  const shift = ease(frame, rightFrom - 4, 26);
  const X: XScale = { lo: 0, hi: 114, x0: X0, x1: lerp(X1_WIDE, X1_NARROW, shift) };
  const unit = h(lerp(6.2, 5, shift));
  const base = y(BASE);
  const peak = Math.max(...ORDERS.counts);

  const medX = sx(X, ORDERS.median);
  const meanX = sx(X, ORDERS.mean);
  const markTop = base - peak * unit - h(30);
  const medIn = ease(frame, medianAt - 4, 12);
  const medGrow = ease(frame, medianAt - 4, 18);
  const medLabel = ease(frame, twentyThreeAt - 4, 12);
  const meanIn = ease(frame, meanAt - 4, 12);
  const meanSlide = ease(frame, twentySixAt - 4, 24);
  const meanShown = lerp(ORDERS.median, ORDERS.mean, meanSlide);
  /** The mean's label waits for the slide, so it never prints a value it isn't. */
  const meanLabel = ease(frame, twentySixAt + 18, 8);
  const tailDim = ease(frame, rightFrom - 4, 14);

  return (
    <AbsoluteFill>
      {/* ── Sound: the bars, the two markers, each row of the table ── */}
      <Sfx name="el-sprinkle" at={fiveAt - 4} level={-33} />
      <Sfx name="el-tap" at={medianAt - 4} level={-29} />
      <Sfx name="el-whoosh" at={rightFrom - 4} level={-34} />
      {[0, 1, 3].map((i) => (
        <Sfx key={i} name="el-pop" at={rowAt[i] - 4} level={-30} />
      ))}

      {/* ── Headlines ── */}
      <div style={{ position: "absolute", left: 92, top: y(150), display: "flex", gap: "0.26em", ...headline(80) }}>
        <Ink at={ordersFrom - 4} dur={20} out={rightFrom - 6} style={{ position: "relative", whiteSpace: "nowrap" }}>
          Most orders are small.
        </Ink>
        <Ink
          at={dragsAt - 4}
          dur={18}
          out={rightFrom - 6}
          style={{ position: "relative", ...headline(80, true), color: INK, whiteSpace: "nowrap" }}
        >
          The tail drags the mean.
        </Ink>
      </div>
      <Ink at={rightFrom - 2} dur={20} style={{ left: 92, top: y(150), ...headline(80), whiteSpace: "nowrap" }}>
        Which center, when?
      </Ink>

      <FigLabel n="2" title={`${ORDERS.n} customer orders, in dollars`} at={ordersFrom} x={160} y={y(330)} />

      <Drift from={ordersFrom} to={moveAt + 30} scale={0.018} origin={[X0, base]}>
        <Bars
          counts={ORDERS.counts}
          lo={ORDERS.lo}
          bin={ORDERS.bin}
          scale={X}
          base={base}
          unit={unit}
          gap={lerp(3, 2, shift)}
          grow={(i) => ease(frame, fiveAt - 4 + i * 0.7, 12)}
        />
        <Svg opacity={ease(frame, fiveAt - 6, 14)}>
          <line x1={X.x0} x2={X.x1} y1={base + 0.5} y2={base + 0.5} stroke={INK} strokeWidth={1.6} />
        </Svg>
        {[0, 20, 40, 60, 80, 100].map((v) => (
          <Tag key={v} x={sx(X, v)} y={base + 12} opacity={ease(frame, fiveAt, 14) * (v % 40 === 20 ? 1 - shift : 1)} color={INK_SOFT} size={22}>
            ${v}
          </Tag>
        ))}

        {/* The tail. */}
        <Arrow
          from={[sx(X, 46), base - h(150)]}
          to={[sx(X, 110), base - h(150)]}
          at={tailAt - 4}
          dur={20}
          dim={rightFrom - 6}
          color={INK_SOFT}
          width={2.4}
        />
        <Tag x={sx(X, 46)} y={base - h(150) - 40} opacity={ease(frame, tailAt, 12) * (1 - tailDim)} color={INK_SOFT} size={22} align="left">
          A long tail of big orders
        </Tag>
        {/* What a bar is: the tallest one lit, how many orders it counts, and
            the price range it covers. */}
        <Svg opacity={ease(frame, barAt - 4, 10) * (1 - ease(frame, modestAt - 8, 12))}>
          <rect
            x={sx(X, BIN_LO) + 1.5}
            y={base - peak * unit}
            width={sx(X, BIN_LO + ORDERS.bin) - sx(X, BIN_LO) - 3}
            height={peak * unit}
            fill={ds("blue", 800)}
          />
        </Svg>
        <Tag
          x={sx(X, BIN_LO + ORDERS.bin / 2) + 14}
          y={base - peak * unit - h(44)}
          opacity={ease(frame, barAt, 12) * (1 - ease(frame, modestAt - 8, 12))}
          color={INK}
          size={23}
          bold
          align="left"
        >
          {ORDERS.counts[TALLEST]} orders
          <span style={{ opacity: ease(frame, rangeAt - 4, 12) }}>
            {" "}from ${BIN_LO} to ${BIN_LO + ORDERS.bin}
          </span>
          <span style={{ opacity: ease(frame, binAt - 4, 12) }}>: one bin</span>
        </Tag>
        <Tag x={sx(X, 14)} y={base - peak * unit - h(60)} opacity={ease(frame, modestAt - 2, 12) * (1 - ease(frame, medianAt - 6, 10))} color={INK_SOFT} size={22}>
          Most orders
        </Tag>

        {/* The median, in ink, and the mean, in orange, pulled out past it. */}
        {medIn > 0 ? (
          <Svg opacity={medIn}>
            <line x1={medX} x2={medX} y1={base - (base - markTop) * medGrow} y2={base} stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
          </Svg>
        ) : null}
        <Tag x={medX - 16} y={markTop - 34} opacity={medLabel} size={23} bold align="right">
          Median ${fmt(ORDERS.median)}
        </Tag>
        {meanIn > 0 ? (
          <Svg opacity={meanIn}>
            <line x1={sx(X, meanShown)} x2={sx(X, meanShown)} y1={markTop} y2={base} stroke={STAT} strokeWidth={3.6} strokeLinecap="round" />
          </Svg>
        ) : null}
        <Tag x={sx(X, meanShown) + 12} y={markTop - 34} opacity={meanLabel} color={STAT_INK} size={23} bold align="left">
          Mean ${fmt(ORDERS.mean)}
        </Tag>
        <Pulse x={sx(X, 110)} y={base - h(150)} at={rightAt} color={INK_SOFT} r={6} />
        <Pulse x={sx(X, 80)} y={base - h(150)} at={dragsAt - 2} color={STAT} r={6} />
        <Pulse x={(medX + meanX) / 2} y={markTop - 8} at={widerAt - 2} color={STAT} r={8} />
        <Bracket x0={medX} x1={meanX} y={markTop - 8} at={alarmAt - 6} color={STAT} up />
        <Tag x={sx(X, meanShown) + 190} y={markTop - 34} opacity={ease(frame, alarmAt - 2, 12)} color={STAT_INK} size={22} align="left">
          A gap of ${fmt(ORDERS.gap)}: skew
        </Tag>
        <Pulse x={medX} y={markTop} at={leadAt - 2} color={INK} r={6} />
        <Pulse x={meanX} y={markTop} at={aboveAt - 6} color={STAT} r={6} />
        <Pulse x={medX} y={markTop} at={aboveAt + 4} color={INK} r={6} />
        <Pulse x={medX} y={markTop} at={answerAt[1] - 2} color={INK} r={6} />
        <Pulse x={medX} y={base - h(60)} at={typicalAt - 2} color={INK} r={8} />
      </Drift>

      {/* How far the values spread: the question the next part takes up. */}
      <Bracket x0={sx(X, 6)} x1={sx(X, 60)} y={base + h(54)} at={moveAt - 6} color={INK} />
      <Tag x={sx(X, 33)} y={base + h(62)} opacity={ease(frame, moveAt, 12)} size={22}>
        And how far apart?
      </Tag>

      {/* ── Which center, when: the lesson's rules, a row at a time ── */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.55 * ease(frame, hidesAt - 4, 14) }}>
      {ROWS.map((r, i) => {
        const p = ease(frame, rowAt[i] - 6, 16);
        if (p <= 0) return null;
        const top = y(400 + i * 112);
        const now = ease(frame, answerAt[i] - 4, 10) * (i < ROWS.length - 1 ? 1 - ease(frame, rowAt[i + 1] - 6, 12) : 1 - ease(frame, moveAt - 6, 14));
        return (
          <React.Fragment key={r.beat}>
            <div
              style={{
                position: "absolute",
                left: 930,
                top: top - 14,
                width: 900,
                height: r.sub ? 100 : 76,
                background: HIGHLIGHT,
                opacity: 0.35 * now,
                borderRadius: 6,
              }}
            />
            <Glyph kind={i} x={960} y={top} p={ease(frame, rowAt[i] - 4, 20)} hot={i === 2 ? ease(frame, commonAt - 2, 6) : 0} />
            <div
              style={{
                position: "absolute",
                left: 1080,
                top: top + 2,
                opacity: p,
                transform: `translateX(${(1 - p) * 24}px)`,
                whiteSpace: "nowrap",
                // The row's case and its answer read as one line: one face, one size.
                ...note(28, INK),
                lineHeight: 1.2,
              }}
            >
              {r.what}
            </div>
            <div
              style={{
                position: "absolute",
                left: 1530,
                top: top + 2,
                opacity: ease(frame, answerAt[i] - 6, 12),
                whiteSpace: "nowrap",
                ...label(28, r.stat ? STAT_INK : INK),
                fontWeight: 500,
                lineHeight: 1.2,
                ...halo,
              }}
            >
              <Mark at={answerAt[i] - 2}>{r.answer}</Mark>
            </div>
            {r.sub ? (
              <div
                style={{
                  position: "absolute",
                  left: 1080,
                  top: top + 46,
                  opacity: ease(frame, subAt[i] - 4, 12),
                  whiteSpace: "nowrap",
                  ...label(22, INK_SOFT),
                  fontWeight: 500,
                }}
              >
                {i === 1
                  ? ["Incomes,", "prices,", "wait times"].map((w, k) => (
                      <span key={w} style={{ opacity: ease(frame, examplesAt[k] - 4, 10) }}>
                        {k ? " " : ""}
                        {w}
                      </span>
                    ))
                  : r.sub}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      </div>
      <Ink at={dependsAt - 4} dur={16} style={{ left: 960, top: y(330), whiteSpace: "nowrap" }}>
        <span style={{ ...label(24, INK), fontWeight: 500 }}>If the data is…</span>
      </Ink>
    </AbsoluteFill>
  );
};
