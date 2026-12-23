import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, pop } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { headline, INK, INK_SOFT, PAPER } from "../../editorial/style";
import { FigLabel, Ink, W } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { BANKS, TRANSFORMER_PAPER } from "./data";
import { DATA, DATA_WASH, Headline, Kicker, lerp, Mark, Mono, SHEET, SOFT, Svg, Tag, Wire } from "./parts";

/** The plane the points sit on. */
const PX = 1010;
const PW = 740;
/** Where both sentences end, so their wires leave from one edge. */
const END_X = 800;
/** Each neighbor's place around its bank: [right, down] in px. The river's
 *  first sits over the arrow coming in and the money's both sit under theirs. */
const NEAR = [
  [
    [-150, -48],
    [70, 46],
  ],
  [
    [-150, 32],
    [50, 50],
  ],
] as const;

/**
 * Part 8, 2017: the transformer. Two sentences each hold the word bank. Under
 * word2vec both reach the same point, whatever stands before it (Fig. 13);
 * then the clue in each sentence is marked, and the one point parts into two,
 * one beside the river's words and one beside the money's. A sketch: nothing
 * here is measured, and the figure says so.
 */
export const TransformerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const from = n.beat("transformer").from;
  const oneAt = n.word("transformer", "one point");
  const whateverAt = n.word("transformer", "whatever");
  const yearAt = n.word("transformer", "twenty seventeen");
  const publishedAt = n.word("transformer", "published");
  const readsAt = n.word("transformer", "reads each word");
  const aroundAt = n.word("transformer", "words around");
  const riverAt = n.word("transformer", "river bank");
  const savingsAt = n.word("transformer", "savings bank");
  const stopAt = n.word("transformer", "stop being");
  const largeAt = n.word("transformer", "Large language models");
  const builtAt = n.word("transformer", "built on");

  const TOP = y(350);
  const H = y(850) - TOP;
  const rowY = [y(430), y(640)];
  const home: [number, number] = [PX + PW * 0.5, TOP + H * 0.5];
  const apart: [number, number][] = [
    [PX + PW * 0.56, TOP + H * 0.24],
    [PX + PW * 0.56, TOP + H * 0.76],
  ];
  const split = ease(frame, stopAt - 8, 30);
  const point = (i: number): [number, number] => [lerp(home[0], apart[i][0], split), lerp(home[1], apart[i][1], split)];
  const shown = Math.min(1, pop(frame, oneAt - 4, fps, 13));
  const clueAt = [riverAt, savingsAt];

  /** The wire from a sentence to its point, stopping short of the dot. */
  const wire = (i: number) => {
    const a: [number, number] = [END_X + 18, rowY[i] + 24];
    const b = point(i);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const t = (len - 24) / len;
    return [a, [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]] as [[number, number], [number, number]];
  };

  return (
    <AbsoluteFill>
      {/* ── Sound ── */}
      <Sfx name="el-pop" at={oneAt - 4} level={-30} />
      <Sfx name="el-pencil" at={whateverAt} level={-35} />
      <Sfx name="el-tap" at={publishedAt} level={-30} />
      <Sfx name="el-tap" at={riverAt} level={-29} />
      <Sfx name="el-tap" at={savingsAt} level={-29} />
      <Sfx name="el-whoosh" at={stopAt - 8} level={-34} />

      <Kicker at={from - 6} out={yearAt - 10}>
        2013: word2vec
      </Kicker>
      <Kicker at={yearAt - 2}>2017: the transformer</Kicker>
      <Headline at={from + 2} lead="One word," turn="one point." turnAt={oneAt - 2} out={yearAt - 8} />
      <Headline at={yearAt} lead="Read each word" turn="in light of its neighbors." turnAt={readsAt - 4} out={largeAt - 6} />
      <Headline at={largeAt - 2} lead="Large language models" turn="are built on it." turnAt={builtAt - 4} />

      <FigLabel n="13" title="Where the word bank lands, as a sketch" at={from} x={96} y={y(290)} />

      {/* The two sentences, each ending on bank. */}
      {BANKS.map((b, i) => (
        <Ink key={b.clue} at={from + 4 + i * 8} dur={18} style={{ right: W - END_X, top: rowY[i], whiteSpace: "nowrap" }}>
          <span style={{ ...headline(38), color: INK }}>
            {b.before}
            <Mark at={clueAt[i] - 2}>{b.clue}</Mark> <span style={{ color: DATA }}>bank</span>
          </span>
        </Ink>
      ))}

      {/* The plane, and the point or points on it. */}
      <div style={{ position: "absolute", left: PX, top: TOP, width: PW, height: H, borderRadius: 6, background: SHEET, opacity: ease(frame, from + 6, 14) }} />
      <Svg opacity={split}>
        {apart.map(([cx, cy], i) => (
          <ellipse key={i} cx={cx} cy={cy + 6} rx={230} ry={88} fill={DATA_WASH} />
        ))}
      </Svg>
      {BANKS.map((_, i) => (
        <Wire key={i} points={wire(i)} at={whateverAt - 2 + i * 6} dur={16} color={INK_SOFT} width={2} dash="8 7" />
      ))}
      <Svg>
        {BANKS.map((b, i) => (
          <g key={b.clue}>
            {NEAR[i].map(([dx, dy], k) => (
              <circle key={k} cx={apart[i][0] + dx} cy={apart[i][1] + dy} r={7} fill={SOFT} opacity={ease(frame, stopAt + 8 + k * 5, 12)} />
            ))}
            <circle cx={point(i)[0]} cy={point(i)[1]} r={13 * shown} fill={DATA} stroke={PAPER} strokeWidth={2.5} />
          </g>
        ))}
      </Svg>
      {BANKS.map((b, i) => {
        const [px, py] = point(i);
        return (
          <React.Fragment key={b.clue}>
            {/* One name while the two points are one. */}
            <Tag x={px + 24} y={py - 44} at={i === 0 ? oneAt - 2 : stopAt - 6} size={28} color={INK}>
              <Mono>bank</Mono>
            </Tag>
            {b.near.map((w, k) => (
              <Tag key={w} x={apart[i][0] + NEAR[i][k][0] + 14} y={apart[i][1] + NEAR[i][k][1] - 16} at={stopAt + 10 + k * 5} size={24}>
                <Mono>{w}</Mono>
              </Tag>
            ))}
          </React.Fragment>
        );
      })}

      {/* The paper, named as it is published. */}
      <Ink at={publishedAt - 2} dur={18} style={{ left: 96, top: y(786), whiteSpace: "nowrap" }}>
        <span style={{ ...headline(30, true), color: INK }}>
          <Mark at={aroundAt - 2}>Attention</Mark>
          {TRANSFORMER_PAPER.title.slice("Attention".length)}
        </span>
      </Ink>
      <Tag x={96} y={y(786) + 46} at={publishedAt + 6} size={22}>
        {TRANSFORMER_PAPER.authors}, Google, {TRANSFORMER_PAPER.date}
      </Tag>
    </AbsoluteFill>
  );
};
