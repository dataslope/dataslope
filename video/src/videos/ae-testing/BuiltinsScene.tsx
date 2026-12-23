import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, pop } from "../../components/motion";
import { OK, OK_INK, QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, HAIRLINE, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { inkOf } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { BUILTINS, type Test } from "./data";
import {
  DataTable,
  Drift,
  Flow,
  linesFrom,
  Listing,
  listingCharX,
  listingHeight,
  listingLineMid,
  ListingTitle,
  listingWidth,
  MARK,
  MARK_RED,
  resultGeometry,
  SmallMono,
  TableName,
  tableGeometry,
  TestResult,
  Verdict,
  X0,
} from "./parts";

const FIG_Y = 290;
const SIZE = 24;
/** The right column: question 4's two kinds. */
const RX = 850;
/** The four tests, two by two, start this far right of the rows, and this far
 *  apart: the join's ON line needs the width. */
const PANES_IN = 52;
const PANE_GAP = 40;

/** One of the four tests: the clause that decides, and the columns of its
 *  result that say why the row came back. */
type Pane = { name: string; test: Test; lines: string[]; cols: string[]; at: number; litAt: number; out: number };

/**
 * Questions 3 and 4. The page's YAML for fct_orders' columns, each test named
 * in yellow as it is read, with what each one checks beside it. Then the
 * video's own eight rows on the left, and each test on the right as the
 * query it compiles to (the clause that decides) over the one row it
 * returns, each row lit in the table as it is named; unique lets the null
 * through, so unique and not_null are bracketed as a key. Question 4: the
 * generic tests as one query with the column as a slot, the page's singular
 * test beside its one row (order 7, -25.00), and the two kinds side by side,
 * the copied singular test becoming a generic one.
 */
export const BuiltinsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("builtins").from;
  const q3At = n.word("builtins", "Question three");
  const q3TextAt = n.word("builtins", "What are dbt's four");
  const yamlAt = n.word("builtins", "Here they are in YAML");
  const uniqueAt = n.word("builtins", "unique");
  const notNullAt = n.word("builtins", "not null");
  const acceptedAt = n.word("builtins", "accepted values");
  const relAt = n.word("builtins", "relationships");
  const dimAt = n.word("builtins", "the customer dimension");
  const compilesAt = n.word("builtins-run", "Each one compiles");
  const eightAt = n.word("builtins-run", "Here are eight rows");
  const plantedAt = n.word("builtins-run", "a problem planted");
  const exactlyAt = n.word("builtins-run", "every query returns exactly");
  const each = [
    n.word("builtins-each", "Order three"),
    n.word("builtins-each", "The row with no ID"),
    n.word("builtins-each", "A status of returned"),
    n.word("builtins-each", "customer ninety-nine"),
  ];
  const letAt = n.word("builtins-pair", "unique let the missing ID through");
  const singleAt = n.word("builtins-pair", "it skips nulls");
  const togetherAt = n.word("builtins-key", "unique and not null go together");
  const pkAt = n.word("builtins-key", "a valid primary key");
  const q4At = n.word("singular", "Question four");
  const q4TextAt = n.word("singular", "Generic versus singular");
  const genericAt = n.word("singular", "Those four are generic");
  const paramAt = n.word("singular", "the column as a parameter");
  const anyColAt = n.word("singular", "attached to any column");
  const macroAt = n.word("singular", "Your own generic tests are macros");
  const fileAt = n.word("singular-sql", "one SQL file for one rule");
  const negAt = n.word("singular-sql", "a negative amount");
  const sevenAt = n.word("singular-sql", "it returns order seven");
  const minusAt = n.word("singular-sql", "minus twenty-five dollars");
  const reuseAt = n.word("singular-pick", "generic for rules you reuse");
  const bespokeAt = n.word("singular-pick", "singular for bespoke business checks");
  const copyingAt = n.word("singular-pick", "copying into other models");
  const becomeAt = n.word("singular-pick", "wants to become a generic one");
  const end = n.beat("singular-pick").to;

  const top = y(FIG_Y);
  const q3Out = q4At - 6;

  // ── The page's YAML, and what each test checks ──
  // The columns' own lines, moved to the margin: the title says whose.
  const yaml = linesFrom(BUILTINS.yaml, "- name: order_id").map((l) => l.slice(6));
  const yamlW = listingWidth(yaml, SIZE);
  const checks = [
    { name: "unique", text: "every value is distinct", at: uniqueAt + 4 },
    { name: "not_null", text: "no nulls", at: notNullAt + 4 },
    { name: "accepted_values", text: "every value is in the list", at: acceptedAt + 4 },
    { name: "relationships", text: "every value has a match in the parent", at: relAt + 4 },
  ];

  // ── The video's own eight rows ──
  const t = BUILTINS.table;
  const tg = tableGeometry({ x: X0, top, cols: t.cols.map((name) => ({ name })), rows: t.rows, headH: h(38), rowH: h(40), headSize: 22, bodySize: SIZE, pad: 14 });

  // ── Four tests, each as the clause it compiles to, over its one row ──
  const keyAt = togetherAt - 4;
  const panes: Pane[] = [
    // unique from its null filter: dbt's own test skips nulls before it groups.
    { name: "unique", test: BUILTINS.unique, lines: linesFrom(BUILTINS.unique.sql, "WHERE", "HAVING"), cols: ["order_id", "n"], at: compilesAt, litAt: each[0], out: q3Out },
    { name: "not_null", test: BUILTINS.notNull, lines: linesFrom(BUILTINS.notNull.sql, "WHERE"), cols: ["order_id", "status"], at: compilesAt + 6, litAt: each[1], out: q3Out },
    { name: "accepted_values", test: BUILTINS.acceptedValues, lines: linesFrom(BUILTINS.acceptedValues.sql, "WHERE").flatMap(inTwo), cols: ["order_id", "status"], at: compilesAt + 12, litAt: each[2], out: keyAt },
    { name: "relationships", test: BUILTINS.relationships, lines: linesFrom(BUILTINS.relationships.sql, "LEFT JOIN"), cols: ["order_id", "customer_id"], at: compilesAt + 18, litAt: each[3], out: keyAt },
  ];
  // Each column of panes is as wide as its own longest line.
  const paneW = (i: number) => Math.max(...panes.filter((_, k) => k % 2 === i % 2).map((p) => listingWidth(p.lines, SIZE)));
  const paneX = (i: number) => tg.right + PANES_IN + (i % 2) * (paneW(0) + PANE_GAP);
  const RESULT = { headH: h(34), rowH: h(36) };
  const rowsH = (i: number) => Math.max(...panes.slice(i - (i % 2), i - (i % 2) + 2).map((p) => listingHeight(p.lines.length, SIZE)));
  // A pane's result sits under its own listing; the second row of panes
  // starts clear of the first's tallest.
  const row2 = top + rowsH(0) + h(14) + RESULT.headH + RESULT.rowH + h(72);
  const paneTop = (i: number) => (i < 2 ? top : row2);
  const paneCells = (p: Pane) => p.test.result.rows.map((r) => p.cols.map((c) => r[p.test.result.cols.indexOf(c)]));
  const paneResult = (p: Pane, i: number) =>
    tableGeometry({ x: paneX(i), top: paneTop(i) + listingHeight(p.lines.length, SIZE) + h(14), cols: p.cols.map((name) => ({ name })), rows: paneCells(p), ...RESULT, headSize: 22, bodySize: SIZE, pad: 14 });
  const keyBottom = Math.max(...[0, 1].map((i) => paneResult(panes[i], i).rowTop(1)));

  // ── What is where in the eight rows ──
  const rowOf = (pred: (r: string[]) => boolean) => t.rows.findIndex(pred);
  const firstThree = rowOf((r) => r[0] === BUILTINS.unique.result.rows[0][0]);
  const nullRow = rowOf((r) => r[0] === "null");
  const returnedRow = rowOf((r) => r[1] === BUILTINS.acceptedValues.result.rows[0][1]);
  const orphanRow = rowOf((r) => r[2] === BUILTINS.relationships.result.rows[0][2]);
  const sevenRow = rowOf((r) => r[0] === BUILTINS.singular.result.rows[0][0]);
  const statusCol = t.cols.indexOf("status");
  const customerCol = t.cols.indexOf("customer_id");
  const amountCol = t.cols.indexOf("amount");

  // ── Question 4 ──
  const tmplTop = top;
  const tmpl = linesFrom(BUILTINS.notNull.sql, "SELECT");
  const slotLine = tmpl.findIndex((l) => l.startsWith("WHERE"));
  const slotWord = "order_id";
  const slotCol = tmpl[slotLine].indexOf(slotWord);
  const SLOT_CHARS = 11;
  const tmplLines = tmpl.map((l, i) => (i === slotLine ? `${l.slice(0, slotCol)}${" ".repeat(SLOT_CHARS)}${l.slice(slotCol + slotWord.length)}` : l));
  const tmplW = listingWidth(tmplLines, SIZE);
  const slotNames = ["column_name", ...t.cols.filter((c) => c !== "amount").map((c) => c)];
  const slotAts = [paramAt, anyColAt, anyColAt + 14, anyColAt + 28];
  const sing = BUILTINS.singularFile;
  const fileName = sing[0].replace(/^--\s*/, "").split(" ")[0];
  const singLines = sing.slice(1);
  const singTop = tmplTop + listingHeight(tmplLines.length, SIZE) + h(92);
  const singW = listingWidth(singLines, SIZE);
  const sr = BUILTINS.singular.result;
  // Clear of the file name over the listing, which runs wider than its code.
  const srg = resultGeometry(RX + Math.max(singW, 610) + 40, singTop, sr.cols, sr.rows, h, SIZE);
  const colsTop = singTop + listingHeight(singLines.length, SIZE) + h(44);
  const COL_X = [RX, 1300];

  return (
    <AbsoluteFill>
      <Sfx name="el-sprinkle" at={yamlAt} level={-35} />
      {[uniqueAt, notNullAt, acceptedAt, relAt].map((at, i) => (
        <Sfx key={i} name="el-pencil" at={at + 2} level={-36} />
      ))}
      <Sfx name="el-whoosh" at={compilesAt - 2} level={-37} />
      <Sfx name="el-sprinkle" at={eightAt} level={-34} />
      {panes.map((p, i) => (
        <Sfx key={p.name} name="el-tap" at={exactlyAt + 4 + i * 6} level={-33} />
      ))}
      {each.map((at, i) => (
        <Sfx key={i} name="el-pencil" at={at + 2} level={-35} />
      ))}
      <Sfx name="el-pencil" at={letAt + 4} level={-35} />
      <Sfx name="el-pencil" at={togetherAt + 2} level={-35} />
      <Sfx name="el-chime" at={pkAt + 4} level={-33} />
      <Sfx name="el-whoosh" at={genericAt - 4} level={-37} />
      {slotAts.slice(1).map((at, i) => (
        <Sfx key={i} name="el-tap" at={at} level={-35} />
      ))}
      <Sfx name="el-sprinkle" at={fileAt} level={-35} />
      <Sfx name="el-tap" at={sevenAt + 2} level={-32} />
      <Sfx name="el-tap" at={reuseAt} level={-34} />
      <Sfx name="el-tap" at={bespokeAt} level={-34} />
      <Sfx name="el-pencil" at={becomeAt} level={-35} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={3} at={q3At - 4} textAt={q3TextAt - 4} out={q3Out} size={58}>
          What are dbt&rsquo;s four built-in generic tests?
        </QuestionCard>
        <QuestionCard n={4} at={q4At - 2} textAt={q4TextAt - 4} size={58}>
          Generic vs singular tests, what is the difference?
        </QuestionCard>

        {/* ── The page's YAML, each test named as it is read ── */}
        <ListingTitle x={X0} top={top} at={yamlAt} out={compilesAt - 4}>
          <SmallMono>models/schema.yml</SmallMono>, the columns of <SmallMono>fct_orders</SmallMono>
        </ListingTitle>
        <Listing
          lines={yaml}
          lang="yaml"
          x={X0}
          top={top}
          size={SIZE}
          at={yamlAt}
          step={2}
          out={compilesAt - 4}
          marks={[
            { line: "data_tests: [unique", text: "unique", at: uniqueAt },
            { line: "data_tests: [unique", text: "not_null", at: notNullAt },
            { line: "- accepted_values", text: "accepted_values", at: acceptedAt },
            { line: "- relationships", text: "relationships", at: relAt },
            { line: "to: ref('dim_customer')", text: "ref('dim_customer')", at: dimAt },
          ]}
        />
        <Note at={uniqueAt} x={X0 + yamlW + 60} y={top - 44} out={compilesAt - 4}>
          <span style={{ ...label(24, INK_SOFT), whiteSpace: "nowrap" }}>What each checks</span>
        </Note>
        {checks.map((c, i) => (
          <Note key={c.name} at={c.at} x={X0 + yamlW + 60} y={top + h(12) + i * h(64)} out={compilesAt - 4}>
            <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
              <SmallMono>{c.name}</SmallMono>
              <span style={{ color: INK_SOFT }}>: {c.text}</span>
            </span>
          </Note>
        ))}

        {/* ── Each test, as the query it compiles to, over its one row ── */}
        {panes.map((p, i) => {
          const rg = paneResult(p, i);
          const lit = ease(frame, p.litAt - 2, 10) * (1 - ease(frame, panes[i + 1]?.litAt ?? letAt, 10));
          return (
            <React.Fragment key={p.name}>
              <ListingTitle x={paneX(i)} top={paneTop(i)} at={p.at} out={p.out}>
                <span style={{ fontFamily: MONO, fontSize: SIZE, fontWeight: 500, background: lit > 0.01 ? `color-mix(in srgb, ${MARK} ${100 * lit}%, transparent)` : undefined, borderRadius: 4, padding: "0 4px", margin: "0 -4px" }}>{p.name}</span>
              </ListingTitle>
              <Listing
                lines={p.lines}
                x={paneX(i)}
                top={paneTop(i)}
                width={paneW(i)}
                size={SIZE}
                at={p.at}
                out={p.out}
                marks={i === 0 ? [{ line: "WHERE order_id IS NOT NULL", at: singleAt }] : undefined}
              />
              <DataTable
                g={rg}
                cols={p.cols.map((name) => ({ name, numeric: name !== "status" }))}
                rows={paneCells(p).map((cells) => ({ cells, at: exactlyAt + 6 + i * 6 }))}
                at={exactlyAt + i * 6}
                bands={[{ row: 0, at: p.litAt, out: panes[i + 1]?.litAt ?? letAt, color: MARK_RED }]}
                out={p.out}
              />
              <Verdict x={rg.right + 24} y={rg.rowMid(0) - 19} states={[{ at: exactlyAt + 4 + i * 6, tone: "bad", text: "1 row: fail" }]} out={p.out} />
            </React.Fragment>
          );
        })}
        {/* unique's result holds only order 3: the null went through. */}
        <Note at={singleAt} x={tg.x} y={tg.rowTop(t.rows.length) + h(62)} out={q3Out}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <SmallMono>unique</SmallMono> skips nulls: the missing ID passes
          </span>
        </Note>
        <Under x0={paneX(0)} x1={paneX(1) + paneW(1)} y={keyBottom + h(24)} at={togetherAt + 4} out={q3Out}>
          <span style={{ ...note(28, INK), fontWeight: 600, opacity: ease(frame, pkAt - 2, 10) }}>
            Both passing: <span style={{ color: OK_INK }}>a valid primary key</span>
          </span>
        </Under>

        {/* ── The eight rows, one problem for each test ── */}
        <TableName g={tg} at={eightAt}>
          fct_orders <span style={{ color: INK_SOFT }}>· </span>
          <span style={{ color: BLUE_INK }}>{t.rows.length} rows</span>
          <span style={{ color: INK_SOFT, opacity: ease(frame, plantedAt, 10) }}>, a problem for each test</span>
        </TableName>
        <DataTable
          g={tg}
          cols={t.cols.map((name) => ({ name, numeric: name !== "status" }))}
          rows={t.rows.map((cells, i) => ({ cells, at: eightAt + 4 + i * 2 }))}
          at={eightAt}
          bands={[
            { row: firstThree, at: each[0], out: each[1], color: MARK_RED },
            { row: firstThree + 1, at: each[0] + 3, out: each[1], color: MARK_RED },
            { row: nullRow, at: each[1], out: each[2], color: MARK_RED },
            { row: nullRow, at: letAt + 2, out: q4At, color: MARK },
            { row: returnedRow, at: each[2], out: each[3], color: MARK_RED },
            { row: orphanRow, at: each[3], out: letAt, color: MARK_RED },
            { row: sevenRow, at: sevenAt + 4, color: MARK_RED },
          ]}
          marks={[
            { row: returnedRow, col: statusCol, at: each[2] + 6, out: each[3], color: MARK_RED },
            { row: orphanRow, col: customerCol, at: each[3] + 6, out: letAt, color: MARK_RED },
            { row: sevenRow, col: amountCol, at: minusAt, color: MARK_RED },
          ]}
        />
        <Note at={eightAt + 20} x={tg.x} y={tg.rowTop(t.rows.length) + h(14)}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>
            <SmallMono>dim_customer</SmallMono> holds {BUILTINS.dim.rows.map((r) => r[0]).join(", ")}
          </span>
        </Note>

        {/* ── Question 4: generic tests are one query, the column a slot ── */}
        <ListingTitle x={RX} top={tmplTop} at={genericAt} dim={fileAt + 10}>
          Generic: written once, the column a parameter
        </ListingTitle>
        <Listing lines={tmplLines} x={RX} top={tmplTop} size={SIZE} at={genericAt + 2} dim={fileAt + 10} />
        <Slot
          x={listingCharX(RX, slotCol, SIZE)}
          mid={listingLineMid(tmplTop, slotLine, SIZE)}
          size={SIZE}
          chars={SLOT_CHARS}
          names={slotNames}
          ats={slotAts}
          at={genericAt + 8}
          dim={fileAt + 10}
        />
        <Note at={anyColAt} x={RX + tmplW + 40} y={tmplTop + h(30)} dim={fileAt + 10}>
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>Attached in YAML to any column</span>
        </Note>
        <Note at={macroAt} x={RX + tmplW + 40} y={tmplTop + h(76)} dim={fileAt + 10}>
          <span style={{ ...note(22, INK), whiteSpace: "nowrap" }}>
            Your own generic test: <b>a macro</b>
          </span>
        </Note>

        {/* ── A singular test: one SQL file, one rule ── */}
        <ListingTitle x={RX} top={singTop} at={fileAt}>
          Singular: <SmallMono>{fileName}</SmallMono>
        </ListingTitle>
        <Listing lines={singLines} x={RX} top={singTop} size={SIZE} at={fileAt} marks={[{ line: "WHERE amount < 0", at: negAt }]} />
        <TestResult
          g={srg}
          cols={sr.cols.map((name) => ({ name, numeric: true }))}
          rows={sr.rows}
          at={sevenAt - 2}
          verdict={[{ at: sevenAt, tone: "bad", text: "1 row: fail" }]}
          marks={[{ row: 0, col: 1, at: minusAt, color: MARK_RED }]}
        />

        {/* ── Which to reach for ── */}
        <TwoColumns top={colsTop} xs={COL_X} heads={[{ head: "Generic", sub: "Reusable rules", at: reuseAt }, { head: "Singular", sub: "Bespoke business checks", at: bespokeAt }]} />
        <Copies x={COL_X[1]} top={colsTop + h(97)} at={copyingAt} names={["fct_orders", "fct_refunds", "fct_invoices"]} />
        {/* Ends just clear of "Make it generic" (24px, about 180px wide). */}
        <Flow points={[[COL_X[1] - 24, colsTop + h(110)], [COL_X[0] + 206, colsTop + h(110)]]} at={becomeAt} dur={16} color={INK} />
        <Note at={becomeAt + 8} x={COL_X[0]} y={colsTop + h(96)}>
          <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>Make it generic</span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};

/**
 * The generic test's column: a dashed slot in the listing line, holding
 * dbt's parameter name, then each column it is attached to in turn.
 */
const Slot: React.FC<{ x: number; mid: number; size: number; chars: number; names: readonly string[]; ats: readonly number[]; at: number; dim?: number }> = ({
  x,
  mid,
  size,
  chars,
  names,
  ats,
  at,
  dim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, at, fps, 16);
  const d = dim === undefined ? 0 : ease(frame, dim, 14) * 0.55;
  if (frame < at) return null;
  const w = chars * 0.6 * size + 12;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 6,
        top: mid - size * 0.8,
        width: w,
        height: size * 1.6,
        boxSizing: "border-box",
        border: `2px dashed ${inkOf.yellow}`,
        borderRadius: 6,
        opacity: Math.min(1, p) * (1 - d),
      }}
    >
      {names.map((name, i) => {
        const on = ease(frame, ats[i], 8) * (i + 1 < names.length ? 1 - ease(frame, ats[i + 1] - 4, 6) : 1);
        if (on <= 0) return null;
        return (
          <span
            key={name}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: MONO,
              fontSize: size,
              color: i === 0 ? INK_SOFT : INK,
              fontStyle: i === 0 ? "italic" : "normal",
              opacity: on,
              transform: `translateY(${(1 - on) * 6}px)`,
            }}
          >
            {name}
          </span>
        );
      })}
    </div>
  );
};

