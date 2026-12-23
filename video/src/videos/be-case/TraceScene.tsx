import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, map } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, HAIRLINE, headline, HIGHLIGHT, INK, INK_SOFT, label, note, svgText } from "../../editorial/style";
import { Ink, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { SPANS, statement, TRACE } from "./data";
import { Drift, Fixes, Headline, lerp, Line, MonoLine } from "./parts";

const X = 96;
/** The milliseconds' right edge, then the bars. */
const MS_R = 736;
const BX0 = 770;
const BX1 = 1800;
/** Queries spelled out at the top; the rest pile up under them. */
const READABLE = 5;
const ROW_H = 44;
/** How much of the request the close view holds, in ms. */
const NEAR = 62;
const FAR = 2120;

/**
 * One slow request, opened up. Its whole two seconds first; then the view
 * goes in on the start, where each step can be read: one query for the list,
 * then the same small query for one parcel, for the next, for the next. The
 * longest of all is marked, at seven milliseconds. Then the view pulls back
 * while those first rows stay put, and the rest pile up under them, 401 in
 * all, each starting where the last one ended, until they run from corner to
 * corner. The wait is the staircase, not any step of it, and the index and
 * the cache are struck from the first answer's fixes.
 */
export const TraceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("trace").from;
  const takeAt = n.word("trace", "Take one slow request");
  const openAt = n.word("trace", "open its trace");
  const everyAt = n.word("trace", "every step it went through");
  const lastedAt = n.word("trace-none", "It lasted two seconds");
  const lookAt = n.word("trace-none", "you go looking");
  const isntAt = n.word("trace-none", "There isn't one");
  const longestAt = n.word("trace-none", "The longest");
  const countAt = n.word("trace-count", "four hundred and one");
  const aboutAt = n.word("trace-count", "about five milliseconds each");
  const waitAt = n.word("trace-count", "every one waiting");
  const indexAt = n.word("trace-rule", "An index won't help");
  const cacheAt = n.word("trace-rule", "a cache only saves");
  const end = n.beat("trace-rule").to;

  const top = y(262);
  const base = y(872);
  const rowY = (i: number) => (i < READABLE ? top + 56 + i * ROW_H : tailTop + ((i - READABLE) / (SPANS.length - READABLE)) * (base - tailTop));
  const tailTop = top + 56 + READABLE * ROW_H;

  // In on the start, then back out while the count climbs.
  const near = ease(frame, everyAt - 6, 34);
  const far = map(frame, [countAt - 12, countAt + 52], [0, 1]);
  const away = far * far * (3 - 2 * far);
  const span = Math.exp(lerp(Math.log(FAR), Math.log(NEAR), near * (1 - away)));
  const bx = (ms: number) => BX0 + (ms / span) * (BX1 - BX0);
  const counting = frame >= countAt - 12;
  const count = SPANS.filter((s) => s.start + s.ms <= Math.max(NEAR, span)).length;

  const rowAt = (i: number) => everyAt + 4 + i * 9;
  const wait = ease(frame, waitAt, 40);
  const closeTicks = [0, 20, 40, 60];
  const farTicks = [0, 500, 1000, 1500, 2000];
  const closeO = ease(frame, everyAt + 10, 12) * (1 - ease(frame, countAt - 6, 10));
  const farO = Math.max(1 - ease(frame, everyAt - 6, 10), ease(frame, countAt + 28, 14));
  const looking = map(frame, [lookAt, isntAt], [0, READABLE - 1]);
  const lookO = ease(frame, lookAt, 10) * (1 - ease(frame, isntAt + 4, 10));

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={takeAt + 6} level={-35} />
      <Sfx name="el-whoosh" at={everyAt - 6} level={-36} />
      <Sfx name="el-tap" at={longestAt} level={-34} />
      <Sfx name="el-sprinkle" at={countAt} level={-33} />
      <Sfx name="el-scratch" at={indexAt + 4} level={-34} />
      <Sfx name="el-scratch" at={cacheAt + 4} level={-34} />

      <Drift from={from} to={end + 30} scale={0.018}>
        <Headline lead="One slow request," turn="every step timed." at={takeAt} turnAt={everyAt} out={isntAt - 6} size={70} />
        <Headline lead="No slow query." turn="401 quick ones." at={isntAt} turnAt={countAt + 44} size={70} />

        {/* ── The request ── */}
        <Ink at={openAt - 16} dur={14} style={{ left: X, top: top + 6, whiteSpace: "nowrap" }}>
          <MonoLine size={20}>GET /parcels</MonoLine>
        </Ink>
        <Ink at={openAt - 10} dur={14} style={{ right: 1920 - MS_R, top: top + 6, whiteSpace: "nowrap" }}>
          <span
            style={{
              ...note(20, INK),
              background: HIGHLIGHT,
              backgroundSize: `${ease(frame, lastedAt, 12) * 100}% 100%`,
              backgroundRepeat: "no-repeat",
              backgroundImage: `linear-gradient(${HIGHLIGHT}, ${HIGHLIGHT})`,
              backgroundColor: "transparent",
              padding: "3px 6px",
              margin: "0 -6px",
              borderRadius: 4,
            }}
          >
            <Num>{TRACE.total.toLocaleString("en-US")}</Num> ms
          </span>
        </Ink>

        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <clipPath id="be-case-trace">
              <rect x={BX0 - 2} y={0} width={BX1 - BX0 + 4} height={1080} />
            </clipPath>
          </defs>
          {/* The time under it, in milliseconds up close and seconds far off. */}
          {[
            { list: closeTicks, o: closeO, text: (t: number) => (t === 0 ? "0" : `${t} ms`) },
            { list: farTicks, o: farO, text: (t: number) => (t === 0 ? "0" : `${t / 1000} s`) },
          ].map((set, k) =>
            set.list.map((t) => {
              const x = bx(t);
              if (x > BX1 + 2 || set.o <= 0) return null;
              return (
                <g key={`${k}-${t}`} opacity={set.o * ease(frame, takeAt + 8, 14)}>
                  <line x1={x} x2={x} y1={top} y2={base + 6} stroke={HAIRLINE} strokeWidth={1} opacity={0.35} />
                  <text x={x} y={base + 32} textAnchor="middle" style={svgText(label(20, INK_SOFT))}>
                    {set.text(t)}
                  </text>
                </g>
              );
            }),
          )}
          <g clipPath="url(#be-case-trace)">
            <rect x={BX0} y={top + 4} width={(bx(TRACE.total) - BX0) * ease(frame, takeAt + 6, 36)} height={28} fill={INK_SOFT} opacity={0.32} />
            {/* The time each one spends waiting for those before it. */}
            {wait > 0 ? (
              <polygon
                points={[
                  `${BX0},${rowY(0)}`,
                  ...SPANS.filter((_, i) => i <= wait * (SPANS.length - 1)).map((s, i) => `${bx(s.start)},${rowY(i)}`),
                  `${BX0},${rowY(Math.floor(wait * (SPANS.length - 1)))}`,
                ].join(" ")}
                fill={ACCENT}
                opacity={0.09}
              />
            ) : null}
            {SPANS.map((s, i) => {
              const shown = i < READABLE ? ease(frame, rowAt(i), 10) : counting && s.start <= span ? 1 : 0;
              if (shown <= 0) return null;
              const small = i >= READABLE;
              return (
                <rect
                  key={i}
                  x={bx(s.start)}
                  y={rowY(i) + (small ? 0 : 8)}
                  width={Math.max(small ? 4 : 5, bx(s.start + s.ms) - bx(s.start)) * shown}
                  height={small ? 4 : 28}
                  fill={BAR}
                />
              );
            })}
          </g>
        </svg>

        {/* ── The first few, spelled out ── */}
        {Array.from({ length: READABLE }, (_, i) => {
          const lit = lookO * Math.max(0, 1 - Math.abs(looking - i));
          return (
            <React.Fragment key={i}>
              <div
                style={{ position: "absolute", left: X - 10, top: rowY(i) + 3, width: MS_R - X + 20, height: ROW_H - 6, background: HIGHLIGHT, borderRadius: 4, opacity: lit }}
              />
              <Ink at={rowAt(i)} dur={12} style={{ left: X, top: rowY(i), height: ROW_H, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
                <MonoLine size={19} color={i === 0 ? INK : INK_SOFT}>
                  {statement(i)}
                </MonoLine>
              </Ink>
              <Ink at={rowAt(i) + 4} dur={12} style={{ right: 1920 - MS_R, top: rowY(i), height: ROW_H, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
                <span style={note(20, INK)}>
                  <Num>{SPANS[i].ms.toFixed(1)}</Num> ms
                </span>
              </Ink>
            </React.Fragment>
          );
        })}

        {/* ── The longest of them all, before there is a count ── */}
        <Ink at={longestAt - 2} dur={16} out={countAt - 20} style={{ right: 1920 - BX1 + 8, top: tailTop + 70, textAlign: "right", whiteSpace: "nowrap" }}>
          <div style={{ ...headline(150), lineHeight: 0.95 }}>{TRACE.longest} ms</div>
          <div style={{ ...note(30, INK), marginTop: 6 }}>The longest query of all</div>
        </Ink>

        {/* ── How many there are ── */}
        {counting ? (
          <div style={{ position: "absolute", right: 1920 - BX1 + 8, top: top + 66, textAlign: "right", opacity: ease(frame, countAt - 12, 10) }}>
            <div style={{ ...headline(150), lineHeight: 0.95 }}>
              <Num>{count}</Num>
            </div>
            <div style={{ ...note(30, INK), marginTop: 6 }}>
              queries
              <div style={{ opacity: ease(frame, aboutAt, 10) }}>about {TRACE.tripMs} ms each</div>
            </div>
          </div>
        ) : null}
        <Line x={BX0 + 40} y={base - 78} at={waitAt + 12} size={26} color={ACCENT_INK}>
          Waiting for the one before
        </Line>

        {/* ── The first answer's fixes ── */}
        <Fixes
          x={X}
          y={y(630)}
          at={from + 10}
          struck={[indexAt + 4, -20, cacheAt + 4]}
          because={["Every one of these already uses one", "The middle barely moved", "It only saves the second visit"]}
          stacked
          size={30}
          gap={20}
        />
      </Drift>
    </AbsoluteFill>
  );
};
