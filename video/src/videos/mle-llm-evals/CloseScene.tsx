import React from "react";
import { AbsoluteFill } from "remotion";
import { useLayout } from "../../editorial/layout";
import { headline, INK, INK_SOFT } from "../../editorial/style";
import { Ink, NextLine } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { Drift, Kicker, Line, Spot, X0 } from "./parts";

/** The pelican, back where the video opened. */
const BIRD = { left: 1450, top: 300, w: 320, h: 479 };

/**
 * The close of the questions. The two things every round on the track asks,
 * inked one after the other as the headline in the serif, with the pelican
 * back beside them; then the bridge to the case that ends the track.
 */
export const CloseScene: React.FC = () => {
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("close").from;
  const roundAt = n.word("close", "every round on this track");
  const holdAt = n.word("close", "will it hold up");
  const knowAt = n.word("close", "how would you know");
  const nextAt = n.word("next", "Next");
  const end = n.beat("next").to;

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={from + 4} level={-31} />
      <Sfx name="el-pencil" at={holdAt + 2} level={-35} />
      <Sfx name="el-pencil" at={knowAt + 2} level={-35} />
      <Sfx name="el-chime" at={nextAt} level={-34} />

      <Drift from={from} to={end + 80}>
        <Kicker at={from - 4}>Machine learning engineer interview questions</Kicker>
        <Spot id="mle-llm-evals-pelican" at={from + 2} left={BIRD.left} top={y(BIRD.top)} width={BIRD.w} height={BIRD.h} amp={4} />

        <Line x={X0 - 4} y={y(380)} at={roundAt - 4} size={28} color={INK_SOFT}>
          From bias and variance to agents, every round asks
        </Line>
        <Ink at={holdAt} dur={20} style={{ left: 92, top: y(450), whiteSpace: "nowrap", ...headline(80) }}>
          Will it hold up on data it hasn&apos;t seen?
        </Ink>
        <Ink at={knowAt} dur={20} style={{ left: 92, top: y(450) + 104, whiteSpace: "nowrap", ...headline(80), color: INK }}>
          How would you know?
        </Ink>
        <NextLine at={nextAt} x={96} y={y(730)} width={1000}>
          a case, start to finish
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
