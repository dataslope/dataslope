import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { during, ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { HAIRLINE, HIGHLIGHT, INK, INK_SOFT, label, note } from "../../editorial/style";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { partOf } from "./data";
import { Drift, Flow, Headline, Kicker, Mark, Spot } from "./parts";

/** The fork: the coding round's heading at the top centre, and the two
 *  columns it splits into, each centred under its head. Layout units for
 *  positions (through y()), px across. Every group on this page is plain
 *  text held together by spacing: no cards, boxes or pills. */
const ROOT_Y = 288;
/** The heading's line, in px: the fork starts under it. */
const ROOT_LINE = 46;
const FORK_Y = 376;
/** The advice on the heading's line, clear of its right end. */
const ADVICE_X = 1130;
const HEAD_Y = 432;
const CAPTION_Y = 480;
const COL_L = 120;
const COL_W = 760;
const COL_GAP = 160;
const colX = (c: number) => COL_L + c * (COL_W + COL_GAP);
const colCx = (c: number) => colX(c) + COL_W / 2;
/** The formats under each head, one centred line each. */
const ROWS_Y = 580;
const ROW_STEP = 78;
/** The take-home, under the fork once the formats go: its envelope (1024 by
 *  868, the scene's one spot, 240 by 203) and its two lines (about 520px at
 *  30px), 80px apart, the pair centred on the page under the fork's stem. */
const PANEL_Y = 590;
const ENVELOPE_W = 240;
const ENVELOPE_H = 203;
const TAKE_GAP = 80;
const TAKE_W = 520;
const ENVELOPE_X = 960 - (ENVELOPE_W + TAKE_GAP + TAKE_W) / 2;
const TAKE_X = ENVELOPE_X + ENVELOPE_W + TAKE_GAP;
/** What a live round asks: three equal columns of text under the fork, a
 *  hairline before the second and the third. */
const MOVED_R = 1800;
/** How far the three blocks, and the LLM row under them, sit below the
 *  sentence that introduces them, in px. */
const MOVED_DROP = 88;
const LLM_DROP = 236;

/** A format, and the part that answers it where one does. */
type Format = { text: string; at: number; part?: number };

/** One kind of round, as a centred line of text under its column's head.
 *  Formats, not companies, so the video does not date. Neutral ink in both
 *  columns: neither kind of round is the right answer, so neither is green
 *  or red. */
const FormatRow: React.FC<{ c: number; i: number; format: Format; out: number }> = ({ c, i, format, out }) => {
  const frame = useCurrentFrame();
  const { y, h } = useLayout();
  const p = ease(frame, format.at - 2, 14) * (1 - ease(frame, out, 12));
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: colX(c),
        top: y(ROWS_Y) + i * h(ROW_STEP),
        width: COL_W,
        textAlign: "center",
        ...note(30, INK),
        whiteSpace: "nowrap",
        opacity: p,
        transform: `translateY(${(1 - p) * 12}px)`,
      }}
    >
      {format.text}
      {/* The part that answers this format, a tag set apart from the line
          (40px, so it reads as a label rather than a word in another
          size), in the style the three live rounds' blocks use. */}
      {format.part ? (
        <span style={{ ...label(22, INK_SOFT), marginLeft: 40, opacity: ease(frame, format.at + 12, 12) }}>Part {format.part}</span>
      ) : null}
    </div>
  );
};

/** One of the three things a live round asks: its name and the part that
 *  answers it, as a block of text in the row's flow. It holds its place
 *  before it inks, so the row never reflows. */
const Moved: React.FC<{ at: number; title: string; part: React.ReactNode; first?: boolean }> = ({ at, title, part, first }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at - 2, 14);
  return (
    <div style={{ flex: 1, paddingLeft: first ? 0 : 40, opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ ...note(30, INK), fontWeight: 500, whiteSpace: "nowrap" }}>{title}</div>
      <div style={{ ...label(22, INK_SOFT), marginTop: 10, whiteSpace: "nowrap", opacity: ease(frame, at + 12, 12) }}>{part}</div>
    </div>
  );
};

/** A vertical hairline between two side-by-side columns, as tall as their
 *  text, inking in with the column to its right. */
