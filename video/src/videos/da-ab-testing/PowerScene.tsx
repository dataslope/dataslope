import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BLUE_INK, INK, INK_SOFT, TABULAR, fmt, label, note } from "../../editorial/style";
import { onTint } from "../../editorial/tint";
import { Note, Num } from "../../editorial/ui";
import { ds } from "../../theme/brand";
import { SANS } from "../../theme/fonts";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ERRORS, SAMPLE } from "./data";
import { A_COLOR, at, B_COLOR, B_INK, curvePath, Drift, Mark, OK, OK_INK, Phi, pulse, type Scale, Svg, WARM, WARM_INK, X0 } from "./parts";

const TOP = 330;
/** Question 10's bars: users per arm for each lift. */
const BARS = { x0: X0 + 260, max: 620, y: 640, pitch: 92 };
/** Questions 11 and 12: the null and the alternative, across the page until
 *  power against n comes back beside them at question 12. */
const CURVES = { x0: 140, x1: 1000, wide: 1700, base: 790, height: 330 };
const POWER = { x0: 1170, x1: 1760, base: 790, top: 430 };

/** To the nearest ten, as the narration says it: the formula's last digit
 *  changes with the version of it a calculator uses. */
const count = (v: number) => (Math.round(v / 10) * 10).toLocaleString("en-US");

/**
 * Questions 10, 11 and 12. The course's sample sizes, about 3,840 users per arm
 * to catch 10% rising to 12% and about 14,750 to catch 11%, drawn to scale beside
 * power against users for three lifts, which comes in as power is named, goes
 * for question 11 and is back at "Power rises with more users"; then the two curves every power
 * calculation is about: what a test sees with no effect and with one placed
 * for 80% power, alpha the null's two tails past ±1.96, beta the
 * alternative's share short of the line, power the rest; and the line moved
 * one way and the other.
 */
