import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { INK, TABULAR, note } from "../../editorial/style";
import { Badge, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { Listing as PythonListing } from "../da-pandas/parts";
import { Listing, listingHeight, MARK_BAD, Strike } from "../da-sql/parts";
import { WRONG } from "./data";
import { Drift, Headline, Kicker, Mark, OK_INK, X0 } from "./parts";

const LIST_Y = 300;
const SIZE = 24;
/** The query's listing holds its longest line; the model's starts past it and
 *  ends at the page's right margin. */
const QUERY_W = 806;
const MODEL_X = X0 + QUERY_W + 74;
const MODEL_W = 1780 - MODEL_X;
const ROUNDS_Y = 716;

/** What a listing reports, and, from `wrongAt`, what it should have: the
 *  first number struck, the right one beside it, and why under both. */
const Verdict: React.FC<{
  x: number;
  y: number;
  at: number;
  wrongAt: number;
  what: string;
  says: string;
  really: string;
  why: string;
}> = ({ x, y, at, wrongAt, what, says, really, why }) => {
  const frame = useCurrentFrame();
  return (
    <Note at={at} x={x} y={y}>
      <div style={{ ...note(40, INK), fontWeight: 500, whiteSpace: "nowrap", ...TABULAR }}>
        {what}:{" "}
        <Strike at={wrongAt}>{says}</Strike>
        <span style={{ color: OK_INK, marginLeft: 22, opacity: ease(frame, wrongAt + 8, 10) }}>{really}</span>
      </div>
      <div style={{ ...note(25, INK), marginTop: 10, whiteSpace: "nowrap", opacity: ease(frame, wrongAt + 14, 12) }}>{why}</div>
    </Note>
  );
};

/**
 * Why the rounds ask what they ask (`ai`): a query and a model an assistant
 * could have written, each printed as it is named, each reporting a perfect
 * hundred. As "wrong" is said, both scores are struck for the real ones, with
 * the reason under each: the inner join dropped the users who left, and the
 * tree was scored on its own training rows. Parts 10 and 3 take them apart.
 * Then the coding rounds that allow an assistant and those that ban it, and
 * the advice that covers both (`ai-rounds`).
 */
export const AiScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("ai").from;
  const queryAt = n.word("ai", "write the query");
  const modelAt = n.word("ai", "fit the model");
  const tellAt = n.word("ai", "whether you can tell");
  const wrongAt = n.word("ai", "when it's wrong");
  const allowAt = n.word("ai-rounds", "some coding rounds allow an assistant");
  const gradeAt = n.word("ai-rounds", "grade how you check its work");
  const banAt = n.word("ai-rounds", "Others ban it");
  const askAt = n.word("ai-rounds", "ask the recruiter about each round");
  const end = n.beat("ai-rounds").to;

  const top = y(LIST_Y);
  const verdictY = top + listingHeight(WRONG.query.lines.length, SIZE) + h(24);
  const roundsY = y(ROUNDS_Y);
  const line: React.CSSProperties = { ...note(28, INK), whiteSpace: "nowrap" };

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={queryAt} level={-33} />
      <Sfx name="el-tap" at={modelAt} level={-33} />
      <Sfx name="el-scratch" at={wrongAt + 2} level={-32} />
      <Sfx name="el-pop" at={banAt + 4} level={-32} />

      <Drift from={from} to={end + 40}>
        <Kicker at={from}>What every round tests</Kicker>
        <Headline lead="An assistant can write it." turn="Can you tell when it’s wrong?" at={from + 2} turnAt={tellAt - 2} size={62} />

        <Listing
          lines={WRONG.query.lines}
          x={X0}
          top={top}
          width={QUERY_W}
          size={SIZE}
          at={queryAt - 4}
          marks={[{ line: WRONG.query.lines.length - 1, at: wrongAt + 14, color: MARK_BAD }]}
        />
        <Verdict
          x={X0}
          y={verdictY}
          at={queryAt + 14}
          wrongAt={wrongAt}
          what="Retention"
          says={WRONG.query.says}
          really={WRONG.query.really}
          why="The join dropped the users who left"
        />

        <PythonListing
          lines={WRONG.model.lines}
          x={MODEL_X}
          top={top}
          width={MODEL_W}
          size={SIZE}
          at={modelAt - 4}
          marks={[{ line: WRONG.model.lines.length - 1, at: wrongAt + 18, color: MARK_BAD }]}
        />
        <Verdict
          x={MODEL_X}
          y={verdictY}
          at={modelAt + 14}
          wrongAt={wrongAt + 4}
          what="Accuracy"
          says={WRONG.model.says}
          really={WRONG.model.really}
          why="Scored on the rows it trained on"
        />

        {/* ── The rule of each round ── */}
        <Note at={allowAt - 2} x={X0} y={roundsY}>
          <div style={{ ...line, display: "flex", alignItems: "center", gap: 14 }}>
            An assistant in a coding round:
            {[
              { at: allowAt + 6, text: "allowed" },
              { at: banAt, text: "banned" },
            ].map((b, i) => {
              const q = ease(frame, b.at - 2, 12);
              return (
                <React.Fragment key={b.text}>
                  {i ? <span style={{ opacity: q }}>or</span> : null}
                  {/* One neutral hue for both: neither rule is the right answer. */}
                  <Badge tone="blue" size={28} style={{ opacity: q, transform: `scale(${0.8 + 0.2 * q})` }}>
                    {b.text}
                  </Badge>
                </React.Fragment>
              );
            })}
          </div>
        </Note>
        <Note at={gradeAt - 2} x={X0} y={roundsY + h(66)}>
          <span style={line}>If it’s allowed, you’re graded on how you check its work</span>
        </Note>
        <Note at={askAt - 2} x={X0} y={roundsY + h(118)}>
          <span style={line}>
            <Mark at={askAt + 2}>Ask the recruiter about each round</Mark>
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
