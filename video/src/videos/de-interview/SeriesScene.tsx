import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BAR, BLUE_INK, HAIRLINE, HIGHLIGHT, INK, INK_SOFT, PAPER, label, note } from "../../editorial/style";
import { onTint, tinted, type Tint } from "../../editorial/tint";
import { NextLine, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { PARTS } from "./data";
import { Drift, Headline, Kicker, Spot } from "./parts";

/** Wide enough for "Warehousing" beside "Orchestration" to read as two names. */
const COL_W = 144;
const GAP = 4;
const LEFT = (1920 - (PARTS.length * COL_W + (PARTS.length - 1) * GAP)) / 2;
/** The bars' baseline, and the tallest bar's height, in layout units. */
const BASE = 690;
const BAR_MAX = 250;
const BAR_W = 92;
/** Each hero's box, in px, standing on its bar. */
const ART_W = 124;
const ART_H = 112;
const LINE_Y = 834;

const MOST = Math.max(...PARTS.map((p) => p.questions ?? 0));
/** The case has no questions to count, so its bar is an outline of a fixed
 *  height that says what it holds instead. */
const CASE_H = 96;
const CASE = PARTS.findIndex((p) => p.questions === null);

/**
 * The series as a chart: its twelve parts in order, each a column with its
 * hero, its part number and title under the baseline, and a bar for the
 * questions it answers. The names ink in along the baseline as "This series"
 * is said, the heroes on "twelve parts", and right after them the bars grow
 * and carry the heroes up; the note under the headline says what a bar
 * counts. The last part works one case, so its bar is an outline.
 * SQL's two parts and data modeling's two are marked as pairs, each its own
 * box; then how each part runs, how the last one differs, and the bridge, which lights SQL's two parts
 * on "hard sequel" and then Part 1 alone, where the series starts.
 */
export const SeriesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("series").from;
  const trackAt = n.word("series", "This series");
  const twelveAt = n.word("series", "twelve parts");
  const barsAt = n.word("series", "twelve parts", { edge: "end" });
  const sqlAt = n.word("series-two", "Sequel and data modeling");
  const modelAt = n.word("series-two", "data modeling take two each");
  const figureAt = n.word("series-how", "the harder questions");
  const quickAt = n.word("series-how", "a quick round");
  const caseAt = n.word("series-case", "The last is different");
  const oneAt = n.word("series-case", "one case");

  const hardAt = n.word("next", "hard sequel");
  const startsAt = n.word("next", "the series starts there");
  const nextAt = n.word("next", "Next");
  const end = n.beat("next").to;

  const colX = (i: number) => LEFT + i * (COL_W + GAP);
  const base = y(BASE);
  // The parts' names ink in as the series is named, their heroes
  // as "twelve parts" is said, and their bars right after it.
  const nameAt = (i: number) => trackAt + 2 + i * 3;
  const inAt = (i: number) => twelveAt + 3 + i * 3;
  const growAt = (i: number) => barsAt + i * 2;
  const pairs = [
    { a: 0, b: 1, at: sqlAt, out: figureAt },
    { a: 2, b: 3, at: modelAt, out: figureAt },
    { a: CASE, b: CASE, at: caseAt, out: hardAt },
  ];
  // The bands a part's label stands on, which turn its blue to black.
  const bandsOn = (i: number): Tint[] => [
    ...pairs.filter((pr) => i >= pr.a && i <= pr.b).map((pr) => ({ at: pr.at, out: pr.out - 6 })),
    ...(i === 0 ? [{ at: hardAt - 2 }] : i === 1 ? [{ at: hardAt - 2, out: startsAt }] : []),
  ];
  const barH = (i: number) => (i === CASE ? h(CASE_H) : h(BAR_MAX) * ((PARTS[i].questions ?? 0) / MOST));
  const lit = ease(frame, hardAt - 2, 12);
  const narrow = ease(frame, startsAt, 14);
  const litTop = base - Math.max(barH(0), barH(1)) - ART_H - 24;

  return (
    <AbsoluteFill>
      {PARTS.map((p, i) => (
        <Sfx key={p.n} name="el-tap" at={nameAt(i)} level={-37} />
      ))}
      <Sfx name="el-whoosh" at={barsAt} level={-36} />
      <Sfx name="el-chime" at={nextAt} level={-34} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Kicker at={from}>The series</Kicker>
        <Headline lead="All of it," turn="in twelve parts." at={trackAt} turnAt={twelveAt - 2} size={62} />
        {/* What the bars count. */}
        <div style={{ position: "absolute", left: 96, top: y(150) + h(84), ...note(24, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, barsAt + 8, 14) }}>
          On each bar, the questions that part answers
        </div>

        {pairs.map((pr) => {
          const q = ease(frame, pr.at, 14) * (1 - ease(frame, pr.out - 6, 14));
          if (q <= 0) return null;
          const top = Math.min(base - barH(pr.a), base - barH(pr.b)) - ART_H - 24;
          return (
            <div
              key={pr.a}
              style={{
                position: "absolute",
                // Inset 4px inside the pair's columns, so the two pairs stand
                // apart by a 12px gap instead of touching as one block of four.
                left: colX(pr.a) + 4,
                top,
                width: colX(pr.b) + COL_W - colX(pr.a) - 8,
                height: base + h(118) - top,
                borderRadius: 16,
                background: HIGHLIGHT,
                opacity: q,
              }}
            />
          );
        })}

        {/* The bridge: "hard sequel" lights SQL's two parts, and "the series
            starts there" narrows the light to Part 1 as the rest dim. */}
        {lit > 0 ? (
          <div
            style={{
              position: "absolute",
              left: colX(0) + 4,
              top: litTop,
              width: COL_W - 8 + (colX(1) - colX(0)) * (1 - narrow),
              height: base + h(118) - litTop,
              borderRadius: 16,
              background: HIGHLIGHT,
              opacity: lit,
            }}
          />
        ) : null}

        <div
          style={{
            position: "absolute",
            // From the headline's left edge, to the same margin on the right.
            left: 96,
            width: 1920 - 2 * 96,
            top: base,
            height: 1.5,
            background: HAIRLINE,
            opacity: ease(frame, from + 6, 16),
          }}
        />

        {PARTS.map((p, i) => {
          const pIn = ease(frame, nameAt(i) - 2, 14);
          if (pIn <= 0) return null;
          const grow = ease(frame, growAt(i), 22);
          const bh = barH(i) * grow;
          const dim = i === 0 ? 0 : ease(frame, startsAt, 16) * 0.5;
          const cx = colX(i) + COL_W / 2;
          const blue = onTint(BLUE_INK, tinted(frame, bandsOn(i)));
          return (
            <React.Fragment key={p.n}>
              <div
                style={{
                  position: "absolute",
                  left: cx - BAR_W / 2,
                  top: base - bh,
                  width: BAR_W,
                  height: bh,
                  boxSizing: "border-box",
                  borderRadius: "8px 8px 0 0",
                  background: i === CASE ? undefined : BAR,
                  border: i === CASE ? `2px solid ${BAR}` : undefined,
                  borderBottom: "none",
                  // No bar at all before it grows: a padded box of height 0
                  // still drew an 8px sliver.
                  opacity: bh > 0.5 ? 1 - dim : 0,
                  overflow: "hidden",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: 8,
                    textAlign: "center",
                    ...label(i === CASE ? 22 : 24, i === CASE ? blue : PAPER),
                    fontWeight: 500,
                    opacity: ease(frame, growAt(i) + 14, 10),
                  }}
                >
                  {i === CASE ? (
                    <>
                      One
                      <br />
                      case
                    </>
                  ) : (
                    <Num>{p.questions}</Num>
                  )}
                </span>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: colX(i),
                  width: COL_W,
                  top: base + 12,
                  textAlign: "center",
                  opacity: pIn * (1 - dim),
                  transform: `translateY(${(1 - pIn) * 10}px)`,
                }}
              >
                <div style={label(22, blue)}>
                  Part <Num>{p.n}</Num>
                </div>
                <div style={{ ...note(22, INK), fontWeight: 500, marginTop: 2, lineHeight: 1.15, textWrap: "balance" }}>{p.title}</div>
              </div>
              <Spot
                video={p.video}
                id={p.hero}
                at={inAt(i)}
                dim={i === 0 ? undefined : startsAt}
                left={cx - ART_W / 2}
                top={base - bh - ART_H - 8}
                width={ART_W}
                height={ART_H}
                phase={i * 23}
                amp={3}
              />
            </React.Fragment>
          );
        })}

        <div
          style={{
            position: "absolute",
            left: LEFT,
            top: y(LINE_Y),
            ...note(28, INK),
            whiteSpace: "nowrap",
            opacity: ease(frame, figureAt - 2, 12) * (1 - ease(frame, nextAt - 16, 10)),
          }}
        >
          Each part: the harder questions, in figures,{" "}
          <span style={{ opacity: ease(frame, quickAt - 2, 12) }}>then, in most, a quick round of one-line answers.</span>
        </div>

        <div
          style={{
            position: "absolute",
            left: LEFT,
            top: y(LINE_Y) + 46,
            ...note(28, INK),
            whiteSpace: "nowrap",
            opacity: ease(frame, caseAt - 2, 12) * (1 - ease(frame, nextAt - 16, 10)),
          }}
        >
          The last is different: <span style={{ opacity: ease(frame, oneAt - 2, 12) }}>one case, start to finish.</span>
        </div>

        <NextLine at={nextAt} x={LEFT} y={y(LINE_Y) + h(6)} width={1000}>
          SQL, window functions and query patterns
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
