import React from "react";
import { useCurrentFrame } from "remotion";
import { arrowHead, type Cubic, cubicPath, sampleCubic } from "../../components/arrow";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, HAIRLINE, headline, HIGHLIGHT, INK, INK_SOFT, label, PAPER } from "../../editorial/style";
import { cellInk, cellInked, KEY_BAND, onTint, tinted, underLater, WRONG_BAND } from "../../editorial/tint";
import { Ink, type Pt } from "../../editorial/ui";
import { ds, inkOf } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import type { Cell } from "./data";

/**
 * Pieces this video needs beyond the shared editorial kit, copied from
 * WhyNormalization's kit.tsx (src/videos/why-normalization/) and extended: a
 * SQL listing set the way a magazine prints one, a database table drawn as
 * real rows and cells, Postgres's error box, its command tag, and the
 * foreign-key arrow. Every entity box and relationship line is the shared
 * ERD kit's (editorial/erd.tsx), not drawn here.
 */

// ── Page geometry, in the layout's coordinates (pass y through `y()`) ────────

/** Left edge of every figure. */
export const X0 = 120;
export const KICKER_Y = 112;
export const HEAD_Y = 150;
export const FIG_Y = 290;
/** Where a figure's first block (a listing, or a table) starts. */
export const BODY_Y = 346;
/** Where the flat table sits in Figs. 2 to 4, under the statement. */
export const TABLE_Y = 590;
/** The column to the right of the listing and the table: replies, errors
 *  and notes. The flat table ends at 951, its bracket just after. */
export const RIGHT_X = 1004;
/** Table heights before `h()`. */
export const HEAD_H = 52;
export const ROW_H = 62;

// ── Colors: inkOf (theme/brand.ts) and the editorial palette only ────────────

/** A cell marked for attention: the page's yellow, or a wash of the accent. */
export const MARK = HIGHLIGHT;
export const MARK_BAD = WRONG_BAND;
/** The foreign key and the key it points at share the data blue. */
export const KEY = BAR;
export const KEY_INK = BLUE_INK;
export const MARK_KEY = KEY_BAND;

/** The listing's tinted paper and the SQL token inks. */
export const LISTING_PAPER = ds("gray", 50);
const TOKEN_INK = {
  keyword: inkOf.purple,
  string: inkOf.green,
  number: inkOf.orange,
  comment: INK_SOFT,
  punct: INK_SOFT,
  name: INK,
} as const;
const KEYWORDS = new Set([
  "SELECT",
  "FROM",
  "WHERE",
  "UPDATE",
  "SET",
  "INSERT",
  "INTO",
  "VALUES",
  "DELETE",
  "JOIN",
  "USING",
  "ORDER",
  "BY",
  "AS",
  "ON",
  "AND",
]);
const TABLES = new Set([
  "orders_flat",
  "orders",
  "customers",
  "products",
  "students",
  "student_phones",
  "order_items_bad",
  "order_items",
  "orders_bad",
  "daily_sales_summary",
]);

type Token = { text: string; color: string; weight?: number };

/** A small SQL tokenizer: enough for a few printed statements. */
export const tokenize = (line: string): Token[] => {
  const out: Token[] = [];
  for (const m of line.matchAll(/(--.*$)|('(?:[^']|'')*')|(\d+)|([A-Za-z_]\w*)|(\s+)|(.)/g)) {
    const [text, comment, str, num, word] = m;
    if (comment) out.push({ text, color: TOKEN_INK.comment });
    else if (str) out.push({ text, color: TOKEN_INK.string });
    else if (num) out.push({ text, color: TOKEN_INK.number });
    else if (word && KEYWORDS.has(word)) out.push({ text, color: TOKEN_INK.keyword, weight: 500 });
    else if (word && TABLES.has(word)) out.push({ text, color: TOKEN_INK.name, weight: 500 });
    else if (word) out.push({ text, color: TOKEN_INK.name });
    else out.push({ text, color: TOKEN_INK.punct });
  }
  return out;
};

