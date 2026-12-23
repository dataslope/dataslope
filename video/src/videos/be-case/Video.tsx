import React from "react";
import { Scene } from "../../components/Scene";
import { EditorialPage, type EditorialProps } from "../../editorial/Page";
import { useNarration } from "../../narration/NarrationContext";
import { AskScene } from "./AskScene";
import { CloseScene } from "./CloseScene";
import { CodeScene } from "./CodeScene";
import { FixScene } from "./FixScene";
import { GrowthScene } from "./GrowthScene";
import { GuardScene } from "./GuardScene";
import { HookScene } from "./HookScene";
import { SayScene } from "./SayScene";
import { TraceScene } from "./TraceScene";
import { WhoScene } from "./WhoScene";

/** Frames a scene is up before its beat's first word. */
const LEAD = 8;
/** Frames each scene stays up into the next, so cuts cross-fade. */
const OVERLAP = 6;

/**
 * "A case: the slow endpoint" (16:9), Part 10 and the last of the Backend /
 * Software Engineer interview videos, on the editorial page. One vague
 * prompt, worked start to finish: ten causes that would answer any endpoint;
 * three questions of this one, read off one chart, and a rollback; the trace;
 * the release's one added line; who was slow, which is the picture the case
 * turns on; the fix, how its count grows, and what keeps it fixed; the answer
 * as it is said. Every count is measured and every time is modeled (check.mjs,
 * results.json, data.ts).
 *
 * Every scene boundary is a narration cue, so new audio re-times the cuts
 * along with every animation inside them.
 */
const SCENES: [string, React.FC][] = [
  ["hook", HookScene],
  ["ask", AskScene],
  ["trace", TraceScene],
  ["code", CodeScene],
  ["who", WhoScene],
  ["fix", FixScene],
  ["fix-flat", GrowthScene],
  ["guard", GuardScene],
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

export const BeCase: React.FC<EditorialProps> = (props) => (
  <EditorialPage {...props}>
    <Scenes />
  </EditorialPage>
);
