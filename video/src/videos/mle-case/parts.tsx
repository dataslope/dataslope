import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { arrowHead, roundedPolyline, type Pt } from "../../components/arrow";
import { Illustration } from "../../components/Illustration";
import { bob, drift, ease, pop } from "../../components/motion";
import { OK, OK_INK } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, HAIRLINE, headline, HIGHLIGHT, INK, INK_SOFT, label, note, PAPER, svgText, TABULAR } from "../../editorial/style";
import { type LineBand, onTint, underBands, RIGHT_BAND, WRONG_BAND } from "../../editorial/tint";
import { Ink } from "../../editorial/ui";
import { ds, inkOf } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { ILLUSTRATIONS, VIDEO, type Scan } from "./data";

/**
 * Pieces this video needs beyond the editorial kit. The page furniture
 * (Drift, Kicker, Headline, Mark, Fade, Line, Arrow, Cell) and the Python
 * colors are mle-coding/parts.tsx's, copied rather than imported so this
 * video does not move when that one is revised. What is local: `Script`, the
 * one listing the whole case is about, which always stands in the same place
 * with its lines in the same rows, so a change is found by eye; `Digit`, an
 * 8 by 8 picture as crisp squares; `Marks`, one square for each held-out
 * digit; and the loss charts.
 */
export { ACCENT, ACCENT_INK, BAR, BLUE_INK, HAIRLINE, HIGHLIGHT, INK, INK_SOFT, OK, OK_INK, PAPER };

// ── Page geometry, in the layout's coordinates (pass y through `y()`) ────────

export const X0 = 120;
/** The page's right margin for figures. */
export const RIGHT = 1800;
/** Where the column to the right of the script starts. */
export const COL = 1010;
/** Where every figure starts, under the headline. */
export const TOP = 244;

// ── Colors: brand tokens only ───────────────────────────────────────────────

export const MARK = HIGHLIGHT;
export const MARK_BAD = WRONG_BAND;
export const MARK_OK = RIGHT_BAND;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
/** 0 → 1, slow at both ends: for something the eye has to follow. */
export const glide = (frame: number, at: number, dur: number) => {
  const t = clamp01((frame - at) / dur);
  return t * t * t * (t * (6 * t - 15) + 10);
};

export const Svg: React.FC<{ opacity?: number; children: React.ReactNode }> = ({ opacity = 1, children }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity }}>
    {children}
  </svg>
);

/** A slow push on the whole scene (da-pandas/parts.tsx): a few percent over
 *  its life, up to speed in two seconds, so a long scene never sits still. It
 *  pushes in on the middle of the script, so the script's lines hold their
 *  place from one scene to the next and the figures beside it move. */
export const Drift: React.FC<{ from: number; to: number; scale?: number; origin?: string; children: React.ReactNode }> = ({
  from,
  to,
  scale = 0.022,
  origin = "27% 57%",
  children,
}) => {
  const frame = useCurrentFrame();
  const s = 1 + scale * drift(frame, from, to);
  return <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: origin }}>{children}</div>;
};

// ── Headings ─────────────────────────────────────────────────────────────────

/** A part's kicker, top left, in sentence case. */
export const Kicker: React.FC<{ at: number; out?: number; children: React.ReactNode }> = ({ at, out, children }) => {
  const { y } = useLayout();
  return (
    <Ink at={at} dur={14} out={out} style={{ left: 96, top: y(112), whiteSpace: "nowrap" }}>
      <span style={{ ...label(26, ACCENT_INK), fontWeight: 500 }}>{children}</span>
    </Ink>
  );
};

/** A headline on one line: the lead on `at`, the turn following it in the
 *  flow on `turnAt`, both in the ink (titles are one color). */
export const Headline: React.FC<{ lead: string; turn?: string; at: number; turnAt?: number; out?: number; size?: number }> = ({
  lead,
  turn,
  at,
  turnAt,
  out,
  size = 64,
}) => {
  const { y } = useLayout();
  return (
    <div style={{ position: "absolute", left: 92, top: y(150), display: "flex", gap: "0.26em", ...headline(size) }}>
      <Ink at={at} dur={20} out={out} style={{ position: "relative", whiteSpace: "nowrap" }}>
        {lead}
      </Ink>
      {turn ? (
        <Ink at={turnAt ?? at + 10} dur={18} out={out} style={{ position: "relative", whiteSpace: "nowrap" }}>
          {turn}
        </Ink>
      ) : null}
    </div>
  );
};

