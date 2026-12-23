import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, map } from "../../components/motion";
import { OK_INK, QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, HAIRLINE, INK, INK_SOFT, body, label, note } from "../../editorial/style";
import { Ink, Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { Clear, Drift, line, Mark, Spot, Strike, X0 } from "./parts";

/** The workflow, in two rows of columns: how the work is split (three), and
 *  under a hairline how it is checked (two, on the first two columns' left
 *  edges). Each column is a spot with its words to the right. */
const COL_STEP = 590;
const SPLIT_Y = 394;
const CHECK_Y = 684;
const ART_SIZE = 170;
const ART_GAP = 28;
const TEXT_X = ART_SIZE + ART_GAP;

/** The log of tasks timed both ways: its first row, the step between rows,
 *  and where its three task columns start. */
const LOG_Y = 700;
const LOG_ROW = 78;
const TASK_X = 500;
const TASK_STEP = 290;

/** A small clock, its hand sweeping once from `at`. Every clock stops at the
 *  same place, so none of them reads as a result. */
const Clock: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 10);
  const turn = map(frame, [at, at + 40], [0, 300]);
  if (p <= 0) return null;
  return (
    <svg width={44} height={44} viewBox="0 0 44 44" style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: p }}>
      <circle cx={22} cy={22} r={18} fill="none" stroke={INK_SOFT} strokeWidth={2.4} />
      <line x1={22} y1={22} x2={22} y2={10} stroke={INK} strokeWidth={2.6} strokeLinecap="round" transform={`rotate(${turn} 22 22)`} />
    </svg>
  );
};

/**
 * Question 7, the behavioral one. A vague answer struck; then the concrete
 * workflow, how the work is split (hand over whole, specify closely, decide
 * yourself) and how it is checked (verify, and the time it was wrong), with
 * a worked answer in green under the last two. Then measuring rather than
 * assuming: how fast a tool feels and how fast it is, set far apart, over a
 * log of three tasks timed with the assistant and without it. The log holds
 * no figures: it is what to do, not a result.
 */
