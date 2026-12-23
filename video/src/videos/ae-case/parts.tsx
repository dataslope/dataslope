import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Illustration } from "../../components/Illustration";
import { bob, ease, pop } from "../../components/motion";
import { OK, OK_INK } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, HAIRLINE, INK, INK_SOFT, note, PAPER, TABULAR } from "../../editorial/style";
import { type BadgeTone, badgeStyle, Ink } from "../../editorial/ui";
import { ds } from "../../theme/brand";
import { SANS } from "../../theme/fonts";
import { BEAR, dollars, ILLUSTRATIONS, INVOICED, INVOICED_ANNUAL, JUN, JUNE, type Kind, MAY, MONTHS, MRR, PEAK, type Piece, signed, VIDEO, WORDS } from "./data";

/**
 * Pieces the case needs beyond the shared editorial kit. The tables,
 * headings, highlighter and strike are the Data Analyst SQL videos'
 * (da-sql/parts.tsx), and the listing is this track's own
 * (ae-facts-and-grain/parts.tsx), so the case reads as one more part of the
 * track.
 *
 * What is local is the case's two charts, each drawn more than once in the
 * same place at the same scale, so that only the data changes between them:
 * - the year in dollars (YearAxis, InvoiceBars, RecurringLine): the invoices
 *   as bars and the recurring revenue as a line, on one dollar axis;
 * - June against May (Levels, Waterfall): two level lines, and four pieces
 *   that take one to the other.
 */
export { DataTable, Drift, Headline, lerp, Mark, MARK, MARK_BAD, MARK_OK, pulse, Strike, Svg, TableName, tableGeometry, X0, type Col } from "../da-sql/parts";
export { Caption, Line, Listing, listingHeight, listingWidth } from "../ae-facts-and-grain/parts";
export { Mono } from "../de-dimensional-modeling/parts";
export { OK, OK_INK };

/** The page's right margin. */
export const RIGHT = 1824;

/** A word on a tint of its hue: what became of a row. */
export const Chip: React.FC<{ tone: BadgeTone; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ tone, size = 26, style, children }) => (
  <span style={{ ...badgeStyle(tone, size), fontFamily: SANS, ...style }}>{children}</span>
);

const money: React.CSSProperties = { ...TABULAR, whiteSpace: "nowrap" };

/** Text centred on `x`, inked in on `at`. */
export const Centered: React.FC<{ x: number; y: number; at: number; out?: number; dim?: number; size?: number; color?: string; children: React.ReactNode }> = ({
  x,
  y,
  at,
  out,
  dim,
  size = 24,
  color = INK,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 12);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  const d = dim === undefined ? 0 : ease(frame, dim, 14) * 0.6;
  if (p <= 0 || o >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x - 200, width: 400, top: y, textAlign: "center", ...note(size, color), lineHeight: 1.2, whiteSpace: "nowrap", opacity: p * (1 - o) * (1 - d) }}>
      {children}
    </div>
  );
};

// ── The year, in dollars ─────────────────────────────────────────────────────

const YEAR = { x0: 230, x1: RIGHT, top: 262, base: 850, max: 140_000, ticks: [0, 50_000, 100_000], bar: 104 } as const;

/** Where a month and an amount fall, the same in every scene that draws it. */
export const useYear = () => {
  const { y } = useLayout();
  const [top, base] = [y(YEAR.top), y(YEAR.base)];
  const step = (YEAR.x1 - YEAR.x0) / MONTHS.length;
  return { base, step, xMid: (i: number) => YEAR.x0 + step * (i + 0.5), yOf: (v: number) => base - ((base - top) * v) / YEAR.max };
};

/** Where a note beside a bar starts, from the bar's middle. */
export const BESIDE = YEAR.bar / 2 + 16;

/** The one dollar axis: its amounts at the left, a rule across the whole
 *  chart at each, and the months. Whatever is drawn on it is read off it;
 *  `name` says what it counts when two things share it. */
