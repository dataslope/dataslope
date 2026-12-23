import React from "react";
import { AbsoluteFill } from "remotion";
import { useLayout } from "../../editorial/layout";
import { BLUE_INK, headline, INK, INK_SOFT, label, note } from "../../editorial/style";
import { ColumnRule, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { KICKER_Y, X0 } from "./kit";
import { Drift, Spot } from "./parts";

/** The rules the unit built, as the lessons' path of normal forms names them. */
const FORMS = [
  { name: "1NF", gist: "One value per cell" },
  { name: "2NF", gist: "The whole key" },
  { name: "3NF", gist: "Nothing but the key" },
] as const;

/**
 * The unit's rule in three lines, and the normal forms the first of them
 * rests on.
 */
export const CloseScene: React.FC = () => {
  const n = useNarration();
  const { y } = useLayout();
  const { durationInFrames } = n;

  const from = n.beat("rule").from;
  const firstAt = n.word("rule", "normalize first");
  const purposeAt = n.word("rule", "denormalize");
  const syncAt = n.word("rule", "keep every copy");
  const formsAt = firstAt + 14;
  const end = n.beat("rule").to;

  const lines = [
    { at: firstAt, lead: "Normalize", turn: "first." },
    { at: purposeAt, lead: "Denormalize", turn: "on purpose." },
    { at: syncAt, lead: "Keep every copy", turn: "in sync." },
  ];

  return (
    <AbsoluteFill>
      {lines.map((l, k) => (
        <Sfx key={k} name="el-pencil" at={l.at} level={-35} />
      ))}
      <Sfx name="el-pop" at={from - 4} level={-31} />
      {/* The video's one bell, in the silence after its last word. */}
      <Sfx name="el-chime" at={end + 8} level={-32} />

      <Ink at={from - 10} dur={14} style={{ left: X0 + 2, top: y(KICKER_Y) }}>
        <span style={label(22, INK_SOFT)}>Normalization</span>
      </Ink>
      <Spot id="db-normalization-drawer" at={from - 4} left={1470} top={y(330)} width={320} height={318} />

      <Drift from={from} to={durationInFrames} amount={0.015} origin="30% 45%">
        {lines.map((l, k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: X0 - 4,
              top: y(270 + k * 116),
              display: "flex",
              gap: "0.24em",
              whiteSpace: "nowrap",
              ...headline(84),
            }}
          >
            <Ink at={l.at - 4} dur={18} style={{ position: "relative" }}>
              {l.lead}
            </Ink>
            <Ink at={l.at + 4} dur={18} style={{ position: "relative", ...headline(84, true), color: INK }}>
              {l.turn}
            </Ink>
          </div>
        ))}

        {/* The rules themselves: the half the unit covered. */}
        {FORMS.map((f, k) => (
          <Ink key={f.name} at={formsAt + k * 6} dur={14} style={{ left: X0 + k * 420, top: y(676), whiteSpace: "nowrap" }}>
            <span style={{ display: "inline-flex", alignItems: "baseline", gap: 12 }}>
              {/* 24px, within 12% of the 22px gist on its line. */}
              <span style={{ ...label(24, BLUE_INK), fontWeight: 500 }}>{f.name}</span>
              <span style={{ ...note(22, INK) }}>{f.gist}</span>
            </span>
          </Ink>
        ))}
        {/* The three side by side take a hairline in each gap, inking in
            with the form to its right: centred between the end of one
            (about 250 and 200px long) and the start of the next. */}
        <ColumnRule x={X0 + 335} top={y(676) + 2} height={30} at={formsAt + 6} />
        <ColumnRule x={X0 + 730} top={y(676) + 2} height={30} at={formsAt + 12} />
      </Drift>
    </AbsoluteFill>
  );
};
