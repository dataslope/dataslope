import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BAR, BLUE_INK, HAIRLINE, HIGHLIGHT, INK, label, note } from "../../editorial/style";
import { onTint } from "../../editorial/tint";
import { NextLine, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { CASE, PARTS, QUESTIONS } from "./data";
import { Drift, Headline, Kicker, Spot } from "./parts";

const COL_W = 160;
const GAP = 9;
/** The nine parts' columns, and the case's after them. */
const COLS = PARTS.length + 1;
const LEFT = (1920 - (COLS * COL_W + (COLS - 1) * GAP)) / 2;
/** The bars' baseline and the tallest bar's height, in layout units. */
const BASE = 720;
const BAR_MAX = 280;
const BAR_W = 100;
/** The count over each bar, and the hero standing on it, in px. */
const COUNT_H = 36;
const ART_W = 122;
const ART_H = 90;
/** The bridge, under the names. */
const LINE_Y = 846;

const MOST = Math.max(...PARTS.map((p) => p.questions));

/**
 * The series as a chart: "decisions, not syntax" as the headline, then the
 * nine parts in series order, each a column with its part number and title
 * under the baseline, a bar for the questions it answers and its own
 * watercolor hero standing on the bar. The names ink in along the baseline
 * under the finished headline, and each bar rises, its hero with it, as the
 * narration names that part. The tenth is a case: its name and its hero
 * stand on the baseline after the ninth, with no bar, because it answers no
 * question from the pages. The bridge lights Parts 1 and 2 and dims the rest.
 */
export const SeriesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("series").from;
  const decisionsAt = n.word("series", "argues decisions");
  const syntaxAt = n.word("series", "not syntax");
  const nineAt = n.word("series-parts", "Nine parts");
  const riseAt = [
    n.word("series-parts", "system design in two"),
    n.word("series-parts", "system design in two") + 8,
    n.word("series-parts", "API design"),
    n.word("series-parts", "databases"),
    n.word("series-parts", "concurrency"),
    n.word("series-parts", "designing objects"),
    n.word("series-parts", "reading code"),
    n.word("series-parts", "algorithms"),
    n.word("series-parts", "the AI-allowed round"),
  ];
  const caseAt = n.word("series-case", "The tenth is a case");
  const nextAt = n.word("next", "Next");
  const end = n.beat("next").to;

  const colX = (i: number) => LEFT + i * (COL_W + GAP);
  const base = y(BASE);
  const nameAt = (i: number) => syntaxAt + 10 + i * 3;
  const barH = (i: number) => h(BAR_MAX) * (PARTS[i].questions / MOST);
  const lit = (i: number) => (i <= 1 ? ease(frame, nextAt - 2, 12) : 0);
  const casePop = ease(frame, caseAt, 14);
  const dimmed = (i: number) => (i <= 1 ? 0 : ease(frame, nextAt, 16) * 0.55);

  return (
    <AbsoluteFill>
      {PARTS.map((p, i) => (
        <Sfx key={p.n} name="el-tap" at={nameAt(i)} level={-37} />
      ))}
      {PARTS.map((p, i) => (
        <Sfx key={`pop-${p.n}`} name="el-pop" at={riseAt[i]} level={i === 1 ? -33 : -30} />
      ))}
      <Sfx name="el-pop" at={caseAt} level={-30} />
      <Sfx name="el-chime" at={nextAt} level={-34} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Kicker at={from}>The series</Kicker>
        <Headline lead="Decisions," turn="not syntax." at={decisionsAt} turnAt={syntaxAt} size={62} />
        <div style={{ position: "absolute", left: 96, top: y(234), ...note(28, INK), whiteSpace: "nowrap" }}>
          <span style={{ opacity: ease(frame, nineAt - 2, 12) }}>Nine parts, </span>
          <span style={{ opacity: ease(frame, nineAt + 8, 12) }}>
            <span style={{ fontWeight: 500 }}>
              <Num>{QUESTIONS}</Num> questions
            </span>
            , each answered once
          </span>
          <span style={{ opacity: ease(frame, caseAt, 12) }}>. Then a case</span>
        </div>

        <div
          style={{
            position: "absolute",
            left: colX(0) - 8,
            width: colX(PARTS.length - 1 + casePop) + COL_W - colX(0) + 16,
            top: base,
            height: 1.5,
            background: HAIRLINE,
            opacity: ease(frame, syntaxAt + 6, 16),
          }}
        />

        {PARTS.map((p, i) => {
          const pIn = ease(frame, nameAt(i) - 2, 14);
          if (pIn <= 0) return null;
          const grow = ease(frame, riseAt[i], 18);
          const bh = barH(i) * grow;
          const cx = colX(i) + COL_W / 2;
          const keep = 1 - dimmed(i);
          return (
            <React.Fragment key={p.n}>
              {/* Lit: the column the narration points at, behind its name. */}
              <div
                style={{
                  position: "absolute",
                  left: colX(i) - 2,
                  width: COL_W + 4,
                  top: base + 8,
                  height: 66,
                  borderRadius: 10,
                  background: HIGHLIGHT,
                  opacity: lit(i),
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: cx - BAR_W / 2,
                  top: base - bh,
                  width: BAR_W,
                  height: bh,
                  borderRadius: "8px 8px 0 0",
                  background: BAR,
                  // No bar at all before it grows: a rounded box of height 0
                  // still draws a sliver.
                  opacity: bh > 0.5 ? keep : 0,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: colX(i),
                  width: COL_W,
                  top: base - bh - COUNT_H,
                  textAlign: "center",
                  ...note(26, BLUE_INK),
                  fontWeight: 500,
                  lineHeight: `${COUNT_H}px`,
                  opacity: ease(frame, riseAt[i] + 10, 10) * keep,
                }}
              >
                <Num>{p.questions}</Num>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: colX(i),
                  width: COL_W,
                  top: base + 14,
                  textAlign: "center",
                  opacity: pIn * keep,
                  transform: `translateY(${(1 - pIn) * 10}px)`,
                }}
              >
                <div style={label(22, onTint(BLUE_INK, lit(i)))}>
                  Part <Num>{p.n}</Num>
                </div>
                <div style={{ ...note(22, INK), fontWeight: 500, marginTop: 2, lineHeight: 1.15, whiteSpace: "nowrap" }}>{p.title}</div>
              </div>
              <Spot
                video={p.video}
                id={p.hero}
                at={riseAt[i]}
                dim={i <= 1 ? undefined : nextAt}
                left={cx - ART_W / 2}
                top={base - bh - COUNT_H - 8 - ART_H}
                width={ART_W}
                height={ART_H}
                phase={i * 23}
                amp={3}
              />
            </React.Fragment>
          );
        })}

        {/* The case: a name and a hero, and nothing to count. */}
        <div
          style={{
            position: "absolute",
            left: colX(PARTS.length),
            width: COL_W,
            top: base + 14,
            textAlign: "center",
            opacity: casePop * (1 - dimmed(PARTS.length)),
            transform: `translateY(${(1 - casePop) * 10}px)`,
          }}
        >
          <div style={label(22, BLUE_INK)}>
            Part <Num>{CASE.n}</Num>
          </div>
          <div style={{ ...note(22, INK), fontWeight: 500, marginTop: 2, lineHeight: 1.15, whiteSpace: "nowrap" }}>{CASE.title}</div>
        </div>
        <Spot
          video={CASE.video}
          id={CASE.hero}
          at={caseAt}
          dim={nextAt}
          left={colX(PARTS.length) + (COL_W - ART_W) / 2}
          top={base - 8 - ART_H}
          width={ART_W}
          height={ART_H}
          phase={PARTS.length * 23}
          amp={3}
        />

        <NextLine at={nextAt} x={LEFT} y={y(LINE_Y)} width={1000}>
          approaching system design
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
