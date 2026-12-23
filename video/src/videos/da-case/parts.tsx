import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Illustration } from "../../components/Illustration";
import { bob, ease, pop } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, HAIRLINE, INK, INK_SOFT, label, note, PAPER, TABULAR } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { ds } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { Code, Drift as SeriesDrift, lerp, listingHeight, LISTING_PAPER, MARK, MARK_BAD, MARK_OK, OK, OK_INK, pulse, tableGeometry, X0 } from "../da-sql/parts";
import { type Comparison, FINISHED, GAPS, HONEST, ILLUSTRATIONS, MONTH_DAYS, MONTHS, NEEDED, OFFERED, signed, VIDEO, WHERE_LINE } from "./data";

/**
 * Pieces of the onboarding case beyond the shared editorial kit. The table,
 * the listing's paper and the page furniture are Part 1's (da-sql/parts.tsx),
 * so the case stays in the track's family. What is local:
 *
 *   - `GapScale`, the spine: one scale of points that never moves, on which
 *     each answer lands as it is worked out;
 *   - `Query`, one listing that turns from the first query into the second
 *     (a word) and the third (a line), always in the same place;
 *   - `Answer`, that query's two rows, and the same two as bars;
 *   - `Columns`, the share that renewed by month of signup, on a real
 *     calendar axis with room for July;
 *   - the zoomed axis the reruns and the trial's result are drawn on.
 */
export { Headline, Kicker, lerp, Mark, MARK, MARK_BAD, MARK_OK, OK, OK_INK, pulse, Svg, X0 } from "../da-sql/parts";

/** The series' slow push, held at the left margin, so a figure keeps the edge
 *  it shares with the scale, which doesn't move. */
export const Drift: React.FC<React.ComponentProps<typeof SeriesDrift>> = (props) => <SeriesDrift origin={`${X0}px 40%`} {...props} />;

// ── The scale ────────────────────────────────────────────────────────────────

const LO = -20;
const HI = 45;
const SCALE_X1 = 1800;
/** A gap's place on the scale, in page pixels. */
export const gapX = (v: number) => X0 + ((v - LO) / (HI - LO)) * (SCALE_X1 - X0);
/** The axis line, in the layout's coordinates. */
const AXIS_Y = 838;
export const useAxisY = () => useLayout().y(AXIS_Y);
const TICKS = [-20, -10, 0, 10, 20, 30, 40];

export type ScaleCues = {
  /** The axis draws on; then the three answers, as they are found. */
  axisAt: number;
  fastAt: number;
  neededAt: number;
  flipAt: number;
  /** "Don't send that one either": the second answer, pointed at. */
  thatAt: number;
  honestAt: number;
  /** Chance's two points either way, around the third. */
  whiskerAt: number;
  /** The close: each answer named again, then the first two set back. */
  again: readonly [number, number, number];
  onlyAt: number;
};

/**
 * The gap, in points, on one scale that keeps its place, size and labels from
 * the first answer to the last word. The current answer is solid; an answer
 * that has been replaced stays where it landed, grey.
 */
