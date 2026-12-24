import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { body, HAIRLINE, INK, INK_SOFT, label, note, TABULAR } from "../../editorial/style";
import { FigLabel, Ink } from "../../editorial/ui";
import { WRONG_BAND } from "../../editorial/tint";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { cents, COST, step, tierName, TIERS, usd } from "./data";
import { A, A_INK, B, Drift, Headline, lerp, Marked, pulse, Svg, X0 } from "./parts";

const ROW_Y = [420, 506, 592, 678];
const ACC = { x0: 330, x1: 830 };
const BILL = { x0: 1040, x1: 1480 };
const BAR_H = 30;

/**
 * Cost beside accuracy (Fig. 15): the lesson's four tiers on one task, a
 * million requests a month at 700 tokens in and 25 out. Accuracy barely
 * moves, 91 to 95; the bill runs from $83 to $8,250. Each step up is marked
 * with what it buys, then priced per error it avoids (data.ts STEPS): the mid-size
 * model's three points remove 30,000 errors for $1,567.50, about 5 cents each,
 * so if a mistake costs even a minute of someone's time the cheap model is
 * the expensive one.
 */
export const CostScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const from = n.beat("cost").from;
  const besideAt = n.word("cost", "beside accuracy");
  const ninetyOneAt = n.word("cost", "ninety-one");
  const ninetyFiveAt = n.word("cost", "ninety-five percent");
  const millionAt = n.word("cost", "million requests");
  const monthAt = n.word("cost", "month");
  const largeAt = n.word("cost-gaps", "large model");
  const onePointAt = n.word("cost-gaps", "one point");
  const twiceAt = n.word("cost-gaps", "twice the money");
  const flagshipAt = n.word("cost-gaps", "flagship");
  const nothingAt = n.word("cost-gaps", "nothing");
  const halfAt = n.word("cost-gaps", "two and a half times");
  const priceAt = n.word("price", "price");
  const midAt = n.word("cost-error", "mid-size");
  const threeAt = n.word("cost-error", "three points");
  const thirtyAt = n.word("cost-error", "thirty thousand");
  const fiveAt = n.word("cost-error", "five cents");
  const minuteAt = n.word("cost-verdict", "minute");
  const expensiveAt = n.word("cost-verdict", "expensive");
  const end = n.beat("end").from;

  const maxBill = Math.max(...TIERS.map((t) => t.monthly));
  const accX = (v: number) => ACC.x0 + ((ACC.x1 - ACC.x0) * v) / 100;
  const billX = (v: number) => BILL.x0 + ((BILL.x1 - BILL.x0) * v) / maxBill;
  const accAt = (i: number) => Math.round(lerp(ninetyOneAt - 4, ninetyFiveAt - 2, i / 3));
  const billAt = (i: number) => Math.round(lerp(millionAt - 4, monthAt + 6, i / 3));
  const mid = TIERS.findIndex((t) => t.name === "mid");
  const large = TIERS.findIndex((t) => t.name === "large");
  const flagship = TIERS.findIndex((t) => t.name === "flagship");
  const toMid = step("mid");
  const toLarge = step("large");
  const toFlagship = step("flagship");
  const midLit = ease(frame, midAt - 2, 12);

  return (
    <AbsoluteFill>
      {/* ── Sound: the bars, the two comparisons, the two outcomes ── */}
      <Sfx name="el-whoosh" at={accAt(0)} level={-33} />
      {TIERS.map((_, i) => (
        <Sfx key={i} name="el-tap" at={billAt(i) + 8} level={-28 - (i % 2)} />
      ))}
      <Sfx name="el-pencil" at={onePointAt - 2} level={-34} />
      <Sfx name="el-pencil" at={nothingAt - 2} level={-34} />
      <Sfx name="el-pencil" at={threeAt - 2} level={-34} />
      <Sfx name="el-tap" at={thirtyAt} level={-27} />
      <Sfx name="el-tap" at={minuteAt} level={-28} />

      <Headline at={from - 6} second={besideAt - 4} italic="beside accuracy.">
        Put cost
      </Headline>
      <FigLabel
        n="15"
        title={`Four tiers on one task, at example prices: a million requests a month, ${COST.inTokens} tokens in, ${COST.outTokens} out`}
        at={from}
        x={X0}
        y={y(282)}
      />

      <Drift from={from} to={end} amount={0.01} origin="50% 55%">
        <Ink at={ninetyOneAt - 8} dur={12} style={{ left: ACC.x0, top: y(352), whiteSpace: "nowrap" }}>
          <span style={label(22, INK_SOFT)}>Accuracy, measured on a few thousand examples</span>
        </Ink>
        <Ink at={millionAt - 8} dur={12} style={{ left: BILL.x0, top: y(352), whiteSpace: "nowrap" }}>
          <span style={label(22, INK_SOFT)}>Monthly bill</span>
        </Ink>
        {TIERS.map((t, i) => {
          const ry = y(ROW_Y[i]);
          const a = ease(frame, accAt(i), 16);
          const b = ease(frame, billAt(i), 18);
          const isCheap = i === 0;
          const lit = i === mid ? midLit : 0;
          const fill = `color-mix(in srgb, ${A} ${Math.round(lit * 100)}%, ${B})`;
          const ink = lit > 0.5 ? A_INK : INK;
          return (
            <React.Fragment key={t.name}>
              <Ink at={accAt(i) - 4} dur={12} style={{ left: X0, top: ry - 17, whiteSpace: "nowrap" }}>
                <span style={{ ...label(26, INK), fontWeight: 500 }}>
                  {isCheap ? <Marked at={expensiveAt - 2} color={WRONG_BAND}>{tierName(t.name)}</Marked> : tierName(t.name)}
                </span>
              </Ink>
              <Svg>
                <rect x={ACC.x0} y={ry - BAR_H / 2} width={(accX(t.accuracy) - ACC.x0) * a} height={BAR_H} rx={3} fill={fill} opacity={0.9} />
                <rect
                  x={BILL.x0}
                  y={ry - BAR_H / 2}
                  width={Math.max(4, billX(t.monthly) - BILL.x0) * b}
                  height={BAR_H}
                  rx={3}
                  fill={fill}
                  opacity={0.9}
                />
                <line x1={X0} x2={BILL.x1 + 262} y1={ry + 38} y2={ry + 38} stroke={HAIRLINE} strokeWidth={0.8} opacity={0.5 * a} />
              </Svg>
              <Ink at={accAt(i) + 8} dur={10} style={{ left: accX(t.accuracy) + 12, top: ry - 16, whiteSpace: "nowrap" }}>
                <span style={{ ...note(24, ink), fontWeight: 500, ...TABULAR }}>{t.accuracy}%</span>
              </Ink>
              <Ink at={billAt(i) + 10} dur={10} style={{ left: Math.max(BILL.x0 + 4, billX(t.monthly)) + 12, top: ry - 16, whiteSpace: "nowrap" }}>
                <span style={{ ...note(24, ink), fontWeight: 500, ...TABULAR }}>{usd(t.monthly)}</span>
              </Ink>
            </React.Fragment>
          );
        })}

        {/* What each step up buys, on the row that pays for it. */}
        <Gain at={onePointAt - 2} x={accX(TIERS[large].accuracy) + 86} y={y(ROW_Y[large])} pulseAt={largeAt}>
          +{toLarge.points} point
        </Gain>
        <Gain at={twiceAt - 2} x={billX(TIERS[large].monthly) + 112} y={y(ROW_Y[large])} pulseAt={twiceAt}>
          {fmtTimes(toLarge.times)} the cost
        </Gain>
        <Gain at={nothingAt - 2} x={accX(TIERS[flagship].accuracy) + 86} y={y(ROW_Y[flagship])} pulseAt={flagshipAt}>
          +{toFlagship.points} points
        </Gain>
        <Gain at={halfAt - 2} x={billX(TIERS[flagship].monthly) + 112} y={y(ROW_Y[flagship])} pulseAt={halfAt}>
          {fmtTimes(toFlagship.times)} the cost
        </Gain>
        <Gain at={threeAt - 2} x={accX(TIERS[mid].accuracy) + 86} y={y(ROW_Y[mid])} pulseAt={threeAt}>
          +{toMid.points} points
        </Gain>
        <Gain at={threeAt + 8} x={billX(TIERS[mid].monthly) + 112} y={y(ROW_Y[mid])} pulseAt={threeAt + 8}>
          {fmtTimes(toMid.times)} the cost
        </Gain>

        {/* Each step priced per error it avoids, from the same table. */}
        <Ink at={priceAt - 4} dur={14} style={{ left: X0, top: y(748), whiteSpace: "nowrap" }}>
          <span style={{ ...note(26, INK), fontWeight: 500 }}>
            Mid-size over small:{" "}
            <span style={{ opacity: ease(frame, thirtyAt - 2, 10) }}>
              <span style={TABULAR}>{toMid.avoided.toLocaleString("en-US")}</span> fewer errors a month for{" "}
              <span style={TABULAR}>{usd(toMid.extra, 2)}</span>,
            </span>{" "}
            <span style={{ color: A_INK, fontWeight: 500, opacity: ease(frame, fiveAt - 2, 10) }}>
              <Marked at={fiveAt}>about {cents(toMid.perError ?? 0)} each</Marked>
            </span>
          </span>
        </Ink>
        <Ink at={fiveAt + 14} dur={14} style={{ left: X0, top: y(748) + 44, whiteSpace: "nowrap" }}>
          <span style={note(22, INK_SOFT)}>
            Large over mid-size: <span style={TABULAR}>{toLarge.avoided.toLocaleString("en-US")}</span> fewer for{" "}
            <span style={TABULAR}>{usd(toLarge.extra)}</span>, {cents(toLarge.perError ?? 0)} each. Flagship over large: none fewer.
          </span>
        </Ink>
        <Ink at={minuteAt - 4} dur={16} style={{ left: X0, top: y(840), whiteSpace: "nowrap" }}>
          <span style={{ ...body(32, true), color: INK }}>
            A minute of someone’s time costs more than that:{" "}
            <span style={{ opacity: ease(frame, expensiveAt - 6, 12) }}>the cheap model is the expensive one.</span>
          </span>
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};

/** "2x", "2.5x": a cost multiple as the lesson prints it. */
const fmtTimes = (x: number) => `${Number.isInteger(Math.round(x * 10) / 10) ? Math.round(x) : (Math.round(x * 10) / 10).toFixed(1)}x`;

/** A small annotation of what a step up buys, inked on its cue. */
const Gain: React.FC<{ at: number; x: number; y: number; pulseAt: number; align?: "left" | "right"; children: React.ReactNode }> = ({
  at,
  x,
  y,
  pulseAt,
  align = "left",
  children,
}) => {
  const frame = useCurrentFrame();
  return (
    <Ink at={at} dur={12} style={{ left: x, top: y - 15, whiteSpace: "nowrap" }}>
      <span
        style={{
          ...note(22, INK),
          fontWeight: 500,
          display: "inline-block",
          transform: `${align === "right" ? "translateX(-100%) " : ""}scale(${1 + pulse(frame, pulseAt + 4, 16) * 0.05})`,
          transformOrigin: align === "right" ? "100% 50%" : "0 50%",
        }}
      >
        {children}
      </span>
    </Ink>
  );
};
