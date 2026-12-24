import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { arrowHead } from "../../components/arrow";
import { ease, map } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { headline, INK, INK_SOFT, note, svgText } from "../../editorial/style";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { ASOF, FAST, LEANS, OTHERS, SALON } from "./data";
import { CANCEL, CANCEL_INK, Drift, Headline, lerp, line, Mark, mix, Say, soft, STAYS_INK, Svg, X0 } from "./parts";

/** 1 May to 30 June, one step a day; a count stands on a morning, between
 *  two days: 31 is the morning of 1 June, 61 that of 1 July. */
const DAYS = SALON.logins.length;
const JUNE = 31;
const JULY = DAYS;
const LX = 118;
const RX = 1786;
const dayX = (d: number) => LX + (d / DAYS) * (RX - LX);
/** The day it phones and cancels, as an index. */
const CANCELS = JUNE + SALON.cancelDay - 1;

/** What the two columns hold if the table is counted on a given morning. */
const quietOn = (morning: number) => {
  for (let d = Math.floor(morning) - 1; d >= 0; d--) if (SALON.logins[d] === "1") return Math.floor(morning) - d;
  return DAYS;
};
const ticketsOn = (morning: number) => (morning > CANCELS ? 1 : 0);

const BIG: React.CSSProperties = { ...headline(122), fontVariantNumeric: "tabular-nums lining-nums" };

/** The morning the line stands on, as a date. */
const dateOf = (morning: number) => (morning >= JULY ? `July ${morning - JULY + 1}` : `June ${morning - JUNE + 1}`);