// ── Words ────────────────────────────────────────────────────────────────────

/** Code inside a line of type, at 0.92em of the line and never under 22px
 *  (de-python/mono.tsx). */
export const Mono: React.FC<{ children: React.ReactNode; color?: string; weight?: number }> = ({ children, color, weight }) => (
  <span style={{ fontFamily: MONO, fontSize: "max(22px, 0.92em)", fontStyle: "normal", fontWeight: weight ?? 500, color, fontVariantLigatures: "none", wordSpacing: "-0.3em" }}>
    {children}
  </span>
);

/**
 * A highlighter stroke under the words it wraps, swept on `at`, lifted on
 * `out`. It reaches 0.14em past the words on each side and takes that back as
 * margin, so a neighbour keeps a full space (da-pandas/parts.tsx).
 */
export const Mark: React.FC<{ at: number; out?: number; dur?: number; color?: string; children: React.ReactNode }> = ({
  at,
  out,
  dur = 12,
  color = HIGHLIGHT,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, dur);
  const o = out === undefined ? 0 : ease(frame, out, 14);
  return (
    <span style={{ position: "relative", display: "inline-block", margin: "0 0.14em" }}>
      <span
        style={{
          position: "absolute",
          left: "-0.14em",
          top: "0.04em",
          bottom: "-0.06em",
          width: `calc((100% + 0.28em) * ${p})`,
          background: color,
          borderRadius: "0.14em",
          opacity: p > 0 ? 1 - o : 0,
        }}
      />
      <span style={{ position: "relative", color: onTint("currentColor", p * (1 - o)) }}>{children}</span>
    </span>
  );
};

/** Words that fade up on `at` inside a line already on the page. */
export const Fade: React.FC<{ at: number; out?: number; dur?: number; children: React.ReactNode }> = ({ at, out, dur = 10, children }) => {
  const frame = useCurrentFrame();
  const o = out === undefined ? 0 : ease(frame, out, 10);
  return <span style={{ opacity: ease(frame, at, dur) * (1 - o) }}>{children}</span>;
};

/** One line of Inter at one size that inks in on `at`: the scene's notes. */
export const Line: React.FC<{
  at: number;
  x: number;
  y: number;
  size?: number;
  color?: string;
  weight?: number;
  out?: number;
  dim?: number;
  width?: number;
  align?: "left" | "center" | "right";
  children: React.ReactNode;
}> = ({ at, x, y, size = 24, color = INK, weight = 500, out, dim, width, align = "left", children }) => {
  const frame = useCurrentFrame();
  const d = dim === undefined ? 0 : ease(frame, dim, 12) * 0.6;
  return (
    <Ink
      at={at}
      dur={14}
      out={out}
      style={{
        left: align === "left" ? x : align === "center" ? x - (width ?? 0) / 2 : x - (width ?? 0),
        top: y,
        width,
        textAlign: align,
        whiteSpace: "nowrap",
        opacity: 1 - d,
      }}
    >
      <span style={{ ...note(size, color), fontWeight: weight }}>{children}</span>
    </Ink>
  );
};

// ── Python, colored as every listing in the series colors it ────────────────

export const LISTING_PAPER = ds("gray", 50);
const TOKEN_INK = {
  keyword: inkOf.purple,
  string: inkOf.green,
  number: inkOf.orange,
  punct: INK_SOFT,
  name: INK,
} as const;
const KEYWORDS = new Set("import from as def return lambda if else elif for in and or not is True False None".split(" "));

type Token = { text: string; color: string; weight?: number };

