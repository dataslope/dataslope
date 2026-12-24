import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, pop } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, INK, INK_SOFT, PAPER, label, note } from "../../editorial/style";
import { Note, Num } from "../../editorial/ui";
import { WRONG_BAND } from "../../editorial/tint";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { Band, Block, Drift, Headline, Kicker, LockGlyph, OK_INK, SERIES, tint, VRule, X0 } from "./parts";

/** One second of the server's time, in px. */
const SEC = 760;
const ONE = X0 + SEC;
/** A request: a little work, a long wait on the database, a little work. */
const WORK = 0.02;
const WAIT = 0.2;
const REQ = WORK + WAIT + WORK;
const N = 6;
/** When each request starts once they overlap, in seconds. */
const STAGGER = 0.1;
const LANE = 362;
const ROW = 50;
const BAR_H = 38;

/** The sixteen questions, as the chips that preview them. */
const DEEP = ["Concurrency", "Processes", "Races", "The GIL", "Deadlock", "Prevention", "Event loop", "Blocking", "Choosing"];
const QUICK = ["Locks", "Atomic", "Thread-safe", "Livelock", "Starvation", "Pools", "Futures"];

/** One request's bar: work, waiting, work. */
const Request: React.FC<{ w: number }> = ({ w }) => {
  const work = (WORK / REQ) * w;
  return (
    <div style={{ display: "flex", width: w, height: "100%", flexShrink: 0 }}>
      <div style={{ width: work, background: BAR }} />
      <div style={{ flex: 1, background: tint(BAR, 22) }} />
      <div style={{ width: work, background: BAR }} />
    </div>
  );
};

