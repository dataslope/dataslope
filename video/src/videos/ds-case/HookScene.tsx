import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, map } from "../../components/motion";
import { Tick } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { body, HAIRLINE, headline, INK, INK_SOFT, note, PAPER, svgText } from "../../editorial/style";
import { Ink, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { MONO } from "../../theme/fonts";
import { count, FAST, NOTEBOOK, TABLE } from "./data";
import { CANCEL, CANCEL_INK, Drift, Headline, Kicker, line, Listing, madeUp, Mark, mix, RIGHT, Say, soft, Spot, STAYS, STAYS_INK, Svg, X0 } from "./parts";

const COLS = [
  { key: "id", name: "customer_id", w: 163 },
  { key: "tenure_days", name: "tenure_days", w: 171 },
  { key: "logins_30d", name: "logins_30d", w: 158 },
  { key: "days_since_login", name: "days_since_login", w: 237 },
  { key: "tickets_30d", name: "tickets_30d", w: 171 },
  { key: "cancelled", name: "cancelled", w: 145 },
] as const;
const TABLE_W = COLS.reduce((s, c) => s + c.w, 0);

/** Sixty minutes, the first of them gone on the question. */
const HOUR_W = 1180;

/** The one pair in a hundred the tree gets the wrong way round. */
const WRONG = 67;
const PAIR_COLS = 20;

/** How far a tree reaches under its root, and how small it is drawn: three
 *  of them, with the pluses between, fill what the table and the split leave. */
const TREE_H = 122;
const TREE_SCALE = 0.74;

/** A small decision tree: a root, two branches, four leaves. */
const Tree: React.FC<{ x: number; y: number; p: number; lean: number }> = ({ x, y, p, lean }) => {
  const nodes = [
    [0, 0, 11],
    [-34 - lean, TREE_H / 2, 9],
    [34 - lean, TREE_H / 2, 9],
    [-52 - lean, TREE_H, 7],
    [-18 - lean, TREE_H, 7],
    [16 - lean, TREE_H, 7],
    [50 - lean, TREE_H, 7],
  ] as const;
  const links = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
  ] as const;
  return (
    <g transform={`translate(${x} ${y}) scale(${TREE_SCALE})`} opacity={p}>
      {links.map(([a, b], i) => {
        const t = map(p, [0.1 + i * 0.1, 0.5 + i * 0.1], [0, 1]);
        const [ax, ay] = nodes[a];
        const [bx, by] = nodes[b];
        return <line key={i} x1={ax} y1={ay} x2={ax + (bx - ax) * t} y2={ay + (by - ay) * t} stroke={INK_SOFT} strokeWidth={2.4} />;
      })}
      {nodes.map(([nx, ny, r], i) => (
        <circle key={i} cx={nx} cy={ny} r={r * map(p, [i * 0.1, 0.4 + i * 0.1], [0, 1])} fill={i === 0 ? INK : i < 3 ? INK_SOFT : i % 2 ? ds("blue", 500) : ds("blue", 200)} />
      ))}
    </g>
  );
};