export const PowerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("power").from;
  const qAt = n.word("power", "Question ten");
  const textAt = n.word("power", "Why does sample size matter");
  // The question is long, so each half is lit as it is asked.
  const sizeAt = n.word("power", "sample size matter");
  const askedMdeAt = n.word("power", "minimum detectable effect");
  const answerAt = n.beat("power-mde").from;
  const shrinkAt = n.word("power-mde", "Bigger samples shrink");
  const mdeAt = n.word("power-mde", "the minimum detectable effect");
  const pickAt = n.word("power-mde", "Pick it before launch");
  const powerAt = n.word("power-is", "Power is");
  const followsAt = n.word("power-mde", "the sample size follows");
  const worthAt = n.word("power-worth", "worth the cost of shipping");
  const twelveAt = n.word("power-n", "rising to twelve");
  const nAt = n.word("power-n", "three thousand eight hundred forty");
  const halveAt = n.word("power-n", "Halve the lift");
  const fourteenAt = n.word("power-n", "fourteen thousand seven hundred fifty");
  const fourAt = n.word("power-n", "nearly four times");
  const q11At = n.word("errors", "Question eleven");
  const q11TextAt = n.word("errors", "What are Type one");
  const falsePosAt = n.word("errors", "a false positive");
  const alphaAt = n.word("errors-alpha", "Its rate is alpha");
  const splitAt = n.word("errors-alpha", "split evenly");
  const falseNegAt = n.word("errors-beta", "a false negative");
  const betaAt = n.word("errors-beta", "Its rate is beta");
  const q12At = n.word("power-def", "Question twelve");
  const q12TextAt = n.word("power-def", "What is statistical power");
  const minusAt = n.word("power-def", "one minus beta");
  const eightyAt = n.word("power-def", "Eighty percent");
  const risesAt = n.word("power-def", "Power rises");
  const biggerAt = n.word("power-def", "bigger effects");
  const moveAt = n.word("power-def", "Moving the line");
  const onlyAt = n.word("power-def", "Only more data");
  const end = n.beat("peek-in").to;
  const out10 = q11At - 4;

  // ── Question 10 ──
  // In the power panel's blues: 10% to 12% its middle curve, 10% to 11% its darkest.
  const sizes = [
    { label: "10% → 12%", users: SAMPLE.twelve, at: twelveAt, numAt: nAt, color: A_COLOR, ink: BLUE_INK },
    { label: "10% → 11%", users: SAMPLE.eleven, at: halveAt, numAt: fourteenAt, color: ds("blue", 800), ink: ds("blue", 800) },
  ];
  const unit = BARS.max / SAMPLE.eleven;

  // ── Questions 11 and 12: the line moves, then comes back ──
  // The bells give the right of the page back as the power curves return.
  const narrow = ease(frame, risesAt - 20, 20);
  const zs: Scale = { lo: -3.5, hi: ERRORS.shift + 3.5, a: CURVES.x0, b: CURVES.wide + (CURVES.x1 - CURVES.wide) * narrow };
  const base = y(CURVES.base);
  const height = h(CURVES.height);
  const wobble = ease(frame, moveAt, 22) - ease(frame, moveAt + 30, 22) - 0.8 * (ease(frame, moveAt + 60, 22) - ease(frame, moveAt + 90, 22));
  const crit = ERRORS.crit + 0.6 * wobble;
  // Two-sided: alpha is both of the null's tails past the line.
  const alphaNow = 2 * (1 - Phi(crit));
  const betaNow = Phi(crit - ERRORS.shift);
  const curvesP = ease(frame, q11At + 6, 16);
  const alphaP = ease(frame, alphaAt - 4, 12);
  const betaP = ease(frame, betaAt - 4, 12);
  const powerP = ease(frame, minusAt - 2, 12);

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={mdeAt} level={-34} />
      <Sfx name="el-tap" at={nAt} level={-34} />
      <Sfx name="el-pop" at={fourAt} level={-32} />
      <Sfx name="el-scratch" at={alphaAt} level={-34} />
      <Sfx name="el-scratch" at={betaAt} level={-34} />
      <Sfx name="el-pop" at={eightyAt} level={-32} />
      <Sfx name="el-whoosh" at={moveAt} level={-36} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={10} at={qAt - 4} textAt={textAt - 4} out={out10} size={60}>
          Why does{" "}
          <Mark at={sizeAt} out={answerAt} tight>
            sample size
          </Mark>{" "}
          matter, and what is a{" "}
          <Mark at={askedMdeAt} out={answerAt} tight>
            minimum detectable effect
          </Mark>
          ?
        </QuestionCard>
        <QuestionCard n={11} at={q11At} textAt={q11TextAt - 2} out={q12At - 4} size={60}>
          What are Type I and Type II errors?
        </QuestionCard>
        <QuestionCard n={12} at={q12At} textAt={q12TextAt - 2} size={60}>
          What is statistical power?
        </QuestionCard>

        {/* ── Question 10 ── */}
        <Note at={shrinkAt - 2} x={X0} y={y(TOP)} out={out10}>
          <span style={{ ...note(27, INK), whiteSpace: "nowrap" }}>More users, a smaller standard error, smaller effects detectable</span>
        </Note>
        <Note at={mdeAt - 4} x={X0} y={y(TOP + 56)} out={out10}>
          <span style={{ ...note(27, INK), whiteSpace: "nowrap" }}>
            <b>MDE</b>, minimum detectable effect: the smallest lift you want to catch
          </span>
        </Note>
        <Note at={pickAt - 2} x={X0} y={y(TOP + 112)} out={out10}>
          <span style={{ ...note(27, INK_SOFT), whiteSpace: "nowrap" }}>
            Set it before launch, with power and significance
            <span style={{ opacity: ease(frame, followsAt - 2, 10), color: INK }}>, and the sample size follows</span>
          </span>
        </Note>
        <Note at={worthAt - 4} x={X0} y={y(TOP + 168)} out={out10}>
          <span style={{ ...note(27, INK), whiteSpace: "nowrap" }}>
            Pick the MDE as the <b>smallest lift worth the cost of shipping</b>
          </span>
        </Note>
        <Note at={twelveAt - 6} x={X0} y={y(BARS.y) - h(64)} out={out10}>
          <span style={{ ...label(22, INK_SOFT), whiteSpace: "nowrap" }}>Users needed in each arm, to the nearest ten: 80% power, 5% significance</span>
        </Note>
        {sizes.map((s, i) => {
          const p = ease(frame, s.at, 20);
          const top = y(BARS.y) + i * h(BARS.pitch);
          return (
            <React.Fragment key={s.label}>
              <div style={{ position: "absolute", left: X0, top: top + 4, ...label(24, INK), whiteSpace: "nowrap", opacity: ease(frame, s.at - 4, 10) * (1 - ease(frame, out10, 10)), ...TABULAR }}>
                {s.label}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: BARS.x0,
                  top,
                  width: s.users * unit * p,
                  height: h(44),
                  background: s.color,
                  borderRadius: 3,
                  opacity: 1 - ease(frame, out10, 10),
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: BARS.x0 + s.users * unit * p + 16,
                  top: top + 6,
                  ...note(28, s.ink),
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                  opacity: ease(frame, s.numAt - 2, 10) * (1 - ease(frame, out10, 10)),
                  ...TABULAR,
                }}
              >
                {count(s.users)}
              </div>
            </React.Fragment>
          );
        })}
        <Note at={fourAt - 2} x={BARS.x0} y={y(BARS.y) + 2 * h(BARS.pitch) + h(4)} out={out10}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap", ...TABULAR }}>Half the lift, {fmt(SAMPLE.ratio)} times the users</span>
        </Note>

        {/* ── Questions 11 and 12: no effect, and an effect placed for 80% power ── */}
        <Svg opacity={curvesP}>
          {/* Fills first, alpha's tails over the power they sit inside, then the outlines. */}
          <path d={curvePath(zs, base, height, ERRORS.shift, zs.lo, crit, true)} fill={WARM} opacity={0.6 * betaP} />
          <path d={curvePath(zs, base, height, ERRORS.shift, crit, zs.hi, true)} fill={OK} opacity={0.45 * powerP} />
          <path d={curvePath(zs, base, height, 0, crit, zs.hi, true)} fill={ACCENT} opacity={0.85 * alphaP} />
          <path d={curvePath(zs, base, height, 0, zs.lo, -crit, true)} fill={ACCENT} opacity={0.85 * alphaP} />
          <path d={curvePath(zs, base, height, 0, zs.lo, zs.hi)} fill="none" stroke={INK_SOFT} strokeWidth={2.4} />
          <path d={curvePath(zs, base, height, ERRORS.shift, zs.lo, zs.hi)} fill="none" stroke={B_COLOR} strokeWidth={2.8} />
          <line x1={CURVES.x0} x2={CURVES.x1} y1={base} y2={base} stroke={INK} strokeWidth={1.4} />
          <line x1={at(zs, crit)} x2={at(zs, crit)} y1={base - height - 14} y2={base} stroke={INK} strokeWidth={2} strokeDasharray="6 5" />
          <line x1={at(zs, -crit)} x2={at(zs, -crit)} y1={base - height - 14} y2={base} stroke={INK} strokeWidth={2} strokeDasharray="6 5" />
          <text x={at(zs, 0)} y={base + 28} textAnchor="middle" style={{ fontFamily: SANS, fontSize: 22, fontWeight: 500, fill: INK_SOFT }}>
            no effect
          </text>
          <text x={at(zs, ERRORS.shift)} y={base + 28} textAnchor="middle" style={{ fontFamily: SANS, fontSize: 22, fontWeight: 500, fill: B_INK }}>
            a real effect
          </text>
          <text x={at(zs, crit)} y={base - height - 24} textAnchor="middle" style={{ fontFamily: SANS, fontSize: 22, fontWeight: 500, fill: INK_SOFT }}>
            declare a winner past here
          </text>
          <text x={at(zs, -crit)} y={base - height - 24} textAnchor="middle" style={{ fontFamily: SANS, fontSize: 22, fontWeight: 500, fill: INK_SOFT }}>
            or a loser past here
          </text>
        </Svg>
        <Note at={falsePosAt - 2} x={X0} y={y(TOP)} out={q12At - 4}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            <b style={{ color: ACCENT_INK }}>Type I</b>: a false positive, a winner with no effect
            <span style={{ opacity: ease(frame, alphaAt - 2, 10) }}>
              {" "}
              (α = <Num>{Math.round(ERRORS.alpha * 100)}%</Num>
              <span style={{ opacity: ease(frame, splitAt - 2, 10) }}>, half in each tail</span>)
            </span>
          </span>
        </Note>
        <Note at={falseNegAt - 2} x={X0} y={y(TOP + 48)} out={q12At - 4}>
          <span style={{ ...note(26, INK), whiteSpace: "nowrap" }}>
            <b style={{ color: WARM_INK }}>Type II</b>: a false negative, a real effect missed
            <span style={{ opacity: ease(frame, betaAt - 2, 10), ...TABULAR }}> (β = {Math.round(ERRORS.beta * 100)}%)</span>
          </span>
        </Note>
        {/* Alpha is both of the null's tails: half of it labelled at each. */}
        <Note at={alphaAt + 4} x={at(zs, crit) + 30} y={base - h(72)}>
          <span style={{ ...label(24, onTint(ACCENT_INK, powerP)), whiteSpace: "nowrap" }}>
            <Num>{fmt(alphaNow * 50, 1)}%</Num>
          </span>
        </Note>
        <Note at={alphaAt + 4} x={at(zs, -crit) - 30} y={base - h(72)} align="right">
          <span style={{ ...label(24, ACCENT_INK), whiteSpace: "nowrap" }}>
            <Num>{fmt(alphaNow * 50, 1)}%</Num>
          </span>
        </Note>
        <Note at={betaAt + 4} x={at(zs, crit) - 14} y={base - h(36)} align="right">
          <span style={{ ...label(24, INK), whiteSpace: "nowrap", ...TABULAR }}>β {fmt(betaNow * 100, 1)}%</span>
        </Note>
        <Note at={minusAt - 2} x={X0} y={y(TOP)}>
          <span style={{ ...note(27, INK), whiteSpace: "nowrap", ...TABULAR }}>
            <b style={{ color: OK_INK }}>Power</b> = 1 − β: the chance of catching a real effect
            <span style={{ opacity: ease(frame, eightyAt - 2, 10) }}>, usually {Math.round(ERRORS.power * 100)}%</span>
          </span>
        </Note>
        <Note at={moveAt + 4} x={X0} y={y(TOP + 48)}>
          <span style={{ ...note(25, INK), whiteSpace: "nowrap" }}>
            Moving the line trades one error for the other
            <span style={{ opacity: ease(frame, onlyAt - 2, 10), fontWeight: 500 }}>; only more data shrinks both</span>
          </span>
        </Note>

        {/* Power against users per arm, for three lifts. */}
        <PowerPanel at={powerAt - 4} out={out10} />
        <PowerPanel at={risesAt - 2} swellAt={biggerAt} />
      </Drift>
    </AbsoluteFill>
  );
};

