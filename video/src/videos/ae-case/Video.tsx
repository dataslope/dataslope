import React from "react";
import { Scene } from "../../components/Scene";
import { EditorialPage, type EditorialProps } from "../../editorial/Page";
import { useNarration } from "../../narration/NarrationContext";
import { AskScene } from "./AskScene";
import { BridgeScene } from "./BridgeScene";
import { CloseScene } from "./CloseScene";
import { GrainScene } from "./GrainScene";
import { HookScene } from "./HookScene";
import { SayScene } from "./SayScene";
import { TurnScene } from "./TurnScene";

/** Frames a scene is up before its beat's first word. */
const LEAD = 8;
/** Frames each scene stays up into the next, so cuts cross-fade. */
const OVERLAP = 6;

/**
 * "A case: design the tables" (16:9), Part 10 and the last of the Analytics
 * Engineer interview prep videos, on the editorial page: one open-ended
 * modeling case, start to finish, for a made-up subscription company. Every
 * table, query and number ran in Postgres (check.mjs, results.json, data.ts).
 *
 * Two charts carry it, and each is drawn more than once in the same place at
 * the same scale (parts.tsx): the year's invoices and recurring revenue on
 * one dollar axis, and June's change as a waterfall, first by subscription
 * and then by customer.
 *
 * Every scene boundary is a narration cue, so new audio re-times the cuts
 * along with every animation inside them.
 */
const SCENES: [string, React.FC][] = [
  ["hook", HookScene],
  ["ask", AskScene],
  ["grain", GrainScene],
  ["bridge", BridgeScene],
  ["turn", TurnScene],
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
          <Scene key={id} from={i === 0 ? 0 : cut(id)} to={next ? until(cut(next[0])) : durationInFrames + OVERLAP} fade={6}>
            <Body />
          </Scene>
        );
      })}
    </>
  );
};

export const AeCase: React.FC<EditorialProps> = (props) => (
  <EditorialPage {...props}>
    <Scenes />
  </EditorialPage>
);