export const YearAxis: React.FC<{ at: number; name?: string; out?: number; lit?: readonly number[]; litAt?: number }> = ({ at, name, out, lit = [], litAt = 0 }) => {
  const frame = useCurrentFrame();
  const c = useYear();
  const p = ease(frame, at, 18);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const l = ease(frame, litAt, 12);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - o }}>
      {name ? <div style={{ position: "absolute", left: 96, top: c.yOf(YEAR.max) - 18, ...note(24, INK), whiteSpace: "nowrap", opacity: p }}>{name}</div> : null}
      {YEAR.ticks.map((t) => (
        <React.Fragment key={t}>
          <div style={{ position: "absolute", left: YEAR.x0, width: (YEAR.x1 - YEAR.x0) * p, top: c.yOf(t) - 1, height: t ? 1 : 2, background: t ? `color-mix(in srgb, ${INK} 24%, transparent)` : INK }} />
          <div style={{ position: "absolute", left: 96, width: YEAR.x0 - 96 - 18, top: c.yOf(t) - 15, textAlign: "right", ...note(22, INK_SOFT), lineHeight: "30px", ...money, opacity: p }}>{dollars(t)}</div>
        </React.Fragment>
      ))}
      {MONTHS.map((m, i) => (
        <div key={m} style={{ position: "absolute", left: c.xMid(i) - 60, width: 120, top: c.base + 14, textAlign: "center", ...note(22, lit.includes(i) && l > 0.5 ? INK : INK_SOFT), opacity: ease(frame, at + 4 + i, 10) }}>
          {m}
        </div>
      ))}
    </div>
  );
};

/** What one invoice bar is painted: the money itself in the data blue, set
 *  back to gray once the recurring revenue is drawn over it. */
const GRAY_BAR = ds("gray", 300);
const GRAY_LIT = ds("gray", 500);

/** The invoices, one bar a month. `split` sets each bar's monthly plans back
 *  and leaves the annual plans' part in full blue; `gray` draws them all as
 *  the background to the line, `lit` picking months out of it. */
export const InvoiceBars: React.FC<{ at: number; step?: number; split?: number; gray?: boolean; lit?: Readonly<Record<number, number>>; out?: number }> = ({ at, step = 3, split, gray, lit = {}, out }) => {
  const frame = useCurrentFrame();
  const c = useYear();
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (frame < at || o >= 1) return null;
  const s = split === undefined ? 0 : ease(frame, split, 18);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - o }}>
      {INVOICED.map((v, i) => {
        const g = ease(frame, at + i * step, 20);
        if (g <= 0) return null;
        const x = c.xMid(i) - YEAR.bar / 2;
        const full = (c.base - c.yOf(v)) * g;
        const monthly = (c.base - c.yOf(v - INVOICED_ANNUAL[i])) * g;
        const on = lit[i] === undefined ? 0 : ease(frame, lit[i], 12);
        const fill = gray ? `color-mix(in srgb, ${GRAY_LIT} ${on * 100}%, ${GRAY_BAR})` : BAR;
        // The gap that opens as the annual part comes away from the monthly.
        const gap = 5 * s;
        // Whole until it splits, so no seam shows where the parts meet.
        if (s <= 0) return <rect key={i} x={x} width={YEAR.bar} y={c.base - full} height={full} fill={fill} />;
        return (
          <g key={i}>
            <rect x={x} width={YEAR.bar} y={c.base - full} height={Math.max(0, full - monthly - (monthly > 12 ? gap : 0))} fill={fill} />
            <rect x={x} width={YEAR.bar} y={c.base - monthly} height={monthly} fill={`color-mix(in srgb, ${BAR} ${100 - 66 * s}%, ${PAPER})`} />
          </g>
        );
      })}
    </svg>
  );
};

/** The recurring revenue on each month's last day, as a line over the bars. */
export const RecurringLine: React.FC<{ at: number; dur?: number; dots?: Readonly<Record<number, number>>; out?: number }> = ({ at, dur = 40, dots = {}, out }) => {
  const frame = useCurrentFrame();
  const c = useYear();
  const p = ease(frame, at, dur);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const pts = MRR.map((v, i) => [c.xMid(i), c.yOf(v)] as const);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - o }}>
      <path d={path} fill="none" stroke={PAPER} strokeWidth={11} strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} />
      <path d={path} fill="none" stroke={BAR} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
      {Object.entries(dots).map(([i, d]) => (
        <circle key={i} cx={pts[Number(i)][0]} cy={pts[Number(i)][1]} r={10 * ease(frame, d, 10)} fill={BAR} stroke={PAPER} strokeWidth={3} />
      ))}
    </svg>
  );
};

