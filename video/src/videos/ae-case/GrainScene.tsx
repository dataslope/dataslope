import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Pt } from "../../components/arrow";
import { ease } from "../../components/motion";
import { Entity, Relation, useEntityLayout, type EntityColumn } from "../../editorial/erd";
import { useLayout } from "../../editorial/layout";
import { BAR, BLUE_INK, HAIRLINE, headline, INK, INK_SOFT, note, PAPER, TABULAR } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ANNUAL, DEC, dollars, JAN, MONTHS, MRR, PAUSED } from "./data";
import { BESIDE, Caption, Centered, Drift, InvoiceBars, lerp, MARK, RecurringLine, RIGHT, useYear, YearAxis } from "./parts";

/** The twelve months the annual plan is spread over, under the headline. */
const X0 = 400;
const STEP = (RIGHT - X0) / 12;
const BLOCK_W = STEP - 14;
const BLOCK_H = 37;
const FLOOR_V = 690;
const PAUSED_V = 800;

const FACT_W = 430;
const DIM_W = 400;
const DIM_X = (1920 - DIM_W) / 2;
const INVOICE: EntityColumn[] = [{ name: "invoice_id", key: "PK" }, { name: "customer_id", key: "FK" }, { name: "plan_id", key: "FK" }, { name: "month", key: "FK" }, { name: "invoice_date" }, { name: "amount" }];
const MONTHLY: EntityColumn[] = [{ name: "subscription_id", key: "PK" }, { name: "customer_id", key: "FK" }, { name: "plan_id", key: "FK" }, { name: "month", key: "PK, FK" }, { name: "mrr" }];

/**
 * The design, from what one row is. The grain is the headline. An annual
 * plan's 1,200 stands in July as twelve blocks of 100, and eleven of them
 * slide out along the year, one to a month, leaving the invoice's outline
 * behind; a paused account's row runs under it, zeros and all. Then the two facts and the three dimensions they
 * share. Then the opening chart again, its bars set back to gray, and the
 * recurring revenue drawn over them on the same dollar axis: nearly level,
 * where the bars jump.
 */
