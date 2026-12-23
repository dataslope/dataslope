import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { Axis, sx, type XScale } from "../../editorial/charts";
import { useLayout } from "../../editorial/layout";
import { body, fmt, halo, INK, INK_SOFT, label, note, PAPER } from "../../editorial/style";
import { ColumnRule, FigLabel, Ink, Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { EXPERIMENT } from "./data";
import { Check, Headline, Marker, Ring, STAT, STAT_INK, Svg } from "./parts";

const X: XScale = { lo: -0.5, hi: 3.5, x0: 160, x1: 1060 };
const BASE = 690;
const OURS = 520;
const COL = [1160, 1440];
const HEAD_Y = 384;
const pp = (v: number) => v * 100;

/** One result's interval on the scale of points: a bar with end ticks, and
 *  its estimate. */
const Interval: React.FC<{ lo: number; hi: number; mid: number; y: number; t: number }> = ({ lo, hi, mid, y, t }) => {
  if (t <= 0) return null;
  const c = sx(X, mid);
  const a1 = c + (sx(X, lo) - c) * t;
  const b1 = c + (sx(X, hi) - c) * t;
  return (
    <Svg>
      <line x1={a1} x2={b1} y1={y} y2={y} stroke={STAT} strokeWidth={6} strokeLinecap="round" />
      <line x1={a1} x2={a1} y1={y - 14} y2={y + 14} stroke={STAT} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={b1} x2={b1} y1={y - 14} y2={y + 14} stroke={STAT} strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={c} cy={y} r={10} fill={STAT} stroke={PAPER} strokeWidth={2} opacity={t} />
    </Svg>
  );
};

/**
 * The decision, on two questions: significant (the interval clears zero) and
 * big enough to matter (a question about money). This test passes the first,
 * and the second turns on its interval's low end, about one point: ship only
 * if that is worth it (ab-testing, "Decide": the CI's lower bound against
 * the level that justifies the rollout).
 */
export const DecideScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const decideFrom = n.beat("decide").from;
  const significantAt = n.word("decide", "significant");
  const yesAt = n.word("decide", "Yes");
  const wholeAt = n.word("decide", "whole interval");
  const zeroAt = n.word("decide", "zero");
  const bigAt = n.word("matter", "big enough");
  const moneyAt = n.word("matter", "money");
  const littleAt = n.word("verdict", "as little as");
  const onlyAt = n.word("verdict", "only if");
  const worthAt = n.word("verdict", "worth it");
  const permissionAt = n.word("permit", "permission");
  const sizeAt = n.word("permit", "size");
  const shipAt = n.word("permit", "ship");

  const ours = ease(frame, decideFrom - 6, 16);
  const lift = pp(EXPERIMENT.absLift);
  const sigDim = 1 - 0.5 * ease(frame, shipAt - 6, 14);

  return (
    <AbsoluteFill>
      {/* ── Sound: each answer as it lands, the low end ── */}
      <Sfx name="el-tap" at={yesAt - 4} level={-28} />
      <Sfx name="el-pencil" at={moneyAt - 4} level={-34} />
      <Sfx name="el-tap" at={littleAt - 2} level={-30} />

      <Headline lead="Two questions." at={decideFrom - 6} out={permissionAt - 6} />
      <Headline lead="Permission to look," turn="not to ship." at={permissionAt - 2} turnAt={shipAt - 8} />

      <FigLabel n="5" title="This test's lift, with its 95% interval, in points" at={decideFrom - 4} x={160} y={y(300)} />
      <Axis scale={X} base={y(BASE)} ticks={[0, 1, 2, 3]} format={(v) => (v > 0 ? `+${v}` : "0")} at={decideFrom - 4} />
      <Svg opacity={ease(frame, decideFrom - 2, 14)}>
        <line x1={sx(X, 0)} x2={sx(X, 0)} y1={y(392)} y2={y(BASE)} stroke={INK} strokeWidth={1.8} strokeDasharray="6 5" />
      </Svg>
      <Note at={decideFrom + 2} x={sx(X, 0)} y={y(362)} from="up">
        <span style={{ ...note(20, INK_SOFT), whiteSpace: "nowrap", display: "inline-block", transform: "translateX(-50%)" }}>
          no difference
        </span>
      </Note>

      {/* ── This test ── */}
      <Ink at={decideFrom - 2} dur={14} style={{ left: 320, top: y(OURS) - 62, whiteSpace: "nowrap" }}>
        <span style={{ ...label(22, INK), fontWeight: 500 }}>This test</span>
        <span style={{ ...note(21, INK_SOFT), marginLeft: 12 }}>
          {fmt(pp(EXPERIMENT.pA))}% to {fmt(pp(EXPERIMENT.pB))}%
        </span>
      </Ink>
      <Interval lo={pp(EXPERIMENT.ciLow)} hi={pp(EXPERIMENT.ciHigh)} mid={lift} y={y(OURS)} t={ours} />
      <Note at={wholeAt - 4} x={sx(X, pp(EXPERIMENT.ciLow))} y={y(OURS) + 22}>
        <span style={{ ...note(21, STAT_INK), fontWeight: 500, whiteSpace: "nowrap", ...halo }}>
          the whole interval clears zero
        </span>
      </Note>
      <Ring x={sx(X, pp(EXPERIMENT.ciLow))} y={y(OURS)} at={zeroAt - 4} />
      {/* Its low end: what the size question turns on. */}
      <Ring x={sx(X, pp(EXPERIMENT.ciLow))} y={y(OURS)} at={littleAt - 2} r1={56} />
      <Note at={littleAt} x={sx(X, pp(EXPERIMENT.ciLow))} y={y(OURS) + 58}>
        <span style={{ ...note(21, INK), fontWeight: 500, whiteSpace: "nowrap", ...halo }}>
          but it could be as little as +{fmt(pp(EXPERIMENT.ciLow))}
        </span>
      </Note>

      {/* ── The two questions, answered ── */}
      <div style={{ opacity: sigDim }}>
        <Ink at={significantAt - 6} dur={14} style={{ left: COL[0], top: y(HEAD_Y), whiteSpace: "nowrap" }}>
          <span style={{ ...body(32, true), color: INK }}>Significant?</span>
        </Ink>
        <Check x={COL[0] + 20} y={y(OURS)} at={yesAt - 4} />
        <Ink at={yesAt} dur={12} style={{ left: COL[0] + 62, top: y(OURS) - 16, whiteSpace: "nowrap" }}>
          <span style={{ ...note(22, INK), fontWeight: 500 }}>Yes</span>
        </Ink>
      </div>
      {/* The two questions side by side: a hairline between the columns. */}
      <ColumnRule x={1378} top={y(HEAD_Y)} height={y(OURS) + 96 - y(HEAD_Y)} at={bigAt - 6} />
      <Ink at={bigAt - 6} dur={14} style={{ left: COL[1], top: y(HEAD_Y), whiteSpace: "nowrap" }}>
        <span style={{ ...body(32, true), color: INK }}>
          <Marker at={sizeAt - 4}>Big enough to matter?</Marker>
        </span>
      </Ink>
      <Ink at={moneyAt - 6} dur={16} style={{ left: COL[1], top: y(OURS) - 16, whiteSpace: "nowrap" }}>
        <span style={{ ...note(22, INK) }}>A call about money,</span>
      </Ink>
      <Ink at={moneyAt + 6} dur={16} style={{ left: COL[1], top: y(OURS) + 16, whiteSpace: "nowrap" }}>
        <span style={{ ...note(22, INK_SOFT) }}>not math</span>
      </Ink>
      <Ink at={onlyAt - 4} dur={16} style={{ left: COL[1], top: y(OURS) + 58, whiteSpace: "nowrap" }}>
        <span style={{ ...note(22, STAT_INK), fontWeight: 500 }}>
          Ship only if <Marker at={worthAt - 4}>1 point is worth it</Marker>
        </span>
      </Ink>
    </AbsoluteFill>
  );
};
