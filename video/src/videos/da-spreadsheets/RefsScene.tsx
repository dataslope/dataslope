import React from "react";
import { AbsoluteFill } from "remotion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, INK, INK_SOFT, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { ds } from "../../theme/brand";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { type Cell, LOOKUPS, PIVOT, printed, REFERENCES } from "./data";
import { Drift, FormulaBar, Mark, MARK, MARK_BAD, MARK_OK, RangeBox, Sheet, sheetGeometry, X0 } from "./parts";

const SHEET_Y = 400;
const ROW = 48;
/** Question 7's orders sheet, the one the cross-tab's formula reads. */
const ORDERS_X = 1290;
/** Question 8's formula bar: over the sheet, and wide enough for a lookup that
 *  names the sheet it reads ("products!A2:C5"). */
const BAR_W = 1130;

const money = (c: Cell) => (typeof c.value === "number" ? c.value.toFixed(2) : printed(c.value));
const LOCK = `color-mix(in srgb, ${ds("yellow", 300)} 55%, transparent)`;

/**
 * Questions 7 and 8. The page's $F$1 tax rate filled down three amounts: with
 * dollar signs every row reads F1; without them the second row reads F2, an
 * empty cell, and pays no tax. Then the cross-tab's own SUMIFS from question
 * 2, where $F and $1 lock one side each. Question 8 runs four lookups
 * through IFERROR and IFNA: IFERROR turns all three failures into "Unknown",
 * IFNA only the not-available one, and the broken formula shows #REF!.
 */
