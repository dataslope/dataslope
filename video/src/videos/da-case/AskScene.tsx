import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BAR, BLUE_INK, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Badge, Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { SANS } from "../../theme/fonts";
import { MONTH_DAYS, MONTHS, NEEDED } from "./data";
import { Drift, Headline, Kicker, Mark, monthStart, OK, X0 } from "./parts";

const TOP = 296;
const PITCH = 152;
const TEXT_X = X0 + 76;
/** The figures, one beside each answer. */
const FIG_X = 1130;
const FIG_W = 640;
const DOT = 22;
const DOT_PITCH = 32;

/**
 * Three questions, each with the interviewer's answer and the one figure that
 * answer needs: five customers more in a hundred, which also draws the line
 * at five on the scale; day thirty; and the months that were offered the
 * calls, which turn out to be a before and an after.
 */
export const AskScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("ask").from;
  const threeAt = n.word("ask", "ask three things");
  const q1 = n.word("ask-decide", "what will Sales do");
  const a1 = n.word("ask-decide", "Offer the calls");
  const stopAt = n.word("ask-decide", "or stop paying");
  const fiveAt = n.word("ask-decide", "five more customers");
  const q2 = n.word("ask-working", "what counts as working");
  const a2 = n.word("ask-working", "The customer renews");
  const thirtyAt = n.word("ask-working", "thirty days");
  const q3 = n.word("ask-who", "who was offered");
  const a3 = n.word("ask-who", "Everyone who signed up");
  const aprilAt = n.word("ask-who", "the first of April");
  const nobodyAt = n.word("ask-who", "nobody before");
  const noExpAt = n.word("ask-so", "nobody ran an experiment");
  const beforeAt = n.word("ask-so", "a before");
  const afterAt = n.word("ask-so", "an after");
  const end = n.beat("ask-so").to;

  const rowY = (i: number) => y(TOP) + i * h(PITCH);
  const rows = [
    { at: q1, q: "What will Sales do with the answer?", aAt: a1, a: "Offer the calls to every new customer for good," },
    { at: q2, q: "What counts as working?", aAt: a2, a: "The customer renews, 30 days after signing up" },
    { at: q3, q: "Who was offered the calls?", aAt: a3, a: "Everyone who signed up from April 1, nobody before" },
  ];

  const days = MONTH_DAYS.reduce((a, b) => a + b, 0);
  const mx = (d: number) => FIG_X + (d / days) * FIG_W;
  const stripY = rowY(2) + 14;

  return (
    <AbsoluteFill>
      {rows.map((r, i) => (
        <Sfx key={i} name="el-tap" at={r.at} level={-34} />
      ))}
      <Sfx name="el-pencil" at={fiveAt + 14} level={-34} />
      <Sfx name="el-whoosh" at={aprilAt} level={-36} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Kicker at={from}>Before you send it</Kicker>
        <Headline lead="Ask three things." at={threeAt - 4} size={68} />

        {rows.map((r, i) => (
          <React.Fragment key={r.q}>
            <Note at={r.at - 6} x={X0} y={rowY(i)}>
              <Badge tone="blue" size={34} style={{ fontFamily: SANS }}>
                <Num>{i + 1}</Num>
              </Badge>
            </Note>
            <Note at={r.at - 3} x={TEXT_X} y={rowY(i)}>
              <span style={{ ...note(36, INK), whiteSpace: "nowrap" }}>{r.q}</span>
            </Note>
            <Note at={r.aAt - 2} x={TEXT_X} y={rowY(i) + 56}>
              <span style={{ ...note(28, INK_SOFT), whiteSpace: "nowrap" }}>{r.a}</span>
              {i === 0 ? (
                <div style={{ ...note(28, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, stopAt - 2, 12) }}>or stop paying for them</div>
              ) : null}
            </Note>
          </React.Fragment>
        ))}

        {/* 1. Five more in every hundred. */}
        {Array.from({ length: 100 }, (_, k) => {
          const c = k % 20;
          const r = Math.floor(k / 20);
          const five = k >= 100 - NEEDED;
          const q = ease(frame, fiveAt - 26 + c * 1.2 + r, 10);
          const lit = five ? ease(frame, fiveAt + 4 + (k - 95) * 4, 10) : 0;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: FIG_X + c * DOT_PITCH,
                top: rowY(0) - 12 + r * (DOT_PITCH - 6),
                width: DOT - 4,
                height: DOT - 4,
                borderRadius: 11,
                background: `color-mix(in srgb, ${OK} ${lit * 100}%, ${ds("gray", 200)})`,
                transform: `scale(${q * (1 + 0.25 * lit)})`,
              }}
            />
          );
        })}

        {/* 2. Day thirty. */}
        {(() => {
          const p = ease(frame, a2, 40);
          const ly = rowY(1) + 34;
          const d = ease(frame, thirtyAt, 14);
          return p > 0 ? (
            <>
              <div style={{ position: "absolute", left: FIG_X, top: ly - 1, width: FIG_W * 0.8 * p, height: 3, background: INK }} />
              <div style={{ position: "absolute", left: FIG_X, top: ly - 12, width: 3, height: 26, background: INK }} />
              <div style={{ position: "absolute", left: FIG_X, top: ly + 22, ...label(22, INK_SOFT), whiteSpace: "nowrap", opacity: p }}>Signs up</div>
              <div style={{ position: "absolute", left: FIG_X + FIG_W * 0.8 - 14, top: ly - 14, width: 28, height: 28, borderRadius: 14, background: BAR, transform: `scale(${d})` }} />
              <div style={{ position: "absolute", left: FIG_X + FIG_W * 0.8 - 150, width: 300, top: ly + 22, textAlign: "center", ...label(22, BLUE_INK), whiteSpace: "nowrap", opacity: d }}>
                Day 30: renews, or doesn’t
              </div>
            </>
          ) : null;
        })()}

        {/* 3. January to June, the calls from April: a before and an after. */}
        {MONTHS.map((m, i) => {
          const q = ease(frame, q3 + 6 + i * 4, 12);
          const on = m.offered ? ease(frame, aprilAt + (i - 3) * 5, 14) : 0;
          const x0 = mx(monthStart(i));
          const w = mx(monthStart(i) + MONTH_DAYS[i]) - x0 - 6;
          return q > 0 ? (
            <React.Fragment key={m.month}>
              <div style={{ position: "absolute", left: x0, top: stripY, width: w, height: 40, background: ds("gray", 200), opacity: q }} />
              <div style={{ position: "absolute", left: x0, top: stripY, width: w * on, height: 40, background: BAR }} />
              <div style={{ position: "absolute", left: x0, width: w, top: stripY + 48, textAlign: "center", ...label(22, m.offered ? BLUE_INK : INK_SOFT), opacity: q }}>{m.month}</div>
            </React.Fragment>
          ) : null;
        })}
        {[
          { text: "Before", at: beforeAt, x0: mx(0), x1: mx(90) - 6, ink: INK_SOFT },
          { text: "After", at: afterAt, x0: mx(90), x1: mx(days) - 6, ink: BLUE_INK },
        ].map((s) => {
          const q = ease(frame, s.at - 2, 14);
          return q > 0 ? (
            <React.Fragment key={s.text}>
              <div style={{ position: "absolute", left: s.x0, top: stripY + 86, width: (s.x1 - s.x0) * q, height: 2, background: s.ink }} />
              <div style={{ position: "absolute", left: s.x0, width: s.x1 - s.x0, top: stripY + 94, textAlign: "center", ...note(26, s.ink), opacity: q }}>{s.text}</div>
            </React.Fragment>
          ) : null;
        })}
        <Note at={noExpAt - 2} x={TEXT_X} y={rowY(2) + 98}>
          <span style={{ ...note(28, INK), whiteSpace: "nowrap" }}>
            So <Mark at={noExpAt + 4}>nobody ran an experiment</Mark>
          </span>
        </Note>
        {/* "nobody before that": the months without the calls, underlined. */}
        <div style={{ position: "absolute", left: mx(0), top: stripY + 40, width: (mx(90) - 6 - mx(0)) * ease(frame, nobodyAt, 14) * (1 - ease(frame, beforeAt - 8, 8)), height: 4, background: INK_SOFT }} />
      </Drift>
    </AbsoluteFill>
  );
};