// ── June against May ─────────────────────────────────────────────────────────

/** The two waterfalls' shared geometry: one stands at the left, the other at
 *  the right, on the same two level lines. */
export const FALL = { left: 270, right: 1130, bar: 120, pitch: 156, june: 748, tall: 430, end: 884 } as const;

/** Dollars to pixels, the same for both waterfalls: the taller fills `tall`. */
export const useFall = () => {
  const { y, h } = useLayout();
  const june = y(FALL.june);
  const px = h(FALL.tall) / (PEAK - MRR[JUN]);
  return { px, yOf: (v: number) => june - (v - MRR[JUN]) * px, juneY: june, mayY: june - (MRR[MAY] - MRR[JUN]) * px };
};

/**
 * May's level and June's, as two lines a waterfall starts on and ends on.
 * They reach across the left waterfall first; from `acrossAt` they run on
 * under the right one, so the two charts share the same two lines. `only`
 * draws them under the right one alone, without their names.
 */
export const Levels: React.FC<{ at: number; juneAt?: number; acrossAt?: number; only?: "right"; out?: number }> = ({ at, juneAt = at, acrossAt, only, out }) => {
  const frame = useCurrentFrame();
  const f = useFall();
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (frame < at || o >= 1) return null;
  const across = acrossAt === undefined ? 0 : ease(frame, acrossAt, 26);
  const row = (name: string, v: number, from: number, y: number, dy: number) => {
    const p = ease(frame, from, 20);
    return (
      <React.Fragment key={name}>
        {only ? (
          <div style={{ position: "absolute", left: FALL.right - 40, width: (RIGHT - FALL.right + 40) * p, top: y - 1, height: 2, background: INK }} />
        ) : (
          <>
            <div style={{ position: "absolute", left: 96, width: (FALL.end - 96) * p + (RIGHT - FALL.end) * across, top: y - 1, height: 2, background: INK }} />
            <div style={{ position: "absolute", left: 96, top: y + dy, ...note(22, INK), lineHeight: "28px", ...money, opacity: p }}>
              {name} {dollars(v)}
            </div>
          </>
        )}
      </React.Fragment>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - o }}>
      {row("May", MRR[MAY], at, f.mayY, -36)}
      {row("June", MRR[JUN], juneAt, f.juneY, 14)}
    </div>
  );
};

const RISE = BAR;
const FALLING = ACCENT;
export const kindInk = (k: Kind) => (k === "started" || k === "up" ? BLUE_INK : ACCENT_INK);

/** A piece's part that is not what it looks like, drawn hatched: its share of
 *  the piece in dollars, from the end away from the level lines (`far`) or
 *  the end the piece arrives at. */
export type Hatch = { kind: Kind; amount: number; at: number };

/**
 * The four pieces from May to June, floating between the two level lines, in
 * one order with one scale wherever they are drawn: each piece starts at the
 * level the one before it left, and its word stands under the lines. `at`
 * cues each piece; `counts` sets how many rows are behind one.
 */
