import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, map } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { body, headline, INK, INK_SOFT, note, PAPER, svgText } from "../../editorial/style";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { CALLS, HALF_LEAVERS, pct, RULE_LEAVERS, STAY, TOSS } from "./data";
import { FIELD_TOP } from "./UseScene";
import { CANCEL, CANCEL_INK, cell, Drift, fieldH, fieldW, type Grid, Headline, lerp, line, Mark, mix, mulberry32, RIGHT, Say, type Salon, Salons, soft, STAYS, STAYS_INK, Svg, UNKNOWN, X0 } from "./parts";

const COLS = 25;
const PITCH = 32;
const R = 11.2;
/** The two fields stand on the same two spots from the report to the coin:
 *  nobody phoned on the left, everybody on the right. */
const LEFT = X0;
const RIGHT_X = RIGHT - COLS * PITCH;
/** Where the last scene left the SQL list. */
const FROM_PITCH = 20.8;

/** Which half a coin sends each of the four hundred to, and its place there.
 *  The leavers fill each half's first places, so the halves compare. */
const SLOT = (() => {
  const rand = mulberry32(7);
  const order = Array.from({ length: 2 * CALLS }, (_, i) => ({ i, k: rand() })).sort((a, b) => a.k - b.k);
  const slots: { phoned: boolean; place: number }[] = [];
  order.forEach((o, rank) => (slots[o.i] = { phoned: rank >= CALLS, place: rank % CALLS }));
  return slots;
})();
/** Leavers left in the phoned half if a call keeps one in four. */
const STILL = Math.round(HALF_LEAVERS * (TOSS.p1 / TOSS.p0));

/**
 * The turn of the video. The SQL list with nobody phoning: 68 cancel and 132
 * stay. Beside it the same list with everybody phoned, and a report that calls
 * the same 132 saved. Only one of the two can ever be seen, so the next
 * picture deals the top four hundred into two halves by coin and compares
 * them, and the last says how long that takes.
 */
