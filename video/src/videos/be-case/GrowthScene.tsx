import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, HAIRLINE, headline, HIGHLIGHT, INK, INK_SOFT, label, PAPER, svgText } from "../../editorial/style";
import { Ink, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { SIZES } from "./data";
import { Drift, Headline, Line, OK, OK_INK, Svg } from "./parts";

const X = 96;
/** The table's columns, by their right edges. */
const COLS = [250, 450, 640];
const ROW_H = 112;
/** The narration's three sizes; the page of 50 joins them later. */
const SAID = SIZES.filter((s) => s.parcels !== 50);
const PAGE = SIZES.find((s) => s.parcels === 50)!;
const MOST = SIZES[SIZES.length - 1];

/**
 * The proof: not how fast one request is, but how the count grows. The one
 * fast request is a single point on an empty chart, which says nothing about
 * the rest of it. A table
 * fills as the sizes and the counts are said, and beside it the same numbers
 * are two lines, the release's climbing from corner to corner and the fix's
 * flat along the floor. Then the page limit: the climb is covered from 50
 * parcels on, and what is left in view still climbs, to 51.
 */
export const GrowthScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("fix-flat").from;
  const fastAt = n.word("fix-flat", "One fast request");
  const mattersAt = n.word("fix-flat", "What matters");
  const growsAt = n.word("fix-flat", "how the count grows");
  const sizeAt = [n.word("fix-flat", "two parcels"), n.word("fix-flat", "twenty, and four hundred"), n.word("fix-flat", "four hundred, the release")];
  const sendsAt = n.word("fix-flat", "the release sends");
  const countAt = [n.word("fix-flat", "three queries"), n.word("fix-flat", "twenty-one"), n.word("fix-flat", "four hundred and one")];
  const fixAt = n.word("fix-flat", "The fix sends one");
  const limitAt = n.word("limit", "A page limit");
  const hideAt = n.word("limit", "it would only hide this");
  const fiftyAt = n.word("limit", "fifty parcels");
  const fiftyOneAt = n.word("limit", "fifty-one queries");
  const end = n.beat("limit").to;

  const tTop = y(262);
  const cx0 = 900;
  const cx1 = 1740;
  const top = y(290);
  const base = y(840);
  const sx = (v: number) => cx0 + (v / 400) * (cx1 - cx0);
  const sy = (q: number) => base - (q / 420) * (base - top);
  const axes = ease(frame, from + 4, 20);
  const climb = ease(frame, sendsAt, countAt[2] - sendsAt + 8);
  const flat = ease(frame, fixAt, 26);
  const veil = ease(frame, hideAt, 24);
  const rowTop = (i: number) => tTop + 62 + i * ROW_H;

  const big = (i: number, col: number, at: number, color: string, text: React.ReactNode) => (
    <Ink key={`${i}-${col}`} at={at - 2} dur={12} style={{ right: 1920 - COLS[col], top: rowTop(i), height: ROW_H, display: "flex", alignItems: "center", ...headline(56), color, whiteSpace: "nowrap" }}>
      <Num>{text}</Num>
    </Ink>
  );

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={sendsAt} level={-36} />
      <Sfx name="el-pencil" at={fixAt} level={-36} />
      <Sfx name="el-whoosh" at={hideAt - 2} level={-36} />
      <Sfx name="el-tap" at={fiftyOneAt} level={-33} />

      <Drift from={from} to={end + 30} scale={0.02}>
        <Headline lead="One fast request" turn="doesn’t settle it." at={from - 2} turnAt={from + 14} out={mattersAt - 4} size={70} />
        <Headline lead="What matters is" turn="how the count grows." at={mattersAt + 4} turnAt={growsAt} size={70} />

        {/* ── The counts, as they are said ── */}
        {["Parcels", "Release", "Fix"].map((t, j) => (
          <Ink key={t} at={from + 8 + j * 4} dur={12} style={{ right: 1920 - COLS[j], top: tTop + 14, whiteSpace: "nowrap", ...label(26, INK_SOFT) }}>
            {t}
          </Ink>
        ))}
        {[...SAID, PAGE].map((s, i) => (
          <div
            key={s.parcels}
            style={{
              position: "absolute",
              left: X,
              top: rowTop(i),
              width: (COLS[2] - X) * ease(frame, i < 3 ? from + 10 + i * 3 : fiftyAt - 8, 14),
              height: 1,
              background: HAIRLINE,
              opacity: 0.4,
            }}
          />
        ))}
        <div
          style={{ position: "absolute", left: X - 4, top: rowTop(3) + 10, width: (COLS[1] - X + 20) * ease(frame, fiftyAt - 2, 14), height: ROW_H - 18, background: HIGHLIGHT, borderRadius: 6 }}
        />
        {SAID.map((s, i) => (
          <React.Fragment key={s.parcels}>
            {big(i, 0, sizeAt[i], INK, s.parcels)}
            {big(i, 1, countAt[i], ACCENT_INK, s.release)}
            {big(i, 2, fixAt + 10 + i * 5, OK_INK, s.fix)}
          </React.Fragment>
        ))}
        {big(3, 0, fiftyAt, INK, PAGE.parcels)}
        {big(3, 1, fiftyOneAt, ACCENT_INK, PAGE.release)}

        {/* ── The same numbers, as two lines ── */}
        <Svg>
          {[100, 200, 300, 400].map((q) => (
            <g key={q} opacity={axes}>
              <line x1={cx0} x2={cx0 + (cx1 - cx0) * axes} y1={sy(q)} y2={sy(q)} stroke={HAIRLINE} strokeWidth={1} opacity={0.35} />
              <text x={cx0 - 14} y={sy(q) + 7} textAnchor="end" style={svgText(label(20, INK_SOFT))}>
                {q}
              </text>
            </g>
          ))}
          {climb > 0 ? <line x1={sx(0)} y1={sy(1)} x2={sx(400 * climb)} y2={sy(1 + 400 * climb)} stroke={ACCENT} strokeWidth={4} /> : null}
          {flat > 0 ? <line x1={sx(0)} y1={sy(1) - 1} x2={sx(400 * flat)} y2={sy(1) - 1} stroke={OK} strokeWidth={5} /> : null}
          {SAID.map((s, i) => (
            <circle key={s.parcels} cx={sx(s.parcels)} cy={sy(s.release)} r={7 * ease(frame, countAt[i] + 4, 8)} fill={ACCENT} />
          ))}
          {/* The one fast request: the shop's, on the fix. */}
          <circle cx={sx(MOST.parcels)} cy={sy(MOST.fix) - 1} r={10 * ease(frame, fastAt, 10)} fill={OK} opacity={1 - 0.6 * veil} />
          {/* What a page of 50 leaves in view. */}
          <rect x={sx(50) + 1} y={top - 20} width={(cx1 - sx(50) + 60) * veil} height={base - top + 18} fill={PAPER} opacity={0.82} />
          {veil > 0 ? <line x1={sx(50)} x2={sx(50)} y1={base} y2={base - (base - top + 10) * veil} stroke={INK} strokeWidth={2} strokeDasharray="8 7" /> : null}
          <circle cx={sx(50)} cy={sy(PAGE.release)} r={9 * ease(frame, fiftyOneAt - 2, 10)} fill={ACCENT} />
          <line x1={cx0} x2={cx0 + (cx1 - cx0) * axes} y1={base} y2={base} stroke={INK} strokeWidth={1.4} />
          {[0, 100, 200, 300, 400].map((v) => (
            <text key={v} x={sx(v)} y={base + 32} textAnchor="middle" style={svgText(label(20, INK_SOFT))} opacity={axes}>
              {v}
            </text>
          ))}
          <text x={sx(200)} y={base + 64} textAnchor="middle" style={svgText(label(22, INK_SOFT))} opacity={axes}>
            Parcels in the list
          </text>
        </Svg>
        <Line x={cx0 - 40} y={top - 34} at={from + 10} size={22} color={INK_SOFT}>
          Queries sent
        </Line>
        <Line x={sx(MOST.parcels)} y={base - 58} at={fastAt + 4} out={mattersAt - 4} size={28} color={OK_INK} align="right">
          One fast request
        </Line>
        <Line x={sx(292)} y={sy(330) - 40} at={sendsAt + 20} out={hideAt} size={28} color={ACCENT_INK} align="right">
          The release
        </Line>
        <Line x={sx(MOST.parcels)} y={base - 52} at={fixAt + 6} out={hideAt} size={28} color={OK_INK} align="right">
          The fix: one, every time
        </Line>
        <Line x={sx(50) + 20} y={top - 4} at={limitAt + 2} size={28}>
          A page of 50
        </Line>
        <Line x={sx(50) + 24} y={sy(PAGE.release) + 8} at={fiftyOneAt} size={28} color={ACCENT_INK}>
          Still <Num>{PAGE.release}</Num> queries
        </Line>
      </Drift>
    </AbsoluteFill>
  );
};
