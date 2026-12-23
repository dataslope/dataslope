import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { Tick } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { BAR, BLUE_INK, INK, INK_SOFT, note } from "../../editorial/style";
import { NextLine, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ESTIMATE } from "./data";
import { overRoute, sideRoute } from "./diagram";
import { ART, Arrow, between, Box, Drift, Headline, int, Kicker, Line, type Rect, sig, Spot, X0 } from "./parts";

/** The finished design: Question four's two zones, every box named, with
 *  Question five's edge in front. Rows are `PITCH` apart from `TOP`. */
const COL = { a: 293, b: 883 };
const SIDE = { a: 122, b: 1054 };
const TOP = 440;
const PITCH = 110;
const row = (cx: number, i: number, w: number, h = 60): Rect => ({ cx, cy: TOP + i * PITCH, w, h });
const D = {
  client: { cx: 156, cy: 327, w: 120, h: 54 },
  edge: { cx: 420, cy: 327, w: 150, h: 54 },
  lb: row(COL.a, 0, 220),
  lbB: row(COL.b, 0, 220),
  app1: row(COL.a, 1, 200),
  app2: row(COL.b, 1, 200),
  counter: { ...row(588, 1, 130, 54), cy: TOP + PITCH + 10 },
  cache: row(COL.a, 2, 170),
  cacheB: row(COL.b, 2, 170),
  store: row(COL.a, 3, 220),
  storeB: row(COL.b, 3, 220),
} satisfies Record<string, Rect>;
const ZONE = { top: D.lb.cy - 54, bottom: D.store.cy + 54 };
const ZONE_X = [
  { x0: SIDE.a - 26, x1: 708, name: "zone A" },
  { x0: 740, x1: SIDE.b + 26, name: "zone B" },
];

const FinishedDesign: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const lines = at + 12;
  const small = { head: 11, width: 2.2, dur: 10 } as const;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: ease(frame, at + 6, 14) }}>
        {ZONE_X.map((z) => (
          <rect key={z.name} x={z.x0} y={ZONE.top} width={z.x1 - z.x0} height={ZONE.bottom - ZONE.top} rx={18} fill="none" stroke={INK_SOFT} strokeWidth={1.8} strokeDasharray="8 6" />
        ))}
      </svg>
      {ZONE_X.map((z) => (
        <Line key={z.name} x={z.x0 + 4} y={ZONE.bottom + 10} at={at + 10} size={22} color={INK_SOFT}>
          {z.name}
        </Line>
      ))}
      <Box r={D.client} at={at} title="Client" tone="quiet" />
      <Box r={D.edge} at={at + 2} title="CDN edge" />
      <Box r={D.lb} at={at + 4} title="Load balancer" sub="active" />
      <Box r={D.lbB} at={at + 5} title="Load balancer" sub="standby" tone="quiet" dashed />
      <Box r={D.app1} at={at + 6} title="App server" />
      <Box r={D.counter} at={at + 7} title="Counter" />
      <Box r={D.app2} at={at + 7} title="App server" />
      <Box r={D.cache} at={at + 8} title="Cache" tone="data" />
      <Box r={D.cacheB} at={at + 9} title="Cache" sub="replica" tone="data" />
      <Box r={D.store} at={at + 10} title="Key-value store" tone="data" />
      <Box r={D.storeB} at={at + 11} title="Key-value store" sub="replica" tone="data" />
      <Arrow points={between(D.client, D.edge)} at={lines} {...small} />
      <Arrow points={between(D.edge, D.lb)} at={lines + 1} {...small} />
      <Arrow points={between(D.edge, D.lbB)} at={lines + 2} {...small} dash="7 6" color={INK_SOFT} />
      <Arrow points={between(D.lb, D.app1)} at={lines + 3} {...small} />
      <Arrow points={between(D.lb, D.app2)} at={lines + 4} {...small} />
      {[D.app1, D.app2].map((app, i) => {
        const s = i ? 1 : -1;
        return (
          <Arrow
            key={i}
            points={[[D.counter.cx + s * (D.counter.w / 2 + 8), D.counter.cy], [app.cx - s * (app.w / 2 + 8), D.counter.cy]]}
            at={lines + 5 + i}
            {...small}
            dash="6 5"
            color={INK_SOFT}
          />
        );
      })}
      <Arrow points={between(D.app1, D.cache)} at={lines + 6} {...small} />
      <Arrow points={between(D.app2, D.cacheB)} at={lines + 7} {...small} />
      <Arrow points={between(D.cache, D.cacheB)} at={lines + 8} {...small} color={BAR} />
      <Arrow points={sideRoute(D.app1, D.store, SIDE.a)} at={lines + 8} {...small} />
      <Arrow points={overRoute(D.app2, D.store, SIDE.b, D.cache.cy + D.cache.h / 2)} at={lines + 9} {...small} />
      <Arrow points={between(D.store, D.storeB)} at={lines + 10} {...small} color={BAR} />
    </>
  );
};

/**
 * The close: the first design, sized for its estimate (35,000 redirects a
 * second, which Part 2 opens on) and with no single machine that can take it
 * down, every box named; then the name of Part 2, which opens on
 * ten times that traffic. The crow looks along its signpost to what comes
 * next.
 */
export const NextScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("next").from;
  const firstAt = n.word("next", "That's a first design");
  const sizedAt = n.word("next", "sized for its estimate");
  const noneAt = n.word("next", "no single machine can take it down");
  const nextAt = n.word("next-10x", "Next: scaling a design");
  const end = n.beat("next-10x").to;

  const peak = sig(ESTIMATE.peakReadQps);
  const textX = 1150;
  const crowW = 380;
  const crowH = Math.round((crowW * ART.crow[1]) / ART.crow[0]);

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={sizedAt} level={-35} />
      <Sfx name="el-chime" at={noneAt + 6} level={-36} />
      <Sfx name="el-pencil" at={nextAt} level={-35} />

      <Drift from={from} to={end + 40}>
        <Kicker at={from}>Backend engineer interview questions · Approaching system design</Kicker>
        <Headline lead="A first design" at={firstAt} size={70} />
        <FinishedDesign at={firstAt + 4} />

        <Line x={textX} y={y(340)} at={sizedAt} size={26} color={INK_SOFT} weight={500}>
          Sized for its estimate
        </Line>
        <Line x={textX} y={y(340) + 46} at={sizedAt + 4} size={34} color={BLUE_INK} weight={500}>
          <Num>{int(peak)}</Num> redirects a second
        </Line>
        <div style={{ position: "absolute", left: textX, top: y(460), display: "flex", alignItems: "center", gap: 14, fontSize: 26, opacity: ease(frame, noneAt, 12) }}>
          {frame >= noneAt ? <Tick at={noneAt + 4} size={28} /> : <span style={{ width: 28 }} />}
          <span style={{ ...note(26, INK), fontWeight: 500, whiteSpace: "nowrap" }}>No single machine can take it down</span>
        </div>

        <Spot id="crow" at={firstAt + 10} left={1330} top={y(540)} width={crowW} height={crowH} />
        <NextLine at={nextAt} x={X0} y={y(800)} width={1100}>
          scaling a design
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
