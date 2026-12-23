import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { RapidFire, type RapidItem } from "../../editorial/interview";
import { type Layout, useLayout } from "../../editorial/layout";
import { ACCENT_INK, BLUE_INK, INK, INK_SOFT, svgText, TABULAR, label, note } from "../../editorial/style";
import { NextLine, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { pct, SIZE } from "./data";
import { BAD, Clear, DATA, Drift, Headline, Kicker, Mark, MARK_BAD, OK_INK, Spot, Strike, Tag, X0 } from "./parts";

/** Where the answers go: right of the list. */
const R_X = 820;
const LIST_TOP = 320;
const ROW = 58;

type Ctx = { w: (beat: string, phrase: string) => number; y: Layout["y"]; h: Layout["h"] };

// ── 8. A thumbs-up rate ─────────────────────────────────────────────────────

const Thumbs: React.FC<{ c: Ctx }> = ({ c }) => {
  const frame = useCurrentFrame();
  const whyAt = c.w("r-thumbs", "Why is a thumbs-up rate");
  const reasons = [
    { text: "Few people click", at: c.w("r-thumbs", "Few people click") },
    { text: "The ones who do aren't typical", at: c.w("r-thumbs", "the ones who do aren't typical") },
  ];
  const rewardsAt = c.w("r-thumbs", "it rewards a confident tone");
  const correctAt = c.w("r-thumbs", "over a correct answer");
  const nextAt = c.w("r-thumbs", "Track what people do next");
  const signs = [
    { text: "the ticket stays closed", at: c.w("r-thumbs", "the ticket stays closed") },
    { text: "the suggested code is still there a week later", at: c.w("r-thumbs", "the suggested code is still there") },
    { text: "nobody asks again", at: c.w("r-thumbs", "nobody asks again") },
  ];
  const diagAt = c.w("r-thumbs-diag", "Keep the thumbs-up rate");
  const targetAt = c.w("r-thumbs-diag", "a diagnostic, not the target");
  return (
    <>
      <Note at={whyAt - 2} x={R_X} y={c.y(330)}>
        <span style={{ ...note(28, INK), whiteSpace: "nowrap" }}>A weak primary metric, because:</span>
      </Note>
      {reasons.map((r, i) => (
        <Note key={r.text} at={r.at - 2} x={R_X + 30} y={c.y(390) + i * c.h(50)}>
          <span style={{ ...note(27, ACCENT_INK), whiteSpace: "nowrap" }}>{r.text}</span>
        </Note>
      ))}
      <Note at={rewardsAt - 2} x={R_X + 30} y={c.y(490)}>
        <span style={{ ...note(27, ACCENT_INK), whiteSpace: "nowrap" }}>
          It rewards <Mark at={rewardsAt + 8} color={MARK_BAD}>a confident tone</Mark>
          <span style={{ opacity: ease(frame, correctAt - 2, 10) }}>
            {" "}over <Strike at={correctAt + 8}>a correct answer</Strike>
          </span>
        </span>
      </Note>
      <Note at={nextAt - 2} x={R_X} y={c.y(570)}>
        <span style={{ ...note(28, INK), fontWeight: 500, whiteSpace: "nowrap" }}>Track what people do next:</span>
      </Note>
      {signs.map((s, i) => (
        <Tag key={s.text} x={R_X + 30} y={c.y(626) + i * c.h(62)} at={s.at - 2} size={24} tone="green">
          {s.text}
        </Tag>
      ))}
      <Note at={diagAt - 2} x={R_X} y={c.y(830)}>
        <span style={{ ...note(27, INK), whiteSpace: "nowrap" }}>
          Keep the thumbs-up rate as{" "}
          <span style={{ opacity: ease(frame, targetAt - 2, 10) }}>
            <Mark at={targetAt + 6}>a diagnostic, not the target</Mark>
          </span>
        </span>
      </Note>
    </>
  );
};

// ── 9. Benchmark contamination ──────────────────────────────────────────────

const Contamination: React.FC<{ c: Ctx }> = ({ c }) => {
  const frame = useCurrentFrame();
  const contamAt = c.w("r-contam", "benchmark contamination");
  const itemsAt = c.w("r-contam", "test items were in a model's training data");
  const memoryAt = c.w("r-contam", "measures memory");
  const skillAt = c.w("r-contam", "not skill");
  const actions = [
    { text: "Don't pick a model on leaderboards alone", at: c.w("r-contam", "Don't pick a model") },
    { text: "Keep your own eval set private", at: c.w("r-contam-keep", "Keep your own eval set private") },
    { text: "Refresh it with recent cases", at: c.w("r-contam-keep", "refresh it with recent cases") },
    { text: "Never train on it", at: c.w("r-contam-keep", "never train on it") },
  ];
  const promptsAt = c.w("r-contam-keep", "put it in few-shot prompts");
  const train = ease(frame, contamAt, 14);
  const bench = ease(frame, itemsAt, 14);
  const cx = R_X + 190;
  const cy = c.y(470);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx={cx} cy={cy} r={130 * train} fill={DATA} opacity={0.22} stroke={BLUE_INK} strokeWidth={2} />
        <circle cx={cx + 150} cy={cy} r={70 * bench} fill="none" stroke={INK} strokeWidth={2.4} />
        {bench > 0 ? (
          <clipPath id="contam-clip">
            <circle cx={cx} cy={cy} r={130} />
          </clipPath>
        ) : null}
        {bench > 0 ? <circle cx={cx + 150} cy={cy} r={70 * bench} fill={BAD} opacity={0.6 * ease(frame, memoryAt, 12)} clipPath="url(#contam-clip)" /> : null}
      </svg>
      <Note at={contamAt + 4} x={cx - 110} y={cy - c.h(170)}>
        <span style={{ ...label(20, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap" }}>a model&apos;s training data</span>
      </Note>
      <Note at={itemsAt + 4} x={cx + 120} y={cy + c.h(84)}>
        <span style={{ ...label(20, INK), fontWeight: 500, whiteSpace: "nowrap" }}>a benchmark&apos;s test items</span>
      </Note>
      <Note at={memoryAt} x={cx + 250} y={cy - c.h(20)}>
        <span style={{ ...note(28, ACCENT_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          memory<span style={{ opacity: ease(frame, skillAt - 2, 10) }}>, not skill</span>
        </span>
      </Note>
      {actions.map((a, i) => (
        <Note key={a.text} at={a.at - 2} x={R_X} y={c.y(650) + i * c.h(52)}>
          <span style={{ ...note(26, i === 0 ? INK : OK_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            {a.text}
            {i === actions.length - 1 ? <span style={{ opacity: ease(frame, promptsAt - 2, 10) }}> or put it in few-shot prompts</span> : null}
          </span>
        </Note>
      ))}
    </>
  );
};

/**
 * The quick round, questions 8 and 9, then the question every round came back
 * to, asked of question 3's interval (80% of 100 replies pass, 72% to 88%),
 * with the parrot back on the page, and the bridge into the case that ends
 * the track.
 */
export const RapidScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();
  const c: Ctx = { w: (b, p) => n.word(b, p), y, h };

  const from = n.beat("rapid-in").from;
  const twoAt = n.word("rapid-in", "Two more");
  const lookAt = n.word("rapid-in", "numbers that look better");
  const closeFrom = n.beat("close").from;
  const roundAt = n.word("close", "Every round on this track");
  const sureAt = n.word("close", "how sure are you");
  const knowAt = n.word("close", "how would you know");
  const nextAt = n.word("next", "Next");
  const end = n.beat("next").to;

  // The estimate and its interval from question 3, on a scale of pass rates.
  const { p: rate, at100 } = SIZE;
  const ax = (v: number) => X0 + 20 + ((v - 0.6) / 0.4) * 900;
  const axisY = y(620);
  const grow = ease(frame, sureAt, 20);
  const lo = ax(rate - (rate - at100.lo) * grow);
  const hi = ax(rate + (at100.hi - rate) * grow);

  const items: RapidItem[] = [
    { n: 8, label: "A thumbs-up rate", beat: "r-thumbs", body: <Thumbs c={c} /> },
    { n: 9, label: "Benchmark contamination", beat: "r-contam", body: <Contamination c={c} /> },
  ].map(({ beat, ...item }) => ({ ...item, at: n.beat(beat).from }));

  return (
    <AbsoluteFill>
      <Sfx name="el-whoosh" at={from} level={-34} />
      {items.map((item) => (
        <Sfx key={item.n} name="el-tap" at={item.at} level={-34} />
      ))}
      <Sfx name="el-pencil" at={sureAt} level={-36} />
      <Sfx name="el-chime" at={knowAt + 4} level={-34} />

      <Drift from={from} to={end + 40} scale={0.015}>
        {/* The close belongs to no question: it ends the questions under the kicker the video opened on. */}
        <Kicker at={from} out={roundAt - 6}>
          Questions 8 and 9
        </Kicker>
        <Kicker at={roundAt}>Data scientist interview questions</Kicker>
        <Headline lead="Two more," turn="numbers that look better than they are." at={twoAt - 4} turnAt={lookAt - 4} out={roundAt - 6} size={60} />
        <Headline lead="How sure are you," turn="and how would you know?" at={sureAt - 4} turnAt={knowAt - 4} size={60} />

        <Clear at={roundAt - 6}>
          <RapidFire items={items} x={X0} top={y(LIST_TOP) + h(40)} rowH={h(ROW)} width={620} at={lookAt} end={closeFrom} />
        </Clear>

        {/* The close: what every round came back to, over the interval
            question 3 drew: the estimate, how sure it is, and how it is known. */}
        <Note at={roundAt} x={X0} y={y(330)}>
          <span style={{ ...note(30, INK_SOFT), whiteSpace: "nowrap" }}>Every round on this track came back to one question</span>
        </Note>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: ease(frame, roundAt + 4, 14) }}>
          <line x1={ax(0.6)} x2={ax(1)} y1={axisY + h(70)} y2={axisY + h(70)} stroke={INK} strokeWidth={1.6} />
          {[0.6, 0.7, 0.8, 0.9, 1].map((v) => (
            <text key={v} x={ax(v)} y={axisY + h(108)} textAnchor="middle" style={svgText({ ...label(22, INK_SOFT), ...TABULAR })}>
              {pct(v)}
            </text>
          ))}
          <line x1={lo} x2={hi} y1={axisY} y2={axisY} stroke={DATA} strokeWidth={8} strokeLinecap="round" opacity={grow} />
          {[lo, hi].map((x, i) => (
            <line key={i} x1={x} x2={x} y1={axisY - 18} y2={axisY + 18} stroke={DATA} strokeWidth={4} opacity={grow} />
          ))}
          <circle cx={ax(rate)} cy={axisY} r={12} fill={INK} />
        </svg>
        <Note at={sureAt + 10} x={X0} y={axisY - h(96)}>
          <span style={{ ...note(30, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap", ...TABULAR }}>
            {pct(rate)} pass: somewhere from {pct(at100.lo)} to {pct(at100.hi)}
          </span>
        </Note>
        <Note at={knowAt + 6} x={X0} y={axisY + h(150)}>
          <span style={{ ...note(30, INK), whiteSpace: "nowrap" }}>
            <Mark at={knowAt + 10}>A 95% interval, from 100 graded replies</Mark>
          </span>
        </Note>
        <NextLine at={nextAt} x={X0} y={y(846)} width={1000}>
          a case, start to finish
        </NextLine>
        <Spot id="ds-llm-evaluation-parrot" at={roundAt + 6} left={1260} top={y(360)} width={520} height={480} />
      </Drift>
    </AbsoluteFill>
  );
};
