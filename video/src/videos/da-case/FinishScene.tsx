import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, BLUE_INK, HAIRLINE, INK, INK_SOFT, label, note } from "../../editorial/style";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { SAMPLE } from "./data";
import { Answer, Drift, Headline, Kicker, lerp, Query, X0 } from "./parts";

/** Day 0 to day 30, one line a customer. */
const DAY0 = X0 + 20;
const DAY30 = 1240;
const dayX = (d: number) => DAY0 + (d / 30) * (DAY30 - DAY0);
const ROW = 31;
const GROUP_GAP = 34;
const TOP = 292;

const finishes = SAMPLE.map((c) => c.calls.length === 4);
const FINISHERS = finishes.filter(Boolean).length;
/** Each customer's row once the finishers are pulled together, first. */
const sorted = SAMPLE.map((_, i) => (finishes[i] ? finishes.slice(0, i).filter(Boolean).length : FINISHERS + finishes.slice(0, i).filter((f) => !f).length));

/**
 * Why the first answer is wrong: the first fourteen customers offered the
 * calls, one line each from signing up to day 30. A line stops the day its
 * customer gives up, so it never reaches call four, and when the rows are
 * pulled apart into finishers and everyone else, the finishers are simply the
 * lines that didn't stop. Then the query again, where it stood: `finished` is
 * struck, `offered` goes in, and the two bars trade places.
 */
