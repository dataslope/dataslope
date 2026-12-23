import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Pt } from "../../components/arrow";
import { ease } from "../../components/motion";
import { Entity, Relation, useEntityLayout } from "../../editorial/erd";
import { RapidFire, type RapidItem, Tick } from "../../editorial/interview";
import { type Layout, useLayout } from "../../editorial/layout";
import { ACCENT_INK, BLUE_INK, HIGHLIGHT, INK, INK_SOFT, label, note, PAPER } from "../../editorial/style";
import { ColumnRule, NextLine, Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { AOV_ALL, AOV_WORKING, BY_QUARTER, FISCAL_DIFFERS, HERO, HOLIDAYS, linesOf, money } from "./data";
import {
  colsOf,
  DataTable,
  Drift,
  geoOf,
  Headline,
  Kicker,
  lineOf,
  Listing,
  listingHeight,
  MARK_OK,
  Mono,
  OK,
  OK_INK,
  PanelHead,
  Spot,
  X0,
} from "./parts";

const R_X = 840;
/** The two teams' columns (420 apart): the hairline between them, from R_X,
 *  and its height, a label and a line of sum. */
const TEAM_RULE = 340;
const TEAM_H = 66;
const LIST_TOP = 340;
const ROW = 64;

type Ctx = { w: (beat: string, phrase: string) => number; y: Layout["y"]; h: Layout["h"] };

/** An elbow from one side of an entity to the facing side of another, turning at `x`. */
const elbow = (a: Pt, b: Pt, x: number): Pt[] => [a, [x, a[1]], [x, b[1]], b];
const chip = (x: number, y: number, name: string, width = 270) => ({ x, y, width, name, columns: [] });

// ── 11. A conformed dimension ──────────────────────────────────────────────

const Conformed: React.FC<{ c: Ctx }> = ({ c }) => {
  const frame = useCurrentFrame();
  const oneAt = c.w("r-conformed", "A conformed dimension is one dimension");
  const shareAt = c.w("r-conformed", "several fact tables share");
  const sameAt = c.w("r-conformed", "the same keys and the same values");
  const salesAt = c.w("r-conformed", "Sales and inventory");
  const dateAt = c.w("r-conformed", "one date dimension");
  const drillAt = c.w("r-conformed", "drill across them");
  const lineAt = c.w("r-conformed", "the days line up");
  const sales = useEntityLayout(chip(R_X, c.y(400), "fact_sales"));
  const inventory = useEntityLayout(chip(R_X, c.y(600), "fact_inventory"));
  const probe = useEntityLayout(chip(0, 0, "dim_date", 240));
  const date = useEntityLayout(chip(R_X + 470, (sales.top + inventory.bottom) / 2 - probe.height / 2, "dim_date", 240));
  const mx = (sales.right + date.left) / 2;
  const at = (dy: number): Pt => [date.left, (date.top + date.bottom) / 2 + dy];
  return (
    <>
      <Entity layout={date} at={oneAt + 2} />
      <Entity layout={sales} at={shareAt - 2} dim={sameAt} />
      <Entity layout={inventory} at={shareAt + 4} dim={sameAt} />
      <Relation name="conformed-sales" points={elbow(at(-14), sales.anchor("right"), mx)} from="exactly-one" to="zero-or-many" at={shareAt + 4} />
      <Relation name="conformed-inventory" points={elbow(at(14), inventory.anchor("right"), mx)} from="exactly-one" to="zero-or-many" at={shareAt + 10} />
      {/* Named again as sales and inventory, each lit as it is said. */}
      <Entity layout={sales} at={salesAt} />
      <Entity layout={inventory} at={salesAt + 8} />
      <Note at={dateAt} x={date.right + 26} y={date.top + 2}>
        <span style={{ ...note(23, INK_SOFT), whiteSpace: "nowrap" }}>
          shared by
          <br />
          both facts
        </span>
      </Note>
      <Note at={sameAt} x={R_X} y={c.y(780)}>
        <span style={{ ...note(25, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap" }}>Same keys, same values</span>
      </Note>
      <Note at={drillAt} x={R_X} y={c.y(830)}>
        <span style={{ ...note(25, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          Drill across:
          <span style={{ opacity: ease(frame, lineAt, 10) }}> the days line up</span>
        </span>
      </Note>
    </>
  );
};

// ── 12. Wide against narrow ────────────────────────────────────────────────

/** Customer 1 both ways: a column for each attribute, or a row for each. The
 *  last one is the attribute added later. */
const ATTRS = [
  ["city", "Boston"],
  ["segment", "retail"],
  ["plan", "pro"],
  ["signup_date", "2024-01-05"],
  ["loyalty_tier", "gold"],
] as const;
const WIDE = { cols: ["customer_id", ...ATTRS.map((a) => a[0])], rows: [["1", ...ATTRS.map((a) => a[1])]] };
const NARROW = { cols: ["customer_id", "attribute", "value"], rows: ATTRS.map((a) => ["1", ...a]) };

const Wide: React.FC<{ c: Ctx }> = ({ c }) => {
  const frame = useCurrentFrame();
  const wideAt = c.w("r-wide", "A wide table puts one entity on each row");
  const everyAt = c.w("r-wide", "every attribute a column");
  const fastAt = c.w("r-wide", "fast, and easy in a dashboard");
  const newColAt = c.w("r-wide", "each new attribute is a new column");
  const narrowAt = c.w("r-narrow", "A narrow table has one row per attribute");
  const nameAt = c.w("r-narrow", "its name and value");
  const newRowAt = c.w("r-narrow", "a new attribute is just new rows");
  const sideAt = c.w("r-narrow", "reading them side by side");
  const pivotAt = c.w("r-narrow", "takes a pivot");
  const colAt = c.w("r-wide-col", "Columnar warehouses handle wide tables well");
  const last = ATTRS.length - 1;
  const wg = geoOf(WIDE, R_X, c.y(434), c.h, { headH: 40, rowH: 40 });
  const ng = geoOf(NARROW, R_X, c.y(661), c.h, { headH: 40, rowH: 37 });
  const NOTE_X = ng.right + 40;
  return (
    <>
      <PanelHead at={wideAt} x={R_X} y={c.y(346)} width={960} sub="One row per customer, every attribute a column" subAt={everyAt - 4}>
        Wide
      </PanelHead>
      <DataTable
        g={wg}
        cols={colsOf(WIDE, Object.fromEntries(ATTRS.map((a, i) => [a[0], { at: i === last ? newColAt + 4 : everyAt + i * 3 }])))}
        rows={[{ cells: WIDE.rows[0], at: wideAt + 8 }]}
        at={wideAt + 4}
        marks={[{ row: 0, col: last + 1, at: newColAt + 8 }]}
      />
      <Note at={fastAt} x={R_X} y={wg.rowTop(1) + 10}>
        <span style={{ ...note(22, INK), whiteSpace: "nowrap" }}>Fast, and easy in a dashboard</span>
      </Note>
      <Note at={newColAt + 8} x={wg.xs[last + 1]} y={wg.rowTop(1) + 10}>
        <span style={{ ...note(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>↑ a new column</span>
      </Note>
      <Note at={colAt} x={R_X} y={wg.rowTop(1) + 40}>
        <span style={{ ...note(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>Columnar warehouses handle wide tables well</span>
      </Note>
      <PanelHead at={narrowAt - 2} x={R_X} y={c.y(610)} width={960}>
        Narrow
      </PanelHead>
      <DataTable
        g={ng}
        cols={colsOf(NARROW)}
        rows={NARROW.rows.map((cells, i) => ({ cells, at: i === last ? newRowAt + 4 : narrowAt + 4 + i * 4 }))}
        at={narrowAt}
        marks={[0, 1, 2].map((col) => ({ row: last, col, at: newRowAt + 8 }))}
      />
      <Note at={narrowAt + 10} x={NOTE_X} y={ng.rowTop(0) + 4}>
        <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>
          One row per attribute:
          <br />
          <span style={{ opacity: ease(frame, nameAt, 10) }}>its name and its value</span>
        </span>
      </Note>
      <Note at={sideAt} x={NOTE_X} y={ng.rowTop(2) + 4}>
        <span style={{ ...note(22, INK), whiteSpace: "nowrap" }}>
          Reading them side by side
          <br />
          <span style={{ opacity: ease(frame, pivotAt, 10) }}>takes a pivot</span>
        </span>
      </Note>
      <Note at={newRowAt + 8} x={NOTE_X} y={ng.rowTop(last) + 4}>
        <span style={{ ...note(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>← a new row</span>
      </Note>
    </>
  );
};

// ── 13. The bus matrix and a data mart ─────────────────────────────────────

const PROCESSES = ["Sales", "Inventory", "Returns"] as const;
const DIMENSIONS = ["Date", "Product", "Store", "Customer"] as const;
/** Which process uses which conformed dimension: the video's own example. */
const USES: Record<(typeof PROCESSES)[number], readonly (typeof DIMENSIONS)[number][]> = {
  Sales: ["Date", "Product", "Store", "Customer"],
  Inventory: ["Date", "Product", "Store"],
  Returns: ["Date", "Product", "Customer"],
};

const Bus: React.FC<{ c: Ctx }> = ({ c }) => {
  const frame = useCurrentFrame();
  const planAt = c.w("r-bus", "A bus matrix is a plan");
  const downAt = c.w("r-bus", "business processes down the side");
  const acrossAt = c.w("r-bus", "conformed dimensions across the top");
  const tickAt = c.w("r-bus", "a tick where a process uses one");
  const martAt = c.w("r-bus", "A data mart is what gets built");
  const salesAt = c.w("r-bus", "like sales");
  const sharedAt = c.w("r-bus", "The shared dimensions");
  const combinedAt = c.w("r-bus", "two marts be combined");
  const LABEL_W = 190;
  const CELL_W = 160;
  const CELL_H = c.h(64);
  const top = c.y(420);
  const left = R_X;
  const gridW = LABEL_W + DIMENSIONS.length * CELL_W;
  const rowTop = (i: number) => top + CELL_H + i * CELL_H;
  const colLeft = (j: number) => left + LABEL_W + j * CELL_W;
  const mart = ease(frame, martAt + 4, 14);
  // Every dimension both Sales and Inventory tick: what lets the two marts combine.
  const shared = DIMENSIONS.filter((d) => USES.Sales.includes(d) && USES.Inventory.includes(d));
  return (
    <>
      <Note at={planAt} x={R_X} y={c.y(352)}>
        <span style={{ ...label(26, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          Bus matrix <span style={{ ...note(24, INK_SOFT), fontWeight: 500 }}>· the plan</span>
        </span>
      </Note>
      {/* The grid's rules. */}
      <div style={{ position: "absolute", left, top: top + CELL_H - 1, width: gridW * ease(frame, downAt, 14), height: 1.5, background: INK }} />
      {DIMENSIONS.map((d, j) => (
        <div
          key={d}
          style={{
            position: "absolute",
            left: colLeft(j),
            width: CELL_W,
            top,
            height: CELL_H,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            ...label(22, INK),
            opacity: ease(frame, acrossAt + j * 3, 10),
          }}
        >
          {d}
        </div>
      ))}
      {/* The shared columns, highlighted across the two processes, under the ticks. */}
      {shared.map((d) => {
        const j = DIMENSIONS.indexOf(d);
        const p = ease(frame, sharedAt + 2 + j * 4, 12);
        return (
          <div
            key={d}
            style={{
              position: "absolute",
              left: colLeft(j) + 10,
              top: rowTop(0) + 6,
              width: CELL_W - 20,
              height: (2 * CELL_H - 12) * p,
              background: HIGHLIGHT,
              borderRadius: 6,
              opacity: 0.7 * p,
            }}
          />
        );
      })}
      {PROCESSES.map((p, i) => (
        <React.Fragment key={p}>
          <div
            style={{
              position: "absolute",
              left,
              width: LABEL_W,
              top: rowTop(i),
              height: CELL_H,
              display: "flex",
              alignItems: "center",
              ...label(23, INK),
              fontWeight: 500,
              opacity: ease(frame, downAt + i * 3, 10),
            }}
          >
            {p}
          </div>
          <div style={{ position: "absolute", left, top: rowTop(i + 1) - 1, width: gridW * ease(frame, downAt + i * 3, 12), height: 1, background: `color-mix(in srgb, ${INK} 20%, transparent)` }} />
          {DIMENSIONS.map((d, j) =>
            // A tick not yet due is not drawn: its zero-length dash still paints a round cap.
            USES[p].includes(d) && frame >= tickAt + i * 5 + j * 2 ? (
              <div key={d} style={{ position: "absolute", left: colLeft(j) + CELL_W / 2 - 13, top: rowTop(i) + CELL_H / 2 - 13 }}>
                <Tick at={tickAt + i * 5 + j * 2} size={26} color={INK} />
              </div>
            ) : null,
          )}
        </React.Fragment>
      ))}
      {/* The sales mart: one row, built. */}
      <div
        style={{
          position: "absolute",
          left: left - 12,
          top: rowTop(0) + 2,
          width: (gridW + 24) * mart,
          height: CELL_H - 4,
          boxSizing: "border-box",
          border: `3px solid ${OK}`,
          borderRadius: 8,
          opacity: mart,
        }}
      />
      <Note at={martAt} x={R_X} y={rowTop(PROCESSES.length) + c.h(28)}>
        <span style={{ ...label(26, OK_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          Data mart <span style={{ ...note(24, INK_SOFT), fontWeight: 500 }}>· what gets built</span>
        </span>
      </Note>
      <Note at={salesAt} x={R_X} y={rowTop(PROCESSES.length) + c.h(78)}>
        <span style={{ ...note(23, INK), whiteSpace: "nowrap" }}>The slice of the warehouse for one domain: sales</span>
      </Note>
      <Note at={combinedAt} x={R_X} y={rowTop(PROCESSES.length) + c.h(130)}>
        <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}><span style={{ color: BLUE_INK }}>Shared dimensions</span> let two marts be combined</span>
      </Note>
    </>
  );
};

// ── 14. A date dimension ───────────────────────────────────────────────────

const DateDim: React.FC<{ c: Ctx }> = ({ c }) => {
  const frame = useCurrentFrame();
  if (FISCAL_DIFFERS !== 0) throw new Error("the page's fiscal quarters no longer match its calendar quarters: reword the note");
  const whyAt = c.w("r-date", "Why a date dimension");
  const rulesAt = c.w("r-date", "Fiscal quarters and holidays are business rules");
  const onceAt = c.w("r-date", "Store them once, in a table");
  const filtersAt = c.w("r-date", "just filters and groups");
  const pageAt = c.w("r-date-here", "Here, revenue by fiscal quarter");
  const oneJoinAt = c.w("r-date-here", "one join and no date math");
  const holidaysAt = c.w("r-date-here", "without holidays");
  const lines = linesOf(BY_QUARTER);
  const SIZE = 24;
  const top = c.y(372);
  const g = geoOf(BY_QUARTER, R_X, top + listingHeight(lines.length, SIZE) + c.h(52), c.h, { headH: 44, rowH: 46, bodySize: 24 });
  return (
    <>
      <Note at={whyAt} x={R_X} y={c.y(330) - 4}>
        <span style={{ ...note(23, INK_SOFT), whiteSpace: "nowrap" }}>
          <Mono>dim_date</Mono>: <span style={{ opacity: ease(frame, rulesAt, 10) }}>fiscal quarters and {HOLIDAYS} holidays, stored once</span>
        </span>
      </Note>
      <Listing
        lines={lines}
        x={R_X}
        top={top}
        width={760}
        size={SIZE}
        at={onceAt}
        marks={[
          { line: lineOf(lines, "JOIN dim_date"), at: oneJoinAt, color: MARK_OK },
          { line: lineOf(lines, "is_holiday"), at: filtersAt },
          { line: lineOf(lines, "GROUP BY"), at: filtersAt + 6 },
        ]}
      />
      <DataTable
        g={g}
        cols={colsOf(BY_QUARTER)}
        at={pageAt}
        rows={BY_QUARTER.rows.map((cells, i) => ({ cells, at: pageAt + 4 + i * 3 }))}
        marks={[]}
      />
      <Note at={oneJoinAt + 4} x={g.right + 40} y={g.top + c.h(30)}>
        <span style={{ ...note(25, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          <span style={{ color: OK_INK }}>One join</span>,
          <br />
          no date math
        </span>
      </Note>
      {/* The page's fiscal quarters are its calendar's (check.mjs), so it is the
          holidays that only the table can supply. */}
      <Note at={holidaysAt} x={g.right + 40} y={g.top + c.h(124)}>
        <span style={{ ...note(23, INK), whiteSpace: "nowrap" }}>
          No date function knows
          <br />
          the {HOLIDAYS} holidays.
        </span>
        <div style={{ ...note(22, INK_SOFT), marginTop: 8, whiteSpace: "nowrap" }}>(Here, the fiscal quarters match the calendar.)</div>
      </Note>
    </>
  );
};

// ── 15. A measure and a metric ─────────────────────────────────────────────

const Metric: React.FC<{ c: Ctx }> = ({ c }) => {
  const frame = useCurrentFrame();
  const measureAt = c.w("r-metric", "A measure is a raw number");
  const revenueAt = c.w("r-metric", "like total revenue");
  const metricAt = c.w("r-metric-def", "A metric is a business definition");
  const aovAt = c.w("r-metric-def", "like average order value");
  const overAt = c.w("r-metric-def", "revenue over orders");
  const onceAt = c.w("r-metric-once", "Define each metric once");
  const withAt = c.w("r-metric-teams", "a hundred eighty-six dollars with holidays");
  const withoutAt = c.w("r-metric-teams", "a hundred sixty-three without");
  const teamsAt = c.w("r-metric-teams", "Two teams could each report one");
  const col = (t: typeof AOV_ALL, k: string) => t.rows[0][t.cols.indexOf(k)];
  const teams = [
    { who: "all orders", t: AOV_ALL, at: withAt },
    { who: "no holidays", t: AOV_WORKING, at: withoutAt },
  ];
  return (
    <>
      <PanelHead at={measureAt} x={R_X} y={c.y(346)} width={900} sub={<>A raw number from one table</>} subAt={measureAt + 6}>
        Measure
      </PanelHead>
      <Note at={revenueAt} x={R_X} y={c.y(438)}>
        <span style={{ fontFamily: "inherit", ...note(26, INK), whiteSpace: "nowrap" }}>
          <Mono>SUM(fact_orders.amount)</Mono> <span style={{ color: INK_SOFT }}>· total revenue</span>
        </span>
      </Note>
      <PanelHead at={metricAt} x={R_X} y={c.y(510)} width={900} sub={<>A business definition, built from measures</>} subAt={metricAt + 6}>
        Metric
      </PanelHead>
      <Note at={aovAt} x={R_X} y={c.y(602)}>
        <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
          Average order value
          <span style={{ opacity: ease(frame, overAt, 10) }}>
            {" "}
            = <Mono>revenue / orders</Mono>
          </span>
        </span>
      </Note>
      {teams.map((tm, i) => (
        <Note key={tm.who} at={tm.at} x={R_X + i * 420} y={c.y(680)}>
          <div style={{ ...label(22, INK_SOFT), fontWeight: 500, whiteSpace: "nowrap" }}>
            Team {i === 0 ? "A" : "B"}: {tm.who}
          </div>
          {/* One size across the sum: the answer stands out by weight and
              color. */}
          <div style={{ ...note(24, INK_SOFT), marginTop: 10, whiteSpace: "nowrap" }}>
            <Num>{money(col(tm.t, "revenue"))}</Num> / <Num>{col(tm.t, "orders")}</Num> ={" "}
            <b style={{ fontWeight: 600, color: ACCENT_INK }}>
              <Num>{money(col(tm.t, "aov"))}</Num>
            </b>
          </div>
        </Note>
      ))}
      {/* The two teams side by side, a hairline between them. */}
      <ColumnRule x={R_X + TEAM_RULE} top={c.y(680)} height={TEAM_H} at={teams[1].at} />
      <Note at={teamsAt} x={R_X} y={c.y(800)}>
        <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>One name, <span style={{ color: ACCENT_INK }}>two numbers</span></span>
      </Note>
      <Note at={onceAt} x={R_X} y={c.y(850)}>
        <span style={{ ...note(25, INK), fontWeight: 500, whiteSpace: "nowrap", background: PAPER }}><span style={{ color: OK_INK }}>Define each metric once</span>, in the semantic layer.</span>
      </Note>
    </>
  );
};

/**
 * The quick round: five questions down the left, each answer on the right
 * while it is read, then the bridge into Part 4 with the starfish back.
 */
export const RapidScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();
  const c: Ctx = { w: n.word, y, h };

  const from = n.beat("rapid-in").from;
  const fiveAt = n.word("rapid-in", "Five quick ones");
  const sharedAt = n.word("rapid-in", "one model shared by many teams");
  const nextFrom = n.beat("next").from;
  const end = nextFrom - 4;
  const apartAt = n.word("next", "Apart from question eight");
  const everyAt = n.word("next", "every answer here");

  const nextAt = n.word("next-history", "Next:");

  const items: RapidItem[] = [
    { n: 11, label: "A conformed dimension", at: n.word("r-conformed", "A conformed dimension"), body: <Conformed c={c} /> },
    { n: 12, label: "Wide or narrow tables", at: n.word("r-wide", "A wide table"), body: <Wide c={c} /> },
    { n: 13, label: "Bus matrix or data mart", at: n.word("r-bus", "A bus matrix"), body: <Bus c={c} /> },
    { n: 14, label: "A date dimension", at: n.word("r-date", "Why a date dimension"), body: <DateDim c={c} /> },
    { n: 15, label: "Measure or metric", at: n.word("r-metric", "A measure is a raw number"), body: <Metric c={c} /> },
  ];
  const listBottom = y(LIST_TOP) + items.length * h(ROW);

  return (
    <AbsoluteFill>
      <Sfx name="el-chime" at={fiveAt} level={-35} />
      {items.map((it) => (
        <Sfx key={it.n} name="el-tap" at={it.at} level={-31} />
      ))}
      <Sfx name="el-whoosh" at={apartAt} level={-35} />
      <Sfx name="el-pop" at={nextAt} level={-29} />

      <Drift from={from} to={n.beat("next-history").to + 40}>
        <Kicker at={fiveAt}>Quick round</Kicker>
        <Headline lead="Five quick ones." turn="One model, many teams." at={fiveAt} turnAt={sharedAt - 2} size={64} />
        <RapidFire items={items} x={X0} top={y(LIST_TOP)} rowH={h(ROW)} width={620} at={fiveAt + 6} end={end} />

        {/* ── The bridge ── */}
        {/* Question 8 already kept two rows for customer 42; every other answer did not. */}
        <Note at={apartAt} x={X0} y={listBottom + h(36)}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            Apart from Question 8,
            <span style={{ opacity: ease(frame, everyAt - 2, 10) }}> every answer treated a dimension as fixed.</span>
          </span>
        </Note>
        <NextLine at={nextAt} x={X0} y={listBottom + h(104)} width={900}>
          modeling history
        </NextLine>
        <Spot id={HERO.id} at={apartAt + 4} left={1180} top={y(330)} width={560} height={Math.round((560 * HERO.h) / HERO.w)} />
      </Drift>
    </AbsoluteFill>
  );
};
