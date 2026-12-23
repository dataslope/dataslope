import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import {
  ACCENT,
  ACCENT_INK,
  BLUE_INK,
  HAIRLINE,
  HIGHLIGHT,
  INK,
  INK_SOFT,
  PAPER,
  TABULAR,
  fmt,
  label,
  note,
  svgText,
} from "../../editorial/style";
import { cellInk, cellInked, WRONG_BAND } from "../../editorial/tint";
import { Note } from "../../editorial/ui";
import { ds, inkOf } from "../../theme/brand";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { SHAP } from "./data";
import {
  at,
  C0,
  Drift,
  Mark,
  OK,
  OK_INK,
  type Scale,
  Svg,
  WARM,
  WARM_INK,
  X0,
} from "./parts";

const TABLE_TOP = 330;
const COLS = [
  { name: "plan", w: 130 },
  { name: "region", w: 120 },
  { name: "tenure", w: 130 },
  { name: "customer ID", w: 190 },
  { name: "churned", w: 130 },
];
const ROW = 38;
/**
 * The bars, under the table at first. Once the table and the waterfall have
 * gone, they move up and grow to take the page, with a third bar per feature.
 */
const BARS = { top: 676, row: 52, w: 520, thick: 20 };
const BARS_BIG = { top: 420, row: 128, w: 960, thick: 34 };
const BAR_X = X0 + 190;
/** The permutation bars' ink, apart from the impurity's and SHAP's. */
const PERM = ds("purple", 500);
const PERM_INK = inkOf.purple;
/** Where the shuffle is spelled out, right of the short bars. */
const ASK_X = 1240;
const WF_X = 1060;
const WF_W = 720;
const WF_TOP = 360;
const WF_ROW = 66;

const PLAN = ["annual", "monthly"];
const REGION = ["A", "B", "C"];
const cellText = (row: number[], j: number) =>
  j === 0
    ? PLAN[row[0]]
    : j === 1
      ? REGION[row[1]]
      : j === 2
        ? `${Math.round(row[2])} mo`
        : j === 3
          ? String(row[3])
          : row[4]
            ? "yes"
            : "no";

const share = (v: readonly number[]) => {
  const t = v.reduce((a, b) => a + b, 0);
  return v.map((x) => x / t);
};

/**
 * Question 11, on the video's own made-up churn table, whose customer ID
 * carries nothing. The forest's impurity importance hands the ID 40%; one
 * customer's prediction split exactly among the four features as a
 * waterfall from the average; and the same Shapley values, averaged over
 * customers, set beside the impurity bars with the ID last. SHAP still gives
 * the ID 13%, since it explains the model, so the follow-up closes the scene:
 * the table and the waterfall go, the bars take the page, and permutation
 * importance on held-out rows joins as a third bar per feature.
 */
