import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { arrowHead, type Pt } from "../../components/arrow";
import { Illustration } from "../../components/Illustration";
import { bob, ease, pop } from "../../components/motion";
import { OK_INK } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, HAIRLINE, HIGHLIGHT, INK, INK_SOFT, label, note, TABULAR } from "../../editorial/style";
import { onTint, RIGHT_BAND, tinted } from "../../editorial/tint";
import { Ink } from "../../editorial/ui";
import { ds, inkOf } from "../../theme/brand";
import { MONO, SANS } from "../../theme/fonts";
import { colsOf } from "../da-advanced-sql/parts";
import { DataTable, MARK_BAD, MARK_OK, tableGeometry } from "../da-sql/parts";
import { gapOf, HERO, ILLUSTRATIONS, type Job, money, NIGHTS, VIDEO } from "./data";

/**
 * Pieces the case needs beyond the shared kit. The tables, headings, marks
 * and drift are the SQL videos' (da-sql), re-exported as the rest of the
 * track does. Local: the SQL listing (de-pipelines' own, with a line that can
 * change in place, since the shipped statement is the assistant's with lines
 * added), the arrow, the hero, and the one number the whole case turns on:
 * the gap between the warehouse and the app.
 */
export { DataTable, Drift, Headline, Kicker, lerp, Mark, MARK, MARK_BAD, MARK_OK, NoRows, pulse, Strike, Svg, TableName, X0 } from "../da-sql/parts";
export { colsOf, geoOf } from "../da-advanced-sql/parts";
export { OK_INK };

/** The page's right margin. */
export const RIGHT = 1824;
/** The drift's still point in the scenes under the gap readout: on the right
 *  margin, so what lines up with the readout stays lined up with it. */
export const DRIFT_ORIGIN = "95% 45%";

/** The SQL's place on the page. The assistant's script and the one to ship
 *  share it, so only the added lines are new to the eye. */
export const SQL_AT = { x: 120, y: 310, w: 750, size: 24 } as const;

/** The index of the listing line that holds `text`; a statement reworded so
 *  the text is gone fails the render instead of marking the wrong line. */
export const lineOf = (lines: readonly string[], text: string): number => {
  const i = lines.findIndex((l) => l.includes(text));
  if (i < 0) throw new Error(`no listing line holds ${JSON.stringify(text)}`);
  return i;
};

// ── The SQL listing ─────────────────────────────────────────────────────────

const TOKEN_INK = { keyword: inkOf.purple, string: inkOf.green, number: inkOf.orange, punct: INK_SOFT, name: INK } as const;
const KEYWORDS = new Set("SELECT FROM WHERE INSERT INTO MERGE USING ON WHEN MATCHED THEN UPDATE SET NOT VALUES EXISTS interval".split(" "));

type Token = { text: string; color: string; weight?: number };
const tokenize = (line: string): Token[] => {
  const out: Token[] = [];
  for (const m of line.matchAll(/('(?:[^']|'')*')|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(\s+)|(.)/g)) {
    const [text, str, num, word] = m;
    if (str) out.push({ text, color: TOKEN_INK.string });
    else if (num) out.push({ text, color: TOKEN_INK.number });
    else if (word && KEYWORDS.has(word)) out.push({ text, color: TOKEN_INK.keyword, weight: 500 });
    else if (word) out.push({ text, color: TOKEN_INK.name });
    else out.push({ text, color: TOKEN_INK.punct });
  }
  return out;
};
const Code: React.FC<{ line: string; size: number; banded?: number }> = ({ line, size, banded = 0 }) => (
  <span style={{ fontFamily: MONO, fontSize: size, whiteSpace: "pre", fontVariantLigatures: "none" }}>
    {tokenize(line).map((t, i) => (
      <span key={i} style={{ color: onTint(t.color, banded), fontWeight: t.weight ?? 400 }}>
        {t.text}
      </span>
    ))}
  </span>
);

/** The band behind an added line. */
export const ADDED = RIGHT_BAND;

const listing = (size: number) => ({ lineH: Math.round(size * 1.7), padY: Math.round(size * 0.66), padX: Math.round(size * 0.8) });
export const listingHeight = (lines: number, size: number) => listing(size).padY * 2 + lines * listing(size).lineH;
/** The middle of line `i` of a listing whose rows are all open. */
export const lineMid = (top: number, i: number, size: number) => top + listing(size).padY + (i + 0.5) * listing(size).lineH;