export const GapScale: React.FC<ScaleCues> = ({ axisAt, fastAt, neededAt, flipAt, thatAt, honestAt, whiskerAt, again, onlyAt }) => {
  const frame = useCurrentFrame();
  const y0 = useAxisY();
  const p = ease(frame, axisAt, 22);
  if (p <= 0) return null;
  const right = lerp(X0, SCALE_X1, p);
  const need = ease(frame, neededAt, 16);
  const slide = (from: number, to: number, at: number) => lerp(from, to, ease(frame, at, 26));
  const only = ease(frame, onlyAt, 14);

  const marks = [
    { v: GAPS.fast, at: fastAt, from: 0, name: "finished", oldAt: flipAt, again: again[0], ink: BLUE_INK, fill: BAR, align: "center" as const },
    { v: GAPS.flip, at: flipAt, from: GAPS.fast, name: "offered", oldAt: honestAt, again: again[1], ink: ACCENT_INK, fill: ACCENT, align: "center" as const },
    { v: Math.round(GAPS.honest), at: honestAt, from: GAPS.flip, name: "offered, June left out", oldAt: undefined, again: again[2], ink: BLUE_INK, fill: BAR, align: "right" as const },
  ];
  const w = ease(frame, whiskerAt, 20);
  const x3 = gapX(GAPS.honest);
  const [wLo, wHi] = [lerp(x3, gapX(GAPS.honest - GAPS.margin), w), lerp(x3, gapX(GAPS.honest + GAPS.margin), w)];

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <line x1={X0} x2={right} y1={y0} y2={y0} stroke={INK} strokeWidth={2} />
        {TICKS.map((t) => (
          <line key={t} x1={gapX(t)} x2={gapX(t)} y1={y0 - (t === 0 ? 14 : 0)} y2={y0 + (t === 0 ? 14 : 8)} stroke={INK} strokeWidth={t === 0 ? 2.5 : 1.5} opacity={gapX(t) <= right ? 1 : 0} />
        ))}
        {need > 0 ? (
          <line x1={gapX(NEEDED)} x2={gapX(NEEDED)} y1={y0 + 40} y2={y0 + 40 - 96 * need} stroke={OK} strokeWidth={3} strokeDasharray="7 5" />
        ) : null}
        {w > 0 ? (
          <g stroke={BAR} strokeWidth={5} strokeLinecap="round">
            <line x1={wLo} x2={wHi} y1={y0} y2={y0} />
            <line x1={wLo} x2={wLo} y1={y0 - 11 * w} y2={y0 + 11 * w} />
            <line x1={wHi} x2={wHi} y1={y0 - 11 * w} y2={y0 + 11 * w} />
          </g>
        ) : null}
        {marks.map((m) => {
          if (frame < m.at) return null;
          const old = m.oldAt === undefined ? 0 : ease(frame, m.oldAt, 14);
          const back = ease(frame, m.again - 2, 10);
          const grey = old * (1 - back);
          const faded = m.oldAt === undefined ? 0 : only * 0.55;
          const x = slide(gapX(m.from), gapX(m.v), m.at);
          return (
            <circle
              key={m.name}
              cx={x}
              cy={y0}
              r={12 + 7 * pulse(frame, m.again, 24) + (m.at === flipAt ? 7 * pulse(frame, thatAt, 24) : 0) + (m.oldAt === undefined ? 5 * pulse(frame, onlyAt, 26) : 0)}
              fill={`color-mix(in srgb, ${m.fill} ${Math.round((1 - grey) * 100)}%, ${ds("gray", 300)})`}
              opacity={ease(frame, m.at, 5) * (1 - faded)}
            />
          );
        })}
      </svg>
      {TICKS.map((t) => (
        <div
          key={t}
          style={{
            position: "absolute",
            left: gapX(t) - 40,
            width: 80,
            top: y0 + 16,
            textAlign: "center",
            ...label(22, t === 0 ? INK : INK_SOFT),
            opacity: ease(frame, axisAt + ((gapX(t) - X0) / (SCALE_X1 - X0)) * 16, 8),
          }}
        >
          {t === 0 ? 0 : signed(t)}
        </div>
      ))}
      <Ink at={axisAt + 4} dur={16} style={{ left: X0, top: y0 + 48, whiteSpace: "nowrap" }}>
        <span style={label(22, INK_SOFT)}>The gap in renewals, in points</span>
      </Ink>
      {need > 0 ? (
        <div style={{ position: "absolute", left: gapX(NEEDED) - 200, width: 400, top: y0 + 48, textAlign: "center", ...label(22, OK_INK), whiteSpace: "nowrap", opacity: need }}>
          At {signed(NEEDED)}, the calls pay for themselves
        </div>
      ) : null}
      {marks.map((m) => {
        const q = ease(frame, m.at + 12, 12);
        if (q <= 0) return null;
        const old = m.oldAt === undefined ? 0 : ease(frame, m.oldAt, 14);
        const back = ease(frame, m.again - 2, 10);
        const grey = old * (1 - back);
        const faded = m.oldAt === undefined ? 0 : only * 0.55;
        const x = gapX(m.v);
        const ink = `color-mix(in srgb, ${m.ink} ${Math.round((1 - grey) * 100)}%, ${ds("gray", 500)})`;
        return (
          <div
            key={m.name}
            style={{
              position: "absolute",
              top: y0 - 88,
              left: m.align === "center" ? x - 200 : x - 378,
              width: 400,
              textAlign: m.align,
              opacity: q * (1 - faded),
              transform: `translateY(${(1 - q) * 8}px)`,
              whiteSpace: "nowrap",
            }}
          >
            <div style={{ ...label(22, ink), lineHeight: "27px" }}>{m.name}</div>
            <div style={{ ...note(34, ink), lineHeight: "38px", ...TABULAR }}>{signed(m.v)}</div>
          </div>
        );
      })}
    </div>
  );
};

