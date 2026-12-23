import React from "react";
import { Scene } from "../../components/Scene";
import { EditorialPage, type EditorialProps } from "../../editorial/Page";
import { useNarration } from "../../narration/NarrationContext";
import { AskScene } from "./AskScene";
import { HookScene } from "./HookScene";
import { GapReadout } from "./parts";
import { RunScene } from "./RunScene";
import { SayScene } from "./SayScene";
import { ShipScene } from "./ShipScene";
import { TurnScene } from "./TurnScene";

/** Frames a scene is up before its beat's first word. */
const LEAD = 8;
/** Frames each scene stays up into the next, so cuts cross-fade. */
const OVERLAP = 6;

/**
 * "A case: load the orders" (16:9), Part 12 of the Data Engineer interview
 * prep videos, on the editorial page: one vague prompt worked start to
 * finish. Every number and row ran in Postgres (check.mjs, results.json,
 * data.ts).
 *
 * The gap between the warehouse and the app is drawn over the scenes rather
 * than in them, so it stays put while they change under it and reads as one
 * number: exact on the first night, far over, a little short, and exact.
 *
 * Every scene boundary is a narration cue, so new audio re-times the cuts
 * along with every animation inside them.
 */
const SCENES: [string, React.FC][] = [
  ["hook", HookScene],
  ["ask", AskScene],
  ["run", RunScene],
  ["turn", TurnScene],
  ["ship", ShipScene],
  ["say", SayScene],
];

const Scenes: React.FC = () => {
  const { beat, word, durationInFrames } = useNarration();
  const cut = (id: string) => beat(id).from - LEAD;
  const until = (frame: number) => frame + OVERLAP;
  const overAt = word("run-gap", "over a hundred sixty thousand");
  const shortAt = word("turn-gap", "The extra hundred sixty thousand is gone");
  const evenAt = word("ship-nights", "matches to the cent");
  return (
    <>
      {SCENES.map(([id, Body], i) => {
        const next = SCENES[i + 1];
        return (
          <Scene
            key={id}
            // The first scene is fully up at frame 0, so the video's first
            // frame is not a blank page.
            from={i === 0 ? -6 : cut(id)}
            to={next ? until(cut(next[0])) : durationInFrames + OVERLAP}
            fade={6}
          >
            <Body />
          </Scene>
        );
      })}
      <GapReadout
        steps={[
          { at: 0, job: "append", night: 0 },
          { at: overAt, job: "append", night: 2, dur: 34 },
          // Counts down while "is gone" is said, and lands on "forty-one".
          { at: shortAt, job: "merge", night: 2, dur: word("turn-gap", "forty-one dollars") - shortAt },
          { at: evenAt, job: "ship", night: 2, dur: 16 },
        ]}
        shown={[
          { from: word("hook-runs", "to the cent") - 4, to: cut("ask") },
          { from: word("run-gap", "The warehouse says") - 4, to: cut("say") },
        ]}
      />
    </>
  );
};

export const DeCase: React.FC<EditorialProps> = (props) => (
  <EditorialPage {...props}>
    <Scenes />
  </EditorialPage>
);
