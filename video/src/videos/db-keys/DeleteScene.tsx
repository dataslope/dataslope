import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { INK, INK_SOFT, note } from "../../editorial/style";
import { ColumnRule, FigLabel, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { MONO } from "../../theme/fonts";
import { Sfx } from "../../sound/Sfx";
import { CASCADE, goneRows, RESTRICT, SETNULL, type Table } from "./data";
import {
  type Col,
  DataTable,
  Drift,
  ErrorBox,
  FIG_Y,
  Headline,
  KEY_INK,
  KeyArrow,
  Kicker,
  Listing,
  listingHeight,
  MARK,
  Mark,
  MARK_KEY,
  Reply,
  RIGHT,
  TableName,
  type TableGeometry,
  tableGeometry,
  X0,
} from "./parts";

/** The three rules, listed down the left and named one by one. They stay, so
 *  by the last one the list is the summary. */
const RULES_Y = 344;
const RULE_STEP = 118;
/** The stage beside them holds one rule at a time: the child table, its
 *  parent to the right (the pointer runs from the child's last column to the
 *  parent's first), then the DELETE and Postgres's answer. */
const STAGE_X = 760;
const TABLE_Y = 382;
const HEAD_H = 50;
const ROW_H = 56;
const SIZES = { headSize: 24, bodySize: 30 };
/** From a child table to its parent. */
const APART = 210;
const SQL_Y = 652;
const SIZE = 26;

const cols = (t: Table, keys: readonly string[]): Col[] =>
  t.cols.map((name) => ({ name, numeric: !/name|title/.test(name), ink: keys.includes(name) ? KEY_INK : undefined }));

/** From a child row's foreign key to the parent row it names. */
const pointer = (child: TableGeometry, row: number, parent: TableGeometry, prow: number) => ({
  from: [child.right + 8, child.rowMid(row)] as const,
  to: [parent.x - 10, parent.rowMid(prow)] as const,
});

/**
 * Part 4 opens: delete a parent with children, three ways, each the lesson's
 * own tables as PGlite ran them, one at a time. The first pair (accounts and
 * invoices) is the picture of "every pointer points at something real".
 * RESTRICT refuses (Ada Co keeps its invoice); CASCADE takes post 1's two
 * comments along; SET NULL keeps Sam's ticket and clears its pointer.
 */
export const DeleteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  // ── Cues ──
  const from = n.beat("delete").from;
  const pointerAt = n.word("delete", "every pointer");
  const pointsAt = n.word("delete", "points at");
  const realAt = n.word("delete", "something real");
  const deletingAt = n.word("delete", "deleting");
  const choiceAt = n.word("delete", "choice");
  const restrictAt = n.word("restrict", "Restrict");
  const blocksAt = n.word("restrict", "blocks");
  const invoiceAt = n.word("restrict", "an invoice");
  const staysAt = n.word("restrict", "account stays");
  const cascadeAt = n.word("cascade", "Cascade");
  const alongAt = n.word("cascade", "children along");
  const deleteAt = n.word("cascade", "Delete");
  const spamAt = n.word("cascade", "spam post");
  const bothAt = n.word("cascade", "BOTH");
  const tooAt = n.word("cascade", "go too");
  const setNullAt = n.word("setnull", "set null");
  const keepsAt = n.word("setnull", "keeps the child");
  const clearsAt = n.word("setnull", "clears");
  const samAt = n.word("setnull", "Sam leaves");
  const ticketStaysAt = n.word("setnull", "ticket stays");
  const noOneAt = n.word("setnull", "no one");
  const end = n.beat("setnull").to;

  // ── Geometry: each rule a child beside its parent ──
  const pair = (parent: Table, child: Table, extra: readonly (readonly string[])[] = []) => {
    const at = { top: y(TABLE_Y), headH: h(HEAD_H), rowH: h(ROW_H), ...SIZES };
    const c = tableGeometry({ x: STAGE_X, cols: child.cols.map((name) => ({ name })), rows: child.rows, extra, ...at });
    const p = tableGeometry({ x: c.right + APART, cols: parent.cols.map((name) => ({ name })), rows: parent.rows, ...at });
    return { p, c };
  };
  const r = pair(RESTRICT.accounts, RESTRICT.invoices);
  const k = pair(CASCADE.posts, CASCADE.comments);
  const s = pair(SETNULL.employees, SETNULL.tickets, SETNULL.ticketsAfter.rows);
  const stageW = RIGHT - STAGE_X;
  const answerTop = y(SQL_Y) + listingHeight(1, SIZE) + 20;

  // One rule on the stage at a time: each leaves as the next is named.
  const tablesAt = [from + 2, cascadeAt - 4, setNullAt - 4];
  const outAt = [cascadeAt - 12, setNullAt - 12];
  const rules = [
    { at: restrictAt, out: cascadeAt - 6, name: "RESTRICT", what: "Blocks the delete" },
    { at: cascadeAt, out: setNullAt - 6, name: "CASCADE", what: "Deletes the children too" },
    { at: setNullAt, out: undefined, name: "SET NULL", what: "Keeps the child, clears the pointer" },
  ];
  const whatAt = [blocksAt, alongAt - 4, keepsAt];

  // CASCADE: which comments go with post 1, and where 12 points once they have.
  const goneComments = goneRows(CASCADE.comments, CASCADE.commentsAfter);
  const gonePosts = goneRows(CASCADE.posts, CASCADE.postsAfter);
  const postOf = (row: number) => CASCADE.posts.rows.findIndex((p) => p[0] === CASCADE.comments.rows[row][1]);
  const collapseAt = tooAt + 4;

  // SET NULL: Sam's ticket, and the cell the delete clears.
  const ptrCol = SETNULL.tickets.cols.indexOf("assigned_employee_id");
  const samGoneAt = samAt + 16;

  return (
    <AbsoluteFill>
      {/* ── Sound: the three refusals and deletions, in order ── */}
      <Sfx name="el-whoosh" at={tablesAt[0]} level={-34} />
      <Sfx name="el-tap" at={blocksAt + 4} level={-28} />
      <Sfx name="el-whoosh" at={tablesAt[1]} level={-36} />
      <Sfx name="el-whoosh" at={tablesAt[2]} level={-36} />
      <Sfx name="el-scratch" at={spamAt + 2} level={-30} />
      <Sfx name="el-scratch" at={bothAt + 2} level={-31} />
      <Sfx name="el-scratch" at={samAt + 2} level={-30} />
      <Sfx name="el-tap" at={noOneAt} level={-28} />

      <Kicker at={from - 10}>Referential integrity</Kicker>
      <Drift from={from} to={end + 50}>
        <Headline lead="Delete a parent," turn="and then?" at={from - 6} turnAt={choiceAt - 4} />
        <FigLabel n="11" title="Deleting a parent, three ways" at={from} x={X0} y={y(FIG_Y)} />

        {/* ── The rules: ON DELETE, then which, and what it does ── */}
        {rules.map((rule, i) => (
          <React.Fragment key={rule.name}>
            <Ink at={deletingAt - 4 + i * 4} dur={14} style={{ left: X0, top: y(RULES_Y + i * RULE_STEP), whiteSpace: "nowrap" }}>
              <span style={{ fontFamily: MONO, fontSize: 30, fontWeight: 500, color: INK_SOFT }}>
                ON DELETE{" "}
                {/* "?" until the narration names this one, then its name in the same place. */}
                <span style={{ position: "relative", display: "inline-block" }}>
                  <span style={{ color: INK, opacity: ease(frame, rule.at - 4, 10) }}>
                    <Mark at={rule.at - 2} out={rule.out}>
                      {rule.name}
                    </Mark>
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      left: "0.14em",
                      top: 0,
                      opacity: ease(frame, choiceAt - 2, 10) * (1 - ease(frame, rule.at - 8, 6)),
                    }}
                  >
                    ?
                  </span>
                </span>
              </span>
            </Ink>
            <Ink at={whatAt[i]} dur={14} style={{ left: X0, top: y(RULES_Y + i * RULE_STEP) + 50, whiteSpace: "nowrap" }}>
              <span style={{ ...note(26, INK) }}>{rule.what}</span>
            </Ink>
          </React.Fragment>
        ))}
        <ColumnRule x={(X0 + 560 + STAGE_X) / 2} top={y(RULES_Y)} height={y(894) - y(RULES_Y)} at={deletingAt} />

        {/* ── RESTRICT: accounts and invoices ── */}
        <TableName g={r.c} at={tablesAt[0]} out={outAt[0]}>
          invoices
        </TableName>
        <DataTable
          g={r.c}
          cols={cols(RESTRICT.invoices, ["account_id"])}
          at={tablesAt[0]}
          rows={[{ cells: RESTRICT.invoices.rows[0], at: tablesAt[0] + 4 }]}
          marks={[{ row: 0, col: RESTRICT.invoices.cols.indexOf("account_id"), at: pointerAt, out: invoiceAt, color: MARK_KEY }]}
          bands={[{ row: 0, at: invoiceAt, color: MARK_KEY }]}
          out={outAt[0]}
        />
        <TableName g={r.p} at={tablesAt[0] + 6} out={outAt[0]}>
          accounts
        </TableName>
        <DataTable
          g={r.p}
          cols={cols(RESTRICT.accounts, ["account_id"])}
          at={tablesAt[0] + 6}
          rows={[{ cells: RESTRICT.accounts.rows[0], at: tablesAt[0] + 10, outline: { at: blocksAt, out: staysAt } }]}
          marks={[{ row: 0, col: 0, at: realAt, out: blocksAt, color: MARK_KEY }]}
          bands={[{ row: 0, at: staysAt + 2, color: MARK }]}
          out={outAt[0]}
        />
        <KeyArrow {...pointer(r.c, 0, r.p, 0)} at={pointsAt + 2} out={outAt[0]} />
        <Listing lines={RESTRICT.del.lines} x={STAGE_X} top={y(SQL_Y)} width={stageW} size={SIZE} at={blocksAt - 6} out={outAt[0]} />
        <ErrorBox
          x={STAGE_X}
          top={answerTop}
          width={stageW}
          at={blocksAt + 4}
          message={RESTRICT.del.message}
          detail={RESTRICT.del.detail}
          mark={{ text: RESTRICT.del.detail.slice(RESTRICT.del.detail.indexOf("is referenced")), at: invoiceAt + 4 }}
          out={outAt[0]}
        />

        {/* ── CASCADE: posts and comments ── */}
        <TableName g={k.c} at={tablesAt[1]} out={outAt[1]}>
          comments
        </TableName>
        <DataTable
          g={k.c}
          cols={cols(CASCADE.comments, ["post_id"])}
          at={tablesAt[1]}
          rows={CASCADE.comments.rows.map((cells, i) => ({
            cells,
            at: tablesAt[1] + 4 + i * 4,
            strikeAt: goneComments.includes(i) ? bothAt + 2 + goneComments.indexOf(i) * 5 : undefined,
            collapseAt: goneComments.includes(i) ? collapseAt : undefined,
          }))}
          bands={goneComments.map((row, j) => ({ row, at: alongAt + j * 5, color: MARK_KEY }))}
          out={outAt[1]}
        />
        <TableName g={k.p} at={tablesAt[1] + 6} out={outAt[1]}>
          posts
        </TableName>
        <DataTable
          g={k.p}
          cols={cols(CASCADE.posts, ["id"])}
          at={tablesAt[1] + 6}
          rows={CASCADE.posts.rows.map((cells, i) => ({
            cells,
            at: tablesAt[1] + 10 + i * 4,
            strikeAt: gonePosts.includes(i) ? spamAt + 2 : undefined,
            collapseAt: gonePosts.includes(i) ? collapseAt : undefined,
          }))}
          out={outAt[1]}
        />
        {CASCADE.comments.rows.map((_, row) => (
          <KeyArrow key={row} {...pointer(k.c, row, k.p, postOf(row))} at={cascadeAt + 8 + row * 4} out={collapseAt - 4} />
        ))}
        {/* What is left once the rows have closed up: comment 12 and post 2. */}
        <KeyArrow {...pointer(k.c, 0, k.p, 0)} at={collapseAt + 18} out={outAt[1]} />
        <Listing lines={CASCADE.del.lines} x={STAGE_X} top={y(SQL_Y)} width={stageW} size={SIZE} at={deleteAt - 6} out={outAt[1]} />
        {/* DELETE counts the statement's own rows: the post, not what cascaded. */}
        <Reply
          x={STAGE_X}
          top={answerTop}
          at={tooAt + 8}
          tag={CASCADE.del.tag}
          gloss={`Counts only the post; its ${goneComments.length} comments went too`}
          glossAt={tooAt + 20}
          out={outAt[1]}
        />

        {/* ── SET NULL: employees and tickets ── */}
        <TableName g={s.c} at={tablesAt[2]}>
          tickets
        </TableName>
        <DataTable
          g={s.c}
          cols={cols(SETNULL.tickets, ["assigned_employee_id"])}
          at={tablesAt[2]}
          rows={[{ cells: SETNULL.tickets.rows[0], at: tablesAt[2] + 4 }]}
          bands={[{ row: 0, at: keepsAt, out: clearsAt, color: MARK }]}
          marks={[{ row: 0, col: ptrCol, at: clearsAt, color: MARK_KEY }]}
          swaps={[{ row: 0, col: ptrCol, at: noOneAt - 2, value: SETNULL.ticketsAfter.rows[0][ptrCol] }]}
        />
        <TableName g={s.p} at={tablesAt[2] + 6}>
          employees
        </TableName>
        <DataTable
          g={s.p}
          cols={cols(SETNULL.employees, ["employee_id"])}
          at={tablesAt[2] + 6}
          rows={[{ cells: SETNULL.employees.rows[0], at: tablesAt[2] + 10, strikeAt: samAt + 2, dimAt: samGoneAt }]}
        />
        <KeyArrow {...pointer(s.c, 0, s.p, 0)} at={setNullAt + 8} out={samGoneAt - 4} />
        <Listing lines={SETNULL.del.lines} x={STAGE_X} top={y(SQL_Y)} width={stageW} size={SIZE} at={samAt - 6} />
        <Reply
          x={STAGE_X}
          top={answerTop}
          at={ticketStaysAt}
          tag={SETNULL.del.tag}
          gloss={`Ticket ${SETNULL.ticketsAfter.rows[0][0]} stays, assigned to no one`}
          glossAt={noOneAt - 4}
        />
      </Drift>
    </AbsoluteFill>
  );
};
