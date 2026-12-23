import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { HAIRLINE, INK, INK_SOFT, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { inkOf } from "../../theme/brand";
import { Box, Drift, READ, X0 } from "./parts";

/** The three things to ask, down the left; the three warehouses across. */
const COL_X = [560, 1010, 1450];
const RIGHT = 1800;
const NAME_Y = 312;
/** Each row's top, and the line of type its cells start on. */
const ROWS = { compute: 366, data: 566, meter: 696 };
const RULE_GAP = 22;
const FIG_H = 104;
const CELL_STEP = 34;
const END_Y = 806;

/** One cell's lines, inking in together. */
const Cell: React.FC<{ x: number; top: number; at: number; step: number; lines: readonly React.ReactNode[] }> = ({ x, top, at, step, lines }) => (
  <>
    {lines.map((l, i) => (
      <Note key={i} at={at + i * 3} x={x} y={top + i * step}>
        <span style={{ ...note(23, INK), whiteSpace: "nowrap" }}>{l}</span>
      </Note>
    ))}
  </>
);

/** A hairline across the table, drawn from the left. */
const Rule: React.FC<{ top: number; at: number; strong?: boolean }> = ({ top, at, strong }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, at, 18);
  return p > 0 ? <div style={{ position: "absolute", left: X0, top, width: (RIGHT - X0) * p, height: strong ? 2 : 1, background: strong ? INK : HAIRLINE }} /> : null;
};

/**
 * Question 2. A comparison: the three things to ask down the left, three
 * warehouses across the top. Who sizes the compute (you, in Snowflake's
 * warehouse sizes and Redshift's nodes; no one, in BigQuery's shared pool of
 * slots) and what the meter counts fill together, since one follows from the
 * other; then who lays out the data.
 */
