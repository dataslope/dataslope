import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BAR, BLUE_INK, HAIRLINE, HIGHLIGHT, INK, INK_SOFT, label, note } from "../../editorial/style";
import { onTint } from "../../editorial/tint";
import { NextLine, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { TOPIC_PARTS, questionsOf } from "./data";
import { Drift, Headline, Kicker, Spot } from "./parts";

const COL_W = 164;
const GAP = 10;
const LEFT = (1920 - (TOPIC_PARTS.length * COL_W + (TOPIC_PARTS.length - 1) * GAP)) / 2;
const RIGHT = 1920 - LEFT;
/** The bars' baseline and the tallest bar's height, in layout units. */
const BASE = 690;
const BAR_MAX = 244;
const BAR_W = 100;
/** The count over each bar, and the hero standing on it, in px: 100 wide,
 *  so two heroes side by side keep 74px between them. */
const COUNT_H = 36;
const ART_W = 100;
const ART_H = 76;
/** The names' block under the baseline holds two lines of title, so a title
 *  that wraps does not push the line under it. */
const NAMES_H = 92;
/** What the bars count, over them; the bridge, under the names. */
const COUNTED_Y = 290;
const NEXT_Y = 840;

const MOST = Math.max(...TOPIC_PARTS.map(questionsOf));

/**
 * The series as a chart. "Decisions, and how they fail" is the headline,
 * with code only as evidence under it. Then the ten parts that follow in
 * series order, each a column with its part number and title under the
 * baseline, a bar for the questions asked in it and its own watercolor hero
 * standing on the bar. The names ink in along the baseline as "This series"
 * is said, and each bar rises, its hero with it, as the narration names that
 * part. The last, the case, asks no numbered question, so it has no bar and
 * its hero stands on the baseline. Over the bars, what they count. Then the
 * bridge, which lights Part 1 on "facts" and dims the rest.
 */
export const SeriesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("series").from;
  const decisionsAt = n.word("series", "modeling decisions");
  const failAt = n.word("series", "the ways they fail");
  const codeAt = n.word("series", "Code comes on screen");
  const evidenceAt = n.word("series", "only as evidence");
  // The map of the ten is drawn as the series is named, so the headline
  // never stands over an empty page; the bars wait for "series-list".
  const mapAt = n.word("series", "This series");
  const riseAt = [
    n.word("series-list", "facts and grain"),
    n.word("series-list", "dimensions that change"),
    n.word("series-list", "how dbt builds a project"),
    n.word("series-list", "incremental models"),
    n.word("series-list", "advanced SQL"),
    n.word("series-list", "warehouses and what they cost"),
    n.word("series-list", "testing"),
    n.word("series-list", "metrics"),
    n.word("series-list", "the assistants that read them"),
    n.word("series-case", "a case"),
  ];
  const factsAt = n.word("next", "facts, dimensions");
  const nextAt = n.word("next", "Next");
  const end = n.beat("next").to;

  const colX = (i: number) => LEFT + i * (COL_W + GAP);
  const base = y(BASE);
  const nameAt = (i: number) => mapAt + 2 + i * 3;
  const barH = (i: number) => h(BAR_MAX) * (questionsOf(TOPIC_PARTS[i]) / MOST);
  // A part with no numbered questions has no count over a bar.
  const countH = (i: number) => (questionsOf(TOPIC_PARTS[i]) ? COUNT_H : 0);
  const lit = (i: number) => (i === 0 ? ease(frame, factsAt - 2, 12) : 0);
  const dimmed = (i: number) => (i === 0 ? 0 : ease(frame, factsAt, 16) * 0.55);

  return (
    <AbsoluteFill>
      {TOPIC_PARTS.map((p, i) => (
        <Sfx key={p.n} name="el-tap" at={nameAt(i)} level={-37} />
      ))}
      {TOPIC_PARTS.map((p, i) => (
        <Sfx key={`pop-${p.n}`} name="el-pop" at={riseAt[i]} level={-30} />
      ))}
      <Sfx name="el-chime" at={nextAt} level={-34} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Kicker at={from}>The series</Kicker>
        <Headline lead="Decisions," turn="and how they fail." at={decisionsAt} turnAt={failAt} size={62} />
        <div style={{ position: "absolute", left: 96, top: y(229), ...note(26, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, codeAt - 2, 12) }}>
          Code only <span style={{ opacity: ease(frame, evidenceAt - 2, 12) }}>as evidence</span>
        </div>

        <div
          style={{
            position: "absolute",
            left: colX(0) - 8,
            width: RIGHT - LEFT + 16,
            top: base,
            height: 1.5,
            background: HAIRLINE,
            opacity: ease(frame, mapAt, 16),
          }}
        />

        {TOPIC_PARTS.map((p, i) => {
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
                  left: colX(i) + 4,
                  width: COL_W - 8,
                  top: base + 8,
                  height: NAMES_H - 10,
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
              {countH(i) ? (
                <div
                  style={{
                    position: "absolute",
                    left: colX(i),
                    width: COL_W,
                    top: base - bh - COUNT_H,
                    textAlign: "center",
                    ...note(26, BLUE_INK),
                    lineHeight: `${COUNT_H}px`,
                    opacity: ease(frame, riseAt[i] + 10, 10) * keep,
                  }}
                >
                  <Num>{questionsOf(p)}</Num>
                </div>
              ) : null}
              <div
                style={{
                  position: "absolute",
                  left: colX(i) + 4,
                  width: COL_W - 8,
                  top: base + 14,
                  textAlign: "center",
                  opacity: pIn * keep,
                  transform: `translateY(${(1 - pIn) * 10}px)`,
                }}
              >
                <div style={label(22, onTint(BLUE_INK, lit(i)))}>
                  Part <Num>{p.n}</Num>
                </div>
                <div style={{ ...note(22, INK), marginTop: 2, lineHeight: 1.15, textWrap: "balance" }}>{p.title}</div>
              </div>
              <Spot
                video={p.video}
                id={p.hero}
                at={riseAt[i]}
                dim={i === 0 ? undefined : factsAt}
                left={cx - ART_W / 2}
                top={base - bh - countH(i) - 8 - ART_H}
                width={ART_W}
                height={ART_H}
                phase={i * 23}
                amp={3}
              />
            </React.Fragment>
          );
        })}

        {/* What the number on each bar is, as the first one lands. */}
        <div
          style={{
            position: "absolute",
            left: LEFT,
            top: y(COUNTED_Y),
            ...note(24, INK),
            fontWeight: 500,
            whiteSpace: "nowrap",
            opacity: ease(frame, riseAt[0] + 2, 12),
          }}
        >
          Questions in each part
        </div>

        <NextLine at={nextAt} x={LEFT} y={y(NEXT_Y)} width={1000}>
          facts, dimensions and grain
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
