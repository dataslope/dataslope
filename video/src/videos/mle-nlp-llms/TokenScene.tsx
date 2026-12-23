import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../components/motion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { label } from "../../editorial/style";
import { ColumnRule, Num, outlineBadgeStyle } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { MONO } from "../../theme/fonts";
import { TOKENS } from "./data";
import {
  ACCENT_INK,
  BAD_FILL,
  BAR,
  BLUE_INK,
  Chip,
  Clear,
  Code,
  ColHead,
  commas,
  DATA_DEEP,
  DATA_FILL,
  Drift,
  Flow,
  GOLD,
  INK,
  INK_SOFT,
  lerp,
  Line,
  Mark,
  OK_INK,
  Q_SIZE,
  Spot,
  Svg,
  X0,
} from "./parts";

/** The three answers, headed across the page; the one being worked out has
 *  the page under them to itself, and leaves its result under its heading. */
const COL_W = 400;
const COL = { words: X0, chars: 570, subs: 1020 };
/** The balance, top right beside the question. */
const BAL = { x: 1592, arm: 132 };
/** How an unseen word is written on the page. */
const CASED: Record<string, string> = { rlhf: "RLHF", lora: "LoRA" };

/**
 * Question 1. A balance names the trade (vocabulary against sequence length)
 * and tips with each answer. Three answers under three headings, each worked
 * out large on the page below and then reduced to its one number: whole
 * words, built from the track's seven other pages and read against the NLP
 * page (seven chapters and chapter eight, as the narration calls them), where
 * the unseen words all become one red "unknown"; characters, five times the
 * positions and twenty-five times the pairs; subwords, "hallucination" cut in
 * two by o200k_base, and where such pieces come from (byte-pair encoding,
 * with the page's other two schemes named). Then the vocabulary's own price,
 * the embedding table, and the balance tips back.
 */