/** One line of SQL, colored. */
export const Code: React.FC<{
  line: string;
  size?: number;
  /** How far a mark covers the characters from `from` to `to` (0 to 1): they turn black with it. */
  marked?: (from: number, to: number) => number;
}> = ({ line, size, marked = () => 0 }) => {
  const tokens = tokenize(line);
  const start = (i: number) => tokens.slice(0, i).reduce((sum, t) => sum + t.text.length, 0);
  return (
    <span style={{ fontFamily: MONO, fontSize: size, whiteSpace: "pre", fontVariantLigatures: "none" }}>
      {tokens.map((t, i) => (
        <span key={i} style={{ color: onTint(t.color, marked(start(i), start(i) + t.text.length)), fontWeight: t.weight ?? 400 }}>
          {t.text}
        </span>
      ))}
    </span>
  );
};

// ── The printed listing ──────────────────────────────────────────────────────

/** A wash behind a listing line; `from` and `to` (character offsets) mark
 *  only that span of it, such as one comparison in a WHERE. */
export type LineMark = { line: number; at: number; out?: number; color?: string; from?: number; to?: number };

export type ListingGeometry = { size: number; lineH: number; padY: number; gutter: number };
export const listingGeometry = (size: number): ListingGeometry => ({
  size,
  lineH: Math.round(size * 1.82),
  padY: Math.round(size * 0.72),
  gutter: Math.round(size * 2.1),
});

/** The full height of a listing of `lines` lines. */
export const listingHeight = (lines: number, size: number) => {
  const g = listingGeometry(size);
  return g.padY * 2 + lines * g.lineH;
};

/**
 * A printed SQL listing: tinted paper between a rule above and a hairline
 * below, line numbers in the soft ink. `top` is a page y (through `y()`).
 */
