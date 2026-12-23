import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, INK, INK_SOFT, label, note, PAPER, TABULAR } from "../../editorial/style";
import { WRONG_BAND } from "../../editorial/tint";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { HONEST, MONTH_DAYS, MONTHS, OFFERED } from "./data";
import { Answer, calX, Columns, Drift, FOOT, Headline, Kicker, lerp, monthStart, Query, TODAY_X, useColumns } from "./parts";

const JUNE = MONTHS.length - 1;
/** Someone from each month: signing up on this day of the year, asked to
 *  renew thirty days on. The first five sit on one row, each asked before
 *  the next signs up; June's three each take a row of their own. */
const EARLIER = [3, 38, 72, 106, 140];
const IN_JUNE = [155, 165, 175];
/** The runs under the calendar: the first row below its axis, their pitch
 *  and thickness. */
const RUN_TOP = 68;
const RUN_ROW = 28;
const RUN_H = 8;
/** The end of July, where the future stretch of the calendar stops. */
const JULY_END = 212;

/**
 * The turn. Renewals by month of signup: five columns in the forties, then
 * June, an empty slot. Under them the calendar says why: everyone's thirty
 * days end in a dot, the day they are asked to renew, and June's three run
 * straight past the line for today. So June is not a bad month, it is a month
 * nobody has answered for, and it pulls only the offered side's average down.
 * Then the second query again, with the one line that leaves June out.
 */