/** A small Python tokenizer: enough for a few printed lines. */
const tokenize = (line: string): Token[] => {
  const out: Token[] = [];
  for (const m of line.matchAll(/(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\d[\d_]*(?:\.\d+)?)|([A-Za-z_]\w*)|(\s+)|(.)/g)) {
    const [text, comment, str, num, word] = m;
    if (comment) out.push({ text, color: TOKEN_INK.punct });
    else if (str) out.push({ text, color: TOKEN_INK.string });
    else if (num) out.push({ text, color: TOKEN_INK.number });
    else if (word && KEYWORDS.has(word)) out.push({ text, color: TOKEN_INK.keyword, weight: 600 });
    else if (word) out.push({ text, color: TOKEN_INK.name });
    else out.push({ text, color: TOKEN_INK.punct });
  }
  return out;
};

// ── The script, always in one place ─────────────────────────────────────────

/** One line of Python, colored; the words under one of `bands` turn black as
 *  the band comes in. */
export const Code: React.FC<{ line: string; size?: number; bands?: readonly LineBand[]; style?: React.CSSProperties }> = ({ line, size, bands = [], style }) => {
  const frame = useCurrentFrame();
  return (
    <span style={{ fontFamily: MONO, fontSize: size, whiteSpace: "pre", fontVariantLigatures: "none", ...style }}>
      {underBands(frame, line, tokenize(line), bands).map((t, i) => (
        <span key={i} style={{ color: t.color, fontWeight: t.weight ?? 400 }}>
          {t.text}
        </span>
      ))}
    </span>
  );
};

const SIZE = 25;
const EM = 0.6 * SIZE;
const LINE_H = 40;
const PAD_Y = 15;
const PAD_X = 18;
/** The script's box: 17 lines of at most 51 characters. */
export const SCRIPT_W = 802;
export const SCRIPT_H = 17 * LINE_H + 2 * PAD_Y;
/** The middle of line `i` below the script's top. */
export const scriptLineY = (i: number) => PAD_Y + (i + 0.5) * LINE_H;

/** The index of the line that holds `text`. */
export const lineOf = (src: string, text: string): number => {
  const i = src.split("\n").findIndex((l) => l.includes(text));
  if (i < 0) throw new Error(`no line of the script holds ${JSON.stringify(text)}`);
  return i;
};

/** A line whose text changes on `at`: what both versions share stays put, the
 *  rest crosses over. */
const Changing: React.FC<{ from: string; to: string; q: number; bands: readonly LineBand[] }> = ({ from, to, q, bands }) => {
  let k = 0;
  while (k < Math.min(from.length, to.length) && from[k] === to[k]) k++;
  const cutAt = k * EM;
  const layer = (line: string, opacity: number) =>
    opacity <= 0 ? null : (
      <span style={{ position: "absolute", left: 0, top: 0, opacity, clipPath: `inset(-10px -10px -10px ${cutAt}px)` }}>
        <Code line={line} size={SIZE} bands={bands} />
      </span>
    );
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <Code line={to} size={SIZE} bands={bands} style={{ display: "inline-block", clipPath: `inset(-10px ${(to.length - k) * EM}px -10px -10px)` }} />
      {layer(from, clamp01(1 - q * 2))}
      {layer(to, clamp01(q * 2 - 1))}
    </span>
  );
};

export type ScriptMark = {
  line: number;
  /** Only these words of the line; the whole line without it. */
  text?: string;
  at: number;
  out?: number;
  color?: string;
};

/**
 * The training script. It stands at the same spot in every scene and keeps
 * its 17 rows; `versions` are the states it goes through, each crossing in on
 * its `at` (only the lines that differ change). `trade` is the one change
 * that moves: two neighbouring lines swapping places. Marks are bands behind
 * a line or part of one.
 */
