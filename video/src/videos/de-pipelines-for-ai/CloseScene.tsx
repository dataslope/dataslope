import React from "react";
import { AbsoluteFill } from "remotion";
import { useLayout } from "../../editorial/layout";
import { NextLine } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { HERO } from "./data";
import { Chip, Drift, Headline, Kicker, Spot, X0 } from "./parts";

/**
 * The close: the three habits every answer came back to, as chips, with the
 * llama back on the page, then the bridge into the case, which needs all
 * three.
 */
export const CloseScene: React.FC = () => {
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("close").from;
  const elevenAt = n.word("close", "Eleven questions");
  const habitsAt = n.word("close", "the same habits under all of them");
  const habits = [
    { text: "Load incrementally", at: n.word("close", "load incrementally") },
    { text: "Write idempotently", at: n.word("close", "write idempotently") },
    { text: "Make a delete really delete", at: n.word("close", "make a delete really delete") },
  ];
  const nextAt = n.word("next", "Next");
  const end = n.beat("next").to;

  return (
    <AbsoluteFill>
      {habits.map((c) => (
        <Sfx key={c.text} name="el-tap" at={c.at} level={-35} />
      ))}
      <Sfx name="el-chime" at={nextAt} level={-34} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Kicker at={from}>Data engineer interview questions</Kicker>
        <Headline lead="Eleven questions," turn="the same habits." at={elevenAt - 2} turnAt={habitsAt - 2} size={68} />

        {habits.map((c, i) => (
          <Chip key={c.text} x={X0} y={y(370) + i * h(96)} at={c.at - 2} size={34} tone="green">
            {c.text}
          </Chip>
        ))}
        <Spot id={HERO.id} at={elevenAt + 6} left={1250} top={y(330)} width={490} height={Math.round((490 * HERO.h) / HERO.w)} />
        <NextLine at={nextAt} x={X0} y={y(720)} width={1000}>
          a case, start to finish, that needs all three habits
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