export const ArchScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("arch").from;
  const qAt = n.word("arch", "Question two");
  const qTextAt = n.word("arch", "How do you tell");
  const namesAt = n.word("arch-ask", "Ask three things");
  const sizesAt = n.word("arch-ask", "who sizes the compute");
  const laysAt = n.word("arch-ask", "who lays out the data");
  const meterAt = n.word("arch-ask", "what the meter counts");
  const pickAt = n.word("arch-meter", "you pick a cluster");
  const timeAt = n.word("arch-meter", "pay for its time");
  const nothingAt = n.word("arch-meter", "there's nothing to size");
  const readsAt = n.word("arch-meter", "you pay for what each query reads");
  const ownAt = n.word("arch-layout", "lay out the data on their own");
  const howAt = n.word("arch-layout", "let you say how");
  const end = n.beat("arch-layout").to;

  const figTop = y(ROWS.compute);
  const figBottom = figTop + h(FIG_H);
  const capY = figBottom + h(18);
  const step = h(CELL_STEP);

  // Snowflake: three warehouses of three sizes.
  const sizes = [
    { t: "XS", w: 84, h: 52, x: 0 },
    { t: "M", w: 112, h: 76, x: 104 },
    { t: "L", w: 142, h: FIG_H, x: 236 },
  ];
  // BigQuery: a pool of slots, a few lent to one query.
  const SLOT = 27;
  const SLOT_GAP = 11;
  const slots = Array.from({ length: 24 }, (_, i) => ({ c: i % 8, r: Math.floor(i / 8) }));
  const lent = new Set([1, 2, 9, 10, 17, 18]);

  const asks = [
    { text: "Who sizes the compute?", at: sizesAt, top: figTop + h(34) },
    { text: "Who lays out the data?", at: laysAt, top: y(ROWS.data) },
    { text: "What does the meter count?", at: meterAt, top: y(ROWS.meter) },
  ];

  return (
    <AbsoluteFill>
      {asks.map((a) => (
        <Sfx key={a.text} name="el-tap" at={a.at} level={-33} />
      ))}
      <Sfx name="el-sprinkle" at={pickAt} level={-34} />
      <Sfx name="el-pencil" at={timeAt} level={-35} />
      <Sfx name="el-sprinkle" at={nothingAt} level={-34} />
      <Sfx name="el-pencil" at={readsAt} level={-35} />
      <Sfx name="el-tap" at={ownAt} level={-34} />
      <Sfx name="el-tap" at={howAt} level={-34} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={2} at={qAt - 4} textAt={qTextAt - 2} size={60}>
          How do you tell one cloud warehouse from another?
        </QuestionCard>

        {["Snowflake", "BigQuery", "Redshift"].map((name, i) => (
          <Note key={name} at={namesAt - 2 + i * 4} x={COL_X[i]} y={y(NAME_Y) - h(10)}>
            <span style={{ ...label(28, INK), whiteSpace: "nowrap" }}>{name}</span>
          </Note>
        ))}
        <Rule top={y(ROWS.compute) - h(RULE_GAP)} at={namesAt} strong />
        <Rule top={y(ROWS.data) - h(RULE_GAP)} at={laysAt - 6} />
        <Rule top={y(ROWS.meter) - h(RULE_GAP)} at={meterAt - 6} />
        <Rule top={y(END_Y) - h(RULE_GAP)} at={meterAt} />
        {asks.map((a) => (
          <Note key={a.text} at={a.at - 2} x={X0} y={a.top}>
            <span style={{ ...label(25, INK), whiteSpace: "nowrap" }}>{a.text}</span>
          </Note>
        ))}

        {/* ── Who sizes the compute ── */}
        {sizes.map((s, i) => (
          <Box key={s.t} x={COL_X[0] + s.x} y={figBottom - h(s.h)} w={s.w} h={h(s.h)} at={pickAt + i * 4} title={s.t} size={22} />
        ))}
        <Cell x={COL_X[0]} top={capY} at={pickAt + 8} step={step} lines={["You pick each one’s size"]} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {slots.map((s, i) => {
            const p = ease(frame, nothingAt + i * 0.6, 8);
            if (p <= 0) return null;
            // A slot is compute, not data: the ones lent to a query are lit
            // yellow, never blue.
            const on = lent.has(i) ? ease(frame, readsAt + 2, 10) : 0;
            return (
              <rect
                key={i}
                x={COL_X[1] + 1 + s.c * (SLOT + SLOT_GAP)}
                y={figBottom - 3 * (SLOT + SLOT_GAP) + SLOT_GAP - 1 + s.r * (SLOT + SLOT_GAP)}
                width={SLOT}
                height={SLOT}
                rx={4}
                fill={`color-mix(in srgb, ${READ} ${Math.round(85 * on)}%, transparent)`}
                stroke={on > 0.5 ? inkOf.yellow : INK}
                strokeWidth={2}
                opacity={p}
              />
            );
          })}
        </svg>
        <Cell x={COL_X[1]} top={capY} at={nothingAt + 8} step={step} lines={["No one: a shared pool, lent out"]} />
        {[0, 1, 2].map((i) => (
          <Box key={i} x={COL_X[2] + i * 114} y={figBottom - h(76)} w={98} h={h(76)} at={pickAt + 4 + i * 4} title="Node" size={21} />
        ))}
        <Cell x={COL_X[2]} top={capY} at={pickAt + 12} step={step} lines={["You pick the nodes"]} />

        {/* ── Who lays out the data ── */}
        <Cell x={COL_X[0]} top={y(ROWS.data)} at={ownAt} step={step} lines={["Snowflake does,", "in micro-partitions"]} />
        <Cell x={COL_X[1]} top={y(ROWS.data)} at={howAt} step={step} lines={["You declare the partitions", "and the clustering"]} />
        <Cell x={COL_X[2]} top={y(ROWS.data)} at={ownAt + 6} step={step} lines={["Redshift does, or you", "set the keys"]} />

        {/* ── What the meter counts ── */}
        <Cell x={COL_X[0]} top={y(ROWS.meter)} at={timeAt} step={step} lines={["The time it runs"]} />
        <Cell
          x={COL_X[1]}
          top={y(ROWS.meter)}
          at={readsAt}
          step={step}
          lines={[
            "The bytes each query reads",
            <span key="slots" style={{ color: INK_SOFT }}>
              or slots you reserve
            </span>,
          ]}
        />
        <Cell x={COL_X[2]} top={y(ROWS.meter)} at={timeAt + 6} step={step} lines={["The time the nodes run"]} />

        <Note at={nothingAt + 16} x={X0} y={y(END_Y) + h(6)}>
          <span style={{ ...note(22, INK_SOFT), whiteSpace: "nowrap" }}>Snowflake and Redshift also offer compute you don&rsquo;t size.</span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
