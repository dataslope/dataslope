import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard, Tick } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, INK, INK_SOFT, headline, label, note } from "../../editorial/style";
import { Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { MONO } from "../../theme/fonts";
import { CORR, thousands } from "./data";
import { Drift, Listing, listingHeight, MARK_OK, MARK_RED, OK, OK_INK, PlanBox, planHeight, X0 } from "./parts";

const TOP = 330;
const SIZE = 24;
const PLAN = 24;
const R_X = 1180;
/** The rewrite's column, right of its plan. */
const FIX_X = 1300;
const FIX_W = 524;

/**
 * Question 7, on the page's correlated subquery over the video's own 10,000
 * employees. The listing marks the outer reference; the plan Postgres
 * printed runs SubPlan 1 with loops=10000, each a Seq Scan of the whole
 * table (1,000 kept, 9,000 removed), so the count on the right multiplies
 * out to a hundred million rows read. Then the page's CTE rewrite and its
 * plan, one Hash Join with the same 10,000 rows, which comes in as the
 * correlated plan leaves, so the left of the frame is never empty; under it,
 * what each form reads: 100,000,000 rows against the rewrite's two scans of
 * 10,000. The window function also does it. Last, in the listing's place,
 * DuckDB's plan for the original: its optimizer decorrelates it into a hash
 * join over a group by on its own.
 */
export const CorrScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("corr").from;
  const qAt = n.word("corr", "Question seven");
  const textAt = n.word("corr", "What is a correlated subquery");
  const outerAt = n.word("corr", "reads a column of the outer row");
  const avgAt = n.word("corr", "each employee's department average");
  const subAt = n.word("corr-loop", "as a sub plan");
  const perRowAt = n.word("corr-loop", "once per row");
  const tenAt = n.word("corr-loop", "ten thousand times");
  const scanAt = n.word("corr-loop", "each a scan of ten thousand");
  const hundredAt = n.word("corr-loop", "a hundred million rows read");
  const onceAt = n.word("corr-fix", "Compute the averages once");
  const cteAt = n.word("corr-fix", "in a CTE");
  const hashAt = n.word("corr-fix", "one hash join");
  const sameAt = n.word("corr-fix", "the same ten thousand rows");
  const twiceAt = n.word("corr-cost", "It reads the table twice");
  const twentyAt = n.word("corr-cost", "twenty thousand rows");
  const notAt = n.word("corr-cost", "not a hundred million");
  const windowAt = n.word("corr-window", "A window function works too");
  const someAt = n.word("corr-duck", "Some optimizers");
  const duckAt = n.word("corr-duck-plan", "DuckDB, another engine");
  const asHashAt = n.word("corr-duck-plan", "as a hash join");
  const readAt = n.word("corr-read", "read the plan before you rewrite");
  const end = n.beat("corr-read").to;

  const planTop = y(TOP) + listingHeight(CORR.correlated.length, SIZE) + h(22);
  // The correlated query and plan leave as the rewrite's plan arrives in
  // their place; the count on the right leaves for the rewrite's listing.
  const fixOut = cteAt + 2;
  const countOut = onceAt - 2;
  const [scanRows] = CORR.rewriteRows;
  if (CORR.rewriteRows.some((r) => r !== scanRows)) throw new Error("the rewrite's scans read different row counts");
  const rewriteRead = CORR.rewriteRows.reduce((a, b) => a + b, 0);
  const total = CORR.loops * CORR.perLoop;
  const rewriteTop = y(TOP);
  const underFix = rewriteTop + listingHeight(CORR.rewrite.length, SIZE) + h(18);
  const ops = CORR.duckOps;

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={outerAt + 4} level={-35} />
      <Sfx name="el-scratch" at={tenAt + 2} level={-33} />
      <Sfx name="el-pop" at={hundredAt + 2} level={-32} />
      <Sfx name="el-pop" at={hashAt + 2} level={-32} />
      <Sfx name="el-tap" at={asHashAt + 2} level={-33} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={7} at={qAt - 4} textAt={textAt - 4} size={60}>
          What is a correlated subquery, and why can it be slow?
        </QuestionCard>

        {/* ── The page's correlated subquery, and its plan in Postgres ── */}
        <Note at={avgAt - 4} x={X0} y={y(TOP) - h(46)} out={fixOut}>
          <span style={{ ...label(22, INK), whiteSpace: "nowrap" }}>
            A classic example, on <Num>{thousands(CORR.employees)}</Num> employees in {CORR.departments} departments
          </span>
        </Note>
        <Listing
          lines={CORR.correlated}
          x={X0}
          top={y(TOP)}
          width={780}
          size={SIZE}
          at={outerAt - 6}
          out={fixOut}
          marks={[{ line: "WHERE e2.department", text: "e.department", at: outerAt + 6 }]}
        />
        <PlanBox
          lines={CORR.correlatedPlan}
          x={X0}
          top={planTop}
          width={1080}
          size={PLAN}
          step={2}
          at={subAt - 6}
          out={fixOut}
          marks={[
            { line: "SubPlan", text: "SubPlan 1", at: subAt + 2 },
            { line: "Seq Scan on employees e2", text: "loops=10000", at: tenAt, color: MARK_RED },
            { line: "Seq Scan on employees e2", text: "actual rows=1000.00", at: scanAt + 6 },
            { line: "Rows Removed", at: scanAt + 12 },
          ]}
        />
        <Note at={perRowAt} x={R_X} y={y(TOP)} out={countOut}>
          <div style={{ ...label(22, INK_SOFT) }}>Rows read</div>
          <div style={{ ...note(30, INK), whiteSpace: "nowrap", marginTop: h(10) }}>
            <Num>{thousands(CORR.loops)}</Num> runs
            <span style={{ opacity: ease(frame, scanAt, 10) }}>
              {" "}
              × <Num>{thousands(CORR.perLoop)}</Num> rows each
            </span>
          </div>
          <div style={{ ...headline(76), color: ACCENT_INK, whiteSpace: "nowrap", marginTop: h(10), opacity: ease(frame, hundredAt, 12) }}>
            = <Num>{thousands(total)}</Num>
          </div>
        </Note>

        {/* ── The rewrite: aggregate once, then join ── */}
        <PlanBox
          lines={CORR.rewritePlan}
          x={X0}
          top={y(TOP)}
          width={1130}
          size={PLAN}
          step={2}
          at={cteAt + 4}
          marks={[
            { line: "Hash Join", text: "Hash Join", at: hashAt + 2, color: MARK_OK },
            { line: "Hash Join", text: "actual rows=10000.00", at: sameAt, color: MARK_OK },
            { line: "HashAggregate", text: "HashAggregate", at: hashAt + 10, out: twiceAt },
            { line: "Seq Scan on employees e", text: "Seq Scan on employees e", at: twiceAt + 2 },
            { line: "Seq Scan on employees (", text: "Seq Scan on employees", at: twiceAt + 8 },
          ]}
        />
        {/* What each form reads: the count from before, and the rewrite's. */}
        <Note at={twiceAt} x={X0} y={y(TOP) + planHeight(CORR.rewritePlan.length, PLAN) + h(26)}>
          <div style={{ ...label(22, INK_SOFT) }}>Rows read</div>
          <div style={{ ...note(26, INK), whiteSpace: "nowrap", marginTop: h(8), opacity: ease(frame, twentyAt, 10) }}>
            Rewrite: {CORR.rewriteScans} scans × <Num>{thousands(scanRows)}</Num> ={" "}
            <span style={{ color: OK_INK }}>
              <Num>{thousands(rewriteRead)}</Num>
            </span>
          </div>
          <div style={{ ...note(26, INK), whiteSpace: "nowrap", marginTop: h(6), opacity: ease(frame, notAt, 10) }}>
            Correlated: <Num>{thousands(CORR.loops)}</Num> × <Num>{thousands(CORR.perLoop)}</Num> ={" "}
            <span style={{ color: ACCENT_INK }}>
              <Num>{thousands(total)}</Num>
            </span>
          </div>
        </Note>
        <Note at={onceAt} x={FIX_X} y={rewriteTop - h(46)} out={someAt - 4}>
          <span style={{ ...label(22, INK), whiteSpace: "nowrap" }}>The usual rewrite</span>
        </Note>
        <Listing
          lines={CORR.rewrite}
          x={FIX_X}
          top={rewriteTop}
          width={FIX_W}
          size={SIZE}
          at={onceAt}
          out={someAt - 4}
          marks={[{ line: "WITH dept_avgs", at: cteAt + 4, color: MARK_OK }]}
        />
        <Note at={sameAt + 4} x={FIX_X} y={underFix} out={someAt - 4}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10, ...note(26, INK), whiteSpace: "nowrap" }}>
            The same rows: <Num>{CORR.differ}</Num> differ
            <Tick at={sameAt + 12} size={26} color={OK} />
          </span>
        </Note>
        <Note at={windowAt} x={FIX_X} y={underFix + h(50)} out={someAt - 4}>
          <div style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap" }}>Or a window function:</div>
          <div style={{ fontFamily: MONO, fontSize: SIZE, lineHeight: 1.45, fontWeight: 500, color: INK, whiteSpace: "pre", fontVariantLigatures: "none", marginTop: 4 }}>
            {"AVG(salary)\n  OVER (PARTITION BY department)"}
          </div>
        </Note>

        {/* ── DuckDB decorrelates it on its own ── */}
        <Note at={someAt} x={FIX_X} y={rewriteTop}>
          <div style={{ ...note(26, INK), whiteSpace: "nowrap" }}>Some optimizers rewrite it themselves.</div>
          <div style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap", marginTop: h(30), opacity: ease(frame, duckAt, 10) }}>
            DuckDB {CORR.duckVersion}, the original query&rsquo;s plan:
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", width: FIX_W, marginTop: h(12) }}>
            {ops.map((op, i) => (
              <React.Fragment key={op}>
                {/* The join, then the two sides it reads on their own line. */}
                {i === 1 ? <span style={{ flexBasis: "100%" }} /> : null}
                {i > 0 ? <span style={{ ...note(24, INK_SOFT), opacity: ease(frame, asHashAt - 4 + i * 4, 10) }}>{i === 1 ? "of" : "and"}</span> : null}
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: SIZE,
                    fontWeight: 500,
                    color: INK,
                    opacity: ease(frame, asHashAt - 4 + i * 4, 10),
                  }}
                >
                  {op}
                </span>
              </React.Fragment>
            ))}
          </div>
          <div style={{ ...note(26, INK), fontWeight: 500, whiteSpace: "nowrap", marginTop: h(36), opacity: ease(frame, readAt, 10) }}>
            Read the plan before you rewrite.
          </div>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
