import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Illustration } from "../../components/Illustration";
import { bob, ease, pop } from "../../components/motion";
import { ACCENT, ACCENT_INK, BAR, HAIRLINE, INK, INK_SOFT, label, note, svgText } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { MONO } from "../../theme/fonts";
import { Headline as BaseHeadline, lerp, Strike } from "../be-code-review/parts";
import { DOTS, FIXES, ILLUSTRATIONS, SPANS, TIMELINE, TRACE, VIDEO } from "./data";

/**
 * Pieces this video needs beyond the editorial kit. The page geometry,
 * headline, kicker, highlighter, strike and drift are DA Part 2's, the
 * listing that shows its own diff is Part 7's (be-code-review/parts.tsx) and
 * the sliding `Line` is Part 1's, so the case reads as the rest of its
 * series. New here are the case's own three pictures, each drawn in more than
 * one scene: the two hours by minute (`MinuteChart`), the traced request's
 * queries as a staircase (`MiniStair`), and every customer as a dot
 * (`Customers`). And the row of three fixes the first answer named, struck as
 * the evidence rules each one out (`Fixes`).
 */
export {
  Arrow,
  Code,
  Cross,
  DiffListing,
  diffHeight,
  diffWidth,
  Drift,
  FileTab,
  geo,
  Kicker,
  lerp,
  Mark,
  MARK_BAD,
  MARK_OK,
  OK,
  OK_INK,
  pulse,
  Svg,
  Tick,
  X0,
} from "../be-code-review/parts";
export { Line } from "../be-system-design/parts";

/** The series' headline, a little higher: only the first scene, the spoken
 *  answer and the close carry a kicker over theirs. */
export const Headline: React.FC<React.ComponentProps<typeof BaseHeadline>> = (props) => <BaseHeadline top={122} {...props} />;

/** Code or a statement inside a line of its own, in the listing's mono. */
export const MonoLine: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({
  size = 20,
  color = INK,
  weight = 500,
  children,
}) => (
  <span style={{ fontFamily: MONO, fontSize: size, fontWeight: weight, color, whiteSpace: "pre", fontVariantLigatures: "none" }}>{children}</span>
);

// ── The three fixes ─────────────────────────────────────────────────────────

/**
 * The three fixes the narration took from the first answer. Each is struck on
 * its own cue and set back once it is; `because` is the reason that struck
 * it, in the row under it (`stacked`) or not at all.
 */
export const Fixes: React.FC<{
  x: number;
  y: number;
  at: number;
  out?: number;
  /** When each is struck, in FIXES' order; -1 was struck in an earlier scene. */
  struck: readonly (number | undefined)[];
  because?: readonly (string | undefined)[];
  stacked?: boolean;
  size?: number;
  gap?: number;
}> = ({ x, y, at, out, struck, because = [], stacked = false, size = 28, gap = 56 }) => {
  const frame = useCurrentFrame();
  return (
    <Ink
      at={at}
      dur={16}
      out={out}
      style={{ left: x, top: y, display: "flex", flexDirection: stacked ? "column" : "row", gap, whiteSpace: "nowrap" }}
    >
      {FIXES.map((fix, i) => {
        const cue = struck[i];
        const gone = cue === undefined ? 0 : ease(frame, cue + 14, 14);
        return (
          <div key={fix} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ ...note(size, INK), opacity: 1 - 0.45 * gone, alignSelf: "flex-start" }}>
              {cue === undefined ? fix : <Strike at={cue}>{fix}</Strike>}
            </span>
            {because[i] !== undefined && cue !== undefined ? (
              <span style={{ ...note(23, ACCENT_INK), opacity: ease(frame, cue + 10, 12) }}>{because[i]}</span>
            ) : null}
          </div>
        );
      })}
    </Ink>
  );
};

// ── Two hours, by minute ────────────────────────────────────────────────────

const LAST = TIMELINE.minutes.length - 1;

