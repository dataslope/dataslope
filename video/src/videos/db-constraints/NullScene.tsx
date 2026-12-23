import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { Entity, useEntityLayout } from "../../editorial/erd";
import { useLayout } from "../../editorial/layout";
import { INK, INK_SOFT, note } from "../../editorial/style";
import { badgeStyle, FigLabel, Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { NOT_NULL } from "./data";
import {
  CARD_Y,
  DbTable,
  ErrorBox,
  FIG_Y,
  Head,
  HEAD_H,
  Kicker,
  MARK_BAD,
  ROW_H,
  RuleTags,
  TABLE_X,
  TABLE_Y,
  tableGeometry,
  X0,
} from "./parts";

/** Null is the absence of a value; zero and the empty string are values.
 *  Null comes first, on "missing", so the scene opens on what it defines. */
const KINDS = [
  { show: "", name: "Null", says: "no value", word: "missing" },
  { show: "0", name: "Zero", says: "a number", word: "zero" },
  { show: "''", name: "Empty string", says: "a string", word: "empty string" },
] as const;
const NULL_KIND = 0;
/** The three cells, spread over the page from the left margin. */
const KIND_W = 480;
const KIND_H = 200;
const KIND_STEP = 612;

/**
 * Part 3: null is no value; must every row know this? A default fills in an
 * omitted status, and NOT NULL refuses a missing email, Postgres's failing
 * row showing the default filled in beside the null.
 */
export const NullScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const open = n.beat("null").from;
  const kindAt = KINDS.map((k) => n.word("null", k.word));
  /** "...no value at all": the two values step back. */
  const noValueAt = n.word("null", "no value");
  const askFrom = n.beat("ask").from;
  const everyColAt = n.word("ask", "every column");
  const everyRowAt = n.word("ask", "every row");
  const knowAt = n.word("ask", "know");
  const statusAt = n.word("default", "status");
  const defaultAt = n.word("default", "default");
  const fallbackAt = n.word("default", "fallback");
  const leaveAt = n.word("default", "Leave");
  const activeAt = n.word("default", "active");
  const noEmailAt = n.word("email", "no email");
  const senseAt = n.word("email", "sense");
  const notNullAt = n.word("email", "not null");
  const insertAt = n.word("email", "insert");
  const withoutAt = n.word("email", "without one");
  const refusedAt = n.word("email", "refused");
  const nowAt = n.word("unique-in", "Now");
  const hasEmailAt = n.word("unique-in", "email");
  const shareAt = n.word("unique-in", "share");

  const card = useEntityLayout({
    x: X0,
    y: y(CARD_Y),
    width: 380,
    text: 24,
    name: "accounts",
    columns: [
      { name: "id", type: "integer", key: "PK" },
      { name: "email", type: "text" },
      { name: "status", type: "text" },
    ],
  });

  const stored = NOT_NULL.rows[0];
  // The first insert names only the email: the status cell arrives empty and
  // the default fills it.
  const omitted = [stored[0], stored[1], ""];
  const rows = [stored, NOT_NULL.failing];
  const g = tableGeometry({ x: TABLE_X, top: y(TABLE_Y), cols: NOT_NULL.cols, rows, headH: h(HEAD_H), rowH: h(ROW_H) });
  const ghost = 1;

  const chipsOut = askFrom - 6;

  return (
    <AbsoluteFill>
      {KINDS.map((k, i) => (
        <Sfx key={k.word} name="el-tap" at={kindAt[i] - 2} level={-29} />
      ))}
      <Sfx name="el-pop" at={everyColAt - 4} level={-30} />
      <Sfx name="el-pencil" at={fallbackAt - 2} level={-33} />
      <Sfx name="el-pencil" at={notNullAt} level={-33} />
      <Sfx name="el-scratch" at={refusedAt + 2} level={-30} />

      <Kicker at={open - 10}>Required or optional</Kicker>
      <Head lead="Null means no value." at={open - 6} out={askFrom - 8} />
      <Head lead="Must every row know this?" at={askFrom + 2} />

      {/* ── Three things that look empty, only one of which is ── */}
      <FigLabel n="6" title="Null, zero and the empty string" at={kindAt[NULL_KIND] - 6} x={X0} y={y(FIG_Y)} out={chipsOut} />
      {KINDS.map((k, i) => {
        const at = kindAt[i] - 4;
        const p = ease(frame, at, 12);
        const o = ease(frame, chipsOut, 12);
        const isNull = i === NULL_KIND;
        const dim = isNull ? 0 : ease(frame, noValueAt, 14) * 0.6;
        if (p <= 0 || o >= 1) return null;
        const x = X0 + i * KIND_STEP;
        return (
          <div
            key={k.word}
            style={{
              position: "absolute",
              left: x,
              top: y(420),
              width: KIND_W,
              opacity: p * (1 - o) * (1 - dim),
              transform: `translateY(${(1 - p) * 14 - o * 16}px)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
            }}
          >
            <div
              style={{
                width: KIND_W,
                height: h(KIND_H),
                boxSizing: "border-box",
                // A value is a filled cell; null is the empty slot, its dashed
                // outline the only thing there.
                border: isNull ? `3px dashed ${INK_SOFT}` : undefined,
                borderRadius: 5,
                background: isNull ? "transparent" : ds("gray", 100),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontSize: 84,
                fontWeight: 500,
                color: INK,
              }}
            >
              {k.show}
            </div>
            <span style={{ ...note(32, isNull ? INK : INK_SOFT), whiteSpace: "nowrap" }}>
              <span style={{ fontWeight: 600 }}>{k.name}:</span> {k.says}
            </span>
          </div>
        );
      })}

      {/* ── The accounts card and its rows ── */}
      <FigLabel n="7" title="A default for status, a required email" at={everyColAt - 6} x={X0} y={y(FIG_Y)} />
      <Entity
        layout={card}
        at={everyColAt - 4}
        marks={{
          id: { at: everyRowAt, out: knowAt + 4 },
          email: frame >= noEmailAt - 2 ? { at: noEmailAt - 2, tone: "warn", out: notNullAt + 10 } : { at: everyRowAt + 5, out: knowAt + 8 },
          status: frame >= statusAt - 2 ? { at: statusAt - 2, out: noEmailAt } : { at: everyRowAt + 10, out: knowAt + 12 },
        }}
      />
      <RuleTags layout={card} row="email" chips={[{ code: "NOT NULL", at: notNullAt - 2, pulses: [refusedAt + 4] }]} />
      <RuleTags
        layout={card}
        row="status"
        chips={[
          { code: "DEFAULT 'active'", at: fallbackAt - 2, pulses: [defaultAt, activeAt] },
        ]}
      />

      <DbTable
        g={g}
        cols={NOT_NULL.cols}
        at={leaveAt - 6}
        numeric={[0]}
        rows={[
          { cells: omitted, at: leaveAt },
          { cells: NOT_NULL.failing, at: insertAt - 2, ghost: true, grow: true, strikeAt: refusedAt + 2, collapseAt: nowAt },
        ]}
        swaps={[{ row: 0, col: 2, at: activeAt - 2, value: stored[2] as string }]}
        marks={[
          { row: 0, col: 2, at: activeAt + 2, out: senseAt },
          { row: ghost, col: 1, at: withoutAt, color: MARK_BAD },
          { row: ghost, col: 2, at: withoutAt + 8 },
          { row: 0, col: 1, at: hasEmailAt },
        ]}
      />
      <ErrorBox
        x={TABLE_X}
        top={g.rowTop(2) + h(36)}
        width={1824 - TABLE_X}
        at={refusedAt}
        message={NOT_NULL.refusal.message}
        detail={NOT_NULL.refusal.detail}
        name="email"
        nameAt={refusedAt + 10}
        dim={nowAt}
      />

      {/* "Could two of them share one?" */}
      <Ink at={shareAt - 6} dur={16} style={{ left: TABLE_X, top: g.rowTop(1) + h(16), display: "flex", gap: 18, alignItems: "center" }}>
        {/* The would-be second email: a gray house badge on a lighter tint,
            in the soft ink, for a value not stored (it was dashed). */}
        <span
          style={{
            ...badgeStyle("gray", 26),
            fontFamily: MONO,
            fontWeight: 500,
            color: INK_SOFT,
            background: "color-mix(in srgb, var(--ds-gray-400) 13%, transparent)",
          }}
        >
          {stored[1]}
        </span>
        <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>twice?</span>
      </Ink>
      <Note at={leaveAt + 10} x={TABLE_X} y={g.top - h(40)} out={senseAt}>
        <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>Status left out</span>
      </Note>
    </AbsoluteFill>
  );
};