export const Script: React.FC<{
  versions: readonly { src: string; at: number }[];
  at: number;
  /** Frames between one line and the next as the script first inks in. */
  stagger?: number;
  trade?: { a: number; b: number; at: number; dur?: number };
  marks?: readonly ScriptMark[];
  dim?: { lines: readonly [number, number]; at: number; out?: number }[];
  out?: number;
}> = ({ versions, at, stagger = 0.6, trade, marks = [], dim = [], out }) => {
  const frame = useCurrentFrame();
  const { y } = useLayout();
  const p = ease(frame, at, 16);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const srcs = versions.map((v) => v.src.split("\n"));
  const t = trade ? glide(frame, trade.at, trade.dur ?? 26) : 0;
  const shift = (i: number) => (!trade ? 0 : i === trade.a ? t * LINE_H : i === trade.b ? -t * LINE_H : 0);
  return (
    <div style={{ position: "absolute", left: X0, top: y(TOP), width: SCRIPT_W, height: SCRIPT_H, opacity: 1 - o }}>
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
        const now = srcs[versions.reduce((k, v, j) => (frame >= v.at + 6 ? j : k), 0)][m.line];
        const from = m.text ? now.indexOf(m.text) : now.length - now.trimStart().length;
        const chars = m.text ? m.text.length : now.length - from;
        if (from < 0) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: PAD_X + from * EM - 5,
              top: PAD_Y + m.line * LINE_H + shift(m.line) + 4,
              height: LINE_H - 8,
              width: (chars * EM + 10) * w,
              background: m.color ?? MARK,
              borderRadius: 3,
              opacity: 1 - mo,
            }}
          />
        );
      })}
      {srcs[0].map((_, i) => {
        // The version showing on this line, and the one it is crossing from.
        let k = 0;
        for (let j = 1; j < versions.length; j++) if (frame >= versions[j].at && srcs[j][i] !== srcs[k][i]) k = j;
        let prev = 0;
        for (let j = 1; j < k; j++) if (srcs[j][i] !== srcs[prev][i]) prev = j;
        const q = k === 0 ? 1 : clamp01((frame - versions[k].at) / 14);
        const bands = marks.filter((m) => m.line === i);
        const d = dim.reduce((v, r) => Math.max(v, i >= r.lines[0] && i <= r.lines[1] ? ease(frame, r.at, 14) * (r.out === undefined ? 1 : 1 - ease(frame, r.out, 14)) : 0), 0);
        return (
          <Ink
            key={i}
            at={at + 4 + i * stagger}
            dur={14}
            style={{ left: PAD_X, top: PAD_Y + i * LINE_H + shift(i), height: LINE_H, display: "flex", alignItems: "center", opacity: 1 - d * 0.62 }}
          >
            {q < 1 ? <Changing from={srcs[prev][i]} to={srcs[k][i]} q={q} bands={bands} /> : <Code line={srcs[k][i]} size={SIZE} bands={bands} />}
          </Ink>
        );
      })}
    </div>
  );
};

// ── Pictures made of pixels ─────────────────────────────────────────────────

const PAPER_SHADE = ds("gray", 100);
/** A scan's pixel as the camera saw it: dark ink on light paper. */
const scanFill = (v: number) => `color-mix(in srgb, ${INK} ${Math.round((1 - v / 16) * 100)}%, ${PAPER_SHADE})`;
/** A number that reaches the network, 0 to 1: the darker blue, the nearer 1. */
const inputFill = (v: number) => `color-mix(in srgb, ${ds("blue", 700)} ${Math.round(clamp01(v) * 100)}%, ${ds("blue", 50)})`;

/**
 * An 8 by 8 picture as 64 crisp squares, never smoothed. Each square is drawn
 * half a pixel over its neighbour to the right and below, which that
 * neighbour then covers, so no seam shows between them while the page drifts.
 * `values` instead of `scan` draws what reaches the network (0 to 1), in blue.
 */
export const Digit: React.FC<{
  scan?: Scan;
  values?: readonly number[];
  x: number;
  y: number;
  cell: number;
  opacity?: number;
}> = ({ scan, values, x, y, cell, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const size = cell * 8;
  const n = 64;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", left: x, top: y, opacity }}>
      {Array.from({ length: n }, (_, i) => {
        const v = values ? values[i] : scan![i];
        return (
          <rect
            key={i}
            x={(i % 8) * cell}
            y={Math.floor(i / 8) * cell}
            width={cell + (i % 8 < 7 ? 0.6 : 0)}
            height={cell + (i < 56 ? 0.6 : 0)}
            fill={v === null ? PAPER : values ? inputFill(v) : scanFill(v)}
          />
        );
      })}
    </svg>
  );
};