const Divider: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  return <div style={{ width: 1, alignSelf: "stretch", background: HAIRLINE, opacity: ease(frame, at - 2, 14) }} />;
};

/**
 * The coding round, answering the AI page's "How have coding interviews
 * changed since AI assistants became standard?". The round as one
 * heading that forks into two columns, AI allowed and AI banned, each filling
 * with the two formats the page's table describes as they are said (formats,
 * not companies, so the video does not date), each allowed one with the part
 * that answers it (Part 9 the multi-file project, Part 7 the code
 * comprehension round). Then, under the fork, why: a take-home an assistant
 * finishes unseen, its envelope (the scene's one spot) fading; then the live
 * rounds, where the interviewer watches you reason, three things they ask
 * with the parts that answer them, and the four LLM topics system design
 * also takes in. "Ask the recruiter" is written beside the round at the end,
 * algorithm practice under the banned head and practising with the assistant
 * under the allowed one. The fork recedes while the take-home is up under it.
 */
export const AiScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("ai").from;
  const roundAt = n.word("ai", "The coding round");
  const splitAt = n.word("ai", "two kinds");
  const someAt = n.word("ai-allowed", "Some rounds hand you");
  const gradeAt = n.word("ai-allowed", "grade how you drive");
  const othersAt = n.word("ai-banned", "Others ban assistants");
  const whyFrom = n.beat("ai-why").from;
  const finishAt = n.word("ai-why", "an assistant can finish");
  const takeAt = n.word("ai-why", "a take-home");
  const unseenAt = n.word("ai-why", "nobody sees how");
  const movedFrom = n.beat("ai-moved").from;
  const movedAt = n.word("ai-moved", "live rounds matter");
  const watchAt = n.word("ai-moved", "watches you reason");
  const extendAt = n.word("ai-moved", "extending a project");
  const readAt = n.word("ai-moved", "debugging unfamiliar code");
  const designAt = n.word("ai-moved", "defending a design");
  const llmAt = n.word("ai-llm", "System design also takes in");
  const llmTopics = [
    { text: "streaming", at: n.word("ai-llm", "streaming") },
    { text: "retries", at: n.word("ai-llm", "retries") },
    { text: "cost in tokens", at: n.word("ai-llm", "cost measured in tokens") },
    { text: "prompt injection", at: n.word("ai-llm", "prompt injection") },
  ];
  const askAt = n.word("ai-ask", "Ask the recruiter");
  const roundByRoundAt = n.word("ai-ask", "round by round");
  const practiceAt = n.word("ai-ask-practice", "Algorithm practice still matters");
  const drivingAt = n.word("ai-ask-practice", "practise driving and checking the assistant");
  const end = n.beat("ai-ask-practice").to;

  const allowed: Format[] = [
    {
      text: "Extend a multi-file project, assistant built in",
      at: n.word("ai-allowed-who", "an hour extending a multi-file project"),
      part: partOf("be-ai-round"),
    },
    {
      text: "Read, debug and speed up unfamiliar code",
      at: n.word("ai-allowed-who", "unfamiliar code to read, debug and speed up"),
      part: partOf("be-code-review"),
    },
  ];
  const banned: Format[] = [
    { text: "Unapproved AI can disqualify you", at: n.word("ai-banned-rule", "Using one without permission") },
    { text: "Some rounds are in person", at: n.word("ai-banned-rule", "some of these rounds are in person") },
  ];

  // The formats give way to the take-home, and that to the live rounds, each
  // in the pause before its beat.
  const cardsOut = whyFrom - 10;
  const panel = during(frame, finishAt - 4, movedFrom - 6, 10);

  const rootTop = y(ROOT_Y);
  const rootBottom = rootTop + ROOT_LINE;
  const forkY = y(FORK_Y);
  const headTop = y(HEAD_Y);
  const fork = (c: number): [number, number][] => [
    [960, rootBottom + 8],
    [960, forkY],
    [colCx(c), forkY],
    // The arrowheads stop a clear 14px above the two heads.
    [colCx(c), headTop - 14],
  ];
  const headIn = (at: number) => ease(frame, at - 2, 12);
  // The fork recedes while the take-home is up under it, so it does not read
  // as belonging to the head above it, and returns with the live rounds.
  const recede = 1 - 0.6 * panel;
  const moved = ease(frame, movedAt - 2, 12);
  const panelTop = y(PANEL_Y);

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={roundAt} level={-31} />
      <Sfx name="el-pencil" at={splitAt} level={-35} />
      {[...allowed, ...banned].map((f) => (
        <Sfx key={f.text} name="el-tap" at={f.at} level={-33} />
      ))}
      <Sfx name="el-pop" at={takeAt} level={-30} />
      {[extendAt, readAt, designAt].map((at) => (
        <Sfx key={at} name="el-tap" at={at} level={-32} />
      ))}
      {llmTopics.map((c) => (
        <Sfx key={c.text} name="el-tap" at={c.at} level={-35} />
      ))}
      <Sfx name="el-pencil" at={roundByRoundAt} level={-35} />

      <Drift from={from} to={end + 40} scale={0.015}>
        <Kicker at={from}>The coding round</Kicker>
        <Headline lead="One round," turn="two kinds." at={roundAt} turnAt={splitAt} size={62} />

        {/* The coding round, a plain heading, then the fork into its two
            kinds. */}
        <div
          style={{
            position: "absolute",
            left: 960 - 300,
            width: 600,
            top: rootTop,
            height: ROOT_LINE,
            textAlign: "center",
            ...note(36, INK),
            fontWeight: 500,
            lineHeight: `${ROOT_LINE}px`,
            opacity: ease(frame, roundAt - 2, 12),
          }}
        >
          Coding round
        </div>
        <Flow points={fork(0)} at={splitAt} dur={16} color={INK_SOFT} width={2} />
        <Flow points={fork(1)} at={splitAt} dur={16} color={INK_SOFT} width={2} />
        {/* Both kinds are named as the round splits, where the two arrows
            land, so neither arrow points at an empty page while the first
            column fills. */}
        {[
          { c: 0, text: "AI allowed", at: splitAt + 14, read: during(frame, someAt - 2, othersAt - 4, 10) },
          { c: 1, text: "AI banned", at: splitAt + 18, read: during(frame, othersAt - 2, cardsOut, 10) },
        ].map((head) => (
          <div
            key={head.text}
            style={{
              position: "absolute",
              left: colX(head.c),
              width: COL_W,
              top: headTop,
              textAlign: "center",
              ...note(34, INK),
              fontWeight: 500,
              opacity: headIn(head.at) * recede,
              transform: `translateY(${(1 - headIn(head.at)) * 8}px)`,
            }}
          >
            {/* The kind being read carries the highlighter, its words given
                back as margin so the page does not shift. */}
            <span
              style={{
                padding: "2px 12px 3px",
                margin: "0 -12px",
                borderRadius: 8,
                background: `color-mix(in srgb, ${HIGHLIGHT} ${Math.round(head.read * 100)}%, transparent)`,
              }}
            >
              {head.text}
            </span>
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            left: colX(0),
            width: COL_W,
            top: y(CAPTION_Y),
            textAlign: "center",
            ...note(22, INK_SOFT),
            opacity: ease(frame, gradeAt - 2, 12) * recede * (1 - ease(frame, drivingAt - 2, 10)),
          }}
        >
          Graded on how you drive and check it
        </div>
        {/* How to prepare for it, in its place, as the banned side's
            caption says how to prepare for that one. */}
        <div
          style={{
            position: "absolute",
            left: colX(0),
            width: COL_W,
            top: y(CAPTION_Y),
            textAlign: "center",
            ...note(22, INK_SOFT),
            opacity: ease(frame, drivingAt + 4, 12),
          }}
        >
          Practice driving and checking the assistant: <span style={label(22, INK_SOFT)}>Part {partOf("be-ai-round")}</span>
        </div>
        <div
          style={{
            position: "absolute",
            left: colX(1),
            width: COL_W,
            top: y(CAPTION_Y),
            textAlign: "center",
            ...note(22, INK_SOFT),
            opacity: ease(frame, practiceAt - 2, 12) * recede,
          }}
        >
          Algorithm practice still matters: <span style={label(22, INK_SOFT)}>Part {partOf("be-algorithms")}</span>
        </div>
        {allowed.map((f, i) => (
          <FormatRow key={f.text} c={0} i={i} format={f} out={cardsOut} />
        ))}
        {banned.map((f, i) => (
          <FormatRow key={f.text} c={1} i={i} format={f} out={cardsOut} />
        ))}

        {/* Why: the take-home an assistant finishes unseen, its envelope
            fading as "nobody sees how" is said, and gone before the live
            rounds come in under the fork. */}
        <Spot
          id="be-interview-envelope"
          at={takeAt}
          out={movedFrom - 18}
          dim={unseenAt}
          dimBy={0.5}
          left={ENVELOPE_X}
          top={panelTop + 30}
          width={ENVELOPE_W}
          height={ENVELOPE_H}
          phase={20}
          amp={3}
        />
        {/* Level with the middle of the envelope. The online test is the
            page's other format ("take-home projects and automated code
            tests"), carried on screen only; the narration names the
            take-home. */}
        <div style={{ position: "absolute", left: TAKE_X, top: panelTop + 30 + ENVELOPE_H / 2 - 48, opacity: panel }}>
          <div style={{ ...note(30, INK), whiteSpace: "nowrap", opacity: ease(frame, finishAt - 2, 12) }}>An assistant can finish a take-home</div>
          <div style={{ ...note(30, INK), marginTop: 12, whiteSpace: "nowrap" }}>
            <span style={{ opacity: ease(frame, takeAt + 10, 12) }}>or an online test,</span>{" "}
            <span style={{ opacity: ease(frame, unseenAt - 2, 12) }}>
              and <Mark at={unseenAt + 2}>nobody sees how.</Mark>
            </span>
          </div>
        </div>

        {/* The live rounds: three things they ask, each with the part that
            answers it, and the LLM topics design also takes in. */}
        <div style={{ position: "absolute", left: COL_L, top: panelTop, ...note(32, INK), whiteSpace: "nowrap", opacity: moved }}>
          In a live round, the interviewer <Mark at={watchAt + 2}>watches you reason</Mark>
        </div>
        <div
          style={{
            position: "absolute",
            left: COL_L,
            width: MOVED_R - COL_L,
            top: y(PANEL_Y) + MOVED_DROP,
            display: "flex",
            alignItems: "stretch",
          }}
        >
          <Moved first at={extendAt} title="Extend a project" part={<>Part {partOf("be-ai-round")}</>} />
          <Divider at={readAt} />
          <Moved at={readAt} title="Debug unfamiliar code" part={<>Part {partOf("be-code-review")}</>} />
          <Divider at={designAt} />
          <Moved
            at={designAt}
            title="Defend a design"
            part={
              <>
                Parts {partOf("be-system-design")} and {partOf("be-scaling")}
              </>
            }
          />
        </div>
        {/* What system design also takes in: one line of words under the
            three blocks, its topics joined by middle dots, all at one size. */}
        <div
          style={{
            position: "absolute",
            left: COL_L,
            top: y(PANEL_Y) + LLM_DROP,
            ...note(26, INK),
            whiteSpace: "nowrap",
            opacity: ease(frame, llmAt - 2, 12),
          }}
        >
          System design also takes in features that call an LLM:{" "}
          {llmTopics.map((t, k) => (
            <span key={t.text} style={{ fontWeight: 500, opacity: ease(frame, t.at - 2, 10) }}>
              {k ? <span style={{ fontWeight: 500, color: INK_SOFT }}> · </span> : null}
              {t.text}
            </span>
          ))}
          <span style={{ ...label(26, INK_SOFT), marginLeft: 22, opacity: ease(frame, llmTopics[3].at + 12, 12) }}>
            Part {partOf("be-ai-round")}
          </span>
        </div>

        {/* The advice, beside the round it is about, above the split: on
            the heads' line it would read as a third kind. */}
        <div
          style={{
            position: "absolute",
            left: ADVICE_X,
            // On the heading's baseline, which its larger type sets lower.
            top: rootTop + 3,
            ...note(28, INK),
            lineHeight: `${ROOT_LINE}px`,
            whiteSpace: "nowrap",
            opacity: ease(frame, askAt - 2, 12),
          }}
        >
          <Mark at={roundByRoundAt}>Ask the recruiter, for every round</Mark>
        </div>
      </Drift>
    </AbsoluteFill>
  );
};