export const DailyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("daily").from;
  const qAt = n.word("daily", "Question seven");
  const textAt = n.word("daily", "How do you use AI tools");
  const vagueAt = n.word("daily-vague", "A vague answer");
  const quoteAt = n.word("daily-vague", "like I use Claude Code a lot");
  const poorlyAt = n.word("daily-vague", "scores poorly");
  const concreteAt = n.word("daily-concrete", "Give a concrete workflow");
  const split = [
    {
      title: "Hand over whole",
      art: "be-ai-round-robot-papers",
      at: n.word("daily-split", "What you hand over whole"),
      items: [{ text: "A mechanical refactor", at: n.word("daily-split", "a mechanical refactor") }],
    },
    {
      title: "Specify closely",
      art: "be-ai-round-steering-wheel",
      at: n.word("daily-split", "What you specify closely"),
      items: [{ text: "A new endpoint", at: n.word("daily-split", "a new endpoint") }],
    },
    {
      title: "Decide yourself",
      art: "be-ai-round-padlock",
      at: n.word("daily-split", "what you decide yourself"),
      items: [
        { text: "The core design", at: n.word("daily-split", "the core design") },
        { text: "Anything touching security", at: n.word("daily-split", "anything touching security") },
      ],
    },
  ];
  const check = [
    {
      title: "How you verify it",
      art: "be-ai-round-magnifier",
      at: n.word("daily-verify", "How you verify what it writes"),
      items: [
        { text: "Run the tests,", at: n.word("daily-example", "I run the tests") },
        { text: "read the diff like a pull request", at: n.word("daily-example", "read its diff like a pull request") },
      ],
    },
    {
      title: "One time it was wrong, and how you caught it",
      art: "be-ai-round-glass",
      at: n.word("daily-verify", "one specific time it was wrong"),
      items: [
        { text: "The tests all passed, but it retried a payment with no idempotency key:", at: n.word("daily-caught", "the tests all passed") },
        { text: "caught in the diff", at: n.word("daily-caught", "I caught it in the diff") },
      ],
    },
  ];
  const exampleAt = n.word("daily-example", "For example");
  const measureAt = n.word("daily-metr", "you measure rather than assume");
  const feelsAt = n.word("daily-gap", "How fast a tool feels");
  const isAt = n.word("daily-gap", "how fast it is");
  const apartAt = n.word("daily-gap", "far apart");
  const timeAt = n.word("daily-gap", "time a few tasks");
  const bothAt = n.word("daily-gap", "both ways");
  const end = n.beat("daily-gap").to;

  const splitTop = y(SPLIT_Y);
  const checkTop = y(CHECK_Y);
  const apart = ease(frame, apartAt, 18);
  const speedY = y(400);
  const logTop = y(LOG_Y);
  const logRow = h(LOG_ROW);

  const column = (c: { title: string; art: string; at: number; items: { text: string; at: number }[] }, x: number, top: number, green: boolean) => {
    const p = ease(frame, c.at - 2, 12);
    if (p <= 0) return null;
    return (
      <div key={c.title} style={{ position: "absolute", left: x + TEXT_X, top: top + 22, opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}>
        <div style={{ ...note(30, INK), fontWeight: 500, marginBottom: 14, whiteSpace: "nowrap" }}>{c.title}</div>
        {c.items.map((it) => (
          <div
            key={it.text}
            style={{ ...note(25, green ? OK_INK : INK), fontWeight: green ? 500 : undefined, marginBottom: 6, whiteSpace: "nowrap", opacity: ease(frame, it.at - 2, 10) }}
          >
            {it.text}
          </div>
        ))}
      </div>
    );
  };

  return (
    <AbsoluteFill>
      <Sfx name="el-scratch" at={poorlyAt} level={-32} />
      {[...split, ...check].map((c) => (
        <Sfx key={c.title} name="el-pop" at={c.at} level={-34} />
      ))}
      {split
        .flatMap((c) => c.items)
        .map((it) => (
          <Sfx key={it.text} name="el-tap" at={it.at} level={-37} />
        ))}
      <Sfx name="el-pencil" at={exampleAt} level={-35} />
      <Sfx name="el-chime" at={check[1].items[1].at} level={-34} />
      <Sfx name="el-whoosh" at={measureAt} level={-37} />
      <Sfx name="el-pencil" at={apartAt} level={-34} />
      <Sfx name="el-tap" at={timeAt} level={-33} />
      <Sfx name="el-tap" at={bothAt} level={-33} />

      <Drift from={from} to={end + 30}>
        <QuestionCard n={7} at={qAt - 4} textAt={textAt - 4} kicker="Question 7, the behavioral one" size={58}>
          How do you use AI tools in your day-to-day work?
        </QuestionCard>

        <Clear at={measureAt - 6}>
          {/* A vague answer, struck. */}
          <Note at={vagueAt} x={X0} y={y(262)}>
            <span style={line(28, INK)}>
              <span style={{ opacity: ease(frame, quoteAt - 2, 10) }}>
                <Strike at={poorlyAt}>&ldquo;I use Claude Code a lot.&rdquo;</Strike>
              </span>
              <span style={{ color: ACCENT_INK, fontWeight: 500, marginLeft: "0.45em", opacity: ease(frame, poorlyAt, 10) }}> A vague answer scores poorly.</span>
            </span>
          </Note>

          {/* A concrete workflow: how the work is split, then how it is
              checked, each column with its spot. */}
          <Note at={concreteAt} x={X0} y={splitTop - 60}>
            <span style={{ ...label(23, INK), fontWeight: 500, whiteSpace: "nowrap" }}>A concrete workflow</span>
          </Note>
          {split.map((c, i) => column(c, X0 + i * COL_STEP, splitTop, false))}
          <div style={{ position: "absolute", left: X0, top: y((SPLIT_Y + CHECK_Y) / 2) + ART_SIZE / 2, width: 1692 * ease(frame, check[0].at - 4, 18), height: 1, background: HAIRLINE }} />
          {check.map((c, i) => column(c, X0 + i * COL_STEP, checkTop, true))}
          {[...split.map((c, i) => ({ c, i, top: splitTop })), ...check.map((c, i) => ({ c, i, top: checkTop }))].map(({ c, i, top }) => (
            <Spot key={c.art} id={c.art} at={c.at + 4} left={X0 + i * COL_STEP} top={top} width={ART_SIZE} height={ART_SIZE} phase={(top > splitTop ? 3 + i : i) * 29} amp={3} />
          ))}
        </Clear>

        {/* Measure rather than assume. */}
        <Note at={measureAt} x={X0} y={y(262)}>
          <span style={line(28, INK)}>
            <Mark at={measureAt + 8}>Measure rather than assume.</Mark>
          </span>
        </Note>

        {/* The two speeds, far apart. */}
        <Ink at={feelsAt - 2} dur={16} style={{ left: X0, top: speedY, whiteSpace: "nowrap", ...body(44, true), color: INK }}>
          How fast it feels
        </Ink>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={X0 + 312} x2={X0 + 312 + 396 * apart} y1={speedY + 30} y2={speedY + 30} stroke={INK_SOFT} strokeWidth={2} strokeDasharray="8 8" opacity={apart > 0 ? 1 : 0} />
        </svg>
        <Note at={apartAt + 6} x={X0 + 312} y={speedY - 14} width={396}>
          <div style={{ ...note(23, INK_SOFT), textAlign: "center", whiteSpace: "nowrap" }}>can be far apart</div>
        </Note>
        <Ink at={isAt - 2} dur={16} style={{ left: X0 + 736, top: speedY, whiteSpace: "nowrap", ...body(44, true), color: INK }}>
          How fast it is
        </Ink>
        <Spot id="be-ai-round-speedometer" at={measureAt + 6} left={1440} top={y(330)} width={260} height={259} />

        {/* So time a few tasks both ways: a log with no figures in it. */}
        <Note at={timeAt} x={X0} y={logTop - 84}>
          <span style={{ ...note(28, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Time a few tasks <span style={{ opacity: ease(frame, bothAt - 2, 10) }}>both ways</span>
          </span>
        </Note>
        {[0, 1, 2].map((i) => (
          <Note key={i} at={timeAt + 4 + i * 4} x={X0 + TASK_X + i * TASK_STEP} y={logTop - 34}>
            <span style={{ ...label(21, INK_SOFT), whiteSpace: "nowrap" }}>
              Task <Num>{i + 1}</Num>
            </span>
          </Note>
        ))}
        {["With the assistant", "Without it"].map((row, r) => (
          <React.Fragment key={row}>
            <div style={{ position: "absolute", left: X0, top: logTop + r * logRow, width: (TASK_X + 2 * TASK_STEP + 130) * ease(frame, bothAt - 4 + r * 6, 18), height: 1, background: HAIRLINE }} />
            <Note at={bothAt + r * 6} x={X0} y={logTop + r * logRow + logRow / 2 - 18}>
              <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>{row}</span>
            </Note>
            {[0, 1, 2].map((i) => (
              <Clock key={i} x={X0 + TASK_X + i * TASK_STEP + 6} y={logTop + r * logRow + logRow / 2 - 22} at={bothAt + 4 + r * 6 + i * 4} />
            ))}
          </React.Fragment>
        ))}
      </Drift>
    </AbsoluteFill>
  );
};