// ── The query ────────────────────────────────────────────────────────────────

const Q_TOP = 286;
const Q_SIZE = 24;
const Q_WIDTH = 920;
const lineH = Math.round(Q_SIZE * 1.8);
const padY = Math.round(Q_SIZE * 0.66);
const padX = Math.round(Q_SIZE * 0.8);

/** The word that changes, wherever the query says it. */
const WORDS = { from: "finished", to: "offered" };

const SwapWord: React.FC<{ swapAt?: number; strikeAt?: number; againAt?: number }> = ({ swapAt, strikeAt, againAt }) => {
  const frame = useCurrentFrame();
  const swapped = swapAt !== undefined && frame >= swapAt;
  const strike = strikeAt === undefined ? 0 : ease(frame, strikeAt, 10);
  const inP = swapAt === undefined ? 0 : ease(frame, swapAt, 14);
  // Named again once it has changed, the highlight sweeps a second time.
  const again = againAt !== undefined && frame >= againAt;
  const markP = again ? ease(frame, againAt, 18) : swapped ? inP : strike;
  return (
    <span style={{ position: "relative", display: "inline-block", fontFamily: MONO, fontVariantLigatures: "none", color: INK }}>
      {markP > 0 ? (
        <span
          style={{ position: "absolute", inset: "-0.1em -0.12em", background: swapped ? MARK : MARK_BAD, clipPath: `inset(0 ${(1 - markP) * 100}% 0 0)` }}
        />
      ) : null}
      <span style={{ position: "relative", opacity: swapped ? inP : 1 }}>{swapped ? WORDS.to : WORDS.from}</span>
      {!swapped && strike > 0 ? (
        <span style={{ position: "absolute", left: "-0.1em", top: "0.62em", height: 3, width: `calc((100% + 0.2em) * ${strike})`, background: ACCENT }} />
      ) : null}
    </span>
  );
};

/**
 * The case's one listing, in the one place it is ever shown. It opens as the
 * first query (`stage` "finished") or the second ("offered"); from `swapAt`
 * the word changes, and from `whereAt` the third query's line opens inside
 * it, pushing the rest down.
 */
