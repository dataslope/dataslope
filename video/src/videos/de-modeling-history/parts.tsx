import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Illustration } from "../../components/Illustration";
import { bob, ease, pop } from "../../components/motion";
import { HAIRLINE, INK, INK_SOFT, label } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { ds, inkOf } from "../../theme/brand";
import { KEY_BAND, type LineBand, underBands } from "../../editorial/tint";
import { MONO } from "../../theme/fonts";
import { LISTING_PAPER, MARK } from "../da-sql/parts";
import { ILLUSTRATIONS, VIDEO } from "./data";

/**
 * Pieces this video needs beyond the shared editorial kit, the interview kit
 * (editorial/interview.tsx) and the ERD kit (editorial/erd.tsx). The result
 * tables, marks, strikes and arrows are the Data Analyst SQL videos'
 * (da-sql/parts.tsx, and the column and geometry helpers from
 * da-advanced-sql/parts.tsx), re-exported the way ds-sql/parts.tsx does, so
 * the series' SQL figures look like one family. What is local:
 *
 * - the listing, copied from da-sql's with a wider keyword set: a modeling
 *   video prints UPDATE, INSERT, CREATE and ON CONFLICT, which da-sql's
 *   tokenizer set in plain ink (the shared kit would want these keywords;
 *   see the report);
 * - the two cities' inks, the spot illustration and `lineOf`.
 */
export {
  DataTable,
  Drift,
  ElbowArrow,
  Headline,
  KeyArrow,
  Kicker,
  Mark,
  MARK,
  MARK_BAD,
  MARK_KEY,
  MARK_OK,
  Mono,
  OK,
  OK_INK,
  pulse,
  Strike,
  Svg,
  TableName,
  Tag,
  X0,
  type Col,
  type TableGeometry,
} from "../da-sql/parts";
export { colsOf, geoOf, rowsAt } from "../da-advanced-sql/parts";

/** A result's named columns only, in the order given: for a table whose other
 *  columns the page never speaks of. */
export const pick = <T extends { cols: readonly string[]; rows: readonly (readonly string[])[] }>(t: T, names: readonly string[]) => {
  const at = names.map((name) => {
    const j = t.cols.indexOf(name);
    if (j < 0) throw new Error(`no column ${name}`);
    return j;
  });
  return { cols: [...names], rows: t.rows.map((r) => at.map((j) => r[j])) };
};

/**
 * Code inside a line of type: the interview kit's QMono, but at 0.92em, so
 * it stays within the 12% a line's sizes may differ by (README, "One line,
 * one size, one family"); never under 19px.
 */
export const QMono: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ fontFamily: MONO, fontSize: "max(22px, 0.92em)", fontStyle: "normal", fontWeight: 500, fontVariantLigatures: "none", wordSpacing: "-0.3em" }}>
    {children}
  </span>
);

/** Two versions of one customer are both data: Boston in the brand blue,
 *  Austin in teal, a category hue with no meaning of its own. */
export const BOSTON = ds("blue", 500);
export const BOSTON_INK = inkOf.blue;
export const BOSTON_WASH = KEY_BAND;
export const AUSTIN = ds("teal", 500);
export const AUSTIN_INK = inkOf.teal;
export const AUSTIN_WASH = `color-mix(in srgb, ${ds("teal", 500)} 16%, transparent)`;

/**
 * The index of the listing line that holds `text`. A highlight finds its line
 * by what the line says, not by a number, so a reworded query fails the
 * render instead of marking the wrong line.
 */
export const lineOf = (lines: readonly string[], text: string): number => {
  const i = lines.findIndex((l) => l.includes(text));
  if (i < 0) throw new Error(`no listing line holds ${JSON.stringify(text)}`);
  return i;
};

// ── The SQL listing ──────────────────────────────────────────────────────────

