import React from "react";
import { Scene } from "../../components/Scene";
import { EditorialPage, type EditorialProps } from "../../editorial/Page";
import { useNarration } from "../../narration/NarrationContext";
import { AskScene } from "./AskScene";
import { BatchScene } from "./BatchScene";
import { FullScene } from "./FullScene";
import { HookScene } from "./HookScene";
import { PairsScene } from "./PairsScene";
import { SayScene } from "./SayScene";
import { ServeScene } from "./ServeScene";

/** Frames a scene is up before its beat's first word. */
const LEAD = 8;
/** Frames each scene stays up into the next, so cuts cross-fade. */
const OVERLAP = 6;

/**
 * "A case: the loss won't fall" (16:9), Part 11 and the last of the Machine
 * Learning Engineer interview videos, on the editorial page: one training
 * script with three quiet faults, debugged from "the loss won't go down" to
 * a service that works. The script stands in the same place in every scene
 * that shows it, its lines in the same rows, so each mended line is found by
 * eye. Every number is check.mjs's (results.json, data.ts), and every version
 * of the script on screen is one that check.mjs ran.
 *
 * Every scene boundary is a narration cue, so new audio re-times the cuts
 * along with every animation inside them.
 */
const SCENES: [string, React.FC][] = [
  ["hook", HookScene],
  ["ask", AskScene],
  ["batch", BatchScene],
  ["full", FullScene],
  ["pairs", PairsScene],
  ["serve", ServeScene],
  ["say", SayScene],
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

export const MleCase: React.FC<EditorialProps> = (props) => (
  <EditorialPage {...props}>
    <Scenes />
  </EditorialPage>
);