export const Query: React.FC<{
  at: number;
  lineAt?: readonly number[];
  stage?: "finished" | "offered";
  strikeAt?: number;
  swapAt?: number;
  againAt?: number;
  whereAt?: number;
  out?: number;
}> = ({ at, lineAt, stage = "finished", strikeAt, swapAt, againAt, whereAt, out }) => {
  const frame = useCurrentFrame();
  const { y } = useLayout();
  const p = ease(frame, at, 16);
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (p <= 0 || o >= 1) return null;
  const open = whereAt === undefined ? 0 : ease(frame, whereAt, 14);
  const height = listingHeight(OFFERED.lines.length, Q_SIZE) + open * lineH;
  let row = 0;
  return (
    <div style={{ position: "absolute", left: X0, top: y(Q_TOP), width: Q_WIDTH, height, opacity: 1 - o }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: LISTING_PAPER,
          clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
          borderTop: `2px solid ${INK}`,
          borderBottom: `1px solid ${HAIRLINE}`,
        }}
      />
      {HONEST.lines.map((line, i) => {
        const isWhere = i === WHERE_LINE;
        if (isWhere && open <= 0) return null;
        const top = padY + row * lineH;
        const k = isWhere ? 0 : i > WHERE_LINE ? i - 1 : i;
        row += isWhere ? open : 1;
        const [before, after] = line.includes(WORDS.to) ? line.split(WORDS.to) : [line, undefined];
        const typed = isWhere ? whereAt! + 6 : (lineAt?.[k] ?? at + 4 + k * 3);
        const band = isWhere ? ease(frame, typed + 10, 16) : 0;
        return (
          <Ink key={i} at={typed} dur={14} style={{ left: padX, top, height: lineH, display: "flex", alignItems: "center", fontSize: Q_SIZE }}>
            {isWhere ? (
              <span style={{ position: "relative" }}>
                <span style={{ position: "absolute", inset: "-0.1em -0.24em", background: MARK_OK, clipPath: `inset(0 ${(1 - band) * 100}% 0 0)` }} />
                <span style={{ position: "relative" }}>
                  <Code line={line} size={Q_SIZE} marked={band} />
                </span>
              </span>
            ) : (
              <>
                <Code line={before} size={Q_SIZE} />
                {after === undefined ? null : (
                  <>
                    {stage === "offered" ? <span style={{ fontFamily: MONO, fontVariantLigatures: "none", color: INK }}>{WORDS.to}</span> : <SwapWord strikeAt={strikeAt} swapAt={swapAt} againAt={againAt} />}
                    <Code line={after} size={Q_SIZE} />
                  </>
                )}
              </>
            )}
          </Ink>
        );
      })}
    </div>
  );
};

// ── The query's answer ───────────────────────────────────────────────────────

const A_X = 1100;
const BAR_PX = 5.2;
const ANSWERS = { finished: FINISHED, offered: OFFERED, honest: HONEST } as const;
export type Stage = keyof typeof ANSWERS;
const SIDES: Record<Stage, readonly [string, string]> = {
  finished: ["Finished all four calls", "Everyone else"],
  offered: ["Offered the calls", "Not offered"],
  honest: ["Offered the calls", "Not offered"],
};

/** One printed result at the answer's place. */
const ResultTable: React.FC<{ r: Comparison; at: number; rowAt: readonly [number, number]; out?: number }> = ({ r, at, rowAt, out }) => {
  const frame = useCurrentFrame();
  const { y } = useLayout();
  const g = tableGeometry({ x: A_X, top: y(Q_TOP), cols: r.cols.map((name) => ({ name })), rows: r.rows, headH: 50, rowH: 54, headSize: 22, bodySize: 26, pad: 18 });
  const p = ease(frame, at, 14);
  const o = out === undefined ? 0 : ease(frame, out, 8);
  if (p <= 0 || o >= 1) return null;
  const cell = (j: number): React.CSSProperties => ({
    position: "absolute",
    left: g.xs[j],
    width: g.widths[j],
    padding: "0 18px",
    boxSizing: "border-box",
    textAlign: j === 0 ? "left" : "right",
    fontFamily: MONO,
    fontVariantLigatures: "none",
    whiteSpace: "pre",
  });
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - o }}>
      <div style={{ position: "absolute", left: g.x, top: g.top, width: g.width * p, height: 2, background: INK }} />
      <div style={{ position: "absolute", left: g.x, top: g.top + g.headH, width: g.width * p, height: 1, background: HAIRLINE }} />
      <div style={{ position: "absolute", left: g.x, top: g.rowTop(2), width: g.width * p, height: 1.5, background: INK }} />
      {r.cols.map((c, j) => (
        <div key={c} style={{ ...cell(j), top: g.top, lineHeight: `${g.headH}px`, fontSize: g.headSize, fontWeight: 500, color: INK_SOFT, opacity: p }}>
          {c}
        </div>
      ))}
      {r.rows.map((cells, i) => {
        const q = ease(frame, rowAt[i], 12);
        return cells.map((v, j) => (
          <div key={`${i}.${j}`} style={{ ...cell(j), top: g.rowTop(i), lineHeight: `${g.rowH}px`, fontSize: g.bodySize, color: INK, opacity: q }}>
            {j === cells.length - 1 && q > 0 ? (
              <span style={{ position: "relative", display: "inline-block", lineHeight: 1.3 }}>
                <span style={{ position: "absolute", inset: "0 -0.3em", background: MARK, clipPath: `inset(0 ${(1 - ease(frame, rowAt[i] + 4, 12)) * 100}% 0 0)` }} />
                <span style={{ position: "relative" }}>{v}</span>
              </span>
            ) : (
              v
            )}
          </div>
        ));
      })}
    </div>
  );
};

