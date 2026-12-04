import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { RapidFire, type RapidItem, Tick } from "../../editorial/interview";
import { type Layout, useLayout } from "../../editorial/layout";
import { ACCENT_INK, BAR, BLUE_INK, INK, INK_SOFT, PAPER, TABULAR, fmt, label, note } from "../../editorial/style";
import { NextLine, Note } from "../../editorial/ui";
import { I, MathRun } from "../../editorial/math";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { LOSS, METRICS } from "./data";
import { at, Axes, Curve, Drift, Fade, Headline, Kicker, Mark, OK, OK_INK, type Scale, Spot, Svg, WARM, WARM_INK, X0 } from "./parts";

/** Where the answers go: right of the list. */
const R_X = 780;
const R_END = 1740;
const LIST_TOP = 320;
const ROW = 56;

type Ctx = { w: (beat: string, phrase: string) => number; y: Layout["y"]; h: Layout["h"] };

// ── 13. RMSE, MAE and R-squared ─────────────────────────────────────────────

/** The page's five misses as a share of the total, added as they are and squared first. */
const Metrics: React.FC<{ c: Ctx }> = ({ c }) => {
  const frame = useCurrentFrame();
  const rmseAt = c.w("r-metrics", "RMSE");
  const squaresAt = c.w("r-metrics", "squares each miss");
  const dominateAt = c.w("r-metrics", "big misses dominate");
  const maeAt = c.w("r-mae", "MAE, mean absolute error");
  const unitsAt = c.w("r-mae", "Both are in the target's units");
  const useAt = c.w("r-mae", "use RMSE when");
  const r2At = c.w("r-r2", "R squared is the share");
  const noUnitsAt = c.w("r-r2-units", "no units");
  const valuesAt = c.w("r-values", "they come to");
  const misses = METRICS.true.map((t, i) => Math.abs(t - METRICS.pred[i]));
  const big = Math.max(...misses);
  // MAE's row comes first, as the plain reference "squared, the big misses
  // dominate" is read against; it is marked when MAE's own turn comes.
  const rows = [
    { name: "MAE adds the misses", vals: misses, at: rmseAt + 2 },
    { name: "RMSE squares them first", vals: misses.map((m) => m * m), at: squaresAt },
  ];
  const W = R_END - R_X - 40;
  return (
    <>
      <Note at={rmseAt - 4} x={R_X + 40} y={c.y(330)}>
        <span style={{ ...label(21, INK_SOFT), whiteSpace: "nowrap" }}>The page&apos;s five predictions: each miss&apos;s share of the total</span>
      </Note>
      {rows.map((r, i) => {
        const total = r.vals.reduce((a, b) => a + b, 0);
        const top = c.y(390) + i * c.h(110);
        const p = ease(frame, r.at, 16);
        let acc = 0;
        return (
          <React.Fragment key={r.name}>
            <div style={{ position: "absolute", left: R_X + 40, top, ...note(25, INK), fontWeight: 500, opacity: p, whiteSpace: "nowrap" }}>
              {i === 0 ? <Mark at={maeAt}>{r.name}</Mark> : r.name}
            </div>
            {r.vals.map((v, k) => {
              const left = R_X + 40 + (acc / total) * W * p;
              acc += v;
              const isBig = misses[k] === big;
              const lit = isBig ? ease(frame, dominateAt, 12) : 0;
              return (
                <div
                  key={k}
                  style={{
                    position: "absolute",
                    left,
                    top: top + c.h(38),
                    width: Math.max(0, (v / total) * W * p - 4),
                    height: c.h(40),
                    background: lit > 0 ? `color-mix(in srgb, ${WARM} ${100 * lit}%, ${BAR})` : BAR,
                    borderRadius: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    ...label(20, PAPER),
                    fontWeight: 500,
                    ...TABULAR,
                  }}
                >
                  {/* The share inks in once the bars are near their width:
                      while they grow from nothing, every label sits on its
                      neighbours. */}
                  <span style={{ opacity: ease(frame, r.at + 10, 8) }}>{v / total > 0.08 ? `${Math.round((100 * v) / total)}%` : ""}</span>
                </div>
              );
            })}
          </React.Fragment>
        );
      })}
      <Note at={dominateAt} x={R_X + 40} y={c.y(600)}>
        <span style={{ ...note(25, WARM_INK), fontWeight: 500, whiteSpace: "nowrap" }}>Squared, the two big misses dominate</span>
      </Note>
      {/* RMSE's root brings it back to the target's units too: the choice is
          about what a big miss costs, not about units. */}
      <Note at={unitsAt - 2} x={R_X + 40} y={c.y(652)}>
        <span style={{ ...note(25, INK), whiteSpace: "nowrap" }}>
          Both in the target&apos;s units
          <span style={{ opacity: ease(frame, useAt - 2, 10) }}>
            : <b>RMSE</b> when big misses cost more
          </span>
        </span>
      </Note>
      <Note at={r2At - 2} x={R_X + 40} y={c.y(704)}>
        <span style={{ ...note(25, INK), whiteSpace: "nowrap" }}>
          <MathRun>
            <I>R</I>²
          </MathRun>
          : the share of variance explained; 1 is perfect, 0 is no better than the mean
        </span>
        <br />
        <span style={{ ...note(23, INK_SOFT), whiteSpace: "nowrap", opacity: ease(frame, noUnitsAt - 2, 10) }}>
          no units: compares models on one dataset only
        </span>
      </Note>
      <Note at={valuesAt} x={R_X + 40} y={c.y(800)}>
        <span style={{ ...note(28, BLUE_INK), whiteSpace: "nowrap", ...TABULAR }}>
          RMSE <b>{fmt(METRICS.rmse)}</b> · MAE <b>{fmt(METRICS.mae)}</b> ·{" "}
          <MathRun>
            <I>R</I>²
          </MathRun>{" "}
          <b>{fmt(METRICS.r2)}</b>
        </span>
      </Note>
    </>
  );
};