/** Calmer than ease(): the line has to be seen travelling. */
const glide = (frame: number, at: number, dur: number) =>
  interpolate(frame, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

/**
 * The turn of the case, in one picture. The tree leans on two columns; one
 * salon's sixty-one days show what those columns hold; and the line that says
 * when the table was counted slides from 1 July back to 1 June, taking the
 * twelve quiet days and the ticket with it. Both counters read off the line's
 * own position, so they change when it passes the day that changes them.
 */
export const LeakScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("leak").from;
  const scoreFirstAt = n.word("leak", "the ninety-nine");
  const againstAt = n.word("leak", "against that morning");
  const leansAt = n.word("leak", "The tree leans");
  const daysAt = n.word("leak", "days since the last login");
  const ticketsAt = n.word("leak", "support tickets");
  const oneAt = n.word("leak-one", "Here's one salon");
  const logsAt = n.word("leak-one", "It logs in");
  const callAt = n.word("leak-one", "the nineteenth of June");
  const phonesAt = n.word("leak-one", "phones support");
  const ticketAt = n.word("leak-one", "the ticket");
  const quietAt = n.word("leak-one", "The twelve quiet days");
  const areAt = n.word("leak-one", "are the days since");
  const countedAt = n.word("leak-why", "counted");
  const julyAt = n.word("leak-why", "the first of July");
  const alreadyAt = n.word("leak-why", "after the cancellation");
  const leakAt = n.word("leak-why", "That's leakage");
  const inDataAt = n.word("leak-why", "the answer was already");
  const againAt = n.word("asof", "So count every column");
  const slideAt = n.word("asof", "as it stood");
  const landAt = n.word("asof", "the first of June", { edge: "end" });
  const twelveAt = n.word("asof", "Twelve quiet days");
  const goneAt = n.word("asof", "The ticket is gone");
  const otherAt = n.word("asof", "This salon");
  const trainAt = n.word("asof-score", "Train on the months before");
  const testAt = n.word("asof-score", "test on June");
  const scoreAt = n.word("asof-score", "ninety-nine");
  const seventyAt = n.word("asof-score", "seventy-four");
  const worseAt = n.word("asof-score", "a worse score");
  const believeAt = n.word("asof-score", "the first one you can believe");
  const end = n.beat("use").from;

  const barsOut = oneAt - 6;

  // The importance bars, on the first beat only.
  const barX = 760;
  const barW = 900;
  const barTop = y(330);
  const barH = 84;

  // The timeline.
  const lane = y(588);
  const slid = glide(frame, slideAt, landAt - slideAt);
  const stands = lerp(JULY, JUNE, slid);
  const lineUp = ease(frame, julyAt - 4, 16);
  const past = ease(frame, countedAt, 24);
  const lx = dayX(stands);
  const top = lane - 118;
  const others = OTHERS.slice(0, 4);
  const otherY = (i: number) => lane + 72 + i * 50;
  const foot = lerp(lane + 104, otherY(3) + 34, ease(frame, otherAt - 10, 18));

  // Until the line stands there, the counters show what the assistant's table held.
  const quiet = frame < slideAt ? SALON.july.days_since_login : quietOn(Math.round(stands));
  const tickets = frame < slideAt ? SALON.july.tickets_30d : ticketsOn(stands);
  const landed = ease(frame, landAt, 10);
  const colY = y(262);

  // A column's value as the table holds it, and beside it the same column
  // counted wherever the line now stands.
  const counter = (x: number, name: string, value: number, old: number, inAt: number, markAt: number) => (
    <>
      <Say x={x} y={colY - 16} at={oneAt + 8} style={{ ...line(28, INK_SOFT), fontFamily: MONO }}>
        {name}
      </Say>
      <Say x={x} y={colY + 38} at={inAt} style={{ ...BIG, color: mix(CANCEL, ds("gray", 400), landed) }}>
        {old}
      </Say>
      <Say x={x + 4} y={colY + 170} at={julyAt} style={soft(24)}>
        July 1
      </Say>
      <Say x={x + 278} y={colY + 38} at={slideAt} style={{ ...BIG, color: mix(CANCEL, INK, landed) }}>
        <Mark at={markAt}>{value}</Mark>
      </Say>
      <Say x={x + 282} y={colY + 170} at={landAt} style={soft(24)}>
        June 1
      </Say>
      <Svg opacity={ease(frame, slideAt, 12)}>
        <line x1={x + 158} x2={x + 238} y1={colY + 108} y2={colY + 108} stroke={INK} strokeWidth={3} />
        <path d={arrowHead([[x + 158, colY + 108], [x + 240, colY + 108]], 15, 9)} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </>
  );

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={daysAt} level={-35} />
      <Sfx name="el-tap" at={ticketsAt} level={-35} />
      <Sfx name="el-sprinkle" at={logsAt} level={-36} />
      <Sfx name="el-pop" at={phonesAt} level={-32} />
      <Sfx name="el-pencil" at={julyAt - 4} level={-36} />
      <Sfx name="slide" at={slideAt} level={-32} />
      <Sfx name="el-tap" at={landAt} level={-33} />
      <Sfx name="el-scratch" at={scoreAt} level={-34} />

      <Drift from={from} to={end + 40}>
        <Headline lead="Check the score" turn="against that morning." at={from} turnAt={againstAt} size={66} top={118} out={leakAt - 8} />
        <Headline lead="Leakage:" turn="the answer was in the data." at={leakAt} turnAt={inDataAt} size={66} top={118} out={againAt - 6} />
        <Headline lead="Count every column again," turn="as of June 1." at={againAt} turnAt={landAt - 18} size={66} top={118} out={worseAt - 10} />
        <Headline lead="A worse score," turn="and one you can believe." at={worseAt} turnAt={believeAt} size={66} top={118} />

        {/* What the tree leans on. */}
        <div style={{ position: "absolute", inset: 0, opacity: 1 - ease(frame, barsOut, 10) }}>
          <Say x={X0} y={barTop - 22} at={scoreFirstAt} style={{ ...headline(118) }}>
            {FAST.auc.toFixed(2)}
          </Say>
          <Say x={X0 + 4} y={barTop + 112} at={scoreFirstAt + 6} style={soft(25)}>
            ROC-AUC
          </Say>
          <Say x={barX} y={barTop - 62} at={leansAt} style={soft(25)}>
            Shuffle one column, and the score drops by
          </Say>
          {LEANS.slice(0, 6).map(([name, drop], i) => {
            const at = i === 0 ? daysAt - 8 : i === 1 ? ticketsAt - 8 : ticketsAt + 24 + i * 3;
            const w = Math.max(4, (drop / LEANS[0][1]) * barW) * ease(frame, at, 22);
            const cy = barTop + i * barH;
            const big = i < 2;
            return (
              <React.Fragment key={name}>
                <Say x={barX - 24} y={cy + 9} at={leansAt + 6 + i * 2} right style={{ ...line(26, big ? INK : INK_SOFT), fontFamily: MONO }}>
                  {name}
                </Say>
                <Svg>
                  <rect x={barX} y={cy} width={w} height={50} rx={4} fill={big ? CANCEL : ds("gray", 300)} />
                </Svg>
                <Say x={barX + w + 16} y={cy + 8} at={at + 10} style={line(25, big ? INK : INK_SOFT)}>
                  {drop.toFixed(3)}
                </Say>
              </React.Fragment>
            );
          })}
        </div>

        {/* The two columns, for one salon. */}
        {counter(X0, "days_since_login", quiet, SALON.july.days_since_login, areAt, twelveAt)}
        {counter(X0 + 620, "tickets_30d", tickets, SALON.july.tickets_30d, ticketAt, goneAt)}

        {/* Its sixty-one days, and the line they are counted at. */}
        <Svg opacity={ease(frame, oneAt, 12)}>
          {/* What the table can see. */}
          <rect x={X0} y={top + 34} width={Math.max(0, (lx - X0) * past)} height={foot - top - 34} fill={ds("blue", 50)} />

          {/* The twelve days: from the last login to the count. */}
          {(() => {
            const last = Math.round(stands) - quietOn(Math.round(stands));
            const p = ease(frame, quietAt, 22) * (1 - ease(frame, slideAt - 4, 10));
            const a = dayX(last + 0.5);
            const b = lerp(a, dayX(JULY), p);
            return p > 0 ? (
              <g>
                <line x1={a} x2={b} y1={lane + 38} y2={lane + 38} stroke={CANCEL} strokeWidth={4} />
                <line x1={a} x2={a} y1={lane + 28} y2={lane + 48} stroke={CANCEL} strokeWidth={4} />
                <line x1={b} x2={b} y1={lane + 28} y2={lane + 48} stroke={CANCEL} strokeWidth={4} />
              </g>
            ) : null;
          })()}

          {[...SALON.logins].map((c, d) => {
            const p = ease(frame, d < CANCELS ? logsAt + d * 0.9 : d === CANCELS ? callAt : quietAt + (d - CANCELS) * 1.4, 8);
            const hidden = map(frame, [slideAt, slideAt + 1], [0, 1]) * (d + 0.5 > stands ? 1 : 0);
            const x = dayX(d + 0.5);
            if (d === CANCELS) {
              return (
                <g key={d}>
                  <circle cx={x} cy={lane} r={11 * p} fill={mix(ds("blue", 500), ds("gray", 300), hidden)} />
                </g>
              );
            }
            return c === "1" ? (
              <circle key={d} cx={x} cy={lane} r={11 * p} fill={mix(ds("blue", 500), ds("gray", 300), hidden)} />
            ) : (
              <circle key={d} cx={x} cy={lane} r={4 * p} fill={ds("gray", 300)} />
            );
          })}

          {/* The call. */}
          {(() => {
            const p = ease(frame, phonesAt, 14);
            const hidden = CANCELS + 0.5 > stands ? 1 : 0;
            const x = dayX(CANCELS + 0.5);
            const swell = 1 + 0.35 * Math.sin(Math.PI * map(frame, [alreadyAt, alreadyAt + 26], [0, 1]));
            return p > 0 ? (
              <circle cx={x} cy={lane} r={19 * p * swell} fill="none" stroke={hidden ? ds("gray", 300) : CANCEL} strokeWidth={5} />
            ) : null;
          })()}

          {/* Months, along the top of the lane. */}
          {[
            { d: 0, t: "May" },
            { d: JUNE, t: "June" },
          ].map((m) => (
            <text key={m.t} x={dayX(m.d) + (m.d ? 14 : 0)} y={lane - 46} opacity={ease(frame, logsAt, 12)} style={svgText(note(23, INK_SOFT))}>
              {m.t}
            </text>
          ))}

          {/* When the table was counted. */}
          <line x1={lx} x2={lx} y1={top + 34} y2={top + 34 + (foot - top - 34) * lineUp} stroke={INK} strokeWidth={5} />
        </Svg>
        <Say x={X0} y={top - 8} at={oneAt} style={line(28)}>
          Salon {SALON.id}
        </Say>
        <Say x={dayX(CANCELS + 0.5)} y={lane - 72} at={phonesAt} center style={line(25, stands < CANCELS + 0.5 ? ds("gray", 400) : CANCEL_INK)}>
          June {SALON.cancelDay}: phones support and cancels
        </Say>
        <Say x={(dayX(CANCELS + 0.5) + dayX(JULY)) / 2} y={lane + 52} at={quietAt + 10} out={slideAt - 6} center style={line(25, CANCEL_INK)}>
          {SALON.july.days_since_login} days
        </Say>
        <Say x={lx} y={top - 8} at={julyAt} style={{ ...line(28), transform: `translateX(${lerp(-100, -50, slid)}%)` }}>
          Counted on {dateOf(Math.round(stands))}
        </Say>

        {/* The others, on the same morning. */}
        <Svg>
          {others.map((o, i) =>
            [...o.logins].map((c, d) => {
              const p = ease(frame, otherAt + i * 5 + d * 0.35, 8);
              return <circle key={`${o.id}-${d}`} cx={dayX(d + 0.5)} cy={otherY(i)} r={(c === "1" ? 11 : 4) * p} fill={c === "1" ? ds("blue", 300) : ds("gray", 300)} />;
            }),
          )}
        </Svg>
        <Say x={dayX(JUNE) + 26} y={otherY(0) - 16} at={otherAt + 10} out={trainAt - 6} style={line(27)}>
          Four other salons that morning
        </Say>

        {/* Train before the line, test after it. */}
        <Say x={dayX(JUNE) - 26} y={otherY(3) + 48} at={trainAt} right style={line(28, STAYS_INK)}>
          Train on the months before
        </Say>
        <Say x={dayX(JUNE) + 26} y={otherY(3) + 48} at={testAt} style={line(28)}>
          Test on June
        </Say>
        <Svg>
          <rect x={dayX(JUNE) + 3} y={otherY(0) - 30} width={(dayX(JULY) - dayX(JUNE)) * ease(frame, testAt, 18)} height={otherY(3) - otherY(0) + 64} fill={ds("yellow", 100)} />
        </Svg>
        <Say x={dayX(JUNE) + 46} y={otherY(0) - 2} at={scoreAt - 4} style={{ ...headline(118), color: mix(INK, ds("gray", 400), ease(frame, seventyAt - 6, 10)), fontVariantNumeric: "tabular-nums lining-nums" }}>
          {FAST.auc.toFixed(2)}
        </Say>
        <Svg>
          <line x1={dayX(JUNE) + 40} x2={dayX(JUNE) + 40 + 222 * ease(frame, seventyAt - 8, 12)} y1={otherY(0) + 72} y2={otherY(0) + 62} stroke={CANCEL} strokeWidth={6} strokeLinecap="round" opacity={ease(frame, seventyAt - 8, 2)} />
        </Svg>
        <Say x={dayX(JUNE) + 360} y={otherY(0) - 2} at={seventyAt - 2} style={{ ...headline(118), fontVariantNumeric: "tabular-nums lining-nums" }}>
          {ASOF.auc.toFixed(2)}
        </Say>
        <Say x={dayX(JUNE) + 370} y={otherY(0) + 128} at={seventyAt + 10} style={soft(24)}>
          ROC-AUC, as of June 1
        </Say>
      </Drift>
    </AbsoluteFill>
  );
};