/** Which pixel of a scan is missing. */
export const missing = (scan: Scan) => scan.findIndex((v) => v === null);

// ── One square for each held-out digit ──────────────────────────────────────

const MARK_COLS = 24;
export const MARKS_W = 792;
const MARK_PITCH = MARKS_W / MARK_COLS;
export const marksHeight = (n: number) => Math.ceil(n / MARK_COLS) * MARK_PITCH - (MARK_PITCH - 25);

/**
 * The held-out digits, one square each, in the order they were tested: green
 * where the answer matched, red where it didn't. `states` are masks ("0110…")
 * that sweep across the block one after another; before the first the squares
 * are grey, and an empty mask turns them grey again.
 */
export const Marks: React.FC<{ x: number; y: number; n: number; at: number; states: readonly { mask: string; at: number; dur?: number }[]; out?: number }> = ({
  x,
  y,
  n,
  at,
  states,
  out,
}) => {
  const frame = useCurrentFrame();
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (frame < at || o >= 1) return null;
  const rows = Math.ceil(n / MARK_COLS);
  return (
    <svg width={MARKS_W} height={rows * MARK_PITCH} style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: 1 - o }}>
      {Array.from({ length: n }, (_, i) => {
        const col = i % MARK_COLS;
        const row = Math.floor(i / MARK_COLS);
        // The sweep runs corner to corner.
        const u = (col / MARK_COLS + row / rows) / 2;
        const shown = ease(frame, at + u * 14, 8);
        let fill: string = ds("gray", 200);
        let swell = 0;
        for (const s of states) {
          const q = clamp01((frame - (s.at + u * (s.dur ?? 26))) / 6);
          if (q <= 0) continue;
          fill = !s.mask ? ds("gray", 200) : s.mask[i] === "1" ? OK : ds("red", 300);
          swell = Math.sin(q * Math.PI);
        }
        const size = 25 + swell * 5;
        return (
          <rect
            key={i}
            x={col * MARK_PITCH + (25 - size) / 2}
            y={row * MARK_PITCH + (25 - size) / 2}
            width={size}
            height={size}
            rx={4}
            fill={fill}
            opacity={shown}
          />
        );
      })}
    </svg>
  );
};

/** What stands over a block of marks: what they are, and the count at the
 *  block's right end. */
export const MarksHead: React.FC<{ x: number; y: number; at: number; out?: number; children: React.ReactNode; count?: React.ReactNode }> = ({ x, y, at, out, children, count }) => (
  <Ink at={at} dur={14} out={out} style={{ left: x, top: y, width: MARKS_W, display: "flex", justifyContent: "space-between", whiteSpace: "nowrap", ...note(26, INK), fontWeight: 600 }}>
    <span>{children}</span>
    <span>{count}</span>
  </Ink>
);

// ── Loss charts ─────────────────────────────────────────────────────────────

export type Plot = { x0: number; x1: number; y0: number; y1: number; xMax: number; yMax: number };
export const plotX = (p: Plot, v: number) => p.x0 + (v / p.xMax) * (p.x1 - p.x0);
export const plotY = (p: Plot, v: number) => p.y1 - (v / p.yMax) * (p.y1 - p.y0);

/** The axes: a rule along the bottom, faint horizontal rules, ticks as plain
 *  numbers, the vertical title above the axis and the other below it. */