export const JuneScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { h } = useLayout();
  const { base, top, groupRuleY } = useColumns();

  const from = n.beat("june").from;
  const splitAt = n.word("june", "Split it by the month");
  const fortiesAt = n.word("june-bars", "January to May");
  const inFortiesAt = n.word("june-bars", "in the forties");
  const juneAt = n.word("june-bars", "June is zero");
  const todayAt = n.word("june-why", "Today is");
  const renewAt = n.word("june-why", "renewals come at day thirty");
  const nobodyAt = n.word("june-why", "Nobody who signed up in June");
  const askedAt = n.word("june-why", "has been asked yet");
  const countsAt = n.word("june-why", "The query counts");
  const lostAt = n.word("june-why", "as lost");
  const everyAt = n.word("june-why", "every one was offered");
  const dragsAt = n.word("june-why", "June drags down");
  const addAt = n.word("june-fix", "add one line");
  const fixAt = n.beat("june-fix").from;
  const fortyEightAt = n.word("june-three", "Forty-eight percent");
  const againstAt = n.word("june-three", "against forty-five");
  const end = n.beat("june-three").to;

  const out = fixAt - 6;
  const gone = ease(frame, out, 10);
  const slotX = calX(monthStart(JUNE)) + 8;
  const slotW = MONTH_DAYS[JUNE] * (calX(1) - calX(0)) - 16;
  const slot = ease(frame, juneAt - 2, 14);
  const runY = (r: number) => base + h(RUN_TOP) + r * h(RUN_ROW);
  const today = ease(frame, todayAt, 22);
  // The two sides' averages, June counted in: the second query's own rows.
  const avg = ease(frame, dragsAt - 14, 14);
  const drop = ease(frame, dragsAt + 4, 26);
  const offeredPct = lerp(HONEST.pct[0], OFFERED.pct[0], drop);

  /** A customer's thirty days: a line from signing up to the day they are
   *  asked, drawn on at `at`; the part past today is a different ink. */
  const run = (day: number, row: number, at: number, ink: string) => {
    const p = ease(frame, at, 34);
    if (p <= 0) return null;
    const x0 = calX(day);
    const x1 = calX(day + 30);
    const x = lerp(x0, x1, p);
    const past = x1 > TODAY_X;
    const ty = runY(row);
    return (
      <React.Fragment key={day}>
        <div style={{ position: "absolute", left: x0 - 1, top: ty - 10, width: 3, height: 20, background: ink }} />
        <div style={{ position: "absolute", left: x0, top: ty - RUN_H / 2, width: Math.min(x, past ? TODAY_X : x1) - x0, height: RUN_H, background: ink }} />
        {past && x > TODAY_X ? (
          <div style={{ position: "absolute", left: TODAY_X, top: ty - RUN_H / 2, width: x - TODAY_X, height: RUN_H, backgroundImage: `repeating-linear-gradient(90deg, ${ACCENT} 0 10px, transparent 10px 16px)` }} />
        ) : null}
        <div
          style={{
            position: "absolute",
            left: x1 - 11,
            top: ty - 11,
            width: 22,
            height: 22,
            boxSizing: "border-box",
            borderRadius: 11,
            background: past ? PAPER : ink,
            border: past ? `4px solid ${ACCENT}` : undefined,
            transform: `scale(${ease(frame, at + 26, 10)})`,
          }}
        />
      </React.Fragment>
    );
  };

  return (
    <AbsoluteFill>
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} name="el-tap" at={fortiesAt - 6 + i * 6} level={-35} />
      ))}
      <Sfx name="el-pop" at={juneAt} level={-31} />
      <Sfx name="el-pencil" at={todayAt} level={-34} />
      <Sfx name="el-whoosh" at={nobodyAt + 6} level={-34} />
      <Sfx name="el-scratch" at={dragsAt + 6} level={-33} />
      <Sfx name="el-pencil" at={addAt + 4} level={-34} />
      <Sfx name="el-pop" at={fortyEightAt + 2} level={-32} />

      <Drift from={from} to={end + 40} scale={0.012}>
        <Kicker at={from} out={out}>
          Renewed, by month of signup
        </Kicker>
        <Headline lead="January to May: the forties." turn="June: zero." at={fortiesAt - 4} turnAt={juneAt - 2} size={68} out={out} />
        <Kicker at={fixAt + 4}>Everyone gets their thirty days</Kicker>
        <Headline lead="Add one line." turn="Three points." at={addAt - 4} turnAt={n.word("june-three", "Three points") - 2} size={68} />

        <Columns axisAt={from + 2} at={[0, 1, 2, 3, 4].map((i) => (i < 3 ? splitAt : splitAt + 6) + i * 8)} juneAt={juneAt} groupsAt={inFortiesAt - 4} out={out}>
          {/* June: the outline of the column that isn't there. */}
          {slot > 0 ? (
            <>
              <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: slot }}>
                <rect x={slotX} y={top(48)} width={slotW} height={base - top(48)} fill={WRONG_BAND} fillOpacity={0.4 + 0.6 * slot} stroke={ACCENT} strokeWidth={3} strokeDasharray="10 8" />
              </svg>
              <div style={{ position: "absolute", left: slotX, width: slotW, top: base - FOOT - 8, textAlign: "center", ...note(56, ACCENT_INK), lineHeight: `${FOOT}px`, transform: `scale(${0.7 + 0.3 * slot})`, transformOrigin: "50% 100%" }}>0%</div>
            </>
          ) : null}
          {/* The query's reading of June. */}
          <div style={{ position: "absolute", left: slotX, width: slotW, top: base - FOOT - 104, textAlign: "center", opacity: ease(frame, countsAt, 12) }}>
            <div style={{ ...note(23, INK), lineHeight: "32px", whiteSpace: "nowrap", ...TABULAR }}>{MONTHS[JUNE].customers.toLocaleString("en-US")} signups</div>
            <div style={{ ...note(23, INK), lineHeight: "32px", whiteSpace: "nowrap", opacity: ease(frame, lostAt - 2, 10) }}>counted as lost</div>
          </div>
          {/* "every one was offered the calls": June's slot joins its side. */}
          <div style={{ position: "absolute", left: slotX, top: groupRuleY - 2, width: slotW * ease(frame, everyAt, 18), height: 6, background: BLUE_INK, opacity: 1 - ease(frame, dragsAt - 10, 10) }} />
        </Columns>

        {gone < 1 ? (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - gone }}>
            {/* ── Today, and everyone's thirty days ── */}
            <div style={{ position: "absolute", left: TODAY_X - 1, top: groupRuleY - 36, width: 3, height: (runY(3) + 18 - groupRuleY + 36) * today, background: INK }} />
            <div style={{ position: "absolute", left: TODAY_X + 16, top: groupRuleY - 40, ...note(26, INK), whiteSpace: "nowrap", opacity: today }}>Today, June 30</div>
            {/* The calendar runs on: July hasn't happened. */}
            <div style={{ position: "absolute", left: TODAY_X, top: base, width: (calX(JULY_END) - TODAY_X) * ease(frame, todayAt + 14, 20), height: 0, borderTop: `2px dashed ${INK_SOFT}` }} />
            <div style={{ position: "absolute", left: TODAY_X, width: calX(JULY_END) - TODAY_X, top: base + 10, textAlign: "center", ...label(24, INK_SOFT), opacity: ease(frame, todayAt + 20, 12) }}>Jul</div>
            <div style={{ position: "absolute", left: calX(0), top: runY(1) + 2, whiteSpace: "nowrap", opacity: ease(frame, renewAt - 2, 12) }}>
              <div style={{ ...note(25, INK) }}>Thirty days from signing up, then asked to renew</div>
            </div>
            {EARLIER.map((d, i) => run(d, 0, renewAt - 8 + i * 7, i < 3 ? ds("gray", 500) : BAR))}
            {IN_JUNE.map((d, i) => run(d, i + 1, nobodyAt + 4 + i * 9, BAR))}
            <div style={{ position: "absolute", left: TODAY_X + 16, top: runY(0) - 17, ...note(26, ACCENT_INK), lineHeight: "34px", whiteSpace: "nowrap", opacity: ease(frame, askedAt - 2, 12) }}>Not asked yet</div>

            {/* ── What June does to the average of its side ── */}
            {avg > 0 ? (
              <>
                <div style={{ position: "absolute", left: calX(0), top: top(HONEST.pct[1]) - 2, width: (calX(90) - calX(0)) * avg, height: 4, background: INK }} />
                <div style={{ position: "absolute", left: calX(0) - 76, width: 66, textAlign: "right", top: top(HONEST.pct[1]) - 18, ...note(28, INK), lineHeight: "36px", opacity: avg }}>{HONEST.pct[1]}%</div>
                <div style={{ position: "absolute", left: calX(90), top: top(offeredPct) - 2, width: (TODAY_X - calX(90)) * avg, height: 4, background: ACCENT }} />
                <div style={{ position: "absolute", left: TODAY_X + 16, top: top(offeredPct) - 18, ...note(28, ACCENT_INK), lineHeight: "36px", ...TABULAR, opacity: avg }}>
                  {Math.round(offeredPct)}%
                  <span style={{ ...note(26, INK), marginLeft: 10, opacity: ease(frame, dragsAt + 24, 12) }}>with June in</span>
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        {/* ── One line ── */}
        <Query at={fixAt + 2} stage="offered" whereAt={addAt} />
        <Answer
          states={[
            { stage: "offered", at: fixAt + 6, rowAt: [fixAt + 10, fixAt + 14] },
            { stage: "honest", at: fortyEightAt - 14, rowAt: [fortyEightAt, againstAt] },
          ]}
        />
      </Drift>
    </AbsoluteFill>
  );
};
