import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, HIGHLIGHT, INK, INK_SOFT, PAPER, label, note, svgText } from "../../editorial/style";
import { Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { BACKFILL, count, fullRows, REFRESH } from "./data";
import { CodeSpan, Drift, lineOf, listingHeight, MARK, MARK_OK, PyListing, X0 } from "./parts";

/** The Pipelines page's backfill listing, its comment on a line of its own and
 *  its example date moved from 2024 to the 2025 the grid beside it backfills. */
const TASK = [
  "@task",
  "def process_partition(ds: str):",
  '    # ds = "2025-06-01", injected by Airflow',
  '    run_sql(f"""',
  "        DELETE FROM events_clean WHERE event_date = '{ds}';",
  "        INSERT INTO events_clean",
  "        SELECT * FROM events_raw WHERE event_date = '{ds}';",
  '    """)',
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const GRID_X = 1104;
const CELL = 18;
const PITCH = 21;
/** Rows of the grid, a month each. */
const ROW_CELL = 18;
const ROW_PITCH = 21;
/** The cost chart: days along, rows on a log scale. */
const CH_X0 = 210;
const CH_X1 = 1240;
const LOG_LO = Math.log10(4_000);
const LOG_HI = Math.log10(12_000_000);

/**
 * Question 6. What a backfill is for, and the design that makes it a loop:
 * the Pipelines page's task, parameterized by its date and overwriting its
 * own partition; a year of 2025 as 365 daily partitions, run four at a time
 * (Pyodide, check.mjs: 92 waves) by max_active_runs; in Airflow 3 the backfill
 * command schedules the range. Then the page is the chart's: why the loop
 * keeps each run small, on a log scale, from
 * charts/incremental-vs-full-refresh.mjs. A table starts at 200,000 rows and
 * takes 8,000 more a day, so a full rebuild on day 730 reprocesses 6,040,000 rows, 755 times one partition.
 */
export const BackfillScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("backfill").from;
  const qAt = n.word("backfill", "Question six");
  const textAt = n.word("backfill", "What is a backfill");
  const histAt = n.word("backfill", "It reprocesses history");
  const reasons = [
    { text: "fill a new table", at: n.word("backfill", "fill a new table") },
    { text: "fix a bug", at: n.word("backfill", "fix a bug") },
    { text: "apply a schema change", at: n.word("backfill", "apply a schema change") },
  ];
  const dayOneAt = n.word("backfill", "Design for it from day one");
  const dateAt = n.word("backfill", "give every run a date");
  const idemAt = n.word("backfill", "make it idempotent");
  const ownAt = n.word("backfill", "each partition runs on its own");
  const yearAt = n.word("bf-year", "a year of history");
  const runsAt = n.word("bf-year", "three hundred sixty-five daily runs");
  const airAt = n.word("bf-tools", "In Airflow, the backfill command");
  const dagAt = n.word("bf-tools", "in Dagster, partitioned assets");
  const thrAt = n.word("bf-throttle", "Throttle them");
  const fourAt = n.word("bf-throttle", "four at a time");
  const keepAt = n.word("bf-throttle", "the source and the warehouse keep up");
  const loopAt = n.word("bf-cost", "That loop keeps each run small");
  const modelAt = n.word("bf-model", "Model a table");
  const startAt = n.word("bf-model", "two hundred thousand rows");
  const eightAt = n.word("bf-model", "eight thousand more a day");
  const rebuildAt = n.word("bf-rebuild", "rebuilding everything");
  const sixAt = n.word("bf-rebuild", "over six million rows a run");
  const ratioAt = n.word("bf-rebuild", "seven hundred fifty-five times");
  const end = n.beat("bf-rebuild").to;

  // ── The year, a cell a day, filled four at a time ─────────────────────────
  const gridTop = y(338);
  const gridBot = gridTop + MONTHS.length * h(ROW_PITCH);
  /** The code, the year and the settings leave the page to the chart. */
  const design = 1 - ease(frame, loopAt - 2, 12);
  const cells: { m: number; d: number; i: number }[] = [];
  BACKFILL.byMonth.forEach((days, m) => {
    for (let d = 0; d < days; d++) cells.push({ m, d, i: cells.length });
  });
  // One wave every 1.5 frames, from the throttle onward.
  const fillFrom = fourAt + 2;
  const waveNow = (frame - fillFrom) / 1.5;
  const waveOf = (i: number) => Math.floor(i / BACKFILL.parallel);

  // ── The cost of one run ───────────────────────────────────────────────────
  const plotTop = y(372);
  const plotBot = y(820);
  const dx = (d: number) => CH_X0 + (d / REFRESH.days) * (CH_X1 - CH_X0);
  const ly = (v: number) => plotBot - ((Math.log10(v) - LOG_LO) / (LOG_HI - LOG_LO)) * (plotBot - plotTop);
  const fullP = ease(frame, rebuildAt, 40);
  const fullPath = Array.from({ length: 61 }, (_, k) => (k / 60) * REFRESH.days)
    .filter((d) => d <= REFRESH.days * fullP + 0.001)
    .map((d, k) => `${k ? "L" : "M"}${dx(d)},${ly(fullRows(d))}`)
    .join(" ");
  const incP = ease(frame, eightAt, 24);

  return (
    <AbsoluteFill>
      {reasons.map((r) => (
        <Sfx key={r.text} name="el-tap" at={r.at} level={-38} />
      ))}
      <Sfx name="el-sprinkle" at={runsAt} level={-35} />
      <Sfx name="el-sprinkle" at={fillFrom} level={-35} />
      <Sfx name="el-pencil" at={eightAt} level={-36} />
      <Sfx name="el-whoosh" at={rebuildAt} level={-37} />
      <Sfx name="el-pop" at={ratioAt} level={-34} />

      <Drift from={from} to={end + 30}>
        <QuestionCard n={6} at={qAt - 4} textAt={textAt - 4} size={56}>
          What is a backfill, and how do you design for it?
        </QuestionCard>

        <div style={{ position: "absolute", inset: 0, opacity: design }}>
        <Note at={histAt} x={X0} y={y(284)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            Reprocess history to{" "}
            {reasons.map((r, i) => (
              <span key={r.text} style={{ opacity: ease(frame, r.at - 2, 8), fontWeight: 500 }}>
                {r.text}
                {i < reasons.length - 1 ? <span style={{ color: INK, fontWeight: 400 }}>{i === 0 ? ", " : ", or "}</span> : null}
              </span>
            ))}
          </span>
        </Note>

        {/* The task, parameterized by its date. */}
        <PyListing
          lines={TASK}
          x={X0}
          top={y(338)}
          width={890}
          size={24}
          at={dayOneAt - 2}
          marks={[
            { line: lineOf(TASK, "def process_partition"), at: dateAt, color: MARK },
            { line: lineOf(TASK, "DELETE FROM"), at: idemAt, color: MARK_OK },
          ]}
        />
        <Note at={ownAt} x={X0} y={y(338) + listingHeight(TASK.length, 24) + h(16)}>
          <span style={{ ...note(23, INK_SOFT), whiteSpace: "nowrap" }}>
            Each date overwrites its own partition: run it once or twice, same table
          </span>
        </Note>

        {/* A year of partitions. */}
        <Note at={yearAt} x={GRID_X - 44} y={y(290)}>
          <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            2025: <span style={{ opacity: ease(frame, runsAt, 10) }}>{BACKFILL.partitions} daily partitions</span>
          </span>
        </Note>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {cells.map((c) => {
            const p = ease(frame, runsAt + c.m * 1.5, 8);
            if (p <= 0) return null;
            const w = waveOf(c.i);
            const done = waveNow >= w + 1;
            const running = waveNow >= w && !done;
            const fill = done ? BAR : running ? HIGHLIGHT : PAPER;
            return (
              <rect
                key={c.i}
                x={GRID_X + c.d * PITCH}
                y={gridTop + c.m * h(ROW_PITCH)}
                width={CELL}
                height={h(ROW_CELL)}
                rx={3}
                fill={fill}
                opacity={done ? 0.85 : 1}
                stroke={running ? INK : INK_SOFT}
                strokeWidth={running ? 1.6 : 1}
                strokeOpacity={p * (done ? 0 : 0.6)}
                fillOpacity={p}
              />
            );
          })}
          {MONTHS.map((m, i) =>
            i % 3 ? null : (
            <text key={m} x={GRID_X - 12} y={gridTop + i * h(ROW_PITCH) + h(ROW_CELL) - 1} textAnchor="end" style={svgText({ ...label(22, INK_SOFT), fontWeight: 500 })} opacity={ease(frame, runsAt + i * 1.5, 8)}>
              {m}
            </text>
            ),
          )}
        </svg>
        <Note at={airAt} x={GRID_X - 44} y={gridBot + h(20)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            Airflow: <CodeSpan size={24}>airflow backfill create</CodeSpan>
          </span>
        </Note>
        <Note at={dagAt} x={GRID_X - 44} y={gridBot + h(58)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>Dagster: partitioned assets</span>
        </Note>
        <Note at={thrAt} x={GRID_X - 44} y={gridBot + h(112)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            Throttled
            <span style={{ opacity: ease(frame, fourAt, 10) }}>
              : <CodeSpan size={24}>max_active_runs={BACKFILL.parallel}</CodeSpan>, <Num>{BACKFILL.waves}</Num> waves
            </span>
          </span>
        </Note>
        <Note at={keepAt} x={GRID_X - 44} y={gridBot + h(150)}>
          <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>The source and the warehouse keep up</span>
        </Note>
        </div>

        {/* Why the loop: the cost of one run, a model. */}
        <Note at={loopAt + 8} x={X0} y={y(290)}>
          <span style={{ ...note(26, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Rows one run processes
            <span style={{ ...label(26, INK_SOFT), fontWeight: 500, opacity: ease(frame, modelAt, 10) }}>
              {" "}
              · a model: <Num>{count(REFRESH.seedRows)}</Num> rows, then <Num>{count(REFRESH.daily)}</Num> a day, on a log scale
            </span>
          </span>
        </Note>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: ease(frame, loopAt + 8, 12) }}>
          {[10_000, 100_000, 1_000_000, 10_000_000].map((v) => (
            <g key={v}>
              <line x1={CH_X0} x2={CH_X1} y1={ly(v)} y2={ly(v)} stroke={INK_SOFT} strokeWidth={1} strokeDasharray="2 6" opacity={0.5} />
              <text x={CH_X0 - 12} y={ly(v) + 7} textAnchor="end" style={svgText({ ...label(22, INK_SOFT), fontWeight: 500 })}>
                {v >= 1e6 ? `${v / 1e6}M` : `${v / 1000}k`}
              </text>
            </g>
          ))}
          <line x1={CH_X0} x2={CH_X1} y1={plotBot} y2={plotBot} stroke={INK} strokeWidth={1.6} />
          {[0, 365, 730].map((d) => (
            <text key={d} x={dx(d)} y={plotBot + 28} textAnchor="middle" style={svgText({ ...label(22, INK_SOFT), fontWeight: 500 })}>
              {d === 0 ? "day 0" : `day ${d}`}
            </text>
          ))}
          {/* Where the table starts. */}
          <circle cx={dx(0)} cy={ly(REFRESH.seedRows)} r={9 * ease(frame, startAt, 10)} fill={ACCENT} />
          {/* One day's partition: flat. */}
          <line x1={CH_X0} x2={CH_X0 + (CH_X1 - CH_X0) * incP} y1={ly(REFRESH.daily)} y2={ly(REFRESH.daily)} stroke={BAR} strokeWidth={4} />
          {/* Rebuilding everything: grows with the table. */}
          {fullPath ? <path d={fullPath} fill="none" stroke={ACCENT} strokeWidth={4} /> : null}
          {/* The gap on day 730. */}
          <g opacity={ease(frame, ratioAt, 12)}>
            <path
              d={`M${CH_X1 + 14},${ly(REFRESH.fullAtEnd)} l10,0 L${CH_X1 + 24},${ly(REFRESH.daily)} l-10,0`}
              fill="none"
              stroke={INK}
              strokeWidth={2}
            />
          </g>
        </svg>
        <Note at={startAt + 4} x={dx(0) + 18} y={ly(REFRESH.seedRows) + h(8)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            Already there: <Num>{count(REFRESH.seedRows)}</Num>
          </span>
        </Note>
        <Note at={eightAt + 10} x={CH_X1 + 40} y={ly(REFRESH.daily) - 17}>
          <span style={{ ...note(26, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            One day’s partition: <Num>{count(REFRESH.daily)}</Num>
          </span>
        </Note>
        <Note at={sixAt} x={CH_X1 + 40} y={ly(REFRESH.fullAtEnd) - 17}>
          <span style={{ ...note(26, ACCENT_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Rebuild everything: <Num>{count(REFRESH.fullAtEnd)}</Num>
          </span>
        </Note>
        <Note at={ratioAt + 4} x={CH_X1 + 40} y={(ly(REFRESH.fullAtEnd) + ly(REFRESH.daily)) / 2 - 26}>
          <span style={{ ...note(44, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            <Num>{REFRESH.ratio}</Num>×
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