/** Power against users per arm for three lifts: up at `at`, gone at `out`,
 *  each curve swelling in turn from `swellAt`. */
const PowerPanel: React.FC<{ at: number; out?: number; swellAt?: number }> = ({ at: from, out, swellAt }) => {
  const frame = useCurrentFrame();
  const { y, h } = useLayout();
  if (frame < from || (out !== undefined && frame > out + 12)) return null;
  const lx: Scale = { lo: 2, hi: Math.log10(60000), a: POWER.x0, b: POWER.x1 };
  const pys: Scale = { lo: 0, hi: 1, a: y(POWER.base), b: y(POWER.top) };
  const inks = [ds("blue", 300), A_COLOR, ds("blue", 800)];
  // Type in each curve's own blue, except the palest, which is too light to read.
  const labelInks = [INK_SOFT, BLUE_INK, ds("blue", 800)];
  const pathOf = (rows: readonly (readonly [number, number])[]) =>
    rows.map(([nn, p], i) => `${i ? "L" : "M"}${at(lx, Math.log10(nn)).toFixed(1)},${at(pys, p).toFixed(1)}`).join(" ");
  const curvesAt = from + 6;
  return (
    <>
    <Svg opacity={ease(frame, from, 14) * (1 - (out === undefined ? 0 : ease(frame, out, 10)))}>
      <line x1={POWER.x0} x2={POWER.x1} y1={y(POWER.base)} y2={y(POWER.base)} stroke={INK} strokeWidth={1.4} />
      <line x1={POWER.x0} x2={POWER.x1} y1={at(pys, ERRORS.power)} y2={at(pys, ERRORS.power)} stroke={OK} strokeWidth={1.6} strokeDasharray="6 6" />
      {/* The power ticks at the right end, clear of question 10's notes on the left. */}
      <text x={POWER.x1 + 12} y={at(pys, ERRORS.power) + 7} textAnchor="start" style={{ fontFamily: SANS, fontSize: 22, fontWeight: 500, fill: OK_INK }}>
        80%
      </text>
      {[0, 1].map((t) => (
        <text key={t} x={POWER.x1 + 12} y={at(pys, t) + 7} textAnchor="start" style={{ fontFamily: SANS, fontSize: 22, fontWeight: 500, fill: INK_SOFT }}>
          {t * 100}%
        </text>
      ))}
      {[100, 1000, 10000].map((t) => (
        <text key={t} x={at(lx, Math.log10(t))} y={y(POWER.base) + 28} textAnchor="middle" style={{ fontFamily: SANS, fontSize: 22, fontWeight: 500, fill: INK_SOFT }}>
          {t.toLocaleString("en-US")}
        </text>
      ))}
      <text x={POWER.x1} y={y(POWER.base) + 58} textAnchor="end" style={{ fontFamily: SANS, fontSize: 22, fontWeight: 500, fill: INK_SOFT }}>
        users per arm (log scale)
      </text>
      {/* At the right end, so question 10's notes on the left never run into it. */}
      <text x={POWER.x1} y={y(POWER.top) - 56} textAnchor="end" style={{ fontFamily: SANS, fontSize: 24, fontWeight: 500, fill: INK }}>
        Power: the chance of catching a real effect
      </text>
      <text x={POWER.x1} y={y(POWER.top) - 26} textAnchor="end" style={{ fontFamily: SANS, fontSize: 22, fontWeight: 500, fill: INK_SOFT }}>
        here, a lift from {Math.round(SAMPLE.from * 100)}%
      </text>
      {SAMPLE.curves.map((c, i) => (
        <path key={c.to} d={pathOf(c.rows)} fill="none" stroke={inks[i]} strokeWidth={3 + 2 * (swellAt === undefined ? 0 : pulse(frame, swellAt + i * 6, 20))} pathLength={1} strokeDasharray={`${ease(frame, curvesAt + i * 6, 24)} 1`} />
      ))}
    </Svg>
    {SAMPLE.curves.map((c, i) => {
      const mid = c.rows.find(([, p]) => p >= 0.5) ?? c.rows[0];
      return (
        <Note key={c.to} at={curvesAt + 10 + i * 6} out={out} x={at(lx, Math.log10(mid[0])) - 12} width={140} y={at(pys, 0.5) - h(14)} align="right">
          <span style={{ ...label(22, labelInks[i]), whiteSpace: "nowrap", ...TABULAR }}>→ {Math.round(c.to * 100)}%</span>
        </Note>
      );
    })}
    </>
  );
};