const TOKEN_INK = {
  keyword: inkOf.purple,
  string: inkOf.green,
  number: inkOf.orange,
  punct: INK_SOFT,
  name: INK,
} as const;
const KEYWORDS = new Set(
  (
    "SELECT FROM WHERE GROUP BY HAVING ORDER LIMIT JOIN LEFT INNER CROSS ON AND OR NOT IN IS NULL AS WITH DISTINCT " +
    "CASE WHEN THEN ELSE END DESC ASC OVER PARTITION DATE VALUES QUALIFY BETWEEN USING TIMESTAMP INTERVAL " +
    "UPDATE SET INSERT INTO CREATE TABLE ALTER ADD COLUMN CONFLICT DO NOTHING DELETE COUNT SUM ROW_NUMBER EXISTS EXCEPT"
  ).split(" "),
);
/** Boolean literals, which the listings write in lower case. */
const LITERALS = new Set(["true", "false"]);
const TABLES = new Set([
  "dim_customer",
  "fact_orders",
  "customer_t1",
  "customer_t3",
  "staged_orders",
  "order_events",
  "order_snapshot",
  "order_promotion_bridge",
  "dim_promotion",
  "dim_date",
  "fact_shipments",
  "fact_order_lines",
  "attendance",
  "customer",
  "customer_history",
]);

type Token = { text: string; color: string; weight?: number };

const tokenize = (line: string): Token[] => {
  const out: Token[] = [];
  for (const m of line.matchAll(/(--.*$)|('(?:[^']|'')*')|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(\s+)|(.)/g)) {
    const [text, comment, str, num, word] = m;
    if (comment) out.push({ text, color: INK_SOFT });
    else if (str) out.push({ text, color: TOKEN_INK.string });
    else if (num) out.push({ text, color: TOKEN_INK.number });
    else if (word && KEYWORDS.has(word)) out.push({ text, color: TOKEN_INK.keyword, weight: 500 });
    else if (word && LITERALS.has(word)) out.push({ text, color: TOKEN_INK.number });
    else if (word && TABLES.has(word)) out.push({ text, color: TOKEN_INK.name, weight: 500 });
    else if (word) out.push({ text, color: TOKEN_INK.name });
    else out.push({ text, color: TOKEN_INK.punct });
  }
  return out;
};

/** One line of SQL, colored: black where a mark covers it. */
export const Code: React.FC<{ line: string; size?: number; marks?: readonly LineBand[] }> = ({ line, size, marks = [] }) => (
  <span style={{ fontFamily: MONO, fontSize: size, whiteSpace: "pre", fontVariantLigatures: "none" }}>
    {underBands(useCurrentFrame(), line, tokenize(line), marks).map((t, i) => (
      <span key={i} style={{ color: t.color, fontWeight: t.weight ?? 400 }}>
        {t.text}
      </span>
    ))}
  </span>
);

const listingGeometry = (size: number) => ({
  lineH: Math.round(size * 1.8),
  padY: Math.round(size * 0.66),
  padX: Math.round(size * 0.8),
});

/** The full height of a listing of `lines` lines. */
export const listingHeight = (lines: number, size: number) => {
  const g = listingGeometry(size);
  return g.padY * 2 + lines * g.lineH;
};

/** The width a listing needs for its longest line. */
export const listingWidth = (lines: readonly string[], size: number) =>
  Math.ceil(Math.max(...lines.map((l) => l.length)) * 0.6 * size + 2 * listingGeometry(size).padX + 8);

/**
 * A printed SQL listing: tinted paper between a rule above and a hairline
 * below. Each line inks in on its own cue; `marks` lay a band under a line
 * (find it with `lineOf`), `dim` sets the listing back. Copied from
 * da-sql/parts.tsx; the tokenizer differs, and two things are local:
 * `fades` set one line back (a clause the narration has stopped counting)
 * and bring it back on `out`; `swaps` re-ink one line as new text, so a
 * listing can become the query whose result sits beside it.
 */