/** A question's chip in the plan: its number over its name, or beside it. */
const Chip: React.FC<{ at: number; x: number; y: number; w: number; h: number; n: number; name: string; big: boolean }> = ({ at, x, y, w, h, n, name, big }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, at, fps, 15);
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        display: "flex",
        flexDirection: big ? "column" : "row",
        alignItems: big ? "center" : "baseline",
        justifyContent: big ? "center" : "flex-start",
        gap: big ? 2 : "0.4em",
        fontSize: 22,
        opacity: Math.min(1, p),
        transform: `scale(${0.85 + 0.15 * Math.min(1, p)})`,
      }}
    >
      <span style={{ ...label(big ? 24 : 22, big ? INK : INK_SOFT), fontWeight: 500 }}>
        <Num>{n}</Num>
      </span>
      <span style={{ ...label(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>{name}</span>
    </div>
  );
};

/** What the requests come to share, drawn small: a counter's window, a
 *  padlock, two ends joined by a line. */
const Glyph: React.FC<{ kind: string }> = ({ kind }) =>
  kind === "lock" ? (
    <LockGlyph size={46} color={BAR} />
  ) : kind === "counter" ? (
    <span style={{ ...label(36, BLUE_INK), fontWeight: 500, lineHeight: 1.1 }}>
      <Num>5</Num>
    </span>
  ) : (
    <svg width={90} height={40} viewBox="0 0 90 40" style={{ display: "block" }}>
      <rect x={4} y={10} width={22} height={20} rx={4} fill={BAR} />
      <rect x={64} y={10} width={22} height={20} rx={4} fill="none" stroke={BAR} strokeWidth={3} />
      <line x1={26} y1={20} x2={64} y2={20} stroke={BAR} strokeWidth={3.5} />
    </svg>
  );

/**
 * The opening: a thousand requests a second, each mostly waiting. Served one
 * after another, a server's second holds only a few of them and the queue
 * grows; overlapped, they all fit. Then the three things they come to share,
 * and the round's sixteen questions.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const thousandAt = n.word("hook", "A thousand requests");
  const waitingAt = n.word("hook", "most of its time waiting");
  const dbAt = n.word("hook", "on a database");
  const serviceAt = n.word("hook", "on another service");
  const serialAt = n.word("hook", "Serve them one after another");
  const idleAt = n.word("hook", "sits idle");
  const queueAt = n.word("hook", "the queue grows");
  const onceAt = n.word("hook-share", "Serve them at once");
  const counterAt = n.word("hook-share", "a counter");
  const lockAt = n.word("hook-share", "a lock");
  const connAt = n.word("hook-share", "a connection");
  const bugsAt = n.word("hook-share", "That's where the bugs live");
  const sixteenAt = n.word("plan", "Sixteen questions");
  const nineAt = n.word("plan", "Nine get a figure each");
  const sevenAt = n.word("plan", "seven go quickly");
  const end = n.beat("plan").to;

  const w = REQ * SEC;
  const lane = y(LANE);
  const barH = h(BAR_H);
  const rowY = (i: number) => lane + i * h(ROW);
  // Served one after another, request i starts where i-1 ended; at once, a
  // tenth of a second after the one before.
  const serialX = (i: number) => X0 + i * w;
  const onceX = (i: number) => X0 + i * STAGGER * SEC;
  const barAt = (i: number) => (i === 0 ? thousandAt + 10 : serialAt + 2 + (i - 1) * 6);
  const moveAt = (i: number) => onceAt + 2 + i * 3;
  const serialEnd = serialX(N);
  const overrun = ease(frame, serialAt + 2 + (N - 2) * 6, 12) * (1 - ease(frame, onceAt, 10));
  // The queue: requests still to be served pile up while it plays out.
  const queued = Math.max(0, Math.min(9, Math.floor((frame - queueAt) / 5) + 1));
  const dimAt = sixteenAt - 4;
  const dim = 1 - ease(frame, dimAt, 14) * 0.62;
  const lineTop = y(338);
  const lineBottom = y(690);

  const shared = [
    { id: "counter", name: "A counter", at: counterAt, x: 1000 },
    { id: "lock", name: "A lock", at: lockAt, x: 1270 },
    { id: "connection", name: "A connection", at: connAt, x: 1540 },
  ];

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={thousandAt + 4} level={-36} />
      <Sfx name="el-tap" at={barAt(0)} level={-31} />
      <Sfx name="el-sprinkle" at={serialAt + 2} level={-31} />
      <Sfx name="el-whoosh" at={onceAt + 2} level={-34} />
      <Sfx name="el-chime" at={sixteenAt} level={-32} />
      <Sfx name="el-sprinkle" at={nineAt} level={-32} />
      <Sfx name="el-sprinkle" at={sevenAt} level={-33} />

      <Drift from={0} to={end + 30}>
        <Kicker at={thousandAt}>{SERIES} · Concurrency</Kicker>
        <Headline lead="A thousand requests in one second," turn="mostly waiting." at={thousandAt} turnAt={waitingAt} size={62} />

        <div style={{ position: "absolute", inset: 0, opacity: dim }}>
          <Note at={thousandAt + 6} x={X0} y={y(290)}>
            <span style={{ ...label(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>One server, one second: a bar for each request</span>
          </Note>

          {/* The second itself. */}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <line
              x1={ONE}
              x2={ONE}
              y1={lineTop}
              y2={lineTop + (lineBottom - lineTop) * ease(frame, thousandAt + 4, 18)}
              stroke={INK}
              strokeWidth={2}
              strokeDasharray="6 5"
            />
          </svg>
          <Note at={thousandAt + 10} x={ONE + 16} y={y(300)}>
            <span style={{ ...label(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>1 second</span>
          </Note>

          {/* What a request is made of, over the first bar. */}
          <Note at={waitingAt} x={X0} y={lane - h(38)}>
            <span style={{ ...label(22, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
              work, then <span style={{ fontWeight: 500, color: INK_SOFT }}>waiting</span>
              <span style={{ fontWeight: 500, color: INK_SOFT, opacity: ease(frame, dbAt, 10) }}> on a database</span>
              <span style={{ fontWeight: 500, color: INK_SOFT, opacity: ease(frame, serviceAt, 10) }}>, or another service</span>
            </span>
          </Note>

          {/* The requests: one after another, then at once. */}
          {Array.from({ length: N }, (_, i) => (
            <Block
              key={i}
              at={barAt(i)}
              grow={8}
              from={{ x: serialX(i), y: lane, w }}
              to={{ x: onceX(i), y: rowY(i), w }}
              moveAt={moveAt(i)}
              moveDur={24}
              h={barH}
              fill={PAPER}
              radius={5}
              style={{ justifyContent: "flex-start" }}
            >
              <Request w={w} />
            </Block>
          ))}
          {/* Past the second: the part of the lane that overruns it. */}
          <div
            style={{
              position: "absolute",
              left: ONE,
              top: lane - 4,
              width: serialEnd - ONE,
              height: barH + 8,
              background: WRONG_BAND,
              borderRadius: 4,
              opacity: overrun,
            }}
          />
          <Note at={serialAt + 2 + (N - 1) * 6} x={serialEnd + 18} y={lane + 2} out={onceAt}>
            <span style={{ ...label(22, ACCENT_INK), fontWeight: 500, whiteSpace: "nowrap" }}>past the second</span>
          </Note>
          <Note at={idleAt - 2} x={X0} y={y(420)} out={onceAt - 2}>
            <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
              The server sits <Band at={idleAt + 2}>idle</Band> through every wait
            </span>
          </Note>
          <Note at={queueAt - 2} x={X0} y={y(470)} out={onceAt - 2}>
            <span style={{ ...note(24, ACCENT_INK), fontWeight: 500, whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", fontSize: 24, gap: "0.5em" }}>
              <span>The queue grows</span>
              <span style={{ display: "inline-flex", gap: 8 }}>
                {Array.from({ length: queued }, (_, k) => (
                  <span key={k} style={{ width: 16, height: 16, borderRadius: 8, background: ACCENT, opacity: ease(frame, queueAt + (k - 1) * 5, 6) }} />
                ))}
              </span>
            </span>
          </Note>
          <Note at={moveAt(N - 1) + 18} x={X0} y={rowY(N) + h(10)} out={sixteenAt - 4}>
            <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>At once, <span style={{ color: OK_INK }}>all six fit</span> inside the second</span>
          </Note>

          {/* What they share. */}
          {shared.map((s) => (
            <Note key={s.id} at={s.at} x={s.x} y={y(392)} width={230} from="up" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <span style={{ height: 46, display: "flex", alignItems: "center" }}>
                <Glyph kind={s.id} />
              </span>
              <span style={{ ...label(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>{s.name}</span>
            </Note>
          ))}
          {shared.slice(1).map((s) => (
            <VRule key={s.id} x={s.x - 20} top={y(392)} height={h(86)} at={s.at} />
          ))}
          <Note at={bugsAt} x={1000} y={y(560)}>
            <span style={{ ...note(28, INK), fontWeight: 500, whiteSpace: "nowrap" }}>That’s where the bugs live.</span>
          </Note>
        </div>

        {/* The round: nine with a figure, seven quickly. */}
        <Note at={nineAt - 2} x={X0} y={y(716)}>
          <span style={{ ...label(22, INK_SOFT), fontWeight: 500, whiteSpace: "nowrap" }}>Sixteen questions: nine with a figure each</span>
        </Note>
        {DEEP.map((name, i) => (
          <React.Fragment key={name}>
            <Chip at={sixteenAt + 4 + i * 2} x={X0 + i * 180} y={y(750)} w={180} h={h(80)} n={i + 1} name={name} big />
            {i > 0 ? <VRule x={X0 + i * 180} top={y(750) + h(10)} height={h(60)} at={sixteenAt + 4 + i * 2} /> : null}
          </React.Fragment>
        ))}
        <Note at={sevenAt - 2} x={X0} y={y(852)}>
          <span style={{ ...label(22, INK_SOFT), fontWeight: 500, whiteSpace: "nowrap" }}>and seven quickly, at the end</span>
        </Note>
        {/* One line: the seven, a middle dot between each. */}
        <div style={{ position: "absolute", left: X0, top: y(884), height: h(44), display: "flex", alignItems: "center", gap: "0.7em", fontSize: 22 }}>
          {QUICK.map((name, i) => {
            const p = ease(frame, sevenAt + 2 + i * 2, 10);
            return (
              <React.Fragment key={name}>
                {i > 0 ? <span style={{ ...label(22, INK_SOFT), opacity: p }}>·</span> : null}
                <span style={{ ...label(22, INK), fontWeight: 500, whiteSpace: "nowrap", opacity: p }}>
                  <span style={{ color: INK_SOFT, fontWeight: 500 }}>
                    <Num>{10 + i}</Num>
                  </span>{" "}
                  {name}
                </span>
              </React.Fragment>
            );
          })}
        </div>
      </Drift>
    </AbsoluteFill>
  );
};
