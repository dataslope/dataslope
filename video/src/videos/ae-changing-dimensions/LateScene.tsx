import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, HAIRLINE, INK, INK_SOFT, label, note, svgText } from "../../editorial/style";
import { Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { SANS } from "../../theme/fonts";
import { LATE, money } from "./data";
import { colsOf, DataTable, Drift, geoOf, lineOf, Listing, listingWidth, MARK_BAD, MARK_KEY, MARK_OK, OK_INK, TableName, X0 } from "./parts";

const ROW1 = 285;
const ROW2 = 545;
const SIZE = 24;
const ROWS = { headH: 42, rowH: 46, bodySize: 24, headSize: 22, pad: 16 } as const;

/** A table's amounts with separators. */
const withMoney = (t: { cols: string[]; rows: string[][] }, col = "amount") => ({
  cols: t.cols,
  rows: t.rows.map((r) => r.map((v, j) => (t.cols[j] === col ? money(v) : v))),
});

/**
 * Question 5, on de-modeling-history's three staged orders against this
 * page's rows for customers 42 and 99, drawn as the current rows the lookup
 * reads (42's East version is in the table too, so every lookup says
 * is_current): order 203 is for customer 77, who is not in the dimension yet.
 * The inner-join lookup loads two rows (700.00 of 1,110.00, no error). The
 * fix, as that video has it: a placeholder row for 77 (key 1025, region
 * Unknown), inserted before the lookup, so all 1,110.00 load; when 77 lands,
 * an UPDATE fills that row in, the report's 410.00 moves to the South, and
 * the fact table stands as it was. Then the fallback, one shared unknown row,
 * whose facts keep the customer's own ID to be re-keyed by. Last, the count
 * to watch, drawn: a late feed's waiting rows go back to none, a broken
 * feed's keep growing.
 */
export const LateScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("late").from;
  const qAt = n.word("late", "Question five");
  const textAt = n.word("late", "How do you handle late-arriving dimension records");
  const orderAt = n.word("late", "an order for customer seventy-seven");
  const beforeAt = n.word("late", "before customer seventy-seven does");
  const lookAt = n.word("late-drop", "Look up its key with an inner join");
  const vanishAt = n.word("late-drop", "the order vanishes");
  const sevenAt = n.word("late-drop", "seven hundred dollars loaded");
  const errAt = n.word("late-drop", "and no error");
  const neverAt = n.word("late-fix", "Never drop the fact");
  const happenedAt = n.word("late-fix", "the sale happened");
  const placeAt = n.word("late-place", "a placeholder row in the dimension");
  const keyAt = n.word("late-place", "its own surrogate key");
  const unknownAt = n.word("late-place", "its region unknown");
  const againstAt = n.word("late-place", "load the order against that key");
  const arrivesAt = n.word("late-arrive", "When the real customer arrives");
  const updateAt = n.word("late-arrive", "update the placeholder in place");
  const movesAt = n.word("late-arrive", "moves from unknown");
  const southAt = n.word("late-arrive", "to the South");
  const touchedAt = n.word("late-arrive", "the fact table is never touched");
  const sharedAt = n.word("late-shared", "One shared unknown row");
  const rekeyAt = n.word("late-shared", "re-keyed later");
  const ownAt = n.word("late-shared", "the customer's own ID");
  const countAt = n.word("late-watch", "count the rows still waiting");
  const growingAt = n.word("late-watch", "A count that keeps growing");
  const brokenAt = n.word("late-watch", "a feed is broken, not late");
  const end = n.beat("late-watch").to;

  // ── Row 1: what arrived, and the dimension it needs ──
  const S = withMoney(LATE.staged);
  const top1 = y(ROW1);
  const gs = geoOf(S, X0, top1, h, ROWS);
  const D = LATE.dimAfter;
  const gd = geoOf(D, gs.right + 80, top1, h, { ...ROWS, extra: LATE.dimMid.rows });
  const dRegion = D.cols.indexOf("region");
  const sideX = gd.right + 80;

  // ── Row 2: the lookup, what it loaded, the report ──
  const top2 = y(ROW2);
  const Lq = LATE.load;
  const Lp = LATE.placeholder;
  const La = LATE.arrive;
  const listW = Math.max(listingWidth(Lq.lines, SIZE), listingWidth(Lp.lines, SIZE), listingWidth(La.lines, SIZE));
  const Ld = withMoney(LATE.load);
  const tableX = X0 + listW + 60;
  const gl = geoOf(Ld, tableX, top2, h, ROWS);
  const F = withMoney(LATE.facts);
  const gf = geoOf(F, tableX, top2, h, ROWS);
  const fKey = F.cols.indexOf("customer_sk");
  const fCustomer = F.cols.indexOf("customer_id");
  const RB = withMoney(LATE.reportBefore, "revenue");
  const RA = withMoney(LATE.reportAfter, "revenue");
  const gr = geoOf(RB, gf.right + 60, top2, h, { ...ROWS, extra: RA.rows });
  const rRegion = RB.cols.indexOf("region");
  const missing = S.rows.find((r) => !Ld.rows.some((l) => l[0] === r[0])) ?? S.rows[S.rows.length - 1];
  const loaded = LATE.loadSum.rows[0];
  const dropOut = neverAt - 2;
  const newRow = D.rows.length - 1;
  const factRow = F.rows.findIndex((r) => r[fKey] === D.rows[newRow][0]);
  const reportRow = RB.rows.findIndex((r) => r[rRegion] === "Unknown");

  // ── The count to watch, drawn in the listing's place ──
  const CH = { x0: X0 + 20, x1: X0 + 320, top: top2 + h(20), bottom: top2 + h(230) };
  const draw = ease(frame, countAt + 4, 40);
  const ramp = ease(frame, growingAt, 36);
  const steps = 6;
  const lateLine = Array.from({ length: steps * 4 + 1 }, (_, i) => {
    const t = i / (steps * 4);
    const phase = (t * steps) % 1;
    const v = phase < 0.6 ? phase / 0.6 : (1 - phase) / 0.4;
    return [CH.x0 + t * (CH.x1 - CH.x0), CH.bottom - v * 0.3 * (CH.bottom - CH.top)] as const;
  });
  const shown = (pts: readonly (readonly [number, number])[], p: number) => pts.filter((_, i) => i <= Math.round(p * (pts.length - 1)));
  const path = (pts: readonly (readonly [number, number])[]) => pts.map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join(" ");
  const brokenLine = Array.from({ length: 25 }, (_, i) => [CH.x0 + (i / 24) * (CH.x1 - CH.x0), CH.bottom - (i / 24) * 0.92 * (CH.bottom - CH.top)] as const);

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={orderAt + 4} level={-34} />
      <Sfx name="el-pencil" at={lookAt + 2} level={-36} />
      <Sfx name="el-scratch" at={vanishAt + 4} level={-34} />
      <Sfx name="el-chime" at={neverAt + 2} level={-37} />
      <Sfx name="el-pencil" at={placeAt} level={-36} />
      <Sfx name="el-tap" at={keyAt + 2} level={-34} />
      <Sfx name="el-pop" at={againstAt + 4} level={-34} />
      <Sfx name="el-pencil" at={updateAt} level={-36} />
      <Sfx name="el-tap" at={southAt + 2} level={-34} />
      <Sfx name="el-tap" at={sharedAt + 2} level={-35} />
      <Sfx name="el-pencil" at={countAt + 4} level={-36} />

      <Drift from={from} to={end + 30}>
        <QuestionCard n={5} at={qAt - 4} textAt={textAt - 4} size={60}>
          How do you handle late-arriving dimension records?
        </QuestionCard>

        {/* ── Row 1 ── */}
        <TableName g={gs} at={orderAt - 6}>
          staged_orders
        </TableName>
        <DataTable
          g={gs}
          cols={colsOf(S)}
          at={orderAt - 6}
          rows={S.rows.map((cells, i) => ({ cells, at: orderAt - 2 + i * 3 }))}
          marks={[
            { row: 2, col: S.cols.indexOf("customer_id"), at: orderAt + 10, out: vanishAt },
            { row: 2, col: S.cols.indexOf("customer_id"), at: vanishAt + 2, out: neverAt, color: MARK_BAD },
          ]}
        />
        {/* Its current rows: 42 also has its East version (1001), as
            Question 2 drew it, which is why every lookup below says
            is_current (review 2026-11-26). */}
        <TableName g={gd} at={beforeAt - 6}>
          dim_customer, current rows
        </TableName>
        <DataTable
          g={gd}
          cols={colsOf(D)}
          at={beforeAt - 6}
          rows={[
            ...LATE.dim.rows.map((cells, i) => ({ cells, at: beforeAt - 2 + i * 3 })),
            { cells: LATE.dimMid.rows[newRow], at: placeAt + 6, grow: true },
          ]}
          swaps={[{ row: newRow, col: dRegion, at: updateAt + 10, value: D.rows[newRow][dRegion] }]}
          marks={[
            { row: newRow, col: 0, at: keyAt + 4, out: sharedAt, color: MARK_KEY },
            { row: newRow, col: dRegion, at: unknownAt + 2, out: updateAt + 8 },
            { row: newRow, col: dRegion, at: updateAt + 12, out: sharedAt, color: MARK_OK },
          ]}
        />
        <Note at={beforeAt + 8} x={sideX} y={top1 + h(4)} out={dropOut}>
          <span style={{ ...note(25, INK), whiteSpace: "nowrap" }}>
            No customer <Num>77</Num> yet
          </span>
        </Note>
        <Note at={neverAt} x={sideX} y={top1 + h(4)}>
          <span style={{ ...note(25, INK), whiteSpace: "nowrap" }}>
            <span style={{ color: OK_INK }}>Never drop the fact</span>
            <span style={{ opacity: ease(frame, happenedAt, 10) }}>: the sale happened</span>
          </span>
        </Note>
        <Note at={sharedAt} x={sideX} y={top1 + h(74)}>
          <div style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
            Simpler: one shared unknown row, <Num>−1</Num>
          </div>
          <div style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap", marginTop: 6, opacity: ease(frame, rekeyAt - 4, 10) }}>Every order on it is re-keyed later</div>
        </Note>

        {/* ── Row 2: the inner join drops 203 ── */}
        <Listing
          lines={Lq.lines}
          x={X0}
          top={top2}
          width={listW}
          size={SIZE}
          at={lookAt - 2}
          out={dropOut}
          title="The load’s key lookup"
          marks={[{ line: lineOf(Lq.lines, "JOIN dim_customer"), at: lookAt + 10 }]}
        />
        <TableName g={gl} at={lookAt + 6} out={dropOut}>
          Loaded
        </TableName>
        <DataTable
          g={gl}
          cols={colsOf(Ld)}
          at={lookAt + 6}
          out={dropOut}
          rows={[
            ...Ld.rows.map((cells, i) => ({ cells, at: lookAt + 10 + i * 3 })),
            { cells: [missing[0], "", missing[2]], at: vanishAt + 2, ghost: true },
          ]}
        />
        <Note at={sevenAt} x={gl.x} y={gl.rowTop(3) + h(18)} out={dropOut}>
          <span style={{ ...note(25, INK), whiteSpace: "nowrap" }}>
            <span style={{ color: ACCENT_INK }}>
              <Num>{money(loaded[0])}</Num> of <Num>{money(loaded[1])}</Num>
            </span>
            <span style={{ opacity: ease(frame, errAt, 10) }}>, and no error</span>
          </span>
        </Note>

        {/* ── Row 2: the placeholder, then the row filled in ── */}
        <Listing
          lines={Lp.lines}
          x={X0}
          top={top2}
          width={listW}
          size={SIZE}
          at={placeAt - 4}
          out={arrivesAt - 4}
          title="Before the key lookup"
          marks={[
            { line: lineOf(Lp.lines, "nextval"), at: keyAt + 2 },
            { line: lineOf(Lp.lines, "'Unknown'"), at: unknownAt },
          ]}
        />
        <TableName g={gf} at={againstAt - 4}>
          fact_orders
        </TableName>
        <DataTable
          g={gf}
          cols={colsOf(F)}
          at={againstAt - 4}
          rows={F.rows.map((cells, i) => ({ cells, at: againstAt + i * 3 }))}
          marks={[
            { row: factRow, col: fKey, at: againstAt + 14, out: sharedAt, color: MARK_KEY },
            { row: factRow, col: fCustomer, at: ownAt + 2, out: countAt },
          ]}
        />
        <Note at={againstAt + 20} x={gf.x} y={gf.rowTop(3) + h(18)} out={touchedAt - 4}>
          <span style={{ ...note(25, INK), whiteSpace: "nowrap" }}>
            All <Num>{money(LATE.factsSum)}</Num> loaded
          </span>
        </Note>
        <Note at={touchedAt} x={gf.x} y={gf.rowTop(3) + h(18)}>
          <span style={{ ...note(25, INK), whiteSpace: "nowrap" }}>Not a row changed</span>
        </Note>
        <TableName g={gr} at={againstAt + 16}>
          Revenue by region
        </TableName>
        <DataTable
          g={gr}
          cols={colsOf(RB)}
          at={againstAt + 16}
          rows={RB.rows.map((cells, i) => ({ cells, at: againstAt + 20 + i * 3 }))}
          swaps={[{ row: reportRow, col: rRegion, at: southAt, value: RA.rows[reportRow][rRegion] }]}
          marks={[
            { row: reportRow, col: rRegion, at: movesAt, out: southAt - 2 },
            { row: reportRow, col: rRegion, at: southAt + 4, color: MARK_OK },
          ]}
        />
        <Listing
          lines={La.lines}
          x={X0}
          top={top2}
          width={listW}
          size={SIZE}
          at={arrivesAt}
          out={countAt - 2}
          title="When customer 77 arrives"
          marks={[{ line: lineOf(La.lines, "region = 'South'"), at: updateAt + 8 }]}
        />

        {/* ── The count to watch (drawn, no values) ── */}
        <Note at={countAt} x={X0} y={top2 - h(38)}>
          <span style={{ ...label(22, INK), whiteSpace: "nowrap" }}>Rows still waiting, day by day</span>
        </Note>
        {draw > 0 ? (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <line x1={CH.x0} x2={CH.x1} y1={CH.bottom} y2={CH.bottom} stroke={HAIRLINE} strokeWidth={1.4} opacity={draw} />
            <line x1={CH.x0} x2={CH.x0} y1={CH.top} y2={CH.bottom} stroke={HAIRLINE} strokeWidth={1.4} opacity={draw} />
            <path d={path(shown(lateLine, draw))} fill="none" stroke={ds("gray", 400)} strokeWidth={3} strokeLinejoin="round" />
            {ramp > 0 ? <path d={path(shown(brokenLine, ramp))} fill="none" stroke={ACCENT} strokeWidth={3.4} strokeLinejoin="round" /> : null}
            <text x={CH.x1 + 14} y={CH.bottom - 0.12 * (CH.bottom - CH.top)} style={svgText({ fontFamily: SANS, fontSize: 22, fontWeight: 500, color: INK_SOFT })} opacity={ease(frame, countAt + 40, 10)}>
              Late: back to none
            </text>
            <text x={CH.x1 + 14} y={CH.top + 0.1 * (CH.bottom - CH.top)} style={svgText({ fontFamily: SANS, fontSize: 22, fontWeight: 500, color: ACCENT_INK })} opacity={ease(frame, brokenAt, 10)}>
              Broken feed
            </text>
            <text x={CH.x0} y={CH.bottom + 32} style={svgText({ fontFamily: SANS, fontSize: 22, fontWeight: 500, color: INK_SOFT })} opacity={draw}>
              days
            </text>
          </svg>
        ) : null}
      </Drift>
    </AbsoluteFill>
  );
};
