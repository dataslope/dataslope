import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { M } from "../../editorial/math";
import { headline, note } from "../../editorial/style";
import { Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { ds } from "../../theme/brand";
import { SCRIPT_FIXED } from "./code";
import { BACK, BATCH, BIG, PAIRS, SERVE, two } from "./data";
import {
  ACCENT,
  
  Anteater,
  clamp01,
  COL,
  Curve,
  Digit,
  Drift,
  HAIRLINE,
  Headline,
  INK,
  INK_SOFT,
  Kicker,
  lineOf,
  MARK_OK,
  OK,
  type Plot,
  Script,
  scriptLineY,
  Svg,
  TOP,
} from "./parts";

/** What a check looks at, drawn small, in a box 150 px wide and 104 high. */
const Glyph: React.FC<{ kind: number; x: number; y: number; shown: number; at: number }> = ({ kind, x, y, shown, at }) => {
  const frame = useCurrentFrame();
  // All four stand by, faint, and each fills in as it is named.
  const p = ease(frame, shown, 14) * (0.4 + 0.6 * ease(frame, at, 14));
  const run = clamp01((frame - at) / 26);
  if (p <= 0) return null;
  const plot: Plot = { x0: x + 4, x1: x + 146, y0: y, y1: y + 100, xMax: BATCH.steps, yMax: 2.5 };
  if (kind === 0)
    return (
      <Svg opacity={p}>
        <path d={`M${x + 4},${y} V${y + 100} H${x + 146}`} fill="none" stroke={HAIRLINE} strokeWidth={1.5} />
        <line x1={x + 4} x2={x + 4 + 142 * run} y1={y + 8} y2={y + 8} stroke={ds("gray", 500)} strokeWidth={2.5} strokeDasharray="5 6" />
        <circle cx={x + 4} cy={y + 8} r={9} fill={OK} />
      </Svg>
    );
  if (kind === 1)
    return (
      <div style={{ opacity: p }}>
        <Svg>
          <path d={`M${x + 4},${y} V${y + 100} H${x + 146}`} fill="none" stroke={HAIRLINE} strokeWidth={1.5} />
        </Svg>
        <Curve plot={plot} xs={BATCH.loss.map((_, i) => i * BATCH.every)} ys={BATCH.loss} p={run} color={OK} width={4.5} dot={false} />
      </div>
    );
  if (kind === 2)
    return (
      <div style={{ opacity: p }}>
        <Digit scan={PAIRS.mid[0].scan} x={x} y={y + 8} cell={11} />
        <div style={{ position: "absolute", left: x + 108, top: y + 8, ...note(40, INK), lineHeight: "88px", fontWeight: 600 }}>{PAIRS.mid[0].true}</div>
      </div>
    );
  return (
    <div style={{ opacity: p }}>
      <Digit values={SERVE.one.trainRow} x={x} y={y + 18} cell={8.5} />
      <Digit values={SERVE.one.trainRow} x={x + 82} y={y + 18} cell={8.5} />
    </div>
  );
};

/** The track's last line, over the big network's falling loss: the curve
 *  that meant nothing, with the anteater's nose at the end of it. */
const Close: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();
  const at = n.beat("close").from;
  const fallAt = n.word("close", "get a loss to fall");
  const onlyAt = n.word("close", "That only tells you");
  const jobAt = n.word("close", "Your job");
  const whatAt = n.word("close", "find out what");
  if (frame < at - 4) return null;
  const W = 740;
  const left = 1050;
  const top = y(540);
  const nose = { x: left + W * 0.026, y: top + W * 0.44 };
  const plot: Plot = { x0: 120, x1: nose.x - 34, y0: y(520), y1: nose.y + 4, xMax: BIG.epochs, yMax: 2.4 };
  return (
    <>
      <Sfx name="el-pencil" at={fallAt - 6} level={-36} />
      <Sfx name="el-pop" at={at + 2} level={-32} />
      <Sfx name="el-chime" at={whatAt + 14} level={-33} />
      <Ink at={onlyAt - 2} dur={24} style={{ left: 92, top: y(170), whiteSpace: "nowrap", ...headline(76) }}>
        A falling loss says it’s learning something.
      </Ink>
      <Ink at={jobAt - 2} dur={24} style={{ left: 92, top: y(170) + 108, whiteSpace: "nowrap", ...headline(76) }}>
        Your job is to find out what.
      </Ink>
      <div style={{ position: "absolute", left: plot.x0, top: plot.y0 - 34, ...note(24, INK_SOFT), opacity: ease(frame, fallAt - 6, 12) }}>Loss</div>
      <Svg opacity={ease(frame, at, 14)}>
        <line x1={plot.x0} x2={plot.x1} y1={plot.y1 + 22} y2={plot.y1 + 22} stroke={INK} strokeWidth={2} />
      </Svg>
      <Curve plot={plot} xs={[0, ...BIG.loss.map((_, i) => i + 1)]} ys={[BIG.start, ...BIG.loss]} p={clamp01((frame - fallAt + 6) / 60)} color={OK} width={6} />
      <Anteater at={at} left={left} top={top} width={W} />
    </>
  );
};

/**
 * What you'd say. The whole script, mended, where it has stood all along,
 * its three changes lit and each fault named beside its lines; then what each
 * one brings back when it is put back. Then the four checks that stay.
 */
