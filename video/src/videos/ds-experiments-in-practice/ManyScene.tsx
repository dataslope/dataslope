import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BLUE_INK, INK, INK_SOFT, TABULAR, label, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { SANS } from "../../theme/fonts";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { FAMILY, METRICS } from "./data";
import { at, Axes, CONTROL, Curve, Drift, OK, OK_INK, PanelTitle, type Scale, TREAT, WARM, WARM_INK, X0 } from "./parts";

/** The curve and the ten metrics take the same place, one after the other. */
const CURVE = { x0: 200, x1: 960, top: 420, base: 770 };
const TEN = { x0: 200, x1: 960, top: 420, base: 770 };
/** The cut-offs beside the metrics: each one's line sample, then its text. */
const LEGEND_X = 1060;
const TEXT_X = LEGEND_X + 60;
const LEGEND_Y = [0, 72, 160];
/** What follows the cut-offs: the rule and the ranks that decide it. */
const RULE_Y = 288;
const RANK_Y = 334;
const RANK_H = 42;

/** log10, for the p-value axis. */
const lg = (v: number) => Math.log10(v);

/**
 * Question 6. First the page's curve: the chance of at least one false alarm
 * in k tests at 5%, 64% at twenty. In its place, ten simulated metrics (three with a
 * real effect) by rank against three cut-offs on a log scale: 0.05 keeps five,
 * two of them false; Bonferroni's 0.005 keeps two and drops a real one;
 * Benjamini-Hochberg's staircase (rank k's bar is k/10 of 0.05) keeps every
 * rank up to the last one under its bar, the three real ones. On a log scale
 * ranks 3 to 5 sit within a few pixels of their steps, so the deciding
 * comparisons are also printed beside the legend, and the kept ranks are
 * ringed and fenced off.
 */