export const RefsScene: React.FC = () => {
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("refs").from;
  const qAt = n.word("refs", "Question");
  const textAt = n.word("refs", "Explain absolute");
  // The sheet arrives while the question is still being read.
  const relativeAt = n.word("refs", "relative and mixed");
  const shiftsAt = n.word("refs-fill", "A relative reference shifts");
  const staysAt = n.word("refs-fill", "stays put");
  const fillAt = n.word("refs-fill", "Fill down");
  const everyAt = n.word("refs-fill", "every row uses the tax rate");
  const offAt = n.word("refs-fill", "Leave the dollars off");
  const f2At = n.word("refs-fill", "multiplies by F two");
  const zeroAt = n.word("refs-fill", "zero tax");
  const mixedAt = n.word("refs-mixed", "A mixed reference");
  const lockAt = n.word("refs-mixed", "locks the region's column");
  const rowAt = n.word("refs-mixed", "the month's row");
  const wholeAt = n.word("refs-mixed", "fills the whole grid");
  const q8At = n.word("iferror", "Question eight");
  const q8TextAt = n.word("iferror", "What does if error do");
  const swapsAt = n.word("iferror-what", "swaps an error for a fallback");
  const honestAt = n.word("iferror-what", "unknown is honest");
  const hidesAt = n.word("iferror-trap", "hides every error");
  const spaceAt = n.word("iferror-trap", "a stray space");
  const fourthAt = n.word("iferror-trap", "a fourth column");
  const bothAt = n.word("iferror-trap", "both come back unknown");
  const causeAt = n.word("iferror-trap", "Fix the cause first");
  const ifnaAt = n.word("iferror-ifna", "If NA catches only");
  const showAt = n.word("iferror-ifna", "lets the broken formula show");
  const stillAt = n.word("iferror-space", "the stray space is a missing key too");
  const trimAt = n.word("iferror-space", "trim it first");
  const end = n.beat("tool-in").to;

  // ── Question 7: the tax sheet ──
  const R = REFERENCES;
  const g = sheetGeometry({ x: X0, top: y(SHEET_Y), widths: [116, 116, 116, 30, 84, 84], rows: 4, rowH: h(ROW) });
  const rate = `${Math.round(Number(R.rows[0][5]) * 100)}%`;
  const sheet = [
    ["amount", "with $", "no $", "", "rate", rate],
    ...R.rows.slice(1).map((r, i) => [String(r[0]), money(R.absolute[i]), money(R.relative[i]), "", "", ""]),
  ];
  // ── Question 7, mixed: the cross-tab the SUMIFS fills, F1:I4 of the orders sheet ──
  const xg = sheetGeometry({ x: X0, top: y(SHEET_Y), widths: [130, 122, 122, 122], rows: 4, rowH: h(ROW), firstCol: 5 });
  // The ten orders it sums, whose B, C and D the formula names.
  const og = sheetGeometry({ x: ORDERS_X, top: y(SHEET_Y), widths: [58, 104, 126, 118], rows: 11, rowH: h(36) });
  const orders = PIVOT.orders.map((r) => r.map(String));
  const crossTab = [["region", ...PIVOT.months], ...PIVOT.regions.map((region, i) => [region, ...PIVOT.grid[i].map((c) => printed(c.value))])];
  // G2 holds the formula first; the rest fill in on "fills the whole grid".
  const gridCellAt = (r: number, c: number) =>
    r === 1 || c === 0 ? mixedAt + 8 + r * 2 : r === 2 && c === 1 ? lockAt + 10 : wholeAt + ((r - 2) * 3 + (c - 1)) * 2;
  const ACTIVE = ds("gray", 500);

  const absAt = (i: number) => fillAt + 6 + i * 8;
  const relAt = (i: number) => offAt + 4 + i * 10;
  const out7 = q8At - 4;
  const bar = (c: Cell, at: number, out: number, tone: "ok" | "bad" | "plain" = "plain", marks?: { text: string; color: string }[]) => (
    <FormulaBar
      key={`${c.ref}-${at}`}
      x={X0}
      top={y(SHEET_Y) - h(70)}
      width={620}
      cell={c.ref}
      formula={c.formula ?? ""}
      at={at}
      typeDur={10}
      out={out}
      tone={tone}
      marks={marks}
    />
  );

  // ── Question 8: four lookups, two ways ──
  const L = LOOKUPS;
  const lg = sheetGeometry({ x: X0, top: y(SHEET_Y), widths: [316, 150, 150], rows: 5, rowH: h(ROW) });
  const noteX = lg.right + 60;
  const barTop = y(SHEET_Y) - h(70);
  const lookups = [
    ["looks up", "IFERROR", "IFNA"],
    ["P-102", printed(L.iferrorFound.value), printed(L.ifnaFound.value)],
    ["P-109", printed(L.iferrorMissing.value), printed(L.ifnaMissing.value)],
    ['"P-102 " (stray space)', printed(L.iferrorSpace.value), printed(L.ifnaSpace.value)],
    ["P-102, column 4", printed(L.iferrorBroken.value), printed(L.ifnaBroken.value)],
  ];
  // The header as the question ends, then each row as the narration reaches it.
  const rowAtIn = (r: number) => [q8TextAt, q8TextAt + 8, swapsAt + 4, spaceAt - 2, fourthAt - 2][r - 1];

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={absAt(0)} level={-34} />
      <Sfx name="el-tap" at={absAt(1)} level={-34} />
      <Sfx name="el-tap" at={absAt(2)} level={-34} />
      <Sfx name="el-scratch" at={zeroAt} level={-32} />
      <Sfx name="el-pop" at={wholeAt} level={-32} />
      <Sfx name="el-pop" at={honestAt} level={-32} />
      <Sfx name="el-scratch" at={bothAt} level={-30} />
      <Sfx name="el-pop" at={showAt} level={-32} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={7} at={qAt - 4} textAt={textAt - 4} out={out7}>
          Explain absolute, relative and mixed references.
        </QuestionCard>
        <QuestionCard n={8} at={q8At} textAt={q8TextAt - 2}>
          What does IFERROR do, and when should you avoid it?
        </QuestionCard>

        {/* ── Question 7 ── */}
        <Sheet
          g={g}
          values={sheet}
          at={relativeAt - 4}
          cellAt={(r, c) => (r === 1 || c === 0 || c >= 4 ? relativeAt - 2 + r * 2 : c === 1 ? absAt(r - 2) + 6 : relAt(r - 2) + 6)}
          bold={(r) => r === 1}
          fills={[
            { r: 1, c: 5, at: everyAt, out: offAt, color: MARK },
            { r: 3, c: 2, at: zeroAt, color: MARK_BAD },
            { r: 4, c: 2, at: zeroAt + 4, color: MARK_BAD },
          ]}
          out={mixedAt}
        />
        <Note at={shiftsAt - 2} x={g.right + 30} y={g.rowTop(2)} out={staysAt}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <b>A2</b>: shifts when copied
          </span>
        </Note>
        <Note at={staysAt - 2} x={g.right + 30} y={g.rowTop(2)} out={fillAt}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <b>$F$1</b>: stays put
          </span>
        </Note>
        {R.absolute.map((c, i) => bar(c, absAt(i), i < 2 ? absAt(i + 1) : offAt, "plain", [{ text: "$F$1", color: LOCK }]))}
        {R.absolute.map((c, i) => (
          <RangeBox key={c.ref} g={g} r0={i + 2} r1={i + 2} c0={1} c1={1} at={absAt(i)} out={i < 2 ? absAt(i + 1) : offAt} color={ACTIVE} />
        ))}
        <RangeBox g={g} r0={1} r1={1} c0={5} c1={5} at={absAt(0) + 4} out={offAt} color={ds("blue", 500)} />
        {R.relative.map((c, i) => bar(c, relAt(i), i < 2 ? relAt(i + 1) : mixedAt, i === 0 ? "plain" : "bad"))}
        {R.relative.map((c, i) => (
          <RangeBox key={c.ref} g={g} r0={i + 2} r1={i + 2} c0={2} c1={2} at={relAt(i)} out={i < 2 ? relAt(i + 1) : mixedAt} color={ACTIVE} />
        ))}
        {/* What each pasted copy reads: F2, then F3, both empty. */}
        <RangeBox g={g} r0={2} r1={2} c0={5} c1={5} at={relAt(1)} out={relAt(2)} color={ACCENT} dash />
        <RangeBox g={g} r0={3} r1={3} c0={5} c1={5} at={relAt(2)} out={mixedAt} color={ACCENT} dash />
        <Note at={f2At + 4} x={g.right + 30} y={g.rowTop(2)} out={mixedAt}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            F2 and F3 are empty: <b style={{ color: ACCENT_INK }}>no tax</b>
          </span>
        </Note>

        {/* The cross-tab's SUMIFS, filled from G2 to I4: $F and $1 each lock one
            side. The tax sheet makes way for the grid it fills. */}
        <Sheet
          g={xg}
          values={crossTab}
          at={mixedAt + 8}
          cellAt={gridCellAt}
          bold={(r, c) => r === 1 || c === 0}
          fills={[
            ...[2, 3, 4].map((r) => ({ r, c: 0, at: lockAt + (r - 2) * 3, color: LOCK })),
            ...[1, 2, 3].map((c) => ({ r: 1, c, at: rowAt + (c - 1) * 3, color: LOCK })),
          ]}
          out={out7}
        />
        <RangeBox g={xg} r0={2} r1={2} c0={1} c1={1} at={lockAt + 4} out={rowAt} color={ACTIVE} />
        <RangeBox g={xg} r0={4} r1={4} c0={3} c1={3} at={rowAt + 4} out={out7} color={ACTIVE} />
        <FormulaBar
          x={X0}
          top={g.bottom + h(40)}
          width={920}
          cell={PIVOT.grid[0][0].ref}
          formula={PIVOT.grid[0][0].formula ?? ""}
          at={mixedAt}
          marks={[
            { text: "$F2", color: LOCK },
            { text: "G$1", color: LOCK },
          ]}
          out={out7}
        />
        <FormulaBar
          x={X0}
          top={g.bottom + h(100)}
          width={920}
          cell={PIVOT.grid[2][2].ref}
          formula={PIVOT.grid[2][2].formula ?? ""}
          at={rowAt}
          marks={[
            { text: "$F4", color: LOCK },
            { text: "I$1", color: LOCK },
          ]}
          out={out7}
        />
        <Note at={lockAt} x={xg.right + 40} y={xg.rowMid(2) - 18} out={out7}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            <b>$F</b>: the column stays on the regions
          </span>
        </Note>
        <Note at={rowAt} x={xg.right + 40} y={xg.rowMid(3) - 18} out={out7}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            <b>$1</b>: the row stays on the months
          </span>
        </Note>

        {/* The orders the formula sums: B and C are the ranges it tests, D what it adds up. */}
        <Note at={mixedAt + 10} x={ORDERS_X} y={og.top - h(44)} out={out7}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <b>The orders</b>: B region, C month, D revenue
          </span>
        </Note>
        <Sheet g={og} values={orders} at={mixedAt + 10} cellAt={(r) => mixedAt + 12 + r * 2} bold={(r) => r === 1} out={out7} />
        <RangeBox g={og} r0={2} r1={11} c0={3} c1={3} at={mixedAt + 24} out={out7} color={ds("purple", 500)} />
        <RangeBox g={og} r0={2} r1={11} c0={1} c1={1} at={lockAt} out={out7} color={ds("blue", 500)} />
        <RangeBox g={og} r0={2} r1={11} c0={2} c1={2} at={rowAt} out={out7} color={ds("teal", 500)} />

        {/* ── Question 8: four lookups through IFERROR, then IFNA ── */}
        <Sheet
          g={lg}
          values={lookups}
          at={q8TextAt - 2}
          cellAt={(r, c) => (c === 2 ? (r === 1 ? ifnaAt - 2 : ifnaAt + 4 + (r - 2) * 3) : rowAtIn(r))}
          bold={(r) => r === 1}
          fills={[
            { r: 3, c: 1, at: honestAt, color: MARK_OK },
            { r: 4, c: 1, at: bothAt, color: MARK_BAD },
            { r: 5, c: 1, at: bothAt + 4, color: MARK_BAD },
            { r: 5, c: 2, at: showAt, color: MARK },
            // The stray-space key is #N/A too, so IFNA still turns it into "Unknown".
            { r: 4, c: 2, at: stillAt, color: MARK_BAD },
          ]}
        />
        <FormulaBar
          x={X0}
          top={barTop}
          width={BAR_W}
          formula={L.iferrorMissing.formula ?? ""}
          at={swapsAt}
          result={printed(L.iferrorMissing.value)}
          resultAt={honestAt - 2}
          tone="ok"
          out={spaceAt}
        />
        <FormulaBar
          x={X0}
          top={barTop}
          width={BAR_W}
          formula={L.iferrorSpace.formula ?? ""}
          at={spaceAt + 2}
          typeDur={12}
          result={printed(L.iferrorSpace.value)}
          resultAt={bothAt}
          tone="bad"
          marks={[{ text: '"P-102 "', color: MARK_BAD }]}
          out={fourthAt}
        />
        <FormulaBar
          x={X0}
          top={barTop}
          width={BAR_W}
          formula={L.iferrorBroken.formula ?? ""}
          at={fourthAt + 2}
          typeDur={12}
          result={printed(L.iferrorBroken.value)}
          resultAt={bothAt + 2}
          tone="bad"
          out={ifnaAt}
        />
        <Note at={hidesAt} x={noteX} y={lg.rowTop(5) - 18} out={ifnaAt}>
          <span style={{ ...note(24, ACCENT_INK), whiteSpace: "nowrap" }}>Every error looks the same</span>
        </Note>
        <Note at={causeAt - 2} x={noteX} y={lg.rowMid(3) - 18}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            Fix the cause first: <Mark at={trimAt}>trim the key</Mark>, fix the column
          </span>
        </Note>
        <Note at={stillAt + 4} x={noteX} y={lg.rowMid(4) - 18}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>The stray space is #N/A too: IFNA still hides it</span>
        </Note>
        <FormulaBar
          x={X0}
          top={barTop}
          width={BAR_W}
          formula={L.ifnaBroken.formula ?? ""}
          at={ifnaAt + 2}
          typeDur={12}
          result={printed(L.ifnaBroken.value)}
          resultAt={showAt}
          tone="bad"
        />
        <Note at={showAt + 6} x={noteX} y={lg.rowMid(5) - 18}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
            <b style={{ color: ACCENT_INK }}>#REF!</b>: a reference to a cell that isn’t there
          </span>
        </Note>
        <Note at={ifnaAt + 4} x={noteX} y={lg.rowMid(2) - 18}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <b>IFNA</b> catches only <b>#N/A</b>, not available
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