export const TokenScene: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("q1").from;
  const qAt = n.word("q1", "Question one");
  const textAt = n.word("q1", "What is tokenization");
  const splitsAt = n.word("q1-a", "splits text");
  const vocabAt = n.word("q1-a", "vocabulary against length");
  const lengthAt = n.word("q1-a", "against length");
  const wholeAt = n.word("q1-vast", "Whole words");
  const vastAt = n.word("q1-vast", "a vast vocabulary");
  const sevenAt = n.word("q1-word", "seven chapters");
  const threeAt = n.word("q1-word", "three thousand words");
  const readAt = n.word("q1-word", "read chapter eight");
  const fifteenAt = n.word("q1-word", "fifteen percent");
  const hallAt = n.word("q1-word", "hallucination among them");
  const unknownAt = n.word("q1-word", "unknown token");
  const charsAt = n.word("q1-char", "Characters never miss");
  const fiveAt = n.word("q1-char", "five times as long");
  const squareAt = n.word("q1-char", "grows with the square");
  const twentyAt = n.word("q1-char", "twenty-five times");
  const subAt = n.word("q1-sub", "Subwords split the difference");
  const freqAt = n.word("q1-sub", "frequent words stay whole");
  const rareAt = n.word("q1-sub", "rare ones break");
  const prodAt = n.word("q1-piece", "two hundred thousand pieces");
  const cutsAt = n.word("q1-piece", "the word hallucination");
  const avgAt = n.word("q1-piece", "one point four");
  const bpeAt = n.word("q1-bpe", "byte-pair encoding");
  const bytesAt = n.word("q1-bpe", "start from single bytes");
  const mergeAt = n.word("q1-bpe", "keep merging");
  const fullAt = n.word("q1-bpe", "until the vocabulary is full");
  const priceAt = n.word("q1-cost", "has a price too");
  const rowAt = n.word("q1-cost", "a row of the embedding table");
  const widthAt = n.word("q1-cost", "a width of four thousand");
  const millionAt = n.word("q1-cost", "eight hundred million weights");
  const rowsAt = n.word("emb-in", "What goes in those rows");
  const end = n.beat("emb-in").to;

  const T = TOKENS;
  /** One decimal, as it is said ("one point four"). */
  const tokensPerWord = (Math.round(T.tokensPerWord * 10) / 10).toFixed(1);
  const colTop = y(330);
  /** The page under the headings and their results. */
  const top = y(468);

  // ── The balance: vocabulary on the left pan, sequence length on the right ──
  const tilt =
    -12 * ease(frame, vastAt, 22) + 24 * ease(frame, fiveAt, 22) - 12 * ease(frame, subAt + 6, 22) - 6 * ease(frame, priceAt, 22);
  const rad = (tilt * Math.PI) / 180;
  const pivot = { x: BAL.x, y: y(170) };
  const ends = [-1, 1].map((s) => ({ x: pivot.x + s * BAL.arm * Math.cos(rad), y: pivot.y + s * BAL.arm * Math.sin(rad) }));
  const balIn = ease(frame, vocabAt - 6, 16);
  const panIn = [ease(frame, vocabAt, 14), ease(frame, lengthAt, 14)];
  const STRING = h(58);

  // ── Words: seven pages, the NLP page, and what it held that they didn't ──
  const unseen = T.unseenExamples.map((w) => CASED[w] ?? w);
  const pageW = 92;
  const pageH = 118;
  const fan = 9;
  const stackX = X0 + 4;
  const stackTop = top + 110;
  const nlpX = X0 + 470;
  const nlpTop = stackTop + 3 * fan;
  const listX = 880;
  const rowY = (i: number) => top + 72 + i * 66;

  // ── Characters: the page as characters against the page as tokens ──
  const BAR_MAX = 880;
  const barW = (v: number) => (BAR_MAX * v) / T.chars;
  const grid = { x: 1150, y: top + 12, cell: 72, gap: 7 };
  const gridRight = grid.x + 5 * grid.cell + 4 * grid.gap;
  const growth = ease(frame, squareAt + 4, 24);

  // ── The embedding table, a row per piece ──
  const table = { x: X0, y: top + 62, w: 980, rows: 14, rowH: 20, gap: 8 };
  const sumX = 1190;

  // The blue rule under the heading being worked out.
  const tab = lerp(lerp(COL.words, COL.chars, ease(frame, charsAt - 4, 16)), COL.subs, ease(frame, subAt - 4, 16));

  return (
    <AbsoluteFill>
      <Sfx name="el-pop" at={splitsAt + 2} level={-30} />
      <Sfx name="el-tap" at={vocabAt} level={-32} />
      <Sfx name="el-whoosh" at={vastAt} level={-37} />
      <Sfx name="el-sprinkle" at={sevenAt} level={-34} />
      <Sfx name="el-pencil" at={fifteenAt} level={-36} />
      <Sfx name="el-whoosh" at={hallAt} level={-36} />
      <Sfx name="el-tap" at={unknownAt} level={-30} />
      <Sfx name="el-whoosh" at={fiveAt} level={-37} />
      <Sfx name="el-sprinkle" at={squareAt + 4} level={-34} />
      <Sfx name="el-tap" at={cutsAt + 6} level={-30} />
      <Sfx name="el-whoosh" at={subAt + 6} level={-37} />
      <Sfx name="el-sprinkle" at={rowAt} level={-35} />
      <Sfx name="el-pencil" at={millionAt} level={-36} />
      <Sfx name="el-sprinkle" at={rowsAt + 4} level={-36} />

      <Drift from={from} to={end + 40} scale={0.012}>
        <QuestionCard n={1} at={qAt - 4} textAt={textAt - 4} size={Q_SIZE} width={1240}>
          What is tokenization, and why is subword tokenization standard?
        </QuestionCard>

        {/* The balance. */}
        <Svg opacity={balIn}>
          <line x1={pivot.x} y1={pivot.y} x2={pivot.x} y2={y(330)} stroke={INK} strokeWidth={2.4} />
          <path d={`M${pivot.x - 34},${y(330)} L${pivot.x + 34},${y(330)}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <line x1={ends[0].x} y1={ends[0].y} x2={ends[1].x} y2={ends[1].y} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <circle cx={pivot.x} cy={pivot.y} r={6} fill={INK} />
          {ends.map((e, i) => (
            <g key={i} opacity={panIn[i]}>
              <line x1={e.x} y1={e.y} x2={e.x} y2={e.y + STRING} stroke={INK} strokeWidth={1.6} />
              <path d={`M${e.x - 46},${e.y + STRING} Q${e.x},${e.y + STRING + 30} ${e.x + 46},${e.y + STRING} Z`} fill={DATA_DEEP} />
            </g>
          ))}
        </Svg>
        {[
          { text: "Vocabulary", at: vocabAt },
          { text: "Sequence length", at: lengthAt },
        ].map((l, i) => (
          <div
            key={l.text}
            style={{
              position: "absolute",
              left: ends[i].x - 110,
              top: ends[i].y + STRING + 30,
              width: 220,
              textAlign: "center",
              ...label(24, INK),
              fontWeight: 500,
              opacity: panIn[i] * balIn,
            }}
          >
            {l.text}
          </div>
        ))}

        <Clear at={wholeAt - 12}>
          <Line at={splitsAt - 2} x={X0} y={y(400)} size={34}>
            Text, cut into the units a model reads
          </Line>
        </Clear>
        <Spot id="scissors" at={splitsAt + 2} out={wholeAt - 12} x={820} y={y(372)} w={176} />

        {/* The three answers, and what each came to. */}
        {[
          { text: "Words", x: COL.words, at: wholeAt, result: `${Math.round(T.unseenRunningShare * 100)}% never seen`, color: ACCENT_INK, done: charsAt - 6 },
          { text: "Characters", x: COL.chars, at: charsAt, result: `${T.charPairsOverTokens}× the pairs`, color: ACCENT_INK, done: subAt - 6 },
          { text: "Subwords", x: COL.subs, at: subAt, result: `${tokensPerWord} tokens a word`, color: OK_INK, done: priceAt - 6 },
        ].map((c) => (
          <React.Fragment key={c.text}>
            <ColHead at={c.at} x={c.x} y={colTop} w={COL_W} size={30}>
              {c.text}
            </ColHead>
            <Line at={c.done} x={c.x} y={colTop + 70} size={26} color={c.color} weight={600}>
              {c.result}
            </Line>
          </React.Fragment>
        ))}
        <div style={{ position: "absolute", left: tab, top: colTop + 49, width: COL_W * ease(frame, wholeAt + 2, 16), height: 4, borderRadius: 2, background: BAR }} />

        {/* ── Words ── */}
        <Clear at={charsAt - 14}>
          <Svg>
            {Array.from({ length: 7 }, (_, i) => {
              const p = ease(frame, sevenAt + i * 2, 10);
              if (p <= 0) return null;
              return <rect key={i} x={stackX + i * fan} y={stackTop + (6 - i) * fan} width={pageW} height={pageH} rx={6} fill={i % 2 ? DATA_FILL : DATA_DEEP} opacity={p} />;
            })}
            {ease(frame, readAt, 10) > 0 ? (
              <rect x={nlpX} y={nlpTop} width={pageW} height={pageH} rx={6} fill={BAR} opacity={ease(frame, readAt, 10)} />
            ) : null}
          </Svg>
          <Flow points={[[stackX + pageW + 6 * fan + 22, nlpTop + pageH / 2], [nlpX - 20, nlpTop + pageH / 2]]} at={readAt} head={14} width={2.4} />
          <Line at={sevenAt + 4} x={X0} y={stackTop + pageH + 6 * fan + 28} size={26}>
            <Num>7</Num> chapters
          </Line>
          <Line at={threeAt} x={X0} y={stackTop + pageH + 6 * fan + 66} size={26} weight={600}>
            <Num>{commas(T.vocabWords)}</Num> words
          </Line>
          <Line at={readAt + 4} x={nlpX + pageW / 2} y={stackTop + pageH + 6 * fan + 28} size={26} align="center" width={200}>
            Chapter <Num>8</Num>
          </Line>
          <Line at={fifteenAt} x={listX} y={top} size={32} weight={600}>
            <span style={{ color: ACCENT_INK }}><Num>{Math.round(T.unseenRunningShare * 100)}%</Num></span> of its words never seen
          </Line>
          {unseen.map((w, i) => {
            // One word in flight at a time, so no two chips cross on the way.
            const at = hallAt + i * 8;
            const fly = ease(frame, at, 9);
            if (fly <= 0) return null;
            const fx = lerp(nlpX, listX, fly);
            const fy = lerp(nlpTop + 30, rowY(i), fly);
            const toUnknown = unknownAt + i * 3;
            return (
              <React.Fragment key={w}>
                <div style={{ position: "absolute", left: fx, top: fy, opacity: Math.min(1, fly * 1.6) }}>
                  <span style={{ ...outlineBadgeStyle("ink", 26), fontFamily: MONO, fontVariantLigatures: "none" }}>{w}</span>
                </div>
                <Flow points={[[listX + 284, rowY(i) + 20], [listX + 342, rowY(i) + 20]]} at={toUnknown} dur={8} head={13} width={2.2} />
                <Chip x={listX + 362} y={rowY(i)} at={toUnknown + 4} tone="red" size={26}>
                  unknown
                </Chip>
              </React.Fragment>
            );
          })}
        </Clear>

        {/* ── Characters ── */}
        <Clear at={subAt - 14}>
          <Line at={charsAt + 6} x={X0} y={top + 12} size={26}>
            Chapter <Num>8</Num> in <Num>{commas(T.chars)}</Num> characters
          </Line>
          <Line at={fiveAt - 4} x={X0} y={top + 148} size={26}>
            and in <Num>{commas(T.subwordTokens)}</Num> subword tokens
          </Line>
          <Svg>
            <rect x={X0} y={top + 58} width={barW(T.chars) * ease(frame, charsAt + 8, 18)} height={44} rx={5} fill={BAR} />
            <rect x={X0} y={top + 194} width={barW(T.subwordTokens) * ease(frame, fiveAt, 14)} height={44} rx={5} fill={BAR} />
          </Svg>
          <Line at={fiveAt + 8} x={X0} y={top + 286} size={34} weight={600}>
            <Num>{Math.round(T.charPositionsOverTokens)}</Num>× the positions
          </Line>
          <Svg>
            {Array.from({ length: 25 }, (_, k) => {
              const r = Math.floor(k / 5);
              const c = k % 5;
              const first = k === 0;
              const p = first ? ease(frame, squareAt, 10) : ease(frame, squareAt + 4 + (r + c) * 2.4 * growth, 8) * growth;
              if (p <= 0) return null;
              return (
                <rect
                  key={k}
                  x={grid.x + c * (grid.cell + grid.gap)}
                  y={grid.y + r * (grid.cell + grid.gap)}
                  width={grid.cell}
                  height={grid.cell}
                  rx={6}
                  fill={first ? BAR : BAD_FILL}
                  opacity={Math.min(1, p)}
                />
              );
            })}
          </Svg>
          <Line at={squareAt + 2} x={gridRight + 26} y={grid.y + 18} size={26} color={BLUE_INK}>
            Tokens’ pairs
          </Line>
          <Line at={twentyAt} x={gridRight + 26} y={grid.y + 176} size={34} color={ACCENT_INK} weight={600}>
            <Num>{T.charPairsOverTokens}</Num>× the pairs
          </Line>
        </Clear>

        {/* ── Subwords ── */}
        <Clear at={priceAt - 12}>
          <Chip x={X0} y={top} at={freqAt} tone="green" size={34} mono>
            {T.pieces.embeddings[0].trimStart()}
          </Chip>
          <Line at={freqAt + 8} x={X0 + 460} y={top + 9} size={26}>
            stays whole
          </Line>
          {(() => {
            const split = ease(frame, cutsAt + 4, 14);
            const [a, b] = T.pieces.hallucination.map((p) => p.trimStart());
            const ink = `color-mix(in srgb, ${OK_INK} ${split * 100}%, ${INK})`;
            const chip = (text: string, left: number, key: string) => (
              <span key={key} style={{ ...outlineBadgeStyle("ink", 34), position: "absolute", left, top: 0, borderColor: ink, color: ink, fontFamily: MONO, fontVariantLigatures: "none", whiteSpace: "pre" }}>
                {text}
              </span>
            );
            // Its text (0.6em a letter) and the badge's own padding.
            const pw = a.length * 34 * 0.6 + 2 * Math.round(34 * 0.55);
            const p = ease(frame, rareAt, 14);
            if (p <= 0) return null;
            return (
              <div style={{ position: "absolute", left: X0, top: top + 84, opacity: p }}>
                {split <= 0 ? chip(a + b, 0, "whole") : [chip(a, 0, "a"), chip(b, pw + 14 * split - 2 * (1 - split), "b")]}
              </div>
            );
          })()}
          <Line at={cutsAt + 10} x={X0 + 460} y={top + 93} size={26}>
            in two
          </Line>
          <Line at={prodAt} x={X0} y={top + 216} size={26}>
            <Code>{T.encoding}</Code>: <Num>{commas(T.vocabSize)}</Num> pieces
          </Line>
          <Line at={avgAt} x={X0} y={top + 268} size={34} weight={600}>
            <span style={{ color: OK_INK }}>
              <Num>{tokensPerWord}</Num>
            </span>{" "}
            tokens a word on chapter <Num>8</Num>
          </Line>
          {/* Where the pieces come from: byte-pair encoding, and the page's other two schemes. */}
          <ColumnRule x={940} top={top} height={330} at={bpeAt} />
          <Line at={bpeAt} x={1020} y={top} size={32} weight={600}>
            Byte-pair encoding
          </Line>
          {[
            { text: "Start from single bytes", at: bytesAt },
            { text: "Merge the most frequent pair", at: mergeAt },
            { text: "Repeat until the vocabulary is full", at: fullAt },
          ].map((l, i) => (
            <Line key={l.text} at={l.at} x={1020} y={top + 74 + i * 56} size={28}>
              <span style={{ color: BLUE_INK, marginRight: 18 }}>
                <Num>{i + 1}</Num>
              </span>
              {l.text}
            </Line>
          ))}
          <Line at={fullAt + 20} x={1020} y={top + 278} size={24} color={INK_SOFT}>
            Also: WordPiece, unigram
          </Line>
        </Clear>

        {/* ── The vocabulary's price: one row per piece ── */}
        <Line at={priceAt + 2} x={table.x} y={top} size={30} weight={600}>
          The embedding table: one row per piece
        </Line>
        <Svg>
          {Array.from({ length: table.rows }, (_, i) => {
            const p = ease(frame, rowAt + i * 1.2, 8);
            if (p <= 0) return null;
            const wave = Math.max(0, 1 - Math.abs(frame - (rowsAt + 4 + i * 3)) / 5);
            const lit = i === 5 ? 1 : wave;
            const w = table.w * lerp(0.2, 1, ease(frame, widthAt + 2, 16));
            return <rect key={i} x={table.x} y={table.y + i * (table.rowH + table.gap)} width={w} height={table.rowH} rx={4} fill={lit > 0 ? `color-mix(in srgb, ${GOLD} ${lit * 100}%, ${DATA_FILL})` : DATA_FILL} opacity={p} />;
          })}
        </Svg>
        <Line at={rowAt + 6} x={sumX} y={table.y + 74} size={32}>
          <Num>{commas(T.vocabSize)}</Num> rows
        </Line>
        <Line at={widthAt} x={sumX} y={table.y + 126} size={32}>
          × <Num>{commas(T.embeddingWidth)}</Num> numbers each
        </Line>
        <Line at={millionAt} x={sumX} y={table.y + 208} size={42} weight={600}>
          <Mark at={millionAt + 8}>
            <Num>{Math.round(T.embeddingTable / 1e6)}</Num> million weights
          </Mark>
        </Line>
      </Drift>
    </AbsoluteFill>
  );
};
