import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, map } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { HAIRLINE, INK, INK_SOFT, note, svgText } from "../../editorial/style";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { Listing as SqlListing } from "../da-sql/parts";
import { CALLS, RULE } from "./data";
import { CANCEL, CANCEL_INK, Drift, Headline, line, Mark, mulberry32, RIGHT, Say, soft, STAYS_INK, Svg, X0 } from "./parts";

/** The pictures' left edge; the questions stand to its left. */
const PX = 716;
const PW = RIGHT - PX;
/** Each question's band, in layout coordinates. */
const BANDS = [262, 490, 716] as const;

/** Ten thousand salons by risk, a hundred to a bar. */
const BARS = 100;
const HEIGHTS = Array.from({ length: BARS }, (_, i) => 16 + 104 * Math.exp(-i / 24));
/** The same bars in no order below the two that get phoned. */
const SHUFFLED = (() => {
  const rand = mulberry32(12);
  const rest = HEIGHTS.slice(2).map((h) => ({ h, k: rand() }));
  return [...HEIGHTS.slice(0, 2), ...rest.sort((a, b) => a.k - b.k).map((r) => r.h)];
})();

/** 1 May to 30 June, a mark a day; the line stands on the morning of 1 June. */
const DAYS = 61;
const MAY = 31;
const day = (d: number) => PX + (d / DAYS) * PW;

const Question: React.FC<{ y: number; at: number; children: React.ReactNode }> = ({ y, at, children }) => (
  <Say x={X0} y={y} at={at} style={{ ...note(35), whiteSpace: "normal", textWrap: "balance", width: 560, lineHeight: 1.22 }}>
    {children}
  </Say>
);

/**
 * Three questions before any modeling, each with the interviewer's answer and
 * what it settles, drawn: only two bars in a hundred get phoned, a column
 * stops at the morning of the first, and one line of SQL is the list to beat.
 */