export const Axes: React.FC<{
  plot: Plot;
  at: number;
  out?: number;
  yTicks: readonly number[];
  xTicks: readonly { v: number; opacity?: number }[];
  yTitle: React.ReactNode;
  xTitle: React.ReactNode;
  digits?: number;
}> = ({ plot, at, out, yTicks, xTicks, yTitle, xTitle, digits = 1 }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 16);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const { x0, x1, y0, y1 } = plot;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - o }}>
      <Svg>
        {yTicks.map((v) => (
          <React.Fragment key={v}>
            <line x1={x0} x2={lerp(x0, x1, p)} y1={plotY(plot, v)} y2={plotY(plot, v)} stroke={v === 0 ? INK : ds("gray", 200)} strokeWidth={v === 0 ? 2 : 1.5} />
            <text x={x0 - 16} y={plotY(plot, v) + 7} textAnchor="end" opacity={p} style={{ ...svgNote(22, INK_SOFT), ...TABULAR }}>
              {v.toFixed(digits)}
            </text>
          </React.Fragment>
        ))}
        {xTicks.map((t) => (
          <text key={t.v} x={plotX(plot, t.v)} y={y1 + 33} textAnchor="middle" opacity={p * (t.opacity ?? 1)} style={svgNote(22, INK_SOFT)}>
            {t.v}
          </text>
        ))}
      </Svg>
      <div style={{ position: "absolute", left: x0 - 60, top: y0 - 52, whiteSpace: "nowrap", opacity: p, ...note(24, INK), fontWeight: 600 }}>{yTitle}</div>
      <div style={{ position: "absolute", left: x0, width: x1 - x0, top: y1 + 46, textAlign: "center", whiteSpace: "nowrap", opacity: p, ...label(24, INK_SOFT) }}>{xTitle}</div>
    </div>
  );
};

/** A loss curve, drawn from its left end by `p` (0 to 1) of its length along
 *  the horizontal axis, with a dot at the pen. */
export const Curve: React.FC<{ plot: Plot; xs: readonly number[]; ys: readonly number[]; p: number; color: string; width?: number; dash?: string; dot?: boolean; opacity?: number }> = ({
  plot,
  xs,
  ys,
  p,
  color,
  width = 5,
  dash,
  dot = true,
  opacity = 1,
}) => {
  if (p <= 0 || opacity <= 0) return null;
  const end = lerp(xs[0], xs[xs.length - 1], p);
  const pts: [number, number][] = [];
  for (let i = 0; i < xs.length; i++) {
    if (xs[i] <= end) pts.push([plotX(plot, xs[i]), plotY(plot, ys[i])]);
    else {
      const t = (end - xs[i - 1]) / (xs[i] - xs[i - 1]);
      pts.push([plotX(plot, end), plotY(plot, lerp(ys[i - 1], ys[i], t))]);
      break;
    }
  }
  const tip = pts[pts.length - 1];
  return (
    <Svg opacity={opacity}>
      <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} />
      {dot ? <circle cx={tip[0]} cy={tip[1]} r={8} fill={color} /> : null}
    </Svg>
  );
};

/** A value printed beside a point of a chart. */
export const Value: React.FC<{ at: number; out?: number; x: number; y: number; color?: string; size?: number; align?: "left" | "center" | "right"; children: React.ReactNode }> = ({
  at,
  out,
  x,
  y,
  color = INK,
  size = 28,
  align = "center",
  children,
}) => {
  const frame = useCurrentFrame();
  const o = out === undefined ? 0 : ease(frame, out, 10);
  const p = ease(frame, at, 10) * (1 - o);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: align === "left" ? x : align === "center" ? x - 200 : x - 400, width: 400, top: y - size * 0.65, textAlign: align, whiteSpace: "nowrap", opacity: p, ...note(size, color), fontWeight: 600 }}>
      {children}
    </div>
  );
};

/** A check mark drawn on `at`. */
export const Tick: React.FC<{ at: number; x: number; y: number; size?: number; color?: string; out?: number }> = ({ at, x, y, size = 34, color = OK, out }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 12);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, opacity: 1 - o }}>
      <path d="M3,13 L9.5,19.5 L21,5" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} />
    </svg>
  );
};

/** The anteater as trimmed (public/images/mle-case), so a box keeps its
 *  aspect and stays within half the natural size at 4K. */
export const ANTEATER = { id: "mle-case-anteater", w: 1536, h: 753 } as const;

/** The anteater `width` px wide: it pops in on `at`, bobs gently, may move to
 *  a second place, and fades on `out`. The scene puts an `el-pop` beside it. */
