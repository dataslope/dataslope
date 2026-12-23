import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BAR, body, HAIRLINE, INK, INK_SOFT, label, note } from "../../editorial/style";
import { FigLabel, Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { MOON } from "./data";
import { Arrow, Drift, GOOD, GOOD_INK, Headline, Kicker, Marked, Spot, Svg, Tag, X0 } from "./kit";

/** Fig. 18: the request over two columns, the training between them. */
const ASK_Y = 322;
const COL_Y = 470;
const LEFT_W = 620;
const MID0 = 790;
const MID1 = 1090;
const RIGHT_X = 1140;
const RIGHT_W = 640;
const ARROW_Y = 640;
/** "Explain the moon landing": the words the voice says, marked as it does. */
const TASK = MOON.prompt.indexOf(" to a");

/**
 * Raw, ask, again, reason-in: how a machine that only continues text becomes
 * an assistant. One request, put to GPT-3 (trained only to continue text) and
 * to the same model trained again on good answers and people's ratings, as
 * OpenAI published them in January 2022 (data.ts MOON). The last beat turns
 * to reasoning models, which take that second training further.
 */
export const AssistantScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();
  const start = n.beat("raw").from;
  const assistantAt = n.word("raw", "assistant");
  const howAt = n.word("raw", "So how");
  const freshAt = n.word("ask", "freshly trained");
  const explainAt = n.word("ask", "explain");
  const moreAt = n.word("ask", "write more");
  const plausibleAt = n.word("ask", "plausible continuation");
  const againAt = n.word("again", "trained again");
  const goodAt = n.word("again", "good answers");
  const ratingsAt = n.word("again", "ratings");
  const helpfulAt = n.word("again", "helpful reply");
  const likeliestAt = n.word("again", "likeliest");
  const reasonAt = n.beat("reason-in").from;
  const furtherAt = n.word("reason-in", "further");

  const colY = y(COL_Y);
  const arrowY = y(ARROW_Y);

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={start - 2} level={-31} />
      {MOON.raw.map((_, k) => (
        <Sfx key={k} name="el-pencil" at={moreAt + k * 9} level={-37} />
      ))}
      <Sfx name="el-tap" at={goodAt - 2} level={-30} />
      <Sfx name="el-tap" at={ratingsAt - 2} level={-30} />
      <Sfx name="el-chime" at={likeliestAt} level={-33} />

      <Drift from={start} to={n.beat("think").from} amount={0.012} origin="45% 60%">
        <Kicker at={start - 6}>From model to assistant</Kicker>
        <Headline lead="It only continues text." turn="So why does it answer?" at={start - 4} turnAt={assistantAt - 10} out={againAt - 8} />
        <Headline lead="It’s trained again," turn="until the helpful reply is likeliest." at={againAt - 4} turnAt={helpfulAt - 2} out={reasonAt - 8} />
        <Headline lead="Reasoning models take it" turn="one step further." at={reasonAt - 4} turnAt={furtherAt - 12} />

        <FigLabel n="18" title="One request, before and after a second training" at={howAt - 10} x={X0} y={y(250)} />
        <Ink at={howAt - 4} dur={24} style={{ left: X0, top: y(ASK_Y), whiteSpace: "nowrap" }}>
          <span style={{ ...body(36), color: INK, marginLeft: "-0.18em" }}>
            <Marked at={explainAt - 2} out={againAt - 8}>“{MOON.prompt.slice(0, TASK)}</Marked>
            {MOON.prompt.slice(TASK)}”
          </span>
        </Ink>

        {/* Before: more requests like it, line by line. */}
        <Svg opacity={ease(frame, freshAt - 2, 12)}>
          <line x1={X0} x2={X0 + LEFT_W} y1={colY} y2={colY} stroke={BAR} strokeWidth={3} />
        </Svg>
        <Ink at={freshAt - 2} dur={12} style={{ left: X0, top: colY + 14, whiteSpace: "nowrap" }}>
          <span style={label(22, INK_SOFT)}>Trained only to continue text (GPT-3)</span>
        </Ink>
        <div style={{ position: "absolute", left: X0, top: colY + h(66), width: LEFT_W, display: "flex", flexDirection: "column", gap: 16 }}>
          {MOON.raw.map((line, k) => (
            <Ink key={line} at={moreAt - 2 + k * 9} dur={14} style={{ position: "relative" }}>
              <div style={{ ...body(30), color: INK, paddingBottom: 14, borderBottom: `1px solid ${HAIRLINE}` }}>{line}</div>
            </Ink>
          ))}
          <Ink at={plausibleAt - 2} dur={14} style={{ position: "relative", marginTop: 8, whiteSpace: "nowrap" }}>
            <div style={{ ...body(28, true), color: INK }}>
              A plausible continuation, and <span style={{ color: ACCENT_INK }}>no answer.</span>
            </div>
          </Ink>
        </div>

        {/* The second training, in its two steps. */}
        <Note at={goodAt - 4} x={(MID0 + MID1) / 2} y={arrowY - h(116)} from="up" style={{ transform: "translateX(-50%)" }}>
          <Tag tone="green" size={22}>
            Good answers
          </Tag>
        </Note>
        <Note at={ratingsAt - 6} x={(MID0 + MID1) / 2} y={arrowY - h(62)} from="up" style={{ transform: "translateX(-50%)" }}>
          <Tag tone="green" size={22}>
            People’s ratings
          </Tag>
        </Note>
        <Arrow from={[MID0, arrowY]} to={[MID1, arrowY]} at={againAt} color={INK_SOFT} />

        {/* After: the same request, answered. */}
        <Svg opacity={ease(frame, helpfulAt - 4, 12)}>
          <line x1={RIGHT_X} x2={RIGHT_X + RIGHT_W} y1={colY} y2={colY} stroke={GOOD} strokeWidth={3} />
        </Svg>
        <Ink at={helpfulAt - 4} dur={12} style={{ left: RIGHT_X, top: colY + 14, whiteSpace: "nowrap" }}>
          <span style={label(22, GOOD_INK)}>Trained again (InstructGPT)</span>
        </Ink>
        <Ink at={helpfulAt} dur={22} style={{ left: RIGHT_X, top: colY + h(66), width: RIGHT_W }}>
          <div style={{ ...body(34), color: INK }}>{MOON.assistant}</div>
        </Ink>

        <Note at={helpfulAt + 12} x={RIGHT_X + RIGHT_W} y={y(852)} align="right">
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>Source: OpenAI, Aligning language models to follow instructions, January 2022</span>
        </Note>
      </Drift>
      <Spot id="llm-generation-parrot" at={start - 2} left={1560} top={y(70)} width={250} height={h(270)} />
    </AbsoluteFill>
  );
};