export const GrainScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("grain").from;
  const subAt = n.word("grain", "one subscription");
  const monthAt = n.word("grain", "in one month");
  const lastAt = n.word("grain", "as it stood on the last day");
  const annualAt = n.word("grain-rows", "An annual plan");
  const twelveAt = n.word("grain-rows", "twelve rows of a hundred");
  const pausedAt = n.word("grain-rows", "A paused account");
  const zeroAt = n.word("grain-rows", "at zero");
  const cashFrom = n.beat("grain-cash").from;
  const stayAt = n.word("grain-cash", "The invoices stay");
  const arrivedAt = n.word("grain-cash", "when the money arrived");
  const dimAt = [n.word("grain-cash", "customer"), n.word("grain-cash", "plan and month"), n.word("grain-cash", "month")];
  const sumFrom = n.beat("grain-sum").from;
  const addAt = n.word("grain-sum", "Add up the new table");
  const janAt = n.word("grain-sum", "thirty-two thousand");
  const decAt = n.word("grain-sum", "December");
  const end = n.beat("grain-sum").to;

  const rowsOut = cashFrom - 6;
  const erdOut = sumFrom - 6;
  const c = useYear();
  const floor = y(FLOOR_V);
  const colX = (i: number) => X0 + i * STEP + 7;

  const fact = useEntityLayout({ x: 96, y: y(384), width: FACT_W, text: 24, name: "fact_invoice", columns: INVOICE });
  const monthly = useEntityLayout({ x: RIGHT - FACT_W, y: y(384), width: FACT_W, text: 24, name: "fact_subscription_month", columns: MONTHLY });
  // The plan's row is level with the key it answers in both facts, so those
  // two lines run straight.
  const planY = fact.rows[2].mid - (fact.rows[0].mid - fact.top);
  const dims = [
    useEntityLayout({ x: DIM_X, y: planY - h(186), width: DIM_W, text: 24, name: "dim_customer", columns: [{ name: "customer_id", key: "PK" }] }),
    useEntityLayout({ x: DIM_X, y: planY, width: DIM_W, text: 24, name: "dim_plan", columns: [{ name: "plan_id", key: "PK" }] }),
    useEntityLayout({ x: DIM_X, y: planY + h(186), width: DIM_W, text: 24, name: "dim_month", columns: [{ name: "month", key: "PK" }] }),
  ];
  const keys = ["customer_id", "plan_id", "month"];
  const elbow = (a: Pt, b: Pt): Pt[] => {
    const mx = (a[0] + b[0]) / 2;
    return Math.abs(a[1] - b[1]) < 2 ? [a, b] : [a, [mx, a[1]], [mx, b[1]], b];
  };

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={subAt} level={-35} />
      <Sfx name="el-pop" at={annualAt + 4} level={-32} />
      <Sfx name="el-sprinkle" at={twelveAt} level={-32} />
      <Sfx name="el-tap" at={zeroAt} level={-32} />
      <Sfx name="el-pop" at={stayAt} level={-32} />
      {dimAt.map((t, i) => (
        <Sfx key={i} name="el-tap" at={t} level={-34} />
      ))}
      <Sfx name="el-pencil" at={addAt + 14} level={-34} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <div style={{ position: "absolute", left: 92, top: y(126), display: "flex", gap: "0.24em", ...headline(58) }}>
          {[
            ["One subscription,", subAt],
            ["in one month,", monthAt],
            ["as it stood on the last day.", lastAt],
          ].map(([text, at]) => (
            <Ink key={text} at={Number(at) - 2} dur={18} style={{ position: "relative", whiteSpace: "nowrap" }}>
              {text}
            </Ink>
          ))}
        </div>

        {/* ── One invoice, twelve rows ── */}
        {MONTHS.map((m, i) => (
          <Centered key={m} x={colX(i) + BLOCK_W / 2} y={floor + 12} at={monthAt + i * 2} out={rowsOut} size={22} color={INK_SOFT}>
            {m}
          </Centered>
        ))}
        <div style={{ position: "absolute", left: X0, width: (RIGHT - X0) * ease(frame, monthAt, 24), top: floor, height: 2, background: INK, opacity: 1 - ease(frame, rowsOut, 10) }} />
        <Ink at={annualAt} dur={14} out={rowsOut} style={{ left: 96, top: floor - h(BLOCK_H) - 6, whiteSpace: "nowrap" }}>
          <span style={note(26, INK)}>
            An annual plan, <span style={{ color: BLUE_INK }}>{dollars(ANNUAL.invoice)}</span>
          </span>
        </Ink>
        {/* Where the pile stood, left as an outline: the invoice itself, which
            a table of its own keeps. */}
        <div
          style={{
            position: "absolute",
            left: colX(0) - 5,
            top: floor - 12 * h(BLOCK_H) - 4,
            width: BLOCK_W + 10,
            height: 12 * h(BLOCK_H) + 4,
            boxSizing: "border-box",
            border: `2px dashed ${HAIRLINE}`,
            borderBottom: "none",
            borderRadius: "6px 6px 0 0",
            opacity: ease(frame, twelveAt, 14) * (1 - ease(frame, rowsOut, 10)),
          }}
        />
        {ANNUAL.rows.map((v, i) => {
          const shown = ease(frame, annualAt + 4 + i, 8);
          const gone = ease(frame, rowsOut, 10);
          if (shown <= 0 || gone >= 1) return null;
          // Block i stands i up in July's pile, then slides to month i and
          // comes down to the floor. The top of the pile leaves first.
          const go = twelveAt + (11 - i) * 2;
          const across = ease(frame, go, 22);
          const down = ease(frame, go + 6, 20);
          const bh = h(BLOCK_H);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: lerp(colX(0), colX(i), across),
                top: floor - bh - lerp(i * bh, 0, down) + 2,
                width: BLOCK_W,
                height: bh - 4,
                boxSizing: "border-box",
                background: `color-mix(in srgb, ${BAR} 26%, ${PAPER})`,
                borderRadius: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                ...note(22, INK),
                ...TABULAR,
                opacity: shown * (1 - gone),
              }}
            >
              {v}
            </div>
          );
        })}
        <Ink at={pausedAt} dur={14} out={rowsOut} style={{ left: 96, top: y(PAUSED_V), whiteSpace: "nowrap" }}>
          <span style={note(26, INK)}>A paused account</span>
        </Ink>
        {PAUSED.map((v, i) => {
          const p = ease(frame, pausedAt + 6 + i * 2, 10) * (1 - ease(frame, rowsOut, 10));
          if (p <= 0) return null;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: colX(i),
                top: y(PAUSED_V) - 2,
                width: BLOCK_W,
                height: h(BLOCK_H) - 1,
                borderRadius: 4,
                background: v === 0 ? (ease(frame, zeroAt - 4, 8) > 0.5 ? MARK : undefined) : `color-mix(in srgb, ${BAR} 26%, ${PAPER})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                ...note(22, INK),
                ...TABULAR,
                opacity: p,
              }}
            >
              {v}
            </div>
          );
        })}

        {/* ── Two facts, three dimensions between them ── */}
        <Entity layout={fact} at={stayAt} out={erdOut} />
        <Entity layout={monthly} at={stayAt + 12} out={erdOut} />
        <Caption at={arrivedAt - 2} x={fact.left} y={fact.bottom + 22} out={erdOut} size={24} color={INK}>
          When the money arrived
        </Caption>
        {dims.map((d, i) => (
          <React.Fragment key={d.name}>
            <Entity layout={d} at={dimAt[i]} out={erdOut} />
            <Relation name={`invoice ${d.name}`} points={elbow(fact.anchor("right", keys[i]), d.anchor("left", 0))} from="zero-or-many" to="exactly-one" at={dimAt[i] + 4} out={erdOut} />
            <Relation name={`month ${d.name}`} points={elbow(monthly.anchor("left", keys[i]), d.anchor("right", 0))} from="zero-or-many" to="exactly-one" at={dimAt[i] + 4} out={erdOut} />
          </React.Fragment>
        ))}

        {/* ── The new table, added up, over the invoices ── */}
        <YearAxis at={addAt - 6} name="Dollars a month" lit={[DEC, JAN]} litAt={janAt} />
        <InvoiceBars at={addAt} step={1} gray />
        <RecurringLine at={addAt + 14} dur={50} dots={{ [JAN]: janAt - 4, [DEC]: decAt - 4 }} />
        <Centered x={c.xMid(2)} y={c.yOf(MRR[2]) - 58} at={addAt + 24} size={26} color={BLUE_INK}>
          Recurring revenue
        </Centered>
        <Caption at={janAt} x={c.xMid(JAN) + BESIDE} y={c.yOf(MRR[JAN]) - 56} size={28} color={BLUE_INK}>
          {dollars(MRR[JAN])}
        </Caption>
        <Centered x={c.xMid(DEC)} y={c.yOf(MRR[DEC]) - 56} at={decAt} size={28} color={BLUE_INK}>
          {dollars(MRR[DEC])}
        </Centered>
        <Caption at={addAt + 16} x={c.xMid(JAN) + BESIDE} y={c.yOf(124_000)} size={26}>
          Invoices
        </Caption>
      </Drift>
    </AbsoluteFill>
  );
};
