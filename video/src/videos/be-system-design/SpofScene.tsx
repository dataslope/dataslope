import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard, Tick } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, INK, INK_SOFT, label } from "../../editorial/style";
import { Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { KEY } from "./data";
import { at, diagramBoxes, overRoute, sideRoute, ZONES } from "./diagram";
import { Arrow, between, Box, Cross, Drift, lerp, Line, OK, Ring, X0 } from "./parts";

const RX = 1490;
const LEFT_W = 290;

/**
 * Question 4. Question three's diagram again, and its four single points of
 * failure ringed as they are named: one load balancer, one store, one cache,
 * one counter. Losing the cache sends every read to the store. Then each is
 * answered (system-design.mdx): the balancer moves into a pair with a
 * standby, the store and the cache each gain a replica, and the counter stays
 * one machine, since a server with a block of IDs in hand works for hours
 * without it (data.ts, KEY.blockHours). Everything sorts into two
 * availability zones. The goal: no single machine's death causes an outage.
 */
export const SpofScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();
  // The app servers carry no ID range here, so they take a narrower box than
  // Question three's and leave the counter room between them.
  const { a: COL_A, b: COL_B, sideA: SIDE_A, sideB: SIDE_B } = ZONES;
  const D = diagramBoxes(y);
  const B = {
    ...D,
    lb: { ...D.lb, w: 220 },
    app1: { ...D.app1, cx: COL_A, w: 200 },
    app2: { ...D.app2, cx: COL_B, w: 200 },
    store: { ...D.store, w: 220 },
    // A little under the servers' centre line: the balancer's line to zone B
    // passes over it.
    counter: { cx: 960, cy: D.app1.cy + 14, w: 130, h: 62 },
  };

  const from = n.beat("q4").from;
  const qAt = n.word("q4", "Question four");
  const textAt = n.word("q4", "What is a single point of failure");
  const anyAt = n.word("q4", "It's any component");
  const fourAt = n.word("q4-count", "This diagram has four");
  const lbAt = n.word("q4-count", "one load balancer");
  const storeAt = n.word("q4-count", "one store");
  const cacheAt = n.word("q4-count", "one cache");
  const counterAt = n.word("q4-count", "and one counter");
  const loseAt = n.word("q4-lose", "Lose the cache");
  const everyAt = n.word("q4-lose", "every read lands on the store at once");
  const redundAt = n.word("q4-fix", "Remove each with redundancy");
  const pairAt = n.word("q4-fix", "active-passive pair");
  const standbyAt = n.word("q4-fix", "a standby takes over");
  const replAt = n.word("q4-fix", "Replicate the store");
  const failoverAt = n.word("q4-fix", "with failover to a replica");
  const cacheReplAt = n.word("q4-fix", "give the cache replicas too");
  const blockAt = n.word("q4-counter", "with a block in hand");
  const hoursAt = n.word("q4-counter", "for hours without it");
  const zonesAt = n.word("q4-zones", "spread it all across availability zones");
  const dcAt = n.word("q4-zones", "separate data centers in one region");
  const goalAt = n.word("q4-goal", "The goal");
  const noneAt = n.word("q4-goal", "no single machine's death causes an outage");
  const end = n.beat("q4-goal").to;

  // Where each primary stands: the centre column, then column A.
  const lb = at(B.lb, lerp(B.lb.cx, COL_A, ease(frame, pairAt, 20)));
  const store = at(B.store, lerp(B.store.cx, COL_A, ease(frame, replAt, 20)));
  const cache = at(B.cache, lerp(B.cache.cx, COL_A, ease(frame, cacheReplAt, 20)));
  const lbB = at(B.lb, COL_B);
  const storeB = at(B.store, COL_B);
  const cacheB = at(B.cache, COL_B);

  // The diagram returns as the question is read.
  const d0 = qAt + 4;
  const lost = ease(frame, loseAt, 10) * (1 - ease(frame, redundAt, 12));
  const flood = ease(frame, everyAt, 10) * (1 - ease(frame, redundAt, 12));
  const storeLine = flood > 0 ? `color-mix(in srgb, ${ACCENT} ${Math.round(flood * 100)}%, ${INK})` : INK;
  const ringsOut = zonesAt;
  // An arrow stops outside the ring of the box it reaches.
  const clear = (ringAt: number) => lerp(8, 24, ease(frame, ringAt, 14) * (1 - ease(frame, ringsOut, 10)));
  const [lbGap, storeGap, cacheGap, counterGap] = [lbAt, storeAt, cacheAt, counterAt].map(clear);

  // The zones: one column each, the counter with the first.
  const zoneTop = B.lb.cy - B.lb.h / 2 - 30;
  const zoneBot = B.store.cy + B.store.h / 2 + 30;
  const zones = [
    { x0: SIDE_A - 26, x1: 1080, name: "zone A" },
    { x0: 1112, x1: SIDE_B + 26, name: "zone B" },
  ];
  const zoneP = ease(frame, zonesAt, 18);

  const fixes = [
    { at: pairAt, text: "An active-passive pair" },
    { at: failoverAt, text: "A replica, with failover" },
    { at: cacheReplAt, text: "Cache replicas" },
    { at: blockAt, text: "Blocks of IDs in hand" },
    { at: zonesAt, text: "Two availability zones" },
  ];

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={lbAt} level={-35} />
      <Sfx name="el-pencil" at={storeAt} level={-35} />
      <Sfx name="el-pencil" at={cacheAt} level={-35} />
      <Sfx name="el-pencil" at={counterAt} level={-35} />
      <Sfx name="el-scratch" at={loseAt + 4} level={-34} />
      <Sfx name="el-sprinkle" at={everyAt} level={-33} />
      <Sfx name="el-whoosh" at={pairAt} level={-37} />
      <Sfx name="el-pop" at={standbyAt} level={-34} />
      <Sfx name="el-whoosh" at={replAt} level={-37} />
      <Sfx name="el-pop" at={failoverAt} level={-34} />
      <Sfx name="el-whoosh" at={cacheReplAt} level={-37} />
      <Sfx name="el-pop" at={cacheReplAt + 10} level={-34} />
      <Sfx name="el-tap" at={hoursAt} level={-34} />
      <Sfx name="el-pencil" at={zonesAt} level={-35} />
      <Sfx name="el-chime" at={noneAt} level={-35} />

      <Drift from={from} to={end + 30}>
        <QuestionCard n={4} at={qAt - 4} textAt={textAt - 4} size={54}>
          What is a single point of failure, and how do you remove one?
        </QuestionCard>

        {/* The zones, behind everything. */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: zoneP }}>
          {zones.map((z) => (
            <rect key={z.name} x={z.x0} y={zoneTop} width={z.x1 - z.x0} height={zoneBot - zoneTop} rx={22} fill="none" stroke={INK_SOFT} strokeWidth={2} strokeDasharray="9 7" />
          ))}
        </svg>
        {zones.map((z, i) => (
          <Line key={z.name} x={z.x0 + 4} y={zoneBot + 14} at={zonesAt + 8 + i * 4} size={22} weight={500} color={INK_SOFT}>
            {z.name}
          </Line>
        ))}

        {/* The diagram. */}
        <Box r={B.client} at={d0} title="Client" tone="quiet" />
        <Arrow points={between(B.client, lb, 8, lbGap)} at={d0 + 4} dur={10} />
        <Box r={lb} at={d0 + 4} title="Load balancer" sub={frame >= pairAt + 8 ? <span style={{ opacity: ease(frame, pairAt + 8, 10) }}>active</span> : undefined} />
        <Box r={B.app1} at={d0 + 6} title="App server" />
        <Box r={B.app2} at={d0 + 8} title="App server" />
        <Arrow points={between(lb, B.app1, lbGap, 8)} at={d0 + 8} />
        <Arrow points={between(lb, B.app2, lbGap, 8)} at={d0 + 10} />
        {/* The counter hands each server its blocks. */}
        <Box r={B.counter} at={d0 + 10} title="Counter" tone="plain" />
        {[B.app1, B.app2].map((app, i) => {
          const s = i ? 1 : -1;
          return (
            <Arrow
              key={i}
              points={[[B.counter.cx + s * (B.counter.w / 2 + counterGap), B.counter.cy], [app.cx - s * (app.w / 2 + 8), B.counter.cy]]}
              at={d0 + 14 + i * 2}
              dur={10}
              dash="6 5"
              color={INK_SOFT}
            />
          );
        })}
        <Box
          r={cache}
          at={d0 + 10}
          title="Cache"
          tone="data"
          tones={[
            { at: loseAt, tone: "quiet" },
            { at: redundAt, tone: "data" },
          ]}
        />
        <Box r={store} at={d0 + 12} title="Key-value store" tone="data" tones={[{ at: everyAt, tone: "bad" }, { at: redundAt, tone: "data" }]} />
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.85 * lost }}>
          <Arrow points={between(B.app1, cache, 8, cacheGap)} at={d0 + 14} />
          <Arrow points={between(B.app2, cache, 8, cacheGap)} at={d0 + 16} out={cacheReplAt} />
        </div>
        <Arrow points={sideRoute(B.app1, store, SIDE_A, 8, storeGap)} at={d0 + 14} dur={16} color={storeLine} width={2.4 + 1.6 * flood} />
        <Arrow points={sideRoute(B.app2, store, SIDE_B, 8, storeGap)} at={d0 + 16} dur={16} color={storeLine} width={2.4 + 1.6 * flood} out={replAt} />
        {lost > 0 ? (
          <div style={{ position: "absolute", left: cache.cx + cache.w / 2 + 22, top: cache.cy - 14, opacity: lost }}>
            <Cross at={loseAt + 4} size={28} />
          </div>
        ) : null}

        {/* Four single points of failure, then each answered. */}
        <Ring r={lb} at={lbAt} tones={[{ at: standbyAt, color: OK }]} out={ringsOut} />
        <Ring r={store} at={storeAt} tones={[{ at: failoverAt + 6, color: OK }]} out={ringsOut} />
        <Ring r={cache} at={cacheAt} tones={[{ at: cacheReplAt + 14, color: OK }]} out={ringsOut} />
        <Ring r={B.counter} at={counterAt} tones={[{ at: hoursAt, color: OK }]} out={ringsOut} />

        {/* The redundancy. */}
        <Box r={lbB} at={standbyAt} title="Load balancer" sub="standby" tone="quiet" dashed />
        <Arrow points={between(B.client, lbB)} at={standbyAt + 6} dash="7 6" color={INK_SOFT} />
        <Box r={storeB} at={failoverAt} title="Key-value store" sub="replica" tone="data" />
        <Arrow points={between(store, storeB, storeGap, 8)} at={failoverAt + 6} color={BAR} />
        <Line x={(COL_A + B.store.w / 2 + zones[0].x1) / 2} y={B.store.cy + 12} at={failoverAt + 10} size={22} weight={500} color={INK_SOFT} align="center" width={280}>
          copies, then takes over
        </Line>
        {/* Zone B's server still reads and writes the one live store. */}
        <Arrow points={overRoute(B.app2, store, SIDE_B, B.cache.cy + B.cache.h / 2, 60, 8, storeGap)} at={failoverAt + 8} dur={18} />
        <Box r={cacheB} at={cacheReplAt + 10} title="Cache" sub="replica" tone="data" />
        <Arrow points={between(cache, cacheB, cacheGap, 8)} at={cacheReplAt + 16} color={BAR} />
        <Arrow points={between(B.app2, cacheB)} at={cacheReplAt + 16} />
        <Line x={B.counter.cx} y={B.counter.cy + B.counter.h / 2 + 14} at={hoursAt} size={22} weight={500} align="center" width={200} style={{ lineHeight: 1.25 }}>
          a block lasts
          <br />≈ <Num>{Math.round(KEY.blockHours)}</Num> hours
        </Line>

        {/* What a single point of failure is. */}
        <Line x={X0} y={y(300)} at={anyAt} size={26} weight={500}>
          Single point of failure
        </Line>
        <Line x={X0} y={y(300) + 56} at={anyAt + 6} size={24} color={INK_SOFT} width={LEFT_W}>
          Any component whose failure takes the system down
        </Line>
        <Line x={X0} y={y(300) + 188} at={fourAt} size={26} weight={500} color={INK}>
          <span style={{ color: ACCENT_INK }}><Num>4</Num></span> in this diagram
        </Line>
        <Line x={X0} y={y(716)} at={everyAt} size={24} weight={500} color={INK} width={340} out={redundAt}>
          Every read lands on the store at once
        </Line>

        {/* The fixes, ticked as they are said. */}
        <Line x={RX} y={y(300)} at={redundAt} size={26} weight={500} width={330}>
          Remove each with redundancy
        </Line>
        {fixes.map((f, i) => (
          <div key={f.text} style={{ position: "absolute", left: RX, top: y(300) + 112 + i * 54, display: "flex", alignItems: "center", gap: 12, fontSize: 24, opacity: ease(frame, f.at, 10) }}>
            {frame >= f.at ? <Tick at={f.at + 4} size={22} /> : <span style={{ width: 22 }} />}
            <span style={{ ...label(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>{f.text}</span>
          </div>
        ))}
        <Line x={RX} y={y(300) + 112 + fixes.length * 54} at={dcAt} size={22} color={INK_SOFT} width={330}>
          Separate data centers in one region
        </Line>
        <Line x={RX} y={y(768)} at={noneAt} size={28} weight={500} color={INK} width={330}>
          No single machine’s death causes an outage.
        </Line>
        <Line x={RX} y={y(768) - 44} at={goalAt} size={24} weight={500} color={INK_SOFT}>
          The goal
        </Line>
      </Drift>
    </AbsoluteFill>
  );
};
