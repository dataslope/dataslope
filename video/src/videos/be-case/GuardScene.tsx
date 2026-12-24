import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BLUE_INK, HAIRLINE, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Ink, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { COUNT_TEST, SUMMARY, TESTS, TIMELINE } from "./data";
import { Cross, DiffListing, diffWidth, Drift, FileTab, Headline, Line, MinuteChart, minuteScale, OK_INK, Svg, Tick, type MinuteGeo } from "./parts";

const X = 96;
const SIZE = 24;
/** The results' two columns, by their centres. */
const REL = 640;
const FIX = 820;
const ROW_H = 82;

/** Where the drawn alert line sits: over the ordinary p95, under the bad hour. */
const ALERT_MS = 500;

/**
 * What stops it coming back. The release's own test passes on the release,
 * because two parcels cost nothing anyone would notice. The test that counts
 * is printed under it, and it fails there (21 queries at twenty parcels
 * against 3 at two) and passes on the fix. Then the alert, on the line that
 * moved: p95 crosses it a couple of minutes after the release, and the
 * median, drawn under it, never comes near.
 */
export const GuardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("guard").from;
  const hadAt = n.word("guard", "did have a test");
  const twoAt = n.word("guard", "It used two parcels");
  const passAt = n.word("guard", "so it passed");
  const addAt = n.word("guard", "Add one that counts queries");
  const failAt = n.word("guard", "fails if twenty parcels");
  const moreAt = n.word("guard", "than two parcels do");
  const alertAt = n.word("guard", "put the alert");
  const p95At = n.word("guard", "p ninety-five");
  const middleAt = n.word("guard", "since the middle barely moved");
  const end = n.beat("guard").to;

  const top = y(262);
  const rowTop = (i: number) => top + 48 + i * ROW_H;
  const listTop = y(640);
  const listW = diffWidth(COUNT_TEST, SIZE, false);
  const release = TESTS.countTest.release;
  const fix = TESTS.countTest.fix;

  const g: MinuteGeo = { x0: 1190, x1: 1800, top: y(300), base: y(830), max: 3400 };
  const { sx, sy } = minuteScale(g);
  const drawn = ease(frame, from + 4, 80) * (TIMELINE.minutes.length - 1);
  const alert = ease(frame, alertAt, 18);
  const crossM = TIMELINE.slowFrom;

  const name = (i: number, at: number, text: string) => (
    <Ink at={at} dur={14} style={{ left: X, top: rowTop(i), height: ROW_H, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
      <span style={note(27, INK)}>{text}</span>
    </Ink>
  );
  const cell = (i: number, x: number, at: number, ok: boolean, why?: string) => (
    <div style={{ position: "absolute", left: x - 80, width: 160, top: rowTop(i), height: ROW_H, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
      {frame >= at ? ok ? <Tick at={at} size={30} /> : <Cross at={at} size={30} /> : null}
      {why ? <span style={{ ...note(23, ok ? OK_INK : ACCENT_INK), opacity: ease(frame, at + 6, 10), whiteSpace: "nowrap" }}>{why}</span> : null}
    </div>
  );

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={hadAt} level={-36} />
      <Sfx name="el-tap" at={passAt + 4} level={-34} />
      <Sfx name="el-pencil" at={addAt} level={-36} />
      <Sfx name="el-scratch" at={failAt + 6} level={-34} />
      <Sfx name="el-pop" at={p95At} level={-32} />

      <Drift from={from} to={end + 30} scale={0.02}>
        <Headline lead="A test that counts," turn="an alert on p95." at={addAt} turnAt={p95At - 4} size={72} />
        <Headline lead="It had a test," turn="and it passed." at={hadAt - 6} turnAt={passAt} out={addAt - 6} size={72} />

        {/* ── Two tests, two versions ── */}
        {[
          { t: "On the release", x: REL, at: twoAt },
          { t: "On the fix", x: FIX, at: moreAt },
        ].map((c) => (
          <Ink key={c.t} at={c.at} dur={12} style={{ left: c.x - 100, width: 200, top: top + 8, textAlign: "center", whiteSpace: "nowrap", ...label(22, INK_SOFT) }}>
            {c.t}
          </Ink>
        ))}
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{ position: "absolute", left: X, top: rowTop(i), width: (FIX + 90 - X) * ease(frame, i ? addAt : hadAt, 14), height: 1, background: HAIRLINE, opacity: 0.4 }}
          />
        ))}
        {name(0, hadAt + 2, "Its own test: two parcels")}
        {name(1, addAt + 4, "Counting: twenty against two")}
        {cell(0, REL, passAt + 2, TESTS.releaseTest.release.passed)}
        {cell(0, FIX, moreAt + 2, TESTS.releaseTest.fix.passed)}
        {cell(1, REL, failAt + 8, release.passed, `${release.counts[1]}, not ${release.counts[0]}`)}
        {cell(1, FIX, moreAt + 8, fix.passed, `${fix.counts[1]} and ${fix.counts[0]}`)}

        <FileTab x={X} top={listTop - 40} at={addAt + 2} name="test_parcels.py" />
        <DiffListing
          lines={COUNT_TEST}
          diff={false}
          x={X}
          top={listTop}
          width={listW}
          size={SIZE}
          at={addAt + 4}
          marks={[{ line: COUNT_TEST.length - 1, at: failAt }]}
        />

        {/* ── The alert ── */}
        <MinuteChart
          geo={g}
          at={from}
          medianTo={drawn}
          p95To={drawn}
          hours={[0, 1, 2, 3, 4]}
          ticks={[
            { ms: 1000, text: "1 s" },
            { ms: 2000, text: "2 s" },
            { ms: 3000, text: "3 s" },
          ]}
        />
        <Svg>
          <line x1={g.x0} x2={g.x0 + (g.x1 - g.x0) * alert} y1={sy(ALERT_MS)} y2={sy(ALERT_MS)} stroke={INK} strokeWidth={2.4} strokeDasharray="10 7" />
          <circle cx={sx(crossM - 0.6)} cy={sy(ALERT_MS)} r={11 * ease(frame, p95At, 10)} fill={ACCENT} />
        </Svg>
        <Line x={sx(28)} y={sy(ALERT_MS) - 44} at={alertAt + 2} size={24} align="right">
          Alert
        </Line>
        <Line x={sx(27)} y={sy(2060) - 20} at={from + 20} size={28} color={ACCENT_INK} align="right">
          p95
        </Line>
        <Line x={sx(37)} y={sy(93) - 46} at={middleAt - 4} size={24} color={BLUE_INK}>
          The middle: <Num>{Math.round(SUMMARY.during.median)}</Num> ms
        </Line>
      </Drift>
    </AbsoluteFill>
  );
};