export const ShapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("shap").from;
  const qAt = n.word("shap", "Question eleven");
  const textAt = n.word("shap", "What's the difference between a forest's");
  const asked = n.word("shap", "The built-in one adds up");
  const distinctAt = n.word("shap", "many distinct values");
  const madeAt = n.word("shap-id", "a made-up churn table");
  const nothingAt = n.word("shap-id", "means nothing at all");
  const impAt = n.word("shap-id", "Impurity importance gives");
  const fortyAt = n.word("shap-id", "forty percent");
  const fourAt = n.word("shap-id", "four times the plan");
  const driveAt = n.word("shap-id", "really does drive churn");
  const splitsAt = n.word("shap-values", "SHAP splits each prediction");
  const avgAt = n.word("shap-values", "starts from the average");
  const planAt = n.word("shap-values", "The monthly plan adds");
  const tenureAt = n.word("shap-values", "fifty-six months of tenure");
  const otherAt = n.word("shap-values", "the other two");
  const finalAt = n.word("shap-values", "point four seven five");
  const rankAt = n.word("shap-values", "Averaged over customers");
  const firstAt = n.word("shap-values", "the plan first");
  const lastAt = n.word("shap-values", "the ID last");
  const thirteenAt = n.word("shap-perm", "thirteen percent");
  const askAt = n.word("shap-perm", "To ask whether");
  const shuffleAt = n.word("shap-perm", "shuffle it on held-out rows");
  const dropAt = n.word("shap-perm", "measure how much accuracy drops");
  const permAt = n.word("shap-perm", "permutation importance");
  const sevenAt = n.word("shap-perm", "seven percent");
  const fiftyAt = n.word("shap-perm", "the plan fifty-three");
  const end = n.beat("shap-perm").to;

  // ── The table ──
  const tableOn = ease(frame, asked - 2, 12);
  const colX = COLS.reduce<number[]>(
    (xs, c, i) => [...xs, i ? xs[i - 1] + COLS[i - 1].w : X0],
    [],
  );
  const idLit = ease(frame, nothingAt, 12);

  // ── The bars: each feature's share of the total, both ways ──
  const imp = share(SHAP.impurity);
  const sh = share(SHAP.meanAbs);
  const perm = share(SHAP.permutation);
  const g = ease(frame, askAt + 6, 26);
  const cleared = ease(frame, askAt - 4, 12);
  const between = (a: number, b: number) => a + (b - a) * g;
  const barsTop = between(y(BARS.top), y(BARS_BIG.top));
  const barRow = between(h(BARS.row), h(BARS_BIG.row));
  const thick = between(h(BARS.thick), h(BARS_BIG.thick));
  const barX = between(BAR_X, BAR_X + 20);
  const barScale = (v: number) => (v / 0.55) * between(BARS.w, BARS_BIG.w);
  const numSize = between(22, 25);
  const nameSize = between(22, 27);

  // ── The waterfall ──
  const { base, row } = SHAP;
  const steps = [
    { name: "monthly plan", v: row.phi[0], at: planAt },
    {
      name: `${Math.round(row.values[2])} months of tenure`,
      v: row.phi[2],
      at: tenureAt,
    },
    { name: `region ${REGION[row.values[1]]}`, v: row.phi[1], at: otherAt },
    { name: "customer ID", v: row.phi[3], at: otherAt + 8 },
  ];
  const wx: Scale = { lo: 0, hi: 0.8, a: WF_X + 260, b: WF_X + WF_W };
  let run = base;
  const segs = steps.map((s) => {
    const a = run;
    run += s.v;
    return { ...s, a, b: run };
  });

  return (
    <AbsoluteFill>
      <Sfx name="el-sprinkle" at={asked} level={-36} />
      <Sfx name="el-scratch" at={nothingAt + 2} level={-33} />
      <Sfx name="el-pop" at={fortyAt} level={-33} />
      {segs.map((s, i) => (
        <Sfx key={i} name="el-tap" at={s.at + 2} level={-35} />
      ))}
      <Sfx name="el-chime" at={firstAt} level={-36} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={11} at={qAt - 4} textAt={textAt - 4} size={58}>
          What’s the difference between a forest’s built-in feature
          importance and SHAP values?
        </QuestionCard>

        {/* ── The made-up table ── */}
        <div
          style={{
            position: "absolute",
            left: X0,
            top: y(TABLE_TOP),
            opacity: tableOn * (1 - cleared),
          }}
        >
          {[null, ...SHAP.head, "distinct"].map((r, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                top: i * h(ROW),
                display: "flex",
                width: 700,
                borderBottom:
                  i === 0 || i === 4 ? `1.5px solid ${HAIRLINE}` : undefined,
              }}
            >
              {COLS.map((c, j) => {
                const many = r === "distinct" && (j === 2 || j === 3);
                // The id column's values, once they are said to mean nothing.
                const band = j === 3 && i > 0 && i < 5 ? [{ at: nothingAt, color: WRONG_BAND }] : [];
                return (
                  <div
                    key={c.name}
                    style={{
                      width: c.w,
                      height: h(ROW),
                      display: "flex",
                      alignItems: "center",
                      paddingLeft: 10,
                      boxSizing: "border-box",
                      background:
                        band.length > 0
                          ? `color-mix(in srgb, ${WRONG_BAND} ${100 * idLit}%, transparent)`
                          : undefined,
                      ...(r === null
                        ? { ...label(22, INK), fontWeight: 500 }
                        : r === "distinct"
                          ? { ...label(22, INK_SOFT), ...TABULAR }
                          : { ...note(24, cellInk(frame, INK, band)), ...cellInked(band), ...TABULAR }),
                      whiteSpace: "nowrap",
                    }}
                  >
                    {r === null ? (
                      c.name
                    ) : r === "distinct" ? (
                      j < 4 ? (
                        many ? (
                          <Mark at={distinctAt + (j - 2) * 4}>
                            {SHAP.distinct[j].toLocaleString("en-US")}
                          </Mark>
                        ) : (
                          SHAP.distinct[j]
                        )
                      ) : null
                    ) : (
                      cellText(r as number[], j)
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <Note at={asked + 6} x={X0 + 580} y={y(TABLE_TOP) + 5 * h(ROW) + h(7)} out={askAt}>
          <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>
            distinct values
          </span>
        </Note>
        <Note at={asked + 6} x={X0} y={y(TABLE_TOP) + 6 * h(ROW) + h(6)} out={askAt}>
          <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>
            <Mark at={madeAt}>Made-up data</Mark>:{" "}
            {SHAP.n.toLocaleString("en-US")} customers
          </span>
        </Note>
        <Note
          at={nothingAt + 4}
          x={colX[3] + 10}
          y={y(TABLE_TOP) - h(32)}
          from="up"
          out={askAt}
        >
          <span
            style={{
              ...label(22, ACCENT_INK),
              fontWeight: 500,
              whiteSpace: "nowrap",
            }}
          >
            means nothing
          </span>
        </Note>

        {/* ── Both importances, as each feature's share of the total ── */}
        <Note at={impAt} x={X0} y={barsTop - between(h(42), h(62))}>
          <span
            style={{
              ...label(between(22, 26), INK),
              fontWeight: 500,
              whiteSpace: "nowrap",
            }}
          >
            Share of importance:{" "}
            <span style={{ color: BLUE_INK }}>the forest’s impurity</span>
            <span style={{ color: OK_INK, opacity: ease(frame, rankAt, 10) }}>
              {" "}
              · SHAP
            </span>
            <span style={{ color: PERM_INK, opacity: ease(frame, permAt, 10) }}>
              {" "}
              · permutation, on held-out rows
            </span>
          </span>
        </Note>
        {SHAP.names.map((name, i) => {
          const top = barsTop + i * barRow;
          const p = ease(frame, impAt + i * 3, 16);
          const q = ease(frame, rankAt + 4 + i * 3, 16);
          const isId = i === 3;
          const bars = [
            {
              v: imp[i],
              p,
              color: isId ? ACCENT : C0,
              ink: isId ? ACCENT_INK : BLUE_INK,
              lit: undefined,
            },
            {
              v: sh[i],
              p: q,
              color: OK,
              ink: OK_INK,
              lit: isId ? thirteenAt : undefined,
            },
            {
              v: perm[i],
              p: ease(frame, permAt + 2 + i * 3, 16),
              color: PERM,
              ink: PERM_INK,
              lit: isId ? sevenAt : i === 0 ? fiftyAt : undefined,
            },
          ];
          return (
            <React.Fragment key={name}>
              <div
                style={{
                  position: "absolute",
                  left: X0,
                  top: top + thick - nameSize * 0.72,
                  opacity: p,
                  ...note(nameSize, isId ? ACCENT_INK : INK),
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                }}
              >
                {name}
              </div>
              {bars.map((bar, k) => {
                if (bar.p <= 0) return null;
                const barTop = top + k * (thick + 3);
                const pctText = `${Math.round(bar.v * 100)}%`;
                return (
                  <React.Fragment key={k}>
                    <div
                      style={{
                        position: "absolute",
                        left: barX,
                        top: barTop,
                        width: barScale(bar.v) * bar.p,
                        height: thick,
                        background: bar.color,
                        opacity: 0.85,
                        borderRadius: 2,
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: barX + barScale(bar.v) * bar.p + 12,
                        top: barTop + thick / 2 - numSize * 0.76,
                        opacity: bar.p,
                        ...label(numSize, bar.ink),
                        lineHeight: 1.52,
                        fontWeight: 500,
                        ...TABULAR,
                      }}
                    >
                      {bar.lit === undefined ? (
                        pctText
                      ) : (
                        <Mark at={bar.lit}>{pctText}</Mark>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </React.Fragment>
          );
        })}
        <Svg
          opacity={ease(frame, fourAt, 10) * (1 - ease(frame, splitsAt, 12))}
        >
          <rect
            x={X0 - 10}
            y={barsTop - h(6)}
            width={BAR_X - X0 + barScale(imp[0]) + 74}
            height={barRow - h(4)}
            rx={8}
            fill="none"
            stroke={HIGHLIGHT}
            strokeWidth={5}
          />
        </Svg>
        <Note
          at={driveAt}
          x={BAR_X + barScale(imp[0]) + 76}
          y={y(BARS.top) - h(2)}
          out={askAt}
        >
          <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>
            which really drives churn
          </span>
        </Note>

        {/* ── One customer's prediction, split ── */}
        <Note at={splitsAt} x={WF_X} y={y(WF_TOP) - h(50)} out={askAt}>
          <span
            style={{ ...label(22, INK), fontWeight: 500, whiteSpace: "nowrap" }}
          >
            One customer: the chance of churning, feature by feature
          </span>
        </Note>
        <Svg opacity={ease(frame, splitsAt, 12) * (1 - cleared)}>
          {[0, 0.2, 0.4, 0.6, 0.8].map((v) => (
            <g key={v}>
              <line
                x1={at(wx, v)}
                x2={at(wx, v)}
                y1={y(WF_TOP)}
                y2={y(WF_TOP) + 6 * h(WF_ROW)}
                stroke={INK_SOFT}
                strokeWidth={1}
                strokeDasharray="2 6"
                opacity={0.6}
              />
              <text
                x={at(wx, v)}
                y={y(WF_TOP) + 6 * h(WF_ROW) + 24}
                textAnchor="middle"
                style={svgText({ ...label(22, INK_SOFT), ...TABULAR })}
              >
                {fmt(v, 1)}
              </text>
            </g>
          ))}
        </Svg>
        {[
          {
            name: "average customer",
            a: 0,
            b: base,
            at: avgAt,
            color: INK_SOFT,
            text: fmt(base, 3),
          },
          ...segs.map((s) => ({
            name: s.name,
            a: s.a,
            b: s.b,
            at: s.at,
            color: s.v >= 0 ? C0 : WARM,
            text: `${s.v >= 0 ? "+" : "−"}${fmt(Math.abs(s.v), 3)}`,
          })),
          {
            name: "this customer",
            a: 0,
            b: row.prediction,
            at: finalAt,
            color: INK,
            text: fmt(row.prediction, 3),
          },
        ].map((r, i) => {
          const p = ease(frame, r.at, 14) * (1 - cleared);
          const top = y(WF_TOP) + i * h(WF_ROW);
          const lo = Math.min(r.a, r.b);
          const hi = Math.max(r.a, r.b);
          const grow = r.b >= r.a ? 0 : 1;
          const width = (at(wx, hi) - at(wx, lo)) * ease(frame, r.at, 14);
          return (
            <React.Fragment key={r.name}>
              <div
                style={{
                  position: "absolute",
                  left: WF_X,
                  top: top + h(14),
                  opacity: p,
                  ...note(22, INK),
                  fontWeight: i === 0 || i === 5 ? 500 : 500,
                  whiteSpace: "nowrap",
                }}
              >
                {r.name}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: grow ? at(wx, hi) - width : at(wx, lo),
                  top: top + h(12),
                  width,
                  height: h(36),
                  background: r.color,
                  opacity: (i === 0 || i === 5 ? 0.45 : 0.85) * (1 - cleared),
                  borderRadius: 2,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: at(wx, hi) + 10,
                  top: top + h(16),
                  opacity: p,
                  ...label(
                    20,
                    r.color === WARM
                      ? WARM_INK
                      : r.color === C0
                        ? BLUE_INK
                        : INK,
                  ),
                  fontWeight: 500,
                  ...TABULAR,
                  whiteSpace: "nowrap",
                }}
              >
                {r.text}
              </div>
            </React.Fragment>
          );
        })}
        <Note at={finalAt + 8} x={WF_X} y={y(WF_TOP) + 6 * h(WF_ROW) + h(46)} out={askAt}>
          <span
            style={{
              ...label(22, INK_SOFT),
              whiteSpace: "nowrap",
              background: PAPER,
            }}
          >
            Exact Shapley values: every subset of the 4 features, computed in
            NumPy
          </span>
        </Note>
        {/* The follow-up: does a feature help on new rows? Shuffle it on
            held-out rows and see what accuracy loses. */}
        <Note at={shuffleAt} x={ASK_X} y={y(BARS_BIG.top) + 3 * h(BARS_BIG.row) - h(40)}>
          <div style={{ ...note(26, INK), fontWeight: 500, lineHeight: 1.45 }}>
            Shuffle one column,
            <br />
            on customers held out
            <span style={{ opacity: ease(frame, dropAt - 2, 10) }}>
              :
              <br />
              how much accuracy drops
              <br />
              is what the feature adds
            </span>
          </div>
        </Note>
        <Note
          at={lastAt}
          x={BAR_X + barScale(sh[3]) + 90}
          y={y(BARS.top) + 3 * h(BARS.row) + h(20)}
          out={askAt}
        >
          <span
            style={{
              ...label(22, OK_INK),
              fontWeight: 500,
              whiteSpace: "nowrap",
            }}
          >
            ← last, by SHAP
          </span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
