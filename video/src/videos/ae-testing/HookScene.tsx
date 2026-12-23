import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BAR, BLUE_INK, HAIRLINE, INK, INK_SOFT, PAPER, TABULAR, label, note } from "../../editorial/style";
import { Badge, Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { SANS } from "../../theme/fonts";
import { Sfx } from "../../sound/Sfx";
import { DUPLICATES, money, UNIQUE } from "./data";
import { Box, DataTable, Drift, Headline, Kicker, MARK_RED, pulse, SERIES, Spot, TableName, tableGeometry, X0 } from "./parts";

const TABLE_TOP = 206;
/** The table's rows run down two columns, the first of this many, so an order
 *  and its duplicate stay together. */
const HALF = 13;
const RX = 880;
const BADGES_Y = 196;
const TILES_LABEL_Y = 330;
const TILES_Y = 368;
const TILE = { w: 198, h: 112, gap: 22 };
const PROBE_Y = 350;
const WORDS_Y = 400;
const SQUARES_Y = 570;
const DEEP = 10;
const QUICK = 9;
const SQ = 64;
const SQ_GAP = 10;
const SMALL = 46;
const BIRD = { x: 1560, w: 264 };

/**
 * The opening. The testing page's own 24-row fct_orders, down two columns,
 * cheap to build and quick to query; then its three duplicated orders lit
 * in pairs, the revenue they add under the amount column (3,569.50 summed,
 * against 3,234.50 counted once per order), and three dashboards that read
 * the table, all agreeing on the wrong number. The page clears for the job,
 * its title the last line of defense before a dashboard: what interviews
 * probe, four words in a row, and then the promise, nineteen squares, ten
 * worked through and nine quick. The woodpecker, the video's hero, taps on
 * the right.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("hook").from;
  const tableAt = n.word("hook", "This orders table");
  const cheapAt = n.word("hook", "cheap to build");
  const quickAt = n.word("hook", "quick to query");
  const wrongAt = n.word("hook", "wrong");
  const rowsAt = n.word("hook", "twenty-four rows");
  const twiceAt = n.word("hook", "three of the order IDs appear twice");
  const nothingAt = n.word("hook-quiet", "Nothing errors");
  const revenueAt = n.word("hook-quiet", "Revenue is");
  const tooHighAt = n.word("hook-quiet", "too high");
  const dashAt = n.word("hook-quiet", "every dashboard");
  const agreesAt = n.word("hook-quiet", "agrees on it");
  const defenseAt = n.word("hook-job", "the last line of defense");
  const probeAt = n.word("hook-job", "so interviews probe");
  const words = [
    { text: "Tests", at: n.word("hook-job", "tests") },
    { text: "Contracts", at: n.word("hook-job", "contracts") },
    { text: "Freshness", at: n.word("hook-job", "freshness") },
    { text: "Checks on every change", at: n.word("hook-job", "checks on every change") },
  ];
  const nineteenAt = n.word("plan", "Nineteen questions");
  const tenAt = n.word("plan", "Ten are worked through");
  const postgresAt = n.word("plan", "real rows in Postgres");
  const nineAt = n.word("plan", "nine come quickly");
  const end = n.beat("plan").to;

  // ── The page's table, down two columns ──
  const half = (x: number) =>
    tableGeometry({ x, top: y(TABLE_TOP), cols: [{ name: "order_id" }, { name: "amount" }], rows: UNIQUE.table.rows, headH: h(38), rowH: h(36), headSize: 22, bodySize: 24, pad: 20 });
  const left = half(X0);
  const g = half(left.right + 104);
  const halves = [
    { g: left, rows: UNIQUE.table.rows.slice(0, HALF), first: 0 },
    { g, rows: UNIQUE.table.rows.slice(HALF), first: HALF },
  ];
  const tableBottom = g.rowTop(UNIQUE.table.rows.length - HALF);
  const clearAt = defenseAt - 12;

  // ── The dashboards ──
  const tilesTop = y(TILES_Y);
  const tileX = (i: number) => RX + i * (TILE.w + TILE.gap);

  // ── Nineteen squares ──
  const sqTop = y(SQUARES_Y);
  const sqX = (i: number) => (i < DEEP ? X0 + i * (SQ + SQ_GAP) : X0 + DEEP * (SQ + SQ_GAP) + 34 + (i - DEEP) * (SMALL + SQ_GAP));
  const smallX = sqX(DEEP);

  return (
    <AbsoluteFill>
      <Sfx name="el-sprinkle" at={tableAt} level={-34} />
      <Sfx name="el-pop" at={from + 10} level={-30} />
      <Sfx name="el-tap" at={cheapAt} level={-33} />
      <Sfx name="el-tap" at={quickAt} level={-33} />
      <Sfx name="el-tap" at={wrongAt} level={-31} />
      <Sfx name="el-pencil" at={twiceAt + 4} level={-35} />
      <Sfx name="el-tap" at={nothingAt} level={-34} />
      <Sfx name="el-pencil" at={revenueAt + 4} level={-35} />
      <Sfx name="el-sprinkle" at={dashAt} level={-34} />
      <Sfx name="el-whoosh" at={clearAt} level={-37} />
      {words.map((w) => (
        <Sfx key={w.text} name="el-tap" at={w.at} level={-34} />
      ))}
      <Sfx name="el-sprinkle" at={nineteenAt} level={-33} />
      <Sfx name="el-tap" at={nineAt} level={-34} />

      <Drift from={from} to={end + 40}>
        <Kicker at={from}>{SERIES}</Kicker>

        <Spot art="woodpecker" at={from + 10} left={BIRD.x} top={y(TABLE_TOP)} width={BIRD.w} />

        {/* ── fct_orders, 24 rows ── */}
        <TableName g={left} at={tableAt} out={clearAt}>
          fct_orders
          <span style={{ color: INK_SOFT, opacity: ease(frame, rowsAt, 10) }}>
            {" "}
            · <span style={{ color: BLUE_INK }}><Num>{UNIQUE.rows}</Num> rows</span>
          </span>
        </TableName>
        {halves.map((part) => (
          <DataTable
            key={part.first}
            g={part.g}
            cols={[
              { name: "order_id", numeric: true },
              { name: "amount", numeric: true },
            ]}
            rows={part.rows.map((cells, i) => ({ cells, at: tableAt + 4 + (part.first + i) * 1.2 }))}
            at={tableAt}
            bands={part.rows.flatMap((r, row) => {
              const k = DUPLICATES.indexOf(Number(r[0]));
              return k < 0 ? [] : [{ row, at: twiceAt + 4 + k * 5, color: MARK_RED }];
            })}
            out={clearAt}
          />
        ))}
        {DUPLICATES.map((id, k) => {
          const part = halves.find((p) => p.rows.some((r) => Number(r[0]) === id));
          if (!part) return null;
          const first = part.rows.findIndex((r) => Number(r[0]) === id);
          return (
            <Note key={id} at={twiceAt + 8 + k * 5} x={part.g.right + 14} y={part.g.rowTop(first + 1) - 15} out={clearAt}>
              <span style={{ ...note(22, ACCENT_INK), fontWeight: 500, whiteSpace: "nowrap" }}>twice</span>
            </Note>
          );
        })}
        {/* Under the amount column: every row summed, against one per order. */}
        <div style={{ position: "absolute", left: g.x - 200, top: tableBottom + h(12), width: g.width + 200 - g.pad, textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: h(8), opacity: 1 - ease(frame, clearAt, 10) }}>
          <span style={{ ...note(24, ACCENT_INK), fontWeight: 600, ...TABULAR, opacity: ease(frame, revenueAt + 2, 10) }}>{money(UNIQUE.everyRow)}</span>
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, revenueAt + 10, 10) }}>
            One per order: <Num>{money(UNIQUE.onePerOrder)}</Num>
          </span>
          <span style={{ ...note(24, INK), fontWeight: 600, whiteSpace: "nowrap", opacity: ease(frame, tooHighAt - 2, 10) }}>
            <Num>{money(UNIQUE.tooHigh)}</Num> too high
          </span>
        </div>

        {/* ── Cheap, quick, wrong, and nothing errors ── */}
        <div style={{ position: "absolute", left: RX, top: y(BADGES_Y), display: "flex", gap: "0.6em", fontSize: 24, fontFamily: SANS, alignItems: "center" }}>
          {[
            { text: "cheap to build", tone: "gray" as const, at: cheapAt },
            { text: "quick to query", tone: "gray" as const, at: quickAt },
            { text: "wrong", tone: "red" as const, at: wrongAt },
            { text: "no errors", tone: "gray" as const, at: nothingAt },
          ].map((b) => {
            const p = ease(frame, b.at - 2, 10);
            return (
              <Badge key={b.text} tone={b.tone} size={24} style={{ opacity: p * (1 - ease(frame, clearAt, 10)), transform: `scale(${(0.85 + 0.15 * p) * (1 + 0.06 * pulse(frame, b.at + 4, 16))})` }}>
                {b.text}
              </Badge>
            );
          })}
        </div>

        {/* ── Every dashboard that reads it agrees ── */}
        <Note at={dashAt - 2} x={RX} y={y(TILES_LABEL_Y)} out={clearAt}>
          <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>Revenue, on every dashboard that reads it</span>
        </Note>
        {["Sales", "Finance", "Executive"].map((name, i) => (
          <Box key={name} x={tileX(i)} y={tilesTop} w={TILE.w} h={h(TILE.h)} at={dashAt + 2 + i * 5} title={name} size={22} out={clearAt}>
            <span style={{ ...note(30, ACCENT_INK), fontWeight: 600, ...TABULAR, marginTop: h(4), opacity: ease(frame, agreesAt - 4 + i * 4, 10) }}>{money(UNIQUE.everyRow)}</span>
          </Box>
        ))}

        {/* ── What interviews probe ── */}
        <Headline lead="The last line of defense before a dashboard." at={defenseAt - 4} size={66} />
        <Note at={probeAt} x={X0} y={y(PROBE_Y)}>
          <span style={{ ...label(24, INK_SOFT), whiteSpace: "nowrap" }}>What interviews probe</span>
        </Note>
        <WordsRow words={words} x={X0} top={y(WORDS_Y)} />

        {/* ── Nineteen questions: ten worked through, nine quick ── */}
        {Array.from({ length: DEEP + QUICK }, (_, i) => {
          const deep = i < DEEP;
          const at = nineteenAt - 2 + i * 1.5;
          const p = ease(frame, at, 10);
          if (p <= 0) return null;
          const tone = deep ? ease(frame, tenAt + i * 1.5, 10) : ease(frame, nineAt + (i - DEEP) * 2, 10);
          const size = deep ? SQ : SMALL;
          const glow = deep ? pulse(frame, tenAt + i * 1.5, 16) : pulse(frame, nineAt + (i - DEEP) * 2, 16);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: sqX(i),
                top: sqTop + (SQ - size) / 2,
                width: size,
                height: size,
                borderRadius: 4,
                boxSizing: "border-box",
                border: `2px solid ${BAR}`,
                background: `color-mix(in srgb, ${BAR} ${12 + 78 * tone}%, ${PAPER})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                ...label(deep ? 26 : 22, tone > 0.5 ? PAPER : BLUE_INK),
                fontWeight: 500,
                ...TABULAR,
                opacity: p,
                transform: `scale(${(0.7 + 0.3 * p) * (1 + 0.12 * glow)})`,
              }}
            >
              {i + 1}
            </div>
          );
        })}
        <Note at={tenAt} x={X0} y={sqTop + SQ + h(18)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <b>10</b> worked through
            <span style={{ color: INK_SOFT, opacity: ease(frame, postgresAt, 10) }}>, most on real rows in Postgres</span>
          </span>
        </Note>
        <Note at={nineAt} x={smallX} y={sqTop + SQ + h(18)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <b>9</b> quickly, at the end
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};

/** Four words in a row, a hairline in each gap (README: items set side by
 *  side take one), each word and its hairline inking in on its cue. */
const WordsRow: React.FC<{ words: readonly { text: string; at: number }[]; x: number; top: number }> = ({ words, x, top }) => {
  const frame = useCurrentFrame();
  const SIZE = 40;
  return (
    <div style={{ position: "absolute", left: x, top, display: "flex", alignItems: "center", fontSize: SIZE, whiteSpace: "nowrap" }}>
      {words.map((w, i) => {
        const p = ease(frame, w.at - 2, 12);
        return (
          <React.Fragment key={w.text}>
            {i > 0 ? (
              <div style={{ width: 1, height: SIZE + 10, margin: "0 38px", display: "flex", alignItems: "flex-start" }}>
                <div style={{ width: 1, height: (SIZE + 10) * ease(frame, w.at - 4, 14), background: HAIRLINE }} />
              </div>
            ) : null}
            <span style={{ ...note(SIZE, INK), fontWeight: 500, opacity: p, transform: `translateY(${(1 - p) * 8}px)` }}>{w.text}</span>
          </React.Fragment>
        );
      })}
    </div>
  );
};
