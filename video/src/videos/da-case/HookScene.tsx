import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BAR, body, INK, INK_SOFT, label } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { FINISHED } from "./data";
import { Answer, Drift, Hare, Headline, Kicker, Query, X0 } from "./parts";

/** The four calls: a month from signing up, one call a week. */
const LINE_X1 = 1180;
const callX = (week: number) => X0 + 60 + ((week - 0.5) / 4) * (LINE_X1 - X0 - 60);

/**
 * The prompt in the interviewer's words, what the onboarding is (four calls
 * along four weeks), then the fast answer whole: the query types itself, its
 * two rows come back, and the first mark lands on the scale at +40. Nothing
 * here says it is wrong.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("hook").from;
  const howAt = n.word("hook", "How would you");
  const whatAt = n.beat("hook-what").from;
  const callsAt = n.word("hook-what", "four calls");
  const weekAt = n.word("hook-what", "one a week");
  const queryAt = n.word("fast", "one query");
  const compareAt = n.word("fast", "compare them");
  const seventyAt = n.word("fast-result", "Seventy-one percent");
  const elseAt = n.word("fast-result", "Everyone else");
  const end = n.beat("fast-sell").to;

  const out = queryAt - 10;
  const lineY = y(500);
  // The query types from "one query" to "compare them", a line at a time.
  const lineAt = FINISHED.lines.map((_, i) => queryAt + ((compareAt - queryAt + 24) * i) / FINISHED.lines.length);
  const lineP = ease(frame, whatAt, 26) * (1 - ease(frame, out, 10));

  return (
    <AbsoluteFill>
      {[1, 2, 3, 4].map((w) => (
        <Sfx key={w} name="el-tap" at={callsAt + (w - 1) * 7} level={-34} />
      ))}
      <Sfx name="el-pencil" at={queryAt} level={-34} />
      <Sfx name="el-pop" at={seventyAt + 2} level={-32} />
      <Sfx name="el-pop" at={elseAt + 2} level={-34} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Kicker at={from}>A case, start to finish</Kicker>
        <Headline lead="Sales asks: is the new onboarding working?" at={from} size={68} />
        <Ink at={howAt - 2} dur={18} out={out} style={{ left: X0 - 26, top: y(262), whiteSpace: "nowrap" }}>
          <span style={{ ...body(40, true), color: INK_SOFT }}>How would you analyze this?</span>
        </Ink>

        {/* ── Four calls, one a week ── */}
        {lineP > 0 ? (
          <div style={{ position: "absolute", inset: 0, opacity: lineP }}>
            <div style={{ position: "absolute", left: X0, top: lineY - 1, width: (LINE_X1 - X0) * ease(frame, whatAt, 26), height: 3, background: INK }} />
            <div style={{ position: "absolute", left: X0, top: lineY - 12, width: 3, height: 26, background: INK }} />
            <div style={{ position: "absolute", left: X0, top: lineY + 30, ...label(24, INK_SOFT), whiteSpace: "nowrap" }}>Signs up</div>
            {[1, 2, 3, 4].map((w) => {
              const q = ease(frame, callsAt + (w - 1) * 7, 12);
              return (
                <React.Fragment key={w}>
                  <div style={{ position: "absolute", left: callX(w) - 22, top: lineY - 22, width: 44, height: 44, borderRadius: 22, background: BAR, transform: `scale(${q})` }} />
                  <div style={{ position: "absolute", left: callX(w) - 80, width: 160, top: lineY - 76, textAlign: "center", ...label(26, INK), opacity: q }}>Call {w}</div>
                  <div style={{ position: "absolute", left: callX(w) - 80, width: 160, top: lineY + 30, textAlign: "center", ...label(24, INK_SOFT), opacity: ease(frame, weekAt + (w - 1) * 4, 10) }}>
                    Week {w}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        ) : null}

        {/* ── The fast answer ── */}
        <Query at={queryAt - 6} lineAt={lineAt} />
        <Answer states={[{ stage: "finished", at: seventyAt - 12, rowAt: [seventyAt, elseAt] }]} />

        <Hare
          at={from + 8}
          box={{ left: 1370, top: y(300), width: 348, height: 500 }}
          to={{ at: queryAt - 12, box: { left: 1640, top: y(476), width: 190, height: 274 } }}
        />
      </Drift>
    </AbsoluteFill>
  );
};
