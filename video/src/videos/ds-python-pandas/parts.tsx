import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Illustration } from "../../components/Illustration";
import { bob, ease, pop } from "../../components/motion";
import { MONO } from "../../theme/fonts";
import { ILLUSTRATIONS, VIDEO } from "./data";

/**
 * Pieces this video needs beyond the editorial kit and the interview kit
 * (editorial/interview.tsx). The listing, the frame drawn as real rows and
 * cells, pandas' error box, the console and the arrows all come from DA Part
 * 2 (da-pandas/parts.tsx), so a frame looks the same in both series. What is
 * new is this video's own watercolor.
 */
export {
  Code,
  colsOf,
  Console,
  consoleHeight,
  DataTable,
  Drift,
  ErrorBox,
  geoOf,
  Headline,
  KeyArrow,
  Kicker,
  lerp,
  Listing,
  listingHeight,
  Mark,
  MARK,
  MARK_BAD,
  MARK_KEY,
  MARK_OK,
  Mono,
  noteStyle,
  OK,
  OK_INK,
  pulse,
  RIGHT,
  Strike,
  Svg,
  TableName,
  Tag,
  X0,
} from "../da-pandas/parts";

/** A watercolor spot: this video's own from illustrations.json, or another
 *  video's (`video`), which pops in on `at`, bobs gently and fades on `out`.
 *  This video's own is left out until it has been imported. */
export const Spot: React.FC<{
  id: string;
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

/** Words that follow other words on one line, faded in on their own cue,
 *  so a second phrase flows after the first instead of sitting at a pixel
 *  offset. */
export const FadeIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const frame = useCurrentFrame();
  return <span style={{ opacity: ease(frame, at, 12) }}>{children}</span>;
};

/** Code set as a table's title, at the size the listings have. */
export const TitleCode: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ fontFamily: MONO, fontSize: 24, fontWeight: 500, fontVariantLigatures: "none" }}>{children}</span>
);