export const AskScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("ask").from;
  const whatAt = n.word("ask", "What happens");
  const teamAt = n.word("ask", "A new team");
  const callsAt = n.word("ask", "two hundred salons a month");
  const topAt = n.word("ask", "only the top two hundred");
  const restAt = n.word("ask", "however well");
  const dayAt = n.word("ask-day", "On what day");
  const countsAt = n.word("ask-day", "what counts as cancelling");
  const firstAt = n.word("ask-day", "The first of the month");
  const thirtyAt = n.word("ask-day", "the next thirty days");
  const holdAt = n.word("ask-day", "a column can only hold");
  const knewAt = n.word("ask-day", "what you knew");
  const noModelAt = n.word("ask-rule", "with no model");
  const longestAt = n.word("ask-rule", "Whoever");
  const lineAt = n.word("ask-rule", "one line of SQL");
  const beatAt = n.word("ask-rule", "the list to beat");
  const end = n.beat("leak").from;

  const base = y(BANDS[0]) + 150;
  const topped = ease(frame, topAt, 14);
  const mess = ease(frame, restAt, 26);
  const pitch = PW / BARS;

  const lane = y(BANDS[1]) + 104;
  const dropped = ease(frame, firstAt - 2, 14);
  const shade = map(frame, [thirtyAt, thirtyAt + 26], [0, 30]);
  const known = ease(frame, holdAt, 26);

  return (
    <AbsoluteFill>
      {[whatAt, dayAt, noModelAt].map((at) => (
        <Sfx key={at} name="el-tap" at={at} level={-35} />
      ))}
      <Sfx name="el-pop" at={topAt} level={-34} />
      <Sfx name="el-pencil" at={firstAt} level={-36} />
      <Sfx name="el-pencil" at={lineAt} level={-36} />

      <Drift from={from} to={end + 40}>
        <Headline lead="Ask three questions" turn="first." at={from} turnAt={n.word("ask", "first")} size={72} top={118} />

        <Svg>
          {[dayAt, noModelAt].map((at, i) => (
            <line key={at} x1={X0} x2={X0 + (RIGHT - X0) * ease(frame, at - 6, 20)} y1={y(BANDS[i + 1]) - 26} y2={y(BANDS[i + 1]) - 26} stroke={HAIRLINE} strokeWidth={1} opacity={0.6} />
          ))}
        </Svg>

        {/* 1. A capacity: two bars in a hundred. */}
        <Question y={y(BANDS[0])} at={whatAt}>
          What happens with the score?
        </Question>
        <Say x={X0} y={y(BANDS[0]) + 56} at={teamAt} style={soft(27)}>
          A new team phones <Mark at={callsAt}>{CALLS} salons</Mark> a month
        </Say>
        <Svg>
          {HEIGHTS.map((h0, i) => {
            const p = ease(frame, whatAt + 6 + i * 0.35, 12);
            const h = (h0 + (SHUFFLED[i] - h0) * (i < 2 ? 0 : mess)) * p;
            const top2 = i < 2;
            return (
              <rect
                key={i}
                x={PX + i * pitch}
                y={base - h}
                width={pitch - 3}
                height={h}
                rx={2}
                fill={top2 ? `color-mix(in srgb, ${INK} ${topped * 100}%, ${ds("blue", 300)})` : `color-mix(in srgb, ${ds("gray", 200)} ${topped * 100}%, ${ds("blue", 300)})`}
              />
            );
          })}
        </Svg>
        <Say x={PX} y={base + 12} at={whatAt + 20} out={topAt - 4} style={soft(23)}>
          Ten thousand salons, riskiest first
        </Say>
        <Say x={PX} y={base + 12} at={topAt} style={line(25)}>
          The top {CALLS}
        </Say>
        <Say x={RIGHT} y={base + 12} at={restAt} right style={soft(25)}>
          The rest, in any order at all
        </Say>

        {/* 2. A date: the columns stop where the thirty days start. */}
        <Question y={y(BANDS[1])} at={dayAt}>
          On what day do we predict, and what counts as cancelling?
        </Question>
        <Svg>
          <rect x={day(0)} y={lane - 40} width={(day(MAY) - day(0)) * known} height={80} fill={ds("blue", 100)} />
          <rect x={day(MAY)} y={lane - 40} width={day(MAY + shade) - day(MAY)} height={80} fill={`color-mix(in srgb, ${CANCEL} 20%, transparent)`} />
          {Array.from({ length: DAYS }, (_, d) => (
            <circle key={d} cx={day(d + 0.5)} cy={lane} r={4 * ease(frame, dayAt + 4 + d * 0.4, 8)} fill={INK_SOFT} />
          ))}
          <line x1={day(MAY)} x2={day(MAY)} y1={lane - 62} y2={lane - 62 + 114 * dropped} stroke={INK} strokeWidth={4} />
          <text x={day(0)} y={lane + 78} opacity={ease(frame, dayAt + 10, 12)} style={svgText(note(23, INK_SOFT))}>
            May
          </text>
          <text x={day(DAYS)} y={lane + 78} textAnchor="end" opacity={ease(frame, dayAt + 24, 12)} style={svgText(note(23, INK_SOFT))}>
            June
          </text>
        </Svg>
        <Say x={day(MAY)} y={lane + 58} at={firstAt} center style={line(25)}>
          1 June: predict
        </Say>
        <Say x={day(MAY) + 16} y={lane - 82} at={Math.max(thirtyAt, countsAt)} style={line(25, CANCEL_INK)}>
          Cancels in these thirty days
        </Say>
        <Say x={day(MAY) - 16} y={lane - 82} at={knewAt} right style={line(25, STAYS_INK)}>
          All a column may count
        </Say>

        {/* 3. A bar: the list the team would phone anyway. */}
        <Question y={y(BANDS[2])} at={noModelAt}>
          With no model, who would they phone?
        </Question>
        <Say x={PX} y={y(BANDS[2]) + 4} at={longestAt} style={line(29)}>
          Whoever has gone longest without logging in
        </Say>
        <SqlListing
          lines={[RULE]}
          x={PX}
          top={y(BANDS[2]) + 58}
          width={PW}
          size={27}
          at={lineAt - 10}
          lineAt={[lineAt - 2]}
          marks={[{ line: 0, at: beatAt }]}
        />
        <Say x={PX} y={y(BANDS[2]) + 158} at={beatAt} style={line(27)}>
          The list to beat
        </Say>
      </Drift>
    </AbsoluteFill>
  );
};
