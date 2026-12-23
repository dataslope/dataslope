import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, pop } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, headline, INK, INK_SOFT, label } from "../../editorial/style";
import { FigLabel, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { PASSED } from "./data";
import { Headline, Kicker, Mark, Spot, Strike, Svg, Tag, Tick } from "./parts";

const segLen = (a: readonly [number, number], b: readonly [number, number]) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Where along a polyline a fraction `t` of its length falls. */
const pointAt = (pts: readonly (readonly [number, number])[], t: number): [number, number] => {
  const total = pts.slice(1).reduce((s, q, i) => s + segLen(pts[i], q), 0);
  let left = total * Math.min(1, Math.max(0, t));
  for (let i = 1; i < pts.length; i++) {
    const s = segLen(pts[i - 1], pts[i]);
    if (left <= s) {
      const f = s ? left / s : 0;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
    }
    left -= s;
  }
  return [pts[pts.length - 1][0], pts[pts.length - 1][1]];
};

/** A typed slip travelling a wire, out and back, from `at` on. */
const Slip: React.FC<{ pts: readonly (readonly [number, number])[]; at: number; period: number; offset?: number; out?: number }> = ({
  pts,
  at,
  period,
  offset = 0,
  out,
}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const o = out === undefined ? 0 : ease(frame, out, 10);
  const phase = ((frame - at) / period + offset) % 2;
  const t = phase < 1 ? phase : 2 - phase;
  const [x, y] = pointAt(pts, t);
  return (
    <Svg opacity={ease(frame, at, 8) * (1 - o)}>
      <g transform={`translate(${x} ${y})`}>
        {/* A slip of paper: a filled sheet, no outline. */}
        <rect x={-15} y={-11} width={30} height={22} rx={2} fill="color-mix(in srgb, var(--ds-gray-400) 40%, transparent)" />
        <line x1={-8} x2={8} y1={-3} y2={-3} stroke={INK_SOFT} strokeWidth={1.6} />
        <line x1={-8} x2={4} y1={3} y2={3} stroke={INK_SOFT} strokeWidth={1.6} />
      </g>
    </Svg>
  );
};

/** The judge's terminal, painted (nlp-history-judge, 1164x984), in the
 *  column the judge stands in, and where its two wires leave it: the
 *  monitor's right edge and the keyboard's right corner, as fractions of the
 *  painting. */
const JUDGE_COL = 280;
const JUDGE_W = 250;
const JUDGE_H = Math.round((JUDGE_W * 984) / 1164);
const JUDGE_LIFT = 10;
const JUDGE_SCREEN = { x: 0.97, y: 0.33 } as const;
const JUDGE_KEYS = { x: 0.94, y: 0.83 } as const;
/** Where the painting sits inside the judge's column. */
const judgeBox = (x: number, top: number) => ({ left: x + (JUDGE_COL - JUDGE_W) / 2, top: top - JUDGE_LIFT });

/** "the judge", well clear of the painting above it. */
const JudgeLabel: React.FC<{ x: number; top: number; at: number }> = ({ x, top, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, pop(frame, at, fps, 15));
  if (p <= 0.001) return null;
  const box = judgeBox(x, top);
  return (
    <div style={{ position: "absolute", left: x, width: JUDGE_COL, top: box.top + JUDGE_H + 30, textAlign: "center", opacity: p, ...label(26, INK) }}>
      the judge
    </div>
  );
};

/**
 * Part 3, 1950: Turing asks whether machines can think, strikes the question,
 * and puts a test in its place. The imitation game (Fig. 6): a judge at a
 * terminal, typed slips going back and forth to two sealed booths, a person
 * in one and a machine in the other. If the judge cannot tell which is
 * which, the machine passes. Then its two names, and a study that ran it.
 */
export const TuringScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const from = n.beat("turing").from;
  const askedAt = n.word("turing", "asked");
  const swappedAt = n.word("turing", "swapped");
  const testAt = n.word("turing", "test");
  const judgeAt = n.word("game", "judge", { nth: 1 });
  const typedAt = n.word("game", "typed messages");
  const personAt = n.word("game", "hidden person");
  const machineAt = n.word("game", "hidden machine");
  const whichAt = n.word("game", "which is which");
  const passesAt = n.word("game", "passes");
  const imitationAt = n.word("name", "imitation game");
  const turingTestAt = n.word("passed", "Turing test");
  const studyAt = n.word("passed", "study");
  const pickedAt = n.word("passed", "judges picked");
  const shareAt = n.word("passed", "seventy-three");
  const fourAt = n.word("turing-out", "four years");

  // ── The figure ──
  // Two booths standing apart (nlp-history-booths, 1303x879): no channel
  // between them, so the judge's two lines are the only ones.
  const BX = 1110;
  const BW = 620;
  const BH = Math.round((BW * 879) / 1303);
  const BTOP = y(350);
  const doorA: [number, number] = [BX + 0.2 * BW, BTOP + BH * 0.97];
  const doorB: [number, number] = [BX + 0.8 * BW, BTOP + BH * 0.97];
  const JX = 300;
  const JTOP = y(470);
  const jb = judgeBox(JX, JTOP);
  // The wires leave the painting a few pixels clear of its edges.
  const jOut: [number, number] = [jb.left + JUDGE_SCREEN.x * JUDGE_W + 12, jb.top + JUDGE_SCREEN.y * JUDGE_H];
  const jKeys: [number, number] = [jb.left + JUDGE_KEYS.x * JUDGE_W + 10, jb.top + JUDGE_KEYS.y * JUDGE_H];
  const floor = BTOP + BH + 34;
  // A runs straight to the person's booth; B runs under it to the machine's.
  const wireA = [jOut, [BX + 0.03 * BW, jOut[1]]] as const;
  const wireB = [
    jKeys,
    [JX + 330, jKeys[1]],
    [JX + 330, floor],
    [doorB[0], floor],
    doorB,
  ] as const;
  const wires = ease(frame, typedAt - 4, 18);
  const settle = ease(frame, fourAt - 2, 30);

  const pathOf = (pts: readonly (readonly [number, number])[]) => pts.map(([x, v], i) => `${i ? "L" : "M"}${x},${v}`).join(" ");

  return (
    <AbsoluteFill>
      {/* ── Sound ── */}
      <Sfx name="el-pop" at={from} level={-30} />
      <Sfx name="el-scratch" at={swappedAt} level={-33} />
      <Sfx name="el-pop" at={judgeAt - 2} level={-30} />
      <Sfx name="el-pencil" at={typedAt - 4} level={-34} />
      <Sfx name="el-tap" at={whichAt} level={-29} />
      <Sfx name="el-pencil" at={passesAt} level={-34} />
      <Sfx name="el-tap" at={turingTestAt} level={-28} />
      <Sfx name="el-pencil" at={studyAt - 2} level={-34} />
      <Sfx name="el-tap" at={shareAt} level={-28} />

      <Kicker at={from - 6}>1950: Alan Turing</Kicker>
      <Headline
        at={askedAt - 2}
        lead={<Strike at={swappedAt}>&ldquo;Can machines think?&rdquo;</Strike>}
        turn="Try a test instead."
        turnAt={testAt - 6}
        out={imitationAt - 6}
      />
      <Headline at={imitationAt - 2} lead="The imitation game," turn="now the Turing test." turnAt={turingTestAt - 4} />

      {/* Turing himself, painted from photographs of him, while the question is
          his; the judge takes his place when the game begins. */}
      <Spot id="turing" at={from} out={judgeAt - 10} left={330} top={y(330)} width={380} height={451} />
      <FigLabel n="6" title="Turing's imitation game" at={testAt - 4} x={96} y={y(290)} />
      <div style={{ opacity: 1 - settle * 0.3 }}>
        <Spot id="booths" at={from + 2} left={BX} top={BTOP} width={BW} height={BH} />
        <Spot id="judge" at={judgeAt - 4} left={jb.left} top={jb.top} width={JUDGE_W} height={JUDGE_H} />
        <JudgeLabel x={JX} top={JTOP} at={judgeAt - 4} />
        <Svg opacity={wires}>
          {[wireA, wireB].map((w, i) => (
            <path key={i} d={pathOf(w)} fill="none" stroke={INK_SOFT} strokeWidth={2} strokeDasharray="7 7" strokeLinejoin="round" />
          ))}
        </Svg>
        <Slip pts={wireA} at={typedAt + 6} period={46} />
        <Slip pts={wireB} at={typedAt + 14} period={52} offset={0.6} />
        <Tag x={doorA[0]} y={floor + 18} at={personAt} align="center" size={25} color={INK} weight={500}>
          a hidden person
        </Tag>
        <Tag x={doorB[0]} y={floor + 18} at={machineAt} align="center" size={25} color={INK} weight={500}>
          a hidden machine
        </Tag>
        {[doorA, doorB].map(([x], i) => (
          <Ink key={i} at={whichAt + i * 4} style={{ left: x - 24, top: BTOP - 96, width: 48, textAlign: "center" }}>
            <span style={{ ...headline(76), color: ACCENT_INK }}>?</span>
          </Ink>
        ))}
        <Tick x={doorB[0] + 150} y={floor + 34} at={passesAt} />
      </div>
      <div style={{ position: "absolute", left: 96, top: y(820), display: "flex", gap: "0.3em", ...headline(38, true), whiteSpace: "nowrap" }}>
        <Ink at={pickedAt - 2} style={{ position: "relative" }}>
          Judges picked one chatbot over the person
        </Ink>
        <Ink at={shareAt - 4} style={{ position: "relative" }}>
          <Mark at={shareAt}>{PASSED.share}% of the time.</Mark>
        </Ink>
      </div>
      <Tag x={96} y={y(820) + 58} at={studyAt} size={22}>
        {PASSED.by}
      </Tag>
    </AbsoluteFill>
  );
};
