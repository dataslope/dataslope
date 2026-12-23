import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { BAR, BLUE_INK, HAIRLINE, INK, INK_SOFT, PAPER, label, note, svgText } from "../../editorial/style";
import { Note, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds, inkOf } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { JOIN, thousands } from "./data";
import { Drift, Listing, listingHeight, MARK_OK, PlanBox, X0 } from "./parts";

const TOP = 300;
const SIZE = 24;
const R_X = 1224;
/** The three strategies, side by side: their columns, and the tops of their
 *  titles, drawings and captions. */
const PANEL_W = 512;
const PANEL_GAP = 80;
const TITLE_Y = 330;
const DRAW_Y = 372;
const CAPTION_Y = 716;
/** A drawing's box: customers, orders, a machine's slice. */
const BOX_H = 62;
/** The hash table's buckets, and each one's pitch across its panel. */
const BUCKETS = 6;
const BUCKET_W = 74;
/** The two sorted runs' cells. */
const CELL_W = 104;
const CELL_H = 50;
const CELL_PITCH = 62;
const LEFT_RUN = [1, 2, 2, 4, 5];
const RIGHT_RUN = [1, 2, 3, 4, 5];

/** A line under a drawing, inked in on `at` and gone on `out`. */
const Caption: React.FC<{ x: number; y: number; line?: number; at: number; out?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, line = 0, at, out, soft, children }) => {
  const frame = useCurrentFrame();
  return (
    <text x={x} y={y + line * 38} style={svgText(note(26, soft ? INK_SOFT : INK))} opacity={ease(frame, at, 10) * (out === undefined ? 1 : 1 - ease(frame, out, 10))}>
      {children}
    </text>
  );
};

/** A box with a centred label, in SVG. */
const Box: React.FC<{ x: number; y: number; w: number; h?: number; text: string; fill?: string; stroke?: string; p: number }> = ({
  x,
  y,
  w,
  h = BOX_H,
  text,
  fill = PAPER,
  stroke = INK_SOFT,
  p,
}) => (
  <g opacity={p}>
    <rect x={x} y={y} width={w} height={h} rx={6} fill={fill} stroke={stroke} strokeWidth={2} />
    <text x={x + w / 2} y={y + h / 2 + 8} textAnchor="middle" style={svgText(label(w < 200 ? 22 : 24, INK))}>
      {text}
    </text>
  </g>
);

/**
 * Question 8. First, shrink: right, the year's revenue by region with a
 * December filter, and left the plan Postgres printed for it: the filter
 * removes 915,301 orders before the Hash Join, so 84,699 reach it. Both leave
 * as the narration picks a strategy, and the three it names take the page,
 * drawn: a hash join (build a table from the small side, stream the big one
 * past it), a sort-merge join (two sorted runs walked together), and across
 * machines, a broadcast of the small table (a copy beside each machine's own
 * slice of orders, which stays put) or both tables bucketed on the key.
 */
