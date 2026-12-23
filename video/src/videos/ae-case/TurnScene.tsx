import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, INK, INK_SOFT, note, PAPER, TABULAR } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { BY_CUSTOMER, BY_SUBSCRIPTION, dollars, INVOICED, JAN, JUN, JUNE, MAY, MRR, signed, SQL, SWITCHER, WORDS } from "./data";
import {
  BESIDE,
  Caption,
  Centered,
  Chip,
  type Col,
  DataTable,
  Drift,
  FALL,
  FIRST_READING,
  Headline,
  InvoiceBars,
  Levels,
  Listing,
  MARK_OK,
  OK_INK,
  READING_Y,
  RecurringLine,
  RIGHT,
  Strike,
  switchedHatches,
  tableGeometry,
  useFall,
  useYear,
  Waterfall,
  YearAxis,
} from "./parts";

const TABLE_X = 936;
const COLS: Col[] = [{ name: "customer_id" }, { name: "subscription_id" }, { name: "plan_id" }, { name: "day" }];
const WHAT_X = 1692;

/** The stopped subscriptions as a grid, a column at a time: the seventy whose
 *  customer started another the same day, then the seven who did not. */
const GRID = { rows: 7, cell: 30, gap: 9 } as const;

/** The day as the table prints it. */
const DAY = SWITCHER.day.slice(5) === "06-14" ? "June 14" : SWITCHER.day;

/**
 * The turn. The first waterfall is still there, with what it seemed to say
 * under it. Its rows open at the right: one real customer, two rows on one
 * day, a monthly plan stopping and an annual plan starting. Then all
 * seventy-seven that stopped, seventy of them the same story, and that part
 * of both tall bars goes to hatching while the sentence is struck. The query
 * changes by one column, and the same change is drawn again by customer:
 * same two level lines, same scale, same four pieces in the same order, other
 * sizes. Last, the invoices: June on the shared dollar axis, cash up and
 * recurring revenue down.
 */
