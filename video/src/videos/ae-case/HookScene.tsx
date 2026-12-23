import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { Entity, Relation, useEntityLayout } from "../../editorial/erd";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, headline, INK, INK_SOFT, note } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { dollars, FEB, INVOICED, INVOICED_ANNUAL, JAN, SQL } from "./data";
import { Bear, BESIDE, Centered, Drift, InvoiceBars, Listing, listingHeight, Mark, Strike, useYear, YearAxis } from "./parts";

const FACT_X = 480;
const FACT_W = 340;
const DIM_W = 260;
const LIST_X = 920;
/** The type of the tables' columns and of the query. */
const SIZE = 24;
/** The invoices table's top. */
const ERD_V = 410;

/**
 * The prompt and the fast answer. The prompt fills the page with the bear and
 * its honey pot, then stays as one line over the answer: a table of invoices
 * with three dimensions round it, and the query that sums it by month. It
 * runs, and twelve bars grow, January five times February. Then each bar
 * comes apart into its monthly plans (pale) and its annual ones (full blue):
 * January is annual plans paid for the year. The chart's own title is struck
 * and replaced by what it really shows.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const businessAt = n.word("hook", "a subscription company");
  const plansAt = n.word("hook", "with monthly and annual plans");
  const designAt = n.word("hook", "Design the tables");
  const fastAt = n.beat("fast").from;
  const invoicesAt = n.word("fast", "a table of invoices");
  const dimAt = [n.word("fast", "the customer"), n.word("fast", "the plan"), n.word("fast", "the date")];
  const sumAt = n.word("fast", "Sum them by month");
  const revenueAt = n.word("fast", "your monthly revenue");
  const runsAt = n.word("fast-run", "It runs");
  const janAt = n.word("fast-run", "a hundred thirty thousand");
  const febAt = n.word("fast-run", "twenty-seven");
  const annualAt = n.word("fast-why", "Most annual customers");
  const yearAt = n.word("fast-why", "for the whole year");
  const arrivedAt = n.word("fast-why", "when the money arrived");
  const nobodyAt = n.word("fast-why", "nobody said");
  const end = n.beat("fast-why").to;

  const answerOut = runsAt - 8;
  const c = useYear();
  const fact = useEntityLayout({
    x: FACT_X,
    y: y(ERD_V),
    width: FACT_W,
    text: SIZE,
    name: "invoices",
    columns: [{ name: "invoice_id", key: "PK" }, { name: "customer_id", key: "FK" }, { name: "plan_id", key: "FK" }, { name: "invoice_date", key: "FK" }, { name: "amount" }],
  });
  // The plan's row is level with the key it answers, so that line runs
  // straight; the other two stand above and below it.
  const planY = fact.rows[2].mid - (fact.rows[0].mid - fact.top);
  const dims = [
    useEntityLayout({ x: 96, y: planY - h(178), width: DIM_W, text: SIZE, name: "customers", columns: [{ name: "customer_id", key: "PK" }] }),
    useEntityLayout({ x: 96, y: planY, width: DIM_W, text: SIZE, name: "plans", columns: [{ name: "plan_id", key: "PK" }] }),
    useEntityLayout({ x: 96, y: planY + h(178), width: DIM_W, text: SIZE, name: "dates", columns: [{ name: "date", key: "PK" }] }),
  ];
  const keys = ["customer_id", "plan_id", "invoice_date"];
  const listTop = y(ERD_V) + (fact.height - listingHeight(SQL.fast.length, SIZE)) / 2;

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={businessAt} level={-31} />
      <Sfx name="el-pencil" at={designAt} level={-35} />
      {dimAt.map((t, i) => (
        <Sfx key={i} name="el-tap" at={t} level={-34} />
      ))}
      <Sfx name="el-whoosh" at={runsAt - 2} level={-34} />
      <Sfx name="el-tap" at={janAt} level={-30} />
      <Sfx name="el-tap" at={febAt} level={-32} />
      <Sfx name="el-pencil" at={arrivedAt - 6} level={-34} />

      <Drift from={0} to={end + 40} scale={0.015}>
        {/* ── The prompt ── */}
        <div style={{ position: "absolute", left: 92, top: y(300), ...headline(88) }}>
          {[
            ["A subscription company,", businessAt],
            ["with monthly and annual plans.", plansAt],
            ["Design the tables.", designAt],
          ].map(([text, at], i) => (
            <Ink key={i} at={Number(at) - 2} dur={20} out={fastAt - 4} style={{ left: 0, top: i * h(108) + (i === 2 ? h(26) : 0), whiteSpace: "nowrap" }}>
              {text}
            </Ink>
          ))}
        </div>
        <Bear at={businessAt - 4} out={fastAt - 4} left={1330} top={y(256)} width={455} />

        {/* ── The same words, kept over the answer ── */}
        <Ink at={fastAt} dur={18} style={{ left: 92, top: y(118), whiteSpace: "nowrap", ...headline(46) }}>
          A subscription company, with monthly and annual plans.{" "}
          <Mark at={nobodyAt}>Design the tables.</Mark>
        </Ink>

        {/* ── The fast answer ── */}
        <Entity layout={fact} at={invoicesAt} rowAt={{ amount: invoicesAt + 26 }} out={answerOut} />
        {dims.map((d, i) => (
          <React.Fragment key={d.name}>
            <Entity layout={d} at={dimAt[i]} out={answerOut} />
            <Relation
              name={d.name}
              points={(() => {
                const a = d.anchor("right", 0);
                const b = fact.anchor("left", keys[i]);
                const mx = (a[0] + b[0]) / 2;
                return Math.abs(a[1] - b[1]) < 2 ? [a, b] : [a, [mx, a[1]], [mx, b[1]], b];
              })()}
              from="exactly-one"
              to="zero-or-many"
              at={dimAt[i] + 6}
              out={answerOut}
            />
          </React.Fragment>
        ))}
        <Listing lines={SQL.fast} x={LIST_X} top={listTop} size={SIZE} at={sumAt - 4} out={answerOut} marks={[{ line: "SUM(amount)", text: "SUM(amount)", at: revenueAt }]} />

        {/* ── What it returns ── */}
        <div style={{ position: "absolute", left: 96, top: y(196), whiteSpace: "nowrap", ...note(28, INK), opacity: ease(frame, runsAt, 14) }}>
          <Strike at={arrivedAt - 6}>Monthly revenue</Strike>
          <span style={{ marginLeft: 26, opacity: ease(frame, arrivedAt, 14) }}>When the money arrived</span>
        </div>
        <YearAxis at={runsAt} lit={[JAN, FEB]} litAt={janAt - 20} />
        <InvoiceBars at={runsAt + 8} split={annualAt} />
        <Centered x={c.xMid(JAN)} y={c.yOf(INVOICED[JAN]) - 42} at={janAt} size={28} color={BLUE_INK}>
          {dollars(INVOICED[JAN])}
        </Centered>
        <Centered x={c.xMid(FEB)} y={c.yOf(INVOICED[FEB]) - 42} at={febAt} size={28} color={BLUE_INK}>
          {dollars(INVOICED[FEB])}
        </Centered>
        {/* The annual plans' part of January, named beside its bar. */}
        <div style={{ position: "absolute", left: c.xMid(JAN) + BESIDE, top: c.yOf(INVOICED[JAN]) + h(26), ...note(24, INK), whiteSpace: "nowrap", opacity: ease(frame, annualAt + 10, 12) }}>
          <span style={{ color: BLUE_INK }}>{dollars(INVOICED_ANNUAL[JAN])}</span> from annual plans
          <br />
          <span style={{ color: INK_SOFT, opacity: ease(frame, yearAt, 12) }}>for the whole year</span>
        </div>
      </Drift>
    </AbsoluteFill>
  );
};
