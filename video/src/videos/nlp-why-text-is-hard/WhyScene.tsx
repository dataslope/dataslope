import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { useLayout } from "../../editorial/layout";
import { headline, HAIRLINE, INK, INK_SOFT, label, note, PAPER } from "../../editorial/style";
import { FigLabel, Ink } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { MONO } from "../../theme/fonts";
import { WHY } from "./data";
import { ADVANCE, Arrow, Chip, chipHeight, chipWidth, Drift, FIG_Y, Headline, Kicker, Mark, Svg, TOKEN, TOKEN_FILL, X0 } from "./parts";

/** Four columns, one per reason, 60px apart. */
const COL_W = 375;
const COL_GAP = 60;
const colX = (i: number) => X0 + i * (COL_W + COL_GAP);
const HEAD_Y = 348;
const PIC_Y = 432;
const PIC_H = 288;
const NOTE_Y = 752;

/** The field of documents: small pages, filled in reading order. */
const DOC = { cols: 11, rows: 7, w: 24, h: 30 };
const DOC_PX = (COL_W - DOC.w) / (DOC.cols - 1);
const DOC_PY = (PIC_H - DOC.h) / (DOC.rows - 1);

/** The same input three times over. */
const RUNS = 3;
const RUN_SIZE = 28;
const RUN_PITCH = (PIC_H - chipHeight(RUN_SIZE)) / (RUNS - 1);

const RULE_SIZE = 64;
/** The bars stand for "a score" and nothing more: no axis, no numbers. */
const BAR = { w: 116, gap: 56, score: 176, bigger: 226 };

/**
 * Why learn these tools when a large language model could do most of the job:
 * four reasons, a column each, drawn as they are named. Documents by the
 * pageful (fast, and cheap enough for millions), the same input cut the same
 * way three times over, the rule that made the cut, and the older tools'
 * score as the line a bigger model has to clear.
 */
