import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Illustration } from "../../components/Illustration";
import { bob, ease, pop } from "../../components/motion";
import { ACCENT, ACCENT_INK, BLUE_INK, INK, INK_SOFT, note } from "../../editorial/style";
import { ds } from "../../theme/brand";
import { ILLUSTRATIONS, VIDEO } from "./data";

/**
 * Pieces this case needs beyond the shared editorial kit. The page furniture
 * (the slow push, headings, highlighter, listings) comes from the Data
 * Analyst parts the whole Data Scientist track draws on; what is new is the
 * salons themselves, drawn one dot each, in two colors that hold from the
 * two hundred calls to the coin.
 */
export {
  Drift,
  Headline,
  Kicker,
  lerp,
  Listing,
  listingHeight,
  Mark,
  MARK_BAD,
  Mono,
  Strike,
  Svg,
} from "../da-pandas/parts";
export { mulberry32 } from "../da-statistics-communication/parts";
export { madeUp } from "../ds-product-sense/parts";

export const X0 = 96;
export const RIGHT = 1824;

/** A salon that cancels, and one that stays: the same two everywhere. */
export const CANCEL = ACCENT;
export const CANCEL_INK = ACCENT_INK;
export const STAYS = ds("blue", 400);
export const STAYS_INK = BLUE_INK;
/** A salon nobody can say anything about yet. */
export const UNKNOWN = ds("gray", 300);

export const line = (size = 28, color: string = INK): React.CSSProperties => ({ ...note(size, color), whiteSpace: "nowrap" });
export const soft = (size = 24): React.CSSProperties => line(size, INK_SOFT);

/** `a` turning into `b` as t goes 0 to 1. */
export const mix = (a: string, b: string, t: number) =>
  t <= 0 ? a : t >= 1 ? b : `color-mix(in srgb, ${b} ${(t * 100).toFixed(1)}%, ${a})`;

/** A field of dots, `cols` wide, filled a row at a time. */
export type Grid = { x: number; y: number; pitch: number; cols: number };
export const cell = (g: Grid, i: number): [number, number] => [
  g.x + g.pitch * ((i % g.cols) + 0.5),
  g.y + g.pitch * (Math.floor(i / g.cols) + 0.5),
];
/** A field's width, and its height for `n` dots. */
export const fieldW = (g: Grid) => g.cols * g.pitch;
export const fieldH = (g: Grid, n: number) => Math.ceil(n / g.cols) * g.pitch;

export type Salon = { x: number; y: number; r: number; fill: string; opacity?: number; ring?: number };

/** Salons, one dot each. `ring` (0 to 1) draws the circle of a phone call
 *  around the dot. */
export const Salons: React.FC<{ dots: readonly (Salon | null)[]; opacity?: number }> = ({ dots, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity }}>
    {dots.map((d, i) =>
      d && d.r > 0.1 && (d.opacity ?? 1) > 0 ? (
        <g key={i} opacity={d.opacity ?? 1}>
          <circle cx={d.x} cy={d.y} r={d.r} fill={d.fill} />
          {d.ring ? (
            <circle cx={d.x} cy={d.y} r={d.r * 1.36} fill="none" stroke={INK} strokeWidth={d.r * 0.13} opacity={d.ring} />
          ) : null}
        </g>
      ) : null,
    )}
  </svg>
);

/** A watercolor from illustrations.json: it pops in on `at`, bobs gently, and
 *  fades on `out`. */
export const Spot: React.FC<{
  id: string;
  at: number;
  out?: number;
  left: number;
  top: number;
  width: number;
  height: number;
}> = ({ id, at, out, left, top, width, height }) => {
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

/** A block that fades in from below on `at` and out on `out`, placed by its
 *  corner or, with `center`, by its middle. */
export const Say: React.FC<{
  x: number;
  y: number;
  at: number;
  out?: number;
  center?: boolean;
  right?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ x, y, at, out, center, right, style, children }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 14);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const shift = center ? "translateX(-50%) " : right ? "translateX(-100%) " : "";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        whiteSpace: "nowrap",
        transform: `${shift}translateY(${(1 - p) * 12}px)`,
        ...style,
        opacity: p * (1 - o) * Number(style?.opacity ?? 1),
      }}
    >
      {children}
    </div>
  );
};