export const JoinScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("join").from;
  const qAt = n.word("join", "Question eight");
  const textAt = n.word("join", "How do you join");
  const smallerAt = n.word("join", "make them smaller");
  const decAt = n.word("join", "Filter to December");
  const reachAt = n.word("join", "eighty-five thousand orders reach");
  const millionAt = n.word("join", "instead of a million");
  const strategyAt = n.word("join-hash", "pick the strategy");
  const hashAt = n.word("join-hash", "A hash join");
  const buildAt = n.word("join-hash", "builds a hash table");
  const customersAt = n.word("join-hash", "the smaller side");
  const streamAt = n.word("join-hash", "streams the orders past it");
  const defaultAt = n.word("join-hash", "the usual default");
  const mergeAt = n.word("join-merge", "A sort-merge join");
  const walksAt = n.word("join-merge", "walks them together");
  const sortedAt = n.word("join-merge-wins", "already sorted");
  const memoryAt = n.word("join-merge-wins", "too big to hash in memory");
  const machinesAt = n.word("join-dist", "Across many machines");
  const movingAt = n.word("join-dist", "moving rows");
  const broadcastAt = n.word("join-dist", "Broadcast a small table");
  const bucketAt = n.word("join-dist", "bucket both tables");
  const togetherAt = n.word("join-dist", "already sit together");
  const end = n.beat("join-dist").to;
  const shrinkOut = strategyAt - 4;

  const panelX = (i: number) => X0 + i * (PANEL_W + PANEL_GAP);
  const [p1, p2, p3] = [panelX(0), panelX(1), panelX(2)];
  const drawY = y(DRAW_Y);
  const captionY = y(CAPTION_Y);

  // The hash join: customers build the buckets; orders stream past them.
  const bucketPitch = (PANEL_W - BUCKET_W) / (BUCKETS - 1);
  const bucketX = (i: number) => p1 + i * bucketPitch;
  const bucketY = drawY + 128;
  const ordersY = drawY + 256;

  // The sort-merge join: two sorted runs, walked down together.
  const runX = (side: number) => p2 + (side ? PANEL_W - CELL_W : 0);
  const cellMid = (i: number) => drawY + i * CELL_PITCH + CELL_H / 2;
  const walk = Math.min(LEFT_RUN.length - 1, Math.max(0, ((frame - walksAt) / 8) | 0));

  // The machines, side by side.
  const machineW = (PANEL_W - 2 * 10) / 3;

  return (
    <AbsoluteFill>
      <Sfx name="el-scratch" at={decAt + 6} level={-34} />
      <Sfx name="el-pop" at={reachAt + 2} level={-32} />
      <Sfx name="el-sprinkle" at={streamAt + 2} level={-34} />
      <Sfx name="el-pencil" at={walksAt} level={-35} />
      <Sfx name="el-whoosh" at={broadcastAt + 2} level={-35} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={8} at={qAt - 4} textAt={textAt - 4} size={60}>
          How do you join two large tables efficiently at scale?
        </QuestionCard>

        {/* ── Shrink first: the December filter, and the plan ── */}
        <Note at={smallerAt} x={R_X} y={y(TOP) - h(46)} out={shrinkOut}>
          <span style={{ ...label(22, INK), whiteSpace: "nowrap" }}>Shrink the big side before the join</span>
        </Note>
        <Listing lines={JOIN.december} x={R_X} top={y(TOP)} width={600} size={SIZE} at={smallerAt + 2} out={shrinkOut} marks={[{ line: "WHERE", at: decAt + 4 }]} />
        <PlanBox
          lines={JOIN.decemberPlan}
          x={X0}
          top={y(TOP)}
          width={1080}
          size={SIZE}
          step={2}
          at={decAt + 2}
          out={shrinkOut}
          marks={[
            { line: "Rows Removed", at: decAt + 18 },
            { line: "Seq Scan on orders o", text: "actual rows=84699.00", at: reachAt, color: MARK_OK },
          ]}
        />
        <Note at={reachAt + 4} x={R_X} y={y(TOP) + listingHeight(JOIN.december.length, SIZE) + h(28)} out={shrinkOut}>
          <div style={{ ...label(22, INK_SOFT) }}>Orders into the join</div>
          {/* The count on a line of its own, so it may stay large; what it
              is not, under it at the label's size. */}
          <div style={{ ...note(44, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            <Num>{thousands(JOIN.probe)}</Num>
          </div>
          <div style={{ ...note(26, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, millionAt, 10) }}>
            not <Num>{thousands(JOIN.allProbe)}</Num>
          </div>
        </Note>

        {/* ── Three strategies, drawn ── */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[
            { x: p1, at: hashAt - 4, text: "Hash join" },
            { x: p2, at: mergeAt - 4, text: "Sort-merge join" },
            { x: p3, at: machinesAt - 4, text: "Across machines" },
          ].map((t) => (
            <text key={t.text} x={t.x} y={y(TITLE_Y)} style={svgText({ ...note(30, INK), fontWeight: 500 })} opacity={ease(frame, t.at, 12)}>
              {t.text}
            </text>
          ))}
          <text x={p1 + PANEL_W} y={y(TITLE_Y)} textAnchor="end" style={svgText(note(24, INK_SOFT))} opacity={ease(frame, defaultAt, 10)}>
            The usual default
          </text>

          {/* 1. Hash join: the small side fills the buckets, the big side
              streams past them. */}
          <Box x={p1} y={drawY} w={250} text={`${thousands(JOIN.build)} customers`} p={ease(frame, customersAt, 10)} stroke={BAR} />
          <text x={p1 + 270} y={drawY + BOX_H / 2 + 8} style={svgText(note(24, INK_SOFT))} opacity={ease(frame, customersAt + 4, 10)}>
            build the hash table
          </text>
          {Array.from({ length: BUCKETS }, (_, i) => (
            <rect
              key={i}
              x={bucketX(i)}
              y={bucketY}
              width={BUCKET_W}
              height={BOX_H}
              rx={6}
              fill={`color-mix(in srgb, ${BAR} ${30 * ease(frame, customersAt + 4 + i * 2, 10)}%, ${PAPER})`}
              stroke={BAR}
              strokeWidth={2}
              opacity={ease(frame, buildAt + i * 2, 8)}
            />
          ))}
          <Box x={p1} y={ordersY} w={250} text={`${thousands(JOIN.probe)} orders`} p={ease(frame, streamAt - 4, 10)} stroke={inkOf.yellow} />
          <text x={p1 + 270} y={ordersY + BOX_H / 2 + 8} style={svgText(note(24, INK_SOFT))} opacity={ease(frame, streamAt, 10)}>
            stream past
          </text>
          {/* Orders rise from their box to the buckets, one after another for
              as long as the scene is up: each probes one. */}
          {Array.from({ length: BUCKETS }, (_, k) => {
            const since = frame - streamAt - k * 7;
            if (since < 0) return null;
            const t = (since / 42) % 1;
            const target = bucketX((k * 5) % BUCKETS) + BUCKET_W / 2;
            const sx = p1 + 40 + k * 34;
            const x = sx + (target - sx) * t;
            const yy = ordersY - 12 + (bucketY + BOX_H + 12 - (ordersY - 12)) * t;
            return <rect key={k} x={x - 8} y={yy - 8} width={16} height={16} rx={3} fill={inkOf.yellow} opacity={Math.min(1, t * 5) * (1 - Math.max(0, (t - 0.85) / 0.15))} />;
          })}
          <Caption x={p1} y={captionY} at={streamAt + 6}>
            Each order probes one bucket
          </Caption>

          {/* 2. Sort-merge join */}
          <g opacity={ease(frame, mergeAt - 4, 12)}>
            {[LEFT_RUN, RIGHT_RUN].map((run, side) =>
              run.map((k, i) => {
                const here = frame >= walksAt && i === walk;
                return (
                  <g key={`${side}-${i}`}>
                    <rect
                      x={runX(side)}
                      y={cellMid(i) - CELL_H / 2}
                      width={CELL_W}
                      height={CELL_H}
                      rx={6}
                      fill={here ? `color-mix(in srgb, ${ds("yellow", 300)} 55%, ${PAPER})` : PAPER}
                      stroke={INK_SOFT}
                      strokeWidth={1.5}
                    />
                    <text x={runX(side) + CELL_W / 2} y={cellMid(i) + 9} textAnchor="middle" style={svgText({ fontFamily: MONO, fontSize: 26, fontWeight: 500, color: INK })}>
                      {k}
                    </text>
                  </g>
                );
              }),
            )}
            {LEFT_RUN.map((k, i) => {
              const j = RIGHT_RUN.indexOf(k);
              return j >= 0 && frame >= walksAt && i <= walk ? (
                <line key={i} x1={runX(0) + CELL_W + 8} y1={cellMid(i)} x2={runX(1) - 8} y2={cellMid(j)} stroke={BAR} strokeWidth={2.5} />
              ) : null;
            })}
          </g>
          <Caption x={p2} y={captionY} at={mergeAt + 6}>
            Both sorted on the key,
            <tspan opacity={ease(frame, walksAt, 10)}> walked once</tspan>
          </Caption>
          <Caption x={p2} y={captionY} line={1} at={sortedAt} soft>
            Wins if already sorted,
            <tspan opacity={ease(frame, memoryAt, 10)}> or too big to hash</tspan>
          </Caption>

          {/* 3. Across machines */}
          <g opacity={ease(frame, machinesAt - 4, 12)}>
            {[0, 1, 2].map((m) => {
              const mx = p3 + m * (machineW + 10);
              const slice = (row: number) => drawY + 62 + row * 84;
              return (
                <g key={m}>
                  <rect x={mx} y={drawY} width={machineW} height={250} rx={8} fill={PAPER} stroke={HAIRLINE} strokeWidth={2} />
                  <text x={mx + machineW / 2} y={drawY + 38} textAnchor="middle" style={svgText(label(22, INK_SOFT))}>
                    machine {m + 1}
                  </text>
                  {/* Each machine's own slice of orders, which stays where it is
                      under both strategies. */}
                  <Box x={mx + 6} y={slice(0)} w={machineW - 12} text={`orders ${m + 1}`} p={ease(frame, broadcastAt, 10)} stroke={inkOf.yellow} />
                  {/* Broadcast: a whole copy of the small table beside it. */}
                  <Box
                    x={mx + 6}
                    y={slice(1)}
                    w={machineW - 12}
                    text="customers"
                    p={ease(frame, broadcastAt + 6 + m * 4, 10) * (1 - ease(frame, bucketAt, 10))}
                    fill={`color-mix(in srgb, ${BAR} 18%, ${PAPER})`}
                    stroke={BAR}
                  />
                  {/* Bucketing: customers split on the key too, bucket by bucket. */}
                  <Box x={mx + 6} y={slice(1)} w={machineW - 12} text={`customers ${m + 1}`} p={ease(frame, bucketAt + 8 + m * 4, 10)} stroke={BAR} />
                </g>
              );
            })}
          </g>
          <Caption x={p3} y={captionY} at={movingAt} out={broadcastAt - 2}>
            The cost is moving rows
          </Caption>
          <Caption x={p3} y={captionY} at={broadcastAt + 10} out={bucketAt - 2}>
            A copy of the small table on each
          </Caption>
          <Caption x={p3} y={captionY} at={bucketAt + 10}>
            Both split on customer_id,
          </Caption>
          <Caption x={p3} y={captionY} line={1} at={togetherAt}>
            so matching rows sit together
          </Caption>
        </svg>
      </Drift>
    </AbsoluteFill>
  );
};