/**
 * The interviewer's one sentence and the hour behind it; then the answer an
 * assistant hands back: four lines of code, each with what it does drawn
 * under it, and a score that ranks 99 pairs of salons in 100 the right way
 * round.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const sellAt = n.word("hook", "We sell");
  const predictAt = n.word("hook", "Predict");
  const allAt = n.word("hook", "That's all");
  const restAt = n.word("hook", "the rest of the hour");
  const answerAt = n.word("fast", "an answer");
  const loadAt = n.word("fast", "loads the customer table");
  const rowsAt = n.word("fast", "about ten thousand");
  const asideAt = n.word("fast", "sets a fifth");
  const testAt = n.word("fast", "for testing");
  const fitsAt = n.word("fast", "fits a boosted tree");
  const manyAt = n.word("fast", "many small");
  const giveAt = n.word("fast-score", "Give it one salon");
  const stayedAt = n.word("fast-score", "one that stayed");
  const timesAt = n.word("fast-score", "ninety-nine times");
  const knowsAt = n.word("fast-score", "which is which", { edge: "end" });
  const cleanAt = n.word("fast-score", "The code is clean");
  const keptAt = n.word("fast-score", "the test rows");
  const presentAt = n.word("fast-score", "You could present this");
  const end = n.beat("ask").from;

  const outA = loadAt - 20;
  const outB = giveAt - 8;

  // The hour.
  const hourY = y(790);
  const swept = map(frame, [restAt, restAt + 34], [1, 60]);

  // The table, and the fifth set aside.
  const top = y(478);
  const rowH = 46;
  const headH = 46;
  const gone = ease(frame, outB, 10);
  const barX = X0 + TABLE_W + 40;
  const barW = 190;
  const barH = headH + 6 * rowH;
  const gap = 22 * ease(frame, asideAt + 6, 16);
  const bar = ease(frame, asideAt - 6, 14);
  const trainH = barH * (1 - FAST.test / FAST.rows);
  const lit = ease(frame, testAt, 12);
  const treesX = barX + barW + 86;
  const treeDx = 122;
  const treesY = top + 76;

  // A hundred pairs, one after another; the last lands as "which is which" ends.
  const pairTop = y(486);
  const pairDx = 55;
  const pairDy = 88;
  const shown = map(frame, [stayedAt + 14, knowsAt], [1, 100]);
  const right = Math.floor(shown) - (shown >= WRONG + 1 ? 1 : 0);

  return (
    <AbsoluteFill>
      <Sfx name="el-whoosh" at={restAt - 2} level={-36} />
      <Sfx name="el-tap" at={answerAt} level={-34} />
      <Sfx name="el-pop" at={loadAt} level={-34} />
      <Sfx name="slide" at={asideAt + 6} level={-34} />
      <Sfx name="el-tap" at={manyAt} level={-36} />
      <Sfx name="el-sprinkle" at={stayedAt + 14} level={-36} />
      <Sfx name="el-chime" at={knowsAt + 2} level={-34} />

      <Drift from={0} to={end + 40}>
        <Kicker at={6}>Data scientist interview: a case</Kicker>

        {/* The interviewer's sentence. */}
        <Ink at={sellAt} dur={20} out={outA} style={{ left: X0, top: y(258), ...body(46), color: INK_SOFT, whiteSpace: "nowrap" }}>
          We sell booking software to hair salons.
        </Ink>
        <Ink at={predictAt} dur={26} out={outA} style={{ left: 92, top: y(330), ...headline(122), whiteSpace: "nowrap" }}>
          Predict which
          <br />
          customers will cancel.
        </Ink>
        <Spot id="ds-case-lion" at={8} out={outA} left={1440} top={y(330)} width={376} height={510} />
        <Svg opacity={1 - ease(frame, outA, 10)}>
          {Array.from({ length: 60 }, (_, i) => {
            const first = i === 0;
            const second = i === 1 ? ease(frame, answerAt, 10) : 0;
            const p = first ? ease(frame, allAt, 10) : Math.min(1, Math.max(0, swept - i));
            const cx = X0 + ((i + 0.5) / 60) * HOUR_W;
            return p > 0 ? (
              <line key={i} x1={cx} x2={cx} y1={hourY} y2={hourY + 40 * p} stroke={first ? INK : mix(i % 5 === 0 ? INK : INK_SOFT, ds("blue", 500), second)} strokeWidth={first ? 7 : 3 + 4 * second} strokeLinecap="round" />
            ) : null;
          })}
        </Svg>
        <Say x={X0} y={hourY + 58} at={allAt + 4} out={outA} style={{ ...line(26, INK) }}>
          The question
        </Say>
        <Say x={X0 + (1.5 / 60) * HOUR_W - 4} y={hourY - 48} at={answerAt} out={outA} style={line(26, STAYS_INK)}>
          An assistant&rsquo;s answer
        </Say>
        <Say x={X0 + HOUR_W} y={hourY + 58} at={restAt + 26} out={outA} right style={soft(26)}>
          The rest of the hour
        </Say>

        {/* The assistant's answer, a line at a time. */}
        <Headline lead="Predict which customers will cancel." at={outA + 6} size={58} />
        <Listing
          lines={NOTEBOOK}
          x={X0}
          top={y(246)}
          width={RIGHT - X0}
          size={24}
          at={loadAt - 14}
          lineAt={[loadAt - 2, asideAt - 2, fitsAt - 2, giveAt - 4]}
          marks={[{ line: 1, at: keptAt }]}
        />

        {/* Line 1: the table. */}
        <div style={{ position: "absolute", inset: 0, opacity: 1 - gone }}>
          {COLS.map((c, k) => {
            const left = X0 + COLS.slice(0, k).reduce((s, d) => s + d.w, 0);
            return (
              <React.Fragment key={c.key}>
                <Say x={left + c.w - 18} y={top + 8} at={loadAt + k * 2} right style={{ ...line(22, INK_SOFT), fontFamily: MONO }}>
                  {c.name}
                </Say>
                {TABLE.map((r, i) => {
                  const bad = c.key === "cancelled" && r.cancelled === 1;
                  return (
                    <Say
                      key={r.id}
                      x={left + c.w - 18}
                      y={top + headH + i * rowH + 7}
                      at={loadAt + 6 + i * 4 + k}
                      right
                      style={{ ...line(24, bad ? CANCEL_INK : INK), fontFamily: MONO }}
                    >
                      {r[c.key]}
                    </Say>
                  );
                })}
              </React.Fragment>
            );
          })}
          <Svg>
            {Array.from({ length: 7 }, (_, i) => (
              <line
                key={i}
                x1={X0}
                x2={X0 + (TABLE_W - 6) * ease(frame, loadAt + i * 4, 14)}
                y1={top + headH + i * rowH}
                y2={top + headH + i * rowH}
                stroke={i ? HAIRLINE : INK}
                strokeWidth={i ? 1 : 2}
                opacity={i ? 0.5 : 1}
              />
            ))}
          </Svg>
          <Say x={X0} y={top + headH + 6 * rowH + 20} at={rowsAt} style={line(25)}>
            <Num>{count(FAST.rows)}</Num> salons, <Num>{FAST.cancelled}</Num> cancelled in June
          </Say>
          <Say x={X0 + TABLE_W - 18} y={top + headH + 6 * rowH + 25} at={rowsAt + 10} right style={madeUp(22)}>
            Simulated data
          </Say>

          {/* Line 2: a fifth set aside. */}
          <Svg opacity={bar}>
            <rect x={barX} y={top} width={barW} height={trainH * bar} rx={6} fill={ds("blue", 100)} />
            <rect x={barX} y={top + trainH + gap} width={barW} height={(barH - trainH) * bar} rx={6} fill={`color-mix(in srgb, ${ds("yellow", 400)} ${35 + 45 * lit}%, ${PAPER})`} />
            <text x={barX + 20} y={top + trainH / 2 - 6} style={svgText(note(25, INK))}>
              Train
            </text>
            <text x={barX + 20} y={top + trainH / 2 + 28} style={svgText(note(25, INK_SOFT))}>
              {count(FAST.rows - FAST.test)} salons
            </text>
            <text x={barX + 20} y={top + trainH + gap + (barH - trainH) / 2 + 9} style={svgText(note(25, INK))}>
              Test: {count(FAST.test)}
            </text>
          </Svg>

          {/* Line 3: many small trees, added together. */}
          <Svg>
            {[0, 1, 2].map((i) => {
              const at = i === 0 ? fitsAt : manyAt + (i - 1) * 9;
              const p = ease(frame, at, 24);
              return (
                <g key={i}>
                  {p > 0 ? <Tree x={treesX + i * treeDx} y={treesY} p={p} lean={i === 1 ? 6 : i === 2 ? -4 : 0} /> : null}
                  <text x={treesX + treeDx / 2 + i * treeDx + (i < 2 ? 0 : 24)} y={treesY + (TREE_H * TREE_SCALE) / 2 + 13} textAnchor="middle" opacity={ease(frame, manyAt + i * 9 - 4, 10)} style={svgText(note(38, INK))}>
                    {i < 2 ? "+" : "+ …"}
                  </text>
                </g>
              );
            })}
          </Svg>
          <Say x={treesX - 44} y={treesY + TREE_H * TREE_SCALE + 44} at={manyAt + 12} style={line(25)}>
            Many small trees, added up
          </Say>
        </div>

        {/* Line 4: a hundred pairs, one that cancelled against one that stayed. */}
        {frame >= giveAt - 2 ? (
          <Svg>
            {Array.from({ length: 100 }, (_, i) => {
              const p = i === 0 ? 1 : Math.min(1, Math.max(0, shown - i));
              if (p <= 0) return null;
              const cx = X0 + 20 + (i % PAIR_COLS) * pairDx;
              const cy = pairTop + 14 + Math.floor(i / PAIR_COLS) * pairDy;
              const wrong = i === WRONG;
              const one = i === 0 ? ease(frame, giveAt, 10) : p;
              const two = i === 0 ? ease(frame, stayedAt, 10) : p;
              return (
                <g key={i}>
                  {wrong ? <rect x={cx - 21} y={cy - 21} width={42} height={76} rx={21} fill={ds("yellow", 200)} opacity={p} /> : null}
                  <circle cx={cx} cy={cy + (wrong ? 34 : 0)} r={13 * one} fill={CANCEL} />
                  <circle cx={cx} cy={cy + (wrong ? 0 : 34)} r={13 * two} fill={STAYS} />
                </g>
              );
            })}
          </Svg>
        ) : null}
        <Say x={X0} y={pairTop + 5 * pairDy - 2} at={giveAt + 4} style={{ ...line(25, INK), display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 22, height: 22, borderRadius: 11, background: CANCEL }} />
          Cancelled in June
        </Say>
        <Say x={X0 + 300} y={pairTop + 5 * pairDy - 2} at={stayedAt + 2} style={{ ...line(25, INK), display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 22, height: 22, borderRadius: 11, background: STAYS }} />
          Stayed
        </Say>
        <Say x={X0 + 470} y={pairTop + 5 * pairDy - 2} at={timesAt} style={soft(25)}>
          On top: the one the tree calls riskier
        </Say>

        <Say x={1296} y={pairTop - 30} at={stayedAt + 10} style={{ ...headline(150), fontVariantNumeric: "tabular-nums lining-nums" }}>
          <Mark at={presentAt}>{right}</Mark>
        </Say>
        <Say x={1300} y={pairTop + 148} at={timesAt} style={line(30)}>
          of 100 pairs the right way round
        </Say>
        <Say x={1300} y={pairTop + 194} at={knowsAt} style={soft(25)}>
          ROC-AUC, on the test rows: {FAST.auc.toFixed(2)}
        </Say>
        {[
          { text: "Clean code", at: cleanAt },
          { text: "Test rows kept out of training", at: keptAt },
        ].map((c, i) => (
          <Say key={c.text} x={1300} y={pairTop + 296 + i * 54} at={c.at} style={{ ...line(28), display: "flex", alignItems: "center", gap: 14 }}>
            <Tick at={c.at + 4} size={28} />
            {c.text}
          </Say>
        ))}
      </Drift>
    </AbsoluteFill>
  );
};

