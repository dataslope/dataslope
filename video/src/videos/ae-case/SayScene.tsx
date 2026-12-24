import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, HAIRLINE, INK, INK_SOFT, note, TABULAR } from "../../editorial/style";
import { ColumnRule, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { BY_SUBSCRIPTION, dollars, JUN, LATE, MAR, MONTHS, MRR, signed } from "./data";
import { Chip, Drift, FALL, FIRST_READING, Headline, lerp, Levels, Mark, MARK_OK, OK, OK_INK, READING_Y, RIGHT, Strike, Waterfall } from "./parts";

const LIST_V = 236;
const ROW = 78;
const ANSWER_X = 640;
const STRIP_V = 706;
const TEST_V = 290;
const TEST_ROW = 150;
const TEST_W = 860;

/** A tick, drawn on `at`, that swells once on `again`. */
const Tick: React.FC<{ at: number; again: number }> = ({ at, again }) => {
  const frame = useCurrentFrame();
  const swell = 1 + 0.22 * Math.sin(Math.PI * ease(frame, again, 20));
  return (
    <svg width={40} height={40} viewBox="0 0 40 40" style={{ display: "block", overflow: "visible", transform: `scale(${swell})` }}>
      <path d="M6 22 L16 32 L35 9" fill="none" stroke={OK} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${ease(frame, at, 12)} 1`} opacity={frame >= at ? 1 : 0} />
    </svg>
  );
};

/**
 * The answer, said out loud. First the design in four lines. Then an upgrade
 * dated March 10 arrives in June: March is closed and keeps its number, so
 * the difference slides along to June, which is open. Then three tests, each
 * with its tick, beside the first waterfall of June: all three ticks stand
 * while its explanation is struck.
 */
export const SayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("say").from;
  const sayAt = n.word("say", "what you'd say");
  const cashAt = n.word("say", "Invoices for billing");
  const mrrAt = n.word("say", "subscriptions by month");
  const whyAt = n.word("say", "the reasons");
  const rulesAt = n.word("say", "on finance's rules");
  const upgradeAt = n.word("say-late", "backdates an upgrade");
  const closedAt = n.word("say-late", "into a closed month");
  const keepsAt = n.word("say-late", "keeps its number");
  const landsAt = n.word("say-late", "the difference lands");
  const testsFrom = n.beat("say-tests").from;
  const testAt = [n.word("say-tests", "one row per"), n.word("say-tests", "four pieces that add up"), n.word("say-tests", "invoices and active")];
  const cantAt = n.word("say-limit", "what they can't catch");
  const allAt = n.word("say-limit", "All three passed");
  const firstAt = n.word("say-limit", "June's first explanation");
  const wrongAt = n.word("say-limit", "the wrong one");
  const end = n.beat("say-limit").to;

  const out = testsFrom - 6;
  const lines = [
    { what: "Billing", answer: "Invoices", at: cashAt },
    { what: "Recurring revenue", answer: "Subscriptions, by month", at: mrrAt },
    { what: "Why it changed", answer: "Worked out by customer", at: whyAt },
    { what: "The rules", answer: "Finance’s", at: rulesAt },
  ];
  const rowTop = (i: number) => y(LIST_V) + i * h(ROW);

  // ── The late upgrade ──
  const cellW = (RIGHT - 96) / LATE.months.length;
  const cellX = (i: number) => 96 + i * cellW;
  const stripY = y(STRIP_V);
  const slide = ease(frame, landsAt, 26);
  const landed = ease(frame, landsAt + 22, 12);
  const march = LATE.months.indexOf(MAR);
  const june = LATE.months.indexOf(JUN);
  const added = LATE.frozen[JUN];

  const tests = ["One row per subscription per month", "Four pieces that add up to the change", "Invoices and subscriptions that match billing"];

  return (
    <AbsoluteFill>
      {lines.map((l) => (
        <Sfx key={l.what} name="el-tap" at={l.at} level={-34} />
      ))}
      <Sfx name="el-pop" at={upgradeAt} level={-32} />
      <Sfx name="el-whoosh" at={landsAt} level={-34} />
      {testAt.map((t, i) => (
        <Sfx key={i} name="el-tap" at={t + 14} level={-32} />
      ))}
      <Sfx name="el-scratch" at={wrongAt} level={-33} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Headline lead="What you’d say" at={sayAt - 2} size={64} top={126} out={out} />
        {lines.map((l, i) => (
          <React.Fragment key={l.what}>
            <div style={{ position: "absolute", left: 96, top: rowTop(i), height: i ? 1 : 2, width: (RIGHT - 96) * ease(frame, i ? l.at - 4 : sayAt + 6, 20), background: i ? HAIRLINE : INK, opacity: (i ? 0.5 : 1) * (1 - ease(frame, out, 10)) }} />
            <Ink at={l.at - 2} dur={14} out={out} style={{ left: 96, top: rowTop(i), height: h(ROW), display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
              <span style={note(34, INK_SOFT)}>{l.what}</span>
            </Ink>
            <Ink at={l.at} dur={16} out={out} style={{ left: ANSWER_X, top: rowTop(i), height: h(ROW), display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
              <span style={note(34, INK)}>{l.answer}</span>
            </Ink>
          </React.Fragment>
        ))}

        {/* ── A closed month keeps its number ── */}
        {LATE.months.map((m, i) => {
          const open = m === JUN;
          const p = ease(frame, upgradeAt - 24 + i * 4, 12) * (1 - ease(frame, out, 10));
          if (p <= 0) return null;
          return (
            <div key={m} style={{ position: "absolute", left: cellX(i), top: stripY, width: cellW, opacity: p }}>
              <div style={{ height: 4, width: cellW - 24, background: open ? INK_SOFT : OK, borderRadius: 2 }} />
              <div style={{ marginTop: 16, display: "flex", alignItems: "baseline", gap: 14 }}>
                <span style={note(26, INK)}>{MONTHS[m]}</span>
                <span style={note(26, open ? INK_SOFT : OK_INK)}>{open ? "open" : "closed"}</span>
              </div>
              <div style={{ marginTop: 10, ...note(40, INK), ...TABULAR }}>
                {/* The highlight's own margin, given back, so the four
                    numbers start where their months do. */}
                {i === march ? (
                  <span style={{ marginLeft: "-0.14em" }}>
                    <Mark at={keepsAt} color={MARK_OK}>
                      {dollars(MRR[m])}
                    </Mark>
                  </span>
                ) : open ? (
                  <span style={{ marginLeft: "-0.14em" }}>
                    <Mark at={landsAt + 26}>{dollars(MRR[m] + (landed > 0.5 ? added : 0))}</Mark>
                    <span style={{ ...note(40, BLUE_INK), marginLeft: 20, opacity: landed }}>{signed(added)}</span>
                  </span>
                ) : (
                  dollars(MRR[m])
                )}
              </div>
            </div>
          );
        })}
        <Ink at={upgradeAt} dur={14} out={out} style={{ left: lerp(cellX(march), cellX(june), slide), top: stripY - h(62), whiteSpace: "nowrap" }}>
          <Chip tone="yellow">
            An upgrade<span style={{ opacity: ease(frame, closedAt, 10) }}>, dated March 10</span>
          </Chip>
        </Ink>

        {/* ── Three tests, and what they let through ── */}
        <Headline lead="Three tests, every night." turn="And what they can’t catch." at={testsFrom} turnAt={cantAt - 4} size={64} top={126} />
        {tests.map((text, i) => (
          <React.Fragment key={text}>
            <div style={{ position: "absolute", left: 96, top: y(TEST_V) + i * h(TEST_ROW), height: i ? 1 : 2, width: TEST_W * ease(frame, i ? testAt[i] - 4 : testsFrom + 4, 20), background: i ? HAIRLINE : INK, opacity: i ? 0.5 : 1 }} />
            <Ink at={testAt[i] - 2} dur={18} style={{ left: 96, top: y(TEST_V) + i * h(TEST_ROW), height: h(TEST_ROW), display: "flex", alignItems: "center", gap: 28, whiteSpace: "nowrap" }}>
              <Tick at={testAt[i] + 14} again={allAt + i * 4} />
              <span style={note(32, INK)}>{text}</span>
              <span style={{ ...note(32, INK_SOFT), opacity: ease(frame, allAt + i * 4, 10) }}>passed</span>
            </Ink>
          </React.Fragment>
        ))}
        <ColumnRule x={1024} top={y(TEST_V)} height={3 * h(TEST_ROW)} at={testAt[1] - 6} />
        <Levels at={testAt[1] - 6} only="right" />
        <Waterfall
          id="say"
          pieces={BY_SUBSCRIPTION}
          x={FALL.right}
          title="June, by subscription"
          titleAt={testAt[1] - 4}
          at={{ started: testAt[1], up: testAt[1] + 8, down: testAt[1] + 14, stopped: testAt[1] + 20 }}
        />
        <Ink at={firstAt - 2} dur={20} style={{ left: FALL.right - 40, top: y(READING_Y), whiteSpace: "nowrap" }}>
          <span style={note(25, frame > wrongAt + 6 ? INK_SOFT : INK)}>
            <Strike at={wrongAt}>{FIRST_READING}</Strike>
          </span>
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
