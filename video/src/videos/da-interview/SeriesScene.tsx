import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, HAIRLINE, INK, INK_SOFT, TABULAR, label, note } from "../../editorial/style";
import { NextLine } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { CASE, PARTS, QUESTIONS } from "./data";
import { Drift, Headline, Hero, Kicker, Mark, X0 } from "./parts";

const COLS = 4;
/** One part: its hero, then its text a clear 24px to the right. Four to a
 *  row across the page, spread so the gaps between them are wide enough for
 *  a hairline centred in each, clear of the text either side. No cards: the
 *  space between the parts does the grouping. */
const ART = 132;
const ART_GAP = 24;
const TEXT_W = 216;
const ITEM_W = ART + ART_GAP + TEXT_W;
const PITCH_X = (1824 - X0 - ITEM_W) / (COLS - 1);
const GRID_Y = 296;
const ROW_H = 152;
const ROW_GAP = 14;
/** The text's top in a row, and where its count sits: under a title of two
 *  lines (label 20, gap 6, two title lines of 31, gap 8), so every count in a
 *  row shares a baseline. The hairlines run from the text's top to the
 *  count's foot. */
const TEXT_TOP = 26;
const COUNT_TOP = 126;
const TEXT_H = COUNT_TOP + 29 - TEXT_TOP;

/**
 * The track as a grid of its eight topic parts, each its own watercolor hero
 * beside its title and question count, inking in along the track, four to a
 * row with a hairline between them; then how those run; then the ninth, the
 * case, on a row of its own, since it is one long question and not a list;
 * and the bridge into Part 1, whose title goes under the highlighter while
 * the rest dim.
 */
export const SeriesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("series").from;
  const partsAt = n.word("series", "Eight of them");
  const totalAt = n.word("series", "a hundred and fifty-six questions");
  const worksAt = n.word("series-how", "works through the questions");
  const caseAt = n.word("series-case", "The ninth");
  const startAt = n.word("series-case", "start to finish");
  const nextAt = n.word("next", "Next");
  const sqlAt = n.word("next", "SQL");
  const end = n.beat("next").to;

  const itemX = (i: number) => X0 + (i % COLS) * PITCH_X;
  const itemY = (i: number) => y(GRID_Y) + Math.floor(i / COLS) * (h(ROW_H) + h(ROW_GAP));
  const inAt = (i: number) => partsAt + i * 5;
  const howY = itemY(PARTS.length - 1) + h(ROW_H) + h(14);
  const caseY = howY + h(52);
  const caseDim = ease(frame, sqlAt, 16) * 0.5;
  const caseIn = ease(frame, caseAt - 2, 14);

  return (
    <AbsoluteFill>
      {PARTS.map((p, i) => (
        <Sfx key={p.n} name="el-tap" at={inAt(i)} level={-36} />
      ))}
      <Sfx name="el-pop" at={totalAt + 4} level={-32} />
      <Sfx name="el-tap" at={caseAt} level={-34} />
      <Sfx name="el-chime" at={nextAt} level={-34} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Kicker at={from}>What the parts cover</Kicker>
        <Headline lead="Nine parts," turn={`${QUESTIONS} questions.`} at={from + 2} turnAt={totalAt - 2} size={64} />

        {PARTS.map((p, i) => {
          const pIn = ease(frame, inAt(i) - 2, 14);
          if (pIn <= 0) return null;
          const dim = i === 0 ? 0 : ease(frame, sqlAt, 16) * 0.5;
          const textX = itemX(i) + ART + ART_GAP;
          return (
            <React.Fragment key={p.n}>
              {/* The hairline in the gap to this part's left (none before
                  the first of a row), inking in with it. */}
              {i % COLS > 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: itemX(i) - (PITCH_X - ITEM_W) / 2,
                    top: itemY(i) + TEXT_TOP,
                    width: 1,
                    height: TEXT_H,
                    background: HAIRLINE,
                    opacity: pIn * (1 - dim),
                  }}
                />
              ) : null}
              <div
                style={{
                  position: "absolute",
                  left: textX,
                  top: itemY(i),
                  width: TEXT_W,
                  height: h(ROW_H),
                  opacity: pIn * (1 - dim),
                  transform: `translateY(${(1 - pIn) * 14}px)`,
                }}
              >
                <div style={{ position: "absolute", left: 0, top: TEXT_TOP, width: TEXT_W }}>
                  <div style={{ ...label(20, BLUE_INK), ...TABULAR }}>Part {p.n}</div>
                  {/* Part 1's highlight reaches 0.14em left of its title,
                      and takes it back, so the title stays under its label. */}
                  <div style={{ ...note(27, INK), fontWeight: 500, marginTop: 6, lineHeight: 1.15, marginLeft: i === 0 ? "-0.14em" : 0 }}>
                    {i === 0 ? (
                      <Mark at={sqlAt - 2} dur={14}>
                        {p.title}
                      </Mark>
                    ) : (
                      p.title
                    )}
                  </div>
                </div>
                {/* Its own line, where a two-line title leaves it, so every
                    count in a row shares a baseline. */}
                <div style={{ position: "absolute", left: 0, top: COUNT_TOP, ...note(22, INK_SOFT), ...TABULAR }}>
                  {p.questions} questions
                </div>
              </div>
              <Hero
                video={p.video}
                id={p.hero}
                at={inAt(i)}
                left={itemX(i)}
                top={itemY(i) + TEXT_TOP + (TEXT_H - ART) / 2}
                width={ART}
                height={ART}
                dim={i === 0 ? undefined : sqlAt}
              />
            </React.Fragment>
          );
        })}

        <div
          style={{
            position: "absolute",
            left: X0,
            top: howY,
            ...note(28, INK),
            whiteSpace: "nowrap",
            opacity: ease(frame, worksAt - 2, 12),
          }}
        >
          Each part: the questions that need a figure, then the rest, quickly.
        </div>

        {/* The ninth: no question count, because it asks one. */}
        <Hero
          video={CASE.video}
          id={CASE.hero}
          at={caseAt}
          left={X0}
          top={caseY + TEXT_TOP + (TEXT_H - ART) / 2}
          width={ART}
          height={ART}
          dim={sqlAt}
        />
        <div
          style={{
            position: "absolute",
            left: X0 + ART + ART_GAP,
            top: caseY + TEXT_TOP + 14,
            whiteSpace: "nowrap",
            opacity: caseIn * (1 - caseDim),
            transform: `translateY(${(1 - caseIn) * 14}px)`,
          }}
        >
          <div style={{ ...label(20, BLUE_INK), ...TABULAR }}>Part {CASE.n}</div>
          <div style={{ ...note(27, INK), fontWeight: 500, marginTop: 6, lineHeight: 1.15 }}>{CASE.title}</div>
          <div style={{ ...note(22, INK_SOFT), marginTop: 8, opacity: ease(frame, startAt - 2, 12) }}>One question, start to finish</div>
        </div>

        <NextLine at={nextAt} x={X0} y={caseY + TEXT_TOP + TEXT_H + h(20)} width={1000}>
          SQL
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
