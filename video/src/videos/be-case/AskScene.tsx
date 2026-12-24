import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, HAIRLINE, headline, HIGHLIGHT, INK, INK_SOFT } from "../../editorial/style";
import { onTint } from "../../editorial/tint";
import { Ink, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ADDED, clock, SUMMARY, TIMELINE } from "./data";
import { Code, Drift, Fixes, lerp, Line, MinuteChart, minuteScale, Svg, Tick, Twenty, type MinuteGeo } from "./parts";

const X = 96;
const Q = 54;

const { released, rolledBack, slowFrom } = TIMELINE;

/**
 * Three questions down the left, each with the answer it gets, beside one
 * chart of the last two hours that every answer is read from. The median inks
 * across first, on its own scale of milliseconds, nearly flat; then p95
 * starts at a tenth of a second and climbs so far that the scale has to
 * shrink under it. A dashed line shows what a shortage of servers would have
 * done to the median, and "add a server" is struck. The release lands on the
 * chart two minutes before the climb, its one added line under the third
 * question; the rollback lands an hour later, with the message that goes with
 * it; and p95 falls back, with the cause still unknown.
 */
export const AskScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("ask").from;
  const whomAt = n.word("ask", "Slow for whom");
  const midAt = n.word("ask-mid", "The typical request");
  const eightyAt = n.word("ask-mid", "eighty milliseconds before");
  const ninetyAt = n.word("ask-mid", "ninety-three since");
  const oneAt = n.word("ask-tail", "one request in twenty");
  const twoAt = n.word("ask-tail", "takes two seconds or more");
  const usedAt = n.word("ask-tail", "used to sit at a tenth of a second");
  const p95At = n.word("ask-tail", "p ninety-five");
  const fasterAt = n.word("ask-tail", "ninety-five requests in a hundred");
  const soAt = n.word("ask-so", "probably not a shortage of servers");
  const middleAt = n.word("ask-so", "slow the middle as well");
  const whenAt = n.word("when", "Since when");
  const changedAt = n.word("when", "what changed");
  const pastAt = n.word("when", "Since two minutes past two");
  const releaseAt = n.word("when", "A release went out at two");
  const safeAt = n.word("safe", "Can it be undone safely");
  const yesAt = n.word("safe", "Yes");
  const fieldAt = n.word("safe", "one field");
  const withoutAt = n.word("safe", "the app can do without");
  const nothingAt = n.word("safe", "nothing in the database");
  const rollAt = n.word("roll", "roll it back");
  const tellAt = n.word("roll", "tell people you have");
  const causeAt = n.word("roll", "You don't know the cause yet");
  const backAt = n.word("roll-done", "p ninety-five is back");
  const didAt = n.word("roll-done", "The release did it");
  const end = n.beat("roll-done").to;

  // The scale is milliseconds while only the median is on it, then gives way
  // as p95 climbs.
  const climb = ease(frame, oneAt + 14, 40);
  const max = Math.exp(lerp(Math.log(160), Math.log(3400), climb));
  const g: MinuteGeo = { x0: 800, x1: 1800, top: y(190), base: y(800), max };
  const { sx, sy } = minuteScale(g);

  // Drawn as far as now (the rollback) by the interview, then on past it.
  const past = ease(frame, backAt - 24, 40) * (TIMELINE.minutes.length - 1 - rolledBack);
  const medianTo = ease(frame, midAt, 80) * rolledBack + past;
  const p95To = ease(frame, oneAt - 4, 70) * rolledBack + past;
  const ghost = ease(frame, middleAt - 6, 26);
  const ghostOut = ease(frame, whenAt - 10, 10);

  const rule = (m: number, at: number, color: string) => {
    const p = ease(frame, at, 14);
    return p > 0 ? <line x1={sx(m)} x2={sx(m)} y1={g.top - 8} y2={g.top - 8 + (g.base - g.top + 8) * p} stroke={color} strokeWidth={2} /> : null;
  };
  const q = (at: number) => ({ at: at - 2, dur: 20 });
  const answer = { size: 27 } as const;

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={whomAt} level={-32} />
      <Sfx name="el-pencil" at={midAt} level={-36} />
      <Sfx name="el-scratch" at={oneAt + 10} level={-34} />
      <Sfx name="el-pencil" at={soAt + 14} level={-35} />
      <Sfx name="el-tap" at={releaseAt} level={-33} />
      <Sfx name="el-tap" at={rollAt} level={-33} />
      <Sfx name="el-pencil" at={backAt - 20} level={-35} />

      <Drift from={from} to={end + 30} scale={0.02}>
        {/* ── The questions, and their answers ── */}
        <Ink {...q(whomAt)} style={{ left: X, top: y(128), ...headline(Q), whiteSpace: "nowrap" }}>
          Slow for whom?
        </Ink>
        <Twenty x={X + 2} y={y(212)} on={1} last at={oneAt - 8} onAt={oneAt + 4} size={22} gap={6} />
        <Line x={X + 2} y={y(212) + 38} at={oneAt + 6} {...answer} color={INK}>
          One request in twenty
        </Line>

        <Ink {...q(whenAt)} style={{ left: X, top: y(322), ...headline(Q), whiteSpace: "nowrap" }}>
          Since when, and
        </Ink>
        <Ink {...q(changedAt)} style={{ left: X, top: y(322) + 56, ...headline(Q), whiteSpace: "nowrap" }}>
          what changed?
        </Ink>
        <Line x={X + 2} y={y(322) + 128} at={pastAt + 4} {...answer}>
          Since {clock(slowFrom)}
          <span style={{ opacity: ease(frame, releaseAt, 10) }}>. A release at {clock(released)}</span>
        </Line>

        <Ink {...q(safeAt)} style={{ left: X, top: y(526), ...headline(Q), whiteSpace: "nowrap" }}>
          Can it be undone
        </Ink>
        <Ink at={safeAt + 12} dur={18} style={{ left: X, top: y(526) + 56, ...headline(Q), whiteSpace: "nowrap" }}>
          safely?
        </Ink>
        <Line x={X + 2} y={y(526) + 128} at={yesAt + 2} {...answer}>
          Yes
          <span style={{ opacity: ease(frame, withoutAt, 10) }}>: the app can do without the new field,</span>
        </Line>
        <Ink at={fieldAt + 4} dur={14} style={{ left: X + 2, top: y(526) + 172, whiteSpace: "nowrap" }}>
          <Code line={ADDED} size={24} />
        </Ink>
        <Line x={X + 2} y={y(526) + 212} at={nothingAt} {...answer}>
          and nothing changed in the database
        </Line>

        {/* ── Rolled back, and said so ── */}
        <div
          style={{
            position: "absolute",
            left: X + 2,
            top: y(780),
            width: 3,
            height: 126 * ease(frame, rollAt, 16),
            background: BAR,
          }}
        />
        <Line x={X + 24} y={y(780) - 4} at={tellAt} size={22} color={INK_SOFT}>
          To the team, {clock(rolledBack)}
        </Line>
        <Line x={X + 24} y={y(780) + 36} at={tellAt + 8} {...answer}>
          The {clock(released)} release is rolled back.
        </Line>
        <Line x={X + 24} y={y(780) + 80} at={causeAt} {...answer}>
          Cause not known yet.
        </Line>

        {/* ── The last two hours ── */}
        <MinuteChart
          geo={g}
          at={whomAt + 8}
          medianTo={medianTo}
          p95To={p95To}
          ticks={[
            { ms: 50, text: "50 ms", o: 1 - ease(frame, oneAt + 14, 12) },
            { ms: 100, text: "100 ms", o: 1 - ease(frame, oneAt + 14, 12) },
            { ms: 150, text: "150 ms", o: 1 - ease(frame, oneAt + 14, 12) },
            { ms: 1000, text: "1 s", o: ease(frame, oneAt + 32, 14) },
            { ms: 2000, text: "2 s", o: ease(frame, oneAt + 32, 14) },
            { ms: 3000, text: "3 s", o: ease(frame, oneAt + 32, 14) },
          ].filter((t) => t.ms <= max * 1.02)}
        >
          {/* What it cost, from the release to the rollback. */}
          <rect
            x={sx(released)}
            y={g.top}
            width={(sx(rolledBack) - sx(released)) * ease(frame, didAt, 20)}
            height={g.base - g.top}
            fill={ACCENT}
            opacity={0.07}
          />
          <circle cx={sx(slowFrom)} cy={sy(900)} r={30 * ease(frame, pastAt, 12)} fill={HIGHLIGHT} opacity={1 - ease(frame, safeAt, 12)} />
          {rule(released, releaseAt, INK)}
          {rule(rolledBack, rollAt, INK)}
        </MinuteChart>

        <Svg opacity={1 - ghostOut}>
          <path
            d={`M${sx(slowFrom - 2)},${sy(84)} C${sx(slowFrom + 3)},${sy(84)} ${sx(slowFrom)},${sy(1200)} ${sx(slowFrom + 8)},${sy(1200)} L${sx(rolledBack)},${sy(1200)}`}
            fill="none"
            stroke={BAR}
            strokeWidth={3}
            strokeDasharray="9 8"
            style={{ clipPath: `inset(-20px ${(1 - ghost) * 100}% -20px 0)` }}
          />
        </Svg>
        <Line x={sx(slowFrom + 9)} y={sy(1000) + 16} at={middleAt + 4} out={whenAt - 10} size={24} color={BLUE_INK}>
          Short of servers, the middle usually slows too
        </Line>

        {/* Labels on the lines themselves. */}
        <Line x={sx(1)} y={sy(SUMMARY.before.median) - 56} at={eightyAt} out={oneAt - 2} size={26} color={BLUE_INK}>
          <Num>{Math.round(SUMMARY.before.median)}</Num> ms
        </Line>
        <Line x={sx(released + 6)} y={sy(SUMMARY.during.median) - 58} at={ninetyAt} size={26} color={onTint(BLUE_INK, ease(frame, didAt, 20))}>
          Typical request: <Num>{Math.round(SUMMARY.during.median)}</Num> ms
        </Line>
        <Line x={sx(1)} y={sy(SUMMARY.before.p95) - 48} at={usedAt} size={26} color={ACCENT_INK}>
          <span style={{ background: HIGHLIGHT, color: INK, borderRadius: 4, padding: "0 6px", margin: "0 -6px" }}>0.1 s</span>
        </Line>
        <Line x={sx(released) - 18} y={sy(2060) - 26} at={twoAt} out={p95At - 6} size={34} color={ACCENT_INK} align="right">
          2 s
        </Line>
        <Line x={sx(released) - 18} y={sy(2060) - 30} at={p95At} size={34} color={ACCENT_INK} align="right">
          p95
        </Line>
        <Line x={sx(released) - 18} y={sy(2060) + 18} at={fasterAt} size={22} color={INK_SOFT} align="right" style={{ whiteSpace: "pre-line" }}>
          {"95 requests in 100\nfinish faster"}
        </Line>
        <Line x={sx(released)} y={g.top - 48} at={releaseAt + 4} size={24} align="center" width={260}>
          {clock(released)} release
        </Line>
        <Line x={sx(rolledBack)} y={g.top - 48} at={rollAt + 4} size={24} align="center" width={260}>
          {clock(rolledBack)} rolled back
        </Line>
        <Line x={sx(rolledBack + 5)} y={sy(SUMMARY.after.p95) - 52} at={backAt + 16} size={26} color={ACCENT_INK}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            0.1 s <Tick at={backAt + 20} size={26} />
          </span>
        </Line>

        {/* ── The first answer's three fixes, on trial ── */}
        <div style={{ position: "absolute", left: 800, top: y(880) - 18, width: 1000 * ease(frame, soAt - 10, 16), height: 1, background: HAIRLINE, opacity: 0.4 }} />
        <Fixes x={800} y={y(880)} at={soAt - 8} struck={[undefined, soAt + 14, undefined]} size={26} />
      </Drift>
    </AbsoluteFill>
  );
};
