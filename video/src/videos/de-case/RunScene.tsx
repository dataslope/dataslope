import React from "react";
import { AbsoluteFill } from "remotion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, body, INK, INK_SOFT, note, TABULAR } from "../../editorial/style";
import { Badge, ColumnRule, Ink } from "../../editorial/ui";
import { MONO, SANS } from "../../theme/fonts";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { DOUBLED, GHOST, REFUND, whole } from "./data";
import { colsOf, DataTable, Drift, DRIFT_ORIGIN, geoOf, Headline, MARK_BAD, NightsTable, RIGHT, TableName, X0 } from "./parts";

/** The made-up orders are described here, right of the nights. */
const SET_X = 1300;
/** The warehouse's tables sit here, the app's at the left margin. */
const WH_X = 1014;

/**
 * The script run for three nights. First what customers paid in each
 * database, a row a night, and the gap counting up at the top of the page.
 * Then where it comes from, one order at a time with the app on the left and
 * the warehouse on the right: a refund that arrives as a second row beside
 * the paid one, and a deleted order the warehouse still holds.
 */
export const RunScene: React.FC = () => {
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("run").from;
  const nightsAt = n.word("run", "three nights");
  const sizeAt = n.word("run", "at that size");
  const refundsAt = n.word("run", "with refunds");
  const editsAt = n.word("run", "edits and deletes");
  const deletesAt = n.word("run", "deletes");
  const bothAt = n.word("run-gap", "ask both databases");
  const paidAt = n.word("run-gap", "what customers paid");
  const overAt = n.word("run-gap", "over a hundred sixty thousand");

  const orderAt = n.word("run-twice", "Here's an order");
  const refundedAt = n.word("run-twice", "refunded on the second day");
  const changeAt = n.word("run-twice", "counts as a change");
  const againAt = n.word("run-twice", "appended the order again");
  const twiceAt = n.word("run-twice", "in there twice");
  const stillAt = n.word("run-twice", "the paid copy still counts");
  const halfAt = n.word("run-twice", "seven and a half thousand");
  const goneAt = n.word("run-gone", "And this one");
  const deletedAt = n.word("run-gone", "deleted in the app");
  const existAt = n.word("run-gone", "orders that exist");
  const heardAt = n.word("run-gone", "never heard");
  const end = n.beat("run-gone").to;
  const cutAt = orderAt - 10;

  const opts = { bodySize: 28, headSize: 23, headH: 48, rowH: 68 };
  const T1 = y(364);
  const T2 = y(700);
  const [paid, refunded] = REFUND.warehouse;
  const app = { cols: REFUND.cols, rows: [paid] };
  const appG = geoOf(app, X0, T1, h, { ...opts, extra: [refunded] });
  const wh = { cols: REFUND.cols, rows: [paid, refunded] };
  const whG = geoOf(wh, WH_X, T1, h, opts);
  const gone = { cols: REFUND.cols, rows: [GHOST] };
  const goneAppG = geoOf(gone, X0, T2, h, { ...opts, extra: [refunded] });
  const goneWhG = geoOf(gone, WH_X, T2, h, { ...opts, extra: [refunded] });

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={nightsAt} level={-33} />
      <Sfx name="el-tap" at={againAt + 4} level={-31} />
      <Sfx name="el-scratch" at={deletedAt + 2} level={-31} />
      <Drift from={from} to={end + 30} origin={DRIFT_ORIGIN}>
        <Headline at={from - 4} out={cutAt - 4} lead="Run it for three nights," turn="then compare." turnAt={bothAt - 4} size={68} />
        <NightsTable
          job="append"
          x={X0}
          top={y(330)}
          size={34}
          rowH={h(100)}
          at={from + 2}
          rowAt={[nightsAt, nightsAt + 12, nightsAt + 24]}
          warehouseAt={bothAt}
          diffAt={overAt - 6}
          out={cutAt}
        />
        <Ink at={paidAt} out={cutAt} style={{ left: X0, top: y(330) + Math.round(h(100) * 0.86) + 3 * h(100) + 28, ...note(26, INK_SOFT), whiteSpace: "nowrap" }}>
          What customers paid: <span style={{ fontFamily: MONO, fontSize: 25, color: INK }}>sum(amount) WHERE status = 'paid'</span>
        </Ink>
        <Ink at={n.word("run", "on made-up orders")} out={cutAt} style={{ left: SET_X, top: y(330), ...body(38), color: INK, whiteSpace: "nowrap" }}>
          Made-up orders
        </Ink>
        <Ink at={sizeAt - 4} out={cutAt} style={{ left: SET_X, top: y(330) + 62, ...note(28, INK_SOFT), whiteSpace: "nowrap" }}>
          <span style={TABULAR}>200,000</span> a day, with
        </Ink>
        <div style={{ position: "absolute", left: SET_X, top: y(330) + 118, display: "flex", gap: 16 }}>
          {(
            [
              ["refunds", refundsAt],
              ["edits", editsAt],
              ["deletes", deletesAt],
            ] as const
          ).map(([text, at]) => (
            <Ink key={text} at={at} out={cutAt} style={{ position: "relative" }}>
              <Badge tone="yellow" size={28} style={{ fontFamily: SANS }}>
                {text}
              </Badge>
            </Ink>
          ))}
        </div>

        {/* The two databases, one order at a time. */}
        <Headline at={orderAt - 2} lead="Where the extra comes from" size={62} />
        <Ink at={orderAt - 2} style={{ left: X0, top: y(262), ...body(38), color: INK, whiteSpace: "nowrap" }}>
          The app
        </Ink>
        <Ink at={orderAt + 4} style={{ left: WH_X, top: y(262), ...body(38), color: INK, whiteSpace: "nowrap" }}>
          The warehouse
        </Ink>
        <ColumnRule x={(appG.right + WH_X) / 2} top={y(275)} height={y(880) - y(275)} at={orderAt + 6} />

        <TableName g={appG} at={orderAt}>
          An order, refunded on the second day
        </TableName>
        <DataTable
          g={appG}
          cols={colsOf(app)}
          at={orderAt}
          rows={[{ cells: paid, at: orderAt + 4 }]}
          swaps={[
            { row: 0, col: 1, at: refundedAt + 4, value: refunded[1] },
            { row: 0, col: 3, at: changeAt, value: refunded[3] },
          ]}
          marks={[
            { row: 0, col: 1, at: refundedAt + 4, out: againAt + 30 },
            { row: 0, col: 3, at: changeAt, out: againAt + 30 },
          ]}
        />
        <TableName g={whG} at={orderAt + 6}>
          The same order
        </TableName>
        <DataTable
          g={whG}
          cols={colsOf(wh)}
          at={orderAt + 6}
          rows={[
            { cells: paid, at: orderAt + 10 },
            { cells: refunded, at: againAt, grow: true },
          ]}
          marks={[
            { row: 0, col: 0, at: twiceAt, color: MARK_BAD },
            { row: 1, col: 0, at: twiceAt + 5, color: MARK_BAD },
            { row: 0, col: 1, at: stillAt, color: MARK_BAD },
            { row: 0, col: 2, at: stillAt + 6, color: MARK_BAD },
          ]}
        />
        <Ink at={halfAt - 4} style={{ left: WH_X + 20, top: whG.rowTop(2) + 20, ...note(36, INK), whiteSpace: "nowrap" }}>
          <span style={TABULAR}>{whole(DOUBLED)}</span> orders are in there <span style={{ color: ACCENT_INK }}>twice</span>
        </Ink>

        <TableName g={goneAppG} at={goneAt}>
          An order, deleted
        </TableName>
        <DataTable g={goneAppG} cols={colsOf(gone)} at={goneAt} rows={[{ cells: GHOST, at: goneAt + 4, strikeAt: deletedAt + 2, collapseAt: existAt }]} />
        <Ink at={existAt + 12} style={{ left: X0 + 20, top: T2 + h(46) + 14, ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
          No row left for the script to read
        </Ink>
        <TableName g={goneWhG} at={goneAt + 6}>
          The same order
        </TableName>
        <DataTable
          g={goneWhG}
          cols={colsOf(gone)}
          at={goneAt + 6}
          rows={[{ cells: GHOST, at: goneAt + 10 }]}
          marks={[
            { row: 0, col: 1, at: heardAt - 20, color: MARK_BAD },
            { row: 0, col: 2, at: heardAt - 14, color: MARK_BAD },
          ]}
        />
        <Ink at={heardAt} style={{ left: WH_X + 20, top: goneWhG.rowTop(1) + 18, ...note(24, INK), whiteSpace: "nowrap", width: RIGHT - WH_X }}>
          Still paid, as far as the warehouse knows
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