export const Waterfall: React.FC<{
  id: string;
  pieces: readonly Piece[];
  x: number;
  at: Record<Kind, number>;
  title?: React.ReactNode;
  titleAt?: number;
  wordsAt?: number;
  hatches?: readonly Hatch[];
  counts?: Partial<Record<Kind, { at: number; text: string }>>;
  dim?: number;
  out?: number;
}> = ({ id, pieces, x, at, title, titleAt = 0, wordsAt, hatches = [], counts = {}, dim, out }) => {
  const frame = useCurrentFrame();
  const { y } = useLayout();
  const f = useFall();
  const o = out === undefined ? 0 : ease(frame, out, 10);
  const d = dim === undefined ? 0 : ease(frame, dim, 14) * 0.6;
  if (o >= 1) return null;
  const xOf = (i: number) => x + i * FALL.pitch;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: (1 - o) * (1 - d) }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          {[RISE, FALLING].map((c, i) => (
            <pattern key={c} id={`${id}-hatch-${i}`} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={12} height={12} fill={PAPER} />
              <rect width={5} height={12} fill={`color-mix(in srgb, ${c} 55%, ${PAPER})`} />
            </pattern>
          ))}
        </defs>
        {pieces.map((p, i) => {
          const g = ease(frame, at[p.kind], 20);
          const next = pieces[i + 1];
          const up = p.change > 0;
          const [hi, lo] = [f.yOf(Math.max(p.from, p.to)), f.yOf(Math.min(p.from, p.to))];
          const hgt = (lo - hi) * g;
          const hatch = hatches.find((k) => k.kind === p.kind);
          const w = hatch === undefined ? 0 : ease(frame, hatch.at, 20);
          const hatched = hatch === undefined ? 0 : hatch.amount * f.px;
          // A stopped or started piece keeps its real part on the level line;
          // the discount is the part of "went down" that ends the piece.
          const hatchTop = p.kind === "down" ? lo - hatched : hi;
          return (
            <g key={p.kind}>
              {g > 0 ? <rect x={xOf(i)} width={FALL.bar} y={up ? lo - hgt : hi} height={hgt} fill={up ? RISE : FALLING} /> : null}
              {w > 0 ? (
                <g opacity={w}>
                  <rect x={xOf(i)} width={FALL.bar} y={hatchTop} height={hatched} fill={PAPER} />
                  <rect x={xOf(i) + 1.5} width={FALL.bar - 3} y={hatchTop + 1.5} height={hatched - 3} fill={`url(#${id}-hatch-${up ? 0 : 1})`} stroke={up ? RISE : FALLING} strokeWidth={3} />
                </g>
              ) : null}
              {next ? (
                <line
                  x1={xOf(i) + FALL.bar}
                  x2={xOf(i + 1)}
                  y1={f.yOf(p.to)}
                  y2={f.yOf(p.to)}
                  stroke={HAIRLINE}
                  strokeWidth={1.5}
                  opacity={Math.min(ease(frame, at[p.kind] + 12, 8), ease(frame, at[next.kind], 8))}
                />
              ) : null}
            </g>
          );
        })}
      </svg>
      {pieces.map((p, i) => {
        const mid = xOf(i) + FALL.bar / 2;
        const c = counts[p.kind];
        return (
          <React.Fragment key={p.kind}>
            <Centered x={mid} y={f.yOf(Math.max(p.from, p.to)) - 40} at={at[p.kind] + 8} size={26} color={kindInk(p.kind)}>
              <span style={TABULAR}>{signed(p.change)}</span>
            </Centered>
            <Centered x={mid} y={f.juneY + 14} at={wordsAt === undefined ? at[p.kind] : wordsAt + i * 3} size={24}>
              {WORDS[p.kind]}
            </Centered>
            {c ? (
              <Centered x={mid} y={f.juneY + 48} at={c.at} size={21} color={INK_SOFT}>
                {c.text}
              </Centered>
            ) : null}
          </React.Fragment>
        );
      })}
      {title ? (
        <Ink at={titleAt} dur={14} style={{ left: x, top: y(228), whiteSpace: "nowrap", ...note(28, INK) }}>
          {title}
        </Ink>
      ) : null}
    </div>
  );
};

/** The first, wrong reading of June, as said: under the left waterfall. */
export const FIRST_READING = "Customers are leaving fast, and sales is barely keeping up.";
export const READING_Y = 872;

/** The parts of the first waterfall that are the same seventy customers. */
export const switchedHatches = (at: number): Hatch[] => [
  { kind: "started", amount: JUNE.opened, at },
  { kind: "stopped", amount: JUNE.closed, at },
];

// ── The bear ─────────────────────────────────────────────────────────────────

/** The hero, `width` wide at its own aspect: it pops in on `at`, bobs gently,
 *  and fades on `out`. */
export const Bear: React.FC<{ at: number; out?: number; left: number; top: number; width: number }> = ({ at, out, left, top, width }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, at, fps, 16);
  const o = out === undefined ? 0 : ease(frame, out, 12);
  if (!ILLUSTRATIONS || frame < at || p <= 0.001 || o >= 1) return null;
  return (
    <Illustration
      video={VIDEO}
      id={BEAR.id}
      style={{
        position: "absolute",
        left,
        top,
        width,
        height: (width * BEAR.h) / BEAR.w,
        opacity: Math.min(1, p) * (1 - o),
        transform: `translateY(${bob(frame, 4, 110) + (1 - p) * 24}px)`,
      }}
    />
  );
};