/**
 * What the query returned: its two rows as a client prints them, and the two
 * shares as bars under them. Each state after the first is reached on its own
 * cues: the table is replaced, and the bars run to their new lengths, or, when
 * the two sides are new ones, empty with their old names and grow again under
 * the new.
 */
export const Answer: React.FC<{
  states: readonly { stage: Stage; at: number; rowAt: readonly [number, number] }[];
  out?: number;
}> = ({ states, out }) => {
  const frame = useCurrentFrame();
  const { y } = useLayout();
  const o = out === undefined ? 0 : ease(frame, out, 10);
  if (frame < states[0].at || o >= 1) return null;
  const barsTop = y(Q_TOP) + 50 + 2 * 54 + 50;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - o }}>
      {states.map((s, k) => (
        <ResultTable key={s.stage} r={ANSWERS[s.stage]} at={s.at} rowAt={s.rowAt} out={states[k + 1]?.at === undefined ? undefined : states[k + 1].at - 8} />
      ))}
      {([0, 1] as const).map((side) => {
        // The bar's length, run from state to state.
        let v = 0;
        states.forEach((s, k) => {
          const renamed = k > 0 && SIDES[states[k - 1].stage][side] !== SIDES[s.stage][side];
          if (renamed) v = lerp(v, 0, ease(frame, s.at - 12, 12));
          v = lerp(v, ANSWERS[s.stage].pct[side], ease(frame, s.rowAt[side], 22));
        });
        const top = barsTop + side * 96;
        return (
          <React.Fragment key={side}>
            {states.map((s, k) => {
              const next = states[k + 1];
              const same = next !== undefined && SIDES[next.stage][side] === SIDES[s.stage][side];
              const prevSame = k > 0 && SIDES[states[k - 1].stage][side] === SIDES[s.stage][side];
              if (prevSame) return null;
              const q = ease(frame, k === 0 ? s.rowAt[side] - 4 : s.at, 12) * (next && !same ? 1 - ease(frame, next.at - 8, 8) : 1);
              return q > 0 ? (
                <div key={s.stage} style={{ position: "absolute", left: A_X, top, ...label(22, INK), whiteSpace: "nowrap", opacity: q }}>
                  {SIDES[s.stage][side]}
                </div>
              ) : null;
            })}
            {v > 0.4 ? (
              <>
                <div style={{ position: "absolute", left: A_X, top: top + 34, width: v * BAR_PX, height: 34, background: side === 0 ? BAR : ds("gray", 300) }} />
                <div style={{ position: "absolute", left: A_X + v * BAR_PX + 14, top: top + 34, ...note(28, INK), lineHeight: "34px", ...TABULAR }}>{Math.round(v)}%</div>
              </>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ── Renewals by month of signup, on a calendar ───────────────────────────────

const CAL_X = 200;
const DAY = 7.25;
/** A day of the year (January 1 is 0) on the calendar axis. */
export const calX = (day: number) => CAL_X + day * DAY;
export const TODAY_X = calX(MONTH_DAYS.reduce((a, b) => a + b, 0));
const PT = 6.3;
const COL_GAP = 16;
/** The shares stand in one row at the columns' feet, June's among them, so
 *  a line drawn across the tops crosses no figure. */
export const FOOT = 72;
export const monthStart = (m: number) => MONTH_DAYS.slice(0, m).reduce((a, b) => a + b, 0);
export const NOT_OFFERED = ds("gray", 300);

/** The columns' baseline, a share's height above it, and the rule over each
 *  side's columns, in page pixels. */
export const useColumns = () => {
  const { y } = useLayout();
  const base = y(588);
  return { base, top: (pct: number) => base - pct * PT, groupRuleY: base - 48 * PT - 26 };
};

/** January to May's signups, a column each, the share that renewed on top.
 *  With `juneAt`, the axis and the offered side's rule run on to the end of
 *  June, whose slot the scene draws as `children`. */
export const Columns: React.FC<{
  /** The axis and the months' names. */
  axisAt: number;
  /** When each month's column grows. */
  at: readonly number[];
  /** June's slot, and the 0% in it. Leave out for a chart without June. */
  juneAt?: number;
  groupsAt: number;
  /** Columns set back (by index) from a frame on. */
  dim?: { months: readonly number[]; at: number };
  /** A column put under the light from a frame on. */
  lit?: readonly { month: number; at: number }[];
  out?: number;
  children?: React.ReactNode;
}> = ({ axisAt, at, juneAt, groupsAt, dim, lit = [], out, children }) => {
  const frame = useCurrentFrame();
  const { base, groupRuleY } = useColumns();
  const o = out === undefined ? 0 : ease(frame, out, 12);
  if (o >= 1) return null;
  const june = MONTHS.length - 1;
  const groups = [
    { from: 0, to: 2, text: "Not offered the calls", ink: INK_SOFT, at: groupsAt },
    { from: 3, to: juneAt === undefined ? june - 1 : june, text: "Offered the calls", ink: BLUE_INK, at: groupsAt + 10 },
  ];
  const axisEnd = juneAt === undefined ? calX(monthStart(june)) : TODAY_X;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - o }}>
      <div style={{ position: "absolute", left: calX(0), top: base, width: (axisEnd - calX(0)) * ease(frame, axisAt, 20), height: 2, background: INK }} />
      {MONTHS.map((m, i) =>
        i === june && juneAt === undefined ? null : (
          <div
            key={m.month}
            style={{
              position: "absolute",
              left: calX(monthStart(i)),
              width: MONTH_DAYS[i] * DAY,
              top: base + 10,
              textAlign: "center",
              ...label(24, INK),
              opacity: ease(frame, axisAt + 4 + i * 3, 10) * (dim?.months.includes(i) ? 1 - ease(frame, dim.at, 14) * 0.62 : 1),
            }}
          >
            {m.month}
          </div>
        ),
      )}
      {MONTHS.map((m, i) => {
        // June's slot is the June scene's own drawing.
        if (i === june) return null;
        const p = ease(frame, at[i], 18);
        const d = dim?.months.includes(i) ? ease(frame, dim.at, 14) * 0.62 : 0;
        const x = calX(monthStart(i)) + COL_GAP / 2;
        const w = MONTH_DAYS[i] * DAY - COL_GAP;
        const light = lit.find((l) => l.month === i);
        const lp = light ? ease(frame, light.at, 14) : 0;
        return (
          <React.Fragment key={m.month}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: base - m.pct * PT * p,
                width: w,
                height: m.pct * PT * p,
                background: m.offered ? BAR : NOT_OFFERED,
                opacity: 1 - d,
                boxShadow: lp > 0 ? `0 0 0 ${4 * lp}px ${ds("yellow", 400)}` : undefined,
              }}
            />
            <div style={{ position: "absolute", left: x, width: w, top: base - FOOT, textAlign: "center", ...note(34, m.offered ? PAPER : INK), lineHeight: `${FOOT - 12}px`, opacity: ease(frame, at[i] + 6, 10) * (1 - d) }}>
              <span style={TABULAR}>{Math.round(m.pct * p)}%</span>
            </div>
          </React.Fragment>
        );
      })}
      {groups.map((gr) => {
        const q = ease(frame, gr.at, 16);
        if (q <= 0) return null;
        const x0 = calX(monthStart(gr.from)) + COL_GAP / 2;
        const x1 = calX(monthStart(gr.to) + MONTH_DAYS[gr.to]) - COL_GAP / 2;
        const ty = groupRuleY - 36;
        return (
          <React.Fragment key={gr.text}>
            <div style={{ position: "absolute", left: x0, top: ty, ...label(22, gr.ink), whiteSpace: "nowrap", opacity: q }}>{gr.text}</div>
            <div style={{ position: "absolute", left: x0, top: groupRuleY, width: (x1 - x0) * q, height: 2, background: gr.ink }} />
          </React.Fragment>
        );
      })}
      {children}
    </div>
  );
};

// ── A zoomed stretch of the same scale ───────────────────────────────────────

export type Zoom = { lo: number; hi: number; x0: number; x1: number };
export const zoomX = (z: Zoom, v: number) => z.x0 + ((v - z.lo) / (z.hi - z.lo)) * (z.x1 - z.x0);

/** An axis over a few points of the gap, with the line the calls have to
 *  reach, in the same green as on the scale. */
export const ZoomAxis: React.FC<{ z: Zoom; y: number; top: number; at: number; needAt: number; ticks: readonly number[]; title?: string }> = ({ z, y, top, at, needAt, ticks, title }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 18);
  const q = ease(frame, needAt, 16);
  if (p <= 0) return null;
  const nx = zoomX(z, NEEDED);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <line x1={z.x0} x2={lerp(z.x0, z.x1, p)} y1={y} y2={y} stroke={INK} strokeWidth={2} />
        {ticks.map((t) => (
          <line key={t} x1={zoomX(z, t)} x2={zoomX(z, t)} y1={y} y2={y + 8} stroke={INK} strokeWidth={1.5} opacity={p} />
        ))}
        {q > 0 ? <line x1={nx} x2={nx} y1={y} y2={lerp(y, top, q)} stroke={OK} strokeWidth={3} strokeDasharray="7 5" /> : null}
      </svg>
      {ticks.map((t) => (
        <div key={t} style={{ position: "absolute", left: zoomX(z, t) - 40, width: 80, top: y + 14, textAlign: "center", ...label(22, t === NEEDED ? OK_INK : INK_SOFT), opacity: p }}>
          {t === 0 ? 0 : signed(t)}
        </div>
      ))}
      {title ? <div style={{ position: "absolute", left: z.x0, top: y + 48, ...label(22, INK_SOFT), whiteSpace: "nowrap", opacity: p }}>{title}</div> : null}
    </>
  );
};

