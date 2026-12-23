import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, HAIRLINE, INK, INK_SOFT, headline, label, note } from "../../editorial/style";
import { Ink, NextLine, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { PARTS } from "../ae-interview/data";
import { VIDEO } from "./data";
import { artFit, Drift, hasArt, Kicker, line, Mark, SERIES, Spot, X0 } from "./parts";

const COL_W = 160;
const LEFT = (1920 - PARTS.length * COL_W) / 2;
const ART_W = 134;
const ART_H = 118;
const ROW_V = 250;
/** The label over the two questions; the questions, and the answer, below. */
const ASK_V = 520;
const NEXT_V = 800;

/**
 * The close of the topics. The series' heroes in a row, from the overview's
 * platypus to this part's dolphin, inking in as "every round in this series"
 * is said; then the two questions under every round, which an assistant
 * cannot decide, only read. Then the bridge into the case, whose bear joins
 * the end of the row as "a case" is said.
 */
export const CloseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("close").from;
  const everyAt = n.word("close", "Under every round in this series");
  const twoAt = n.word("close", "two questions");
  const rowAt = n.word("close", "what does one row mean");
  const numberAt = n.word("close", "what does this number mean");
  const eitherAt = n.word("close", "An assistant can't decide either");
  const readAt = n.word("close", "It can only read what you wrote down");
  const literallyAt = n.word("close", "it reads it literally");
  const nextAt = n.word("next", "Next");
  const caseAt = n.word("next", "a case");
  const end = n.beat("next").to;
  const ours = PARTS.findIndex((p) => p.video === VIDEO);
  // Every part up to this one inks in with the row; the next waits its turn.
  const partAt = (i: number) => (i > ours ? caseAt - 2 : everyAt + 2 + i * 4);

  return (
    <AbsoluteFill>
      {PARTS.map((p, i) => (
        <Sfx key={p.n} name={i > ours ? "el-pop" : "el-tap"} at={partAt(i)} level={i > ours ? -31 : -37} />
      ))}
      <Sfx name="el-pencil" at={rowAt} level={-35} />
      <Sfx name="el-pencil" at={numberAt} level={-35} />
      <Sfx name="el-chime" at={literallyAt + 10} level={-33} />

      <Drift from={from} to={end + 80} scale={0.015}>
        <Kicker at={from}>{SERIES} · The series</Kicker>

        {/* The parts, each with its hero. */}
        {PARTS.map((p, i) => {
          const at = partAt(i);
          const x = LEFT + i * COL_W;
          const art = artFit(p.hero, ART_W, ART_H);
          return (
            <React.Fragment key={p.n}>
              {hasArt(p.video, p.hero) ? (
                <Spot
                  id={p.hero}
                  video={p.video}
                  at={at}
                  left={x + (COL_W - art.width) / 2}
                  top={y(ROW_V) + (ART_H - art.height)}
                  width={art.width}
                  height={art.height}
                  phase={i * 23}
                  amp={3}
                />
              ) : (
                <div
                  style={{
                    position: "absolute",
                    left: x + (COL_W - ART_W) / 2,
                    top: y(ROW_V),
                    width: ART_W,
                    height: ART_H,
                    boxSizing: "border-box",
                    border: `1.5px dashed ${HAIRLINE}`,
                    borderRadius: 8,
                    opacity: ease(frame, at, 10),
                  }}
                />
              )}
              <Ink at={at + 4} dur={12} style={{ left: x + 6, top: y(ROW_V) + ART_H + h(16), width: COL_W - 12, textAlign: "center" }}>
                <div style={{ ...label(20, i === ours ? ACCENT_INK : INK_SOFT) }}>
                  <Num>{p.n}</Num>
                </div>
                <div style={{ ...note(20, INK), fontWeight: 500, marginTop: 2, lineHeight: 1.2, textWrap: "balance" }}>
                  {i === ours ? <Mark at={literallyAt}>{p.title}</Mark> : p.title}
                </div>
              </Ink>
            </React.Fragment>
          );
        })}

        {/* The two questions under every round. */}
        <Ink at={twoAt} dur={12} style={{ left: X0, top: y(ASK_V) }}>
          <span style={{ ...label(23, INK_SOFT), whiteSpace: "nowrap" }}>Two questions under every round</span>
        </Ink>
        <div style={{ position: "absolute", left: 92, top: y(ASK_V) + h(42), display: "flex", gap: "0.4em", ...headline(58) }}>
          <Ink at={rowAt - 2} dur={20} style={{ position: "relative", whiteSpace: "nowrap" }}>
            What does one row mean?
          </Ink>
          <Ink at={numberAt - 2} dur={20} style={{ position: "relative", whiteSpace: "nowrap" }}>
            What does this number mean?
          </Ink>
        </div>
        <Ink at={eitherAt} dur={16} style={{ left: X0, top: y(ASK_V) + h(146) }}>
          <span style={line(30, INK)}>
            An assistant can&apos;t decide either.{" "}
            <span style={{ opacity: ease(frame, readAt - 2, 10) }}>
              It reads what you wrote down, <Mark at={literallyAt + 2}>literally.</Mark>
            </span>
          </span>
        </Ink>

        <NextLine at={nextAt} x={X0} y={y(NEXT_V)} width={1000}>
          a case, start to finish
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