/** A list too long for its pane, broken after its second value. */
const inTwo = (line: string): string[] => {
  const m = line.match(/^(\s*\()((?:'[^']*', ){2})(.*)$/);
  return m ? [m[1] + m[2].trimEnd(), " ".repeat(m[1].length) + m[3]] : [line];
};

/** A bracket under two panes side by side, with what they say together
 *  centered below it. */
const Under: React.FC<{ x0: number; x1: number; y: number; at: number; out?: number; children: React.ReactNode }> = ({ x0, x1, y, at, out, children }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 14);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const mid = (x0 + x1) / 2;
  const half = ((x1 - x0) / 2) * p;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - o }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M${mid - half},${y} v14 H${mid + half} v-14`} fill="none" stroke={OK} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: x0, width: x1 - x0, top: y + 34, textAlign: "center", whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

/** Two columns of a heading and a line under it, a hairline between. */
const TwoColumns: React.FC<{ top: number; xs: readonly number[]; heads: readonly { head: string; sub: string; at: number }[] }> = ({ top, xs, heads }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {heads.map((c, i) => (
        <React.Fragment key={c.head}>
          {i > 0 ? (
            <div style={{ position: "absolute", left: xs[i] - 40, top: top + 2, width: 1, height: 70 * ease(frame, c.at - 2, 14), background: HAIRLINE }} />
          ) : null}
          <Ink at={c.at - 2} dur={12} style={{ left: xs[i], top, whiteSpace: "nowrap" }}>
            <div style={{ ...label(26, INK), fontWeight: 600 }}>{c.head}</div>
            <div style={{ ...note(23, INK_SOFT), marginTop: 10 }}>{c.sub}</div>
          </Ink>
        </React.Fragment>
      ))}
    </>
  );
};

/** The same singular check, copied into model after model: one file each. */
const Copies: React.FC<{ x: number; top: number; at: number; names: readonly string[] }> = ({ x, top, at, names }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top, display: "flex", gap: "0.8em", fontSize: 22, whiteSpace: "nowrap" }}>
      {names.map((name, i) => {
        const p = ease(frame, at + i * 6, 10);
        return (
          <span key={name} style={{ fontFamily: MONO, fontSize: 22, color: INK, opacity: p, transform: `translateY(${(1 - p) * 8}px)` }}>
            {name}
          </span>
        );
      })}
    </div>
  );
};

