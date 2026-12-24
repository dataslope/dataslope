import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, fmt, HAIRLINE, INK, INK_SOFT, label, note } from "../../editorial/style";
import { FigLabel, Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { MONO } from "../../theme/fonts";
import { LBF_S } from "./data";
import { Arrow, Drift, Headline, Mark, pulse, Spot, X0 } from "./parts";

/** Fig. 7, one line across the page: the program that wrote, the column of
 *  numbers, the program that read, and the orbiter the readings steered. */
const FIG_FLOW_Y = 282;
const FLOW_Y = 340;
const BOX_H = 150;
const WROTE = { x: X0, w: 370 };
const FILE = { x: 580, w: 270 };
const READ = { x: 940, w: 330 };
/** The orbiter's art is 1530 by 774. */
const ORBITER = { x: 1376, w: 448, h: 227 };
/** From a box's edge to an arrow's end. */
const GAP = 12;

/** Fig. 8: the same 1 in both units, its bars to one scale. */
const FIG_BARS_Y = 640;
const BARS_Y = [698, 794];
const BAR_H = 64;
const BAR_X = 560;
/** Pixels per newton-second. */
const UNIT = 205;

/** The column: what it was called, and the unit its name could have carried. */
const COLUMN = { name: "impulse", unit: "lbf_s" };

/**
 * A name can carry the unit: the Mars Climate Orbiter, after
 * design-and-data-quality and NASA's Mishap Investigation Board. One program
 * wrote pound-force seconds, another read newton-seconds, and the numbers
 * between them said neither, so every value was read about 4.45 times too
 * small (Fig. 8, to scale). The column's name then grows the unit that would
 * have said which.
 */
export const OrbiterScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  // ── Cues ──
  const from = n.beat("name").from;
  const nameAt = n.word("name", "name");
  const yearAt = n.word("orbiter", "nineteen");
  const marsAt = n.word("orbiter", "Mars");
  const wroteAt = n.word("orbiter", "wrote");
  const poundAt = n.word("orbiter", "pound-force");
  const readAt = n.word("orbiter", "read");
  const newtonAt = n.word("orbiter", "newton-seconds");
  const numbersAt = n.word("factor", "numbers", { nth: 1 });
  const justAt = n.word("factor", "just");
  const nothingAt = n.word("factor", "Nothing");
  const whichAt = n.word("factor", "which");
  const readAsAt = n.word("unit", "Read as");
  const smallAt = n.word("unit", "every value");
  const fourAt = n.word("unit", "four");
  const columnAt = n.word("unit", "column");
  const unitAt = n.word("unit", "unit");
  const end = n.durationInFrames;

  const top = y(FLOW_Y);
  const boxH = h(BOX_H);
  const mid = top + boxH / 2;
  const headH = 58;
  const unknown = pulse(frame, whichAt, 22);

  const program = (x: number, w: number, at: number, who: string, unit: string, wordAt: number) => (
    <Ink at={at} dur={16} style={{ left: x, top, width: w }}>
      <div
        style={{
          height: boxH,
          boxSizing: "border-box",
          padding: "0 26px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 14,
          borderRadius: 8,
          border: `2px solid ${INK}`,
          whiteSpace: "nowrap",
        }}
      >
        <div style={label(24, INK_SOFT)}>{who}</div>
        <div style={{ ...note(30, INK), fontWeight: 500 }}>
          <Mark at={wordAt}>{unit}</Mark>
        </div>
      </div>
    </Ink>
  );

  const bars = [
    { at: readAsAt, title: "What it meant", value: LBF_S, said: `${fmt(LBF_S)} newton-seconds`, color: BAR },
    { at: smallAt, title: "What was read", value: 1, said: "1 newton-second", color: ACCENT },
  ];

  return (
    <AbsoluteFill>
      {/* ── Sound: the spacecraft, the two programs, the numbers, the bars, the name ── */}
      <Sfx name="el-pop" at={marsAt - 4} level={-30} />
      <Sfx name="el-tap" at={wroteAt - 4} level={-30} />
      <Sfx name="el-tap" at={readAt - 4} level={-30} />
      <Sfx name="el-pencil" at={readAsAt} level={-34} />
      <Sfx name="el-tap" at={columnAt - 2} level={-31} />
      <Sfx name="el-chime" at={n.beat("unit").to + 8} level={-33} />

      <Headline lead="A name can carry" turn="the unit." at={from - 6} turnAt={nameAt - 2} size={72} />

      <Spot
        id="db-why-design-orbiter"
        at={marsAt - 6}
        left={ORBITER.x}
        top={mid - ORBITER.h / 2}
        width={ORBITER.w}
        height={ORBITER.h}
        drift={-10}
        driftDur={end - marsAt}
      />

      <Drift from={from} to={end} amount={0.014} origin="50% 45%">
        <FigLabel n="7" title="The Mars Climate Orbiter, lost on September 23, 1999" at={yearAt - 4} x={X0} y={y(FIG_FLOW_Y)} />

        {program(WROTE.x, WROTE.w, wroteAt - 6, "One program wrote", "pound-force seconds", poundAt)}
        {program(READ.x, READ.w, readAt, "Another read", "newton-seconds", newtonAt)}

        {/* The column between them: open from the story's first sentence, its
            name bare until "a column named for its unit". */}
        <div style={{ position: "absolute", left: FILE.x, top, width: FILE.w * ease(frame, nameAt - 4, 16), height: 2, background: INK }} />
        <Ink at={nameAt - 2} dur={14} style={{ left: FILE.x + 24, top, height: headH, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: MONO, fontSize: 28, fontWeight: 500, color: INK }}>
            {COLUMN.name}
            <span style={{ opacity: ease(frame, columnAt, 12) }}>
              _
              <Mark at={unitAt}>{COLUMN.unit}</Mark>
            </span>
          </span>
        </Ink>
        <div style={{ position: "absolute", left: FILE.x, top: top + headH, width: FILE.w * ease(frame, nameAt - 4, 16), height: 1, background: HAIRLINE }} />
        <Ink
          at={wroteAt + 8}
          dur={14}
          style={{ left: FILE.x + 24, top: top + headH, height: boxH - headH, display: "flex", alignItems: "center" }}
        >
          <span style={{ fontFamily: MONO, fontSize: 38, color: INK, display: "inline-block", transform: `scale(${1 + pulse(frame, numbersAt, 20) * 0.14})` }}>1</span>
        </Ink>
        <div style={{ position: "absolute", left: FILE.x, top: top + boxH, width: FILE.w * ease(frame, nameAt - 4, 16), height: 1.5, background: INK }} />

        <Arrow from={[WROTE.x + WROTE.w + GAP, mid]} to={[FILE.x - GAP, mid]} at={wroteAt + 2} dur={10} />
        <Arrow from={[FILE.x + FILE.w + GAP, mid]} to={[READ.x - GAP, mid]} at={readAt - 8} dur={10} />
        <Arrow from={[READ.x + READ.w + GAP, mid]} to={[ORBITER.x - 6, mid]} at={newtonAt + 6} dur={10} />

        {/* What the numbers said, then what the name says for them. */}
        <Note at={justAt - 2} x={FILE.x} y={top + boxH + 20} out={columnAt - 4}>
          <span
            style={{
              ...note(26, ACCENT_INK),
              display: "inline-block",
              whiteSpace: "nowrap",
              transform: `scale(${1 + unknown * 0.08})`,
              transformOrigin: "0 50%",
            }}
          >
            Just numbers<span style={{ opacity: ease(frame, nothingAt, 10) }}>, no unit</span>
          </span>
        </Note>
        <Note at={unitAt - 2} x={FILE.x} y={top + boxH + 20}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>The name says which: pound-force seconds</span>
        </Note>

        {/* ── Fig. 8: the same 1, as it was meant and as it was read ── */}
        <FigLabel n="8" title="The same 1, meant and read, to scale" at={readAsAt - 6} x={X0} y={y(FIG_BARS_Y)} />
        {bars.map((b, i) => {
          const p = ease(frame, b.at, 18);
          const bt = y(BARS_Y[i]);
          return p > 0 ? (
            <React.Fragment key={b.title}>
              <Ink at={b.at - 2} dur={14} style={{ left: X0, top: bt, height: BAR_H, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
                <span style={note(28, INK)}>{b.title}</span>
              </Ink>
              <div style={{ position: "absolute", left: BAR_X, top: bt, width: b.value * UNIT * p, height: BAR_H, background: b.color }} />
              <Ink
                at={b.at + 12}
                dur={14}
                style={{ left: BAR_X + b.value * UNIT + 22, top: bt, height: BAR_H, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}
              >
                <span style={{ ...note(28, INK) }}>{b.said}</span>
                {i === 1 ? (
                  <span style={{ ...note(28, ACCENT_INK), marginLeft: 14, opacity: ease(frame, fourAt - 2, 10) }}>
                    {fmt(LBF_S, 2)} times too small
                  </span>
                ) : null}
              </Ink>
            </React.Fragment>
          ) : null;
        })}
      </Drift>
    </AbsoluteFill>
  );
};