export const Listing: React.FC<{
  lines: readonly string[];
  x: number;
  top: number;
  width: number;
  size?: number;
  at: number;
  lineAt?: readonly number[];
  marks?: readonly { line: number; at: number; out?: number; color?: string }[];
  /** A line set back to `to` (0.3 by default) on `at`, and back on `out`. */
  fades?: readonly { line: number; at: number; out?: number; to?: number }[];
  /** A line re-inked as `text` on `at`. */
  swaps?: readonly { line: number; at: number; text: string }[];
  dim?: number;
  out?: number;
  /** A small title over the listing's top rule. */
  title?: React.ReactNode;
}> = ({ lines, x, top, width, size = 24, at, lineAt, marks = [], fades = [], swaps = [], dim, out, title }) => {
  const frame = useCurrentFrame();
  const g = listingGeometry(size);
  const p = ease(frame, at, 16);
  const d = dim === undefined ? 0 : ease(frame, dim, 14) * 0.55;
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top, width, height: listingHeight(lines.length, size), opacity: (1 - d) * (1 - o) }}>
      {title ? (
        <div style={{ position: "absolute", left: 0, bottom: "100%", paddingBottom: 8, whiteSpace: "nowrap", ...label(22, INK_SOFT), opacity: p }}>{title}</div>
      ) : null}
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
      {marks.map((m, i) => {
        const w = ease(frame, m.at, 12);
        const mo = m.out === undefined ? 0 : ease(frame, m.out, 10);
        if (w <= 0 || mo >= 1) return null;
        // A mark laid after a swap measures the line's new text.
        const text = swaps.find((sw) => sw.line === m.line && m.at >= sw.at)?.text ?? lines[m.line];
        const indent = text.length - text.trimStart().length;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: g.padX - size * 0.2 + indent * 0.6 * size,
              top: g.padY + m.line * g.lineH + g.lineH * 0.12,
              height: g.lineH * 0.76,
              width: `${((text.length - indent) * 0.6 + 0.4) * w}em`,
              fontSize: size,
              background: m.color ?? MARK,
              opacity: 1 - mo,
            }}
          />
        );
      })}
      {lines.map((line, i) => {
        const fade = fades
          .filter((f) => f.line === i)
          .reduce((o, f) => o * (1 - (1 - (f.to ?? 0.3)) * ease(frame, f.at, 12) * (f.out === undefined ? 1 : 1 - ease(frame, f.out, 12))), 1);
        const swap = swaps.find((sw) => sw.line === i);
        const lineStyle: React.CSSProperties = { left: g.padX, top: g.padY + i * g.lineH, height: g.lineH, display: "flex", alignItems: "center", opacity: fade };
        return (
          <React.Fragment key={i}>
            <Ink at={lineAt?.[i] ?? at + 4 + i * 3} dur={14} out={swap?.at} outDur={8} style={lineStyle}>
              <Code line={line} size={size} marks={marks.filter((m) => m.line === i)} />
            </Ink>
            {swap ? (
              <Ink at={swap.at + 4} dur={14} style={lineStyle}>
                <Code line={swap.text} size={size} marks={marks.filter((m) => m.line === i)} />
              </Ink>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** A watercolor spot from illustrations.json: it pops in on `at`, bobs
 *  gently, and fades on `out`. */
export const Spot: React.FC<{
  id: string;
  /** Another video's folder, for art the series shares. */
  video?: string;
  at: number;
  out?: number;
  dim?: number;
  left: number;
  top: number;
  width: number;
  height: number;
}> = ({ id, video = VIDEO, at, out, dim, left, top, width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, at, fps, 16);
  const o = out === undefined ? 0 : ease(frame, out, 12);
  const d = dim === undefined ? 0 : ease(frame, dim, 20) * 0.6;
  if ((video === VIDEO && !ILLUSTRATIONS) || p <= 0.001 || o >= 1) return null;
  return (
    <Illustration
      video={video}
      id={id}
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        opacity: Math.min(1, p) * (1 - o) * (1 - d),
        transform: `translateY(${bob(frame, 5, 110) + (1 - p) * 30}px)`,
      }}
    />
  );
};