// ── 14. Cross-entropy or MSE ────────────────────────────────────────────────

const Xent: React.FC<{ c: Ctx }> = ({ c }) => {
  const frame = useCurrentFrame();
  const at0 = c.w("r-xent", "Cross-entropy or MSE");
  const predictAt = c.w("r-xent", "Predict point oh one");
  const sqAt = c.w("r-xent", "squared error charges");
  const xentAt = c.w("r-xent", "Cross-entropy charges");
  const climbAt = c.w("r-xent", "keeps climbing");
  const useAt = c.w("r-xent-use", "So use cross-entropy");
  const gradAt = c.w("r-xent-use", "its gradient stays strong");
  const flatAt = c.w("r-xent-use", "goes flat");
  // Narrow enough that the notes beside it end inside the page margin.
  const box = { left: R_X + 80, right: R_X + 580, top: 380, bottom: 760 };
  const xs: Scale = { lo: 0, hi: 1, a: box.left, b: box.right };
  const ys: Scale = { lo: 0, hi: 5, a: c.y(box.bottom), b: c.y(box.top) };
  const clip = { left: box.left - 10, right: box.right + 10, top: c.y(box.top) - 14, bottom: c.y(box.bottom) + 10 };
  const sq = LOSS.p.map((p, i) => [p, LOSS.sq[i]] as const);
  const xe = LOSS.p.map((p, i) => [p, LOSS.xent[i]] as const);
  const mark = ease(frame, predictAt, 12);
  return (
    <>
      <Axes
        x={xs}
        y={ys}
        xTicks={[0, 0.5, 1]}
        yTicks={[0, 1, 2, 3, 4, 5]}
        xTitle="predicted probability, for a true positive"
        yTitle="the loss"
        at={at0 - 4}
      />
      <Curve points={sq} x={xs} y={ys} at={sqAt - 4} dur={18} color={BAR} width={3.6} clip={clip} />
      {/* Cross-entropy is the answer, so it is drawn in the answer's green. */}
      <Curve points={[...xe].reverse()} x={xs} y={ys} at={xentAt - 4} dur={22} color={OK} width={3.6} clip={clip} />
      <Svg opacity={mark}>
        <line x1={at(xs, LOSS.at)} x2={at(xs, LOSS.at)} y1={c.y(box.top)} y2={c.y(box.bottom)} stroke={INK_SOFT} strokeWidth={1.4} strokeDasharray="3 5" />
        <circle cx={at(xs, LOSS.at)} cy={at(ys, LOSS.sqAt)} r={8 * ease(frame, sqAt, 10)} fill={BAR} />
        <circle cx={at(xs, LOSS.at)} cy={at(ys, LOSS.xentAt)} r={8 * ease(frame, xentAt, 10)} fill={OK} />
      </Svg>
      <Note at={predictAt} x={box.right + 30} y={c.y(box.top) + c.h(10)}>
        <span style={{ ...note(24, INK_SOFT), whiteSpace: "nowrap", ...TABULAR }}>Predict {LOSS.at} for a true positive:</span>
      </Note>
      <Note at={sqAt + 2} x={box.right + 30} y={c.y(box.top) + c.h(56)}>
        <span style={{ ...note(26, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          Squared error <span style={TABULAR}>{fmt(LOSS.sqAt)}</span>
        </span>
      </Note>
      <Note at={xentAt + 2} x={box.right + 30} y={c.y(box.top) + c.h(100)}>
        <span style={{ ...note(26, OK_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          Cross-entropy <span style={TABULAR}>{fmt(LOSS.xentAt)}</span>
        </span>
      </Note>
      <Note at={climbAt} x={box.right + 30} y={c.y(box.top) + c.h(170)}>
        <span style={{ ...note(24, ACCENT_INK), whiteSpace: "nowrap" }}>More confidently wrong:</span>
        <br />
        <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>it keeps climbing</span>
      </Note>
      {/* The answer, and why: how hard each loss still pushes on the logit
          behind a sigmoid when the model is this wrong. */}
      <Note at={useAt - 2} x={box.right + 30} y={c.y(box.top) + c.h(250)}>
        <span style={{ ...note(28, OK_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          <Mark at={useAt + 4}>So use cross-entropy</Mark>
        </span>
      </Note>
      <Note at={gradAt - 2} x={box.right + 30} y={c.y(box.top) + c.h(302)}>
        <div style={{ whiteSpace: "nowrap" }}>
          <div style={{ ...label(21, INK_SOFT), fontWeight: 500 }}>
            Gradient at <span style={TABULAR}>{LOSS.at}</span>, behind a sigmoid:
          </div>
          <div style={{ ...note(24, OK_INK), fontWeight: 500 }}>
            Cross-entropy <span style={TABULAR}>{fmt(LOSS.xentGrad)}</span>
          </div>
          <div style={{ ...note(24, BLUE_INK), fontWeight: 500, opacity: ease(frame, flatAt - 4, 10) }}>
            Squared error <span style={TABULAR}>{fmt(LOSS.sqGrad)}</span>
            <span style={{ color: ACCENT_INK }}>: flat</span>
          </div>
        </div>
      </Note>
    </>
  );
};

// ── 15. Choosing between two models ─────────────────────────────────────────

const Select: React.FC<{ c: Ctx }> = ({ c }) => {
  const frame = useCurrentFrame();
  const steps = [
    { text: "Compare on validation data", at: c.w("r-select", "compare them on validation data") },
    { text: "With a metric that matches the goal", at: c.w("r-select", "a metric that matches the goal") },
    { text: "Weigh speed, interpretability and cost", at: c.w("r-select", "weigh speed") },
  ];
  const noiseAt = c.w("r-close", "If the gap is within its noise");
  const simplerAt = c.w("r-close", "take the simpler one");
  const testAt = c.w("r-close", "score the winner once");
  return (
    <>
      {steps.map((s, i) => (
        <Note key={s.text} at={s.at - 2} x={R_X + 40} y={c.y(380) + i * c.h(72)}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Tick at={s.at + 2} size={26} />
            <span style={{ ...note(30, INK), whiteSpace: "nowrap" }}>{s.text}</span>
          </div>
        </Note>
      ))}
      <Note at={noiseAt - 2} x={R_X + 40} y={c.y(380) + 3 * c.h(72) + c.h(20)}>
        <span style={{ ...note(32, OK_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
          Gap within its noise? <span style={{ opacity: ease(frame, simplerAt - 4, 10) }}><Mark at={simplerAt}>Take the simpler one</Mark></span>
        </span>
        <br />
        <span style={{ ...note(23, INK_SOFT), whiteSpace: "nowrap" }}>A paired bootstrap on held-out predictions measures that noise</span>
      </Note>
      <Note at={testAt - 2} x={R_X + 40} y={c.y(380) + 3 * c.h(72) + c.h(130)}>
        <span style={{ ...note(28, INK), whiteSpace: "nowrap" }}>
          Then score the winner <b>once</b>, on the untouched test set
        </span>
      </Note>
    </>
  );
};

/**
 * The quick round, questions 13 to 15: the numbered list on the left, ticked
 * as the round goes, each answer on the right. The last stays up through the
 * bridge into Part 4.
 */
export const RapidScene: React.FC = () => {
  const n = useNarration();
  const { y, h } = useLayout();
  const c: Ctx = { w: (b, p) => n.word(b, p), y, h };

  const from = n.beat("rapid-in").from;
  const threeAt = n.word("rapid-in", "three you can answer");
  const breathAt = n.word("rapid-in", "in a breath");
  const nextAt = n.word("next", "Next", { nth: 2 });
  const end = n.beat("next").from;

  const items: RapidItem[] = [
    { n: 13, label: (
        <>
          RMSE, MAE and{" "}
          <MathRun>
            <I>R</I>²
          </MathRun>
        </>
      ), beat: "r-metrics", body: <Metrics c={c} /> },
    { n: 14, label: "Cross-entropy or MSE", beat: "r-xent", body: <Xent c={c} /> },
    { n: 15, label: "Choosing between two models", beat: "r-select", body: <Select c={c} /> },
  ].map(({ beat, ...item }) => ({ ...item, at: n.beat(beat).from }));
  const lastAt = n.beat("r-select").from;

  return (
    <AbsoluteFill>
      <Sfx name="el-whoosh" at={from} level={-34} />
      {items.map((item) => (
        <Sfx key={item.n} name="el-tap" at={item.at} level={-34} />
      ))}
      <Sfx name="el-chime" at={end} level={-34} />

      <Drift from={from} to={n.beat("next").to + 40} scale={0.015}>
        <Kicker at={from}>Questions 13 to 15</Kicker>
        <Headline lead="Three you can answer" turn="in a breath." at={threeAt - 6} turnAt={breathAt - 4} size={64} />
        <Spot id="da-sql-stopwatch" video="da-sql" at={from + 6} left={1640} top={y(112)} width={130} height={140} />

        <RapidFire
          items={items.map((it) => (it.n === 15 ? { ...it, body: undefined } : it))}
          x={X0}
          top={y(LIST_TOP) + h(40)}
          rowH={h(ROW)}
          width={600}
          at={breathAt}
          end={end}
        />
        <Fade from={lastAt - 6}>
          <Select c={c} />
        </Fade>

        <NextLine at={nextAt} x={R_X + 40} y={y(800)} width={900}>
          models and features
        </NextLine>
      </Drift>
    </AbsoluteFill>
  );
};