export const TurnScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();
  const f = useFall();
  const c = useYear();

  const from = n.beat("turn").from;
  const openAt = n.word("turn", "open the rows");
  const countAt = n.word("turn", "Seventy-seven subscriptions");
  const seventyAt = n.word("turn", "Seventy of them");
  const sameAt = n.word("turn", "the same day");
  const neverAt = n.word("turn-why", "never left");
  const movedAt = n.word("turn-why", "from monthly to annual");
  const closingAt = n.word("turn-why", "closing one subscription");
  const openingAt = n.word("turn-why", "opening another");
  const fixFrom = n.beat("turn-fix").from;
  const rightAt = n.word("turn-fix", "Every row is right");
  const stopAt = n.word("turn-fix", "a subscription can stop");
  const staysAt = n.word("turn-fix", "its customer stays");
  const totalAt = n.word("turn-fix", "total the rows");
  const byAt = n.word("turn-fix", "by customer first");
  const juneFrom = n.beat("turn-june").from;
  const stillAt = n.word("turn-june", "still down four hundred");
  const sevenAt = n.word("turn-june", "seven customers stopped");
  const lossAt = n.word("turn-june", "The biggest loss");
  const discountAt = n.word("turn-june", "a discount");
  const thoseAt = n.word("turn-june", "those seventy");
  const offAt = n.word("turn-june", "a thousand fifty dollars");
  const withoutAt = n.word("turn-june", "Without it");
  const grewAt = n.word("turn-june", "June grew by");
  const cashFrom = n.beat("turn-cash").from;
  const secondAt = n.word("turn-cash", "the second-best month");
  const upAt = n.word("turn-cash", "Cash went up");
  const downAt = n.word("turn-cash", "recurring revenue went down");
  const end = n.beat("turn-cash").to;

  const rowsOut = juneFrom - 6;
  const fallOut = cashFrom - 6;

  // ── One customer, two rows ──
  const { old, new: now, customer } = SWITCHER;
  const rows = [
    [String(customer), String(old.id), old.plan, DAY],
    [String(customer), String(now.id), now.plan, DAY],
  ];
  const g = tableGeometry({ x: TABLE_X, top: y(280), cols: COLS, rows, headH: h(44), rowH: h(56), bodySize: 24, headSize: 21, pad: 18 });
  const netTop = g.rowTop(2);
  const net = now.pays - old.paid;

  // ── The seventy-seven ──
  const total = BY_SUBSCRIPTION[3].count;
  const gridTop = netTop + h(70);
  const cell = h(GRID.cell);
  const pitch = h(GRID.cell + GRID.gap);
  const columns = Math.ceil(total / GRID.rows);
  const gridOut = fixFrom - 4;

  /** Midway up the hatched part of both tall bars. */
  const bothY = (f.yOf(BY_SUBSCRIPTION[3].from) + f.yOf(MRR[MAY] + BY_CUSTOMER[0].change)) / 2;

  // ── Without the discount: where June would have ended ──
  const without = MRR[MAY] + JUNE.without;

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={openAt} level={-32} />
      <Sfx name="el-sprinkle" at={seventyAt} level={-32} />
      <Sfx name="el-scratch" at={neverAt} level={-33} />
      <Sfx name="el-tap" at={closingAt} level={-33} />
      <Sfx name="el-tap" at={openingAt} level={-33} />
      <Sfx name="el-pencil" at={byAt} level={-34} />
      <Sfx name="el-whoosh" at={stillAt - 4} level={-33} />
      <Sfx name="el-tap" at={sevenAt} level={-31} />
      <Sfx name="el-tap" at={lossAt} level={-31} />
      <Sfx name="el-chime" at={grewAt} level={-34} />
      <Sfx name="el-pop" at={secondAt} level={-32} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Headline lead="Open the rows." turn="Then compare by customer." at={openAt - 2} turnAt={byAt - 4} size={64} top={126} out={fallOut} />

        {/* ── The first reading, still standing, then taken back ── */}
        <Levels at={from - 30} acrossAt={stillAt - 6} out={fallOut} />
        <Waterfall
          id="by-subscription"
          pieces={BY_SUBSCRIPTION}
          x={FALL.left}
          title="By subscription"
          titleAt={from - 30}
          at={{ started: from - 30, up: from - 30, down: from - 30, stopped: from - 30 }}
          hatches={switchedHatches(neverAt - 8)}
          counts={{ stopped: { at: countAt, text: `${total} subscriptions` } }}
          out={fallOut}
        />
        <Ink at={from - 30} dur={10} out={fallOut} style={{ left: 96, top: y(READING_Y), whiteSpace: "nowrap", ...note(28, frame > neverAt + 6 ? INK_SOFT : INK) }}>
          <Strike at={neverAt}>{FIRST_READING}</Strike>
        </Ink>

        {/* The hatched parts are one set of people, named in the space
            between the two bars that both count them. */}
        <Centered x={FALL.left + FALL.bar + (3 * FALL.pitch - FALL.bar) / 2} y={bothY - 34} at={neverAt} out={fallOut} size={26}>
          the same
          <br />
          {JUNE.switched} customers
        </Centered>
        {[
          [FALL.left + FALL.bar + 10, FALL.left + FALL.bar + 72],
          [FALL.left + 3 * FALL.pitch - 72, FALL.left + 3 * FALL.pitch - 10],
        ].map(([x1, x2], i) => (
          <div key={x1} style={{ position: "absolute", left: x1, width: x2 - x1, top: bothY - 1, height: 2, background: INK, transform: `scaleX(${ease(frame, neverAt + 4, 12)})`, transformOrigin: i ? "0 50%" : "100% 50%", opacity: 1 - ease(frame, fallOut, 10) }} />
        ))}

        {/* ── One customer: two rows, one day ── */}
        <DataTable
          g={g}
          cols={COLS}
          at={openAt}
          out={rowsOut}
          rows={rows.map((cells, i) => ({ cells, at: openAt + 8 + i * 12 }))}
          marks={[
            ...[0, 1].map((row) => ({ row, col: 3, at: openAt + 34 + row * 4, out: movedAt - 6 })),
            ...[0, 1].map((row) => ({ row, col: 2, at: movedAt + row * 12, out: fixFrom })),
            { row: 0, col: 1, at: stopAt },
            ...[0, 1].map((row) => ({ row, col: 0, at: staysAt + row * 4, color: MARK_OK })),
          ]}
        />
        {[
          { what: WORDS.stopped, tone: "red" as const, at: openAt + 14, again: closingAt, change: -old.paid, row: 0 },
          { what: WORDS.started, tone: "blue" as const, at: openAt + 26, again: openingAt, change: now.pays, row: 1 },
        ].map((r) => (
          <Ink key={r.what} at={r.at} dur={12} out={rowsOut} style={{ left: WHAT_X, top: g.rowMid(r.row) - 18, display: "flex", alignItems: "center", gap: 14 }}>
            <Chip tone={r.tone} size={24} style={{ transform: `scale(${1 + 0.1 * Math.sin(Math.PI * ease(frame, r.again, 20))})` }}>
              {r.what}
            </Chip>
          </Ink>
        ))}
        {/* The two rows, totalled for their customer: one small step down. */}
        <Ink at={totalAt} dur={16} out={rowsOut} style={{ left: TABLE_X + 18, top: netTop + h(16), whiteSpace: "nowrap" }}>
          <span style={note(26, INK)}>
            Customer {customer}:{" "}
            <span style={{ ...TABULAR, opacity: ease(frame, byAt, 12) }}>
              {dollars(old.paid)} a month, then {dollars(now.pays)}
            </span>
          </span>
        </Ink>
        <Ink at={byAt + 10} dur={14} out={rowsOut} style={{ left: WHAT_X - 60, top: netTop + h(16) - 4 }}>
          <Chip tone="red" size={24}>
            {WORDS.down} {Math.abs(net)}
          </Chip>
        </Ink>

        {/* ── All the ones that stopped ── */}
        {Array.from({ length: total }, (_, i) => {
          const col = Math.floor(i / GRID.rows);
          const same = i < JUNE.switched;
          const p = ease(frame, countAt + col * 2, 8) * (1 - ease(frame, gridOut, 10));
          if (p <= 0) return null;
          const turned = same ? ease(frame, seventyAt + col * 2, 10) : 0;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: TABLE_X + col * pitch + (same ? 0 : 26 * ease(frame, seventyAt, 16)),
                top: gridTop + (i % GRID.rows) * pitch,
                width: cell,
                height: cell,
                borderRadius: 5,
                background: `color-mix(in srgb, ${BAR} ${turned * 100}%, ${ACCENT})`,
                opacity: p,
              }}
            />
          );
        })}
        <Ink at={countAt + 4} dur={14} out={gridOut} style={{ left: TABLE_X + columns * pitch + 48, top: gridTop + h(8), whiteSpace: "nowrap" }}>
          <span style={note(28, ACCENT_INK)}>{total} subscriptions stopped</span>
        </Ink>
        <Ink at={seventyAt} dur={16} out={gridOut} style={{ left: TABLE_X + columns * pitch + 48, top: gridTop + h(76), whiteSpace: "nowrap" }}>
          <span style={{ ...note(28, BLUE_INK), lineHeight: 1.35 }}>
            {JUNE.switched} started another
            <br />
            <span style={{ opacity: ease(frame, sameAt, 10) }}>the same day</span>
          </span>
        </Ink>

        {/* ── The one column that changes ── */}
        <Caption at={rightAt} x={TABLE_X} y={gridTop + h(20)} out={rowsOut} size={24} color={INK}>
          What to compare, month by month
        </Caption>
        <Listing lines={SQL.bySubscription} x={TABLE_X} top={gridTop + h(58)} width={RIGHT - TABLE_X} size={23} at={rightAt + 4} out={byAt - 2} marks={[{ line: "GROUP BY", text: "subscription_id", at: stopAt }]} />
        <Listing
          lines={SQL.byCustomer}
          x={TABLE_X}
          top={gridTop + h(58)}
          width={RIGHT - TABLE_X}
          size={23}
          at={byAt - 14}
          lineAt={[byAt - 2, byAt - 2, byAt - 2]}
          out={rowsOut}
          marks={[
            { line: "SELECT", text: "customer_id", at: byAt + 4, color: MARK_OK },
            { line: "GROUP BY", text: "customer_id", at: byAt + 8, color: MARK_OK },
          ]}
        />

        {/* ── The same change, by customer ── */}
        <Waterfall
          id="by-customer"
          pieces={BY_CUSTOMER}
          x={FALL.right}
          title="By customer"
          titleAt={juneFrom}
          at={{ started: stillAt + 14, up: stillAt + 22, down: lossAt - 2, stopped: sevenAt - 2 }}
          wordsAt={stillAt}
          hatches={[{ kind: "down", amount: JUNE.discount, at: discountAt }]}
          counts={{ stopped: { at: sevenAt + 4, text: `${BY_CUSTOMER[3].count} customers` } }}
          out={fallOut}
        />
        {/* What the hatched part of "went down" is, above the piece it names. */}
        <Ink at={thoseAt} dur={18} out={fallOut} style={{ left: FALL.right + 2 * FALL.pitch - 128, top: f.yOf(BY_CUSTOMER[2].from) - h(170), width: 480 }}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            {JUNE.switched} went annual:
            <br />a year for the price of ten months
            <br />
            <span style={{ color: ACCENT_INK, opacity: ease(frame, offAt - 2, 12) }}>{signed(-JUNE.discount)} a month</span>
          </span>
        </Ink>
        <Ink at={withoutAt} dur={18} out={fallOut} style={{ left: FALL.right, top: y(READING_Y), whiteSpace: "nowrap" }}>
          <span style={note(28, INK)}>
            Without the discount, <span style={{ opacity: ease(frame, grewAt - 2, 12) }}>June grew.</span>
          </span>
        </Ink>
        <div style={{ position: "absolute", left: FALL.right + 3 * FALL.pitch + FALL.bar + 10, width: (RIGHT - FALL.right - 3 * FALL.pitch - FALL.bar - 10) * ease(frame, grewAt, 16), top: f.yOf(without) - 1.5, height: 0, borderTop: `3px dashed ${OK_INK}`, opacity: ease(frame, grewAt, 6) * (1 - ease(frame, fallOut, 10)) }} />

        <Centered x={(FALL.right + 3 * FALL.pitch + FALL.bar + 10 + RIGHT) / 2} y={f.yOf(without) - 42} at={grewAt + 6} out={fallOut} size={26} color={OK_INK}>
          {signed(JUNE.without)}
        </Centered>

        {/* ── And the cash: the same month, on the same dollar axis ── */}
        <Headline lead="Cash went up." turn="Recurring revenue went down." at={upAt - 2} turnAt={downAt - 2} size={64} top={126} />
        <YearAxis at={cashFrom} name="Dollars a month" lit={[MAY, JUN]} litAt={secondAt} />
        <InvoiceBars at={cashFrom + 2} step={1} gray lit={{ [JUN]: secondAt, [MAY]: upAt }} />
        <RecurringLine at={cashFrom + 10} dur={40} dots={{ [MAY]: downAt, [JUN]: downAt + 6 }} />
        <Caption at={cashFrom + 16} x={c.xMid(JAN) + BESIDE} y={c.yOf(124_000)} size={26}>
          Invoices
        </Caption>
        <Centered x={c.xMid(2)} y={c.yOf(MRR[2]) - 58} at={cashFrom + 22} size={26} color={BLUE_INK}>
          Recurring revenue
        </Centered>
        <Centered x={c.xMid(JUN)} y={c.yOf(INVOICED[JUN]) - 42} at={secondAt} size={28}>
          {dollars(INVOICED[JUN])}
        </Centered>
        <Centered x={c.xMid(JUN)} y={c.yOf(MRR[JUN]) - 52} at={downAt + 6} size={23} color={PAPER}>
          {dollars(MRR[JUN])}
        </Centered>
        <Centered x={c.xMid(MAY)} y={c.yOf(MRR[MAY]) - 52} at={downAt} size={23} color={BLUE_INK}>
          {dollars(MRR[MAY])}
        </Centered>
      </Drift>
    </AbsoluteFill>
  );
};