/**
 * A printed SQL listing: tinted paper between a rule above and a hairline
 * below. Each line inks in on its own cue. `rowIn` holds a line's row shut
 * until its frame, then opens it, so a listing grows in place; `was` prints a
 * line's earlier text until its frame. An `added` line is set the way a diff
 * sets one, a green bar in the margin and a green band across the row. The code
 * on a band is black.
 */
export const Listing: React.FC<{
  lines: readonly string[];
  x: number;
  top: number;
  width: number;
  size?: number;
  at: number;
  lineAt?: readonly number[];
  rowIn?: readonly (number | undefined)[];
  was?: readonly { line: number; until: number; text: string }[];
  marks?: readonly { line: number; at: number; out?: number; color?: string }[];
  added?: readonly { line: number; at: number }[];
  out?: number;
}> = ({ lines, x, top, width, size = 24, at, lineAt, rowIn, was = [], marks = [], added = [], out }) => {
  const frame = useCurrentFrame();
  const g = listing(size);
  const p = ease(frame, at, 16);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const open = lines.map((_, i) => (rowIn?.[i] === undefined ? 1 : ease(frame, rowIn[i] as number, 12)));
  const rowTop = open.map((_, i) => g.padY + open.slice(0, i).reduce((s, v) => s + v, 0) * g.lineH);
  const height = g.padY * 2 + open.reduce((s, v) => s + v, 0) * g.lineH;
  return (
    <div style={{ position: "absolute", left: x, top, width, height, opacity: 1 - o }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: ds("gray", 50),
          clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
          borderTop: `2px solid ${INK}`,
          borderBottom: `1px solid ${HAIRLINE}`,
        }}
      />
      {added.map((a) => {
        const w = ease(frame, a.at, 14);
        return w <= 0 ? null : (
          <div
            key={a.line}
            style={{
              position: "absolute",
              left: 0,
              top: rowTop[a.line],
              height: g.lineH * open[a.line],
              width: width * w,
              boxSizing: "border-box",
              borderLeft: `6px solid ${ds("green")}`,
              background: ADDED,
            }}
          />
        );
      })}
      {marks.map((m, i) => {
        const w = ease(frame, m.at, 12);
        const mo = m.out === undefined ? 0 : ease(frame, m.out, 10);
        if (w <= 0 || mo >= 1) return null;
        const indent = lines[m.line].length - lines[m.line].trimStart().length;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: g.padX - size * 0.2 + indent * 0.6 * size,
              top: rowTop[m.line] + g.lineH * 0.1,
              height: g.lineH * 0.8 * open[m.line],
              width: `${((lines[m.line].length - indent) * 0.6 + 0.4) * w}em`,
              fontSize: size,
              background: m.color ?? HIGHLIGHT,
              opacity: 1 - mo,
            }}
          />
        );
      })}
      {lines.map((line, i) => {
        const before = was.find((w) => w.line === i);
        const banded = tinted(frame, [...marks, ...added].filter((b) => b.line === i));
        const box: React.CSSProperties = { left: g.padX, top: rowTop[i], height: g.lineH, display: "flex", alignItems: "center" };
        return (
          <React.Fragment key={i}>
            {before ? (
              <Ink at={lineAt?.[i] ?? at + 4 + i * 4} dur={14} out={before.until - 4} outDur={6} style={box}>
                <Code line={before.text} size={size} banded={banded} />
              </Ink>
            ) : null}
            <Ink
              at={before ? before.until + 2 : (lineAt?.[i] ?? at + 4 + i * 4)}
              dur={14}
              style={{ ...box, opacity: open[i] < 1 ? open[i] : undefined }}
            >
              <Code line={line} size={size} banded={banded} />
            </Ink>
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ── The number the case turns on ────────────────────────────────────────────

export type GapStep = { at: number; job: Job; night: number; dur?: number };

const WHOSE: Record<Job, string> = { append: "The assistant’s script", merge: "The merge alone", ship: "The version to ship" };

/**
 * How far the warehouse is from the app, in dollars, at the top right of the
 * page. It is drawn once, over every scene, so the viewer watches a single
 * number: $0.00, then over by $162,641.51, then short by $41.92, then $0.00.
 * Each step counts from the last value to its own.
 */
export const GapReadout: React.FC<{ steps: readonly GapStep[]; shown: readonly { from: number; to: number }[] }> = ({ steps, shown }) => {
  const frame = useCurrentFrame();
  const { y } = useLayout();
  const seen = Math.max(0, ...shown.map((s) => ease(frame, s.from, 12) * (1 - ease(frame, s.to, 8))));
  if (seen <= 0) return null;
  const i = Math.max(0, steps.findLastIndex((s) => frame >= s.at));
  const step = steps[i];
  const value = gapOf(step.job, step.night).total;
  const before = i > 0 ? gapOf(steps[i - 1].job, steps[i - 1].night).total : value;
  const p = i > 0 ? ease(frame, step.at, step.dur ?? 24) : 1;
  const now = p >= 1 ? value : before + (value - before) * p;
  const even = Math.abs(now) < 0.005;
  return (
    <div style={{ position: "absolute", right: 1920 - RIGHT, top: y(112), textAlign: "right", opacity: seen }}>
      <div style={{ ...label(24, INK), whiteSpace: "nowrap" }}>{even ? "Warehouse off by" : now > 0 ? "Warehouse over by" : "Warehouse short by"}</div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 60,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          lineHeight: 1.2,
          color: even ? OK_INK : ACCENT_INK,
          whiteSpace: "nowrap",
          ...TABULAR,
        }}
      >
        {money(Math.abs(even ? 0 : now))}
      </div>
      <div style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>
        {WHOSE[step.job]}, after night <span style={TABULAR}>{step.night + 1}</span>
      </div>
    </div>
  );
};

/** "+$71,772.87", "-$12.63", "$0.00". */
export const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "-" : ""}${money(Math.abs(n))}`;

/**
 * What customers paid after each of the three nights: the app's total, a
 * version's warehouse total, and the difference, one row a night. The run and
 * the turn print the same table for their own version of the script.
 */
export const NightsTable: React.FC<{
  job: Job;
  x: number;
  top: number;
  size: number;
  rowH: number;
  /** When the titles, each night's row, the warehouse column and the differences arrive. */
  at?: number;
  rowAt: readonly number[];
  warehouseAt?: number;
  diffAt: number;
  out?: number;
}> = ({ job, x, top, size, rowH, at, rowAt, warehouseAt, diffAt, out }) => {
  const rows = NIGHTS.map((n, i) => [String(i + 1), money(n.app.total), money(n[job].total), signed(gapOf(job, i).total)]);
  const names = ["night", "app", "warehouse", "difference"];
  const table = { cols: names, rows };
  const g = tableGeometry({ x, top, cols: names.map((name) => ({ name })), rows, headH: Math.round(rowH * 0.86), rowH, headSize: Math.round(size * 0.8), bodySize: size });
  const cols = colsOf(table, { warehouse: { numeric: true, at: warehouseAt }, app: { numeric: true }, difference: { numeric: true, at: diffAt } });
  return (
    <DataTable
      g={g}
      cols={cols}
      at={at ?? rowAt[0] - 6}
      out={out}
      rows={rows.map((cells, i) => ({ cells, at: rowAt[i] }))}
      marks={rows.map((_, i) => ({ row: i, col: 3, at: diffAt + 8 + i * 6, color: gapOf(job, i).total === 0 ? MARK_OK : MARK_BAD }))}
    />
  );
};

// ── Lines and arrows ────────────────────────────────────────────────────────

/** A straight arrow, drawn from its tail on `at`. */
export const Arrow: React.FC<{ a: Pt; b: Pt; at: number; dur?: number; color?: string; width?: number; head?: number; both?: boolean; out?: number }> = ({
  a,
  b,
  at,
  dur = 14,
  color = INK,
  width = 2.6,
  head = 15,
  both = false,
  out,
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, dur);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const line: Pt[] = Array.from({ length: 41 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / 40, a[1] + ((b[1] - a[1]) * i) / 40]);
  const [sx, sy] = a;
  const [ex, ey] = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - o }}>
      <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={color} strokeWidth={width} />
      <path d={arrowHead(line, head, head * 0.52)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={ease(frame, at + dur - 4, 5)} />
      {both ? <path d={arrowHead([...line].reverse(), head, head * 0.52)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={ease(frame, at, 5)} /> : null}
    </svg>
  );
};

// ── The hero ────────────────────────────────────────────────────────────────

/** The kangaroo, as large as fits the box: pops in on `at`, bobs, fades on
 *  `out`. At 4K the art runs out of pixels past about 750px across. */
export const Hero: React.FC<{ at: number; out?: number; left: number; top: number; width: number; height: number }> = ({ at, out, left, top, width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, at, fps, 16);
  const o = out === undefined ? 0 : ease(frame, out, 12);
  if (!ILLUSTRATIONS || p <= 0.001 || o >= 1) return null;
  return (
    <Illustration
      video={VIDEO}
      id={HERO}
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        objectFit: "contain",
        opacity: Math.min(1, p) * (1 - o),
        transform: `translate(${(1 - p) * -40}px, ${bob(frame, 6, 100)}px)`,
      }}
    />
  );
};
