import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { OK_INK, QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { MONO } from "../../theme/fonts";
import { MERGE, PAGE_MERGE } from "./data";
import { CODE, type Col, Count, DataTable, Drift, listingHeight, Mark, MARK, MARK_BAD, MARK_OK, SmallMono, SqlListing, tableGeometry, TableName, type TableRow, X0 } from "./parts";

const SIZE = CODE;
/** The page's MERGE, its two long clauses broken where they breathe, so it
 *  stands beside the tables it works on. */
const MERGE_SQL = PAGE_MERGE.flatMap((l) =>
  l.startsWith("WHEN MATCHED") ? l.split(/ (?=name = )/).map((s, i) => (i ? `  ${s}` : s)) : l.startsWith("WHEN NOT MATCHED") ? l.split(/ (?=INSERT )/).map((s, i) => (i ? `  ${s}` : s)) : [l],
);
if (MERGE_SQL.join(" ").replace(/\s+/g, " ") !== PAGE_MERGE.join(" ").replace(/\s+/g, " ")) throw new Error("the MERGE on screen is not the page's");
const LIST_W = 740;
/** The batch above the table it merges into, and the blind copy beside. */
const TABLE_X = 900;
const BLIND_X = 1484;
/** Layout values (through `y()`). */
const ROW_C = { listing: 248 };

/** The two clauses, by what each of their lines says. */
const UPDATE = ["WHEN MATCHED", "name = s.name"];
const INSERT = ["WHEN NOT MATCHED", "INSERT (", "VALUES ("];

/** A timestamp as a date: every one here is midnight. */
const day = (rows: string[][], col: number) => rows.map((r) => r.map((v, j) => (j === col ? v.slice(0, 10) : v)));

/**
 * Question 6. The page's MERGE: matched on the key (ON), a match updates, no
 * match inserts. On the video's own rows, staged_customers (Ben renamed
 * Benedict, Dee new) merged into dim_customer (Ada, Ben, Cy): Ben updated,
 * Dee inserted, four rows; merged again, both matched, nothing inserted,
 * the same four. The same batch inserted blindly, twice: seven rows. Then
 * where dbt runs it (a merge-style strategy keyed on unique_key, which one
 * depending on the adapter), and what it never sees: a row deleted at the
 * source never reaches the batch, so the target keeps it, unless the source
 * sends its deletes as flagged rows; otherwise a full refresh.
 */
export const MergeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("merge").from;
  const qAt = n.word("merge", "Question six");
  const textAt = n.word("merge", "How does a merge");
  const matchesAt = n.word("merge", "It matches each staged row");
  const stagedAt = n.word("merge", "each staged row");
  const targetAt = n.word("merge", "to the target");
  const keyAt = n.word("merge", "on a key");
  const updatesAt = n.word("merge", "A match updates");
  const insertsAt = n.word("merge", "no match inserts");

  const hereAt = n.word("merge-run", "Here Ben has a new name");
  const deeAt = n.word("merge-run", "Dee is new");
  const firstAt = n.word("merge-run", "The first merge updates Ben");
  const insertsDeeAt = n.word("merge-run", "inserts Dee");
  const fourAt = n.word("merge-run", "four customers");

  const againAt = n.word("merge-rerun", "Run the same batch again");
  const bothAt = n.word("merge-rerun", "it matches both");
  const nothingAt = n.word("merge-rerun", "inserts nothing");
  const stillAt = n.word("merge-rerun", "still four");
  const blindAt = n.word("merge-rerun", "A blind insert of that batch");
  const twiceAt = n.word("merge-rerun", "twice");
  const sevenAt = n.word("merge-rerun", "seven rows");

  const dbtAt = n.word("merge-dbt", "a merge-style incremental strategy");
  const uniqueAt = n.word("merge-dbt", "keyed on the unique key");
  const adapterAt = n.word("merge-dbt", "depends on the adapter");

  const deleteAt = n.word("merge-delete", "What this merge never sees is a delete");
  const removedAt = n.word("merge-delete-batch", "A row removed from the source");
  const batchAt = n.word("merge-delete-batch", "never reaches the batch");
  const keepsAt = n.word("merge-delete-batch", "the target keeps it");
  const flagAt = n.word("merge-delete-flag", "send each delete as a row");
  const flaggedAt = n.word("merge-delete-flag", "flagged");
  const otherwiseAt = n.word("merge-delete-flag", "Otherwise, it takes a full refresh");
  const end = n.beat("merge-delete-flag").to;

  const row = (k: keyof typeof ROW_C) => y(ROW_C[k]);
  const top = row("listing");
  const listBottom = top + listingHeight(MERGE_SQL.length, SIZE);
  const table = { headH: 42, rowH: 46, headSize: 22, bodySize: SIZE, pad: 14 };

  // ── The tables ────────────────────────────────────────────────────────────
  const cols: Col[] = [{ name: "customer_id", numeric: true }, { name: "name" }, { name: "updated_at" }];
  const staged = day(MERGE.staged.rows, 2);
  const before = day(MERGE.before.rows, 2);
  const after = day(MERGE.after.rows, 2);
  // Cy's row, deleted at the source: named under the batch, which never
  // carries it.
  const cy = before.find((r) => r[1] === "Cy") ?? before[before.length - 1];
  const stagedRows: TableRow[] = staged.map((cells, i) => ({ cells, at: stagedAt + 6 + i * 4 }));
  const stagedG = tableGeometry({ x: TABLE_X, top: top + 40, cols, rows: stagedRows.map((r) => r.cells), ...table });
  const benRow = before.findIndex((r) => r[0] === "2");
  const cyRow = before.indexOf(cy);
  const dimRows: TableRow[] = [
    ...before.map((cells, i) => ({ cells, at: targetAt + 6 + i * 3 })),
    { cells: after[after.length - 1], at: insertsDeeAt + 4, grow: true },
  ];
  const dimG = tableGeometry({ x: TABLE_X, top: stagedG.rowTop(staged.length) + 98, cols, rows: dimRows.map((r) => r.cells), extra: after, ...table });
  const blindCols: Col[] = MERGE.blind.cols.map((c) => ({ name: c, numeric: c === "customer_id" }));
  const blindRows: TableRow[] = MERGE.blind.rows.map((cells, i) => ({ cells, at: blindAt + 6 + i * 3 }));
  const blindG = tableGeometry({ x: BLIND_X, top: top + 40, cols: blindCols, rows: MERGE.blind.rows, ...table });
  // Rows a blind insert holds more than once.
  const repeated = MERGE.blind.rows.map((r, i) => ({ i, id: r[0] })).filter(({ id }) => MERGE.blind.rows.filter((r) => r[0] === id).length > 1);

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={matchesAt} level={-37} />
      <Sfx name="el-tap" at={stagedAt + 6} level={-35} />
      <Sfx name="el-tap" at={targetAt + 6} level={-35} />
      <Sfx name="el-tap" at={firstAt + 8} level={-33} />
      <Sfx name="el-tap" at={insertsDeeAt + 4} level={-33} />
      <Sfx name="el-pencil" at={bothAt} level={-37} />
      <Sfx name="el-sprinkle" at={blindAt + 6} level={-35} />
      <Sfx name="el-pencil" at={dbtAt} level={-37} />
      <Sfx name="el-scratch" at={batchAt} level={-35} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={6} at={qAt - 4} textAt={textAt - 4} size={56}>
          How does a <SmallMono>MERGE</SmallMono> support idempotent upserts?
        </QuestionCard>

        {/* The page's MERGE. */}
        <SqlListing
          lines={MERGE_SQL}
          x={X0}
          top={row("listing")}
          width={LIST_W}
          size={SIZE}
          at={matchesAt - 4}
          step={2}
          marks={[
            { line: "ON t.customer_id", at: keyAt, out: hereAt },
            ...UPDATE.map((line, i) => ({ line, at: updatesAt + i * 4, out: hereAt })),
            ...INSERT.map((line, i) => ({ line, at: insertsAt + i * 4, out: hereAt })),
            ...UPDATE.map((line, i) => ({ line, at: firstAt + i * 4, out: againAt, color: MARK_OK })),
            ...INSERT.map((line, i) => ({ line, at: insertsDeeAt + i * 4, out: againAt, color: MARK_OK })),
            ...UPDATE.map((line, i) => ({ line, at: bothAt + i * 4, out: blindAt })),
          ]}
        />

        {/* Where dbt runs it. */}
        <Note at={dbtAt} x={X0} y={listBottom + 30}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            A merge-style incremental strategy runs it
            <span style={{ opacity: ease(frame, uniqueAt, 10) }}>
              , keyed on <SmallMono>unique_key</SmallMono>
            </span>
          </span>
        </Note>
        <Note at={adapterAt} x={X0} y={listBottom + 72}>
          <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>Which strategy you get: the adapter, and your config</span>
        </Note>
        <Note at={deleteAt} x={X0} y={listBottom + 138}>
          <span style={{ ...note(26, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            This merge <span style={{ color: ACCENT_INK }}>never sees a delete</span>
          </span>
        </Note>
        <Note at={flagAt} x={X0} y={listBottom + 182}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            Unless deletes arrive as <Mark at={flaggedAt}>flagged rows</Mark>
            <span style={{ color: INK_SOFT, opacity: ease(frame, otherwiseAt, 10) }}>; otherwise, a full refresh</span>
          </span>
        </Note>

        {/* staged_customers: the batch. */}
        <TableName g={stagedG} at={stagedAt}>
          <span style={{ fontFamily: MONO, fontSize: CODE }}>staged_customers</span>
        </TableName>
        <DataTable
          g={stagedG}
          cols={cols}
          rows={stagedRows}
          at={stagedAt + 2}
          marks={[
            { row: 0, col: 1, at: hereAt + 10, color: MARK, out: firstAt },
            { row: 1, col: 1, at: deeAt, color: MARK, out: insertsDeeAt },
          ]}
        />
        <Note at={removedAt + 4} x={TABLE_X} y={stagedG.rowTop(staged.length) + 12}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            {cy[1]}, deleted at the source
            <span style={{ opacity: ease(frame, batchAt, 10) }}>: not in the batch</span>
          </span>
        </Note>

        {/* dim_customer: merged into, twice. */}
        <TableName g={dimG} at={targetAt}>
          <span style={{ fontFamily: MONO, fontSize: CODE }}>dim_customer</span>
        </TableName>
        <DataTable
          g={dimG}
          cols={cols}
          rows={dimRows}
          at={targetAt + 2}
          swaps={[
            { row: benRow, col: 1, at: firstAt + 8, value: after[benRow][1] },
            { row: benRow, col: 2, at: firstAt + 12, value: after[benRow][2] },
          ]}
          marks={[
            { row: benRow, col: 1, at: firstAt + 14, color: MARK_OK, out: againAt },
            { row: 3, col: 0, at: insertsDeeAt + 10, color: MARK_OK, out: againAt },
            { row: benRow, col: 1, at: bothAt, color: MARK, out: blindAt },
            { row: 3, col: 1, at: bothAt + 4, color: MARK, out: blindAt },
          ]}
          bands={[{ row: cyRow, at: keepsAt, color: MARK_BAD }]}
        />
        <Count
          x={TABLE_X}
          y={dimG.rowTop(4) + 14}
          at={fourAt}
          size={24}
          steps={[
            { at: fourAt, text: <><Num>{MERGE.after.rows.length}</Num> rows</>, color: INK },
            { at: nothingAt, text: <>Again: <Num>{MERGE.touched[1]}</Num> matched, none inserted</>, color: INK },
            { at: stillAt, text: <>Again: <span style={{ color: OK_INK }}>still <Num>{MERGE.afterRetry.rows.length}</Num> rows</span></>, color: INK },
          ]}
        />
        <Note at={keepsAt} x={dimG.right + 14} y={dimG.rowTop(cyRow) + 8}>
          <span style={{ ...note(24, ACCENT_INK), fontWeight: 500, whiteSpace: "nowrap" }}>kept</span>
        </Note>

        {/* The same batch, inserted blindly twice; gone before the deletes. */}
        <TableName g={blindG} at={blindAt} out={deleteAt - 4}>
          <span style={{ ...label(24, INK) }}>
            A blind <span style={{ fontFamily: MONO, fontSize: "max(22px, 0.92em)" }}>INSERT</span>, <span style={{ opacity: ease(frame, twiceAt, 8) }}>twice</span>
          </span>
        </TableName>
        <DataTable
          g={blindG}
          cols={blindCols}
          rows={blindRows}
          at={blindAt + 2}
          out={deleteAt - 4}
          marks={repeated.map(({ i }) => ({ row: i, col: 0, at: sevenAt + 4, color: MARK_BAD }))}
        />
        <Count
          x={BLIND_X}
          y={blindG.rowTop(MERGE.blind.rows.length) + 14}
          at={sevenAt}
          out={deleteAt - 4}
          size={24}
          steps={[{ at: sevenAt, text: <><span style={{ color: ACCENT_INK }}><Num>{MERGE.blind.rows.length}</Num> rows</span> for <Num>{MERGE.after.rows.length}</Num> customers</>, color: INK }]}
        />
      </Drift>
    </AbsoluteFill>
  );
};
