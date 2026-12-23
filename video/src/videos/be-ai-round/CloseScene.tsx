import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, HAIRLINE, INK, INK_SOFT, headline, label, note } from "../../editorial/style";
import { Ink, Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { SERIES } from "./data";
import { Drift, hasArt, Kicker, line, Mark, Spot, X0 } from "./parts";

const COL_W = 168;
const LEFT = (1920 - SERIES.length * COL_W) / 2;
const ART_W = 136;
const ART_H = 123;
const ROW_V = 220;
/** The one test, under the row: its label, its line in the serif, and what
 *  an assistant changes about it. */
const TEST_V = 530;

/**
 * The close of the series, which has no "Next" line. The series' ten heroes
 * in a row, from the overview's capybara to this part's lemur, inking in as
 * "every round in this series" is said; then the one test they all come back
 * to, and what an assistant changes about it (nothing: telling a good answer
 * from a plausible one is still the candidate's job), which is the series'
 * last word.
 */
export const CloseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("close").from;
  const everyAt = n.word("close", "Every round in this series");
  const testAt = n.word("close", "the same test");
  const tellingAt = n.word("close", "telling a good answer");
  const plausibleAt = n.word("close", "from a plausible one");
  const whyAt = n.word("close", "and saying why");
  const eitherAt = n.word("close", "An assistant can produce either");
  const apartAt = n.word("close", "Telling them apart");
  const jobAt = n.word("close", "is still your job");
  const end = n.beat("close").to;
  const ours = SERIES.length - 1;

  return (
    <AbsoluteFill>
      {SERIES.map((s, i) => (
        <Sfx key={s.n} name="el-tap" at={everyAt + 2 + i * 4} level={-37} />
      ))}
      <Sfx name="el-pencil" at={tellingAt} level={-35} />
      <Sfx name="el-chime" at={jobAt + 10} level={-33} />

      <Drift from={from} to={end + 80} scale={0.015}>
        <Kicker at={from}>Backend engineer interview questions · The series</Kicker>

        {/* The ten parts, each with its hero. */}
        {SERIES.map((s, i) => {
          const at = everyAt + 2 + i * 4;
          const x = LEFT + i * COL_W;
          return (
            <React.Fragment key={s.n}>
              {hasArt(s.video, s.hero) ? (
                <Spot id={s.hero} video={s.video} at={at} left={x + (COL_W - ART_W) / 2} top={y(ROW_V)} width={ART_W} height={h(ART_H)} phase={i * 23} amp={3} />
              ) : (
                <div
                  style={{
                    position: "absolute",
                    left: x + (COL_W - ART_W) / 2,
                    top: y(ROW_V),
                    width: ART_W,
                    height: h(ART_H),
                    boxSizing: "border-box",
                    border: `1.5px dashed ${HAIRLINE}`,
                    borderRadius: 8,
                    opacity: ease(frame, at, 10),
                  }}
                />
              )}
              <Ink at={at + 4} dur={12} style={{ left: x, top: y(ROW_V) + h(ART_H) + h(14), width: COL_W, textAlign: "center" }}>
                <div style={{ ...label(20, i === ours ? ACCENT_INK : INK_SOFT), fontWeight: 500 }}>
                  <Num>{s.n}</Num>
                </div>
                <div style={{ ...note(20, INK), fontWeight: 500, whiteSpace: "nowrap", marginTop: 2 }}>
                  {i === ours ? <Mark at={jobAt}>{s.title}</Mark> : s.title}
                </div>
              </Ink>
            </React.Fragment>
          );
        })}

        {/* The same test, every round. */}
        <Note at={testAt} x={X0} y={y(TEST_V)}>
          <span style={{ ...label(23, INK_SOFT), whiteSpace: "nowrap" }}>The same test, every round</span>
        </Note>
        <div style={{ position: "absolute", left: 92, top: y(TEST_V + 46), display: "flex", gap: "0.26em", ...headline(62) }}>
          <Ink at={tellingAt - 2} dur={20} style={{ position: "relative", whiteSpace: "nowrap" }}>
            Telling a good answer
          </Ink>
          <Ink at={plausibleAt - 2} dur={18} style={{ position: "relative", ...headline(62, true), color: INK, whiteSpace: "nowrap" }}>
            from a plausible one,
          </Ink>
          <Ink at={whyAt - 2} dur={18} style={{ position: "relative", ...headline(62, true), color: INK, whiteSpace: "nowrap" }}>
            and saying why.
          </Ink>
        </div>
        <Note at={eitherAt} x={X0} y={y(TEST_V + 168)}>
          <span style={line(34, INK)}>
            An assistant can produce either.{" "}
            <span style={{ opacity: ease(frame, apartAt - 2, 10) }}>
              Telling them apart <Mark at={jobAt + 2}>is still your job.</Mark>
            </span>
          </span>
        </Note>

      </Drift>
    </AbsoluteFill>
  );
};

