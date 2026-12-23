import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { onTint } from "../../editorial/tint";
import { useLayout } from "../../editorial/layout";
import { note } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { CLEAN_BAD, SCRIPT_DATA_FIXED, SCRIPT_LOOP_FIXED } from "./code";
import { BATCH, FIXED, PAIRS, type Pair } from "./data";
import {
  ACCENT,
  ACCENT_INK,
  clamp01,
  Code,
  COL,
  Digit,
  Drift,
  Fade,
  glide,
  HAIRLINE,
  Headline,
  INK,
  INK_SOFT,
  Kicker,
  Line,
  lineOf,
  LISTING_PAPER,
  MARK,
  MARK_OK,
  Marks,
  MarksHead,
  missing,
  OK,
  OK_INK,
  Script,
  Svg,
  TOP,
  X0,
} from "./parts";

/** Eight columns across the page, for the strips and for the big one. */
const PITCH = 212;
const SMALL = 18;
const BIG = 22;
const colX = (i: number) => X0 + i * PITCH;

/** Eight pictures over their labels: the pictures arrive, then the labels,
 *  then each label takes its verdict's color, black where a band is behind it. */
const Strip: React.FC<{ pairs: readonly Pair[]; top: number; at: number; judgeAt: number; opacity: number; band?: { i: number; at: number } }> = ({ pairs, top, at, judgeAt, opacity, band }) => {
  const frame = useCurrentFrame();
  const pic = SMALL * 8;
  return (
    <>
      {pairs.map((p, i) => {
        const q = ease(frame, at + i * 3, 10);
        const j = ease(frame, judgeAt + i * 2, 8);
        const ok = p.label === p.true;
        return (
          <React.Fragment key={i}>
            <Digit scan={p.scan} x={colX(i)} y={top + (1 - q) * 10} cell={SMALL} opacity={q * opacity} />
            <div
              style={{
                position: "absolute",
                left: colX(i),
                width: pic,
                top: top + pic + 12,
                textAlign: "center",
                ...note(50, INK),
                lineHeight: "60px",
                fontWeight: 600,
                color: onTint(`color-mix(in srgb, ${ok ? OK_INK : ACCENT_INK} ${Math.round(j * 100)}%, ${INK})`, i === band?.i ? ease(frame, band.at, 12) : 0),
                opacity: ease(frame, at + 8 + i * 3, 10) * opacity,
              }}
            >
              {p.label}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

/**
 * The pairs. Eight from the top of the file, right; eight from the middle,
 * wrong. Then the frame the video is about: the file around its first
 * incomplete scan. That scan lifts out, its label stays, and every later
 * picture slides one place to the left over labels that don't move, so a 3
 * comes to rest on a 7. Then the first batch again, with its labels, and the
 * line mended in its place in the script.
 */
export const PairsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("pairs").from;
  const firstAt = n.word("pairs", "The first eight");
  const matchAt = n.word("pairs", "match");
  const takeAt = n.word("pairs", "Take eight");
  const noneAt = n.word("pairs", "none do");
  const nineAt = n.word("pairs", "this nine");
  const whyAt = n.beat("pairs-why").from;
  const missingAt = n.word("pairs-why", "missing pixels");
  const lineAt = n.word("pairs-why", "The cleaning line");
  const droppedAt = n.word("pairs-why", "dropped them");
  const notAt = n.word("pairs-why", "but not from the labels");
  const soAt = n.word("pairs-why", "so from the first gap");
  const everyAt = n.word("pairs-why", "every picture sits");
  const batchAt = n.beat("pairs-batch").from;
  const thirtyAt = n.word("pairs-batch", "thirty of the thirty-two");
  const learnedAt = n.word("pairs-batch", "it learned them all");
  const fixAt = n.beat("pairs-fix").from;
  const bothAt = n.word("pairs-fix", "from both");
  const smallAt = n.word("pairs-fix", "the small network");
  const getsAt = n.word("pairs-fix", "gets ninety-six");
  const digitsAt = n.word("pairs-fix", "of new digits");
  const end = n.beat("pairs-fix").to;

  // ── The two strips ──
  const strips = 1 - ease(frame, whyAt - 10, 10);
  const topA = y(TOP) + 52;
  const topB = y(560) + 52;
  const nine = PAIRS.mid.findIndex((p) => p.true === 9 && p.label === 4);

  // ── The file around the gap ──
  const pic = BIG * 8;
  const gapCol = PAIRS.gap.findIndex((g) => missing(g.scan) >= 0);
  const big = ease(frame, whyAt - 2, 12) * (1 - ease(frame, batchAt - 10, 10));
  const picTop = y(424);
  const labTop = picTop + pic + 74;
  const lift = glide(frame, droppedAt, 34);
  const slideAt = soAt + 4;
  // Slow enough to follow one picture from its own label to the next one's.
  const slide = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((frame - slideAt) / 104));
  const settled = slideAt + 98;
  const hole = missing(PAIRS.gap[gapCol].scan);

  // ── The first batch, with its labels ──
  const batchOn = 1 - ease(frame, fixAt - 10, 10);

  const cleanLine = lineOf(SCRIPT_LOOP_FIXED, CLEAN_BAD);
  const gridTop = y(TOP) + 56;

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={firstAt - 2} level={-33} />
      <Sfx name="el-tap" at={matchAt + 2} level={-33} />
      <Sfx name="el-pop" at={takeAt} level={-33} />
      <Sfx name="el-tap" at={noneAt + 2} level={-32} />
      <Sfx name="el-tap" at={missingAt} level={-32} />
      <Sfx name="el-whoosh" at={droppedAt + 2} level={-36} />
      <Sfx name="el-whoosh" at={slideAt + 24} level={-35} />
      <Sfx name="el-scratch" at={settled + 4} level={-34} />
      <Sfx name="el-pop" at={batchAt} level={-33} />
      <Sfx name="el-tap" at={thirtyAt + 4} level={-32} />
      <Sfx name="el-tap" at={bothAt} level={-32} />
      <Sfx name="el-chime" at={getsAt + 26} level={-33} />

      <Drift from={from} to={end + 40} scale={0.012}>
        <Kicker at={from - 4}>The answers</Kicker>
        <Headline lead="A few pictures, beside their labels." at={from - 2} out={whyAt - 8} />
        <Headline lead="24 scans had missing pixels." at={whyAt} out={lineAt - 10} />
        <Headline lead="The scan went." turn="Its label stayed." at={lineAt - 2} turnAt={notAt - 2} out={batchAt - 8} />
        <Headline lead="The first batch:" turn="30 of 32 wrong." at={batchAt} turnAt={thirtyAt - 2} out={fixAt - 8} />
        <Headline lead="Drop the same rows from both." at={fixAt} />

        {/* ── Top and middle ── */}
        <div
          style={{
            position: "absolute",
            left: colX(nine) - 16,
            top: topB - 14,
            width: (SMALL * 8 + 32) * ease(frame, nineAt, 12),
            height: SMALL * 8 + 12 + 60 + 26,
            borderRadius: 8,
            background: MARK,
            opacity: strips,
          }}
        />
        <Line at={firstAt - 4} out={whyAt - 10} x={X0} y={y(TOP) - 2} size={26} weight={600}>
          The first eight
        </Line>
        <Strip pairs={PAIRS.top} top={topA} at={firstAt - 2} judgeAt={matchAt} opacity={strips} />
        <Line at={takeAt} out={whyAt - 10} x={X0} y={y(560) - 2} size={26} weight={600}>
          Eight from the middle
        </Line>
        <Strip pairs={PAIRS.mid} top={topB} at={takeAt + 2} judgeAt={noneAt} opacity={strips} band={{ i: nine, at: nineAt }} />

        {/* ── The first gap ── */}
        <div style={{ position: "absolute", inset: 0, opacity: big }}>
          <div style={{ position: "absolute", left: X0, top: y(TOP), height: 70, width: 850 * ease(frame, lineAt, 16), overflow: "hidden", background: LISTING_PAPER, borderTop: `2px solid ${INK}`, borderBottom: `1px solid ${HAIRLINE}`, boxSizing: "border-box" }}>
            <div style={{ position: "absolute", left: 22, top: 0, height: 67, display: "flex", alignItems: "center" }}>
              <span style={{ background: `linear-gradient(${MARK}, ${MARK}) no-repeat 0 50% / ${ease(frame, droppedAt, 12) * 100}% 100%` }}>
                <Code line={CLEAN_BAD} size={28} bands={[{ at: droppedAt }]} />
              </span>
            </div>
          </div>

          {/* The first wrong pair: the column the eye should land on. */}
          <div
            style={{
              position: "absolute",
              left: colX(gapCol) - 18,
              top: picTop - 18,
              width: pic + 36,
              height: (labTop + 110 - picTop + 26) * ease(frame, settled, 16),
              borderRadius: 10,
              background: MARK,
            }}
          />
          {PAIRS.gap.map((g, k) => {
            const later = k > gapCol;
            const isGap = k === gapCol;
            const last = PAIRS.gap.length - 1;
            const x = colX(k) - (later ? slide * PITCH : 0);
            const shown = ease(frame, whyAt - 2 + k * 3, 12);
            const enter = k === last ? clamp01((slide - 0.45) / 0.4) : 1;
            return (
              <Digit key={k} scan={g.scan} x={x} y={picTop - (isGap ? lift * 92 : 0)} cell={BIG} opacity={shown * enter * (isGap ? 1 - clamp01((lift - 0.35) / 0.6) : 1)} />
            );
          })}
          {/* The missing pixel, ringed. */}
          <Svg opacity={ease(frame, missingAt - 8, 10) * (1 - clamp01(lift * 2.5))}>
            <rect
              x={colX(gapCol) + (hole % 8) * BIG - 3}
              y={picTop + Math.floor(hole / 8) * BIG - 3 - lift * 92}
              width={BIG + 6}
              height={BIG + 6}
              rx={4}
              fill="none"
              stroke={ACCENT}
              strokeWidth={4}
            />
          </Svg>
          <Line at={missingAt - 6} out={droppedAt} x={colX(gapCol) + pic / 2} y={picTop - 46} width={260} align="center" size={24} color={ACCENT_INK} weight={600}>
            A missing pixel
          </Line>
          {/* Each place in the row: the tie from picture to label, and the label. */}
          {PAIRS.gap.slice(0, 8).map((g, k) => {
            const shown = ease(frame, whyAt + 4 + k * 3, 12);
            const wrong = k >= gapCol;
            const q = wrong ? ease(frame, settled + (k - gapCol) * 4, 10) : 0;
            const right = wrong ? 0 : ease(frame, everyAt, 14);
            // While its picture is gone, a label holds nothing: the tie lets go.
            const held = wrong ? 1 - clamp01((k === gapCol ? lift : slide * 4) * 1.4) + q : 1;
            const ink = wrong ? `color-mix(in srgb, ${ACCENT_INK} ${Math.round(q * 100)}%, ${INK})` : `color-mix(in srgb, ${OK_INK} ${Math.round(right * 100)}%, ${INK})`;
            const kept = k === gapCol ? ease(frame, notAt, 10) * (1 - ease(frame, settled - 10, 10)) : 0;
            return (
              <React.Fragment key={k}>
                <div style={{ position: "absolute", left: colX(k) + pic / 2 - 2, top: picTop + pic + 14, width: 4, height: 44, borderRadius: 2, background: wrong ? (q > 0.5 ? ACCENT : INK) : right > 0.5 ? OK : INK, opacity: shown * clamp01(held) }} />
                <div
                  style={{
                    position: "absolute",
                    left: colX(k) + 28,
                    width: pic - 56,
                    top: labTop,
                    height: 104,
                    borderRadius: 10,
                    background: kept > 0 ? `color-mix(in srgb, ${MARK} ${Math.round(kept * 100)}%, transparent)` : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    ...note(92, onTint(ink, k === gapCol ? Math.max(kept, ease(frame, settled, 16)) : 0)),
                    lineHeight: 1,
                    fontWeight: 600,
                    opacity: shown,
                  }}
                >
                  {g.label}
                </div>
              </React.Fragment>
            );
          })}
          <Line at={settled + 6} x={colX(gapCol) + pic / 2} y={labTop + 126} width={360} align="center" size={34} color={ACCENT_INK} weight={600}>
            A {PAIRS.gap[gapCol + 1].label}, labeled {PAIRS.gap[gapCol].label}
          </Line>
          <Line at={settled + 24} x={colX(gapCol + 1) + 90} y={labTop + 130} size={26} color={INK_SOFT}>
            and every later picture is one place off
          </Line>
        </div>

        {/* ── The first batch, and the labels it learned ── */}
        {frame > batchAt - 6
          ? BATCH.pictures.map((p, i) => {
              const c = i % 8;
              const r = Math.floor(i / 8);
              const q = ease(frame, batchAt - 2 + i * 0.6, 8) * batchOn;
              const j = ease(frame, thirtyAt + i * 0.8, 8);
              const ok = p.label === p.true;
              const top = y(TOP) + 12 + r * 142;
              return (
                <React.Fragment key={i}>
                  <Digit scan={p.scan} x={colX(c)} y={top} cell={13} opacity={q} />
                  <div style={{ position: "absolute", left: colX(c) + 122, top: top + 18, ...note(52, INK), lineHeight: "68px", fontWeight: 600, color: `color-mix(in srgb, ${ok ? OK_INK : ACCENT_INK} ${Math.round(j * 100)}%, ${INK})`, opacity: q }}>
                    {p.label}
                  </div>
                </React.Fragment>
              );
            })
          : null}
        <Line at={learnedAt} out={fixAt - 10} x={X0} y={y(TOP) + 12 + 4 * 142 + 14} size={32} weight={600}>
          It learned all 32, right and wrong alike
        </Line>

        {/* ── Mended in its place ── */}
        <Script
          at={fixAt - 4}
          stagger={0.3}
          versions={[
            { src: SCRIPT_LOOP_FIXED, at: 0 },
            { src: SCRIPT_DATA_FIXED, at: bothAt - 6 },
          ]}
          marks={[
            { line: cleanLine, at: fixAt + 4, out: bothAt - 6 },
            { line: cleanLine - 1, at: bothAt, color: MARK_OK },
            { line: cleanLine, at: bothAt + 4, color: MARK_OK },
            { line: lineOf(SCRIPT_LOOP_FIXED, "Net("), at: smallAt, text: "Net(64, 32, 10)" },
          ]}
        />
        <MarksHead
          x={COL}
          y={y(TOP) - 2}
          at={smallAt}
          count={
            <Fade at={getsAt + 22}>
              <span style={{ color: OK_INK }}>
                {FIXED.right} of {FIXED.test} right
              </span>
            </Fade>
          }
        >
          Digits it hasn’t seen
        </MarksHead>
        <Marks x={COL} y={gridTop} n={FIXED.test} at={smallAt} states={[{ mask: FIXED.marks, at: getsAt }]} />
        <Ink at={getsAt + 10} dur={16} style={{ left: COL, top: gridTop + 532, whiteSpace: "nowrap", ...note(88, OK_INK), lineHeight: 1, fontWeight: 600 }}>
          {Math.round(FIXED.acc * 100)}%
        </Ink>
        <Line at={digitsAt} x={COL + 4} y={gridTop + 656} size={26} color={INK_SOFT}>
          with the network it started with
        </Line>
      </Drift>
    </AbsoluteFill>
  );
};
