import React from "react";
import { Scene } from "../../components/Scene";
import { EditorialPage, type EditorialProps } from "../../editorial/Page";
import { useNarration } from "../../narration/NarrationContext";
import { AskScene } from "./AskScene";
import { CloseScene } from "./CloseScene";
import { FinishScene } from "./FinishScene";
import { HookScene } from "./HookScene";
import { JuneScene } from "./JuneScene";
import { GapScale } from "./parts";
import { SayScene } from "./SayScene";
import { SureScene } from "./SureScene";

/** Frames a scene is up before its beat's first word. */
const LEAD = 8;
/** Frames each scene stays up into the next, so cuts cross-fade. */
const OVERLAP = 6;

/**
 * "A case: the new onboarding" (16:9), Part 9 and the last of the Data
 * Analyst interview prep videos, on the editorial page: one open question
 * from the prompt to the recommendation. Every query and result ran in
 * Postgres (check.mjs, results.json, data.ts).
 *
 * The scale of points at the foot of the page belongs to the video rather
 * than to a scene: it is drawn once, over the cuts, so it never moves while
 * the scenes above it change.
 */
const SCENES: [string, React.FC][] = [
  ["hook", HookScene],
  ["ask", AskScene],
  ["finish", FinishScene],
  ["june", JuneScene],
  ["sure", SureScene],
  ["say", SayScene],
  ["close", CloseScene],
];

const Scenes: React.FC = () => {
  const { beat, durationInFrames } = useNarration();
  const cut = (id: string) => beat(id).from - LEAD;
  const until = (frame: number) => frame + OVERLAP;
  return (
    <>
      {SCENES.map(([id, Body], i) => {
        const next = SCENES[i + 1];
        return (
          <Scene
            key={id}
            from={i === 0 ? 0 : cut(id)}
            to={next ? until(cut(next[0])) : durationInFrames + OVERLAP}
            fade={6}
          >
            <Body />
          </Scene>
        );
      })}
    </>
  );
};

/** The scale, with each answer landing on the word that gives it. */
const Spine: React.FC = () => {
  const n = useNarration();
  return (
    <GapScale
      axisAt={n.word("fast-result", "Everyone else")}
      fastAt={n.word("fast-sell", "forty-point gap")}
      neededAt={n.word("ask-decide", "five more customers") + 14}
      flipAt={n.word("flip", "forty-five")}
      thatAt={n.word("june", "that one")}
      honestAt={n.word("june-three", "Three points")}
      whiskerAt={n.word("sure", "two points either way")}
      again={[n.word("close", "Plus forty"), n.word("close", "minus thirteen"), n.word("close", "plus three")]}
      onlyAt={n.word("close", "Only the last")}
    />
  );
};

export const DaCase: React.FC<EditorialProps> = (props) => (
  <EditorialPage {...props}>
    <Scenes />
    <Spine />
  </EditorialPage>
);
