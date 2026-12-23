import React from "react";
import { Scene } from "../../components/Scene";
import { EditorialPage, type EditorialProps } from "../../editorial/Page";
import { useNarration } from "../../narration/NarrationContext";
import { AskScene } from "./AskScene";
import { HookScene } from "./HookScene";
import { LeakScene } from "./LeakScene";
import { SayScene } from "./SayScene";
import { StayScene } from "./StayScene";
import { UseScene } from "./UseScene";

/** Frames a scene is up before its beat's first word. */
const LEAD = 8;
/** Frames each scene stays up into the next, so cuts cross-fade. */
const OVERLAP = 6;

/**
 * "A case: who will cancel?" (16:9), Part 12 and the last of the Data
 * Scientist interview prep videos, on the editorial page: one modeling case,
 * from the interviewer's sentence to the answer. Every number came out of
 * check.mjs (results.json, data.ts), on simulated salons the screen calls
 * simulated.
 *
 * Every scene boundary is a narration cue, so new audio re-times the cuts
 * along with every animation inside them.
 */
const SCENES: [string, React.FC][] = [
  ["hook", HookScene],
  ["ask", AskScene],
  ["leak", LeakScene],
  ["use", UseScene],
  ["stay", StayScene],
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

export const DsCase: React.FC<EditorialProps> = (props) => (
  <EditorialPage {...props}>
    <Scenes />
  </EditorialPage>
);