export const ManyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("many").from;
  const qAt = n.word("many", "Question six");
  const textAt = n.word("many", "What is the multiple comparisons problem");
  const eachAt = n.word("many", "Each test at a five percent level");
  const oneAt = n.word("many", "one in twenty chance");
  const twentyAt = n.word("many-20", "Read twenty independent metrics");
  const sixtyAt = n.word("many-20", "sixty-four percent");
  const tenAt = n.word("many-fix", "Here are ten simulated metrics");
  const realAt = n.word("many-fix", "three of them really moved");
  const fiveAt = n.word("many-fix", "Five come in under point oh five");
  const falseAt = n.word("many-fix", "two of those are false alarms");
  const bonfAt = n.word("many-bonf", "Bonferroni divides");
  const keepsTwoAt = n.word("many-bonf", "It keeps two");
  const dropsAt = n.word("many-bonf", "it drops a real one");
  const bhAt = n.word("many-bh", "Benjamini-Hochberg controls");
  const fdrAt = n.word("many-bh", "the false discovery rate");
  const ruleAt = n.word("many-bh", "It gives the smallest p-value a bar");
  const keepAt = n.word("many-bh", "keeps everything up to the last one under its bar");
  const keepsThreeAt = n.word("many-bh", "the three real ones");
  const primaryAt = n.word("many-end", "name one primary metric");
  const end = n.beat("many-end").to;

  // The curve: 1 - 0.95^k.
  const kx: Scale = { lo: 0, hi: 20.5, a: CURVE.x0, b: CURVE.x1 };
  const ky: Scale = { lo: 0, hi: 0.7, a: y(CURVE.base), b: y(CURVE.top) };
  const fam = FAMILY.k.map((k, i) => [k, FAMILY.p[i]] as [number, number]);

  // The ten metrics: p by rank, log scale.
  const rx: Scale = { lo: 0.4, hi: 10.6, a: TEN.x0, b: TEN.x1 };
  // Headroom above p = 1 holds the key, clear of that row's gridline.
  const ry: Scale = { lo: lg(0.0003), hi: lg(4), a: y(TEN.base), b: y(TEN.top) };
  const py = (p: number) => at(ry, lg(p));
  const m = METRICS.m;
  const cut = 0.05;
  const bonf = METRICS.bonferroniCut;
  const stair = Array.from({ length: m }, (_, i) => [i + 1, ((i + 1) / m) * cut] as const);
  const stairPath = stair
    .map(([r, v], i) => {
      const x0 = at(rx, r - 0.5);
      const x1 = at(rx, r + 0.5);
      return `${i ? "L" : "M"}${x0.toFixed(1)},${py(v).toFixed(1)} L${x1.toFixed(1)},${py(v).toFixed(1)}`;
    })
    .join(" ");
  const cutP = ease(frame, fiveAt, 14);
  const bonfP = ease(frame, bonfAt + 4, 14);
  const bhP = ease(frame, ruleAt + 2, 26);
  // Benjamini-Hochberg keeps every rank up to the last one under its bar.
  const lastKept = Math.max(0, ...METRICS.rows.filter((r) => r.p <= r.bar).map((r) => r.rank));
  const fenceX = (at(rx, lastKept) + at(rx, lastKept + 1)) / 2;
  const fence = ease(frame, keepAt + 4, 14);
  const fenceTop = py(METRICS.rows[lastKept - 1]?.p ?? cut) + 40;
  const topY = y(CURVE.top) - 4;
  const deciding = METRICS.rows.filter((r) => r.rank >= lastKept && r.rank <= lastKept + 2);
  const rightIn = ease(frame, tenAt - 4, 12);
  const curveOut = ease(frame, tenAt - 16, 10);

  const legend = [
    { color: INK, dash: "6 5", text: `Under 0.05: keeps ${METRICS.counts.raw}, ${METRICS.counts.rawFalse} false`, at: fiveAt + 4, ink: INK },
    { color: WARM, dash: undefined, text: `Bonferroni (0.05 ÷ ${m}): keeps ${METRICS.counts.bonferroni}`, at: keepsTwoAt, ink: WARM_INK },
    // Named as the narration names it, so its notes below have a heading;
    // what it keeps arrives with the answer.
    { color: OK, dash: undefined, text: "Benjamini-Hochberg", tail: `: keeps ${METRICS.counts.bh}`, tailAt: keepsThreeAt, at: bhAt, ink: OK_INK },
  ];

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={twentyAt + 2} level={-36} />
      <Sfx name="el-tap" at={sixtyAt} level={-35} />
      <Sfx name="el-pop" at={tenAt} level={-37} />
      <Sfx name="el-scratch" at={falseAt} level={-35} />
      <Sfx name="el-pencil" at={bonfAt + 4} level={-37} />
      <Sfx name="el-pencil" at={ruleAt + 2} level={-37} />
      <Sfx name="el-pop" at={keepAt + 6} level={-37} />
      <Sfx name="el-pop" at={primaryAt} level={-36} />

      <Drift from={from} to={end + 30}>
        <QuestionCard n={6} at={qAt - 4} textAt={textAt - 4} size={62}>
          What is the multiple comparisons problem?
        </QuestionCard>
        <Note at={eachAt} x={X0} y={y(300)}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            Each test at 5%: <span style={{ opacity: ease(frame, oneAt, 10) }}>a one-in-twenty chance of a false alarm</span>
          </span>
        </Note>

        {/* How fast "at least one" climbs; it leaves for the ten metrics. */}
        <div style={{ opacity: 1 - curveOut }}>
          <PanelTitle x={CURVE.x0 - 20} y={y(CURVE.top) - 54} at={twentyAt - 6}>
            Chance of at least one false alarm
          </PanelTitle>
          <Axes x={kx} y={ky} xTicks={[1, 5, 10, 15, 20]} yTicks={[0, 0.2, 0.4, 0.6]} yFormat={(v) => `${Math.round(v * 100)}%`} xTitle="independent metrics read, none really moved" at={twentyAt - 8} />
          <Curve points={fam} x={kx} y={ky} at={twentyAt} dur={Math.max(18, sixtyAt - twentyAt)} color={ACCENT} />
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <circle cx={at(kx, 1)} cy={at(ky, FAMILY.p[0])} r={7 * ease(frame, twentyAt, 8)} fill={ACCENT} />
            <circle cx={at(kx, 20)} cy={at(ky, FAMILY.at20)} r={9 * ease(frame, sixtyAt, 8)} fill={ACCENT} />
          </svg>
          <Note at={twentyAt + 2} x={at(kx, 1) + 16} y={at(ky, FAMILY.p[0]) - 6}>
            <span style={{ ...label(22, ACCENT_INK), fontWeight: 500, ...TABULAR }}>5%</span>
          </Note>
          <Note at={sixtyAt} x={at(kx, 20) - 90} y={at(ky, FAMILY.at20) - 48}>
            <span style={{ ...note(28, ACCENT_INK), fontWeight: 500, ...TABULAR }}>{Math.round(FAMILY.at20 * 100)}%</span>
          </Note>
        </div>

        {/* Ten metrics against three cut-offs. */}
        <div style={{ opacity: rightIn }}>
          <PanelTitle x={TEN.x0 - 20} y={y(TEN.top) - 54} at={tenAt}>
            Ten simulated metrics, by p-value
          </PanelTitle>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <line x1={TEN.x0} x2={TEN.x1} y1={y(TEN.base)} y2={y(TEN.base)} stroke={INK} strokeWidth={1.6} />
            {[0.001, 0.01, 0.1, 1].map((v) => (
              <g key={v}>
                <line x1={TEN.x0} x2={TEN.x1} y1={py(v)} y2={py(v)} stroke={INK_SOFT} strokeWidth={1} strokeDasharray="2 6" opacity={0.45} />
                <text x={TEN.x0 - 12} y={py(v) + 7} textAnchor="end" style={{ fontFamily: SANS, fontSize: 22, fill: INK_SOFT, fontVariantNumeric: "tabular-nums" }}>
                  {v}
                </text>
              </g>
            ))}
            {METRICS.rows.map((r) => (
              <text key={r.rank} x={at(rx, r.rank)} y={y(TEN.base) + 30} textAnchor="middle" style={{ fontFamily: SANS, fontSize: 22, fill: INK_SOFT, fontVariantNumeric: "tabular-nums" }}>
                {r.rank}
              </text>
            ))}
            <text x={TEN.x1} y={y(TEN.base) + 62} textAnchor="end" style={{ fontFamily: SANS, fontSize: 22, fontWeight: 500, fill: INK_SOFT }}>
              rank, smallest p first
            </text>

            {/* The three cut-offs. */}
            <line x1={TEN.x0} x2={TEN.x0 + (TEN.x1 - TEN.x0) * cutP} y1={py(cut)} y2={py(cut)} stroke={INK} strokeWidth={2} strokeDasharray="6 5" />
            <line x1={TEN.x0} x2={TEN.x0 + (TEN.x1 - TEN.x0) * bonfP} y1={py(bonf)} y2={py(bonf)} stroke={WARM} strokeWidth={3} />
            <path d={stairPath} fill="none" stroke={OK} strokeWidth={3} pathLength={1} strokeDasharray={`${bhP} 1`} />

            {/* The metrics. */}
            {METRICS.rows.map((r, i) => {
              const s = ease(frame, tenAt + 2 + i * 1.5, 8);
              const real = ease(frame, realAt + i * 0.5, 10);
              const fa = !r.real && r.raw ? ease(frame, falseAt, 10) : 0;
              const dropped = r.real && !r.bonferroni ? ease(frame, dropsAt, 10) : 0;
              const fill = r.real && real > 0.5 ? TREAT : CONTROL;
              return (
                <g key={r.rank}>
                  <circle cx={at(rx, r.rank)} cy={py(r.p)} r={13 * s} fill={fill} />
                  {fa > 0 ? <circle cx={at(rx, r.rank)} cy={py(r.p)} r={22} fill="none" stroke={ACCENT} strokeWidth={3} opacity={fa} /> : null}
                  {dropped > 0 ? <circle cx={at(rx, r.rank)} cy={py(r.p)} r={22} fill="none" stroke={WARM} strokeWidth={3} strokeDasharray="4 4" opacity={dropped} /> : null}
                  {r.bh ? <circle cx={at(rx, r.rank)} cy={py(r.p)} r={26} fill="none" stroke={OK} strokeWidth={3} opacity={ease(frame, keepAt + 4 + r.rank * 2, 10)} /> : null}
                </g>
              );
            })}

            {/* What Benjamini-Hochberg keeps: everything left of the fence,
                drawn below the rings and down between the rank labels. */}
            <line x1={fenceX} x2={fenceX} y1={fenceTop} y2={fenceTop + (y(TEN.base) + 40 - fenceTop) * fence} stroke={OK} strokeWidth={2.5} strokeDasharray="7 6" />
          </svg>
          <Note at={keepAt + 12} x={fenceX + 12} y={y(TEN.base) - h(86)}>
            <span style={{ ...label(24, OK_INK), fontWeight: 500, whiteSpace: "nowrap" }}>← keeps ranks 1–{lastKept}</span>
          </Note>
          <Note at={realAt + 2} x={TEN.x0 + 10} y={y(TEN.top) + 4}>
            <span style={{ ...label(22, BLUE_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
              <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 7, background: TREAT, marginRight: 8 }} />
              really moved
              <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 7, background: CONTROL, margin: "0 8px 0 22px" }} />
              didn’t
            </span>
          </Note>
        </div>

        {/* What each cut-off keeps. */}
        {legend.map((l, i) => (
          <Note key={l.text} at={l.at} x={LEGEND_X} y={topY + LEGEND_Y[i]}>
            <span style={{ display: "flex", alignItems: "center", gap: TEXT_X - LEGEND_X - 44 }}>
              <svg width={44} height={10} style={{ overflow: "visible", flexShrink: 0 }}>
                <line x1={0} x2={44} y1={5} y2={5} stroke={l.color} strokeWidth={l.dash ? 2 : 3} strokeDasharray={l.dash} />
              </svg>
              {/* No TABULAR: it spaces out the hyphen in "Benjamini-Hochberg". */}
              <span style={{ ...note(26, l.ink), fontWeight: 500, whiteSpace: "nowrap" }}>
                {l.text}
                {"tail" in l ? <span style={{ opacity: ease(frame, l.tailAt ?? l.at, 10) }}>{l.tail}</span> : null}
              </span>
            </span>
          </Note>
        ))}
        <Note at={dropsAt + 2} x={TEXT_X} y={topY + LEGEND_Y[1] + 40}>
          <span style={{ ...label(23, INK_SOFT), fontWeight: 500, whiteSpace: "nowrap" }}>Safe, but it drops a real one</span>
        </Note>
        <Note at={fdrAt + 2} x={TEXT_X} y={topY + LEGEND_Y[2] + 40}>
          <div style={{ ...label(23, INK_SOFT), fontWeight: 500, whiteSpace: "nowrap", lineHeight: 1.3 }}>
            Controls the false discovery rate:
            <br />
            the expected share of false hits
          </div>
        </Note>

        {/* The rule, and the three ranks that decide it. */}
        <Note at={ruleAt + 4} x={TEXT_X} y={topY + RULE_Y}>
          <span style={{ ...note(25, INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            Rank <i>k</i>’s bar: <i>k</i>/{m} × {cut}
          </span>
        </Note>
        {deciding.map((r, i) => {
          const under = r.p <= r.bar;
          return (
            <Note key={r.rank} at={keepAt - 6 + i * 4} x={TEXT_X} y={topY + RANK_Y + i * RANK_H}>
              <span style={{ display: "grid", gridTemplateColumns: "112px 116px 40px 104px auto", alignItems: "baseline", ...note(26, under ? INK : INK_SOFT), fontWeight: 500, whiteSpace: "nowrap" }}>
                <span>rank {r.rank}</span>
                <span style={TABULAR}>{r.p.toFixed(4)}</span>
                <span style={{ textAlign: "center" }}>{under ? "≤" : ">"}</span>
                <span style={TABULAR}>{r.bar.toFixed(3)}</span>
                <span>{under ? "kept" : "over"}</span>
              </span>
            </Note>
          );
        })}
        <Note at={primaryAt - 2} x={X0} y={y(TEN.base) + 88}>
          <span style={{ ...note(30, INK), fontWeight: 500, whiteSpace: "nowrap" }}>Better still: name one primary metric before the test starts.</span>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