export const StayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("stay").from;
  const restAt = n.word("stay", "the rest of the SQL list");
  const cancelAt = n.word("stay", "Sixty-eight cancel");
  const stayAt = n.word("stay", "The other hundred and thirty-two");
  const withoutAt = n.word("stay", "without a single");
  const phoneAt = n.word("stay-report", "Phone all");
  const reportAt = n.word("stay-report", "the first report");
  const savedAt = n.word("stay-report", "a hundred and thirty-two");
  const nothingAt = n.word("stay-report", "even if the calls do nothing");
  const sameAt = savedAt + 16;
  const onceAt = n.word("hold", "Once you've phoned");
  const cantAt = n.word("hold", "you can't find out");
  const takeAt = n.word("hold", "So take the top");
  const coinAt = n.word("hold", "toss a coin");
  const halfAt = n.word("hold", "phone half");
  const reachAt = n.word("hold", "You'll reach");
  const insteadAt = n.word("hold", "instead of");
  const priceAt = n.word("hold", "That's the price");
  const compareAt = n.word("hold-gap", "Then compare");
  const keepAt = n.word("hold-gap", "If calls do keep");
  const expectAt = n.word("hold-gap", "expect three or four months");
  const clearAt = n.word("hold-gap", "clear of chance");
  const end = n.beat("say").from;

  const top = y(352);
  const F0: Grid = { x: LEFT, y: top, pitch: PITCH, cols: COLS };
  const F1: Grid = { x: RIGHT_X, y: top, pitch: PITCH, cols: COLS };
  const was: Grid = { x: RIGHT - COLS * FROM_PITCH, y: y(FIELD_TOP), pitch: FROM_PITCH, cols: COLS };
  const deck: Grid = { x: 960 - (COLS * 26) / 2, y: y(330), pitch: 26, cols: COLS };
  const S0: Grid = { x: X0, y: y(336), pitch: 20, cols: COLS };
  const S1: Grid = { x: X0, y: y(620), pitch: 20, cols: COLS };
  const height = fieldH(F0, CALLS);
  const under = top + height + 12;

  const settle = ease(frame, restAt - 6, 26);
  const gather = ease(frame, takeAt, 24);
  const small = ease(frame, compareAt - 2, 24);
  const unseen = ease(frame, cantAt, 18);
  const coinEnd = reachAt - 14;

  const dots: (Salon | null)[] = Array.from({ length: 2 * CALLS }, (_, d) => {
    const copy = d >= CALLS;
    const i = d % CALLS;
    // The report: the list, and the same list phoned.
    const arrive = copy ? ease(frame, phoneAt + (i % COLS) * 0.6, 18) : 1;
    if (arrive <= 0) return null;
    const [wx, wy] = cell(was, i);
    const [ax, ay] = cell(F0, i);
    const [bx, by] = cell(F1, i);
    let x = copy ? lerp(ax, bx, arrive) : lerp(wx, ax, settle);
    let cy = copy ? lerp(ay, by, arrive) : lerp(wy, ay, settle);
    let r = copy ? R : lerp(7.6, R, settle);
    const born = i < RULE_LEAVERS ? CANCEL : STAYS;
    let fill = mix(born, UNKNOWN, copy ? gather : unseen);
    let ring = copy ? ease(frame, phoneAt + 14 + i * 0.12, 8) * (1 - gather) : 0;

    // The top four hundred, together, then dealt by the coin.
    const [gx, gy] = cell(deck, d);
    x = lerp(x, gx, gather);
    cy = lerp(cy, gy, gather);
    r = lerp(r, 9.4, gather);
    const { phoned, place } = SLOT[d];
    const dealt = ease(frame, map(d, [0, 2 * CALLS - 1], [coinAt + 4, coinEnd - 16]), 16);
    const [hx, hy] = cell(phoned ? F1 : F0, place);
    x = lerp(x, hx, dealt);
    cy = lerp(cy, hy, dealt);
    r = lerp(r, R, dealt);
    if (phoned && dealt > 0) ring = ease(frame, Math.max(halfAt, coinAt + 20) + place * 0.1, 10) * dealt;

    // The month after: who cancelled, half by half.
    const known = ease(frame, reachAt + 4 + (place % COLS) * 0.8, 10);
    const leaver = place < HALF_LEAVERS;
    const keptNow = phoned && place >= STILL && place < HALF_LEAVERS ? ease(frame, keepAt + 8 + (place - STILL) * 2, 10) : 0;
    fill = mix(fill, leaver ? mix(CANCEL, STAYS, keptNow) : STAYS, known);

    // And out of the way, for how long it takes.
    const [sx, sy] = cell(phoned ? S1 : S0, place);
    x = lerp(x, sx, small);
    cy = lerp(cy, sy, small);
    r = lerp(r, 7.1, small);
    return { x, y: cy, r, fill, ring };
  });

  const reportOut = takeAt - 4;
  const halvesOut = compareAt - 4;
  const leftFade = 1 - 0.82 * unseen;

  // How long: the chance of a clear answer after each month.
  const cx0 = 900;
  const colW = 104;
  const colGap = 44;
  const foot = y(812);
  const tall = y(812) - y(372);
  const months = TOSS.byMonth;

  const big: React.CSSProperties = { ...headline(150), fontVariantNumeric: "lining-nums" };
  const spin = map(frame, [coinAt - 4, coinEnd], [0, 9 * Math.PI]);

  return (
    <AbsoluteFill>
      <Sfx name="el-whoosh" at={restAt - 6} level={-37} />
      <Sfx name="el-tap" at={stayAt} level={-35} />
      <Sfx name="slide" at={phoneAt} level={-35} />
      <Sfx name="el-pop" at={savedAt} level={-32} />
      <Sfx name="el-chime" at={sameAt + 8} level={-35} />
      <Sfx name="el-whoosh" at={takeAt} level={-37} />
      <Sfx name="el-sprinkle" at={coinAt + 4} level={-35} />
      <Sfx name="el-pop" at={reachAt + 10} level={-33} />
      <Sfx name="el-tap" at={expectAt} level={-34} />

      <Drift from={from} to={end + 40} scale={0.02}>
        <Headline lead="The rest of the list" turn="stays anyway." at={from} turnAt={stayAt} size={68} top={118} out={nothingAt - 8} />
        <Headline lead="Even if the calls do nothing," turn="the report counts them saved." at={nothingAt} turnAt={reportAt} size={68} top={118} out={onceAt - 6} />
        <Headline lead="Phone a salon," turn="and you never see it unphoned." at={onceAt} turnAt={cantAt} size={68} top={118} out={takeAt - 6} />
        <Headline lead="Toss a coin," turn="and phone half." at={coinAt} turnAt={halfAt} size={68} top={118} out={halvesOut} />
        <Headline lead="Then compare" turn="the halves." at={compareAt} turnAt={compareAt + 10} size={68} top={118} />

        <Salons dots={dots} />

        {/* Nobody phoned, and everybody phoned. */}
        <div style={{ position: "absolute", inset: 0, opacity: leftFade }}>
          <Say x={LEFT} y={top - 62} at={withoutAt - 2} out={reportOut} style={line(34)}>
            Phoned: 0
          </Say>
          <Say x={LEFT} y={under} at={stayAt} out={reportOut} style={{ ...big, color: STAYS_INK }}>
            <Mark at={sameAt}>{STAY}</Mark>
          </Say>
          <Say x={LEFT} y={under + 172} at={stayAt + 8} out={reportOut} style={{ ...body(50), color: INK }}>
            stayed
          </Say>
          <Say x={LEFT + fieldW(F0)} y={under + 188} at={cancelAt} out={reportOut} right style={line(30, CANCEL_INK)}>
            {RULE_LEAVERS} cancelled
          </Say>
        </div>
        <Say x={RIGHT_X} y={top - 62} at={phoneAt + 8} out={reportOut} style={line(34)}>
          Phoned: {CALLS}
        </Say>
        <Say x={RIGHT_X} y={under} at={savedAt} out={reportOut} style={{ ...big, color: STAYS_INK }}>
          <Mark at={sameAt + 6}>{STAY}</Mark>
        </Say>
        <Say x={RIGHT_X} y={under + 172} at={savedAt + 12} out={reportOut} style={{ ...body(50), color: INK }}>
          customers saved
        </Say>
        <Say x={RIGHT_X} y={under + 246} at={reportAt} out={reportOut} style={soft(27)}>
          The first report
        </Say>
        <Say x={LEFT} y={under + 246} at={cantAt + 4} out={reportOut} style={line(27)}>
          The same salons, not phoned: nobody gets to see this
        </Say>

        {/* The coin. */}
        {frame >= takeAt && frame < reachAt + 12 ? (
          <Svg opacity={ease(frame, coinAt - 10, 10) * (1 - ease(frame, coinEnd, 10))}>
            <g transform={`translate(960 ${y(268)})`}>
              <ellipse rx={Math.max(4, 40 * Math.abs(Math.cos(spin)))} ry={40} fill={ds("yellow", 400)} stroke={ds("yellow", 600)} strokeWidth={4} />
              <ellipse rx={Math.max(1, 25 * Math.abs(Math.cos(spin)))} ry={25} fill={Math.cos(spin) > 0 ? ds("yellow", 200) : ds("yellow", 500)} />
            </g>
          </Svg>
        ) : null}
        <Say x={960} y={deck.y + fieldH(deck, 2 * CALLS) + 18} at={takeAt + 8} out={coinAt + 40} center style={line(30)}>
          The SQL list&rsquo;s top {2 * CALLS}
        </Say>
        <Say x={LEFT} y={top - 62} at={halfAt - 6} out={halvesOut} style={line(34)}>
          Not phoned: {CALLS}
        </Say>
        <Say x={RIGHT_X} y={top - 62} at={halfAt} out={halvesOut} style={line(34)}>
          Phoned: {CALLS}
        </Say>
        <Say x={LEFT} y={under + 252} at={halfAt + 14} out={halvesOut} style={line(30)}>
          On next month&rsquo;s list too? It keeps its side
        </Say>
        <Say x={RIGHT_X} y={under} at={reachAt + 8} out={halvesOut} style={{ ...big, color: CANCEL_INK }}>
          {HALF_LEAVERS}
        </Say>
        <Say x={RIGHT_X} y={under + 172} at={reachAt + 16} out={halvesOut} style={{ ...body(50), color: INK }}>
          were about to leave
        </Say>
        <Say x={RIGHT_X} y={under + 252} at={insteadAt} out={halvesOut} style={line(30)}>
          Instead of {RULE_LEAVERS}: <Mark at={priceAt}>the price of finding out</Mark>
        </Say>

        {/* How long before the halves differ by more than chance. */}
        <Say x={S0.x} y={S0.y - 46} at={compareAt + 14} style={line(28)}>
          Not phoned
        </Say>
        <Say x={S0.x} y={S0.y + fieldH(S0, CALLS) + 10} at={compareAt + 18} style={line(28, CANCEL_INK)}>
          {pct(TOSS.p0)} cancel
        </Say>
        <Say x={S1.x} y={S1.y - 46} at={compareAt + 18} style={line(28)}>
          Phoned
        </Say>
        <Say x={S1.x} y={S1.y + fieldH(S1, CALLS) + 10} at={keepAt + 20} style={line(28, CANCEL_INK)}>
          {pct(TOSS.p1)} cancel, if a call keeps one in four
        </Say>

        <Say x={cx0} y={y(290) - 14} at={keepAt + 14} style={line(28)}>
          Chance the gap is clear of luck, by month
        </Say>
        <Svg>
          {months.map((m, i) => {
            const at = keepAt + 20 + i * 7;
            const p = ease(frame, at, 18);
            const h = tall * m.power * p;
            const x = cx0 + i * (colW + colGap);
            const pick = m.months === 3 || m.months === 4 ? ease(frame, expectAt + (m.months - 3) * 6, 12) : 0;
            return p > 0 ? (
              <g key={m.months}>
                <rect x={x} y={foot - h} width={colW} height={h} rx={5} fill={mix(ds("blue", 200), ds("blue", 500), pick)} />
                <text x={x + colW / 2} y={foot - 20} textAnchor="middle" opacity={p} style={svgText(note(28, pick > 0.5 ? PAPER : INK))}>
                  {pct(m.power)}
                </text>
                <text x={x + colW / 2} y={foot + 38} textAnchor="middle" opacity={p} style={svgText(note(26, pick > 0.5 ? INK : INK_SOFT))}>
                  {m.months}
                </text>
              </g>
            ) : null;
          })}
          <line x1={cx0} x2={cx0 + (6 * colW + 5 * colGap) * ease(frame, keepAt + 20, 20)} y1={foot} y2={foot} stroke={INK} strokeWidth={2} />
          <line x1={cx0 - 18} x2={cx0 - 18 + (6 * colW + 5 * colGap + 36) * ease(frame, clearAt - 14, 20)} y1={foot - tall * 0.8} y2={foot - tall * 0.8} stroke={INK} strokeWidth={2.5} strokeDasharray="9 8" />
        </Svg>
        <Say x={cx0} y={foot - tall * 0.8 - 44} at={clearAt - 6} style={line(26)}>
          80%, the usual bar
        </Say>
      </Drift>
    </AbsoluteFill>
  );
};
