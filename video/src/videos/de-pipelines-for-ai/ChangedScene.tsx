import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, HAIRLINE, HIGHLIGHT, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { Drift, Mark, X0 } from "./parts";

const BASE_Y = 600;
const BLOCK_W = 384;
const BLOCK_GAP = 24;
/** A layer's row, and the space between the lowest layer and the loop. Its
 *  words sit LAYER_PAD over the hairline under them and 30px under the one
 *  above (the house's room under a rule: at least 28px). */
const LAYER_H = 80;
const LAYER_PAD = 14;
const LAYER_GAP = 24;
/** Where a layer's words start, down from the top of its row. */
const LAYER_TEXT = LAYER_H - LAYER_PAD - 36;
const WIDTH = 3 * BLOCK_W + 2 * BLOCK_GAP;
const SIDE = X0 + WIDTH + 44;

/** One part of the core loop: a word in the data blue, one of three spread
 *  along the base of the page with a hairline between each pair. */
const Block: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, from, 14);
  return (
    <div style={{ ...note(29, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap", opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      {children}
    </div>
  );
};

/** A vertical hairline between two of the core loop's parts, as tall as
 *  their text, inking in with the part to its right. */
const Divider: React.FC<{ at: number }> = ({ at: from }) => {
  const frame = useCurrentFrame();
  return <div style={{ width: 1, alignSelf: "stretch", background: HAIRLINE, opacity: ease(frame, from, 14) }} />;
};

/** One layer laid across the top of the loop: what is added, as a row of
 *  plain text set down from above, with a hairline under it drawing in
 *  (the lowest has none: space parts it from the loop). Yellow lights the
 *  one the narration points at, behind its words. */
const Layer: React.FC<{ y: number; at: number; rule: boolean; lit?: number; children: React.ReactNode }> = ({ y, at: from, rule, lit, children }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, from, 14);
  const l = lit === undefined ? 0 : ease(frame, lit, 12);
  if (p <= 0) return null;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: X0,
          top: y,
          height: LAYER_H,
          boxSizing: "border-box",
          paddingBottom: LAYER_PAD,
          display: "flex",
          alignItems: "flex-end",
          ...note(28, INK),
          fontWeight: 500,
          whiteSpace: "nowrap",
          opacity: p,
          transform: `translateY(${(1 - p) * -12}px)`,
        }}
      >
        <span
          style={{
            padding: "2px 10px 3px",
            margin: "0 -10px",
            borderRadius: 4,
            background: l > 0 ? `color-mix(in srgb, ${HIGHLIGHT} ${100 * l}%, transparent)` : undefined,
          }}
        >
          {children}
        </span>
      </div>
      {rule ? (
        <div style={{ position: "absolute", left: X0, top: y + LAYER_H, width: WIDTH * ease(frame, from + 2, 18), height: 1, background: HAIRLINE }} />
      ) : null}
    </>
  );
};

/**
 * Question 1, from ds-llm-evaluation's ChangedScene, copied and re-cued. The
 * core loop as three words along the bottom (SQL, modeling, batch and
 * streaming design), and three layers, ruled rows of text, set down on top as
 * they are named: documents into clean text, a vector index kept fresh, and
 * a filter on who may read what. Beside them, the four things to check in
 * pipeline code an assistant wrote. The bridge lights the three layers, which
 * the rest of the questions take.
 */
export const ChangedScene: React.FC = () => {
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("changed").from;
  const qAt = n.word("changed", "Question");
  const textAt = n.word("changed", "What does an AI system need");
  const coreAt = n.word("changed", "The core is the same");
  const blocks = [
    { text: "SQL", at: n.word("changed", "sequel") },
    { text: "Modeling", at: n.word("changed", "modeling") },
    { text: "Batch and streaming design", at: n.word("changed", "batch and streaming design") },
  ];
  const layers = [
    { text: "Unstructured data: PDFs and tickets into clean text", at: n.word("changed-layer", "unstructured data") },
    { text: "A vector index, kept fresh", at: n.word("changed-layer", "A vector index") },
    { text: "A filter on who may read what", at: n.word("changed-layer", "a filter on who may read what") },
  ];
  const wroteAt = n.word("changed-verify", "if an assistant writes the pipeline code");
  const checkAt = n.word("changed-verify", "check what a quick read misses");
  const checks = [
    { text: "Idempotency", at: n.word("changed-verify", "idempotency") },
    { text: "Partition overwrites", at: n.word("changed-verify", "partition overwrites") },
    { text: "Time zones", at: n.word("changed-verify", "time zones") },
    { text: "Schema drift", at: n.word("changed-verify", "schema drift") },
  ];
  const pipeAt = n.word("rag-in", "the pipeline itself");
  const end = n.beat("rag-in").to;

  const layerTop = (i: number) => y(BASE_Y) - LAYER_GAP - (i + 1) * LAYER_H;

  return (
    <AbsoluteFill>
      {blocks.map((b) => (
        <Sfx key={b.text} name="el-tap" at={b.at} level={-34} />
      ))}
      {layers.map((l) => (
        <Sfx key={l.text} name="el-pop" at={l.at + 2} level={-34} />
      ))}
      <Sfx name="el-pencil" at={checkAt + 4} level={-36} />
      <Sfx name="el-chime" at={pipeAt} level={-36} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={1} at={qAt - 4} textAt={textAt - 4} size={54}>
          What does an AI system need from your pipeline that a dashboard doesn&apos;t?
        </QuestionCard>

        {/* The core loop: three parts spread along the base, a hairline
            centred in each gap, and its name close under them. */}
        <div style={{ position: "absolute", left: X0, top: y(BASE_Y) + 24, width: WIDTH, display: "flex", justifyContent: "space-between", alignItems: "stretch" }}>
          {blocks.map((b, i) => (
            <React.Fragment key={b.text}>
              {i ? <Divider at={b.at - 2} /> : null}
              <Block at={b.at - 2}>{b.text}</Block>
            </React.Fragment>
          ))}
        </div>
        <Note at={coreAt} x={X0} y={y(BASE_Y) + 24 + 36 + 12}>
          <span style={{ ...label(22, BLUE_INK), fontWeight: 500 }}>The core, the same as for a dashboard</span>
        </Note>

        {layers.map((l, i) => (
          <Layer key={l.text} y={layerTop(i)} at={l.at - 2} rule={i > 0} lit={pipeAt - 2 + i * 4}>
            {l.text}
          </Layer>
        ))}
        <Note at={layers[0].at - 2} x={X0} y={layerTop(2) + LAYER_TEXT - 64}>
          <span style={{ ...label(22, INK_SOFT), fontWeight: 500, whiteSpace: "nowrap" }}>What an AI system adds</span>
        </Note>

        {/* Beside the layers: what to check in code an assistant wrote. */}
        <Note at={wroteAt} x={SIDE} y={layerTop(2) + LAYER_TEXT - 68} from="right" dim={pipeAt}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            If an assistant writes the code,
            <br />
            <Mark at={checkAt + 4}>check what a quick read misses:</Mark>
          </span>
        </Note>
        {checks.map((c, i) => (
          <Note key={c.text} at={c.at - 2} x={SIDE + 24} y={layerTop(2) + LAYER_TEXT + 12 + i * 42} from="right" dim={pipeAt}>
            <span style={{ ...note(24, INK_SOFT), fontWeight: 500, whiteSpace: "nowrap" }}>{c.text}</span>
          </Note>
        ))}
        <Note at={pipeAt} x={SIDE} y={y(BASE_Y) + 24 + 4} from="right">
          <span style={{ ...label(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>Now: the pipeline itself</span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