export const Anteater: React.FC<{ at: number; left: number; top: number; width: number; to?: { at: number; left: number; top: number; width: number }; out?: number }> = ({
  at,
  left,
  top,
  width,
  to,
  out,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, at, fps, 16);
  const o = out === undefined ? 0 : ease(frame, out, 12);
  if (!ILLUSTRATIONS || p <= 0.001 || o >= 1) return null;
  const q = to ? glide(frame, to.at, 24) : 0;
  const w = to ? lerp(width, to.width, q) : width;
  return (
    <Illustration
      video={VIDEO}
      id={ANTEATER.id}
      style={{
        position: "absolute",
        left: to ? lerp(left, to.left, q) : left,
        top: to ? lerp(top, to.top, q) : top,
        width: w,
        height: (w * ANTEATER.h) / ANTEATER.w,
        opacity: Math.min(1, p) * (1 - o),
        transform: `translateY(${bob(frame, 4, 110) + (1 - p) * 30}px)`,
      }}
    />
  );
};

// ── Diagram pieces ───────────────────────────────────────────────────────────

export type Tone = "ink" | "data" | "ok" | "bad" | "soft";
const TONE_INK: Record<Tone, string> = { ink: INK, data: BLUE_INK, ok: OK_INK, bad: ACCENT_INK, soft: INK_SOFT };
const TONE_LINE: Record<Tone, string> = { ink: INK, data: BAR, ok: OK, bad: ACCENT, soft: ds("gray", 400) };
export const toneInk = (t: Tone) => TONE_INK[t];
export const toneLine = (t: Tone) => TONE_LINE[t];

/**
 * A cell of a diagram: no fill, a 2px near-black outline, black text (the
 * owner, 2026-11-12 and 2026-11-20). A highlight colors outline and text
 * together (`tone`); `band` lays the narration's yellow under the text only.
 * Positioned by its top-left corner, in page pixels.
 */
export const Cell: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  children?: React.ReactNode;
  tone?: Tone;
  size?: number;
  mono?: boolean;
  radius?: number;
  opacity?: number;
  dashed?: boolean;
  band?: number;
  style?: React.CSSProperties;
}> = ({ x, y, w, h, children, tone = "ink", size = 24, mono, radius = 8, opacity = 1, dashed, band = 0, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      boxSizing: "border-box",
      border: `2px ${dashed ? "dashed" : "solid"} ${TONE_LINE[tone]}`,
      borderRadius: radius,
      background: band > 0 ? `color-mix(in srgb, ${HIGHLIGHT} ${Math.round(band * 100)}%, transparent)` : "transparent",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      opacity,
      ...style,
    }}
  >
    <span style={{ ...note(size, TONE_INK[tone]), fontWeight: 500, whiteSpace: "nowrap", ...(mono ? { fontFamily: MONO, fontVariantLigatures: "none" } : {}) }}>
      {children}
    </span>
  </div>
);

/** A straight arrow, or one along `points` (corners rounded), drawn from its
 *  tail on `at`, its head from arrowHead() on the straight last stretch. */
export const Arrow: React.FC<{
  points: readonly Pt[];
  at: number;
  dur?: number;
  color?: string;
  width?: number;
  head?: number;
  out?: number;
  dim?: number;
  dash?: string;
}> = ({ points, at, dur = 14, color = INK, width = 2.4, head = 14, out, dim, dash }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, dur);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  const d = dim === undefined ? 0 : ease(frame, dim, 12) * 0.6;
  if (p <= 0 || o >= 1) return null;
  const { d: path, samples } =
    points.length > 2
      ? roundedPolyline(points, 18)
      : {
          d: `M${points[0][0]},${points[0][1]} L${points[1][0]},${points[1][1]}`,
          samples: Array.from({ length: 41 }, (_, i) => [points[0][0] + ((points[1][0] - points[0][0]) * i) / 40, points[0][1] + ((points[1][1] - points[0][1]) * i) / 40] as Pt),
        };
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: (1 - o) * (1 - d) }}>
      {dash ? (
        <path d={path} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }} />
      ) : (
        <path d={path} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} />
      )}
      <path d={arrowHead(samples, head, head * 0.48)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={ease(frame, at + dur - 4, 5)} />
    </svg>
  );
};

/** SVG text in the annotation face, colored through `fill`. */
export const svgNote = (size: number, color: string = INK): React.CSSProperties => svgText({ ...note(size, color), fontWeight: 500 });