export const FinishScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("finish").from;
  const someoneAt = n.word("finish", "Someone who gives up");
  const weekTwoAt = n.word("finish", "in week two");
  const fourAt = n.word("finish", "call four");
  const finishersAt = n.word("finish", "So the finishers");
  const hadntAt = n.word("finish", "who hadn't left");
  const evenAt = n.word("finish", "even if the calls did nothing");
  const biasAt = n.word("finish", "survivorship bias");
  const cantAt = n.beat("offer").from;
  const changeAt = n.word("offer", "change one word");
  const finishedAt = n.word("offer", "finished becomes");
  const offeredAt = n.word("offer", "offered", { nth: 2 });
  const thirtyTwoAt = n.word("flip", "Thirty-two percent");
  const fortyFiveAt = n.word("flip", "Of those who weren't");
  const oneWordAt = n.word("flip-worse", "one word changed");
  const end = n.beat("flip-worse").to;

  const out = cantAt - 6;
  const gone = ease(frame, out, 10);
  const top = y(TOP) + 48;
  const sort = ease(frame, finishersAt, 26);
  const rowTop = (i: number) => top + lerp(i * ROW, sorted[i] * ROW + (finishes[i] ? 0 : GROUP_GAP), sort);
  // The customer who gives up in week two, in the accent.
  const quitter = SAMPLE.findIndex((c) => c.left !== null && c.left > 7 && c.left <= 14);
  const groupY = [top, top + FINISHERS * ROW + GROUP_GAP];
  const groupH = [FINISHERS * ROW, (SAMPLE.length - FINISHERS) * ROW];

  return (
    <AbsoluteFill>
      <Sfx name="el-sprinkle" at={from + 10} level={-36} />
      <Sfx name="el-scratch" at={weekTwoAt + 4} level={-34} />
      <Sfx name="el-whoosh" at={finishersAt} level={-34} />
      <Sfx name="el-scratch" at={finishedAt} level={-32} />
      <Sfx name="el-pencil" at={offeredAt} level={-34} />
      <Sfx name="el-pop" at={thirtyTwoAt + 2} level={-32} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Kicker at={from} out={out}>
          The finishers
        </Kicker>
        <Headline lead="Who finishes?" turn="Whoever hasn’t left." at={from + 2} turnAt={hadntAt - 4} size={68} out={out} />
        <Kicker at={cantAt + 4}>What Sales can choose</Kicker>
        <Headline lead="Not who finishes." turn="Who’s offered." at={cantAt + 4} turnAt={n.word("offer", "It can only choose")} size={68} />

        {/* ── Fourteen customers, thirty days ── */}
        {gone < 1 ? (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - gone }}>
            {[1, 2, 3, 4].map((w) => (
              <div key={w} style={{ position: "absolute", left: dayX(7 * w - 2) - 60, width: 120, top: y(TOP) - 2, textAlign: "center", ...label(22, w === 4 && frame >= fourAt ? BLUE_INK : INK_SOFT), opacity: ease(frame, from + 8 + w * 4, 10) }}>
                Call {w}
              </div>
            ))}
            <div style={{ position: "absolute", left: dayX(30) - 20, top: y(TOP) - 2, ...label(22, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, from + 28, 10) }}>Day 30</div>
            {/* The week of call four, swept as it is named. */}
            <div style={{ position: "absolute", left: dayX(23.6), top: y(TOP) + 34, width: dayX(27.8) - dayX(23.6), height: (SAMPLE.length * ROW + 14 + GROUP_GAP * sort) * ease(frame, fourAt - 2, 16), background: `color-mix(in srgb, ${ds("yellow", 300)} 45%, transparent)` }} />
            {SAMPLE.map((c, i) => {
              const at = from + 8 + i * 3;
              const last = c.left ?? 30;
              const d = 30 * ease(frame, at, 56);
              const reach = Math.min(last, d);
              const ty = rowTop(i) + ROW / 2;
              const isQuit = i === quitter;
              const hot = isQuit ? ease(frame, someoneAt - 2, 12) * (1 - ease(frame, finishersAt, 12)) : 0;
              const ink = finishes[i] ? BAR : ds("gray", 400);
              const setBack = finishes[i] ? 0 : ease(frame, finishersAt + 10, 14) * 0.25;
              return (
                <div key={c.id} style={{ position: "absolute", inset: 0, opacity: 1 - setBack }}>
                  <div style={{ position: "absolute", left: dayX(0), top: ty - 2 - hot, width: dayX(reach) - dayX(0), height: 4 + 2 * hot, background: `color-mix(in srgb, ${ACCENT} ${hot * 100}%, ${ink})` }} />
                  {c.calls.map((day) => (
                    <div key={day} style={{ position: "absolute", left: dayX(day) - 9, top: ty - 9, width: 18, height: 18, borderRadius: 9, background: ink, transform: `scale(${d >= day ? 1 : 0})` }} />
                  ))}
                  {c.left !== null && d >= c.left ? (
                    <svg width={18} height={18} style={{ position: "absolute", left: dayX(c.left) - 9, top: ty - 9, overflow: "visible" }}>
                      <path d="M2,2 L16,16 M16,2 L2,16" stroke={ACCENT} strokeWidth={3.5} strokeLinecap="round" />
                    </svg>
                  ) : null}
                </div>
              );
            })}
            {quitter >= 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: dayX(SAMPLE[quitter].left!) + 22,
                  top: rowTop(quitter) + ROW / 2 - 15,
                  ...note(23, ACCENT_INK),
                  whiteSpace: "nowrap",
                  opacity: ease(frame, weekTwoAt, 12) * (1 - ease(frame, finishersAt - 4, 10)),
                }}
              >
                Gave up in week two
              </div>
            ) : null}
            {/* The two groups the first query compared. */}
            {[
              { text: "Finished", sub: "Nobody here had left", ink: BLUE_INK, at: finishersAt + 14, subAt: hadntAt },
              { text: "Everyone else", sub: undefined, ink: INK_SOFT, at: finishersAt + 22, subAt: 0 },
            ].map((g, k) => {
              const q = ease(frame, g.at, 14);
              return q > 0 ? (
                <React.Fragment key={g.text}>
                  <div style={{ position: "absolute", left: DAY30 + 34, top: groupY[k] + 4, width: 3, height: (groupH[k] - 8) * q, background: g.ink }} />
                  <div style={{ position: "absolute", left: DAY30 + 58, top: groupY[k] + groupH[k] / 2 - (g.sub ? 40 : 22), whiteSpace: "nowrap", opacity: q }}>
                    <div style={{ ...note(34, g.ink) }}>{g.text}</div>
                    {g.sub ? <div style={{ ...note(25, INK), marginTop: 6, opacity: ease(frame, g.subAt - 2, 12) }}>{g.sub}</div> : null}
                  </div>
                </React.Fragment>
              ) : null;
            })}
            <div style={{ position: "absolute", left: DAY30 + 58, top: groupY[0] + groupH[0] / 2 + 52, ...note(25, INK), whiteSpace: "nowrap", opacity: ease(frame, evenAt - 2, 14) }}>
              They’d renew more anyway
            </div>
            <div style={{ position: "absolute", left: DAY30 + 58, top: groupY[0] + groupH[0] / 2 + 92, ...note(25, INK), whiteSpace: "nowrap", opacity: ease(frame, biasAt - 2, 12) }}>
              Survivorship bias
            </div>
            <div style={{ position: "absolute", left: dayX(30), top: y(TOP) + 34, width: 1, height: SAMPLE.length * ROW + 14 + GROUP_GAP * sort, background: HAIRLINE, opacity: ease(frame, from + 28, 10) }} />
          </div>
        ) : null}

        {/* ── One word ── */}
        <Query at={cantAt + 2} strikeAt={changeAt} swapAt={offeredAt - 2} againAt={oneWordAt} />
        <Answer
          states={[
            { stage: "finished", at: cantAt + 6, rowAt: [cantAt + 10, cantAt + 14] },
            { stage: "offered", at: offeredAt + 10, rowAt: [thirtyTwoAt, fortyFiveAt] },
          ]}
        />
      </Drift>
    </AbsoluteFill>
  );
};
