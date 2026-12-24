import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT, ACCENT_INK, BAR, HAIRLINE, headline, INK, INK_SOFT, label, svgText } from "../../editorial/style";
import { Ink, Num } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { SHOP, TRACE } from "./data";
import { Drift, Kicker, lerp, Line, MARK_BAD, MARK_OK, Mark, Svg } from "./parts";

const X = 96;
const SIZE = 60;
const LINE_H = 78;

/**
 * The answer as it is spoken, a line at a time in the page's serif, with the
 * cause and the fix marked as they pass, large while it is all there is. Then
 * it makes room for how sure: the arithmetic, and beside it the two lines that
 * would prove it wrong, p95 climbing while the count stays at one. They are
 * drawn dashed because they have not happened.
 */
export const SayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  const from = n.beat("say").from;
  const releaseAt = n.word("say", "The two o'clock release");
  const queryAt = n.word("say", "a query for every parcel");
  const soAt = n.word("say", "so our biggest accounts");
  const waitedAt = n.word("say", "waited over two seconds");
  const backAt = n.word("say", "It's rolled back");
  const fixAt = n.word("say", "the fix sends one query");
  const longAt = n.word("say", "however long the list");
  const sureAt = n.word("say-sure", "How sure");
  const countAt = n.word("say-sure", "Four hundred and one queries");
  const fiveAt = n.word("say-sure", "at five milliseconds each");
  const twoAt = n.word("say-sure", "accounts for the two seconds");
  const fewAt = n.word("say-sure", "a few servers first");
  const climbsAt = n.word("say-sure", "If p ninety-five climbs again");
  const staysAt = n.word("say-sure", "the count stays at one");
  const wrongAt = n.word("say-sure", "I'm wrong");
  const pullAt = n.word("say-sure", "pull it and open a new trace");
  const end = n.beat("say-sure").to;

  const top = y(176);
  const lines: { at: number; text: React.ReactNode }[] = [
    { at: releaseAt, text: <>The two o’clock release sent</> },
    { at: queryAt, text: <><Mark at={queryAt + 6} color={MARK_BAD}>a query for every parcel</Mark>,</> },
    { at: soAt, text: <>so our biggest accounts <span style={{ opacity: ease(frame, waitedAt, 10) }}>waited over two seconds.</span></> },
    { at: backAt, text: <>It’s rolled back, <span style={{ opacity: ease(frame, fixAt - 8, 10) }}>and the fix sends <Mark at={fixAt + 12} color={MARK_OK}>one query</Mark>,</span></> },
    { at: longAt, text: <>however long the list.</> },
  ];

  const sY = y(652);
  // The answer has the page while it is said, then gives half of it up.
  const big = lerp(1.42, 1, ease(frame, sureAt - 16, 24));
  const chartX = 1010;
  const cw = 330;
  const ch = 130;
  const gap = 110;
  const climb = ease(frame, climbsAt, 36);
  const stay = ease(frame, staysAt - 4, 26);
  const chartTop = sY + 62;
  const p95Pts: [number, number][] = [
    [0, 0.1], [0.12, 0.11], [0.24, 0.1], [0.36, 0.13], [0.48, 0.3], [0.6, 0.52], [0.72, 0.7], [0.86, 0.84], [1, 0.95],
  ];

  return (
    <AbsoluteFill>
      <Sfx name="el-pencil" at={releaseAt} level={-36} />
      <Sfx name="el-pencil" at={backAt} level={-36} />
      <Sfx name="el-chime" at={n.beat("say").to + 2} level={-36} />
      <Sfx name="el-tap" at={twoAt} level={-33} />
      <Sfx name="el-pencil" at={climbsAt} level={-35} />
      <Sfx name="el-tap" at={wrongAt} level={-33} />

      <Drift from={from} to={end + 30} scale={0.02}>
        <Kicker at={from}>Said in one breath</Kicker>

        <div style={{ position: "absolute", left: X, top: top + (big - 1) * 130, width: 0, height: 0, transform: `scale(${big})`, transformOrigin: "0 0" }}>
          <div style={{ position: "absolute", left: 0, top: 8, width: 4, height: (lines.length * LINE_H - 14) * ease(frame, releaseAt - 6, 30), background: BAR }} />
          {lines.map((l, i) => (
            <Ink key={i} at={l.at - 2} dur={22} style={{ left: 40, top: i * LINE_H, whiteSpace: "nowrap", ...headline(SIZE) }}>
              {l.text}
            </Ink>
          ))}
        </div>

        {/* ── How sure ── */}
        <div style={{ position: "absolute", left: X, top: sY - 30, width: 1704 * ease(frame, sureAt - 4, 20), height: 1, background: HAIRLINE, opacity: 0.6 }} />
        <Line x={X} y={sY} at={sureAt} size={28} color={INK_SOFT}>
          How sure?
        </Line>
        <div style={{ position: "absolute", left: X, top: sY + 62, display: "flex", alignItems: "baseline", gap: 22, whiteSpace: "nowrap", ...headline(76) }}>
          <Ink at={countAt} dur={14} style={{ position: "relative" }}>
            <Num>{SHOP.release}</Num>
          </Ink>
          <Ink at={fiveAt - 4} dur={14} style={{ position: "relative" }}>
            × {TRACE.tripMs} ms
          </Ink>
          <Ink at={twoAt} dur={14} style={{ position: "relative", color: ACCENT_INK }}>
            ≈ 2 s
          </Ink>
        </div>
        <Line x={X} y={sY + 158} at={countAt + 8} size={24} color={INK_SOFT}>
          Queries, one after another
        </Line>

        <Line x={X} y={chartTop + ch + 60} at={fewAt - 14} size={28}>
          Release it to a few servers first
        </Line>

        <Line x={chartX} y={sY} at={climbsAt} size={28} color={INK_SOFT}>
          I’m wrong if
        </Line>
        <Svg>
          {[0, 1].map((k) => {
            const p = ease(frame, (k ? staysAt : climbsAt) - 4, 16);
            const x0 = chartX + k * (cw + gap);
            return <line key={k} x1={x0} x2={x0 + cw * p} y1={chartTop + ch} y2={chartTop + ch} stroke={INK} strokeWidth={1.4} />;
          })}
          <path
            d={p95Pts.map(([px, py], i) => `${i ? "L" : "M"}${chartX + px * cw},${chartTop + ch - py * ch}`).join(" ")}
            fill="none"
            stroke={ACCENT}
            strokeWidth={4}
            strokeDasharray="11 8"
            style={{ clipPath: `inset(-10px ${(1 - climb) * 100}% -10px 0)` }}
          />
          <line
            x1={chartX + cw + gap}
            x2={chartX + cw + gap + cw * stay}
            y1={chartTop + ch - 14}
            y2={chartTop + ch - 14}
            stroke={BAR}
            strokeWidth={4}
            strokeDasharray="11 8"
          />
          <text x={chartX + cw + gap} y={chartTop + ch - 30} style={svgText(label(24, INK))} opacity={stay}>
            1
          </text>
        </Svg>
        <Line x={chartX} y={chartTop + ch + 12} at={climbsAt + 6} size={24} color={ACCENT_INK}>
          p95 climbs again
        </Line>
        <Line x={chartX + cw + gap} y={chartTop + ch + 12} at={staysAt} size={24}>
          Queries stay at one
        </Line>
        <Line x={chartX} y={chartTop + ch + 60} at={pullAt} size={28}>
          Then pull it, and open a new trace
        </Line>
      </Drift>
    </AbsoluteFill>
  );
};
