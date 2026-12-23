import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BLUE_INK, headline } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { HERO } from "./data";
import { Customers, DotAxes, dotScale, Drift, Kicker, Line, pulse, Spot, type DotGeo } from "./parts";

/**
 * The clump and the few again, small, named as the first answer already had
 * them: fine for most people, terrible for a few, and the few were the shops.
 * The hound is still at it beside them. Then the only words worth carrying
 * into the next one.
 */
export const CloseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("close").from;
  const fineAt = n.word("close", "fine for most people");
  const terribleAt = n.word("close", "terrible for a few");
  const whoAt = n.word("close", "who the few were");
  const holdAt = n.word("close", "hold the fix");
  const slowAt = n.word("close", "slow for whom");
  const end = n.durationInFrames;

  const g: DotGeo = { x0: 170, x1: 1000, top: y(190), base: y(560) };
  const { sx, sy } = dotScale(g);
  const size = 136 * (1 + 0.012 * pulse(frame, slowAt + 20, 26));

  return (
    <AbsoluteFill>
      <Sfx name="el-sprinkle" at={from + 2} level={-35} />
      <Sfx name="el-pencil" at={holdAt} level={-36} />
      <Sfx name="el-chime" at={slowAt + 26} level={-34} />

      <Drift from={from} to={end} scale={0.03}>
        <Kicker at={from}>The first answer</Kicker>
        <DotAxes geo={g} at={from - 4} small />
        <Customers geo={g} at={from - 2} people={from - 60} shops={from - 60} red={terribleAt - 4} r={4.4} swell={whoAt} />
        <Line x={sx(0.56)} y={sy(138) - 54} at={fineAt} size={28} color={BLUE_INK}>
          Fine for most
        </Line>
        <Line x={sx(190)} y={sy(2600) - 20} at={terribleAt} size={28} color={ACCENT_INK} align="right">
          Terrible for a few
        </Line>
        <Line x={g.x1} y={sy(1100) + 20} at={whoAt} size={28} align="right">
          The shops
        </Line>

        <Spot id={HERO.id} at={from + 4} left={1096} top={y(350)} width={720} height={(720 * HERO.h) / HERO.w} />
        <Ink at={holdAt} dur={16} style={{ left: 96, top: y(664), whiteSpace: "nowrap", ...headline(54) }}>
          Hold the fix, and ask:
        </Ink>
        <Ink at={slowAt - 2} dur={24} style={{ left: 90, top: y(664) + 76, whiteSpace: "nowrap", ...headline(size) }}>
          Slow for whom?
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
