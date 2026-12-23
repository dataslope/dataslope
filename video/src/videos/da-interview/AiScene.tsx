import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, INK, TABULAR, note } from "../../editorial/style";
import { badgeStyle, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { Listing, listingHeight, MARK_BAD, MARK_OK } from "../da-sql/parts";
import { PAIR } from "./data";
import { Drift, Headline, Hero, Kicker, Mark, OK_INK, X0 } from "./parts";

const TOP = 300;
const SIZE = 22;
const LIST_W = 880;
const LIST_GAP = 28;
/** The totals and what each query keeps, right of its listing. */
const NOTE_X = X0 + LIST_W + 34;
const ROUNDS_Y = 790;

/**
 * Why checking is part of the interview: Part 8's January query, typed as an
 * assistant would write it, and under it the one that is right, the same but
 * for the last line, which is lit in both. "Is it right?" is answered by
 * their totals. Then the rule, which differs from round to round, as two gray
 * badges (neither one is the right answer), and the advice that covers both.
 * The owl is Part 8's hero.
 */
export const AiScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("ai").from;
  const writeAt = n.word("ai", "a plausible query");
  const wrongAt = n.word("ai", "a wrong one");
  const looksAt = n.word("ai", "looks just like");
  const askedAt = n.word("ai", "is it right");
  const roundsAt = n.word("ai-rounds", "Some coding rounds");
  const banAt = n.word("ai-rounds", "others ban it");
  const practiceAt = n.word("ai-rounds", "practice without one");
  const askAt = n.word("ai-rounds", "ask the recruiter");
  const end = n.beat("ai-rounds").to;

  const listH = listingHeight(PAIR.wrong.lines.length, SIZE);
  const last = PAIR.wrong.lines.length - 1;
  const rows = [
    { ...PAIR.wrong, at: writeAt - 6, mark: MARK_BAD, ink: ACCENT_INK, keeps: "stops as January 31 begins" },
    { ...PAIR.right, at: wrongAt - 6, mark: MARK_OK, ink: OK_INK, keeps: "all of January" },
  ].map((r, i) => ({ ...r, top: y(TOP) + i * (listH + h(LIST_GAP)) }));
  const roundsY = y(ROUNDS_Y);

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={writeAt} level={-34} />
      <Sfx name="el-pencil" at={looksAt} level={-34} />
      <Sfx name="el-scratch" at={askedAt + 4} level={-32} />
      <Sfx name="el-pop" at={banAt + 2} level={-32} />

      <Drift from={from} to={end + 40}>
        <Kicker at={from}>Checking a query</Kicker>
        <Headline lead="A wrong query" turn="looks just like a right one." at={from + 2} turnAt={looksAt - 2} size={64} />

        <Hero video="da-ai-assisted" id="da-ai-assisted-owl" at={from + 10} left={1440} top={y(300)} width={380} height={380} />

        {rows.map((r) => (
          <React.Fragment key={r.keeps}>
            <Listing
              lines={r.lines}
              x={X0}
              top={r.top}
              width={LIST_W}
              size={SIZE}
              at={r.at}
              // The one line that differs: first lit alike, as it is said to
              // look the same, then in its verdict's color.
              marks={[
                { line: last, at: looksAt, out: askedAt + 2 },
                { line: last, at: askedAt + 4, color: r.mark },
              ]}
            />
            <Note at={askedAt + 6} x={NOTE_X} y={r.top + listH / 2 - 44}>
              <div style={{ ...note(38, r.ink), fontWeight: 500, whiteSpace: "nowrap", ...TABULAR }}>{r.total}</div>
              <div style={{ ...note(24, INK), marginTop: 6, whiteSpace: "nowrap" }}>{r.keeps}</div>
            </Note>
          </React.Fragment>
        ))}

        {/* ── The rule of each round ── */}
        <Note at={roundsAt - 2} x={X0} y={roundsY}>
          <span style={{ ...note(28, INK), whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: 16 }}>
            An assistant in a coding round:
            {[
              { text: "allowed in some", at: roundsAt + 6 },
              { text: "banned in others", at: banAt },
            ].map((b) => (
              <span key={b.text} style={{ ...badgeStyle("gray", 28), opacity: ease(frame, b.at - 2, 12) }}>
                {b.text}
              </span>
            ))}
          </span>
        </Note>
        <div style={{ position: "absolute", left: X0, top: roundsY + h(84), ...note(32, INK), whiteSpace: "nowrap" }}>
          <span style={{ opacity: ease(frame, practiceAt - 2, 12) }}>Practice without one</span>
          <span style={{ opacity: ease(frame, askAt - 2, 12) }}>
            , and{" "}
            <Mark at={askAt + 2}>ask the recruiter about each round</Mark>
          </span>
        </div>
      </Drift>
    </AbsoluteFill>
  );
};
