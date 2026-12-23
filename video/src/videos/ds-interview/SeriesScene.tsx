import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, INK, INK_SOFT, TABULAR, label, note } from "../../editorial/style";
import { NextLine } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { PARTS, QUESTIONS } from "./data";
import { Drift, Headline, Hero, Kicker, Mark, X0 } from "./parts";

const TILE_W = 260;
const GAP = 24;
const ROW_Y = [290, 562];
/** Five tiles on the first row, six on the second, so the two parts on models
 *  and the two on experiments each sit side by side on one row. */
const FIRST_ROW = 5;
const ART = 112;
const LINE_Y = 834;

/**
 * What follows, as a strip of the eleven parts, five then six, each its own
 * watercolor hero over a centred caption with its question count, inking in
 * from Statistics to Evaluating LLMs as the range is read, no tiles. Then how
 * every part runs, and the bridge: Part 1 stays lit for "Next" and the rest
 * step back.
 */
export const SeriesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("series").from;
  const totalAt = n.word("series", "a hundred and fifty-eight questions");
  const statsAt = n.word("series", "from statistics");
  const figureAt = n.word("series-how", "the questions worth a figure");
  const oneLineAt = n.word("series-how", "the one-line answers");
  const nextAt = n.word("next", "Next");
  const end = n.beat("next").to;

  const row = (i: number) => (i < FIRST_ROW ? 0 : 1);
  const col = (i: number) => (i < FIRST_ROW ? i : i - FIRST_ROW);
  const tileX = (i: number) => X0 + (row(i) === 0 ? (TILE_W + GAP) / 2 : 0) + col(i) * (TILE_W + GAP);
  const tileY = (i: number) => y(ROW_Y[row(i)]);
  const inAt = (i: number) => statsAt + i * 4;

  return (
    <AbsoluteFill>
      {PARTS.map((p, i) => (
        <Sfx key={p.n} name="el-tap" at={inAt(i)} level={-37} />
      ))}
      <Sfx name="el-pop" at={totalAt + 4} level={-32} />
      <Sfx name="el-chime" at={nextAt} level={-34} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Kicker at={from}>What follows</Kicker>
        <Headline lead={`${QUESTIONS} questions,`} turn="in eleven parts." at={totalAt - 4} turnAt={statsAt} size={64} />

        {PARTS.map((p, i) => {
          const pIn = ease(frame, inAt(i) - 2, 14);
          if (pIn <= 0) return null;
          const dim = i === 0 ? 0 : ease(frame, nextAt, 16) * 0.5;
          return (
            <React.Fragment key={p.n}>
              {/* A hero and its caption, centred under it: no tile, the
                  space between columns does the grouping. */}
              <div
                style={{
                  position: "absolute",
                  left: tileX(i),
                  top: tileY(i) + ART + 26,
                  width: TILE_W,
                  textAlign: "center",
                  opacity: pIn * (1 - dim),
                  transform: `translateY(${(1 - pIn) * 14}px)`,
                }}
              >
                <div style={{ ...label(19, BLUE_INK), ...TABULAR }}>Part {p.n}</div>
                <div style={{ ...note(22, INK), fontWeight: 500, marginTop: 4, lineHeight: 1.12, whiteSpace: "nowrap" }}>
                  {i === 0 ? <Mark at={nextAt - 2}>{p.title}</Mark> : p.title}
                </div>
                <div style={{ ...note(20, INK_SOFT), marginTop: 6, ...TABULAR }}>{p.questions} questions</div>
              </div>
              <Hero
                video={p.video}
                id={p.hero}
                at={inAt(i)}
                left={tileX(i) + (TILE_W - ART) / 2}
                top={tileY(i) + 14}
                width={ART}
                height={ART}
                dim={i === 0 ? undefined : nextAt}
              />
            </React.Fragment>
          );
        })}

        <div
          style={{
            position: "absolute",
            left: X0,
            top: y(LINE_Y),
            ...note(28, INK),
            whiteSpace: "nowrap",
            opacity: ease(frame, figureAt - 2, 12) * (1 - ease(frame, nextAt - 14, 10)),
          }}
        >
          In each: the questions worth a figure first,{" "}
          <span style={{ opacity: ease(frame, oneLineAt - 2, 12) }}>then the one-line answers.</span>
        </div>
        {/* Its rule clears the tiles by about 40px, and the line on how a part
            runs has faded before it inks in across where that stood. */}
        <NextLine at={nextAt} x={X0} y={y(LINE_Y) + h(12)} width={1000}>
          Statistics
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