/** A series' path through its minutes, drawn as far as `upto`. */
const minutePath = (which: 0 | 1, upto: number, sx: (m: number) => number, sy: (ms: number) => number) => {
  const end = Math.min(LAST, Math.max(0, upto));
  const pts: [number, number][] = [];
  for (let m = 0; m <= Math.floor(end); m += 1) pts.push([sx(m), sy(TIMELINE.minutes[m][which])]);
  const f = end - Math.floor(end);
  if (f > 0) {
    const a = TIMELINE.minutes[Math.floor(end)][which];
    const b = TIMELINE.minutes[Math.floor(end) + 1][which];
    pts.push([sx(end), sy(lerp(a, b, f))]);
  }
  return pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(2)},${py.toFixed(2)}`).join(" ");
};

export type MinuteGeo = { x0: number; x1: number; top: number; base: number; max: number };
export const minuteScale = (g: MinuteGeo) => ({
  sx: (m: number) => g.x0 + (m / LAST) * (g.x1 - g.x0),
  sy: (ms: number) => g.base - (ms / g.max) * (g.base - g.top),
});

const MINUTE_TICKS = [
  { m: 0, text: "13:30" },
  { m: 30, text: "14:00" },
  { m: 60, text: "14:30" },
  { m: 90, text: "15:00" },
  { m: LAST, text: "15:30" },
];

/**
 * Response time over the two hours, one point a minute: the median in blue
 * and p95 in red, each drawn as far as its `upto` minute. `ticks` are the
 * rules across it, each at its own opacity, so the scale can change under
 * them.
 */
export const MinuteChart: React.FC<{
  geo: MinuteGeo;
  at: number;
  medianTo: number;
  p95To: number;
  ticks: readonly { ms: number; text: string; o?: number }[];
  hours?: readonly number[];
  children?: React.ReactNode;
}> = ({ geo: g, at, medianTo, p95To, ticks, hours = [0, 1, 2, 3, 4], children }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 18);
  const { sx, sy } = minuteScale(g);
  if (p <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {ticks.map((t) => (
        <g key={t.text} opacity={p * (t.o ?? 1)}>
          <line x1={g.x0} x2={g.x0 + (g.x1 - g.x0) * p} y1={sy(t.ms)} y2={sy(t.ms)} stroke={HAIRLINE} strokeWidth={1} opacity={0.35} />
          <text x={g.x0 - 12} y={sy(t.ms) + 7} textAnchor="end" style={svgText(label(20, INK_SOFT))}>
            {t.text}
          </text>
        </g>
      ))}
      {children}
      <line x1={g.x0} x2={g.x0 + (g.x1 - g.x0) * p} y1={g.base} y2={g.base} stroke={INK} strokeWidth={1.4} />
      {hours.map((h) => (
        <g key={h} opacity={p}>
          <line x1={sx(MINUTE_TICKS[h].m)} x2={sx(MINUTE_TICKS[h].m)} y1={g.base} y2={g.base + 7} stroke={INK} strokeWidth={1.2} />
          <text x={sx(MINUTE_TICKS[h].m)} y={g.base + 32} textAnchor="middle" style={svgText(label(20, INK_SOFT))}>
            {MINUTE_TICKS[h].text}
          </text>
        </g>
      ))}
      {p95To > 0 ? <path d={minutePath(1, p95To, sx, sy)} fill="none" stroke={ACCENT} strokeWidth={3} strokeLinejoin="round" /> : null}
      {medianTo > 0 ? <path d={minutePath(0, medianTo, sx, sy)} fill="none" stroke={BAR} strokeWidth={3.4} strokeLinejoin="round" /> : null}
    </svg>
  );
};

// ── The staircase, small ────────────────────────────────────────────────────

/**
 * The traced request's 401 queries, one under the other, each starting where
 * the one before it ended. `fold` (0 to 1) brings them all up into the first
 * one's place: one query instead of 401.
 */
export const MiniStair: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  dur?: number;
  out?: number;
  fold?: number;
  color?: string;
}> = ({ x, y, w, h, at, dur = 40, out, fold = 0, color = BAR }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, dur);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const n = SPANS.length;
  // Wider and taller than to scale, so the climb has some weight at this size.
  const bar = lerp(Math.max(14, (TRACE.tripMs / TRACE.total) * w), 30, fold);
  const tall = lerp(3.5, 18, fold);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - o }}>
      {SPANS.map((s, i) => {
        if (i / n > p) return null;
        const t = 1 - fold;
        return <rect key={i} x={x + (s.start / TRACE.total) * w * t} y={y + (i / n) * h * t} width={bar} height={tall} fill={color} />;
      })}
    </svg>
  );
};

// ── Every customer, a dot ───────────────────────────────────────────────────

/** A spread within its own parcel count, fixed per customer, so dots at the
 *  same count sit beside each other rather than on top. */
const spread = (i: number) => ((i * 0.6180339887498949) % 1) - 0.5;
const X_MIN = 0.5;
const X_MAX = 1100;
const Y_MIN = 50;
const Y_MAX = 6000;

export type DotGeo = { x0: number; x1: number; top: number; base: number };
/** Both axes are logarithmic: one or two parcels and nine hundred, eighty
 *  milliseconds and four seconds, have to share a page. */
export const dotScale = (g: DotGeo) => ({
  sx: (parcels: number) => g.x0 + (Math.log(parcels / X_MIN) / Math.log(X_MAX / X_MIN)) * (g.x1 - g.x0),
  sy: (ms: number) => g.base - (Math.log(ms / Y_MIN) / Math.log(Y_MAX / Y_MIN)) * (g.base - g.top),
});
/** The time the slowest one in twenty all reach. */
export const SLOW_FROM = Math.min(...DOTS.filter((d) => d.slow).map((d) => d.release));

/**
 * One request from each of the 400 customers: response time against parcels.
 * They arrive at the time they took before the release; the people move to
 * the release's time on `people`, the shops on `shops`, and the slowest one
 * in twenty turn red from `red`, the slowest first.
 */
export const Customers: React.FC<{
  geo: DotGeo;
  at: number;
  people: number;
  shops: number;
  red: number;
  r?: number;
  /** Sets the people back from a frame on. */
  dimPeople?: number;
  /** Swells the shops at a frame. */
  swell?: number;
}> = ({ geo: g, at, people, shops, red, r = 5, dimPeople, swell }) => {
  const frame = useCurrentFrame();
  const { sx, sy } = dotScale(g);
  const rank = new Map([...DOTS.keys()].filter((i) => DOTS[i].slow).sort((a, b) => DOTS[b].release - DOTS[a].release).map((i, k) => [i, k]));
  const dim = dimPeople === undefined ? 0 : ease(frame, dimPeople, 16);
  const big = swell === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (frame - swell) / 24)) * Math.PI);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {DOTS.map((d, i) => {
        const p = ease(frame, at + ((i * 7) % DOTS.length) * 0.06, 8);
        if (p <= 0) return null;
        const late = d.shop ? (Math.log(d.parcels / 216) / Math.log(900 / 216)) * 10 : spread(i) * 8 + 4;
        const m = ease(frame, (d.shop ? shops : people) + late, 26);
        const k = rank.get(i);
        const hot = k === undefined ? 0 : ease(frame, red + k * 1.2, 8);
        const cx = sx(d.shop ? d.parcels : d.parcels + spread(i) * 0.96);
        const cy = lerp(sy(d.before), sy(d.release), m);
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={p * r * (1 + 0.45 * hot) * (d.shop ? 1 + 0.35 * big : 1)}
            fill={hot > 0 ? `color-mix(in srgb, ${ACCENT} ${Math.round(hot * 100)}%, ${BAR})` : BAR}
            opacity={(d.shop ? 0.85 : 0.5) * (d.shop ? 1 : 1 - 0.45 * dim)}
          />
        );
      })}
    </svg>
  );
};

/** The axes under the customers. */
export const DotAxes: React.FC<{ geo: DotGeo; at: number; small?: boolean }> = ({ geo: g, at, small = false }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 18);
  const { sx, sy } = dotScale(g);
  if (p <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {[
        { ms: 100, text: "0.1 s" },
        { ms: 1000, text: "1 s" },
      ].map((t) => (
        <g key={t.text} opacity={p}>
          <line x1={g.x0} x2={g.x0 + (g.x1 - g.x0) * p} y1={sy(t.ms)} y2={sy(t.ms)} stroke={HAIRLINE} strokeWidth={1} opacity={0.35} />
          <text x={g.x0 - 14} y={sy(t.ms) + 7} textAnchor="end" style={svgText(label(20, INK_SOFT))}>
            {t.text}
          </text>
        </g>
      ))}
      <line x1={g.x0} x2={g.x0 + (g.x1 - g.x0) * p} y1={g.base} y2={g.base} stroke={INK} strokeWidth={1.4} />
      {[1, 10, 100, 1000].map((v) => (
        <g key={v} opacity={p}>
          <line x1={sx(v)} x2={sx(v)} y1={g.base} y2={g.base + 7} stroke={INK} strokeWidth={1.2} />
          <text x={sx(v)} y={g.base + 32} textAnchor="middle" style={svgText(label(20, INK_SOFT))}>
            {v.toLocaleString("en-US")}
          </text>
        </g>
      ))}
      {small ? null : (
        <text x={(sx(10) + sx(100)) / 2} y={g.base + 32} textAnchor="middle" style={svgText(label(20, INK_SOFT))} opacity={p}>
          Parcels
        </text>
      )}
    </svg>
  );
};

/** Twenty squares, `on` of them filled: a share said as so many in twenty. */
export const Twenty: React.FC<{ x: number; y: number; on: number; at: number; onAt: number; size?: number; gap?: number; color?: string; last?: boolean }> = ({
  x,
  y,
  on,
  at,
  onAt,
  size = 22,
  gap = 6,
  color = ACCENT,
  last = false,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {Array.from({ length: 20 }, (_, i) => {
        const p = ease(frame, at + i * 0.6, 8);
        const k = last ? 19 - i : i;
        const lit = k < on ? ease(frame, onAt + k * 0.9, 8) : 0;
        return (
          <rect
            key={i}
            x={x + i * (size + gap)}
            y={y}
            width={size}
            height={size}
            rx={3}
            fill={lit > 0 ? `color-mix(in srgb, ${color} ${Math.round(lit * 100)}%, ${BAR})` : BAR}
            opacity={p * lerp(0.35, 1, lit)}
          />
        );
      })}
    </svg>
  );
};

// ── Art ─────────────────────────────────────────────────────────────────────

/** The watercolor from illustrations.json: it pops in on `at`, bobs gently
 *  and fades on `out`. */
export const Spot: React.FC<{ id: string; at: number; out?: number; left: number; top: number; width: number; height: number }> = ({
  id,
  at,
  out,
  left,
  top,
  width,
  height,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, at, fps, 16);
  const o = out === undefined ? 0 : ease(frame, out, 12);
  if (!ILLUSTRATIONS || p <= 0.001 || o >= 1) return null;
  return (
    <Illustration
      video={VIDEO}
      id={id}
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        opacity: Math.min(1, p) * (1 - o),
        transform: `translateY(${bob(frame, 5, 110) + (1 - p) * 30}px)`,
      }}
    />
  );
};
