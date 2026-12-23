import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { NextLine } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { Box, Drift, INK_SOFT, Kicker, Line, Spot, Svg, X0 } from "./parts";

/**
 * The end of the part: the Next line as Part 7 is named, a model box, then a
 * dashed outline for the system around it (left empty: that is the next
 * part), and the dolphin back on the page.
 */
export const NextScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("next").from;
  const nextAt = n.word("next", "Next");
  const systemAt = n.word("next", "the system around");
  const end = n.beat("next").to;

  const SYS = { x: X0, y: y(270), w: 760, h: h(400) };
  const MODEL = { w: 240, h: h(86) };
  const sys = ease(frame, systemAt, 22);

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={from + 4} level={-30} />
      <Sfx name="el-pencil" at={systemAt} level={-35} />
      <Sfx name="el-chime" at={end + 10} level={-33} />

      <Drift from={from} to={end + 80} scale={0.016}>
        <Kicker at={from - 4}>Machine learning engineer interview questions</Kicker>

        <Box x={SYS.x + (SYS.w - MODEL.w) / 2} y={SYS.y + (SYS.h - MODEL.h) / 2} w={MODEL.w} h={MODEL.h} at={from} tone="data">
          Model
        </Box>
        <Svg opacity={sys}>
          <rect x={SYS.x} y={SYS.y} width={SYS.w} height={SYS.h} rx={10} fill="none" stroke={INK_SOFT} strokeWidth={2} strokeDasharray="8 7" />
        </Svg>
        <Line at={systemAt + 6} x={SYS.x + 28} y={SYS.y + h(24)} size={24} color={INK_SOFT}>
          The system around it
        </Line>

        <Spot id="dolphin" at={from + 4} x={1240} y={y(290)} w={500} />

        <NextLine at={nextAt} x={X0} y={y(780)} width={1000}>
          ML system design
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
