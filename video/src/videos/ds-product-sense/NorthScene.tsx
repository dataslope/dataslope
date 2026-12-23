import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard, Tick } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, BLUE_INK, HIGHLIGHT, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { Clear, Drift, pulse, Strike, X0 } from "./parts";
import { Tag } from "./badges";

const STAR = { top: 330, w: 640, h: 180 };
const CHECKS_X = 900;
/** The row of guardrails, and the step from one to the next. */
const RAIL = { top: 600, pitch: 300 };

/**
 * Questions 1 and 2. The north star as one group of plain text: weekly cooks, people who
 * open a recipe in cooking mode, ticked against the three things a good one
 * does, with total signups struck beside it. Then the guardrails in a row
 * under it: the health checks you refuse to harm, and the one that
 * catches more notifications buying sessions while people quietly leave.
 */
export const NorthScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("north").from;
  const qAt = n.word("north", "Question");
  const textAt = n.word("north", "What is a north-star metric");
  const singleAt = n.word("north", "the single number");
  const pushAt = n.word("north", "every team pushes toward");
  const goodAt = n.word("north-good", "A good one");
  const checks = [
    { text: "Moves before revenue does", at: n.word("north-good", "moves before revenue does") },
    { text: "Reflects real value", at: n.word("north-good", "reflects real value") },
    { text: "The team’s work can move it", at: n.word("north-good", "the team's work can move") },
  ];
  const cooksAt = n.word("north-good", "weekly cooks");
  const modeAt = n.word("north-good", "open a recipe in cooking mode");
  const signupsAt = n.word("north-good", "Total signups is bigger");
  const nothingAt = n.word("north-good", "says nothing about whether anyone cooks");
  const q2At = n.word("guard", "Question two");
  const q2TextAt = n.word("guard", "What are guardrail metrics");
  const healthAt = n.word("guard", "the health checks you refuse to harm");
  const rails = [
    { text: "crash rate", at: n.word("guard", "crash rate") },
    { text: "load time", at: n.word("guard", "load time") },
    { text: "unsubscribes", at: n.word("guard", "unsubscribes") },
    { text: "revenue", at: n.word("guard", "revenue") },
  ];
  const gamedAt = n.word("guard", "can be gamed");
  const sendAt = n.word("guard", "Send more notifications");
  const climbAt = n.word("guard", "sessions climb");
  const leaveAt = n.word("guard", "people quietly leave");
  const proxiesAt = n.word("lead-in", "two ideas about proxies");
  const lieAt = n.word("lead-in", "when they lie");
  const end = n.beat("lead-in").to;

  const out1 = q2At - 4;
  const card = ease(frame, singleAt - 2, 14);
  const named = ease(frame, cooksAt - 2, 12);
  const glow = pulse(frame, proxiesAt, 30);
  // "unsubscribes" is written like the other guardrails, and turns red only
  // when the narration says what it catches.

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={singleAt} level={-32} />
      {checks.map((c) => (
        <Sfx key={c.text} name="el-tap" at={c.at + 2} level={-34} />
      ))}
      <Sfx name="el-pencil" at={cooksAt} level={-34} />
      <Sfx name="el-scratch" at={nothingAt} level={-32} />
      <Sfx name="slide" at={healthAt} level={-32} />
      {rails.map((r) => (
        <Sfx key={r.text} name="el-tap" at={r.at} level={-36} />
      ))}
      <Sfx name="el-pop" at={leaveAt} level={-32} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={1} at={qAt - 4} textAt={textAt - 4} out={out1} size={60}>
          What is a north-star metric, and what makes a good one?
        </QuestionCard>

        <Clear at={lieAt}>
          {/* The north star: a label, the metric large, and what it counts,
              set as one group of plain text; the bridge's pulse lights the
              metric's words. */}
          <div
            style={{
              position: "absolute",
              left: X0,
              top: y(STAR.top),
              width: STAR.w,
              height: h(STAR.h),
              opacity: card,
              transform: `translateY(${(1 - card) * 20}px)`,
            }}
          >
            <div style={{ position: "absolute", left: 0, top: 22, ...label(22, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap" }}>★ north star</div>
            <div style={{ position: "absolute", left: 0, top: 58, ...note(52, INK), fontWeight: 500, whiteSpace: "nowrap", opacity: named }}>
              <span
                style={{
                  padding: "0 10px",
                  margin: "0 -10px",
                  borderRadius: 6,
                  background: glow > 0 ? `color-mix(in srgb, ${HIGHLIGHT} ${glow * 100}%, transparent)` : undefined,
                }}
              >
                Weekly cooks
              </span>
            </div>
            <div style={{ position: "absolute", left: 0, top: 128, ...note(23, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, modeAt, 12) }}>
              People who open a recipe in cooking mode
            </div>
          </div>
          <Note at={pushAt} x={X0} y={y(STAR.top) + h(STAR.h) + h(18)} out={out1}>
            <span style={{ ...note(26, INK_SOFT), whiteSpace: "nowrap" }}>The number every team pushes toward</span>
          </Note>

          {/* What a good one does. */}
          <Note at={goodAt - 2} x={CHECKS_X} y={y(STAR.top)} out={out1}>
            <span style={{ ...note(30, INK), fontWeight: 500, whiteSpace: "nowrap" }}>A good one:</span>
          </Note>
          {checks.map((c, i) => (
            <Note key={c.text} at={c.at - 2} x={CHECKS_X} y={y(STAR.top) + h(64) + i * h(58)} out={out1}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Tick at={c.at + 4} size={30} />
                <span style={{ ...note(29, INK), whiteSpace: "nowrap" }}>{c.text}</span>
              </div>
            </Note>
          ))}

          {/* The bigger number that says nothing. */}
          <Note at={signupsAt - 2} x={X0} y={y(STAR.top) + h(STAR.h) + h(80)} out={out1}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
              <span style={{ ...note(29, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
                <Strike at={nothingAt + 2}>Total signups</Strike>
              </span>
              <span style={{ ...note(27, INK), whiteSpace: "nowrap", opacity: ease(frame, nothingAt, 12) }}>
                bigger, and says nothing about whether anyone cooks
              </span>
            </div>
          </Note>

          {/* ── Question 2: the guardrails under the north star ── */}
          <QuestionCard n={2} at={q2At} textAt={q2TextAt - 2} size={60}>
            What are guardrail metrics, and why do you need them?
          </QuestionCard>
          <Note at={healthAt - 2} x={CHECKS_X} y={y(STAR.top) + h(20)}>
            <span style={{ ...note(30, INK), fontWeight: 500, whiteSpace: "nowrap" }}>Guardrails:</span>
          </Note>
          <Note at={healthAt + 4} x={CHECKS_X} y={y(STAR.top) + h(70)}>
            <span style={{ ...note(27, INK_SOFT), whiteSpace: "nowrap" }}>health checks you refuse to harm on the way</span>
          </Note>
          {rails.map((r, i) => (
            <Tag
              key={r.text}
              x={X0 + i * RAIL.pitch}
              y={y(RAIL.top)}
              at={r.at - 2}
              lit={r.text === "unsubscribes" ? leaveAt + 4 : undefined}
              turn={r.text === "unsubscribes" ? "red" : undefined}
              turnAt={leaveAt}
            >
              {r.text}
            </Tag>
          ))}
          <Note at={gamedAt - 2} x={X0} y={y(RAIL.top) + h(150)}>
            <span style={{ ...note(28, INK), fontWeight: 500, whiteSpace: "nowrap" }}>Almost any single number can be gamed:</span>
          </Note>
          <Note at={sendAt} x={X0 + 600} y={y(RAIL.top) + h(150)}>
            <span style={{ ...note(28, INK), whiteSpace: "nowrap" }}>
              more notifications →{" "}
              <span style={{ color: BLUE_INK, fontWeight: 500, opacity: ease(frame, climbAt, 10) }}>sessions ▲</span>
            </span>
          </Note>
          {/* The guardrail that catches the harm says so right under its name. */}
          <Note at={leaveAt} x={X0 + 2 * RAIL.pitch} y={y(RAIL.top) + h(56)}>
            <span style={{ ...note(28, ACCENT_INK), fontWeight: 500, whiteSpace: "nowrap" }}>people quietly leave ▼</span>
          </Note>
        </Clear>
      </Drift>
    </AbsoluteFill>
  );
};