export const Listing: React.FC<{
  lines: readonly string[];
  x: number;
  top: number;
  width: number;
  size?: number;
  at: number;
  lineAt: readonly number[];
  marks?: readonly LineMark[];
  out?: number;
  dim?: number;
}> = ({ lines, x, top, width, size = 28, at, lineAt, marks = [], out, dim }) => {
  const frame = useCurrentFrame();
  const g = listingGeometry(size);
  const p = ease(frame, at, 16);
  const gone = out === undefined ? 0 : ease(frame, out, 12);
  const dimmed = dim === undefined ? 0 : ease(frame, dim, 14) * 0.6;
  if (p <= 0 || gone >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top,
        width,
        height: listingHeight(lines.length, size),
        opacity: (1 - gone) * (1 - dimmed),
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: LISTING_PAPER,
          clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
          borderTop: `2px solid ${INK}`,
          borderBottom: `1px solid ${HAIRLINE}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: g.gutter,
          top: g.padY - 6,
          bottom: g.padY - 6,
          width: 1,
          background: HAIRLINE,
          opacity: p,
        }}
      />
      {marks.map((m, i) => {
        const w = ease(frame, m.at, 12);
        const o = m.out === undefined ? 0 : ease(frame, m.out, 10);
        if (w <= 0 || o >= 1) return null;
        const start = m.from ?? 0;
        const chars = (m.to ?? lines[m.line].length) - start;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              // In em of the code's own size, so it spans the characters.
              left: `calc(${g.gutter}px + ${0.42 + start * 0.6}em)`,
              top: g.padY + m.line * g.lineH + g.lineH * 0.12,
              height: g.lineH * 0.76,
              width: `${(chars * 0.6 + 0.7) * w}em`,
              fontSize: size,
              background: m.color ?? MARK,
              opacity: 1 - o,
            }}
          />
        );
      })}
      {lines.map((line, i) => (
        <React.Fragment key={i}>
          {line ? (
            <div
              style={{
                position: "absolute",
                left: 0,
                width: g.gutter - size * 0.5,
                top: g.padY + i * g.lineH,
                height: g.lineH,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                fontFamily: MONO,
                fontSize: Math.max(22, Math.round(size * 0.72)),
                color: INK_SOFT,
                opacity: ease(frame, lineAt[i] - 4, 10),
              }}
            >
              {i + 1}
            </div>
          ) : null}
          <Ink
            at={lineAt[i]}
            dur={14}
            style={{
              left: g.gutter + size * 0.77,
              top: g.padY + i * g.lineH,
              height: g.lineH,
              display: "flex",
              alignItems: "center",
            }}
          >
            <Code
              line={line}
              size={size}
              marked={(a, b) => tinted(frame, marks.filter((m) => m.line === i && a >= (m.from ?? 0) && b <= (m.to ?? line.length)))}
            />
          </Ink>
        </React.Fragment>
      ))}
    </div>
  );
};

// ── Figure labels and inline code ────────────────────────────────────────────

/** "Fig. 2" and a title that may hold code: the shared FigLabel, widened. */
export const Fig: React.FC<{ n: string; at: number; out?: number; x?: number; y: number; children: React.ReactNode }> = ({
  n,
  at,
  out,
  x = X0,
  y,
  children,
}) => (
  <Ink at={at} out={out} style={{ left: x, top: y, whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: 12 }}>
    <span style={{ ...label(24, ACCENT_INK), fontWeight: 500 }}>Fig. {n}</span>
    <span style={{ ...label(24, INK), fontWeight: 500 }}>{children}</span>
  </Ink>
);

/** Code set inside running text or a label, at the text's own size. */
export const Mono: React.FC<{ children: string; color?: string; weight?: number }> = ({ children, color, weight }) => (
  <span style={{ fontFamily: MONO, fontSize: "max(22px, 0.94em)", fontWeight: weight ?? 500, color }}>{children}</span>
);

// ── The headline ─────────────────────────────────────────────────────────────

/**
 * A part's kicker over a two-ink headline: the lead in roman on `at`, the turn
 * in italic on `turnAt`, following it on the same line, and an accent
 * underline under the turn that draws when the narration reaches it. The
 * underline is sized in em and to the words, so it fits them in any face.
 */
export const Headline: React.FC<{
  kicker: string;
  lead: string;
  turn: string;
  at: number;
  turnAt?: number;
  underlineAt: number;
  size?: number;
  out?: number;
  /** The turn names something wrong: its underline is red, and blue otherwise. */
  bad?: boolean;
}> = ({ kicker, lead, turn, at, turnAt, underlineAt, size = 80, out, bad = false }) => {
  const frame = useCurrentFrame();
  const { y } = useLayout();
  return (
    <>
      <Ink at={at - 4} dur={14} out={out} style={{ left: X0 + 2, top: y(KICKER_Y) }}>
        <span style={label(26, ACCENT_INK)}>{kicker}</span>
      </Ink>
      <div
        style={{
          position: "absolute",
          left: X0 - 4,
          top: y(HEAD_Y),
          display: "flex",
          gap: "0.24em",
          whiteSpace: "nowrap",
          ...headline(size),
        }}
      >
        <Ink at={at} dur={22} out={out} style={{ position: "relative" }}>
          {lead}
        </Ink>
        <Ink at={turnAt ?? at + 4} dur={20} out={out} style={{ position: "relative", ...headline(size, true), color: INK }}>
          <span style={{ position: "relative" }}>
            {turn}
            <svg
              viewBox="0 0 400 30"
              style={{
                position: "absolute",
                left: -4,
                top: "1.0em",
                width: "calc(100% + 8px)",
                height: "auto",
                overflow: "visible",
              }}
            >
              <path
                d="M4,16 C90,8 220,6 394,13"
                fill="none"
                stroke={bad ? ACCENT : BAR}
                strokeWidth={5}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={`${ease(frame, underlineAt - 2, 14)} 1`}
                opacity={frame >= underlineAt - 2 ? 1 : 0}
              />
            </svg>
          </span>
        </Ink>
      </div>
    </>
  );
};

// ── The database table ───────────────────────────────────────────────────────

/** Column titles and values: JetBrains Mono, as a SQL client sets them. */
export const HEAD_SIZE = 22;
export const BODY_SIZE = 26;
/** Room on each side of a cell's text, in px. */
const PAD = 20;
/** JetBrains Mono's advance, in em: every glyph is this wide. */
const ADVANCE = 0.6;

const shown = (v: Cell) => (v === null ? "null" : v);

export type TableGeometry = {
  x: number;
  top: number;
  widths: number[];
  /** Left edge of each column. */
  xs: number[];
  width: number;
  headH: number;
  rowH: number;
  rowTop: (i: number) => number;
  rowMid: (i: number) => number;
  /** Where the bottom rule sits with `rows` full rows. */
  bottom: (rows: number) => number;
};

/**
 * Where a table's columns and rows fall. Each column is as wide as its title
 * or its longest value (counting `extra` values a cell will change to), in
 * the monospace advance, plus padding. `top`, `headH` and `rowH` are already
 * page values (through `y()` and `h()`).
 */
export const tableGeometry = ({
  x,
  top,
  cols,
  rows,
  extra = [],
  headH,
  rowH,
}: {
  x: number;
  top: number;
  cols: readonly string[];
  rows: readonly (readonly Cell[])[];
  extra?: readonly (readonly Cell[])[];
  headH: number;
  rowH: number;
}): TableGeometry => {
  const all = [...rows, ...extra];
  const widths = cols.map((c, i) =>
    Math.ceil(
      Math.max(c.length * ADVANCE * HEAD_SIZE, ...all.map((r) => shown(r[i] ?? "").length * ADVANCE * BODY_SIZE)) +
        2 * PAD,
    ),
  );
  const xs = widths.map((_, i) => x + widths.slice(0, i).reduce((a, b) => a + b, 0));
  const width = widths.reduce((a, b) => a + b, 0);
  const rowTop = (i: number) => top + headH + i * rowH;
  return {
    x,
    top,
    widths,
    xs,
    width,
    headH,
    rowH,
    rowTop,
    rowMid: (i) => rowTop(i) + rowH / 2,
    bottom: (n) => rowTop(n),
  };
};

export type TableRow = {
  cells: readonly Cell[];
  /** When the row inks in. */
  at: number;
  /** A row Postgres refused: drawn inside a dashed outline. */
  ghost?: boolean;
  /** The row opens up as it inks in, pushing the bottom rule down. */
  grow?: boolean;
  strikeAt?: number;
  dimAt?: number;
  /** The row fades and closes up (only ever the last rows). */
  collapseAt?: number;
};
/** A highlighter stroke behind one cell's text. */
export type CellMark = { row: number; col: number; at: number; out?: number; color?: string };
/** A wash behind a whole row. */
export type RowBand = { row: number; at: number; out?: number; color?: string };
/** A cell whose value changes: the old one fades and the new one inks in. */
export type CellSwap = { row: number; col: number; at: number; value: string; color?: string };

/** A soft left-to-right wipe for inline text, the Ink reveal's mask. */
const wipe = (p: number): React.CSSProperties => {
  if (p >= 1) return {};
  const edge = p * 130 - 15;
  const mask = `linear-gradient(90deg, ${INK} ${edge - 18}%, transparent ${edge + 4}%)`;
  return { WebkitMaskImage: mask, maskImage: mask, filter: `blur(${(1 - p) * 1.4}px)` };
};

const CellText: React.FC<{
  value: Cell;
  color: string;
  marks: readonly CellMark[];
  bands: readonly RowBand[];
  swap?: CellSwap;
}> = ({ value, color, marks, bands, swap }) => {
  const frame = useCurrentFrame();
  const swapped = swap !== undefined && frame >= swap.at;
  const text = swapped ? swap.value : shown(value);
  const fade = swap !== undefined && !swapped ? 1 - ease(frame, swap.at - 6, 6) : 1;
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {/* Later marks paint over earlier ones: a read, then a verdict. */}
      {marks.map((mark, k) => {
        const w = ease(frame, mark.at, 12);
        const gone = mark.out === undefined ? 0 : ease(frame, mark.out, 10);
        if (w <= 0 || gone >= 1) return null;
        return (
          <span
            key={k}
            style={{
              position: "absolute",
              inset: "0.02em -0.28em",
              background: mark.color ?? MARK,
              clipPath: `inset(0 ${(1 - w) * 100}% 0 0)`,
              opacity: (1 - gone) * underLater(frame, marks, k),
            }}
          />
        );
      })}
      <span
        style={{
          position: "relative",
          display: "inline-block",
          // Room for descenders under the wipe's mask.
          padding: "0.12em 0.1em",
          margin: "-0.12em -0.1em",
          color: cellInk(frame, swapped ? (swap?.color ?? color) : color, marks, tinted(frame, bands)),
          ...cellInked(marks),
          opacity: fade,
          ...(swapped ? wipe(ease(frame, swap.at, 14)) : {}),
        }}
      >
        {text}
      </span>
    </span>
  );
};

/**
 * A database table as a SQL client prints it, drawn as real rows and cells:
 * a rule above, the column titles, a hairline, the rows, a rule below.
 */
export const DbTable: React.FC<{
  g: TableGeometry;
  cols: readonly string[];
  rows: readonly TableRow[];
  at: number;
  /** Columns of integers, set flush right. */
  numeric?: readonly number[];
  /** A column's values in their own ink (the keys, in the data blue). */
  colInk?: Readonly<Record<number, string>>;
  marks?: readonly CellMark[];
  bands?: readonly RowBand[];
  swaps?: readonly CellSwap[];
}> = ({ g, cols, rows, at, numeric = [], colInk = {}, marks = [], bands = [], swaps = [] }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 16);
  if (p <= 0) return null;

  const heights = rows.map(
    (r) =>
      g.rowH *
      (r.grow ? ease(frame, r.at - 4, 12) : 1) *
      // The text fades first (below), then the row closes, so nothing spills
      // past the rule while it shrinks.
      (r.collapseAt === undefined ? 1 : 1 - ease(frame, r.collapseAt + 4, 12)),
  );
  const tops = heights.map((_, i) => g.top + g.headH + heights.slice(0, i).reduce((a, b) => a + b, 0));
  const bottom = g.top + g.headH + heights.reduce((a, b) => a + b, 0);
  const align = (j: number) => (numeric.includes(j) ? "right" : "left");
  const cellBox = (j: number): React.CSSProperties => ({
    width: g.widths[j],
    flex: "none",
    padding: `0 ${PAD}px`,
    boxSizing: "border-box",
    textAlign: align(j),
    whiteSpace: "pre",
  });

  return (
    <>
      {/* Rules: a full one above, a hairline under the titles, one below. */}
      <div style={{ position: "absolute", left: g.x, top: g.top, width: g.width * p, height: 2, background: INK }} />
      <div
        style={{
          position: "absolute",
          left: g.x,
          top: g.top + g.headH - 1,
          width: g.width * p,
          height: 1,
          background: HAIRLINE,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: g.x,
          top: bottom - 1,
          width: g.width * p,
          height: 1.5,
          background: INK,
        }}
      />
      <Ink
        at={at + 2}
        dur={14}
        style={{ left: g.x, top: g.top, width: g.width, height: g.headH, display: "flex", alignItems: "center" }}
      >
        {cols.map((c, j) => (
          <div
            key={c}
            style={{ ...cellBox(j), fontFamily: MONO, fontSize: HEAD_SIZE, fontWeight: 500, color: INK_SOFT }}
          >
            {c}
          </div>
        ))}
      </Ink>

      {rows.map((r, i) => {
        const hgt = heights[i];
        if (hgt < 0.5) return null;
        const top = tops[i];
        const collapse = r.collapseAt === undefined ? 0 : ease(frame, r.collapseAt, 6);
        const dim = r.dimAt === undefined ? 0 : ease(frame, r.dimAt, 12) * 0.5;
        const strike = r.strikeAt === undefined ? 0 : ease(frame, r.strikeAt, 12);
        const shownAt = ease(frame, r.at - 2, 10);
        return (
          <React.Fragment key={i}>
            {bands
              .filter((b) => b.row === i)
              .map((b, k) => {
                const w = ease(frame, b.at, 14);
                const o = b.out === undefined ? 0 : ease(frame, b.out, 10);
                if (w <= 0 || o >= 1) return null;
                return (
                  <div
                    key={k}
                    style={{
                      position: "absolute",
                      left: g.x,
                      top: top + 4,
                      width: g.width * w,
                      height: Math.max(0, hgt - 8),
                      background: b.color ?? MARK,
                      opacity: (1 - o) * (1 - collapse),
                    }}
                  />
                );
              })}
            {i > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: g.x,
                  top,
                  width: g.width,
                  height: 1,
                  background: `color-mix(in srgb, ${INK} 16%, transparent)`,
                  opacity: shownAt * (1 - collapse),
                }}
              />
            ) : null}
            {r.ghost ? (
              <div
                style={{
                  position: "absolute",
                  left: g.x + 2,
                  top: top + 5,
                  width: g.width - 4,
                  height: Math.max(0, hgt - 10),
                  boxSizing: "border-box",
                  border: `2px dashed ${ACCENT}`,
                  opacity: shownAt * (1 - dim),
                }}
              />
            ) : null}
            <Ink
              at={r.at}
              dur={14}
              style={{
                left: g.x,
                top,
                width: g.width,
                height: hgt,
                display: "flex",
                alignItems: "center",
                fontFamily: MONO,
                fontSize: BODY_SIZE,
                opacity: (1 - collapse) * (1 - dim),
              }}
            >
              {r.cells.map((v, j) => (
                <div key={j} style={cellBox(j)}>
                  <CellText
                    value={v}
                    color={v === null ? INK_SOFT : (colInk[j] ?? INK)}
                    marks={marks.filter((m) => m.row === i && m.col === j)}
                    bands={bands.filter((b) => b.row === i)}
                    swap={swaps.find((s) => s.row === i && s.col === j)}
                  />
                </div>
              ))}
            </Ink>
            {strike > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: g.x + PAD / 2,
                  top: top + hgt / 2 - 1.5,
                  width: (g.width - PAD) * strike,
                  height: 3,
                  borderRadius: 2,
                  background: ACCENT,
                  opacity: 1 - collapse,
                }}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

// ── Postgres's answers ───────────────────────────────────────────────────────

/** An error as psql prints it: the ERROR line, then its DETAIL. */
export const ErrorBox: React.FC<{
  x: number;
  top: number;
  width: number;
  at: number;
  message: string;
  detail?: string | null;
  out?: number;
}> = ({ x, top, width, at, message, detail, out }) => (
  <Ink at={at} dur={16} out={out} style={{ left: x, top, width }}>
    <div
      style={{
        borderLeft: `4px solid ${ACCENT}`,
        background: `color-mix(in srgb, ${ACCENT} 9%, ${PAPER})`,
        padding: "16px 22px 18px",
        fontFamily: MONO,
        fontSize: 24,
        lineHeight: 1.5,
        whiteSpace: "pre-wrap",
        color: INK,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div>
        <span style={{ color: ACCENT_INK, fontWeight: 500 }}>ERROR:</span>
        {"  "}
        <Unbroken text={message} />
      </div>
      {detail ? (
        <div style={{ color: INK_SOFT }}>
          <span style={{ fontWeight: 500 }}>DETAIL:</span>
          {"  "}
          <Unbroken text={detail} />
        </div>
      ) : null}
    </div>
  </Ink>
);

/**
 * Text that may wrap only at its spaces: a hyphenated word ("not-null",
 * "555-1000)") is kept whole, where the browser would break after its hyphen.
 */
const Unbroken: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\S*-\S*)/).map((part, i) =>
      i % 2 ? (
        <span key={i} style={{ whiteSpace: "nowrap" }}>
          {part}
        </span>
      ) : (
        part
      ),
    )}
  </>
);

// ── Marks drawn on the page ──────────────────────────────────────────────────

/** A square bracket on the right of some rows, opening toward them. */
export const Bracket: React.FC<{ x: number; y0: number; y1: number; at: number; out?: number; color?: string }> = ({
  x,
  y0,
  y1,
  at,
  out,
  color = ACCENT,
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 14);
  const gone = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || gone >= 1) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - gone }}>
      <path
        d={`M${x},${y0} H${x + 12} V${y1} H${x}`}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={`${p} 1`}
      />
    </svg>
  );
};

/**
 * A foreign key's pointer: a curve from a row of one table to the row of the
 * other that it names, drawn from its tail, with an arrowhead on arrival.
 */
export const KeyArrow: React.FC<{ from: Pt; to: Pt; at: number; out?: number; color?: string }> = ({
  from,
  to,
  at,
  out,
  color = KEY,
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 16);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const [fx, fy] = from;
  const [tx, ty] = to;
  const bend = (tx - fx) * 0.5;
  const head = 13;
  const curve: Cubic = [from, [fx + bend, fy], [tx - head - bend, ty], to];
  const line = sampleCubic(curve);
  // The head follows the last 13 px of the curve (components/arrow.ts), and
  // the line stops a pixel inside its base, so the filled head covers its end.
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - o }}>
      <circle cx={fx} cy={fy} r={4} fill={color} />
      <path
        d={cubicPath(curve)}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        pathLength={1}
        strokeDasharray={`${p} 1`}
      />
      <path d={arrowHead(line, head, 7)} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" opacity={ease(frame, at + 12, 5)} />
    </svg>
  );
};
