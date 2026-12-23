import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { headline } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { SWITCHER, WORDS } from "./data";
import { Bear, Chip, type Col, DataTable, Drift, Mark, tableGeometry } from "./parts";

const TEXT_X = 740;
const COLS: Col[] = [{ name: "customer_id" }, { name: "subscription_id" }, { name: "plan_id" }];

/**
 * The last word of the track: when a number moves, read the rows before you
 * answer. The bear looks into its pot, and the two rows that changed June's
 * explanation stand under the line.
 */
export const CloseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("close").from;
  const movesAt = n.word("close", "when a number moves");
  const readAt = n.word("close", "read the rows");
  const beforeAt = n.word("close", "before you answer");
  const end = n.beat("close").to;

  const { old, new: now, customer } = SWITCHER;
  const rows = [
    [String(customer), String(old.id), old.plan],
    [String(customer), String(now.id), now.plan],
  ];
  const g = tableGeometry({ x: TEXT_X + 4, top: y(676), cols: COLS, rows, headH: h(46), rowH: h(58), bodySize: 27, headSize: 22, pad: 22 });

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={from + 2} level={-32} />
      <Sfx name="el-pencil" at={readAt} level={-34} />
      <Sfx name="el-chime" at={beforeAt + 14} level={-33} />

      <Drift from={from} to={end + 80} scale={0.02}>
        <Bear at={from + 2} left={150} top={y(318)} width={455} />
        <div style={{ position: "absolute", left: TEXT_X, top: y(286), ...headline(88) }}>
          <Ink at={movesAt - 2} dur={20} style={{ left: 0, top: 0, whiteSpace: "nowrap" }}>
            When a number moves,
          </Ink>
          <Ink at={readAt - 2} dur={20} style={{ left: 0, top: h(108), whiteSpace: "nowrap" }}>
            <Mark at={readAt + 6}>read the rows</Mark>
          </Ink>
          <Ink at={beforeAt - 2} dur={20} style={{ left: 0, top: h(216), whiteSpace: "nowrap" }}>
            before you answer.
          </Ink>
        </div>
        <DataTable g={g} cols={COLS} at={readAt + 4} rows={rows.map((cells, i) => ({ cells, at: readAt + 10 + i * 6 }))} />
        {[
          { what: WORDS.stopped, tone: "red" as const },
          { what: WORDS.started, tone: "blue" as const },
        ].map((r, i) => (
          <div key={r.what} style={{ position: "absolute", left: g.right + 24, top: g.rowMid(i) - 19, opacity: ease(frame, readAt + 16 + i * 6, 10) }}>
            <Chip tone={r.tone}>{r.what}</Chip>
          </div>
        ))}
      </Drift>
    </AbsoluteFill>
  );
};
