import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { body, fmt, HAIRLINE, INK, INK_SOFT, label, note, ACCENT_INK } from "../../editorial/style";
import { Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { inkOf } from "../../theme/brand";
import { num, pct, WARRANTY } from "./data";
import { Count, Headline, Held, Spot, Sweep, VBracket } from "./parts";

const RIGHT = 1150;
const OK_INK = inkOf.green;

/**
 * Part 5's close: the lesson's $80 warranty, its expected payout and the
 * store's expected profit, a million simulated sales, and the caveat for a
 * gamble faced once.
 */
export const WarrantyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  // ── Cues ──
  const warrantyFrom = n.beat("warranty").from;
  const eightyAt = n.word("warranty", "eighty-dollar warranty");
  const paysAt = n.word("warranty", "three hundred");
  const failsAt = n.word("warranty", "fails");
  const fifteenAt = n.word("warranty", "fifteen percent");
  const payoutAt = n.word("expect", "expected payout");
  const ofAt = n.word("expect", "of three hundred");
  const fortyFiveAt = n.word("expect", "forty-five dollars");
  const keepAt = n.word("expect", "keep thirty-five");
  const millionAt = n.word("million", "a million");
  const profitAt = n.word("million", "thirty-five dollars and five cents");
  const storeAt = n.word("million", "Good for the store");
  const buyerAt = n.word("million", "losing bet");
  const onAverageAt = n.word("million", "on average");
  const anAverageAt = n.word("once", "an average");
  const onceFrom = n.beat("once").from;
  const oneLossAt = n.word("once", "one loss");
  const spreadAt = n.word("once", "spread matters");
  const manyAt = n.word("once", "many times");
  const surviveAt = n.word("once", "couldn't survive");
  const moreAt = n.word("once", "MORE");
  const insuranceAt = n.word("once", "insurance");
  const atAllAt = n.word("once", "at all");
  const rows = [
    { name: "Device fails", p: WARRANTY.pFail, pays: WARRANTY.payout, at: failsAt - 4, pAt: fifteenAt - 2 },
    { name: "Device works", p: 1 - WARRANTY.pFail, pays: 0, at: fifteenAt + 4, pAt: fifteenAt + 8 },
  ];

  return (
    <AbsoluteFill>
      {/* ── Sound: the payout, the profit, the million, the caveat, the close ── */}
      <Sfx name="el-pop" at={eightyAt - 4} level={-30} />
      <Sfx name="el-tap" at={fortyFiveAt - 4} level={-29} />
      <Sfx name="el-tap" at={keepAt - 2} level={-28} />
      <Sfx name="el-sprinkle" at={millionAt - 2} level={-34} />
      <Sfx name="el-pencil" at={surviveAt - 4} level={-34} />
      <Sfx name="el-chime" at={n.beat("once").to + 8} level={-32} />

      <div>
        <Headline top={y(150)} first="An $80 warranty." second="Who comes out ahead?" firstAt={warrantyFrom - 6} secondAt={paysAt - 4} />
        {/* The warranty itself, small, in the middle of the empty right half
            while the outcomes are worked out on the left; it leaves before the
            million sales take that half. */}
        <Spot id="probability-warranty" at={eightyAt - 2} out={millionAt - 14} left={1395} top={y(434)} width={200} height={187} />
        {/* A list of outcomes rather than a chart, so a plain label, not a
            numbered figure. */}
        <Ink at={eightyAt - 6} dur={14} style={{ left: 160, top: y(268), whiteSpace: "nowrap" }}>
          <span style={label(24, INK_SOFT)}>One warranty, from the store’s side</span>
        </Ink>

        {/* ── The two outcomes ── */}
        <div style={{ position: "absolute", inset: 0, opacity: 1 - ease(frame, onceFrom - 2, 14) * 0.5 }}>
        <Ink at={eightyAt - 2} dur={14} style={{ left: 160, top: y(330), whiteSpace: "nowrap" }}>
          <span style={note(28, INK)}>
            The store takes <b>${WARRANTY.price}</b> up front.
          </span>
        </Ink>
        <VBracket x={190} y0={y(420)} y1={y(510)} at={failsAt - 6} color={INK_SOFT} right />
        {rows.map((r, i) => (
          <React.Fragment key={r.name}>
            {/* One line, one size: the chance stands out by color and weight. */}
            <Ink at={r.at} dur={14} style={{ left: 220, top: y(400 + i * 90), whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: 18, ...note(28, INK) }}>
              <span style={{ width: 210, display: "inline-block" }}>{r.name}</span>
              <span style={{ color: i === 0 ? INK : INK_SOFT, fontWeight: 500, opacity: ease(frame, r.pAt, 10), width: 90, display: "inline-block" }}>
                {pct(r.p)}
              </span>
              <span style={{ color: INK_SOFT }}>
                Store pays <b style={{ color: INK }}>${num(r.pays)}</b>
              </span>
            </Ink>
          </React.Fragment>
        ))}

        {/* ── The expected payout, and what the store keeps ── */}
        <Ink at={payoutAt - 4} dur={16} style={{ left: 160, top: y(596), whiteSpace: "nowrap" }}>
          <span style={note(28, INK)}>
            Expected payout = <span style={{ opacity: ease(frame, ofAt - 6, 10) }}>{WARRANTY.pFail} × ${WARRANTY.payout}</span>
            <span style={{ opacity: ease(frame, fortyFiveAt - 4, 10) }}>
              {" "}
              = <b style={{ color: INK }}>${fmt(WARRANTY.ePayout, 0)}</b>
            </span>
          </span>
        </Ink>
        <Ink at={keepAt - 4} dur={16} style={{ left: 160, top: y(652), whiteSpace: "nowrap" }}>
          {/* One line, one size: the store's gain is the line's own Inter, in
              the green it has on the right too, and bold. */}
          <span style={note(28, INK)}>
            Expected profit = ${WARRANTY.price} − ${fmt(WARRANTY.ePayout, 0)} ={" "}
            <span style={{ color: OK_INK, fontWeight: 500 }}>
              <Sweep at={keepAt + 4}>${fmt(WARRANTY.eProfit, 0)}</Sweep>
            </span>
          </span>
        </Ink>

        </div>

        {/* A hairline between the two columns, from their first line to the
            last of the sums, inking in with the column on the right. */}
        <div style={{ position: "absolute", left: 964, top: y(330), width: 1, height: y(652) - y(330) + 36, background: HAIRLINE, opacity: ease(frame, millionAt - 4, 14) }} />

        {/* ── A million in code ── */}
        <Ink at={millionAt - 4} dur={14} style={{ left: RIGHT, top: y(330), whiteSpace: "nowrap" }}>
          <span style={note(26, INK)}>
            <Count at={millionAt - 2} dur={26} to={WARRANTY.sold} format={num} /> sold in code:
          </span>
          <span style={{ ...note(26, INK), opacity: ease(frame, profitAt - 4, 10) }}>
            {" "}
            average profit <b style={{ color: INK }}>${fmt(WARRANTY.simProfit)}</b>
          </span>
        </Ink>
        {/* Each side's average on one line at one size, the amount in its
            color and bold. */}
        <Ink at={storeAt - 4} dur={14} style={{ left: RIGHT, top: y(392), whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: 16, ...note(28, INK) }}>
          <span style={{ width: 140, display: "inline-block" }}>The store</span>
          <span style={{ color: OK_INK, fontWeight: 500, width: 76, display: "inline-block" }}>+${fmt(WARRANTY.eProfit, 0)}</span>
          <span style={{ color: INK_SOFT }}>a warranty, on average</span>
        </Ink>
        <Ink at={onAverageAt - 4} dur={14} style={{ left: RIGHT, top: y(448), whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: 16, ...note(28, INK) }}>
          <span style={{ width: 140, display: "inline-block" }}>The buyer</span>
          <span style={{ color: ACCENT_INK, fontWeight: 500, width: 76, display: "inline-block" }}>
            <Sweep at={buyerAt - 2}>−${fmt(WARRANTY.eProfit, 0)}</Sweep>
          </span>
          <span style={{ color: INK_SOFT, opacity: ease(frame, buyerAt - 2, 10) }}>a losing bet</span>
        </Ink>

        {/* ── When the average isn't the whole story ── */}
        <div style={{ position: "absolute", left: RIGHT, top: y(528), whiteSpace: "nowrap", ...body(34, true), color: INK }}>
          <Held at={anAverageAt - 4}>Faced many times,</Held> <Held at={manyAt - 2}>the average decides.</Held>
        </div>
        <div style={{ position: "absolute", left: RIGHT, top: y(584), whiteSpace: "nowrap", ...body(34, true), color: INK }}>
          <Held at={oneLossAt - 4}>Faced once, and ruinous,</Held>{" "}
          <Held at={spreadAt - 4}>
            <Sweep at={moreAt - 2} out={insuranceAt - 4}>the spread</Sweep> does.
          </Held>
        </div>
        {/* The spread itself, from the buyer's side: a 15% chance of paying
            $300, or $80 for certain. */}
        <div
          style={{
            position: "absolute",
            left: RIGHT,
            top: y(652),
            display: "grid",
            gridTemplateColumns: "auto auto auto auto auto",
            columnGap: 16,
            rowGap: h(14),
            alignItems: "baseline",
            whiteSpace: "nowrap",
            ...note(26, INK),
          }}
        >
          <Held at={oneLossAt + 2}>No warranty</Held>
          <Held at={oneLossAt + 6}>
            <b>{pct(1 - WARRANTY.pFail)}</b>
          </Held>
          <Held at={oneLossAt + 6}>pay $0,</Held>
          <Held at={oneLossAt + 10}>
            <b style={{ color: INK }}>{pct(WARRANTY.pFail)}</b>
          </Held>
          <Held at={oneLossAt + 10}>
            pay{" "}
            <b style={{ color: INK }}>
              <Sweep at={surviveAt - 2}>${WARRANTY.payout}</Sweep>
            </b>
          </Held>
          <Held at={oneLossAt + 16}>Warranty</Held>
          <Held at={oneLossAt + 20}>
            <b>{pct(1)}</b>
          </Held>
          <Held at={oneLossAt + 20}>pay ${WARRANTY.price}</Held>
        </div>
        <Note at={insuranceAt - 2} x={RIGHT} y={y(752)}>
          <span style={{ ...body(28), color: INK_SOFT, whiteSpace: "nowrap" }}>Insurance is paying to <Sweep at={atAllAt} dur={20}>avoid the spread</Sweep>.</span>
        </Note>
      </div>

    </AbsoluteFill>
  );
};
