import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Badge, type BadgeTone, badgeStyle, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { BAD, DATA, DATA_LIGHT, Drift, Mark, MARK_BAD, X0 } from "./parts";

const COL = [X0, 1000];
const ROW = [330, 610];
const PANEL_W = 800;

/** A panel's numbered title. */
const Title: React.FC<{ n: number; x: number; y: number; at: number; children: React.ReactNode }> = ({ n, x, y, at, children }) => (
  <Note at={at} x={x} y={y}>
    <span style={{ ...note(29, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
      <span style={{ ...note(29, INK_SOFT), fontWeight: 500, marginRight: 14 }}>{n}</span>
      {children}
    </span>
  </Note>
);

/** This scene's badges' top and bottom padding: 0.42em, against the house
 *  badge's 0.21em (0.32em until the owner, 2026-11-13: "add slight more
 *  vertical padding to the badges"). */
const PAD_Y = (size: number) => Math.round(size * 0.42);

/** A rounded tag on the page: a session, an arm, an output. The house
 *  badge (a light tint of its hue, in that hue's ink, no border, its own
 *  padding) at a width of its own, which grows in as it inks. */
const Tag: React.FC<{ x: number; y: number; w: number; at: number; tone: BadgeTone; children?: React.ReactNode }> = ({
  x,
  y,
  w,
  at: from,
  tone,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame, from, 12);
  if (p <= 0) return null;
  return (
    <div
      style={{
        ...label(22),
        ...badgeStyle(tone, 22),
        // A little more air top and bottom than the house badge (the owner,
        // 2026-11-11).
        padding: `${PAD_Y(22)}px ${Math.round(22 * 0.55)}px`,
        position: "absolute",
        left: x,
        // Its own padding, centred where the 46px box's middle was.
        top: y + Math.round((46 - (22 * 1.15 + 2 * PAD_Y(22))) / 2),
        width: w * (0.5 + 0.5 * p),
        boxSizing: "border-box",
        textAlign: "center",
        overflow: "hidden",
        opacity: p,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Question 5. The usual A/B machinery with four adjustments, one panel each,
 * each drawn as a mechanism: one user's sessions all landing in the same arm;
 * one input fanning out into outputs of different lengths; a test whose model
 * is updated under the same name halfway through, with the version logged on
 * every request; and the guardrails, ending on the warning that better but
 * twice as slow can still lose.
 */
export const AbScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("ab").from;
  const qAt = n.word("ab", "Question");
  const textAt = n.word("ab", "How do you A B test");
  const fourAt = n.word("ab", "four adjustments");
  const userAt = n.word("ab", "Randomize by user");
  const stickyAt = n.word("ab", "keep it sticky across sessions");
  const bothAt = n.word("ab", "nobody sees both arms");
  const varianceAt = n.word("ab", "Expect more variance");
  const outputsAt = n.word("ab", "different outputs");
  const distAt = n.word("ab", "the treatment is a distribution");
  const sizeAt = n.word("ab", "Size the test");
  const aaAt = n.word("ab", "both arms identical");
  const pilotAt = n.word("ab", "from a pilot");
  const pinAt = n.word("ab-pin", "Pin the model version");
  const updateAt = n.word("ab-pin", "update a model under the same name");
  const halfAt = n.word("ab-pin", "the treatment changes halfway through");
  const logAt = n.word("ab-pin", "Log the version on every request");
  const guardAt = n.word("ab-pin", "add guardrails");
  const guards = [
    { text: "latency, p95", at: n.word("ab-pin", "latency at the ninety-fifth percentile"), w: 0 },
    { text: "cost per active user", at: n.word("ab-pin", "cost per active user"), w: 1 },
    { text: "refusals", at: n.word("ab-pin", "refusals"), w: 2 },
    { text: "hand-offs to a human", at: n.word("ab-pin", "hand-offs to a human"), w: 3 },
  ];
  const slowAt = n.word("ab-pin", "Better but twice as slow");
  const lossAt = n.word("ab-pin", "can still be a loss");
  const nextAt = n.word("prev-in", "the model as the measuring tool");
  const end = n.beat("prev-in").to;

  // Panel 3's timeline: a test from start to end, the model updated midway.
  const TL = { x0: COL[0] + 40, x1: COL[0] + 700, y: y(ROW[1]) + 132 };
  const run = ease(frame, pinAt, 30);
  const mid = (TL.x0 + TL.x1) / 2;
  const changed = ease(frame, updateAt + 6, 12);
  const ticks = Array.from({ length: 12 }, (_, i) => TL.x0 + 20 + (i * (TL.x1 - TL.x0 - 40)) / 11);

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={userAt} level={-34} />
      <Sfx name="el-tap" at={varianceAt} level={-34} />
      <Sfx name="el-sprinkle" at={outputsAt} level={-36} />
      <Sfx name="el-tap" at={pinAt} level={-34} />
      <Sfx name="el-scratch" at={updateAt + 8} level={-32} />
      <Sfx name="el-pencil" at={logAt + 4} level={-36} />
      {guards.map((g) => (
        <Sfx key={g.text} name="el-pop" at={g.at} level={-36} />
      ))}

      <Drift from={from} to={end + 40}>
        <QuestionCard n={5} at={qAt - 4} textAt={textAt - 4} size={60}>
          How do you A/B test an LLM feature?
        </QuestionCard>
        <Note at={fourAt - 4} x={X0} y={y(250)}>
          <span style={{ ...note(26, INK_SOFT), whiteSpace: "nowrap" }}>
            The usual machinery, with <Mark at={fourAt + 4}>four adjustments</Mark>
          </span>
        </Note>

        {/* 1. Sticky by user. */}
        <Title n={1} x={COL[0]} y={y(ROW[0])} at={userAt - 2}>
          Randomize by user, and keep it sticky
        </Title>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: ease(frame, userAt, 12) }}>
          {/* One user: a head, and shoulders wider than it. */}
          <circle cx={COL[0] + 40} cy={y(ROW[0]) + 95} r={15} fill={INK} />
          <path
            d={`M ${COL[0] + 10} ${y(ROW[0]) + 146} V ${y(ROW[0]) + 138} A 22 22 0 0 1 ${COL[0] + 32} ${y(ROW[0]) + 116} H ${COL[0] + 48} A 22 22 0 0 1 ${COL[0] + 70} ${y(ROW[0]) + 138} V ${y(ROW[0]) + 146} Z`}
            fill={INK}
          />
        </svg>
        {[0, 1, 2].map((k) => (
          <Tag key={k} x={COL[0] + 110 + k * 170} y={y(ROW[0]) + 94} w={150} at={stickyAt + k * 4} tone="green">
            session {k + 1}: B
          </Tag>
        ))}
        <Note at={bothAt} x={COL[0] + 110} y={y(ROW[0]) + 160}>
          <span style={{ ...note(24, INK), fontWeight: 500, whiteSpace: "nowrap" }}>Nobody sees both arms</span>
        </Note>

        {/* 2. More variance. */}
        <Title n={2} x={COL[1]} y={y(ROW[0])} at={varianceAt - 2}>
          Expect more variance
        </Title>
        <Tag x={COL[1]} y={y(ROW[0]) + 118} w={150} at={varianceAt + 2} tone="blue">
          same input
        </Tag>
        {/* One input, three outputs: a line to each, at its badge's middle. */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[0, 1, 2].map((k) => {
            const p = ease(frame, outputsAt - 4 + k * 4, 10);
            const [x0, y0] = [COL[1] + 158, y(ROW[0]) + 141];
            const [x1, y1] = [COL[1] + 222, y(ROW[0]) + 87 + k * 54];
            return p > 0 ? <line key={k} x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={INK_SOFT} strokeWidth={2} strokeLinecap="round" /> : null;
          })}
        </svg>
        {[250, 150, 310].map((w, k) => (
          <Tag key={k} x={COL[1] + 230} y={y(ROW[0]) + 64 + k * 54} w={w} at={outputsAt + k * 4} tone="blue">
            output {k + 1}
          </Tag>
        ))}
        <Note at={distAt} x={COL[1] + 574} y={y(ROW[0]) + 106}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <Mark at={distAt + 6}>
              The treatment is
              <br />a distribution
            </Mark>
          </span>
        </Note>
        <Note at={sizeAt} x={COL[1]} y={y(ROW[0]) + 236}>
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>
            Size it from an A/A test
            <span style={{ opacity: ease(frame, aaAt - 2, 10) }}> (both arms identical)</span>
            <span style={{ opacity: ease(frame, pilotAt - 2, 10) }}>, or a pilot</span>
          </span>
        </Note>

        {/* 3. Pin the version. */}
        <Title n={3} x={COL[0]} y={y(ROW[1])} at={pinAt - 2}>
          Pin the model version
        </Title>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={TL.x0} x2={TL.x0 + (TL.x1 - TL.x0) * run} y1={TL.y} y2={TL.y} stroke={INK} strokeWidth={2} />
          {run > 0 ? (
            <rect x={TL.x0} y={TL.y - 22} width={(mid - TL.x0) * Math.min(1, run * 2)} height={16} rx={4} fill={DATA_LIGHT} />
          ) : null}
          {changed > 0 ? (
            <>
              <rect x={mid} y={TL.y - 22} width={(TL.x1 - mid) * changed} height={16} rx={4} fill={BAD} opacity={0.75} />
              <line x1={mid} x2={mid} y1={TL.y - 40} y2={TL.y + 14} stroke={ACCENT} strokeWidth={3} strokeDasharray="5 5" opacity={changed} />
            </>
          ) : null}
          {ticks.map((tx, i) => {
            const p = ease(frame, logAt + i * 1.5, 8);
            if (p <= 0) return null;
            return <circle key={i} cx={tx} cy={TL.y + 30} r={8 * p} fill={tx < mid ? DATA : BAD} />;
          })}
        </svg>
        <Note at={pinAt + 4} x={TL.x0} y={TL.y - 82}>
          <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>The test, start to finish, one model name</span>
        </Note>
        <Note at={updateAt + 6} x={mid + 12} y={TL.y - 54} from="right">
          <span style={{ ...label(22, ACCENT_INK), fontWeight: 500, whiteSpace: "nowrap" }}>updated under the same name</span>
        </Note>
        <Note at={halfAt} x={TL.x0} y={TL.y + 50}>
          <span style={{ ...note(22, INK), whiteSpace: "nowrap" }}>The treatment changes halfway through</span>
        </Note>
        <Note at={logAt + 6} x={TL.x0} y={TL.y + 86}>
          <span style={{ ...note(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            <Mark at={logAt + 10}>Log the version on every request</Mark>
          </span>
        </Note>

        {/* 4. Guardrails. */}
        <Title n={4} x={COL[1]} y={y(ROW[1])} at={guardAt - 2}>
          Add guardrails
        </Title>
        {/* The guardrails as blue house badges, two to a row, a little wider
            at the ends than the house badge (the owner, 2026-11-13: "in the
            blue badges for 'Add guardrails', add slight more horizontal
            padding too"). */}
        {guards.map((g) => (
          <Note key={g.text} at={g.at - 2} x={COL[1] + (g.w % 2) * 330} y={y(ROW[1]) + 77 + Math.floor(g.w / 2) * 64} from="up">
            <span style={note(23)}>
              <Badge tone="blue" size={23} style={{ padding: `${PAD_Y(23)}px ${Math.round(23 * 0.8)}px` }}>
                {g.text}
              </Badge>
            </span>
          </Note>
        ))}
        <Note at={slowAt} x={COL[1]} y={y(ROW[1]) + 210}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            Better but twice as slow{" "}
            <span style={{ opacity: ease(frame, lossAt - 2, 10) }}>
              <Mark at={lossAt + 4} color={MARK_BAD}>
                can still be a loss
              </Mark>
            </span>
          </span>
        </Note>

        <Note at={nextAt - 4} x={COL[1]} y={y(ROW[1]) + 266}>
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap", maxWidth: PANEL_W }}>
            Next: the model as the measuring tool
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
