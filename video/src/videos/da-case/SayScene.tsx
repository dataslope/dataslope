import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, map } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, HAIRLINE, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { GAPS, NEEDED, TRIAL } from "./data";
import { Drift, Hare, Headline, Kicker, lerp, Mark, MARK_OK, OK, OK_INK, Whisker, X0, type Zoom, ZoomAxis } from "./parts";

const TOP = 292;
const LINE = 48;
/** The figures' column. */
const FX = 1010;
const COIN_X = 1230;
const LANES_X1 = 1790;
const Z: Zoom = { lo: -1, hi: 9.5, x0: FX, x1: 1500 };

/** Heads or tails for each new customer: a fixed run of flips, for the
 *  picture only. */
const FLIPS = Array.from({ length: 64 }, (_, i) => ((i * 7919 + 13) % 101) % 2 === 0);
const EVERY = 9;
const TRAVEL = 78;

/**
 * The recommendation as it would be said to Sales, written down the left a
 * line at a time and kept: what is known, what isn't, what to do. Beside it
 * the one figure each part needs: the hare on the phone; the coin that sends
 * each new customer to one side or the other, and the calendar it takes; then
 * the rule, agreed before the result is in, with the two results drawn with
 * the chance they will carry.
 */
export const SayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("say").from;
  const sinceAt = n.word("say-know", "Since April");
  const payAt = n.word("say-know", "That doesn't pay");
  const cantAt = n.word("say-know", "I can't say yet");
  const dontAt = n.word("say-next", "don't roll them out");
  const cancelAt = n.word("say-next", "don't cancel them");
  const tomorrowAt = n.word("say-next", "From tomorrow");
  const coinAt = n.word("say-next", "flip a coin");
  const halfAt = n.word("say-next", "offer the calls to half");
  const lessAt = n.word("say-enough", "That costs less");
  const twoMonthsAt = n.word("say-enough", "Two months of signups");
  const spotAt = n.word("say-enough", "spot a gap");
  const septemberAt = n.word("say-enough", "by the end of September");
  const agreeAt = n.word("say-change", "Agree on the rule");
  const aheadAt = n.word("say-change", "five points ahead");
  const everyoneAt = n.word("say-change", "offer them to everyone");
  const againAt = n.word("say-change", "three again");
  const costAt = n.word("say-change", "they cost more");
  const stopAt = n.word("say-change", "so stop");
  const end = n.beat("say-change").to;

  const outHare = tomorrowAt - 12;
  const outCoin = agreeAt - 6;
  const coinGone = ease(frame, outCoin, 10);
  const lineY = (k: number) => y(TOP) + k * LINE;

  const coinY = y(400);
  const lane = (heads: boolean) => (heads ? y(338) : y(462));
  const turn = Math.cos(((frame - coinAt) / 14) * Math.PI);
  const coinP = ease(frame, coinAt - 10, 14);

  // July, August, September along the figures' column.
  const calY = y(620);
  const monthW = (LANES_X1 - FX) / 3;
  const signups = ease(frame, twoMonthsAt, 26);
  const wait = ease(frame, septemberAt - 6, 26);

  // The rule's two results, on two rows over one axis.
  const rowOf = (k: number) => y(TOP + 98 + k * 128);
  const axisY = y(TOP + 298);

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={from + 4} level={-34} />
      <Sfx name="el-tap" at={coinAt} level={-32} />
      <Sfx name="el-sprinkle" at={halfAt} level={-36} />
      <Sfx name="el-pencil" at={twoMonthsAt} level={-34} />
      <Sfx name="el-pop" at={aheadAt} level={-32} />
      <Sfx name="el-pop" at={againAt} level={-33} />

      <Drift from={from} to={end + 40} scale={0.012}>
        <Kicker at={from}>The recommendation</Kicker>
        <Headline lead="What you tell Sales" at={from + 2} size={68} />

        {/* ── What you say ── */}
        <Note at={sinceAt - 2} x={X0} y={lineY(0)}>
          <span style={{ ...note(30, INK), whiteSpace: "nowrap" }}>
            Since April, <Mark at={sinceAt + 14}>about 3 more in every 100</Mark> renew.
          </span>
        </Note>
        <Note at={payAt - 2} x={X0} y={lineY(1)}>
          <span style={{ ...note(30, INK), whiteSpace: "nowrap" }}>That doesn&apos;t pay for the calls.</span>
        </Note>
        <Note at={cantAt - 2} x={X0} y={lineY(2)}>
          <span style={{ ...note(30, INK), whiteSpace: "nowrap" }}>I can&apos;t say yet that the calls did it.</span>
        </Note>
        <div style={{ position: "absolute", left: X0, top: lineY(3) + 14, width: 700 * ease(frame, dontAt - 8, 16), height: 1, background: HAIRLINE }} />
        <Note at={dontAt - 2} x={X0} y={lineY(3) + 44}>
          <span style={{ ...note(30, INK), whiteSpace: "nowrap" }}>
            Don&apos;t roll them out.
            <span style={{ opacity: ease(frame, cancelAt - 2, 10) }}> Don&apos;t cancel them.</span>
          </span>
        </Note>
        <Note at={coinAt - 2} x={X0} y={lineY(4) + 44}>
          <span style={{ ...note(30, INK), whiteSpace: "nowrap" }}>
            <Mark at={coinAt + 8}>Flip a coin</Mark> for each new customer:
          </span>
        </Note>
        <Note at={halfAt - 2} x={X0} y={lineY(5) + 44}>
          <span style={{ ...note(30, INK), whiteSpace: "nowrap" }}>offer the calls to half.</span>
        </Note>
        <div style={{ position: "absolute", left: X0, top: lineY(6) + 58, width: 700 * ease(frame, agreeAt - 8, 16), height: 1, background: HAIRLINE }} />
        <Note at={aheadAt - 6} x={X0} y={lineY(6) + 88}>
          <span style={{ ...note(30, OK_INK), whiteSpace: "nowrap" }}>
            {NEEDED} points ahead:<span style={{ opacity: ease(frame, everyoneAt - 2, 10) }}> offer them to everyone.</span>
          </span>
        </Note>
        <Note at={againAt - 2} x={X0} y={lineY(7) + 88}>
          <span style={{ ...note(30, ACCENT_INK), whiteSpace: "nowrap" }}>
            {Math.round(GAPS.honest)} again:<span style={{ opacity: ease(frame, costAt - 2, 10) }}> they cost more than they bring in.</span>
            <span style={{ opacity: ease(frame, stopAt - 2, 10) }}> Stop.</span>
          </span>
        </Note>

        <Hare at={from + 4} box={{ left: 1210, top: y(TOP - 14), width: 348, height: 500 }} out={outHare} />

        {/* ── The coin, and the two halves ── */}
        {frame > outHare && coinGone < 1 ? (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - coinGone }}>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              {FLIPS.map((heads, i) => {
                const start = coinAt - 30 + i * EVERY;
                const t = map(frame, [start, start + TRAVEL], [0, 1]);
                if (t <= 0 || t >= 1) return null;
                const x = lerp(FX, LANES_X1, t);
                const split = ease(x, COIN_X + 30, 130);
                const cy = lerp(coinY, lane(heads), split);
                const after = x > COIN_X;
                return <circle key={i} cx={x} cy={cy} r={12} fill={!after ? ds("gray", 500) : heads ? BAR : ds("gray", 300)} opacity={Math.min(1, t * 8, (1 - t) * 8)} />;
              })}
              <g transform={`translate(${COIN_X},${coinY}) scale(${coinP})`}>
                <ellipse rx={Math.max(6, 52 * Math.abs(turn))} ry={52} fill={turn > 0 ? ds("yellow", 400) : ds("yellow", 500)} stroke={ds("yellow", 700)} strokeWidth={4} />
              </g>
            </svg>
            <div style={{ position: "absolute", left: 1340, top: lane(true) - 58, ...note(26, BLUE_INK), whiteSpace: "nowrap", opacity: ease(frame, halfAt - 2, 12) }}>
              Offered the calls
              <span style={{ color: INK, opacity: ease(frame, lessAt, 12) }}>: half of today&apos;s cost</span>
            </div>
            <div style={{ position: "absolute", left: 1340, top: lane(false) + 26, ...note(26, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, halfAt + 6, 12) }}>Not offered</div>

            {/* July and August sign up; September lets the last have their 30 days. */}
            {["July", "August", "September"].map((m, i) => {
              const q = ease(frame, twoMonthsAt - 12 + i * 4, 12);
              return q > 0 ? (
                <React.Fragment key={m}>
                  <div style={{ position: "absolute", left: FX + i * monthW, top: calY, width: monthW - 8, height: 40, background: ds("gray", 100), opacity: q }} />
                  <div style={{ position: "absolute", left: FX + i * monthW, top: calY + 50, width: monthW - 8, textAlign: "center", ...label(24, INK_SOFT), opacity: q }}>{m}</div>
                </React.Fragment>
              ) : null;
            })}
            <div style={{ position: "absolute", left: FX, top: calY, width: (2 * monthW - 8) * signups, height: 40, background: BAR }} />
            <div style={{ position: "absolute", left: FX + 2 * monthW, top: calY, width: (monthW - 8) * wait, height: 40, backgroundImage: `repeating-linear-gradient(115deg, ${BAR} 0 5px, transparent 5px 14px)` }} />
            <div style={{ position: "absolute", left: FX, top: calY - 44, ...note(26, BLUE_INK), whiteSpace: "nowrap", opacity: ease(frame, spotAt - 10, 12) }}>Enough to spot a gap of {NEEDED}, usually</div>
            <div style={{ position: "absolute", left: FX + 2 * monthW, top: calY - 44, width: monthW - 8, textAlign: "center", ...note(26, INK), whiteSpace: "nowrap", opacity: ease(frame, septemberAt, 12) }}>Their 30 days</div>
          </div>
        ) : null}

        {/* ── The rule, with the chance either result will carry ── */}
        {frame > outCoin ? (
          <>
            <Note at={agreeAt - 2} x={FX} y={y(TOP) - 6}>
              <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>The rule, agreed before the result</span>
            </Note>
            <ZoomAxis z={Z} y={axisY} top={y(TOP + 48)} at={agreeAt} needAt={agreeAt + 10} ticks={[0, 3, 5, 8]} title="The trial's gap, in points" />
            <Whisker z={Z} y={rowOf(0)} v={NEEDED} margin={TRIAL.margin} at={aheadAt} color={OK} />
            <Whisker z={Z} y={rowOf(1)} v={Math.round(GAPS.honest)} margin={TRIAL.margin} at={againAt} color={ACCENT} />
            <Note at={everyoneAt - 2} x={1550} y={rowOf(0) - 20}>
              <span style={{ ...note(30, OK_INK), whiteSpace: "nowrap" }}>
                <Mark at={everyoneAt + 2} color={MARK_OK}>
                  Everyone
                </Mark>
              </span>
            </Note>
            <Note at={stopAt - 2} x={1550} y={rowOf(1) - 20}>
              <span style={{ ...note(30, ACCENT_INK), whiteSpace: "nowrap" }}>Stop</span>
            </Note>
          </>
        ) : null}
      </Drift>
    </AbsoluteFill>
  );
};
