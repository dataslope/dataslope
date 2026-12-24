import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { arrowHead, lineLength, roundedPolyline } from "../../components/arrow";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { body, headline, INK, INK_SOFT, note } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { CALLS, HALF_LEAVERS, TABLE, TOSS } from "./data";
import { CANCEL, cell, Drift, type Grid, Headline, line, madeUp, Mark, mix, RIGHT, Say, Salons, soft, Spot, STAYS, Strike, Svg, X0 } from "./parts";

const STILL = Math.round(HALF_LEAVERS * (TOSS.p1 / TOSS.p0));

/** Tickets a salon might send, one of them on its way out. */
const TICKETS = [
  "My reminder texts went out twice.",
  "Can two stylists share one login?",
  "How do I export all my bookings?",
  "The card reader won\u2019t pair with my tablet.",
];
const LEAVING = 2;

/** One branch of the plan: a line that draws itself and ends in a head. */
const Branch: React.FC<{ points: [number, number][]; at: number }> = ({ points, at }) => {
  const frame = useCurrentFrame();
  const { d, samples } = roundedPolyline(points, 26);
  const p = ease(frame, at, 20);
  if (p <= 0) return null;
  const len = lineLength(samples);
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={3} strokeDasharray={`${len * p} ${len}`} />
      <path d={arrowHead(samples, 16, 9)} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={ease(frame, at + 14, 6)} />
    </g>
  );
};

/** The two halves' leavers as a pair of bars: the finding a branch waits on. */
const Pair: React.FC<{ x: number; y: number; at: number; phoned: number }> = ({ x, y, at, phoned }) => {
  const frame = useCurrentFrame();
  const scale = 7.4;
  return (
    <>
      <Svg>
        <rect x={x + 154} y={y} width={HALF_LEAVERS * scale * ease(frame, at, 18)} height={26} rx={4} fill={CANCEL} />
        <rect x={x + 154} y={y + 40} width={phoned * scale * ease(frame, at + 6, 18)} height={26} rx={4} fill={CANCEL} />
      </Svg>
      <Say x={x} y={y - 3} at={at} style={soft(24)}>
        Not phoned
      </Say>
      <Say x={x} y={y + 37} at={at + 6} style={soft(24)}>
        Phoned
      </Say>
    </>
  );
};

/**
 * What to say in the room: start with the SQL list and a coin, and let the
 * halves decide what gets built. Then where an LLM earns its place, reading
 * the tickets, and the line the case ends on.
 */