export const WhyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y } = useLayout();

  // ── Cues ──
  const from = n.beat("why").from;
  const handAt = n.word("why", "hand");
  const llmAt = n.word("why", "large language model");
  const olderAt = n.word("why", "older tools");
  const fastAt = n.word("why", "fast");
  const millionsAt = n.word("why", "millions");
  const docsTo = n.word("why", "documents", { edge: "end" });
  const sameAt = n.word("why", "same answer");
  const everyAt = n.word("why", "every time");
  const seeAt = n.word("why", "see");
  const gotAt = n.word("why", "got it");
  const setAt = n.word("why", "score");
  const biggerAt = n.word("why", "bigger model");
  const beatAt = n.word("why", "beat");
  const end = n.beat("ambiguity").from;

  const heads = [
    { text: "Fast and cheap", at: fastAt - 2, gist: "Enough for millions of documents", gistAt: millionsAt - 2 },
    { text: "The same every time", at: sameAt - 2, gist: "Same text in, same tokens out", gistAt: everyAt },
    { text: "Open to read", at: seeAt - 2, gist: `The rule: split before ${WHY.tokens[1]}`, gistAt: gotAt - 4 },
    { text: "A score to beat", at: setAt - 2, gist: "What a bigger model has to clear", gistAt: biggerAt },
  ];

  // ── Geometry ──
  const top = y(PIC_Y);
  const docs = DOC.cols * DOC.rows;
  const docAt = (i: number) => millionsAt - 6 + (i / docs) * (docsTo + 6 - millionsAt);
  const inW = chipWidth(WHY.word, RUN_SIZE);
  const aW = chipWidth(WHY.tokens[0], RUN_SIZE);
  const arrow = 62;
  const cutX = colX(2) + WHY.tokens[0].length * ADVANCE * RULE_SIZE;
  const cut = ease(frame, gotAt - 6, 14);
  const barX = [colX(3) + 26, colX(3) + 26 + BAR.w + BAR.gap];
  const floor = top + PIC_H - 34;
  const grown = ease(frame, setAt - 2, 20);
  const bigger = ease(frame, biggerAt, 26);
  const line = ease(frame, setAt + 14, 18);

  return (
    <AbsoluteFill>
      {/* ── Sound ── */}
      {heads.map((h, i) => (
        <Sfx key={h.text} name="el-tap" at={h.at + 2} level={i ? -31 : -30} />
      ))}
      <Sfx name="el-pop" at={handAt} level={-32} />
      <Sfx name="el-sprinkle" at={docAt(0)} level={-32} />
      <Sfx name="el-pencil" at={gotAt - 6} level={-35} />
      <Sfx name="el-whoosh" at={biggerAt} level={-36} />

      <Kicker at={from - 10}>Why learn these tools</Kicker>
      <Headline lead="Why not just ask" turn="a large language model?" at={from - 6} turnAt={llmAt - 4} />

      <Drift from={from} to={end} amount={0.012} origin="50% 50%">
        <FigLabel n="4" title="What the older tools give you" at={olderAt - 4} x={X0} y={y(FIG_Y)} />
        {heads.map((h, i) => (
          <React.Fragment key={h.text}>
            <div
              style={{
                position: "absolute",
                left: colX(i),
                top: y(HEAD_Y) - 18,
                width: COL_W * ease(frame, olderAt - 2 + i * 4, 18),
                height: 1,
                background: HAIRLINE,
              }}
            />
            <Ink at={h.at} dur={14} style={{ left: colX(i), top: y(HEAD_Y), whiteSpace: "nowrap" }}>
              <span style={{ ...label(30, INK), fontWeight: 500 }}>{i === 3 ? <Mark at={beatAt - 2}>{h.text}</Mark> : h.text}</span>
            </Ink>
            <Ink at={h.gistAt} dur={14} style={{ left: colX(i), top: y(NOTE_Y), whiteSpace: "nowrap" }}>
              <span style={{ ...note(23, INK_SOFT) }}>{h.gist}</span>
            </Ink>
          </React.Fragment>
        ))}

        {/* ── Fast and cheap: the documents are up from the first words, then
            done one after another ── */}
        <Svg>
          {Array.from({ length: docs }, (_, i) => {
            const c = i % DOC.cols;
            const r = Math.floor(i / DOC.cols);
            const x = colX(0) + c * DOC_PX;
            const yy = top + r * DOC_PY;
            const shown = ease(frame, handAt + (c + r) * 0.8, 10);
            const done = ease(frame, docAt(i), 6);
            if (shown <= 0) return null;
            const ink = done > 0.5 ? TOKEN : INK_SOFT;
            return (
              <g key={i} opacity={shown}>
                <rect x={x + 1} y={yy + 1} width={DOC.w - 2} height={DOC.h - 2} rx={2} fill={done > 0 ? TOKEN_FILL : PAPER} stroke={ink} strokeWidth={1.4} />
                {[9, 15, 21].map((d) => (
                  <line key={d} x1={x + 6} x2={x + DOC.w - 6} y1={yy + d} y2={yy + d} stroke={ink} strokeWidth={1.4} opacity={0.7} />
                ))}
              </g>
            );
          })}
        </Svg>

        {/* ── The same every time ── */}
        {Array.from({ length: RUNS }, (_, r) => {
          const at = r === 0 ? sameAt : everyAt - 4 + (r - 1) * 8;
          const yy = top + r * RUN_PITCH;
          const mid = yy + chipHeight(RUN_SIZE) / 2;
          const out = colX(1) + inW + arrow;
          return (
            <React.Fragment key={r}>
              <Chip text={WHY.word} x={colX(1)} y={yy} at={at} size={RUN_SIZE} kind="piece" />
              <Arrow from={[colX(1) + inW + 12, mid]} to={[out - 12, mid]} at={at + 4} dur={8} color={INK_SOFT} />
              <Chip text={WHY.tokens[0]} x={out} y={yy} at={at + 9} size={RUN_SIZE} />
              <Chip text={WHY.tokens[1]} x={out + aW + 8} y={yy} at={at + 11} size={RUN_SIZE} />
            </React.Fragment>
          );
        })}

        {/* ── Open to read: the rule, and the cut it makes ── */}
        <Ink at={seeAt} dur={14} style={{ left: colX(2), top: top + 84, whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: MONO, fontSize: RULE_SIZE, lineHeight: 1.2, fontWeight: 500, color: INK, fontVariantLigatures: "none" }}>
            {WHY.tokens[0]}
            <span style={{ background: TOKEN_FILL, color: TOKEN, borderRadius: 6, display: "inline-block", transform: `translateX(${cut * 22}px)` }}>{WHY.tokens[1]}</span>
          </span>
        </Ink>
        <Svg>
          <line
            x1={cutX + 11}
            x2={cutX + 11}
            y1={top + 66}
            y2={top + 66 + 114 * cut}
            stroke={INK}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={cut > 0 ? 1 : 0}
          />
        </Svg>

        {/* ── A score to beat ── */}
        <Svg>
          <line x1={colX(3)} x2={colX(3) + COL_W * grown} y1={floor} y2={floor} stroke={INK} strokeWidth={1.8} />
          <rect x={barX[0]} y={floor - BAR.score * grown} width={BAR.w} height={BAR.score * grown} fill={TOKEN} />
          {bigger > 0 ? (
            <rect
              x={barX[1]}
              y={floor - BAR.bigger * bigger}
              width={BAR.w}
              height={BAR.bigger * bigger}
              fill="none"
              stroke={INK}
              strokeWidth={2}
              strokeDasharray="7 6"
            />
          ) : null}
          <line x1={barX[0]} x2={barX[0] + (COL_W - 26) * line} y1={floor - BAR.score} y2={floor - BAR.score} stroke={INK} strokeWidth={2.4} opacity={line > 0 ? 1 : 0} />
        </Svg>
        <Ink at={setAt + 6} dur={12} style={{ left: barX[0] - 30, top: floor + 10, width: BAR.w + 60, textAlign: "center", whiteSpace: "nowrap" }}>
          <span style={{ ...note(22, INK) }}>older tools</span>
        </Ink>
        <Ink at={biggerAt + 4} dur={12} style={{ left: barX[1] - 30, top: floor + 10, width: BAR.w + 60, textAlign: "center", whiteSpace: "nowrap" }}>
          <span style={{ ...note(22, INK) }}>bigger model</span>
        </Ink>
        <Ink at={beatAt} dur={12} style={{ left: barX[1], top: floor - 150, width: BAR.w, textAlign: "center", whiteSpace: "nowrap" }}>
          <span style={{ ...headline(76), color: INK }}>?</span>
        </Ink>
      </Drift>
    </AbsoluteFill>
  );
};