/** A result with what chance alone does to it: a dot and its whisker. */
export const Whisker: React.FC<{ z: Zoom; y: number; v: number; margin: number; at: number; whiskerAt?: number; color: string; r?: number }> = ({ z, y, v, margin, at, whiskerAt, color, r = 13 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, at, fps, 15);
  const w = ease(frame, whiskerAt ?? at + 8, 18);
  if (p <= 0.001) return null;
  const x = zoomX(z, v);
  const a = lerp(x, zoomX(z, v - margin), w);
  const b = lerp(x, zoomX(z, v + margin), w);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g stroke={color} strokeWidth={4} strokeLinecap="round" opacity={w > 0 ? 1 : 0}>
        <line x1={a} x2={b} y1={y} y2={y} />
        <line x1={a} x2={a} y1={y - 10 * w} y2={y + 10 * w} />
        <line x1={b} x2={b} y1={y - 10 * w} y2={y + 10 * w} />
      </g>
      <circle cx={x} cy={y} r={r * p} fill={color} />
    </svg>
  );
};

// ── The hero ─────────────────────────────────────────────────────────────────

/** The watercolor spot from illustrations.json: it pops in on `at`, bobs
 *  gently, moves to `to` on its cue, and fades on `out`. */
export type Box = { left: number; top: number; width: number; height: number };
export const Hare: React.FC<{ at: number; box: Box; to?: { at: number; box: Box }; out?: number }> = ({ at, box, to, out }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, at, fps, 16);
  const o = out === undefined ? 0 : ease(frame, out, 12);
  if (!ILLUSTRATIONS || p <= 0.001 || o >= 1) return null;
  const m = to ? ease(frame, to.at, 24) : 0;
  const v = (k: keyof Box) => (to ? lerp(box[k], to.box[k], m) : box[k]);
  return (
    <Illustration
      video={VIDEO}
      id="da-case-hare"
      style={{
        position: "absolute",
        left: v("left"),
        top: v("top"),
        width: v("width"),
        height: v("height"),
        opacity: Math.min(1, p) * (1 - o),
        transform: `translateY(${bob(frame, 5, 110) + (1 - p) * 30}px)`,
      }}
    />
  );
};
