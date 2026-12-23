import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { body, HAIRLINE, INK, INK_SOFT, label, note, PAPER } from "../../editorial/style";
import { FigLabel, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { MONO } from "../../theme/fonts";
import { STOPWORDS } from "./data";
import { Drift, FIG_Y, Headline, Kicker, Mark, X0 } from "./parts";

const COL_X = [560, 1220];
const COL_W = 600;
const HEAD_Y = 340;
const ROW_Y = [430, 580, 690];

/**
 * Part 2, rules against learning, briefly: the lesson's table, two columns,
 * each cell inked as the narration reaches it, a real rule (NLTK's stopword
 * list, its first words and its length) under "rules", and the rules'
 * side marked at the end.
 */
export const RulesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const from = n.beat("rules").from;
  const rulesAt = n.word("rules", "rules");
  const knowAt = n.word("rules", "already know");
  const stopAt = n.word("rules", "stopwords");
  const noDataAt = n.word("readable", "no training data");
  const readAt = n.word("readable", "read");
  const learnedAt = n.word("learning", "learned");
  const examplesAt = n.word("learning", "labeled examples");
  const plainAt = n.word("learning", "plain text");
  const powerfulAt = n.word("opaque", "powerful");
  const countsAt = n.word("counts", "Rules and counts");
  const intuitionAt = n.word("counts", "the intuition");
  const pipelineAt = n.word("pipe-in", "pipeline");
  const end = n.beat("pipeline").from;

  const rows = [
    { head: "Built from", headAt: knowAt - 6, cells: [{ text: "What people already know", at: knowAt - 2 }, { text: "Labeled examples", at: examplesAt - 2 }] },
    { head: "Training data", headAt: noDataAt - 6, cells: [{ text: "None", at: noDataAt }, { text: "Lots of it", at: examplesAt + 6 }] },
    { head: "You get", headAt: readAt - 6, cells: [{ text: "Reasons you can read", at: readAt }, { text: "Powerful, but opaque", at: powerfulAt - 2 }] },
  ];

  return (
    <AbsoluteFill>
      {/* ── Sound ── */}
      <Sfx name="el-tap" at={rulesAt - 2} level={-30} />
      <Sfx name="el-pop" at={stopAt} level={-32} />
      <Sfx name="el-tap" at={learnedAt - 2} level={-30} />
      <Sfx name="el-pencil" at={countsAt} level={-34} />

      <Kicker at={from - 10}>Rules or learning</Kicker>
      <Headline lead="Write the rules," turn="or learn them." at={from - 6} turnAt={learnedAt - 6} />

      <Drift from={from} to={end} amount={0.012} origin="50% 50%">
        <FigLabel n="8" title="Two ways to build a step" at={from + 2} x={X0} y={y(FIG_Y)} />

        {/* The side these videos take: the highlighter on its column's head, where a
            wash behind the whole column once sat as a card. */}
        <Ink at={countsAt} dur={14} style={{ left: COL_X[0], top: y(ROW_Y[2] + 92), whiteSpace: "nowrap" }}>
          <span style={{ ...label(24, INK), fontWeight: 500 }}>
            Rules and counts<span style={{ opacity: ease(frame, intuitionAt - 4, 12) }}>: where the intuition lives</span>
          </span>
        </Ink>

        {/* Column heads */}
        <Ink at={rulesAt - 4} dur={14} style={{ left: COL_X[0], top: y(HEAD_Y), whiteSpace: "nowrap" }}>
          <span style={{ ...body(44), color: INK, fontWeight: 500 }}>
            <Mark at={countsAt}>Rules</Mark>
          </span>
        </Ink>
        <Ink at={learnedAt - 4} dur={14} style={{ left: COL_X[1], top: y(HEAD_Y), whiteSpace: "nowrap" }}>
          <span style={{ ...body(44), color: INK, fontWeight: 500 }}>Learning</span>
        </Ink>
        <div
          style={{
            position: "absolute",
            left: X0,
            top: y(HEAD_Y) + 66,
            width: 1680 * ease(frame, rulesAt, 16),
            height: 2,
            background: INK,
          }}
        />

        {rows.map((r, i) => (
          <React.Fragment key={r.head}>
            <Ink at={r.headAt} dur={14} style={{ left: X0, top: y(ROW_Y[i]) + 4, whiteSpace: "nowrap" }}>
              <span style={{ ...label(24, INK_SOFT) }}>{r.head}</span>
            </Ink>
            {r.cells.map((c, j) => (
              <Ink key={j} at={c.at} dur={16} style={{ left: COL_X[j], top: y(ROW_Y[i]), whiteSpace: "nowrap" }}>
                <span style={{ ...body(34), color: INK }}>{c.text}</span>
              </Ink>
            ))}
            {i > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: X0,
                  top: y(ROW_Y[i]) - 26,
                  width: 1680 * ease(frame, r.headAt, 14),
                  height: 1,
                  background: HAIRLINE,
                  opacity: 0.5,
                }}
              />
            ) : null}
          </React.Fragment>
        ))}

        {/* A real rule: NLTK's stopword list. */}
        <Ink at={stopAt - 2} dur={16} style={{ left: COL_X[0], top: y(ROW_Y[0]) + 52, whiteSpace: "nowrap" }}>
          <span style={{ ...note(24, INK_SOFT) }}>like NLTK’s stopword list, about {STOPWORDS.about} words:</span>
        </Ink>
        <Ink at={stopAt + 4} dur={16} style={{ left: COL_X[0], top: y(ROW_Y[0]) + 86, whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: MONO, fontSize: 24, color: INK }}>{STOPWORDS.first.slice(0, 4).join(", ")}, …</span>
        </Ink>
        {/* The other way to learn: from text nobody labeled. */}
        <Ink at={plainAt - 2} dur={16} style={{ left: COL_X[1], top: y(ROW_Y[0]) + 48, whiteSpace: "nowrap" }}>
          <span style={{ ...body(34), color: INK }}>or a huge amount of plain text</span>
        </Ink>
        {/* As the narration turns to the pipeline, learning steps back. */}
        <div
          style={{
            position: "absolute",
            left: COL_X[1] - 20,
            top: y(HEAD_Y) - 18,
            width: COL_W + 40,
            height: y(ROW_Y[2] + 74) - y(HEAD_Y) + 18,
            background: PAPER,
            opacity: 0.55 * ease(frame, pipelineAt - 4, 18),
          }}
        />
      </Drift>
    </AbsoluteFill>
  );
};