export const SayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("say").from;
  const startAt = n.word("say", "Start this month");
  const listAt = n.word("say", "the SQL list");
  const coinAt = n.word("say", "a coin");
  const lessAt = n.word("say", "If the phoned half");
  const workAt = n.word("say", "the calls work");
  const worthAt = n.word("say", "the model worth building");
  const notWhoAt = n.word("say", "not who's likeliest");
  const alikeAt = n.word("say-stop", "If both halves");
  const stopAt = n.word("say-stop", "stop phoning");
  const sharperAt = n.word("say-stop", "Finding more people");
  const llmAt = n.word("say-llm", "Would an LLM");
  const notAt = n.word("say-llm", "Probably not");
  const readAt = n.word("say-llm", "Let it read");
  const flagAt = n.word("say-llm", "flag the salon");
  const exportAt = n.word("say-llm", "export its bookings");
  const modelAt = n.word("close", "A model can tell you");
  const onlyAt = n.word("close", "Only the people");
  const canAt = n.word("close", "can tell you whether");
  const mindAt = n.word("close", "anyone's mind");
  const end = n.durationInFrames;

  const outPlan = llmAt - 8;
  const outLlm = modelAt - 10;
  const mid = y(560);
  const up = y(394);
  const down = y(726);
  const bx = 736;

  const rowY = (i: number) => y(384) + i * 108;
  const at = (i: number) => readAt + i * 9;

  const field: Grid = { x: X0, y: y(742), pitch: 26, cols: 50 };

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={listAt} level={-33} />
      <Sfx name="el-pencil" at={lessAt} level={-36} />
      <Sfx name="el-pencil" at={alikeAt} level={-36} />
      <Sfx name="el-scratch" at={notAt + 12} level={-35} />
      <Sfx name="el-tap" at={readAt} level={-35} />
      <Sfx name="el-pop" at={exportAt} level={-33} />
      <Sfx name="el-chime" at={mindAt + 18} level={-34} />

      <Drift from={from} to={end + 40}>
        {/* The plan, with both of its ends. */}
        <Headline lead="Start this month," turn="and let the halves decide." at={startAt - 4} turnAt={coinAt + 6} size={68} top={118} out={outPlan} />
        <div style={{ position: "absolute", inset: 0, opacity: 1 - ease(frame, outPlan, 10) }}>
          <Say x={X0} y={mid - 68} at={startAt} style={soft(29)}>
            This month
          </Say>
          <Say x={X0} y={mid - 26} at={listAt} style={line(42)}>
            The SQL list and a coin
          </Say>
          <Svg>
            <Branch points={[[X0 + 492, mid + 2], [bx - 78, mid + 2], [bx - 78, up + 40], [bx - 20, up + 40]]} at={lessAt - 6} />
            <Branch points={[[X0 + 492, mid + 2], [bx - 78, mid + 2], [bx - 78, down + 40], [bx - 20, down + 40]]} at={alikeAt - 6} />
          </Svg>

          <Pair x={bx} y={up + 8} at={lessAt + 4} phoned={STILL} />
          <Say x={bx + 572} y={up - 12} at={workAt} style={line(42)}>
            The calls work
          </Say>
          <Say x={bx + 572} y={up + 46} at={worthAt} style={soft(29)}>
            Next, model who a call can keep,
            <br />
            <span style={{ opacity: ease(frame, notWhoAt, 10) }}>not who&rsquo;s likeliest to leave</span>
          </Say>

          <Pair x={bx} y={down + 8} at={alikeAt + 4} phoned={HALF_LEAVERS} />
          <Say x={bx + 572} y={down - 12} at={stopAt} style={line(42)}>
            Stop phoning
          </Say>
          <Say x={bx + 572} y={down + 46} at={sharperAt} style={soft(29)}>
            Finding more people who&rsquo;ll leave
            <br />
            is no use until something keeps them
          </Say>
        </div>

        {/* An LLM: reading, not ranking. */}
        <Headline lead="An LLM?" turn="Let it read the tickets." at={llmAt} turnAt={readAt} size={68} top={118} out={outLlm} />
        <Say x={X0} y={y(262)} at={llmAt + 8} out={readAt - 4} style={line(34)}>
          <Strike at={notAt + 6}>Rank rows of counts</Strike>
        </Say>
        {TABLE.slice(0, 4).map((r, i) => (
          <Say key={r.id} x={X0} y={rowY(i)} at={llmAt + 8 + i * 4} out={readAt - 4 + i * 2} style={{ ...note(46, mix(INK, ds("gray", 400), ease(frame, notAt + 6, 14))), fontFamily: MONO, whiteSpace: "pre" }}>
            {[r.id, r.tenure_days, r.logins_30d, r.days_since_login, r.tickets_30d].map((v, k) => String(v).padStart(k ? 7 : 5)).join("")}
          </Say>
        ))}
        <Say x={X0} y={y(262)} at={readAt + 2} out={outLlm} style={line(34)}>
          Support tickets
        </Say>
        <Say x={RIGHT} y={y(262) + 8} at={readAt + 10} out={outLlm} right style={madeUp(22)}>
          Simulated data
        </Say>
        {TICKETS.map((t, i) => (
          <React.Fragment key={t}>
            <Say x={X0} y={rowY(i)} at={at(i)} out={outLlm} style={{ ...note(52, i === LEAVING ? INK : `color-mix(in srgb, ${INK} ${100 - 45 * ease(frame, flagAt, 12)}%, transparent)`) }}>
              {i === LEAVING ? <Mark at={flagAt + 4}>{t}</Mark> : t}
            </Say>
          </React.Fragment>
        ))}
        <Say x={X0 + 900} y={rowY(LEAVING) + 11} at={exportAt} out={outLlm} style={line(38)}>
          Phone this one
        </Say>

        {/* The line it ends on. */}
        <Ink at={modelAt} dur={24} style={{ left: X0, top: y(196), ...body(46), color: INK_SOFT, whiteSpace: "nowrap" }}>
          A model can tell you who&rsquo;s about to leave.
        </Ink>
        <Ink at={onlyAt} dur={26} style={{ left: 92, top: y(282), ...headline(92), whiteSpace: "nowrap" }}>
          Only the people you never phoned
        </Ink>
        <Ink at={canAt} dur={26} style={{ left: 92, top: y(282) + 102, ...headline(92), whiteSpace: "nowrap" }}>
          can tell you whether
          <br />
          you changed anyone&rsquo;s mind.
        </Ink>
        <Salons
          dots={Array.from({ length: CALLS }, (_, i) => {
            const p = ease(frame, onlyAt + (i % 50) * 0.7, 10);
            const [x, cy] = cell(field, i);
            return p > 0 ? { x, y: cy, r: 9.2 * p, fill: (i % 50) * 4 + Math.floor(i / 50) < HALF_LEAVERS ? CANCEL : STAYS } : null;
          })}
        />
        <Say x={X0} y={field.y - 44} at={onlyAt + 20} style={line(27)}>
          Not phoned
        </Say>
        <Spot id="ds-case-lion" at={modelAt} left={1452} top={y(420)} width={376} height={510} />
      </Drift>
    </AbsoluteFill>
  );
};