export const SayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("say").from;
  const threeAt = n.word("say", "Three faults");
  const errorAt = n.word("say", "not one raised an error");
  const putAt = n.word("say", "putting any of them back");
  const cantAt = n.word("say", "I can't promise");
  const fourAt = n.word("say", "so four checks");
  const checks = [
    { at: n.word("say-checks", "The first loss"), then: n.word("say-checks", "against the log"), title: "The first loss", more: <>against <M>log 10</M>, for ten classes</> },
    { at: n.word("say-checks", "One batch"), then: n.word("say-checks", "down to almost nothing"), title: "One batch", more: "down to almost nothing" },
    { at: n.word("say-checks", "As many labels"), then: n.word("say-checks", "a few pairs"), title: "As many labels as pictures", more: "and a few pairs from the middle" },
    { at: n.word("say-checks", "And one example"), then: n.word("say-checks", "through both paths"), title: "One example", more: "through both paths" },
  ];
  const end = n.beat("close").to;
  const out = n.beat("close").from - 12;

  const top = y(TOP);
  const line = (text: string) => lineOf(SCRIPT_FIXED, text);
  // `row` is the row of the script each fault's name stands level with.
  const faults = [
    { lines: [line("ok = "), line("labels[ok]")], row: 2.5, title: "Drop the scans, keep the labels", back: `${BACK.data.right} of ${SERVE.test} right` },
    { lines: [line("prepare(")], row: 5, title: "Forget the flip in the service", back: `${BACK.serve.right} of ${SERVE.test} right` },
    { lines: [line("opt.zero_grad"), line("loss.backward")], row: 13.5, title: "Wipe the gradients too late", back: `Loss stuck at ${two(BACK.loop.loss)}` },
  ];
  const rowTop = (i: number) => top + 6 + i * 184;

  return (
    <AbsoluteFill>
      {[0, 1, 2].map((i) => (
        <Sfx key={i} name="el-tap" at={threeAt + i * 8} level={-33} />
      ))}
      {[0, 1, 2].map((i) => (
        <Sfx key={i} name="el-tap" at={putAt + 8 + i * 12} level={-34} />
      ))}
      <Sfx name="el-whoosh" at={fourAt - 4} level={-37} />
      {checks.map((c, i) => (
        <Sfx key={i} name="el-pop" at={c.at} level={-33} />
      ))}

      <Drift from={from} to={end + 80} scale={0.014}>
        <Kicker at={from - 4} out={out}>
          What you’d say
        </Kicker>
        <Headline lead="Three faults," turn="and not one raised an error." at={threeAt - 2} turnAt={errorAt - 2} out={fourAt - 8} />
        <Headline lead="Four checks stay in the script." at={fourAt} out={out} />

        <Script
          at={from - 2}
          out={out}
          versions={[{ src: SCRIPT_FIXED, at: 0 }]}
          marks={faults.flatMap((f, i) => f.lines.map((l, k) => ({ line: l, at: threeAt + i * 8 + k * 3, color: MARK_OK })))}
        />

        {/* ── Put one back, and its failure comes back ── */}
        {faults.map((f, i) => {
          const p = ease(frame, threeAt + 4 + i * 8, 14) * (1 - ease(frame, fourAt - 8, 10));
          if (p <= 0) return null;
          const cy = top + scriptLineY(f.row);
          const from1 = top + (scriptLineY(f.lines[0]) + scriptLineY(f.lines[f.lines.length - 1])) / 2;
          return (
            <React.Fragment key={i}>
              <Svg opacity={p}>
                <path d={`M930,${from1} H952 V${cy} H${COL - 22}`} fill="none" stroke={ACCENT} strokeWidth={2} strokeLinejoin="round" />
              </Svg>
              <div style={{ position: "absolute", left: COL, top: cy - 19, height: 80, opacity: p, whiteSpace: "nowrap" }}>
                <div style={{ ...note(27, INK), lineHeight: "38px" }}>{f.title}</div>
                <div style={{ ...note(27, INK), lineHeight: "42px", fontWeight: 600, opacity: ease(frame, putAt + 8 + i * 12, 10) }}>{f.back}</div>
              </div>
            </React.Fragment>
          );
        })}
        <Ink at={cantAt} dur={14} out={fourAt - 8} style={{ left: COL, top: top + scriptLineY(9) - 18, whiteSpace: "nowrap", ...note(27, INK_SOFT) }}>
          A fourth? Nothing here rules it out
        </Ink>

        {/* ── The four that stay ── */}
        {checks.map((c, i) => {
          const o = 1 - ease(frame, out, 10);
          return (
            <div key={i} style={{ position: "absolute", inset: 0, opacity: o }}>
              <Glyph kind={i} x={COL} y={rowTop(i)} shown={fourAt + i * 5} at={c.at} />
              <Ink at={c.at} dur={14} style={{ left: COL + 200, top: rowTop(i) + 8, whiteSpace: "nowrap", ...note(36, INK), fontWeight: 600, lineHeight: "44px" }}>
                {c.title}
              </Ink>
              <Ink at={c.then} dur={14} style={{ left: COL + 200, top: rowTop(i) + 56, whiteSpace: "nowrap", ...note(27, INK_SOFT), lineHeight: "38px" }}>
                {c.more}
              </Ink>
            </div>
          );
        })}

        <Close />
      </Drift>
    </AbsoluteFill>
  );
};
